import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

const baseline='3858b66dad868f60ef31afce6e7eb39277069bc72d896f5e2b65dd37713f979e';
const ids=[10,6,16,53];
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function frame({id,detail,side}){
  window.__setDioramaState({focus:id-1,day:true,snow:false,tags:false,time:3.15,hold:true});
  return window.__dioramaProbe(({T,scene,camera,renderer,controls,groups})=>{
    const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
    const previous=sun.position.clone();
    if(side){
      controls.target.fromArray(detail.at);controls.target.y+=groups[id===53?1:0].position.y;
      const direction=new T.Vector3(...detail.from).normalize();
      camera.position.copy(controls.target).addScaledVector(direction,detail.dist);camera.lookAt(controls.target);
      camera.fov=31;camera.near=.14;camera.updateProjectionMatrix();camera.updateMatrixWorld();
      sun.position.set(-37,21,12);sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);
    }
    const c=document.createElement('canvas');c.width=640;c.height=360;
    const g=c.getContext('2d');g.drawImage(document.querySelector('#sky'),0,0,640,360);g.drawImage(renderer.domElement,0,0,640,360);
    const bytes=c.toDataURL('image/webp',.93).split(',')[1];sun.position.copy(previous);renderer.shadowMap.needsUpdate=true;return bytes;
  });
}
async function compare({items,name}){
  const c=document.createElement('canvas');c.width=1320;c.height=792;const g=c.getContext('2d');
  g.fillStyle='#15232b';g.fillRect(0,0,c.width,c.height);g.fillStyle='#efd8ae';g.font='19px "Microsoft YaHei",sans-serif';
  for(const [i,panels] of items.entries()){
    const y=i*396;g.fillText((i?'精修后':'第五轮原版')+'　'+name,12,y+25);
    for(const [j,data] of panels.entries()){
      const pic=new Image();pic.src='data:image/webp;base64,'+data;await pic.decode();
      const x=[12,560,1120][j];g.drawImage(pic,x,y+36,j===2?149:533,j===2?323:300);
      g.fillText(['日景入口','同机位侧光局部','390 × 844 窄屏'][j],x,y+379);
    }
  }return c.toDataURL('image/webp',.93).split(',')[1];
}
export async function exhibitConditions({root,html,out,places,evaluate,command,state}){
  const supplied=process.argv.find(a=>a.startsWith('--before='));
  assert.ok(supplied,'请用 --before= 指定上一版离线 HTML');
  const old=path.resolve(root,supplied.slice('--before='.length));assert.equal(createHash('sha256').update(await readFile(old)).digest('hex'),baseline);
  const folder=path.join(out,'四项多视口');await mkdir(folder,{recursive:true});
  const call=(fn,arg)=>evaluate('('+fn.toString()+')('+JSON.stringify(arg)+')');
  const resolution=async(width,height)=>{await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))");};
  const views={};
  for(const [version,file] of [old,html].entries()){
    await command('Page.navigate',{url:'about:blank'});await command('Page.navigate',{url:pathToFileURL(file).href+'#verify'});
    let ready=false;
    for(let i=0;i<240;i++){if(await evaluate("location.href==="+JSON.stringify(pathToFileURL(file).href+'#verify')+"&&typeof window.__dioramaProbe==='function'&&document.querySelector('#loading').hidden")){ready=true;break;}await delay(150);}
    assert.ok(ready,'离线场景未就绪');
    await resolution(1440,810);
    for(const id of ids){const detail=places[id-1].detail;views[id]??=[[],[]];
      for(const side of [false,true])views[id][version].push(await call(frame,{id,detail,side}));
    }
    await resolution(390,844);
    for(const id of ids){
      await state({focus:id-1,day:true,snow:false,tags:false,time:3.15,hold:true});
      await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))");
      const {data}=await command('Page.captureScreenshot',{format:'webp',quality:92,fromSurface:true});
      await writeFile(path.join(folder,id+'-'+(version?'精修后':'第五轮')+'-窄屏.webp'),Buffer.from(data,'base64'));views[id][version].push(data);
      if(version){
        const valid=await evaluate("(()=>{const e=document.querySelector('#detailShot'),b=e.getBoundingClientRect();e.click();return !e.hidden&&b.left>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&e.getAttribute('aria-pressed')==='true'})()");
        assert.ok(valid,places[id-1].name+' 窄屏局部按钮');
      }
    }
  }
  for(const id of ids){const data=await call(compare,{items:views[id],name:places[id-1].name});await writeFile(path.join(folder,id+'-三种条件.webp'),Buffer.from(data,'base64'));}
  await resolution(1440,810);
  const measurements={};
  for(const [id,name,property,t0,t1] of [[7,'流觞耳杯1','x',1,4],[65,'窑洞鼓槌-1/-1','rotation',.11,.38],[66,'汉中分茶壶','rotation',0,2.3],[66,'分茶茶流','visible',0,2.3],[76,'扶梯踏板-24','step',.2,.65],[25,'索厢甲','target',2,8],[27,'朱鹮甲','target',2,8],[31,'龙首','target',2,4],[32,'金狮','target',2,4]]){
    const readings=[];
    for(const t of [t0,t1]){
      await state({focus:id-1,day:true,time:t,detail:true,hold:true});
      readings.push(await evaluate('window.__dioramaProbe(({scene,controls,T})=>{const o=scene.getObjectByName('+JSON.stringify(name)+');const p='+JSON.stringify(property)+";if(!o)throw Error('缺少运动节点');if(p==='target')return controls.target.toArray();if(p==='visible')return o.visible;if(p==='step'){const m=new T.Matrix4();o.getMatrixAt(2,m);return [m.elements[13],m.elements[14]];}return p==='rotation'?o.rotation.z:o.position.x;})"));
    }
    assert.notDeepEqual(...readings,name+' 两个相位相同');measurements[name]={times:[t0,t1],values:readings};
  }
  await writeFile(path.join(folder,'相位实测.json'),JSON.stringify(measurements,null,2)+'\n');console.log('四项前后日景、固定侧光、390 × 844 窄屏和九组动画相位通过');
}
