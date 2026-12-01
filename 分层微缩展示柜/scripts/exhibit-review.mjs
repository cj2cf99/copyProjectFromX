import assert from 'node:assert/strict';
import path from 'node:path';
import {mkdir, readFile, readdir, writeFile} from 'node:fs/promises';

const times={8:1.5,24:2.04,28:2.1,34:.53,37:3.7,48:3.71,85:29.6,86:.3,87:6.7};
const night=new Set([2,3,9,28,31,32,33,34,35,36,37,48,50]);
const width=640,height=360;
const signature=id=>String(id).padStart(2,'0');
function photograph({options,pose,width,height}){
  window.__setDioramaState(options);
  return window.__dioramaProbe(({renderer,scene,camera,controls})=>{
    if(pose){
      camera.position.fromArray(pose.eye);controls.target.fromArray(pose.at);camera.fov=pose.fov;
      camera.lookAt(controls.target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      renderer.render(scene,camera);
    }
    const frame=document.createElement('canvas');frame.width=width;frame.height=height;
    const ctx=frame.getContext('2d');
    ctx.drawImage(document.querySelector('#sky'),0,0,width,height);
    ctx.drawImage(renderer.domElement,0,0,width,height);
    return {image:frame.toDataURL('image/webp',.93).split(',')[1],pose:{eye:camera.position.toArray(),at:controls.target.toArray(),fov:camera.fov}};
  });
}
async function board({title,panels,width,height}){
  const canvas=document.createElement('canvas');canvas.width=width*2;canvas.height=(height+32)*2;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#15212a';ctx.fillRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<panels.length;i++){
    const img=new Image();img.src='data:image/webp;base64,'+panels[i].image;await img.decode();
    const x=(i%2)*width,y=Math.floor(i/2)*(height+32);
    ctx.drawImage(img,x,y+32,width,height);ctx.fillStyle=i===0?'#d0d8d8':'#f2d299';
    ctx.font='17px "Microsoft YaHei",sans-serif';ctx.fillText((i===0?title+'　':'')+panels[i].label,x+11,y+22);
  }
  return canvas.toDataURL('image/webp',.93).split(',')[1];
}
export async function exhibitReview(evaluate,places,out,argument,finalOut){
  const directory=path.join(out,'逐件精修'),base=path.join(directory,'基线');
  await mkdir(base,{recursive:true});
  const call=(fn,input)=>evaluate('('+fn.toString()+')('+JSON.stringify(input)+')');
  const options=id=>({focus:id-1,day:places[id-1].level!==2&&!night.has(id),snow:false,tags:false,time:times[id]??3.15,hold:true});
  const shot=(id,pose,detail=false)=>call(photograph,{options:{...options(id),detail},pose,width,height});
  const decode=s=>Buffer.from(s,'base64');
  if(argument==='--item-final'){
    const destination=finalOut??directory;
    await mkdir(destination,{recursive:true});
    const result=[];
    const ids=(process.argv.find(a=>a.startsWith('--order='))?.slice(8).split(',').map(Number))??places.map((_,i)=>i+1);
    assert.deepEqual([...ids].sort((a,b)=>a-b),places.map((_,i)=>i+1),'终检次序必须恰好包含所有展项');
    assert.deepEqual(await evaluate('window.__dioramaProbe(({spots})=>spots.map(s=>s.name))'),places.map(s=>s.name));
    for(const number of ids){
      const index=number-1,place=places[index];
      const id=index+1,folder=path.join(directory,signature(id)),entry=await shot(id);
      const versions=(await readdir(folder)).filter(n=>n.endsWith('-取景.json')).map(n=>parseInt(n,10));
      const latest=Math.max(...versions),oldEntry=(await readFile(path.join(folder,latest+'-近景.webp'))).toString('base64');
      const oldBoard=(await readFile(path.join(folder,latest+'-对照.webp'))).toString('base64');
      let detail=entry;
      if(place.detail){
        assert.ok(await evaluate("(()=>{const b=document.querySelector('#detailShot');if(b.hidden)return false;b.click();dispatchEvent(new Event('resize'));return b.getAttribute('aria-pressed')==='true'})()"),place.name);
        detail=await call(photograph,{options:{time:options(id).time,hold:true},width,height});
        assert.ok(await evaluate("(()=>{const b=document.querySelector('#detailShot');b.click();dispatchEvent(new Event('resize'));return b.getAttribute('aria-pressed')==='false'})()"),place.name);
        const restored=await evaluate('window.__getDioramaMetrics().target');
        assert.ok(restored.every((x,k)=>Math.abs(x-entry.pose.at[k])<.004),place.name+' 恢复入口');
      }else assert.ok(await evaluate("document.querySelector('#detailShot').hidden"),place.name);
      async function difference({a,b,crop}){
        const canvas=document.createElement('canvas');canvas.width=240;canvas.height=135;const ctx=canvas.getContext('2d',{willReadFrequently:true});
        const pixels=async(data,fromBoard)=>{const im=new Image();im.src='data:image/webp;base64,'+data;await im.decode();
          if(fromBoard)ctx.drawImage(im,640,424,640,360,0,0,240,135);else ctx.drawImage(im,0,0,240,135);
          return ctx.getImageData(0,0,240,135).data;};
        const left=await pixels(a,false),right=await pixels(b,crop);let changed=0;
        for(let p=0;p<left.length;p+=4)if(Math.max(...[0,1,2].map(k=>Math.abs(left[p+k]-right[p+k])))>24)changed++;
        return +(changed/(240*135)).toFixed(4);
      }
      const delta=await call(difference,{a:entry.image,b:oldEntry,crop:false});
      const local=await call(difference,{a:detail.image,b:oldBoard,crop:true});
      if(delta>.025||local>.025){
        const data=await call(board,{title:signature(id)+' '+place.name,panels:[{label:'上次评定入口',image:oldEntry},{label:'最终入口',image:entry.image},{label:'最终局部',image:detail.image},{label:'最终入口复看',image:entry.image}],width,height});
        await mkdir(path.join(destination,'终检差异'),{recursive:true});await writeFile(path.join(destination,'终检差异',signature(id)+'.webp'),decode(data));
      }
      result.push({id,name:place.name,round:latest,detail:place.detail?.label,entryDifference:delta,detailDifference:local});
    }
    await writeFile(path.join(destination,'88件最终复核.json'),JSON.stringify(result,null,2)+'\n');console.log('88 件实拍复核，局部按钮',result.filter(e=>e.detail).length,'处；需目检的图像差异',result.filter(e=>e.entryDifference>.025||e.detailDifference>.025).map(e=>e.id).join(','));return;
  }
  if(argument==='--item-baseline'){
    const metadata={};
    for(const [i,place] of places.entries()){
      const id=i+1,frame=await shot(id);metadata[id]={name:place.name,lighting:options(id),pose:frame.pose};
      await writeFile(path.join(base,signature(id)+'.webp'),decode(frame.image));
    }
    await writeFile(path.join(base,'取景.json'),JSON.stringify(metadata,null,2)+'\n');console.log('88 件基线实拍完成');return;
  }
  const metadata=JSON.parse(await readFile(path.join(base,'取景.json'),'utf8'));
  for(const pair of argument.split('=')[1].split(',')){
    assert.match(pair,/^\d{1,2}(?:\.\d+)?$/);
    const [id,round=1]=pair.split('.').map(Number);assert.ok(id>=1&&id<=places.length&&round>0);
    const slug=signature(id),folder=path.join(directory,slug);await mkdir(folder,{recursive:true});
    const original=round===1?metadata[id]:JSON.parse(await readFile(path.join(folder,(round-1)+'-取景.json'),'utf8'));
    const before=(await readFile(round===1?path.join(base,slug+'.webp'):path.join(folder,(round-1)+'-近景.webp'))).toString('base64');
    const same=await shot(id,original.pose),entry=await shot(id);
    const detail=places[id-1].detail?await shot(id,undefined,true):await shot(id,undefined);
    const panels=[{image:before,label:'修改前 · 入口'},{image:same.image,label:'修改后 · 同机位'},
      {image:entry.image,label:'修改后 · 入口'},{image:detail.image,label:places[id-1].detail?.label??'修改后 · 入口复看'}];
    const image=await call(board,{title:slug+' '+places[id-1].name+' / 第'+round+'轮',panels,width,height});
    await writeFile(path.join(folder,round+'-对照.webp'),decode(image));
    await writeFile(path.join(folder,round+'-近景.webp'),decode(entry.image));
    await writeFile(path.join(folder,round+'-取景.json'),JSON.stringify({name:places[id-1].name,pose:entry.pose,detail:detail.pose,lighting:options(id)},null,2)+'\n');
    console.log(slug,places[id-1].name,'第'+round+'轮实拍完成');
  }
}
