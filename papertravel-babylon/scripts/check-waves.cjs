// 检查一分钟浪周期、浪唇着水及地图中的实际可见面积。可选连续导出海岸实录帧。
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {chromium}=require('playwright');
const {controlledFrames,advance,seekRoad,dismiss,portable,chrome}=require('./check.cjs');

async function geometry() {
  const {breakAt,breakerProfile,waveletMotion,ensembleAt,mediumMotion}=await import('../ocean.js');
  const starts=[];
  let previous=null;
  for(let i=0;i<=225*50;i++) {
    const id=breakAt(i/50)?.cycle??null;
    if(id!==null && previous!==id) starts.push(i/50);
    previous=id;
  }
  assert.deepEqual(starts,[40,100,160,220]);
  for(const start of starts) {
    assert.ok(breakAt(start+7.999)); assert.equal(breakAt(start+8),null);
  }
  let tip=breakerProfile(2.4)[4].slice(-2), height=-Infinity;
  for(let t=2.41;t<5.55;t+=.01) {
    const profile=breakerProfile(t), [x,y]=profile[4].slice(-2);
    assert.ok(x>=tip[0] && y>=tip[1] && y<=0,'大浪浪唇必须朝前落下并止于水面');
    assert.ok(profile[2][5]>=height,'碰水后浪背仍应泄水');
    if(t>=3.62) assert.equal(y,0);
    tip=[x,y]; height=profile[2][5];
  }
  let small=waveletMotion(.39);
  for(let i=40;i<=100;i++){
    const p=i/100,s=waveletMotion(p);
    assert.ok(s.lipLift<=small.lipLift && s.washX>=small.washX);
    if(p>=.63) assert.equal(s.lipLift,0);
    if(p>.72) assert.ok(s.wash<=small.wash);
    small=s;
  }
  assert.equal(small.wash,0);
  assert.ok(ensembleAt(38)&&!breakAt(38));assert.ok(mediumMotion(-1.5,0)&&!mediumMotion(-1.5,1));
  const rear=mediumMotion(2,0),front=mediumMotion(2,1),main=-breakerProfile(2)[2][5];
  assert.ok(main>front.h && front.h>rear.h && rear.h>25 && front.y>rear.y);
  for(const [index,release,hit] of [[0,1.93,3.04],[1,2.84,4.30]]){
    let last=-Infinity;for(let t=release;t<hit+.35;t+=.01){const m=mediumMotion(t,index);assert.ok(m.tipY>=last-.001);last=m.tipY;if(t>=hit)assert.equal(Math.abs(m.tipY),0);}
  }
  console.log('medium layers rear/front at peak='+rear.h.toFixed(1)+'/'+front.h.toFixed(1)+' main='+main+' staged contacts=3.04/3.62/4.30');
  console.log('geometry starts='+starts.join('/')+' active=8s lipContact=3.62s smallContact=0.63 cadence=60s motions=OK');
}
// 只在指定的验收帧取样。在渲染大浪的地图变换处，先保留完整的小浪海面。
function captureUnderlay() {
  const scale=CanvasRenderingContext2D.prototype.scale;
  CanvasRenderingContext2D.prototype.scale=function(...args) {
    if(this.canvas.id==='ocean' && window.probeWave && !window.waveUnderlay)
      window.waveUnderlay=this.getImageData(0,0,this.canvas.width,this.canvas.height);
    return scale.apply(this,args);
  };
}
async function visiblePeak(page,advanceMs) {
  return page.evaluate(ms=>{
    window.waveUnderlay=null; window.probeWave=true;
    window.advanceTrip(ms);
    window.probeWave=false;
    const pre=window.waveUnderlay;
    if(!pre) return 0;
    const ocean=document.querySelector('#ocean').getContext('2d');
    const front=document.querySelector('#scenery').getContext('2d');
    const {width:w,height:h}=pre,post=ocean.getImageData(0,0,w,h).data;
    const cover=front.getImageData(0,0,w,h).data;
    const stage=document.querySelector('#theatre').getBoundingClientRect(),tv=document.querySelector('#guide').getBoundingClientRect();
    const tx=(tv.left-stage.left)*w/stage.width,ty=(tv.top-stage.top)*h/stage.height,tr=(tv.right-stage.left)*w/stage.width,tb=(tv.bottom-stage.top)*h/stage.height;
    let visible=0;
    for(let i=0;i<post.length;i+=4) {
      const delta=Math.max(...[0,1,2].map(c=>Math.abs(post[i+c]-pre.data[i+c])));
      const x=i/4%w,y=Math.floor(i/4/w);
      if(delta*(1-cover[i+3]/255)>18 && !(x>=tx && x<=tr && y>=ty && y<=tb))visible++;
    }
    window.waveUnderlay=null;
    return visible/(w*h);
  },advanceMs);
}
async function boot(page,url) {
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer && document.querySelector('#loading').hidden,
    undefined,{polling:40,timeout:15000});
  await advance(page,0);
}
async function checkBrowser(browser,entry,mobile) {
  const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1365,height:850},
    deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,offline:entry.startsWith('file:')});
  try {
    await ctx.addInitScript(controlledFrames,false);
    await ctx.addInitScript(captureUnderlay);
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const url=new URL(entry); url.searchParams.set('at','shonan');
    await boot(page,url.href);await page.waitForTimeout(240);await advance(page,0);
    const pictures=()=>page.evaluate(()=>window.wavePictures);
    // 湘南直达入口先有小浪，然后正好赶上同一趟渡船的浪峰。
    await advance(page,5000,10); assert.equal(await pictures(),0);
    const fraction=await visiblePeak(page,2200);
    assert.ok(fraction>.016 && fraction<.26,'渡船旁实际可见的大浪面积 '+fraction);
    const stamp=await pictures(); assert.ok(stamp>0);
    await page.locator('#guide').click({force:true});
    const image=async()=>createHash('sha256').update(await page.locator('#ocean').evaluate(c=>c.toDataURL())).digest('hex');
    const paused=await image();
    await advance(page,70000); assert.equal(await image(),paused,'介绍打开期间海面被推进');
    await dismiss(page,()=>page.locator('#return').click({force:true})); await advance(page,0);
    assert.equal(await image(),paused,'关闭介绍后接续的首帧改变');
    await advance(page,1600); assert.notEqual(await image(),paused);
    // 把镜头保持在湘南，每半秒推进活动时钟。路线跨去沼津后应只留下普通海况。
    const {timeAt,duration}=await import('../stops.js');
    const bursts=await page.evaluate(value=>{
      const seen=[];let last=false;
      for(let i=1;i<=260;i++){
        const slider=document.querySelector('#position');slider.value=String(value);slider.dispatchEvent(new Event('input'));
        const old=window.wavePictures;window.advanceTrip(500);
        const now=window.wavePictures>old;if(now&&!last)seen.push(i/2);last=now;
      }
      return seen;
    },Math.round(1000*timeAt(.65)/duration));
    assert.ok(bursts.length>=2 && Math.abs(bursts.at(-1)-bursts.at(-2)-60)<.01);
    await seekRoad(page,1.625);await page.setViewportSize(mobile?{width:400,height:844}:{width:1280,height:820});await advance(page,200);
    const after=await pictures();await advance(page,60000);assert.equal(await pictures(),after);
    const {visitAt}=await import('../corridor-route.js');await seekRoad(page,visitAt.sakurajima);await advance(page,0);
    const frozen=await image();
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      window.advanceTrip(65000);
    });
    assert.equal(await image(),frozen);
    await page.evaluate(()=>{
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange')); window.advanceTrip(0);
    });
    assert.equal(await image(),frozen);
    await advance(page,750); assert.notEqual(await image(),frozen);
    assert.deepEqual(errors,[]);
    console.log((mobile?'phone':'desktop')+' printedCrests='+bursts.join('/')+' visibleShonan='+(fraction*100).toFixed(2)+'% NumazuNormalSea/pause/scrub/resize/visibility=OK errors=0');
  } finally {await ctx.close();}
}
async function film(browser,entry,folder) {
  fs.mkdirSync(folder,{recursive:true});
  const context=await browser.newContext({viewport:{width:960,height:720},deviceScaleFactor:1,offline:entry.startsWith('file:')});
  try {
    await context.addInitScript(controlledFrames,false);
    const page=await context.newPage(),url=new URL(entry);
    url.searchParams.set('at','shonan');
    await boot(page,url.href);
    await advance(page,2434,20);
    const stage=page.locator('#theatre'),box=await stage.boundingBox();
    const clip={x:Math.ceil(box.x),y:Math.ceil(box.y),width:Math.floor(box.width)-1,height:Math.floor(box.height)-1};
    for(let i=0;i<201;i++) {
      if(i) await advance(page,62.5);
      await page.screenshot({clip,path:path.join(folder,'wave-'+String(i).padStart(3,'0')+'.png')});
    }
    console.log('film=201 frames @16fps from 37.25s to 49.75s '+clip.width+'x'+clip.height);
  } finally {await context.close();}
}
async function main() {
  await geometry();
  if(process.argv.includes('--geometry')) return;
  const entry=process.env.TRIP_URL||portable;
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-proxy-server']});
  try {
    if(!process.argv.includes('--film-only')) {
      await checkBrowser(browser,entry,false); await checkBrowser(browser,entry,true);
    }
    if(process.env.TRIP_WAVE_FRAMES) await film(browser,entry,process.env.TRIP_WAVE_FRAMES);
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
