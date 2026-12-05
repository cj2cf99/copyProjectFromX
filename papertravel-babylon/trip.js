import {printCard,printSymbol,printMotion,fibreSheet} from './art.js';
import {actionName,drawCast,drawFigure} from './people.js';
import {makeOcean} from './ocean.js';
import {landscapeView,drawForeground,passageAt,project,routePosition} from './scene.js';
import {landmarkPose} from './paper-world.js';
import {stops,regions,duration,positionAt,entryTime,nearbyAt,guideAtTime,broadcastAtTime,regionAtTime} from './stops.js';
import {mapStream,regionalStream,paperSheets,readAsset} from './world-stream.js';

import {createAlbum} from './plates.js';

const $=id=>document.getElementById(id);
const theatre=$('theatre'),scenery=$('scenery'),ctx=scenery.getContext('2d'),dialog=$('detail'),slider=$('position');
const tv=$('guide'),mapPerson=$('map-person'),fibres=$('paper-fibres');
fibres.style.backgroundImage='url("'+fibreSheet().toDataURL()+'")';
const entry=new URLSearchParams(location.search).get('at');
const guideMenu=$('region-select');
for(const [id,r] of Object.entries(regions)){const option=document.createElement('option');option.value=id;option.textContent=r.name;guideMenu.append(option);}
let elapsed=entryTime(entry),seaTime=elapsed-13,last=null,running=true,ready=false,frameId=0,paintId=0;
let terrain,ocean,foam=null,foamRequest=null,foamRetry=0,lastSeaPaint=NaN,lastSeaPosition=NaN;
let selectedWhilePaused=false,chosen=null,detailStop=null,focusBefore=null,regionKey='',detailAnimation=0;
let waysideMark=null,stage=null,photo=0;
const nextArt=$('next-art');
const album=createAlbum((spot,index)=>{
  if(chosen===spot&&index===0)album.display($('tv-art'),spot);
  if(detailStop===spot&&photo===index&&dialog.open)showPlate(spot);
  repaint();
});
const marks=new Map();
function text(el,value){if(el.textContent!==value)el.textContent=value;}
function repaint(){
  if(ready && !(running&&frameId) && !paintId && !dialog.open && !document.hidden)paintId=requestAnimationFrame(()=>{paintId=0;if(!dialog.open)draw(0,selectedWhilePaused);});
}
function makeMark(stop,button){
  const [x,y]=project(...(stop.ll||routePosition(stop.at)));let paper;
  return {x,y,stop,button,reachKm:stop.wayside?8:stop.reachKm,
    cutout:()=>album.cutout(stop),
    animate(c,t){printMotion[stop.id]?.(c,t);drawCast(c,stop,t);},
    print(){
      if(!paper){paper=document.createElement('canvas');paper.width=300;paper.height=210;paper.dataset.print=stop.id;printSymbol(paper,stop.art);}
      return paper;
    }};
}
const tiles=mapStream(repaint),places=regionalStream(repaint);
function syncRegion(seconds){
  const ids=nearbyAt(seconds);places.view(ids);
  const next=ids.join('/');if(regionKey===next)return;regionKey=next;album.keep(ids);
  for(const [id,m] of marks)if(!ids.includes(m.stop.region)){m.button.remove();marks.delete(id);}
  for(const stop of stops){
    if(!ids.includes(stop.region)||marks.has(stop.id))continue;
    const button=document.createElement('button');button.type='button';button.className='landmark';button.hidden=button.disabled=true;
    button.dataset.staticAction='';button.dataset.stop=stop.id;button.setAttribute('aria-label','打开'+(stop.label??stop.name)+'介绍');
    const name=document.createElement('span');name.className='stand-name';name.textContent=stop.short;button.append(name);
    button.onclick=()=>openStop(stop,button);$('landmarks').append(button);
    marks.set(stop.id,makeMark(stop,button));
  }
  const region=regions[ids[0]];guideMenu.value=ids[0];text($('pref-name'),region.name);text($('pref-roman'),region.roman);text($('chapter-route'),region.towns);
}
function updateTV(s,snap){
  if(s===chosen)return;
  const turn=chosen&&!s.wayside&&!snap,art=$('tv-art');
  chosen=s;theatre.dataset.broadcast=s.id;
  waysideMark=s.wayside?makeMark(s,null):null;
  text($('tv-channel'),regions[s.region].name+' · '+s.category);text($('tv-title'),s.label??s.name);
  text($('tv-caption'),s.caption);tv.setAttribute('aria-label','打开'+(s.label??s.name)+'介绍');
  mapPerson.setAttribute('aria-label','打开'+s.name+'的人物故事');
  printSymbol(art,s.art);
  drawCast(art.getContext('2d'),s,.9);
  art.removeAttribute('aria-label');album.display(art,s);
  if(turn)art.animate([{transform:'perspective(100px) rotateY(-25deg)'},{transform:'none'}],{duration:170,easing:'ease-out'});
}
function showDetail(s,doc){
  if(detailStop!==s||!dialog.open)return;
  const d=doc.details[s.id];for(const key of ['japanese','lead','look','access'])text($('detail-'+key),d[key]);
  text($('detail-story'),d.people);
  const refs=$('detail-sources');refs.replaceChildren();
  for(const [name,url] of d.sources){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=name;refs.append(a);}
}
function loadDetail(s){
  const doc=places.peek(s.region);if(doc){showDetail(s,doc);return;}
  places.get(s.region).then(d=>showDetail(s,d)).catch(()=>{
    if(detailStop!==s||!dialog.open)return;
    text($('detail-access'),'介绍暂时未读入。');const retry=document.createElement('button');retry.textContent='重试';retry.onclick=()=>{retry.remove();loadDetail(s);};$('detail-sources').replaceChildren(retry);
  });
}
function showPlate(spot){
  const count=album.count(spot);
  nextArt.hidden=count<2;text(nextArt,'翻图 '+(photo+1)+' / '+count+' ›');
  const loaded=album.display($('detail-art'),spot,photo);
  $('detail-people').hidden=loaded;
}
nextArt.onclick=()=>{
  if(!detailStop)return;
  photo=(photo+1)%album.count(detailStop);showPlate(detailStop);
};
function openStop(s,trigger){
  if(!s||dialog.open)return;
  detailStop=s;focusBefore=trigger;dialog.style.setProperty('--spot-ink',s.ink);
  text($('detail-category'),s.town+' / '+s.category);text($('detail-title'),s.name);text($('detail-place'),s.roman||regions[s.region].roman);
  text($('detail-lead'),s.caption);text($('detail-japanese'),'');text($('detail-look'),'正在读取介绍…');text($('detail-access'),'');$('detail-sources').replaceChildren();
  const art=$('detail-art');art.width=800;art.height=375;printCard(art,s.art);
  text($('detail-action'),actionName(s));text($('detail-story'),'');paintDetailPeople(s,0);photo=0;showPlate(s);
  dialog.showModal();$('close-detail').focus({preventScroll:true});last=null;stopFrames();loadDetail(s);
}
function paintDetailPeople(spot,t){
  const canvas=$('detail-people'),g=canvas.getContext('2d');
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
  g.setTransform(canvas.width/320,0,0,canvas.height/150,0,0);
  if(spot.art===0)drawFigure(g,'camera',t,53,126,1,.88);
  else if(spot.art===1)drawFigure(g,'bow',t,182,135,1,1);
  else if(spot.art===2)drawFigure(g,'surf',t,53,125,1,1.1);
  else{g.translate(63,-2);g.scale(196/150,138/105);drawCast(g,spot,t);}
}
function playGesture(){
  cancelAnimationFrame(detailAnimation);
  const spot=detailStop;let begin;
  $('detail-people').hidden=false;
  function gesture(ts){
    if(!dialog.open||detailStop!==spot)return;
    begin??=ts;const t=(ts-begin)/1000;paintDetailPeople(spot,t);
    if(t<2.25)detailAnimation=requestAnimationFrame(gesture);else showPlate(spot);
  }
  detailAnimation=requestAnimationFrame(gesture);
}
$('detail-action').onclick=playGesture;
mapPerson.onclick=()=>{openStop(chosen,mapPerson);playGesture();};
tv.onclick=()=>openStop(chosen,tv);
function closeStop(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{cancelAnimationFrame(detailAnimation);detailStop=null;(focusBefore?.isConnected&&!focusBefore.disabled?focusBefore:tv).focus({preventScroll:true});last=null;repaint();requestFrame();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeStop();}});
$('close-detail').onclick=closeStop;$('return').onclick=closeStop;
function setPlayback(on){
  running=on;selectedWhilePaused=false;last=null;playLabel();
  $('play').classList.toggle('paused',!on);
  if(on)requestFrame();else stopFrames();
}
function playLabel(){const label=running?'暂停':elapsed>=duration?'重播':'继续';$('play').setAttribute('aria-label',label+'行程');text($('play').querySelector('span'),label);}
function togglePlayback(){if(!running&&elapsed>=duration)$('restart').click();else setPlayback(!running);}
$('play').onclick=togglePlayback;
$('restart').onclick=()=>{elapsed=0;seaTime=-13;chosen=null;setPlayback(true);draw(0);};
guideMenu.onchange=()=>{elapsed=entryTime(guideMenu.value);seaTime=elapsed-13;last=null;selectedWhilePaused=!running;playLabel();draw(0,selectedWhilePaused);};
slider.oninput=()=>{elapsed=Number(slider.value)*duration/1000;selectedWhilePaused=!running;playLabel();draw(0,selectedWhilePaused);};
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!dialog.open&&!$('site-drawer')?.open&&!e.target.closest('button,a,input,select')){e.preventDefault();togglePlayback();}});
const angle=$('view-angle');
let overhead=false,tilt=0,tiltFrame=0;
angle.onclick=()=>{
  overhead=!overhead;
  angle.setAttribute('aria-pressed',String(overhead));
  angle.setAttribute('aria-label',overhead?'斜看地图':'俯瞰地图');
  text(angle.querySelector('span'),overhead?'斜看':'俯瞰');
  cancelAnimationFrame(tiltFrame);
  const start=performance.now(),from=tilt;
  function move(now){
    const t=Math.min(1,Math.max(0,(now-start)/450));
    tilt=from+(Number(overhead)-from)*t*t*(3-2*t);
    stage.tilt(tilt);repaint();
    if(t<1)tiltFrame=requestAnimationFrame(move);
  }
  tiltFrame=requestAnimationFrame(move);
};
function viewAt(p){
  const v=landscapeView(theatre.clientWidth,theatre.clientHeight,p);
  v.tv={left:tv.offsetLeft,top:tv.offsetTop,right:tv.offsetLeft+tv.offsetWidth,bottom:tv.offsetTop+tv.offsetHeight};return v;
}
function updateFoam(p){
  const needed=p>.30 && p<1.10;
  if(!needed){foamRequest?.abort();foamRequest=null;foam?.close();foam=null;return;}
  if(foam||foamRequest||performance.now()<foamRetry)return;
  const request=new AbortController();foamRequest=request;
  readAsset('./assets/crest-ink.webp','image',request.signal).then(bitmap=>{
    if(foamRequest!==request){bitmap.close();return;}foam=bitmap;lastSeaPaint=NaN;repaint();
  }).catch(()=>{if(!request.signal.aborted)foamRetry=performance.now()+2400;}).finally(()=>{if(foamRequest===request)foamRequest=null;});
}
function clockText(seconds){return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(Math.floor(seconds)%60).padStart(2,'0');}
const totalTime=clockText(duration);
function draw(dt,snap=false){
  if(!ready||document.hidden||dialog.open)return;
  const p=positionAt(elapsed),view=viewAt(p),{w,h}=view;if(!w||!h)return;
  view.seconds=elapsed;view.stage=stage;
  const dpr=Math.min(window.devicePixelRatio||1,1.6),cw=Math.round(w*dpr),ch=Math.round(h*dpr),resized=scenery.width!==cw||scenery.height!==ch;
  for(const cv of [scenery,$('ocean')])if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}
  const [paperX,paperY]=view.screen(0,0);
  fibres.style.transform='translate3d('+paperX%96+'px,'+paperY%96+'px,0)';
  syncRegion(elapsed);tiles.view(view);updateFoam(p);
  const focus=guideAtTime(elapsed),broadcast=broadcastAtTime(elapsed),region=regionAtTime(elapsed);
  theatre.dataset.feature=focus.id;
  view.featureAt=broadcast.at;view.broadcast=broadcast;updateTV(broadcast,snap);
  if(resized||!Number.isFinite(lastSeaPaint)||Math.abs(seaTime-lastSeaPaint)>=1/40||p!==lastSeaPosition && dt===0){
    ocean.draw(w,h,seaTime,view,t=>viewAt(positionAt(Math.min(duration,elapsed+t))),p>.32 && p<1.10,foam);lastSeaPaint=seaTime;lastSeaPosition=p;
  }
  const poses=[];
  for(const mark of marks.values()){
    const node=mark.button,pose=landmarkPose(mark,view,dt,snap);node.hidden=!pose;
    if(!pose){node.disabled=true;node.dataset.upright='false';continue;}
    pose.focused=mark.stop===broadcast;poses.push(pose);
    node.style.left=pose.x+'px';node.style.top=pose.y+'px';node.style.width=pose.w+'px';node.style.height=pose.h+'px';
    const a=stage?Math.cos(stage.yaw):.98,b=stage?Math.sin(stage.yaw)*stage.elevation:.085;
    node.style.transform='translate(-50%,-100%) matrix('+a+','+b+','+pose.shear+','+pose.rise+',0,0)';
    node.style.setProperty('--name-opacity',Math.max(0,Math.min(1,(pose.fold-.55)/.4)));
    const spring=mark.motion.spring;
    // 经过直立位置时可能仍在高速摆动，用剩余振幅判定可点，避免触点一闪即逝。
    const settled=spring.locked && Math.hypot(pose.fold-1,spring.v/spring.wL)<.055;
    node.disabled=!pose.near||!settled||pose.grow<.90;
    node.style.zIndex=mark.stop===focus?'2':'1';node.dataset.upright=String(!node.disabled);
  }
  let windowPoint;
  if(waysideMark){
    const pose=landmarkPose(waysideMark,view,dt,snap);
    if(pose){
      pose.focused=true;poses.push(pose);
      if(pose.near && pose.grow>.90 && waysideMark.motion.spring.locked && Math.abs(pose.fold-1)<.055)
        windowPoint={x:pose.x-pose.shear*pose.h*.42,y:pose.y-pose.rise*pose.h*.42,w:pose.w*.90,h:pose.h*.85};
    }
  }
  terrain.pieces=places.pieces;
  const streetPerson=drawForeground(ctx,view,p,seaTime,terrain,{x:cw/w,y:ch/h},poses,dt,snap);
  const point=windowPoint||streetPerson;
  mapPerson.hidden=!point;
  if(point){
    mapPerson.style.left=point.x+'px';mapPerson.style.top=point.y+'px';
    mapPerson.style.width=Math.max(44,point.w||0)+'px';mapPerson.style.height=Math.max(44,point.h||0)+'px';
  }
  const passage=passageAt(p);theatre.dataset.transport=passage?.[2]||'car';theatre.dataset.region=region;
  theatre.dataset.tiles=String(tiles.resident);theatre.dataset.pending=String(tiles.pending);theatre.dataset.regions=String(places.size);
  const town=broadcast.region===region?broadcast.town:'行驶中';
  text($('route-label'),passage?.[3]||(elapsed>=duration?'抵达鹿儿岛中央站':regions[region].name+' · '+town));
  text($('clock'),clockText(elapsed)+' / '+totalTime);
  const value=Math.round(elapsed/duration*1000);if(slider.value!==String(value))slider.value=value;
  slider.style.setProperty('--filled',value/10+'%');slider.setAttribute('aria-valuetext',town+'，'+Math.round(value/10)+'%');
}
function stopFrames(){cancelAnimationFrame(frameId);frameId=0;}
function requestFrame(){if(ready&&running&&!dialog.open&&!document.hidden&&!frameId)frameId=requestAnimationFrame(frame);}
function frame(now){frameId=0;if(!running||dialog.open||document.hidden)return;
  const dt=last===null?0:Math.max(0,(now-last)/1000);last=now;elapsed=Math.min(duration,elapsed+dt);seaTime+=dt;
  // 弹簧内部按 1/240 秒积分，慢帧也要跟上行程，否则短站会在锁定前驶离。
  draw(Math.min(.5,dt));if(elapsed>=duration)setPlayback(false);else requestFrame();
}
document.addEventListener('visibilitychange',()=>{last=null;if(document.hidden)stopFrames();else{repaint();requestFrame();}});
new ResizeObserver(repaint).observe(theatre);window.addEventListener('pageshow',()=>{last=null;requestFrame();});
async function boot(){
  const load=$('loading');load.hidden=false;text(load,'正在铺开纸景…');
  try{
    const [main,waterMask]=await Promise.all([readAsset('./assets/corridor/overview.webp','image'),readAsset('./assets/corridor/water.rle','bytes')]);
    terrain={main,tiles,pieces:[],sheets:paperSheets(repaint)};ocean=makeOcean($('ocean'),waterMask);
    try{stage=window.PaperStage.createDiorama($('stage'),repaint);}
    catch(error){console.warn('WebGL 不可用，沿用 Canvas 纸景。',error);$('stage').hidden=true;}
    angle.hidden=!stage;
    ready=true;load.hidden=true;theatre.dataset.renderer=stage?'babylon':'canvas2d';draw(0);requestFrame();
  }catch(error){console.error(error);load.hidden=false;load.replaceChildren(document.createTextNode('纸景加载失败。'));const retry=document.createElement('button');retry.textContent='重试';retry.onclick=boot;load.append(retry);}
}
boot();
