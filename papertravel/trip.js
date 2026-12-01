import {printCard,printSymbol,printMotion,fibreSheet} from './art.js';
import {makeOcean} from './ocean.js';
import {landscapeView,drawForeground,passageAt,project,routePosition} from './scene.js';
import {landmarkPose} from './paper-world.js';
import {stops,regions,duration,positionAt,entryTime,nearbyAt,guideAtTime,regionAtTime} from './stops.js';
import {mapStream,regionalStream,paperSheets,readAsset} from './world-stream.js';

const $=id=>document.getElementById(id);
const theatre=$('theatre'),scenery=$('scenery'),ctx=scenery.getContext('2d'),dialog=$('detail'),slider=$('position');
const tv=$('guide'),fibres=$('paper-fibres');
fibres.style.backgroundImage='url("'+fibreSheet().toDataURL()+'")';
const entry=new URLSearchParams(location.search).get('at');
const guideMenu=$('region-select');
for(const [id,r] of Object.entries(regions)){const option=document.createElement('option');option.value=id;option.textContent=r.name;guideMenu.append(option);}
let elapsed=entryTime(entry),seaTime=elapsed-13,last=null,running=true,ready=false,frameId=0,paintId=0;
let terrain,ocean,foam=null,foamRequest=null,foamRetry=0,lastSeaPaint=NaN,lastSeaPosition=NaN;
let selectedWhilePaused=false,chosen=null,detailStop=null,focusBefore=null,regionKey='';
const marks=new Map();
function text(el,value){if(el.textContent!==value)el.textContent=value;}
function repaint(){
  if(ready && !(running&&frameId) && !paintId && !dialog.open && !document.hidden)paintId=requestAnimationFrame(()=>{paintId=0;if(!dialog.open)draw(0,selectedWhilePaused);});
}
const tiles=mapStream(repaint),places=regionalStream(repaint);
function syncRegion(seconds){
  const ids=nearbyAt(seconds);places.view(ids);
  const next=ids.join('/');if(regionKey===next)return;regionKey=next;
  for(const [id,m] of marks)if(!ids.includes(m.stop.region)){m.button.remove();marks.delete(id);}
  for(const stop of stops){
    if(!ids.includes(stop.region)||marks.has(stop.id))continue;
    const button=document.createElement('button');button.type='button';button.className='landmark';button.hidden=button.disabled=true;
    button.dataset.staticAction='';button.dataset.stop=stop.id;button.setAttribute('aria-label','打开'+(stop.label??stop.name)+'介绍');
    const name=document.createElement('span');name.className='stand-name';name.textContent=stop.short;button.append(name);
    button.onclick=()=>openStop(stop,button);$('landmarks').append(button);
    const [x,y]=project(...(stop.ll||routePosition(stop.at)));let paper=null;
    marks.set(stop.id,{x,y,stop,button,animate:printMotion[stop.id],reachKm:stop.reachKm,print(){
      if(!paper){paper=document.createElement('canvas');paper.width=300;paper.height=210;paper.dataset.print=stop.id;printSymbol(paper,stop.art);}return paper;
    }});
  }
  const region=regions[ids[0]];guideMenu.value=ids[0];text($('pref-name'),region.name);text($('pref-roman'),region.roman);text($('chapter-route'),region.towns);
}
function updateTV(s,snap){
  if(s===chosen)return;
  const turn=chosen&&!snap,art=$('tv-art');
  chosen=s;theatre.dataset.feature=s.id;
  text($('tv-channel'),regions[s.region].name+' · '+s.category);text($('tv-title'),s.label??s.name);
  text($('tv-caption'),s.caption);tv.setAttribute('aria-label','打开'+(s.label??s.name)+'介绍');
  printSymbol(art,s.art);
  if(turn)art.animate([{transform:'perspective(100px) rotateY(-25deg)'},{transform:'none'}],{duration:170,easing:'ease-out'});
}
function showDetail(s,doc){
  if(detailStop!==s||!dialog.open)return;
  const d=doc.details[s.id];for(const key of ['japanese','lead','look','access'])text($('detail-'+key),d[key]);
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
function openStop(s,trigger){
  if(!s||dialog.open)return;
  detailStop=s;focusBefore=trigger;dialog.style.setProperty('--spot-ink',s.ink);
  text($('detail-category'),s.town+' / '+s.category);text($('detail-title'),s.name);text($('detail-place'),s.roman);
  text($('detail-lead'),s.caption);text($('detail-japanese'),'');text($('detail-look'),'正在读取介绍…');text($('detail-access'),'');$('detail-sources').replaceChildren();
  const art=$('detail-art');art.width=800;art.height=375;printCard(art,s.art);
  dialog.showModal();$('close-detail').focus({preventScroll:true});last=null;stopFrames();loadDetail(s);
}
tv.onclick=()=>openStop(chosen,tv);
function closeStop(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{detailStop=null;(focusBefore?.isConnected&&!focusBefore.disabled?focusBefore:tv).focus({preventScroll:true});last=null;repaint();requestFrame();});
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
  view.seconds=elapsed;
  const dpr=Math.min(window.devicePixelRatio||1,1.6),cw=Math.round(w*dpr),ch=Math.round(h*dpr),resized=scenery.width!==cw||scenery.height!==ch;
  for(const cv of [scenery,$('ocean')])if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}
  const [paperX,paperY]=view.screen(0,0);
  fibres.style.transform='translate3d('+paperX%96+'px,'+paperY%96+'px,0)';
  syncRegion(elapsed);tiles.view(view);updateFoam(p);
  const focus=guideAtTime(elapsed),region=regionAtTime(elapsed);
  view.featureAt=focus.at;updateTV(focus,snap);
  if(resized||!Number.isFinite(lastSeaPaint)||Math.abs(seaTime-lastSeaPaint)>=1/40||p!==lastSeaPosition && dt===0){
    ocean.draw(w,h,seaTime,view,t=>viewAt(positionAt(Math.min(duration,elapsed+t))),p>.32 && p<1.10,foam);lastSeaPaint=seaTime;lastSeaPosition=p;
  }
  const poses=[];
  for(const mark of marks.values()){
    const node=mark.button,pose=landmarkPose(mark,view,dt,snap);node.hidden=!pose;
    if(!pose){node.disabled=true;node.dataset.upright='false';continue;}
    pose.focused=mark.stop===focus;poses.push(pose);
    node.style.left=pose.x+'px';node.style.top=pose.y+'px';node.style.width=pose.w+'px';node.style.height=pose.h+'px';
    node.style.transform='translate(-50%,-100%) matrix(.98,.085,'+pose.shear+','+pose.rise+',0,0)';
    node.style.setProperty('--name-opacity',Math.max(0,Math.min(1,(pose.fold-.55)/.4)));
    const spring=mark.motion.spring;
    // 经过直立位置时可能仍在高速摆动，用剩余振幅判定可点，避免触点一闪即逝。
    const settled=spring.locked && Math.hypot(pose.fold-1,spring.v/spring.wL)<.055;
    node.disabled=!pose.near||!settled||pose.grow<.90;
    node.style.zIndex=mark.stop===focus?'2':'1';node.dataset.upright=String(!node.disabled);
  }
  terrain.pieces=places.pieces;drawForeground(ctx,view,p,seaTime,terrain,{x:cw/w,y:ch/h},poses,dt,snap);
  const passage=passageAt(p);theatre.dataset.transport=passage?.[2]||'car';theatre.dataset.region=region;
  theatre.dataset.tiles=String(tiles.resident);theatre.dataset.pending=String(tiles.pending);theatre.dataset.regions=String(places.size);
  text($('route-label'),passage?.[3]||(elapsed>=duration?'抵达鹿儿岛中央站':regions[region].name+' · '+(focus.region===region?focus.town:'行驶中')));
  text($('clock'),clockText(elapsed)+' / '+totalTime);
  const value=Math.round(elapsed/duration*1000);if(slider.value!==String(value))slider.value=value;
  slider.style.setProperty('--filled',value/10+'%');slider.setAttribute('aria-valuetext',focus.town+'，'+Math.round(value/10)+'%');
}
function stopFrames(){cancelAnimationFrame(frameId);frameId=0;}
function requestFrame(){if(ready&&running&&!dialog.open&&!document.hidden&&!frameId)frameId=requestAnimationFrame(frame);}
function frame(now){frameId=0;if(!running||dialog.open||document.hidden)return;
  const dt=last===null?0:Math.max(0,(now-last)/1000);last=now;elapsed=Math.min(duration,elapsed+dt);seaTime+=dt;draw(Math.min(.09,dt));if(elapsed>=duration)setPlayback(false);else requestFrame();
}
document.addEventListener('visibilitychange',()=>{last=null;if(document.hidden)stopFrames();else{repaint();requestFrame();}});
new ResizeObserver(repaint).observe(theatre);window.addEventListener('pageshow',()=>{last=null;requestFrame();});
async function boot(){
  const load=$('loading');load.hidden=false;text(load,'正在铺开纸景…');
  try{
    const [main,waterMask]=await Promise.all([readAsset('./assets/corridor/overview.webp','image'),readAsset('./assets/corridor/water.rle','bytes')]);
    terrain={main,tiles,pieces:[],sheets:paperSheets(repaint)};ocean=makeOcean($('ocean'),waterMask);
    ready=true;load.hidden=true;theatre.dataset.renderer='canvas2d';draw(0);requestFrame();
  }catch{load.replaceChildren(document.createTextNode('底图读取失败。'));const retry=document.createElement('button');retry.textContent='重试';retry.onclick=boot;load.append(retry);}
}
boot();
