import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';
import { Part } from './craft';
import { M,snowLevel,snowFloor } from './materials';
import { paintSky,skyLights,snowfall,groundShadow } from './atmosphere';
import { lightEnvironment,fixtureGlow } from './optics';
import { buildGround } from './ground';
import { buildGallery } from './gallery';
import { buildMetro } from './metro';
import { buildLift,heights } from './lift';
import { animatePeople,paperCount } from './people';
import { preparePaper } from './art';
import { prepareExhibitArt } from './exhibit-art';
import { prepareClay } from './clay';
import { snowStone } from './nature';
import { plaque } from './display';
import { halfD,waterWest } from './plan';
import { boatRoute } from './canal';
import { batchFixed } from './batch';
import { initInterface,spots,type View,type DetailOrigin } from './interface';

const canvas=document.querySelector<HTMLCanvasElement>('#world')!,sky=document.querySelector<HTMLCanvasElement>('#sky')!;
const loading=document.getElementById('loading')!;
type Pose={at:[number,number,number],from:[number,number,number],distance:number,width:number};
const poses:Record<View,Pose>={
  all:{at:[0,-5.49,2.1],from:[.35,.41,1],distance:94.6,width:69.5},
  water:{at:[22.15,1.16,8.00],from:[.60,.43,1],distance:24.9,width:20.0},
  gallery:{at:[0,-7.20,1.55],from:[.12,.74,1],distance:82,width:68.3},
  metro:{at:[.08,-13.45,1.45],from:[.16,.80,1],distance:81.2,width:68.3},
  explode:{at:[0,-7.41,1.10],from:[.30,.26,1],distance:105,width:70},
};
const baseOffsets:Record<View,number[]>={
  all:[...heights],water:[...heights],gallery:[26,heights[1],heights[2]],metro:[34,22,heights[2]],explode:[10.5,heights[1],-23.1],
};
function run(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setClearColor(0x0c1729,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.info.autoReset=false;renderer.localClippingEnabled=true;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  const camera=new T.PerspectiveCamera(31,1,.12,550),scene=new T.Scene();
  lightEnvironment(renderer,scene);
  const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.11;controls.rotateSpeed=.65;controls.zoomSpeed=.90;
  controls.minDistance=3.1;controls.maxDistance=396;controls.minPolarAngle=.17;controls.maxPolarAngle=Math.PI*.496;controls.enablePan=true;
  const hemi=new T.HemisphereLight(0xc9d7f0,0x847969,1.32),key=new T.DirectionalLight(0xffdbad,2.08),rim=new T.DirectionalLight(0x9fbad8,1.30),fill=new T.DirectionalLight(0xffc587,.66);
  key.position.set(-27,43,34);rim.position.set(18,15,-12);fill.position.set(7,2.5,16);scene.add(hemi,key,rim,fill);
  key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.target.position.set(0,-2,0);scene.add(key.target);
  Object.assign(key.shadow.camera,{left:-42,right:42,top:39,bottom:-40,near:.5,far:126});
  key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00015;key.shadow.normalBias=.024;key.shadow.radius=2;
  const groups=heights.map((height,i)=>{const g=new T.Group();g.name=['地表','游廊','地铁'][i];g.position.y=height;scene.add(g);return g;});
  const ground=buildGround(groups[0]),steam=buildGallery(groups[1]),metro=buildMetro(groups[2]),lift=buildLift(scene,groups);
  for(const [i,label] of ['长 安 灯 市','秦 韵 游 廊','钟 楼 站'].entries()){
    const p=new Part(groups[i]);plaque(p,label,0,i===0?-.97:i===1?-.25:-.44,halfD+(i===2?.30:.16),4.85,i===2?.37:.29,'#3e413a','#eec486');p.finish();
  }
  groups.forEach(batchFixed);
  for(const g of groups)g.traverse(o=>{if(o instanceof T.Mesh&&o!==ground.water&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}});
  const pools=[
    [0,-1.8,3.3,2.25,8,7,0xffae55],[0,19.8,3.6,9.2,8,8,0xffaa4c],
    [1,.25,2.85,13.4,13,8,0xffb45b],[1,-9.65,2.85,12.80,9.5,7,0xffb055],
    [1,8.5,2.12,12.5,6.5,6,0xffc180],[2,-4.8,2.58,2.55,8,9,0xd7eeff],
    [2,7.6,2.75,-3.7,8,10,0xffedce],
  ];
  for(const [tier,x,y,z,power,distance,color] of pools){const lamp=new T.PointLight(color,power,distance,2);lamp.position.set(x,y,z);groups[tier].add(lamp);}
  const shadow=groundShadow(scene);shadow.position.y=heights[2]-1.07;shadow.scale.set(83,56,1);
  const airborne=new T.Group();scene.add(airborne);const skyShow=skyLights(airborne),snow=snowfall(airborne);
  const glow=fixtureGlow(scene);
  const toCam=new T.Vector3(),toAt=new T.Vector3(),from=new T.Vector3(),fromAt=new T.Vector3(),direction=new T.Vector3();
  let wanted:View='all',pinned=-1,transition=1,modeStart=0,lastNow=0,sim=3.15,hold=false,burst=-60,lanternCount=0;
  let lastReflection=-1000,lastShadow=-1000,alwaysReflect=true,trainState:ReturnType<typeof metro>=[],liftState:ReturnType<typeof lift>|undefined;
  let gpuMs=0,dragging=false,untilFrame=0;
  const startHeights=[...heights],levels=[...heights];
  const hud=initInterface(select,climate,release,()=>select(wanted),focus,()=>hud.layout(camera,levels));
  function climate(){
    const {day,snow:fall}=hud.ui;
    paintSky(sky,day?'day':fall?'snow':'lantern',day&&fall);snow.visible=fall;snowLevel.value=fall?1:0;snowStone(fall);
    hemi.color.setHex(day?0xe0edf2:fall?0xb6cee2:0x9fbbdc);hemi.groundColor.setHex(day?0xbda080:0x745845);hemi.intensity=day?1.54:fall?1.02:.78;
    key.color.setHex(day?0xffdfab:fall?0xd5e7fa:0xe6d3bc);key.intensity=day?2.82:fall?1.50:1.14;
    rim.color.setHex(day?0xffddac:0x8daecc);rim.intensity=day?1.39:1.52;fill.color.setHex(day?0xd9ded5:0xc4c6cd);fill.intensity=day?.68:.34;
    M.silk.emissiveIntensity=day?.15:.91;M.lamp.emissiveIntensity=day?.28:.96;
    scene.environmentIntensity=day?.66:.33;renderer.toneMappingExposure=day?1.05:1.03;
    lastReflection=-1000;hud.sync();
  }
  let cruiseX=0,cruiseZ=0;
  function targets(view:View,index=-1){
    const data=poses[view];toAt.fromArray(data.at);direction.fromArray(data.from).normalize();
    let dist=data.distance,size=data.width;
    if(index>=0){const spot=spots[index],v=spot.point;toAt.set(v[0],v[1]+heights[spot.level]-(spot.aim??.45),v[2]);
      if(spot.follow==='boat'){const b=boatRoute(0,sim);cruiseX=b.x;cruiseZ=b.z;toAt.x=waterWest+b.x;toAt.z=b.z;}
      dist=spot.dist??12;size=dist*.78;
      if(spot.from)direction.fromArray(spot.from).normalize();else direction.set(.19,.33,1).normalize();
    }
    const aspect=camera.aspect,tangent=Math.tan(T.MathUtils.degToRad(camera.fov/2));
    dist=Math.max(dist,size/(2*tangent*aspect));toCam.copy(toAt).addScaledVector(direction,dist);
  }
  function begin(view:View,index=-1){
    wanted=view;pinned=index;hud.ui.view=view;hud.sync();targets(view,index);
    from.copy(camera.position);fromAt.copy(controls.target);startHeights.splice(0,3,...levels);transition=0;modeStart=performance.now();
    groups.forEach((g,i)=>{if(baseOffsets[view][i]<20)g.visible=true;});airborne.visible=groups[0].visible;
    controls.enableDamping=false;controls.update();controls.enableDamping=true;lastReflection=-1000;
  }
  function select(view:View){hud.close();begin(view);}
  function focus(index:number,origin?:DetailOrigin){const s=spots[index];hud.close();begin(s.level===1?'gallery':s.level===2?'metro':s.region||s.follow||s.water?'water':'all',index);hud.caption(index,origin);}
  function release(){
    if(wanted==='gallery'||wanted==='metro')select('all');
    burst=sim;hud.announce('天灯已从曲江岸边升起');const b=document.getElementById('release')!;b.classList.add('lit');
    window.setTimeout(()=>b.classList.remove('lit'),950);
  }
  function resize(){
    const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,w<650?1.5:1.32));renderer.setSize(w,h,false);
    targets(wanted,pinned);camera.position.copy(toCam);controls.target.copy(toAt);controls.update();transition=1;
    for(let i=0;i<3;i++){levels[i]=baseOffsets[wanted][i];groups[i].position.y=levels[i];}
    climate();
  }
  controls.addEventListener('start',()=>{dragging=true;if(transition<1){from.copy(camera.position);fromAt.copy(controls.target);}});
  controls.addEventListener('end',()=>dragging=false);
  canvas.addEventListener('keydown',e=>{if(e.key==='Home'){e.preventDefault();select('all');}if(e.key==='+'||e.key==='-'){
    direction.copy(camera.position).sub(controls.target).multiplyScalar(e.key==='+'?.82:1.22);camera.position.copy(controls.target).add(direction);controls.update();}});
  const reflect=ground.water.onBeforeRender.bind(ground.water);
  ground.water.onBeforeRender=function(...args){
    const now=performance.now();if(!alwaysReflect&&now-lastReflection<(wanted==='water'?110:370))return;
    lastReflection=now;const v1=groups[1].visible,v2=groups[2].visible;
    groups[1].visible=false;groups[2].visible=false;
    try{reflect(...args);}finally{groups[1].visible=v1;groups[2].visible=v2;}
  };
  function poseAt(f:number){
    const k=f*f*(3-2*f);
    if(!dragging){camera.position.lerpVectors(from,toCam,k);controls.target.lerpVectors(fromAt,toAt,k);}
    for(let i=0;i<3;i++)levels[i]=T.MathUtils.lerp(startHeights[i],baseOffsets[wanted][i],k);
  }
  function draw(now:number){
    if(spots[pinned]?.follow==='boat'){
      const b=boatRoute(0,sim),dx=b.x-cruiseX,dz=b.z-cruiseZ;
      toCam.x+=dx;toCam.z+=dz;toAt.x+=dx;toAt.z+=dz;
      if(transition>=1){camera.position.x+=dx;camera.position.z+=dz;controls.target.x+=dx;controls.target.z+=dz;}
      cruiseX=b.x;cruiseZ=b.z;
    }
    if(transition<1){transition=Math.min(1,(now-modeStart)/880);poseAt(transition);}
    for(let i=0;i<3;i++){
      groups[i].position.y=levels[i];
      groups[i].visible=(wanted==='metro'&&i<2||wanted==='gallery'&&i===0)?levels[i]<11:true;
    }
    const high=wanted==='gallery'?1:wanted==='metro'?2:0;
    airborne.visible=groups[0].visible;airborne.position.y=levels[0];snowFloor.value=levels[0]-.75;
    shadow.position.y=levels[2]-1.07;
    controls.update();
    const near=T.MathUtils.clamp(.023*camera.position.distanceTo(controls.target),.14,8);
    if(Math.abs(camera.near-near)>.003){camera.near=near;camera.updateProjectionMatrix();}
    camera.updateMatrixWorld();scene.updateMatrixWorld();
    animatePeople(sim);if(groups[0].visible)ground.update(sim,hud.ui.day,camera);
    if(groups[1].visible)steam(sim);trainState=metro(sim);
    liftState=lift(sim,high===0?levels:levels.map((y,i)=>i<high?heights[i]:y),high);
    const px=innerHeight*renderer.getPixelRatio();
    if(airborne.visible){
      lanternCount=skyShow(sim,sim-burst,hud.ui.day?'day':hud.ui.snow?'snow':'lantern',px);
      snow.material.uniforms.time.value=sim;snow.material.uniforms.pixel.value=px;
    }
    scene.updateMatrixWorld();glow(px,hud.ui.day?.38:.90);hud.layout(camera,levels);
    if(alwaysReflect||transition<1||now-lastShadow>1600){renderer.shadowMap.needsUpdate=true;lastShadow=now;}
    renderer.info.reset();renderer.render(scene,camera);alwaysReflect=false;
  }
  const setState=(cfg:{view?:View;day?:boolean;snow?:boolean;time?:number;tags?:boolean;focus?:number;release?:boolean;hold?:boolean})=>{
    if(cfg.view){select(cfg.view);}if(cfg.focus!==undefined)focus(cfg.focus);
    if(cfg.view||cfg.focus!==undefined){transition=1;poseAt(1);}
    if(cfg.day!==undefined)hud.ui.day=cfg.day;if(cfg.snow!==undefined)hud.ui.snow=cfg.snow;
    if(cfg.tags!==undefined)hud.ui.tags=cfg.tags;if(cfg.time!==undefined)sim=cfg.time;if(cfg.hold!==undefined)hold=cfg.hold;
    if(cfg.release)release();climate();alwaysReflect=true;draw(performance.now());
  };
  function metrics(){return{
    ready:true,view:wanted,day:hud.ui.day,snow:hud.ui.snow,time:+sim.toFixed(2),levels:levels.map(x=>+x.toFixed(2)),
    visible:groups.map(g=>g.visible),paperPeople:paperCount(),trains:trainState,lift:liftState,
    boatXZ:ground.boats.map(b=>[+b.position.x.toFixed(3),+b.position.z.toFixed(3)]),coins:ground.coins.filter(c=>c.visible).length,
    skyPositions:['索厢甲','索厢乙','朱鹮甲','朱鹮乙','红腹锦鸡','无人机'].map(n=>groups[0].getObjectByName(n)!.position.toArray().map(x=>+x.toFixed(3))),
    skyLanterns:lanternCount,snowAboveGround:snow.visible&&airborne.visible,labels:[...document.querySelectorAll<HTMLElement>('#labels button')].filter(b=>b.offsetWidth>0).map(b=>b.textContent),
    camera:camera.position.toArray().map(x=>+x.toFixed(3)),target:controls.target.toArray().map(x=>+x.toFixed(3)),distance:camera.position.distanceTo(controls.target),
    drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,frameMs:+gpuMs.toFixed(2),
  };}
  Object.assign(window,{__setDioramaState:setState,__getDioramaMetrics:metrics});
  if(location.hash==='#verify')Object.assign(window,{__dioramaProbe:(inspect:(objects:object)=>unknown)=>inspect({T,renderer,scene,groups,camera,controls})});
  resize();window.addEventListener('resize',resize);
  draw(performance.now());loading.style.opacity='0';setTimeout(()=>loading.hidden=true,500);
  function loop(now:number){
    requestAnimationFrame(loop);if(document.hidden){lastNow=0;return;}if(now<untilFrame||hold)return;
    if(lastNow){const dt=Math.max(0,now-lastNow)/1000;sim+=Math.min(dt,1);gpuMs=gpuMs*.90+(now-lastNow)*.10;}
    lastNow=now;untilFrame=now+1000/32-2;draw(now);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(()=>setTimeout(async()=>{try{await Promise.all([preparePaper(),prepareClay(),prepareExhibitArt()]);run();}catch(e){console.error(e);loading.innerHTML='<div><b>三维展柜未能打开</b><p>请在支持 WebGL 2 的浏览器中启用图形加速，然后重新打开。</p></div>'; }},16));
