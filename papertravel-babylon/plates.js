import {plates} from './plates-index.js';
import {readAsset} from './world-stream.js';

// 只在纸景入画、电视换页、详情翻图时请求相应印面。
export function createAlbum(changed){
  const images=new Map();
  function get(stop,index=0){
    const entry=plates[stop.id]?.[index];
    if(!entry)return;
    const current=images.get(entry);
    if(current)return current.bitmap;
    const controller=new AbortController(),slot={controller,region:stop.region};
    images.set(entry,slot);
    readAsset('./assets/plates/'+entry.name,'image',controller.signal).then(bitmap=>{
      if(images.get(entry)!==slot){bitmap.close();return;}
      slot.bitmap=bitmap;changed(stop,index);
    }).catch(()=>{if(!controller.signal.aborted)console.warn('沿用手绘印面',entry.name);});
  }
  function keep(ids){
    for(const [entry,slot] of images)if(!ids.includes(slot.region)){
      slot.controller.abort();slot.bitmap?.close();images.delete(entry);
    }
  }
  function cutout(stop){
    if(plates[stop.id]?.[0].cutout)return get(stop);
  }
  function display(canvas,stop,index=0){
    const image=get(stop,index);
    if(!image)return false;
    const g=canvas.getContext('2d'),{width:w,height:h}=canvas;
    const k=Math.min(w/image.width,h/image.height);
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
    g.drawImage(image,(w-image.width*k)/2,(h-image.height*k)/2,image.width*k,image.height*k);
    canvas.setAttribute('aria-label',plates[stop.id][index].title);
    return true;
  }
  return {keep,display,cutout,count:stop=>plates[stop.id]?.length||1};
}
