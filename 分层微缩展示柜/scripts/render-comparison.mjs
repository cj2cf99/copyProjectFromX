import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {checkPerformance,observedFrames} from './performance-checks.mjs';

const views=[
  ['全景',{view:'all'}],['三层拆解',{view:'explode',day:true}],['雪中钟楼',{view:'all',snow:true}],
  ['洒金桥跟船',{focus:36,time:54}],['驼背乐台',{focus:9,detail:true}],
  ['花香锦三摊',{focus:5,detail:true}],['瓦当与拓纸',{focus:15,detail:true}],
  ['西北露台悬钟',{focus:0,detail:true}],
  ['筒瓦与滴水',{focus:0,fixed:{eye:[2.62,4.72,5.75],at:[1.65,3.68,3.58]}}],
  ['曲江莲灯',{focus:35,detail:true}],
  ['分茶茶流',{focus:65,detail:true,time:2.3}],
];
const hash=data=>createHash('sha256').update(data).digest('hex');
export function pixels(options,format='image/png'){
  const {fixed,...sceneOptions}=options;
  window.__setDioramaState(sceneOptions);
  if(fixed){
    window.__dioramaProbe(({camera,controls})=>{
      camera.position.fromArray(fixed.eye);controls.target.fromArray(fixed.at);camera.lookAt(controls.target);
      camera.fov=31;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    });
    window.__setDioramaState({time:sceneOptions.time,hold:true});
  }
  const c=document.createElement('canvas');c.width=innerWidth;c.height=innerHeight;
  const ctx=c.getContext('2d');
  ctx.drawImage(document.querySelector('#sky'),0,0,c.width,c.height);
  ctx.drawImage(document.querySelector('#world'),0,0,c.width,c.height);
  return c.toDataURL(format,.94).split(',')[1];
}
async function measureImage({left,right,name}){
  const w=960,h=540,bar=32,c=document.createElement('canvas');c.width=2*w;c.height=h+bar;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  const full=document.createElement('canvas'),raw=[],read=full.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle='#16232d';ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#f9e7c3';ctx.font='18px "Microsoft YaHei",sans-serif';
  for(const [i,src] of [left,right].entries()){
    const image=new Image();image.src='data:image/png;base64,'+src;await image.decode();
    ctx.fillText(name+'　'+(i?'性能优化后':'已推送基线'),i*w+12,23);ctx.drawImage(image,i*w,bar,w,h);
    full.width=image.width;full.height=image.height;read.drawImage(image,0,0);raw.push(read.getImageData(0,0,full.width,full.height).data);
  }
  const [a,b]=raw,area=full.width*full.height;
  let sum=0,changed=0;
  for(let i=0;i<a.length;i+=4){
    const dr=Math.abs(a[i]-b[i]),dg=Math.abs(a[i+1]-b[i+1]),db=Math.abs(a[i+2]-b[i+2]);
    sum+=dr+dg+db;if(Math.max(dr,dg,db)>24)changed++;
  }
  return {width:full.width,height:full.height,meanChannelError:+(sum/(area*3)).toFixed(4),changedFraction:+(changed/area).toFixed(5),
    image:c.toDataURL('image/webp',.93).split(',')[1]};
}
async function baselineFile(root,profile,revision){
  assert.match(revision,/^[0-9a-f]{7,40}$/i);
  const commit=execFileSync('git',['rev-parse','--verify',revision+'^{commit}'],{cwd:root,encoding:'utf8'}).trim();
  const base=execFileSync('git',['show',commit+':./index.html'],{cwd:root,maxBuffer:16*1024*1024});
  const baseline=path.join(profile,'已推送基线.html');await writeFile(baseline,base);
  return {baseline,commit,baselineSha256:hash(base)};
}
export async function compareRender({root,profile,out,html,command,evaluate,state,hero,boatIndex,revision,browser,gpu}){
  const {baseline,commit,baselineSha256}=await baselineFile(root,profile,revision);
  const result={commit,baselineSha256,htmlSha256:hash(await readFile(html)),browser,gpu,output:[1920,1080],trials:[],visuals:[]};
  const images={};
  let lastFile='';
  async function open(file){
    await evaluate('window.__leavingComparisonPage=true');
    if(file===lastFile)await command('Page.reload',{ignoreCache:true});
    else await command('Page.navigate',{url:pathToFileURL(file).href+'#verify'});
    lastFile=file;
    for(let i=0;i<220;i++){
      if(await evaluate('!window.__leavingComparisonPage && typeof window.__dioramaProbe==="function" && document.querySelector("#loading").hidden'))return;
      await new Promise(resolve=>setTimeout(resolve,150));
    }
    throw Error('离线展柜切换超时');
  }
  // A/B、B/A、A/B 交错，轮流先开两个版本，每次实际提交主相机画面后才计帧。
  const imagesOnly=process.argv.includes('--images-only');
  for(const [trial,order] of (imagesOnly?[['基线','优化']]:[['基线','优化'],['优化','基线'],['基线','优化']]).entries()){
    for(const version of order){
      await open(version==='基线'?baseline:html);
      if(!imagesOnly){
        const runs=await checkPerformance(command,evaluate,state,hero,boatIndex);
        await state({...hero,hold:false});
        const cameraStart=await evaluate('window.__getDioramaMetrics().camera');
        await evaluate('window.__dioramaProbe(({controls})=>{controls.autoRotateSpeed=3;controls.autoRotate=true})');
        const rotation=await evaluate('window.__dioramaProbe(o=>('+observedFrames.toString()+')(o,213))');
        const cameraEnd=await evaluate('window.__getDioramaMetrics().camera');
        assert.ok(Math.hypot(...cameraEnd.map((x,i)=>x-cameraStart[i]))>1,'绕看采样期间镜头须实际移动');
        await evaluate('window.__dioramaProbe(({controls})=>{controls.autoRotate=false})');
        await state({...hero,hold:true});runs.push({name:'全景连续绕看',...rotation,cameraStart,cameraEnd});
        result.trials.push({trial:trial+1,version,runs});
        console.log('交错实测',trial+1,version,runs.map(run=>run.fps).join(' / '));
      }
      if(trial===0){
        await command('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
        images[version]=[];
        for(const [name,pose] of views){
          const options={...hero,day:!['全景','雪中钟楼','曲江莲灯','洒金桥跟船'].includes(name),...pose};
          images[version].push(await evaluate('('+pixels.toString()+')('+JSON.stringify(options)+')'));
        }
      }
    }
  }
  for(const [i,[name]] of views.entries()){
    const input={name,left:images['基线'][i],right:images['优化'][i]};
    const {image,...measure}=await evaluate('('+measureImage.toString()+')('+JSON.stringify(input)+')');
    const file=name+'-前后.webp';await writeFile(path.join(out,file),Buffer.from(image,'base64'));
    result.visuals.push({name,file,...measure});
  }
  const filename=imagesOnly?'画面复核.json':'同机交错复测.json';
  await writeFile(path.join(out,filename),JSON.stringify(result,null,2)+'\n');
  if(imagesOnly){
    const full=path.join(out,'同机交错复测.json');
    const saved=await readFile(full,'utf8').catch(error=>{if(error.code!=='ENOENT')throw error;});
    if(saved){
      const measured=JSON.parse(saved);
      if(measured.htmlSha256===result.htmlSha256&&measured.baselineSha256===result.baselineSha256){
        measured.visuals=result.visuals;await writeFile(full,JSON.stringify(measured,null,2)+'\n');
      }
    }
  }else{
    const {trials,...visual}=result;
    await writeFile(path.join(out,'画面复核.json'),JSON.stringify(visual,null,2)+'\n');
    const latest=trials.filter(t=>t.version==='优化').at(-1);
    await writeFile(path.join(out,'性能实测.json'),JSON.stringify({browser,gpu,output:result.output,htmlSha256:result.htmlSha256,runs:latest.runs},null,2)+'\n');
  }
  console.log(result.visuals.length+' 组定时、定机位实景',JSON.stringify(result.visuals.map(v=>[v.name,v.meanChannelError,v.changedFraction])));
}

// 两个版本各保留一个上下文。只让被采样的展柜出帧，按相同的真实时间窗交替测量。
export async function compareWarm({root,profile,out,html,command,hero,boatIndex,revision,browser,gpu,targetId,session,additionalSessions}){
  const {baseline,commit,baselineSha256}=await baselineFile(root,profile,revision);
  const other=await command('Target.createTarget',{url:'about:blank'},null);
  const attached=await command('Target.attachToTarget',{targetId:other.targetId,flatten:true},null);
  additionalSessions.add(attached.sessionId);
  function tab(id,sid){
    const send=(method,params={})=>command(method,params,sid);
    async function evaluate(expression){
      const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
      if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
      return r.result.value;
    }
    const set=options=>evaluate('window.__setDioramaState('+JSON.stringify(options)+')');
    async function activate(){
      await command('Target.activateTarget',{targetId:id},null);await send('Page.bringToFront');
      assert.equal(await evaluate('document.visibilityState'),'visible');
    }
    return {send,evaluate,set,activate};
  }
  const pages={基线:tab(other.targetId,attached.sessionId),优化:tab(targetId,session)};
  const modes=[['全景',{view:'all'}],['跟船',{focus:boatIndex}],['拆解',{view:'explode'}],['全景连续绕看',{view:'all'}]];
  const durationMs=3000;
  const result={commit,baselineSha256,htmlSha256:hash(await readFile(html)),browser,gpu,output:[1920,1080],durationMs,warmupFrames:90,trials:[]};
  async function sample(page,name,pose,warming){
    await page.activate();
    await page.set({...hero,...pose,hold:false});
    const orbit=name==='全景连续绕看';
    if(orbit)await page.evaluate('window.__dioramaProbe(({controls})=>{controls.autoRotateSpeed=3;controls.autoRotate=true})');
    const from=await page.evaluate('window.__getDioramaMetrics().camera');
    try{
      const frame=await page.evaluate('window.__dioramaProbe(o=>('+observedFrames.toString()+')(o,90,'+(warming?0:durationMs)+'))');
      if(orbit){
        const to=await page.evaluate('window.__getDioramaMetrics().camera');
        assert.ok(Math.hypot(...to.map((x,i)=>x-from[i]))>1);frame.cameraStart=from;frame.cameraEnd=to;
      }
      return frame;
    }finally{
      if(orbit)await page.evaluate('window.__dioramaProbe(({controls})=>{controls.autoRotate=false})');
      await page.set({hold:true});
    }
  }
  try{
    await pages['优化'].set({...hero,hold:true});
    for(const [version,page] of Object.entries(pages)){
      for(const method of ['Page.enable','Runtime.enable','Log.enable','Network.enable'])await page.send(method);
      await page.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
      await page.send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
      if(version==='基线'){
        await page.activate();await page.send('Page.navigate',{url:pathToFileURL(baseline).href+'#verify'});
        for(let i=0;i<260;i++){
          if(await page.evaluate('typeof window.__dioramaProbe==="function" && document.querySelector("#loading").hidden'))break;
          await new Promise(resolve=>setTimeout(resolve,150));
        }
        await page.set({...hero,hold:true});
      }
      for(const [name,pose] of modes)await sample(page,name,pose,true);
    }
    for(let trial=0;trial<5;trial++){
      for(const [i,[name,pose]] of modes.entries()){
        const order=(trial+i)%2?['优化','基线']:['基线','优化'];
        const pair={trial:trial+1,name,order,runs:{}};
        for(const version of order){
          const idle=pages[version==='基线'?'优化':'基线'];
          const before=await idle.evaluate('window.__getDioramaMetrics().time');
          pair.runs[version]=await sample(pages[version],name,pose,false);
          assert.equal(await idle.evaluate('window.__getDioramaMetrics().time'),before,'后台展柜须暂停');
        }
        result.trials.push(pair);console.log('常驻对照',trial+1,name,pair.runs['基线'].fps,pair.runs['优化'].fps);
      }
    }
    await writeFile(path.join(out,'常驻交错复测.json'),JSON.stringify(result,null,2)+'\n');
  }finally{
    additionalSessions.delete(attached.sessionId);
    await command('Target.closeTarget',{targetId:other.targetId},null);
  }
}
