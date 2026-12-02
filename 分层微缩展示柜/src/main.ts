import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';
import { Part } from './craft';
import { M,snowLevel,snowFloor,exhibitLights } from './materials';
import { paintSky,skyLights,snowfall,groundShadow } from './atmosphere';
import { lightEnvironment,fixtureGlow } from './optics';
import { buildGround } from './ground';
import { buildGallery } from './gallery';
import { buildMetro } from './metro';
import { buildLift,heights } from './lift';
import { liftJourney,landingFeet } from './journey';
import { animatePeople,distantPeople,paperCount } from './people';
import { preparePaper } from './art';
import { prepareExhibitArt } from './exhibit-art';
import { prepareClay } from './clay';
import { prepareFoodPhotos } from './food';
import { snowStone } from './nature';
import { plaque } from './display';
import { halfD,waterWest } from './plan';
import { arch,boatRoute } from './canal';
import { batchFixed,updateFineDetails } from './batch';
import { renderMeter } from './render-meter';
import { initInterface,spots,type View,type DetailOrigin,type DetailView } from './interface';

const canvas=document.querySelector<HTMLCanvasElement>('#world')!,sky=document.querySelector<HTMLCanvasElement>('#sky')!;
const loading=document.getElementById('loading')!;
type Pose={at:[number,number,number],from:[number,number,number],distance:number,width:number};
const poses:Record<View,Pose>={
  all:{at:[0,-4.22,2.1],from:[.29,.30,1],distance:85.7,width:63.9},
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
  const meter=renderMeter(renderer);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  const camera=new T.PerspectiveCamera(31,1,.12,550),scene=new T.Scene();
  scene.matrixAutoUpdate=false;
  lightEnvironment(renderer,scene);
  const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.11;controls.rotateSpeed=.65;controls.zoomSpeed=.90;
  controls.minDistance=1.55;controls.maxDistance=396;controls.minPolarAngle=.17;controls.maxPolarAngle=Math.PI*.496;controls.enablePan=true;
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
  for(const group of groups){group.updateMatrix();group.matrixAutoUpdate=false;}
  const crowd=distantPeople(groups);
  for(const g of groups)g.traverse(o=>{if(o instanceof T.Mesh&&o!==ground.water&&!o.material.transparent&&!o.userData.depthOnly){o.castShadow=!o.userData.trainBody;o.receiveShadow=true;}});
  const pools=[
    [0,1.7,4.7,6.25,80,12,0xffcd8b],[0,23.3,.70,10.2,15,5.2,0xffac52],
    [1,.25,2.85,13.4,13,8,0xffb45b],[1,-9.65,2.85,12.80,9.5,7,0xffb055],
    [1,14.4,2.20,12.8,15,11,0xffc180],[2,-4.8,2.58,2.55,8,9,0xd7eeff],
    [2,7.6,2.75,-3.7,8,10,0xffedce],
  ];
  for(const [tier,x,y,z,power,distance,color] of pools){const lamp=new T.PointLight(color,power,distance,2);lamp.position.set(x,y,z);groups[tier].add(lamp);}
  const shadow=groundShadow(scene);shadow.position.y=heights[2]-1.07;shadow.scale.set(83,56,1);
  const airborne=new T.Group();scene.add(airborne);const skyShow=skyLights(airborne),snow=snowfall(airborne);
  const glow=fixtureGlow(scene);
  const toCam=new T.Vector3(),toAt=new T.Vector3(),from=new T.Vector3(),fromAt=new T.Vector3(),direction=new T.Vector3();
  let wanted:View='all',pinned=-1,transition=1,modeStart=0,lastNow=0,sim=3.15,hold=false,burst=-60,lanternCount=0;
  let lastReflection=-1000,lastShadow=-1000,alwaysReflect=true,trainState:ReturnType<typeof metro>=[],liftState:ReturnType<typeof lift>|undefined;
  let dragging=false,untilFrame=0;
  const startHeights=[...heights],levels=[...heights];
  let guiding=false,journeyStart=0;
  const tourOffset=new T.Vector3(),tourChange=new T.Vector3();
  function walkingCamera(out:T.Vector3,x:number,z:number,floor:number){
    // 乘梯看朝东的轿门。进入展厅才转向衣案，出城时沿券道看过去。
    const turn=T.MathUtils.smoothstep;
    let angle=-.39,distance=2.04,rise=.48;
    if(floor===1){
      const bend=turn(6.08-z,0,.88),aisle=turn(17.1-x,0,1.55)*turn(z,5.45,8.27);
      const westAisle=turn(17.1-x,0,1.40);
      angle=-.39-1.05*Math.max(bend,westAisle)-3.27*aisle;
      distance=1.88+.39*aisle;rise=.46+.22*aisle;
    }else if(floor===0){
      // 门内、门外以一次正反打交接。绕半圈会让眼点穿进城墙。
      const arrival=turn(16.25-x,0,1.65);
      angle=z<8.35?-.25+1.76*turn(z,6.08,6.64):-3.14-2.55*arrival;
      distance=1.83+.48*arrival;rise=.20+.11*arrival;
    }
    return out.set(distance*Math.cos(angle),rise,distance*Math.sin(angle));
  }
  function tourLens(){camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(Math.tan(T.MathUtils.degToRad(19.5)),.39/camera.aspect)));camera.updateProjectionMatrix();}
  const tourNav=document.getElementById('journeyNav')!,tourStop=document.getElementById('journeyStop')!;
  let detailActive:DetailView=false,tracked:T.Object3D|undefined;
  const trackingOffset=new T.Vector3(),trackingDelta=new T.Vector3();
  const hud=initInterface(select,climate,release,()=>select(wanted),focus,()=>hud.layout(camera,levels),startJourney,showDetail);
  document.getElementById('leaveJourney')!.onclick=()=>select(wanted);
  function climate(){
    const {day,snow:fall}=hud.ui;
    paintSky(sky,day?'day':fall?'snow':'lantern',day&&fall);snow.visible=fall;snowLevel.value=fall?1:0;snowStone(fall);
    hemi.color.setHex(day?0xe0edf2:fall?0xb6cee2:0x9fbbdc);hemi.groundColor.setHex(day?0xbda080:0x745845);hemi.intensity=day?1.54:fall?1.02:.78;
    key.color.setHex(day?0xfff5e7:fall?0xd5e7fa:0xe6d3bc);key.intensity=day?2.34:fall?1.50:1.14;
    rim.color.setHex(day?0xe2ebf1:0x8daecc);rim.intensity=day?1.16:1.52;fill.color.setHex(day?0xd9ded5:0xc4c6cd);fill.intensity=day?.68:.34;
    M.silk.emissiveIntensity=day?.15:.54;M.lamp.emissiveIntensity=day?.28:.78;exhibitLights(day);
    scene.environmentIntensity=day?.66:.33;renderer.toneMappingExposure=day?1.05:1.03;
    lastReflection=-1000;lastShadow=-1000;hud.sync();
  }
  const up=new T.Vector3(0,1,0);
  function courseAt(time:number){
    const b=boatRoute(0,time),stern=boatRoute(0,time-3.65);
    const passage=1-T.MathUtils.smoothstep(Math.hypot(stern.z-arch.z,stern.x-arch.x),1.3,5.7);
    return {x:waterWest+b.x,z:b.z,yaw:Math.atan2(stern.x-b.x,stern.z-b.z),length:Math.hypot(stern.x-b.x,stern.z-b.z),
      lookY:.34+.89*passage,eyeY:1.00+.43*passage,fov:31+27*passage};
  }
  let cruise=courseAt(sim);
  function targets(view:View,index=-1){
    tracked=undefined;
    const data=poses[view];toAt.fromArray(data.at);direction.fromArray(data.from).normalize();
    let dist=data.distance,size=data.width;
    if(index>=0){const spot=spots[index],v=spot.point;toAt.set(v[0],v[1]+heights[spot.level]-(spot.aim??.45),v[2]);
      dist=spot.dist??12;size=dist*.78;
      if(spot.from)direction.fromArray(spot.from).normalize();else direction.set(.19,.33,1).normalize();
      const shot=detailActive&&spot[detailActive];
      if(shot){toAt.fromArray(shot.at);toAt.y+=heights[spot.level];
        if(shot.track){tracked=scene.getObjectByName(shot.track);trackingOffset.fromArray(shot.at);
          if(tracked)tracked.getWorldPosition(toAt).add(trackingOffset);}
        direction.fromArray(shot.from).normalize();dist=shot.dist;size=dist*.78;
      }else if(spot.follow==='boat'){
        cruise=courseAt(sim);toAt.set(cruise.x,cruise.lookY,cruise.z);
        direction.set(Math.sin(cruise.yaw)*cruise.length,cruise.eyeY-cruise.lookY,Math.cos(cruise.yaw)*cruise.length);
        dist=direction.length();size=dist*.78;direction.normalize();
      }
    }
    // 竖屏近景张开视野，眼点仍在展品前的通道内，避免退到邻摊后面。
    controls.minDistance=Math.min(1.55,dist*.82);
    const aspect=camera.aspect,baseTangent=Math.tan(T.MathUtils.degToRad((spots[index]?.follow==='boat'?cruise.fov:31)/2));
    const tangent=index>=0?Math.max(baseTangent,.39/aspect):baseTangent;
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(tangent));camera.updateProjectionMatrix();
    dist=Math.max(dist,size/(2*tangent*aspect));toCam.copy(toAt).addScaledVector(direction,dist);
  }
  function begin(view:View,index=-1){
    wanted=view;pinned=index;hud.ui.view=view;hud.sync();targets(view,index);
    from.copy(camera.position);fromAt.copy(controls.target);startHeights.splice(0,3,...levels);transition=0;modeStart=performance.now();
    groups.forEach((g,i)=>{if(baseOffsets[view][i]<20)g.visible=true;});airborne.visible=groups[0].visible;
    controls.enableDamping=false;controls.update();controls.enableDamping=true;lastReflection=-1000;
  }
  function endJourney(){guiding=false;tourNav.hidden=true;}
  function select(view:View){detailActive=false;endJourney();hud.close();begin(view);}
  function focus(index:number,origin?:DetailOrigin){detailActive=false;endJourney();const s=spots[index];hud.close();begin(s.level===1?'gallery':s.level===2?'metro':s.region||s.follow||s.water?'water':'all',index);hud.caption(index,origin);}
  function showDetail(active:DetailView){
    if(pinned<0||(active&&!spots[pinned][active]))return;
    detailActive=active;begin(wanted,pinned);
  }
  function startJourney(){
    detailActive=false;tracked=undefined;
    hud.close();journeyStart=sim;guiding=true;tourNav.hidden=false;
    begin('metro',spots.findIndex(s=>s.name==='登城电梯站口'));
    tourLens();walkingCamera(tourOffset,14.2,9.15,2);
    toAt.set(14.2,heights[2]+landingFeet[2]+.67,9.15);toCam.copy(toAt).add(tourOffset);
    levels.splice(0,3,...heights);lastShadow=-1000;
  }
  function release(){
    if(wanted==='gallery'||wanted==='metro')select('all');
    burst=sim;hud.announce('天灯已从曲江岸边升起');const b=document.getElementById('release')!;b.classList.add('lit');
    window.setTimeout(()=>b.classList.remove('lit'),950);
  }
  function resize(){
    const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,w<650?1.5:1.32));renderer.setSize(w,h,false);
    if(guiding){tourLens();climate();return;}
    targets(wanted,pinned);camera.position.copy(toCam);controls.target.copy(toAt);controls.update();transition=1;
    for(let i=0;i<3;i++){levels[i]=baseOffsets[wanted][i];setLevel(i);}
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
    try{meter.measure('mirror',()=>reflect(...args));}finally{groups[1].visible=v1;groups[2].visible=v2;}
  };
  function poseAt(f:number){
    const k=f*f*(3-2*f);
    if(!dragging){camera.position.lerpVectors(from,toCam,k);controls.target.lerpVectors(fromAt,toAt,k);}
    for(let i=0;i<3;i++)levels[i]=T.MathUtils.lerp(startHeights[i],baseOffsets[wanted][i],k);
  }
  function setLevel(i:number){
    if(groups[i].position.y!==levels[i]){groups[i].position.y=levels[i];groups[i].updateMatrix();}
  }
  function draw(now:number){
    if(spots[pinned]?.follow==='boat'){
      const next=courseAt(sim),dx=next.x-cruise.x,dz=next.z-cruise.z;
      const fov=Math.max(next.fov,T.MathUtils.radToDeg(2*Math.atan(.39/camera.aspect)));
      if(Math.abs(fov-camera.fov)>.015){camera.fov=fov;camera.updateProjectionMatrix();}
      const follow=(eye:T.Vector3,target:T.Vector3)=>{
        eye.sub(target).applyAxisAngle(up,next.yaw-cruise.yaw);
        eye.x*=next.length/cruise.length;eye.z*=next.length/cruise.length;
        eye.y+=(next.eyeY-next.lookY)-(cruise.eyeY-cruise.lookY);
        target.y+=next.lookY-cruise.lookY;target.x+=dx;target.z+=dz;eye.add(target);
      };
      follow(toCam,toAt);if(transition>=1)follow(camera.position,controls.target);cruise=next;
    }
    if(transition<1){transition=Math.min(1,(now-modeStart)/880);poseAt(transition);}
    const tourTime=sim-journeyStart;
    const high=guiding?liftJourney(tourTime).floor:wanted==='gallery'?1:wanted==='metro'?2:0;
    if(guiding){levels.splice(0,3,...heights);const v:View=high===2?'metro':high===1?'gallery':'all';
      if(v!==wanted){wanted=v;hud.ui.view=v;hud.sync();lastShadow=-1000;}}
    for(let i=0;i<3;i++){
      setLevel(i);
      groups[i].visible=guiding?i>=high:(wanted==='metro'&&i<2||wanted==='gallery'&&i===0)?levels[i]<11:true;
    }
    airborne.visible=groups[0].visible;airborne.position.y=levels[0];snowFloor.value=levels[0]-.75;
    shadow.position.y=levels[2]-1.07;
    liftState=lift(tourTime,high===0?levels:levels.map((y,i)=>i<high?heights[i]:y),high,guiding);
    if(guiding){
      // 楼板在乘客抵达该层后显现，镜头不会从下一层的地板下面穿进去。
      groups.forEach((g,i)=>{g.visible=i>=high&&liftState!.feet>=heights[i]-.015;});
      airborne.visible=groups[0].visible;
      walkingCamera(tourChange,liftState.x,liftState.z,liftState.floor);
      tourChange.sub(tourOffset);toCam.add(tourChange);
      if(transition>=1)camera.position.add(tourChange);tourOffset.add(tourChange);
      const next=direction.set(liftState.x,liftState.feet+.66,liftState.z).sub(toAt);
      toAt.add(next);toCam.add(next);if(transition>=1){camera.position.add(next);controls.target.add(next);}
      const label=liftState.label+' · '+liftState.action;if(label!==tourStop.textContent)tourStop.textContent=label;
    }
    controls.update();
    const focusDistance=camera.position.distanceTo(controls.target);
    // 贴城门跟人时剖开镜头前的灯与桥栏，保持游客和她身后的街道可见。
    const crossing=guiding&&liftState?.floor===0&&liftState.x>18.34&&liftState.z>6.12&&liftState.z<8.42;
    const near=crossing?Math.max(.14,focusDistance-.19):T.MathUtils.clamp(.023*focusDistance,.14,8);
    if(Math.abs(camera.near-near)>.003){camera.near=near;camera.updateProjectionMatrix();}
    camera.updateMatrixWorld();
    animatePeople(sim);if(groups[0].visible)ground.update(sim,hud.ui.day,camera);
    if(groups[1].visible)steam(sim,camera);trainState=metro(sim);
    if(tracked){
      tracked.getWorldPosition(trackingDelta).add(trackingOffset).sub(toAt);toAt.add(trackingDelta);toCam.add(trackingDelta);
      if(transition>=1){camera.position.add(trackingDelta);controls.target.add(trackingDelta);camera.updateMatrixWorld();}
    }
    const close=camera.position.distanceTo(controls.target)<40;
    const nativeRatio=Math.min(devicePixelRatio,innerWidth<650?1.5:1.32);
    const highResolution=innerWidth*innerHeight*nativeRatio*nativeRatio>=1800000;
    const pixelRatio=nativeRatio*(!close&&highResolution?.84:1);
    if(Math.abs(renderer.getPixelRatio()-pixelRatio)>.001)renderer.setPixelRatio(pixelRatio);
    const px=innerHeight*pixelRatio;
    if(airborne.visible){
      lanternCount=skyShow(sim,sim-burst,hud.ui.day?'day':hud.ui.snow?'snow':'lantern',px);
      snow.material.uniforms.time.value=sim;snow.material.uniforms.pixel.value=px;
    }
    scene.updateMatrixWorld();crowd(!close,camera);updateFineDetails(camera,px,levels);glow(px,hud.ui.day?.38:.90);hud.layout(camera,levels);
    const mirror=ground.water.getRenderTarget(),mw=close?640:320;
    if(mirror.width!==mw){mirror.setSize(mw,close?448:224);lastReflection=-1000;}
    snow.geometry.setDrawRange(0,close?1700:850);
    if(alwaysReflect||transition<1||now-lastShadow>(close?125:265)){renderer.shadowMap.needsUpdate=true;lastShadow=now;}
    renderer.info.reset();meter.start(now,!hold);
    // 光晕已经取得本帧的世界矩阵，主画面及水面倒影共用这次更新。
    scene.matrixWorldAutoUpdate=false;
    try{renderer.render(scene,camera);}finally{scene.matrixWorldAutoUpdate=true;}
    meter.end(now,close);alwaysReflect=false;
  }
  const setState=(cfg:{view?:View;day?:boolean;snow?:boolean;time?:number;tags?:boolean;focus?:number;detail?:boolean|'alternate';release?:boolean;hold?:boolean})=>{
    if(cfg.time!==undefined)sim=cfg.time;
    if(cfg.view){select(cfg.view);}if(cfg.focus!==undefined)focus(cfg.focus);
    if(cfg.detail&&pinned>=0){
      const choice=cfg.detail==='alternate'?'alternate':'detail';
      if(spots[pinned][choice]){showDetail(choice);hud.detailState(choice);}
    }
    if(cfg.view||cfg.focus!==undefined||cfg.detail){transition=1;poseAt(1);}
    if(cfg.day!==undefined)hud.ui.day=cfg.day;if(cfg.snow!==undefined)hud.ui.snow=cfg.snow;
    if(cfg.tags!==undefined)hud.ui.tags=cfg.tags;if(cfg.hold!==undefined&&cfg.hold!==hold){hold=cfg.hold;lastNow=0;untilFrame=0;}
    if(cfg.release)release();if(cfg.day!==undefined||cfg.snow!==undefined)climate();else hud.sync();
    alwaysReflect=true;draw(performance.now());
  };
  function metrics(){return{
    ready:true,view:wanted,day:hud.ui.day,snow:hud.ui.snow,time:+sim.toFixed(2),levels:levels.map(x=>+x.toFixed(2)),
    visible:groups.map(g=>g.visible),paperPeople:paperCount(),trains:trainState,lift:liftState,
    boatXZ:ground.boats.map(b=>[+b.position.x.toFixed(3),+b.position.z.toFixed(3)]),coins:ground.coins.filter(c=>c.visible).length,
    skyPositions:['索厢甲','索厢乙','朱鹮甲','朱鹮乙','红腹锦鸡','无人机'].map(n=>groups[0].getObjectByName(n)!.position.toArray().map(x=>+x.toFixed(3))),
    skyLanterns:lanternCount,snowAboveGround:snow.visible&&airborne.visible,labels:[...document.querySelectorAll<HTMLElement>('#labels button')].filter(b=>b.offsetWidth>0).map(b=>b.textContent),
    camera:camera.position.toArray().map(x=>+x.toFixed(3)),target:controls.target.toArray().map(x=>+x.toFixed(3)),distance:camera.position.distanceTo(controls.target),
    drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,frameMs:meter.stats().frameMs,performance:meter.stats(),
  };}
  Object.assign(window,{__setDioramaState:setState,__getDioramaMetrics:metrics});
  if(location.hash==='#verify')Object.assign(window,{__dioramaProbe:(inspect:(objects:object)=>unknown)=>inspect({T,renderer,scene,groups,camera,controls,spots})});
  resize();window.addEventListener('resize',resize);
  draw(performance.now());loading.style.opacity='0';setTimeout(()=>loading.hidden=true,500);
  function loop(now:number){
    requestAnimationFrame(loop);if(document.hidden){lastNow=0;untilFrame=0;return;}if(now+.65<untilFrame||hold)return;
    if(lastNow)sim+=Math.min(1,Math.max(0,now-lastNow)/1000);
    lastNow=now;untilFrame=Math.max(now,untilFrame+1000/60);draw(now);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(()=>setTimeout(async()=>{try{await Promise.all([preparePaper(),prepareClay(),prepareExhibitArt(),prepareFoodPhotos()]);run();}catch(e){console.error(e);loading.innerHTML='<div><b>三维展柜未能打开</b><p>请在支持 WebGL 2 的浏览器中启用图形加速，然后重新打开。</p></div>'; }},16));
