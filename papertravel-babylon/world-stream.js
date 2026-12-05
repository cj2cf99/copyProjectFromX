import {tileIds} from './map-index.js';
// 普通网页按 URL 请求本地文件；便携单文件从惰性数据块中读取相同资源。
function resource(path){
  const packed=document.getElementById('packed:'+path);
  return packed?'data:'+packed.dataset.mime+';base64,'+packed.textContent:path;
}
export async function readAsset(path,type,signal){
  const response=await fetch(resource(path),{signal});
  if(!response.ok)throw Error('资源读取失败 '+path);
  if(type==='json')return response.json();
  if(type==='bytes')return response.arrayBuffer();
  return createImageBitmap(await response.blob());
}
export function mapStream(changed){
  const active=new Map();
  let wanted=[],key='',inflight=0,version=0;
  function pump(){
    for(const item of wanted){
      if(inflight>=2)break;
      if(active.has(item.id))continue;
      const entry={...item,controller:new AbortController(),image:null};
      active.set(item.id,entry);inflight++;
      readAsset(item.url,'image',entry.controller.signal).then(image=>{
        if(active.get(item.id)!==entry){image.close();return;}
        entry.image=image;version++;changed();
      }).catch(()=>{
        if(active.get(item.id)!==entry)return;
        entry.retry=setTimeout(()=>{if(active.get(item.id)===entry){active.delete(item.id);pump();}},2000);
      }).finally(()=>{inflight--;pump();});
    }
  }
  return {
    view(v){
      const {left,right,top,bottom}=v.gridBounds,pad=4,side=32;
      const [a,b,c,d]=v.matrix,halfW=16*(Math.abs(a)+Math.abs(c)),halfH=16*(Math.abs(b)+Math.abs(d));
      const loX=Math.floor((left-pad)/side),hiX=Math.floor((right+pad)/side);
      const loY=Math.floor((bottom-pad)/side),hiY=Math.floor((top+pad)/side);
      const island=v.local>.015,candidates=[];
      for(let j=loY;j<=hiY;j++)for(let i=loX;i<=hiX;i++){
        const id=i+'_'+j;if(!tileIds.has(id))continue;
        const x=i*side,y=j*side,[sx,sy]=v.screen(x+16,y+16);
        // 旋转后的图块和屏幕分别有两条独立的分离轴。视野内优先，周边再预取四公里。
        const gap=Math.max(left-x-side,x-right,bottom-y-side,y-top,
          (-halfW-sx)/v.scale,(sx-halfW-v.w)/v.scale,(-halfH-sy)/v.scale,(sy-halfH-v.h)/v.scale);
        if(gap>pad)continue;
        candidates.push({id,url:'./assets/corridor/'+id+'.webp',x,y,order:(gap>0?1000:0)+Math.hypot(sx-v.w/2,sy-v.h/2)/v.scale});
      }
      candidates.sort((a,b)=>a.order-b.order);
      const next=candidates.slice(0,12),signature=next.map(e=>e.id).join('/')+island;
      if(key===signature)return;
      key=signature;wanted=next;
      if(island)wanted.unshift({id:'island',url:'./assets/enoshima.webp',x:-6,y:-23});
      const keep=new Set(wanted.map(i=>i.id));
      for(const [id,e] of active)if(!keep.has(id)){
        active.delete(id);version++;clearTimeout(e.retry);e.controller.abort();e.image?.close();
      }
      pump();
    },
    paint(g){
      for(const e of active.values())if(e.image && e.id!=='island'){
        g.clearRect(e.x,e.y,32,32);
        const extra=1/12;
        g.drawImage(e.image,e.x-extra,e.y-extra,32+2*extra,32+2*extra);
      }
      const island=active.get('island')?.image;
      if(island){g.clearRect(-6,-23,14,12);g.drawImage(island,-6,-23,14,12);}
    },
    get resident(){return [...active.values()].filter(e=>e.image).length;},
    get pending(){return inflight;},
    get version(){return version;}
  };
}
export function regionalStream(changed){
  const entries=new Map();let pieces=[];
  function rebuild(){pieces=[...entries.values()].flatMap(e=>e.data?.pieces||[]);changed();}
  function get(id){
    let entry=entries.get(id);if(entry)return entry.promise;
    const controller=new AbortController();entry={controller,data:null};entries.set(id,entry);
    entry.promise=readAsset('./assets/regions/'+id+'.json','json',controller.signal).then(doc=>{
      if(entries.get(id)===entry){entry.data=doc;rebuild();}return doc;
    }).catch(err=>{if(entries.get(id)===entry)entries.delete(id);throw err;});
    return entry.promise;
  }
  let last='';
  return {
    view(ids){
      const signature=ids.join('/');if(signature===last)return;last=signature;
      for(const [id,e] of entries)if(!ids.includes(id)){entries.delete(id);e.controller.abort();}
      rebuild();
      for(const id of ids)get(id).catch(()=>{if(last===signature)setTimeout(()=>{if(last===signature)last='';},1800);});
    },
    get,peek:id=>entries.get(id)?.data,get pieces(){return pieces;},get size(){return entries.size;}
  };
}

export function paperSheets(changed){
  const ready=new Map(),wanted=new Set();let pending=null;
  function next(){
    if(pending||!wanted.size)return;
    const kind=wanted.values().next().value;wanted.delete(kind);pending=kind;
    readAsset('./assets/paper/'+kind+'.webp','image').then(im=>ready.set(kind,im)).catch(()=>ready.set(kind,null)).finally(()=>{
      pending=null;changed();next();
    });
  }
  return {
    begin(){wanted.clear();},
    get(kind){if(ready.has(kind))return ready.get(kind);if(pending!==kind){wanted.add(kind);next();}return undefined;}
  };
}
