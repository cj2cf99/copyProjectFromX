import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync} from 'node:fs';
import {copyFile,mkdir,mkdtemp,readFile,writeFile,rm,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import os from 'node:os';
import {checkWorkshops,checkSequence,checkCrossLevel} from './street-checks.mjs';
import {pavingProbe} from './paving-checks.mjs';
import {checkPassage} from './water-checks.mjs';
import {exhibitConditions} from './exhibit-conditions.mjs';
import {exhibitReview} from './exhibit-review.mjs';
import {exhibitSheets} from './exhibit-sheets.mjs';
import {checkJourney} from './journey-checks.mjs';
import {checkPerformance,observedFrames} from './performance-checks.mjs';
import {compareRender,compareWarm} from './render-comparison.mjs';
import {photographTableaux,danceLoop} from './tableau-checks.mjs';
import {checkSightlines} from './sightline-checks.mjs';
const places=JSON.parse(await readFile(new URL('../src/places.json',import.meta.url),'utf8'));
const indexOf=name=>{const i=places.findIndex(s=>s.name===name);assert.ok(i>=0,name);return i;};
import {routes,trainAt} from '../src/traffic.ts';
import {boatRoute} from '../src/canal.ts';
import {halfW,halfD,bath} from '../src/plan.ts';
import {clipProbe,npcProbe,museumProbe,festivalProbe,atlasProbe} from './visual-checks.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const tableauRound=process.argv.find(arg=>/^--tableaux=(基线|第[一二三四五]轮)$/.test(arg))?.split('=')[1];
const out=tableauRound||process.argv.includes('--tableau-regression')?path.join(root,'verification','展陈整改',tableauRound??'终检'):
  process.argv.includes('--tuned')?path.join(root,'verification','性能优化'):
  process.argv.includes('--refinement')?path.join(root,'verification','逐件精修','终检'):path.join(root,'verification');
const quick=process.argv.includes('--quick');
const html=path.join(root,'dist','穿越时空的钟楼.html');
const rootEntry=path.join(root,'index.html');
const platform=process.platform;
assert.equal(platform,'win32','本期验收环境为 Windows 桌面');
const backend='d3d11';
const chrome=process.env.CHROME_PATH || [
  path.join(process.env.ProgramFiles || 'C:/Program Files','Google/Chrome/Application/chrome.exe'),
  path.join(process.env.LOCALAPPDATA || '','Google/Chrome/Application/chrome.exe'),
].find(existsSync);
assert.ok(chrome,'请用 CHROME_PATH 指定真实 Chrome 路径');
assert.deepEqual(await readdir(path.dirname(html)),[path.basename(html)]);
assert.ok((await readFile(rootEntry)).equals(await readFile(html)),'根目录入口与本次离线成品不同步');
await mkdir(out,{recursive:true});
const profile=await mkdtemp(path.join(root,'.verify-profile-'));
const args=['--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--window-size=1440,810',
  '--force-device-scale-factor=1','--use-gl=angle','--use-angle='+backend,
  '--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update',
  '--disable-sync','--disable-breakpad','--disable-crash-reporter','--hide-scrollbars',
  '--disable-features=Translate,MediaRouter,OptimizationHints,AutofillServerCommunication','about:blank'];
const child=spawn(chrome,args,{windowsHide:true,stdio:['ignore','ignore','pipe']});
let stderr='';child.stderr.on('data',c=>{stderr=(stderr+c.toString()).slice(-3500);});
const closed=new Promise(resolve=>child.on('exit',resolve));
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let ws,seq=0,session;
const waiting=new Map(),faults=[],requests=[],scenes=[],checks={};
const additionalSessions=new Set();
function command(method,params={},sessionId=session){
  const id=++seq;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{waiting.delete(id);reject(new Error('CDP 超时 '+method));},90000);
    waiting.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});
    timer.unref();ws.send(JSON.stringify({id,method,params,sessionId:sessionId||undefined}));
  });
}
function handle(raw) {
  const msg=JSON.parse(raw);
  if(msg.id&&waiting.has(msg.id)){
    const pending=waiting.get(msg.id);waiting.delete(msg.id);
    if(msg.error)pending.reject(new Error(msg.error.message));else pending.resolve(msg.result);return;
  }
  if(msg.sessionId!==session&&!additionalSessions.has(msg.sessionId))return;
  const p=msg.params;
  if(msg.method==='Network.requestWillBeSent') requests.push(p.request.url);
  if(msg.method==='Runtime.exceptionThrown')faults.push(p.exceptionDetails.exception?.description||p.exceptionDetails.text);
  if(msg.method==='Runtime.consoleAPICalled'&&['error','warning','warn','assert'].includes(p.type)) faults.push(p.type+' '+p.args.map(a=>a.value??a.description).join(' '));
  if(msg.method==='Log.entryAdded'&&['warning','error'].includes(p.entry.level))faults.push(p.entry.level+' '+p.entry.text);
}
async function evaluate(expression){
  const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
  return r.result.value;
}
async function settled(){await evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');}
async function state(opts){await evaluate('window.__setDioramaState('+JSON.stringify(opts)+')');}
async function screenshot(name){
  await settled();await sleep(260);
  const {data}=await command('Page.captureScreenshot',{format:'png',fromSurface:true});
  const image=Buffer.from(data,'base64');await writeFile(path.join(out,name+'.png'),image);
  return createHash('sha256').update(image).digest('hex');
}
let passed=false;
try{
  let portInfo='';
  for(let i=0;i<240;i++){
    if(child.exitCode!==null)throw new Error('Chrome 提前退出 '+child.exitCode+' '+stderr);
    try{portInfo=await readFile(path.join(profile,'DevToolsActivePort'),'utf8');if(portInfo.includes('/devtools/browser/'))break;}catch{}
    await sleep(120);
  }
  if(!portInfo)throw new Error('Chrome 调试接口未就绪 '+stderr);
  const [port,endpoint]=portInfo.trim().split(/\r?\n/);
  ws=new WebSocket('ws://127.0.0.1:'+port+endpoint);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=()=>reject(new Error('本地调试连接失败'));});
  ws.onmessage=e=>handle(e.data);
  const version=await command('Browser.getVersion');
  const {targetId}=await command('Target.createTarget',{url:'about:blank'});
  ({sessionId:session}=await command('Target.attachToTarget',{targetId,flatten:true}));
  for(const name of ['Page.enable','Runtime.enable','Log.enable','Network.enable'])await command(name);
  await command('Emulation.setDeviceMetricsOverride',{width:1440,height:810,deviceScaleFactor:1,mobile:false});
  await command('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await command('Page.navigate',{url:pathToFileURL(html).href+'#verify'});
  let ready=false;
  for(let i=0;i<210;i++){
    if(faults.length)throw new Error(faults.join('\n'));
    if(await evaluate('typeof window.__getDioramaMetrics==="function" && document.querySelector("#loading").hidden')){ready=true;break;}
    await sleep(200);
  }
  assert.ok(ready,'三维场景初始化超时');
  const gpu=await evaluate('(()=>{const gl=document.querySelector("#world").getContext("webgl2");return gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)})()');
  console.log(version.product,gpu);
  assert.match(gpu,/direct3d11|d3d11/i,'本次并非 D3D11 后端');
  const metrics=()=>evaluate('window.__getDioramaMetrics()');
  const hero={view:'all',day:false,snow:false,tags:false,time:3.15,hold:true};
  async function shoot(name,cfg) {
    await state({...hero,...cfg});
    const m=await metrics();assert.ok(m.triangles>0&&m.drawCalls>0);assert.ok(m.paperPeople>=80);
    const hash=await screenshot(name);scenes.push({name,...m,sha256:hash});
    console.log(name,m.drawCalls,m.triangles,m.labels.length+' 枚展签');
    return m;
  }
  const sheetRound=process.argv.find(arg=>/^--exhibits=[0-5]$/.test(arg));
  const review=process.argv.find(a=>a==='--item-baseline'||a==='--item-final'||a.startsWith('--item-review='));
  const comparison=process.argv.find(arg=>arg.startsWith('--render-compare='));
  const warm=process.argv.find(arg=>arg.startsWith('--render-warm='));
  if(process.argv.includes('--dance-loop')){
    await danceLoop({root,profile,command,evaluate,hero,focus:indexOf('唐乐舞坪')});
    assert.deepEqual(faults,[]);assert.ok(!requests.some(u=>/^https?:/i.test(u)));passed=true;
  }else if(tableauRound){
    await photographTableaux({out,html,command,evaluate,hero,places,round:tableauRound,browser:version.product,gpu});
    assert.deepEqual(faults,[]);assert.ok(!requests.some(u=>/^https?:/i.test(u)));passed=true;
  }else if(warm){
    await compareWarm({root,profile,out,html,command,hero,boatIndex:indexOf('环河画舫'),revision:warm.split('=')[1],browser:version.product,gpu,targetId,session,additionalSessions});
    assert.deepEqual(faults,[]);assert.ok(!requests.some(u=>/^https?:/i.test(u)));passed=true;
  }else if(comparison){
    await compareRender({root,profile,out,html,command,evaluate,state,hero,boatIndex:indexOf('环河画舫'),revision:comparison.split('=')[1],browser:version.product,gpu});
    assert.deepEqual(faults,[]);assert.ok(!requests.some(u=>/^https?:/i.test(u)));passed=true;
  }else if(process.argv.includes('--geometry-profile')){
    await command('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
    function profileMeshes({T,scene,camera,renderer}){
      const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      const buckets={},top=[],materials=new Set();
      scene.traverseVisible(o=>{
        if(!(o.isMesh||o.isSprite||o.isPoints||o.isLine))return;
        if(o.frustumCulled&&!(o.isSprite?frustum.intersectsSprite(o):frustum.intersectsObject(o)))return;
        let ancestor=o,named='',moving=false;
        while(ancestor){if(!named&&ancestor.name)named=ancestor.name;if(ancestor.userData.moving)moving=true;ancestor=ancestor.parent;}
        const tri=o.isSprite?2:Math.round((o.geometry.index?.count??o.geometry.attributes.position.count)*(o.isInstancedMesh?o.count:1)/3);
        const type=(moving?'活动 ':'固定 ')+(o.isSprite?'纸人':o.isInstancedMesh?'实例':o.isMesh?'网格':'其他');
        const data=buckets[type]??=[0,0,0];data[0]++;data[1]+=tri;data[2]+=o.geometry?.index?1:0;materials.add(o.material.id);
        top.push([tri,named,o.material.name||o.material.type,o.geometry.type,o.geometry.attributes.position.count,o.isInstancedMesh?o.count:1]);
      });
      return {buckets,materials:materials.size,top:top.sort((a,b)=>b[0]-a[0]).slice(0,14),geometries:renderer.info.memory.geometries};
    }
    for(const [name,pose] of [['全景',{view:'all'}],['跟船',{focus:indexOf('环河画舫')}]]){
      await state({...hero,...pose});console.log(name,JSON.stringify(await evaluate('window.__dioramaProbe('+profileMeshes.toString()+')')));
    }
    passed=true;
  }else if(process.argv.includes('--item-conditions')){
    await exhibitConditions({root,html,out,places,evaluate,command,state});assert.deepEqual(faults,[]);assert.ok(!requests.some(u=>/^https?:/i.test(u)));passed=true;
  }else if(review){
    await exhibitReview(evaluate,places,path.join(root,'verification'),review,process.argv.includes('--tuned')?out:undefined);
    assert.deepEqual(faults,[]);assert.ok(!requests.some(u=>/^https?:/i.test(u)));passed=true;
  }else if(process.argv.some(a=>a==='--performance'||a==='--performance-baseline')){
    const runs=await checkPerformance(command,evaluate,state,hero,indexOf('环河画舫'));
    assert.deepEqual(faults,[]);assert.ok(!requests.some(u=>/^https?:/i.test(u)));
    const filename=process.argv.includes('--performance-baseline')?'性能基线.json':'性能实测.json';
    await writeFile(path.join(out,filename),JSON.stringify({browser:version.product,gpu,output:[1920,1080],
      htmlSha256:createHash('sha256').update(await readFile(html)).digest('hex'),runs},null,2)+'\n');passed=true;
  }else if(sheetRound){
    await exhibitSheets(evaluate, places, out, Number(sheetRound.at(-1)));
    assert.deepEqual(faults,[]);assert.ok(!requests.some(u=>/^https?:/i.test(u)));
    passed=true;
  }else{
  await state({...hero,view:'explode',day:true});
  const paving=await evaluate('window.__dioramaProbe(o=>('+pavingProbe.toString()+')(o))');
  if(process.argv.includes('--paving')){
    const hash=createHash('sha256').update(await readFile(html)).digest('hex');
    await writeFile(path.join(out,'paving-'+hash.slice(0,12)+'.json'),JSON.stringify({htmlSha256:hash,gpu,...paving},null,2)+'\n');
    console.log(JSON.stringify(paving));passed=true;
  }else{
  checks.paving=paving;
  assert.ok(paving.covers.every(c=>c.length===1)&&paving.differences.every(v=>v.changed===0),JSON.stringify(paving));
  await shoot('01-全景',{});
  const tour=await shoot('02-秦韵游廊',{view:'gallery'});assert.deepEqual(tour.visible,[false,true,true]);
  await shoot('03-秦腔戏台',{focus:indexOf('秦腔戏台'),time:8.6});
  await shoot('04-曲江水街',{view:'water',time:5.25});
  const metro=await shoot('05-钟楼站',{view:'metro',time:13.35});assert.deepEqual(metro.visible,[false,false,true]);
  const exploded=await shoot('06-三层拆解',{view:'explode'});assert.equal(exploded.labels.length,3+places.length);checks.atlasPoints=places.length;
  const readAtlas=()=>evaluate('('+atlasProbe.toString()+')()');
  checks.atlasDesktop=await readAtlas();
  assert.deepEqual(checks.atlasDesktop,{nodes:places.length,visible:places.length,unique:places.length,overlaps:0,contained:true});
  if(!quick){
    await shoot('07-晴昼',{day:true});
    await shoot('08-夜雪',{snow:true});
    await state({...hero,time:20,release:true});
    const festival=await shoot('09-百灯升空',{time:25.7});assert.ok(festival.skyLanterns>34);checks.lanterns=festival.skyLanterns;
    await shoot('10-华清汤池',{focus:indexOf('华清汤池')});
    await shoot('11-钟楼近景',{focus:indexOf('西安钟楼'),day:true});
    await shoot('14-城门观礼台',{focus:indexOf('玄宗与贵妃'),time:.53});
    const probe=(fn,args='')=>evaluate('window.__dioramaProbe(o=>('+fn.toString()+')(o'+(args?','+args:'')+'))');
    checks.workshops=await checkWorkshops(probe,state,hero);
    checks.orderedTour=await checkSequence(evaluate,places);
    checks.crossLevelClicks=await checkCrossLevel(evaluate,state,hero,places);
    for(const [id,name,time] of [[32,'长安织锦机',.10],[33,'长安织锦机',1.50],[34,'投壶庭',2.04],[35,'投壶庭',5.57],[36,'冰峰汽水',.10]]){
      await shoot(id+'-'+name,{focus:indexOf(name),time,day:true});
    }
    checks.streetFaces=[];
    for(const [site,actors] of [['长安织锦机',['唐坊织女纸像']],['投壶庭',['投壶男客纸像','投壶女客纸像']]]){
      await state({...hero,focus:indexOf(site),time:1.68,day:true});
      const face=site==='长安织锦机'?[.43,.88,.60,.75]:[.43,.91,.58,.80];
      checks.streetFaces.push(...await probe(npcProbe,JSON.stringify(actors)+','+JSON.stringify(face)));
    }
    assert.ok(checks.streetFaces.every(v=>v.headPixels>250&&v.visibleFraction>.88),JSON.stringify(checks.streetFaces));
    await state({...hero,view:'explode',day:true});
    await evaluate('window.__dioramaProbe(({T,camera,controls})=>{controls.target.set(0,10.5,0);camera.position.set(.31,.87,.40).normalize().multiplyScalar(77).add(controls.target);controls.update();})');
    await state({hold:true});await screenshot('37-拆解高俯视地面');
    await state({...hero,focus:indexOf('玄宗与贵妃'),time:.53});
    const royalVisibility=await probe(npcProbe,'["emperor","consort"]');
    await state({...hero,focus:indexOf('秦腔戏台'),time:3.71});const operaVisibility=await probe(npcProbe,'["opera","dan"]');
    checks.principalFaces=[...royalVisibility,...operaVisibility];
    assert.ok(checks.principalFaces.every(v=>v.headPixels>250&&v.visibleFraction>.76),JSON.stringify(checks.principalFaces));
    checks.museum=await probe(museumProbe);assert.ok(checks.museum.cast.every(Boolean));
    assert.deepEqual(checks.museum.seats,[1,1,1,1]);
    assert.ok(checks.museum.surface[0]<-.40&&checks.museum.surface.some(y=>Math.abs(y-bath.bottom)<.02),JSON.stringify(checks.museum.surface));
    await shoot('15-海棠汤人物',{focus:indexOf('女妃与护卫俑')});
    for(const [n,title,t] of [[21,'城墙舞龙',3.12],[22,'东墙双狮',1.97],[23,'华山峰顶烟花',2.37],[24,'长安衣局',3.15],
      [25,'关中拴马桩',5.37],[26,'环河画舫',54],[27,'曲江水灯',5],[28,'丝路载乐驼',3.15],[29,'说书三弦',3.15],[30,'汉中茶篓',3.15],[31,'唐乐舞坪',4.31]]){
      await shoot(n+'-'+title,{focus:indexOf(title),time:t});
    }
    await state({...hero,time:.74});const firstFestival=await probe(festivalProbe);
    await state({time:3.46});const secondFestival=await probe(festivalProbe);
    for(const k of ['head','lion','firstLight','paint','print','paper'])assert.notDeepEqual(firstFestival[k],secondFestival[k],k);
    for(let i=0;i<3;i++){
      assert.ok(firstFestival.routes[i]>0);
      assert.notDeepEqual(firstFestival.walk[i].p,secondFestival.walk[i].p);
      const [x,z,x1,z1]=firstFestival.walk[i].route;assert.ok(Math.hypot(x1-x,z1-z)<=3.2);
    }
    for(const gender of ['men','women'])assert.deepEqual(firstFestival[gender],['秦','汉','唐','宋','明'].sort());
    assert.equal(new Set(firstFestival.garments).size,4);assert.equal(firstFestival.lights,42);
    assert.ok(firstFestival.fireworks.points>1000&&firstFestival.fireworks.clock!==secondFestival.fireworks.clock);
    checks.festival=secondFestival;
    await state({...hero,focus:indexOf('环河画舫'),time:40});const cruiseA=await metrics();
    await state({time:63});const cruiseB=await metrics();
    for(const s of [cruiseA,cruiseB]){
      assert.ok(Math.abs(s.target[0]-(s.boatXZ[0][0]+19.95))<.02&&Math.abs(s.target[2]-s.boatXZ[0][1])<.02);
      const stern=boatRoute(0,s.time-3.65);
      assert.ok(Math.hypot(s.camera[0]-19.95-stern.x,s.camera[2]-stern.z)<.10);
    }
    checks.cruiseCamera=true;
    await shoot('16-华州皮影',{focus:indexOf('华州皮影')});
    await shoot('17-耀州青瓷',{focus:indexOf('耀州青瓷'),day:true});
    await shoot('18-秦汉体验街',{focus:indexOf('秦汉体验街'),day:true});
    await shoot('19-凤翔坐虎',{focus:indexOf('凤翔泥塑')});
    await shoot('20-城根公园',{focus:indexOf('城根公园'),day:true});
    await shoot('13-华山竹下',{focus:indexOf('竹下熊猫'),day:true});
    await state({...hero,time:.28});const airborneA=await metrics();await state({time:2.85});const airborneB=await metrics();
    assert.ok(airborneA.coins>0&&airborneB.coins===0);
    assert.ok(airborneA.skyPositions.every((a,i)=>a.join('/')!==airborneB.skyPositions[i].join('/')));checks.airAndCoins=true;
    await state({...hero,focus:indexOf('秦腔戏台'),time:3.71});
    const crop=()=>command('Page.captureScreenshot',{format:'png',fromSurface:true,clip:{x:608,y:336,width:342,height:199,scale:1}});
    const firstAct=(await crop()).data;await state({time:4.86});const nextAct=(await crop()).data;
    assert.notEqual(firstAct,nextAct);checks.operaMotion=true;
    await state({...hero,day:true,snow:true});assert.equal((await metrics()).snowAboveGround,true);
    checks.boats=checkPassage();
    const occupied=[0,0,0],moving=[0,0,0],wraps=[0,0,0],entries=[0,0,0],exits=[0,0,0],partial=[0,0,0];
    let simultaneous=0,last=[];
    for(let i=0;i<=18000;i++){
      const t=i/100,v=routes.map((_,j)=>trainAt(j,t));simultaneous=Math.max(simultaneous,v.filter(s=>s.inJunction).length);
      v.forEach((s,j)=>{if(s.inJunction)occupied[j]++;if(s.moving)moving[j]++;});
      assert.ok(v.filter(s=>s.inJunction).length<=1);
      v.forEach((s,j)=>{const p=last[j];if(!p)return;
        assert.equal(s.direction,routes[j].direction);const step=(s.along-p.along)*s.direction;
        if(step<-.0001){assert.ok(!s.visible&&!p.visible);wraps[j]++;}
        if(s.visible&&!p.visible)entries[j]++;if(!s.visible&&p.visible)exits[j]++;
        if(s.visible&&Math.abs(s.along)+s.half>s.limit)partial[j]++;
      });last=v;
    }
    assert.ok(occupied.every(v=>v>0)&&moving.every(v=>v>0));assert.ok([...wraps,...entries,...exits].every(n=>n>=5)&&partial.every(n=>n>0));
    checks.trains={seconds:180,samples:18001,occupied,simultaneous,wraps,entries,exits,partial};
    checks.footprint={width:2*halfW,depth:2*halfD,areaRatio:(halfW*halfD)/(14.7*9.45)};assert.equal(checks.footprint.areaRatio,4);
    await state({...hero,view:'metro'});checks.edgePixels=await probe(clipProbe);
    assert.ok(checks.edgePixels.length===6&&checks.edgePixels.every(v=>v.allMaterialsClipped&&v.insidePixels>500&&v.outsidePixels===0),JSON.stringify(checks.edgePixels));
    checks.lift=checkJourney();
    checks.sightlines=await checkSightlines(evaluate,state,screenshot,hero,indexOf('环河画舫'));
    await state({...hero,time:0});
    await evaluate('document.querySelector("#castButton").click(); [...document.querySelectorAll("#castMenu button")].find(b=>b.textContent==="随游客换装登城").click()');
    await sleep(920);
    const ride=[];
    for(const [t,name] of [[1,'站台'],[9,'车厢'],[23.7,'进衣局'],[27.5,'换唐装'],[42,'登城'],[52,'出城门'],[54,'进灯市']]){
      await state({time:t});const m=await metrics();
      const actor=await probe(({scene})=>{const all=scene.getObjectsByProperty('name','换装游客');
        return {count:all.length,id:all[0].uuid,point:all[0].position.toArray(),outfit:all[0].material.name};});
      assert.equal(actor.count,1);assert.ok(actor.point.every((v,i)=>Math.abs(v-[m.lift.x,m.lift.feet,m.lift.z][i])<.001));
      assert.ok(Math.hypot(m.target[0]-m.lift.x,m.target[1]-m.lift.feet-.66,m.target[2]-m.lift.z)<.12);
      ride.push({t,floor:m.lift.floor,ancient:m.lift.ancient,id:actor.id});
      await screenshot('行程-'+name);
      if(t===52||t===54){
        const [face]=await probe(npcProbe,'["换装游客"],[.38,.90,.67,.72]');
        assert.ok(face.headPixels>200&&face.visibleFraction>.78,'城门行人 '+JSON.stringify(face));
        (checks.marketFaces??=[]).push({time:t,...face});
      }
    }
    assert.equal(new Set(ride.map(s=>s.id)).size,1);
    assert.deepEqual(ride.map(s=>s.ancient),[false,false,false,true,true,true,true]);
    checks.guidedTour=ride.map(({t,floor,ancient})=>({t,floor,ancient}));
    await evaluate('document.querySelector("#leaveJourney").click()');
    await evaluate('document.querySelector("#castButton").click();[...document.querySelectorAll("#castMenu button")].find(b=>b.textContent==="女妃与护卫俑").click()');
    assert.equal(await evaluate('document.querySelector("#sceneName").textContent'),'女妃与护卫俑');checks.castMenu=true;
    await state({...hero,hold:false});
    checks.frameIntervals=await evaluate('window.__dioramaProbe('+observedFrames.toString()+')');
    const before=await metrics();
    await command('Input.dispatchMouseEvent',{type:'mousePressed',x:820,y:370,button:'left',buttons:1,clickCount:1});
    await command('Input.dispatchMouseEvent',{type:'mouseMoved',x:927,y:409,button:'left',buttons:1});
    await command('Input.dispatchMouseEvent',{type:'mouseReleased',x:927,y:409,button:'left',clickCount:1});
    await sleep(450);await settled();const after=await metrics();assert.notDeepEqual(after.camera,before.camera);
    await command('Input.dispatchMouseEvent',{type:'mouseWheel',x:820,y:370,deltaX:0,deltaY:-160});
    await sleep(430);await settled();assert.ok((await metrics()).distance<after.distance);checks.orbitZoom=true;
    await evaluate('document.querySelector("[data-view=gallery]").click()');await sleep(1150);await settled();
    assert.deepEqual((await metrics()).visible,[false,true,true]);
    await evaluate('document.querySelector("#tags").click()');await settled();
    let tagState=await metrics();
    for(let i=0;i<15&&!tagState.labels.includes('秦腔戏台');i++){await sleep(80);tagState=await metrics();}
    assert.ok(tagState.labels.includes('秦腔戏台'),JSON.stringify({labels:tagState.labels,view:tagState.view,camera:tagState.camera,target:tagState.target,tags:await evaluate('document.querySelector("#tags").getAttribute("aria-pressed")')}));
    await evaluate('[...document.querySelectorAll(".pin")].find(b=>b.textContent==="秦腔戏台").click()');await sleep(1030);await settled();
    assert.equal(await evaluate('document.querySelector("#sceneName").textContent'),'秦腔戏台');
    await evaluate('document.querySelector("#day").click();document.querySelector("#snow").click();document.querySelector("#release").click()');
    await sleep(1350);await settled();const event=await metrics();assert.ok(event.day&&event.snow&&event.view==='all'&&event.skyLanterns>34);checks.controls=true;
    await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
    await shoot('12-竖屏拆解',{view:'explode'});
    checks.atlasMobile=await readAtlas();assert.deepEqual(checks.atlasMobile,checks.atlasDesktop);
    await evaluate('document.querySelector("#atlasToggle").click()');
    const catalog=await evaluate('(()=>{const tabs=[...document.querySelectorAll("#atlasLevels button")];return tabs.map(t=>{t.click();return [...document.querySelectorAll("#atlasList button")].map(b=>Number(b.dataset.spot));});})()');
    for(let l=0;l<3;l++)assert.deepEqual(catalog[l],places.flatMap((s,i)=>s.level===l?[i]:[]));
    await evaluate('document.querySelector("#atlasLevels button").click();document.querySelector("#atlasList [data-spot=\\"'+indexOf('绥德石狮')+'\\"]").click()');
    assert.equal(await evaluate('document.querySelector("#sceneName").textContent'),'绥德石狮');
    await evaluate('document.querySelector("#nextObject").click()');
    assert.equal(await evaluate('document.querySelector("#sceneName").textContent'),'安塞腰鼓');
    assert.equal(await evaluate('document.querySelector("#backToAtlas").hidden'),false);
    await evaluate('document.querySelector("#backToAtlas").click()');
    assert.equal((await metrics()).view,'explode');checks.indexNavigation=catalog.map(a=>a.length);
    const overflow=await evaluate('[...document.querySelectorAll(".layerTag, .dockArea, header")].filter(e=>e.offsetWidth>0).some(e=>{const b=e.getBoundingClientRect();return b.left<0||b.right>innerWidth+1||b.bottom>innerHeight})');
    assert.equal(overflow,false);checks.narrow=true;
    checks.orderedTourMobile=await checkSequence(evaluate,places);
    checks.crossLevelMobile=await checkCrossLevel(evaluate,state,hero,places);
    await state({...hero,hold:false});
    await evaluate('document.querySelector("#quality summary").click()');
    await sleep(350);await settled();
    const panel=await evaluate('document.querySelector("#qualityReadout").textContent');
    assert.ok(['FPS','GPU','主画面','水倒影','投　影'].every(label=>panel.includes(label)));
    await evaluate('document.querySelector("#quality summary").click()');
    assert.equal(await evaluate('document.querySelector("#quality").open'),false);checks.qualityPanel=true;
    const distance=(await metrics()).distance;
    await command('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    const fingers=span=>[{x:195-span,y:405,id:1},{x:195+span,y:405,id:2}];
    await command('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers(33)});
    for(const span of [42,54,67,82])await command('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:fingers(span)});
    await command('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(220);
    const zoom=(await metrics()).distance;assert.ok(zoom<distance*.85,'双指张开后的观察距离 '+zoom+' / '+distance);
    checks.touchZoom={before:+distance.toFixed(2),after:+zoom.toFixed(2)};
    await command('Emulation.setTouchEmulationEnabled',{enabled:false});
  }
  if(!quick){
    const standaloneDir=await mkdtemp(path.join(profile,'离线 副本-'));
    const portable=path.join(standaloneDir,'单独携带.html');
    await copyFile(rootEntry,portable);
    checks.offlineEntries=[];
    for(const file of [rootEntry,html,portable]){
      await command('Page.navigate',{url:'about:blank'});await settled();
      const url=pathToFileURL(file).href,start=requests.length;
      await command('Page.navigate',{url});
      let ready=false;
      for(let n=0;n<210;n++){
        ready=await evaluate('location.href==='+JSON.stringify(url)+'&&!window.__dioramaProbe&&document.querySelector("#loading")?.hidden===true&&document.querySelectorAll("#views button").length===5&&window.__getDioramaMetrics?.().triangles>0');
        if(ready)break;
        if(faults.length)throw Error(faults.join('\n'));
        await sleep(150);
      }
      assert.ok(ready,path.basename(file)+' 离线打开后没有画出场景');
      const preDrag=(await metrics()).camera;
      for(const [type,x,y,buttons] of [['mousePressed',191,382,1],['mouseMoved',249,409,1],['mouseReleased',249,409,0]]){
        await command('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons,clickCount:1});
      }
      await sleep(240);await settled();assert.notDeepEqual((await metrics()).camera,preDrag);
      await evaluate('document.querySelector("[data-view=water]").click();document.querySelector("#shore").click()');
      assert.equal(await evaluate('document.querySelector("#sceneName").textContent'),'绥德石狮');
      const local=requests.slice(start).filter(u=>u.startsWith('file:'));
      assert.deepEqual(local,[url],'离线入口额外读取了本地依赖');
      checks.offlineEntries.push(path.basename(file));
    }
    checks.normalFileEntry=true;checks.offlineRotations=checks.offlineEntries.length;
  }
  const external=requests.filter(u=>/^(https?|wss?):/i.test(u));assert.deepEqual(external,[]);assert.deepEqual(faults,[]);
  const result={platform,browser:version.product,gpu,localEntryRequests:requests.filter(u=>u.startsWith('file:')).length,externalRequests:external.length,
    pageWarningsAndErrors:faults,htmlSha256:createHash('sha256').update(await readFile(html)).digest('hex'),checks,scenes};
  if(!quick)await writeFile(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');
  console.log('已从本地文件断网加载，页面警告与错误 0');passed=true;
  }
  }
} finally{
  if(ws?.readyState===WebSocket.OPEN){try{await Promise.race([command('Browser.close',{},null),sleep(1500)]);}catch{}ws.close();}
  if(child.exitCode===null){await Promise.race([closed,sleep(2600)]);if(child.exitCode===null)child.kill();}
  await Promise.race([closed,sleep(1300)]);
  const resolved=path.resolve(profile);
  if(path.dirname(resolved)===path.resolve(root)&&path.basename(resolved).startsWith('.verify-profile-')){
    await rm(resolved,{recursive:true,force:true,maxRetries:6,retryDelay:200}).catch(e=>console.warn('临时 Chrome 配置目录待清理',e.code));
  }
  if(!passed&&faults.length)console.error(faults.slice(0,15).join('\n'));
}

