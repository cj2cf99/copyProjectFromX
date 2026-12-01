import assert from 'node:assert/strict';
import {arch,boatRoute,boatPeriod} from '../src/canal.ts';
import {routes,trainAt} from '../src/traffic.ts';

function vaultPixels({T,camera,scene,renderer}){
  const vault=scene.getObjectByName('洒金桥内券'),water=scene.getObjectByProperty('isReflector',true);
  const width=160,height=90,target=new T.WebGLRenderTarget(width,height),prior=renderer.getRenderTarget();
  const original=water.onBeforeRender;water.onBeforeRender=()=>{};
  function read(){
    const pixels=new Uint8Array(width*height*4);
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.readRenderTargetPixels(target,0,0,width,height,pixels);return pixels;
  }
  try{
    const withArch=read();vault.visible=false;const withoutArch=read();let upper=0;
    for(let i=width*(height>>1)*4;i<withArch.length;i+=4){
      if(Math.max(...[0,1,2].map(k=>Math.abs(withArch[i+k]-withoutArch[i+k])))>6)upper++;
    }return upper;
  }finally{vault.visible=true;water.onBeforeRender=original;renderer.setRenderTarget(prior);target.dispose();}
}

export async function checkSightlines(evaluate,state,screenshot,hero,boatIndex){
  async function look(at,eye){
    await evaluate('window.__dioramaProbe(({camera,controls})=>{controls.target.fromArray('+JSON.stringify(at)+
      ');camera.position.fromArray('+JSON.stringify(eye)+');controls.update();})');
    await state({hold:true});
  }
  await state({...hero,day:true});
  await screenshot('验收-日光三层全景');
  for(const [name,at,eye] of [
    ['钟楼正面',[0,4.0,0],[0,5.6,20.4]],['钟楼斜侧',[0,4.0,0],[12.5,8.3,15.8]],
    ['钟楼檐口',[1.6,3.84,3.33],[3.43,4.12,6.24]]]){
    await look(at,eye);await screenshot('验收-'+name);
  }
  const passage=[];
  for(const [name,z] of [['入券',arch.z+arch.depth/2+1.3],['拱下',arch.z],['出券',arch.z-arch.depth/2-1.2]]){
    let time=0,error=Infinity;
    for(let n=0;n<2400;n++){const t=n/100,b=boatRoute(0,t-3.65),e=Math.abs(b.z-z);
      if(b.dz<0&&e<error){error=e;time=t;}}
    assert.ok(error<.016);await state({...hero,focus:boatIndex,time});await screenshot('验收-画舫'+name);
    const upperArchPixels=await evaluate('window.__dioramaProbe('+vaultPixels.toString()+')');
    if(name==='拱下')assert.ok(upperArchPixels>90,'拱下镜头上半幅实际券腹像素 '+upperArchPixels);
    passage.push({name,time,cameraZ:boatRoute(0,time-3.65).z,upperArchPixels});
  }
  const crossings=[];
  for(const [i,time] of [[0,4],[2,11],[2,19],[1,26]]){
    const r=routes[i],train=trainAt(i,time);assert.ok(train.visible&&train.inJunction);
    const x=r.vertical?r.x:train.along,z=r.vertical?train.along:r.z;
    await state({...hero,view:'metro',time});await look([x,-11.75,z],[x+4.7,-6.5,z+7.4]);
    await screenshot('验收-交会-'+r.label+time);crossings.push({name:r.label,time,along:train.along});
  }
  for(const [i,r] of routes.entries()){
    let time=0,error=Infinity;
    for(let n=0;n<3300;n++){
      const t=n/100,s=trainAt(i,t),e=Math.abs(s.along*r.direction-r.limit-s.half*.42);
      if(s.visible&&e<error){error=e;time=t;}
    }
    assert.ok(error<.04);const x=r.vertical?r.x:r.direction*r.limit,z=r.vertical?r.limit:r.z;
    await state({...hero,view:'metro',time});await look([x,-11.69,z],[x+4.3,-8.05,z+5.9]);
    await screenshot('验收-车尾-'+r.label);
  }
  // 以连续的模拟时刻绕回起点，每 1/4 秒沿正常跟船入口读回船与镜头。
  let worst=0;await state({...hero,focus:boatIndex,time:0});
  const expected=Array.from({length:Math.ceil(boatPeriod*4)+1},(_,i)=>{
    const t=Math.min(i/4,boatPeriod),b=boatRoute(0,t);return[t,b.x+19.95,b.z];
  });
  const sample=(samples)=>{
    const output=[];for(const [time,x,z] of samples){window.__setDioramaState({time,hold:true});
      const m=window.__getDioramaMetrics();output.push(Math.hypot(m.target[0]-x,m.target[2]-z));}
    return Math.max(...output);
  };
  for(let n=0;n<expected.length;n+=12){
    const error=await evaluate('('+sample.toString()+')('+JSON.stringify(expected.slice(n,n+12))+')');
    worst=Math.max(worst,error);
  }
  assert.ok(worst<.012);
  return {passage,crossings,fullCruise:{seconds:boatPeriod,renderedPositions:expected.length,maxTargetError:worst}};
}
