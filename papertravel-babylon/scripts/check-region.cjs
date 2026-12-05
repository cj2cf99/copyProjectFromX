// 两次从正常网页进入，使用相同视口、播放时间、真实鼠标或触点，保存浏览器帧。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { chromium } = require('playwright');
const { controlledFrames, advance, hit, dismiss, chrome, evidenceRoot } = require('./check.cjs');
const [region, phase] = process.argv.slice(2);
const entry = process.env.TRIP_URL || 'http://127.0.0.1:51417/';
const reviewRoot=path.join(evidenceRoot,'regional');
const folder=path.join(reviewRoot,region||'');
const findings = [], errors = [];
const samples=[0,.125,.25,.375,.5,.625,.75,.875,1,1.5,2,2.5,3,3.5,3.75,4,4.25,4.5,4.75,5,5.25,5.5,6,6.5,7,7.5,8,8.5,9,9.5];


async function read(page, selector, stop, touch, held) {
  try {
    await hit(page,selector,touch);
    assert.equal(await page.locator('#detail-title').textContent(),stop.name);
    await page.waitForFunction(()=>document.querySelector('#detail[open] #detail-sources a'),null,{polling:40,timeout:2500});
    const moment=await page.locator('#position').inputValue();
    await advance(page,700,5);
    assert.equal(await page.locator('#position').inputValue(),moment);
    await dismiss(page,()=>hit(page,'#close-detail',touch));
    await advance(page,0);
    if (held) {
      await advance(page,800,8);
      assert.equal(await page.locator('#position').inputValue(),moment);
    }
    assert.equal(await page.locator('#play').getAttribute('aria-label'),held?'继续行程':'暂停行程');
    return true;
  } catch (e) {
    findings.push([touch?'手机':'桌面',stop.id,selector,String(e.message).split('\n')[0]]);
    if (await page.locator('#detail').evaluate(el=>el.open)) {
      await page.keyboard.press('Escape');await page.waitForTimeout(30);await advance(page,0);
    }
    return false;
  }
}
function snapshot(page,rect) {
  return page.screenshot({clip:{x:Math.ceil(rect.x),y:Math.ceil(rect.y),width:Math.floor(rect.width)-1,height:Math.floor(rect.height)-1}});
}
async function maskCartography(ctx) {
  // 仅在手机盲看取样时遮掉地图文字及浮签，纸景、相机和运动连续。
  await ctx.addInitScript(()=>{
    for (const method of ['strokeText','fillText']) {
      const original=CanvasRenderingContext2D.prototype[method];
      CanvasRenderingContext2D.prototype[method]=function(...args) {
        if (window.blindMap && this.canvas.id==='scenery') return;
        return original.apply(this,args);
      };
    }
  });
}
async function blindView(page,clip,stop) {
  const button=page.locator('.landmark[data-stop="'+stop.id+'"]'),r=await button.boundingBox();
  if(!r)throw Error('纸景未入画 '+stop.id);
  await page.evaluate(()=>{window.blindMap=true;document.querySelector('#landmarks').style.visibility='hidden';});
  await advance(page,0);
  const crop={x:Math.max(clip.x,Math.min(clip.x+clip.width-172,r.x+r.width/2-86)),y:Math.max(clip.y,Math.min(clip.y+clip.height-112,r.y+r.height/2-52)),width:172,height:112};
  const pixels=await snapshot(page,crop);
  await page.evaluate(()=>{window.blindMap=false;document.querySelector('#landmarks').style.visibility='';});await advance(page,0);
  return pixels;
}
async function passageStrip(browser,id){
  const {entryTime,stops,timeAt}=await import('../stops.js'),{crossings}=await import('../route-track.js');
  const phone=id==='sakurajima',region=phone?'kagoshima':'yamaguchi',start=entryTime(region);
  const flight=crossings.find(x=>x[2]==='plane'),center=phone?stops.find(s=>s.id===id).arrival:(timeAt(flight[0])+timeAt(flight[1]))/2;
  fs.mkdirSync(path.join(reviewRoot,region),{recursive:true});
  const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1200,height:800},deviceScaleFactor:1,isMobile:phone,hasTouch:phone});
  await ctx.addInitScript(controlledFrames,false);
  const page=await ctx.newPage();await page.goto(entry,{waitUntil:'load'});
  const stage=page.locator('#theatre'),clip=await stage.boundingBox();
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer,null,{polling:30});
  await page.selectOption('#region-select',region);await advance(page,0);await page.waitForTimeout(150);
  let time=start;const images=[],stats=[];
  for(const [i,t] of (phone?[center-2,center,center+1.6]:[center-1.3,center,center+1.3]).entries()){
    while(time<t-.001){
      const step=Math.min(1,t-time);await advance(page,step*1000,Math.ceil(step*30));time+=step;await page.waitForTimeout(8);
    }
    await page.waitForFunction(()=>{window.advanceTrip(0);const s=document.querySelector('#theatre').dataset;return +s.pending===0&&+s.tiles>0;},null,{polling:40,timeout:4000});
    const mode=await stage.getAttribute('data-transport'),title=await page.locator('#tv-title').innerText();
    if(!phone)assert.equal(mode,'plane');stats.push([t,mode,title]);
    const full=await snapshot(page,clip),w=phone?245:350;
    const frame=await sharp(full).resize(w).png().toBuffer();
    const y=(await sharp(frame).metadata()).height;
    images.push({input:frame,left:i*w,top:0});
    const center=await page.evaluate(async t=>{
      const {landscapeView}=await import('./scene.js'),{positionAt}=await import('./stops.js');
      const el=document.querySelector('#theatre');return landscapeView(el.clientWidth,el.clientHeight,positionAt(t)).cart;
    },t);
    const small=await sharp(full).extract({left:Math.max(0,Math.round(center[0]-100)),top:Math.max(0,Math.round(center[1]-78)),width:200,height:114}).resize(w).png().toBuffer();
    images.push({input:small,left:i*w,top:y+3});
  }
  const bottom=images.at(-1),width=phone?245:350;
  await sharp({create:{width:width*3,height:bottom.top+(await sharp(bottom.input).metadata()).height,channels:3,background:'#eee2cc'}})
    .composite(images).webp({quality:90}).toFile(path.join(path.dirname(folder),region,phone?'arrival.webp':'crossing.webp'));
  console.log(id,JSON.stringify(stats));await ctx.close();
}
async function cultureSheet(browser,stops) {
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await ctx.addInitScript(controlledFrames,false);await maskCartography(ctx);
  const page=await ctx.newPage();await page.goto(entry,{waitUntil:'load'});
  const stage=page.locator('#theatre'),clip=await stage.boundingBox();
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer,null,{polling:30});
  const regions=[...new Set(stops.map(s=>s.region))],seen=new Map(),images=[],televisions=[];
  const places=new Set(['ukai','kojima','okonomimura','mojiko','nakasu','yoshinogari','yatsushiro','izumi','tenmonkan']);
  let seconds=0;await advance(page,0);
  for(const stop of stops){
    const at=stop.arrival;
    while(seconds<at){
      const step=Math.min(1,at-seconds);
      await advance(page,step*1000,Math.ceil(step*20));seconds+=step;
      await page.waitForTimeout(4);
    }
    await page.waitForFunction(()=>{window.advanceTrip(0);return +document.querySelector('#theatre').dataset.tiles>0;},null,{polling:30});
    assert.equal(await stage.getAttribute('data-feature'),stop.id);
    const print=await blindView(page,clip,stop);
    if(places.has(stop.id))televisions.push(await sharp(await page.locator('#guide').screenshot()).resize(278).png().toBuffer());
    const col=seen.get(stop.region)||0;
    images.push({input:print,left:col*172,top:regions.indexOf(stop.region)*112});
    seen.set(stop.region,col+1);
  }
  assert.equal(images.length,48);
  await sharp({create:{width:516,height:regions.length*112,channels:3,background:'#eee5cf'}})
    .composite(images).webp({quality:91}).toFile(path.join(path.dirname(folder),'culture-phone.webp'));
  assert.equal(televisions.length,9);
  const heights=await Promise.all(televisions.map(async b=>(await sharp(b).metadata()).height)),pitch=Math.max(...heights)+4;
  await sharp({create:{width:3*282,height:3*pitch,channels:3,background:'#eee5cf'}})
    .composite(televisions.map((input,i)=>({input,left:i%3*282,top:Math.floor(i/3)*pitch})))
    .webp({quality:91}).toFile(path.join(path.dirname(folder),'televisions.webp'));
  await ctx.close();console.log('手机遮名复看 16 地 × 3 站，由东京正常入场；久留米归入福冈行。');
}
async function travel(browser,stops,mobile,frames,columns) {
  const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1200,height:800},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
  await ctx.addInitScript(controlledFrames,false);
  await maskCartography(ctx);
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(entry,{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer,null,{polling:30});
  const stage=page.locator('#theatre'),clip=await stage.boundingBox();
  const film=mobile?null:await page.evaluateHandle(()=>{
    // 从浏览器实际的两层地图画布取帧，局部实录便于看清车、纸脚及负形。
    const canvas=document.createElement('canvas');canvas.width=440;canvas.height=230;
    const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    const layers=['ocean','scenery'].map(id=>document.getElementById(id));
    return ()=>{
      const {width:w,height:h}=layers[0],cw=Math.min(w,550),ch=cw*230/440;
      for(const layer of layers)g.drawImage(layer,(w-cw)*.5,h*.46-ch*.59,cw,ch,0,0,440,230);
      return canvas.toDataURL('image/jpeg',.80).split(',')[1];
    };
  });
  const selected=stops.map((s,i)=>({...s,i})).filter(s=>s.region===region);
  if(region!=='tokyo')await page.selectOption('#region-select',region);
  await page.waitForTimeout(150);await advance(page,0);await advance(page,20);
  const {entryTime,duration}=await import('../stops.js');
  let time=entryTime(region)+.02,tiles=0,pending=0,regions=0;
  const reads=[],edges=[];
  async function to(t) {
    const ms=Math.round((t-time)*1000);
    if(ms>0)await advance(page,ms,Math.ceil(ms/50));
    time=t;await page.waitForTimeout(8);await advance(page,0);
    const state=await stage.evaluate(el=>({...el.dataset}));
    tiles=Math.max(tiles,+state.tiles);pending=Math.max(pending,+state.pending);regions=Math.max(regions,+state.regions);
    return state;
  }
  for(const [column,stop] of selected.entries()) {
    const start=Math.max(time,stop.showAt),end=stops[stop.i+1]?.showAt??duration;
    let paperRead=false;
    const sampleTime=q=>q<=5?start+(stop.arrival-start)*q/5:stop.arrival+(end-stop.arrival)*(q-5)/5;
    console.log(mobile?'手机':'桌面',stop.id);
    // 福冈两段之间照常驶过佐贺。
    while(time<start-.001){const t=Math.min(start,time+1),state=await to(t);edges.push([t,state.feature,state.region]);}
    for(const [n,q] of samples.entries()) {
      const t=sampleTime(q),state=await to(t);
      if(q>0 && state.feature!==stop.id)throw Error('时间/地点不符 '+JSON.stringify([t,state.feature,stop.id,await page.locator('#clock').textContent(),await page.locator('#position').inputValue(),await page.locator('#play').getAttribute('aria-label'),reads,findings]));
      if(q===5) {
        const buffer=await snapshot(page,clip);
        if(!mobile)columns[column].desktop=await sharp(buffer).resize(362).png().toBuffer();
        else {
          columns[column].phone=await sharp(buffer).resize(302).png().toBuffer();
          columns[column].blind=await sharp(await blindView(page,clip,stop)).resize(342).png().toBuffer();
        }
        const tvOK=await read(page,'#guide',stop,mobile,false);
        reads.push([stop.id,t,tvOK,false,state.transport]);
      }
      // 经过帧与回稳帧可以不同。保留原机位，纸片实际开放时才暂停实点。
      const mark='.landmark[data-stop="'+stop.id+'"]';
      if(q>=5 && !paperRead && await page.locator(mark).isEnabled()){
        await hit(page,'#play',mobile);
        reads.at(-1)[3]=await read(page,mark,stop,mobile,true);
        reads.at(-1)[5]=t;
        await hit(page,'#play',mobile);await advance(page,0);paperRead=true;
      }
      if(film)frames.push({pixels:Buffer.from(await film.evaluate(take=>take()),'base64'),
        delay:Math.round((sampleTime(samples[n+1]??10)-t)*1000)});
    }
    if(!paperRead)findings.push([mobile?'手机':'桌面',stop.id,'经过后未等到立稳']);
  }
  for(let i=0;i<4;i++){const t=time+.5,state=await to(t);edges.push([t,state.feature,state.region]);if(t>=480)break;}
  assert.ok(tiles<=13 && regions<=2 && pending<=2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await ctx.close();return {reads,tiles,pending,regions,edges:edges.filter((e,i,a)=>i===0||i===a.length-1||e[1]!==a[i-1][1])};
}

async function nativeEdge(browser,seconds) {
  const page=await browser.newPage({viewport:{width:1200,height:800}});
  await page.goto(entry,{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer);
  const stats=await page.evaluate(async seconds=>{
    const slider=document.querySelector('#position'),stage=document.querySelector('#theatre');
    slider.value=Math.round((seconds-3.2)/480*1000);slider.dispatchEvent(new Event('input'));
    const intervals=[],regions=[];let previous=0,start=0,blank=false,peak=0,tiles=0,jumpMax=0;
    return new Promise(resolve=>{
      function tick(now) {
        if(!start)start=now;
        if(previous){if(now-start>=1900)intervals.push(now-previous);else jumpMax=Math.max(jumpMax,now-previous);}
        previous=now;
        if(regions.at(-1)!==stage.dataset.region)regions.push(stage.dataset.region);
        if(!document.querySelector('#tv-title').textContent)blank=true;
        tiles=Math.max(tiles,+stage.dataset.tiles);peak=Math.max(peak,+stage.dataset.pending);
        if(now-start<4500){requestAnimationFrame(tick);return;}
        intervals.sort((a,b)=>a-b);const pick=q=>+intervals[Math.floor((intervals.length-1)*q)].toFixed(1);
        resolve({seconds,frames:intervals.length,median:pick(.5),p95:pick(.95),max:pick(1),jumpMax:+jumpMax.toFixed(1),regions,maxTiles:tiles,maxPending:peak,blank});
      }
      requestAnimationFrame(tick);
    });
  },seconds);
  await page.close();return stats;
}

(async()=>{
  const {stops,chapters,entryTime}=await import('../stops.js');
  if(region==='symbols'||region==='passage'){
    fs.mkdirSync(reviewRoot,{recursive:true});
    const browser=await chromium.launch({executablePath:chrome,args:['--no-proxy-server']});
    try{
      if(region==='symbols')await cultureSheet(browser,stops);
      else{assert.ok(['kanmon','sakurajima'].includes(phase));await passageStrip(browser,phase);}
    }finally{await browser.close();}return;
  }
  assert.ok(['before','after'].includes(phase));
  const local=stops.map((s,i)=>({...s,i})).filter(s=>s.region===region);assert.equal(local.length,3);
  fs.mkdirSync(folder,{recursive:true});
  const browser=await chromium.launch({executablePath:chrome,args:['--no-proxy-server']});
  try {
    const columns=[{},{},{}],frames=[];
    const desktop=await travel(browser,stops,false,frames,columns);
    const phone=await travel(browser,stops,true,[],columns);
    const edges=chapters.slice(1).filter((_,i)=>chapters[i][1]===region).map(c=>c[0]);
    if(!edges.length)edges.push(entryTime(region));
    const native=[];for(const sec of edges)native.push(await nativeEdge(browser,sec));
    const composite=[],rowH=[];
    for(const key of ['desktop','phone','blind']) {
      const top=rowH.reduce((a,b)=>a+b,0);
      const {height,width}=await sharp(columns[0][key]).metadata();
      columns.forEach((c,i)=>composite.push({input:c[key],left:i*366+Math.floor((366-width)/2),top}));
      rowH.push(height+5);
    }
    await sharp({create:{width:1098,height:rowH.reduce((a,b)=>a+b),channels:3,background:'#eae1cd'}}).composite(composite).webp({quality:88}).toFile(path.join(folder,phase+'.webp'));
    await sharp(frames.map(f=>f.pixels),{join:{animated:true}}).webp({quality:72,effort:2,loop:0,delay:frames.map(f=>f.delay)}).toFile(path.join(folder,phase+'-motion.webp'));
    const log={region,phase,desktop,phone,native,findings,errors};
    fs.writeFileSync(path.join(folder,phase+'.json'),JSON.stringify(log,null,2)+'\n');
    console.log(region,phase,'秒位',desktop.reads.map(r=>r[1]),'点击失败',JSON.stringify(findings),'跨界',JSON.stringify(native),'脚本错误',errors.length);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
