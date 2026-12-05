// 原生指针拖动与指定路段的单窗帧采样。每次按参数只开一个视口。
const { chromium }=require('playwright');
const fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const {chrome,portable,controlledFrames,advance}=require('../../../scripts/check.cjs');
const [phase,device,mode='drag',edition='web']=process.argv.slice(2);
const phone=device==='phone', dir=path.join(__dirname,phase,'operations');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({executablePath:chrome,args:['--no-proxy-server']});
  const limit=setTimeout(()=>browser.close(),65_000);
  try{
    const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1200,height:800},hasTouch:phone,isMobile:phone,offline:edition==='file'});
    if(mode==='slow')await ctx.addInitScript(controlledFrames,false);
    const page=await ctx.newPage(),url=new URL(edition==='file'?portable:process.env.TRIP_URL);
    const profile=['izumi','yatsushiro'].includes(mode);
    if(profile)url.searchParams.set('at',mode);
    await page.goto(url.href);await page.waitForFunction(()=>document.querySelector('#theatre')?.dataset.renderer,null,{polling:30});
    if(mode==='slow'){
      await advance(page,0);
      const seen=new Set(),frameMs=Number(process.env.TRIP_FRAME_MS||200);
      assert.ok(frameMs>=100&&frameMs<=500);
      for(let n=0;n<Math.ceil(480000/(10*frameMs));n++){
        const ids=await page.evaluate(frameMs=>{
          const out=new Set();
          for(let frame=0;frame<10;frame++){
            window.advanceTrip(frameMs);
            for(const el of document.querySelectorAll('.landmark:enabled'))out.add(el.dataset.stop);
          }return [...out];
        },frameMs);
        ids.forEach(x=>seen.add(x));
      }
      const {stops}=await import('../../../stops.js');
      const missing=stops.filter(s=>!seen.has(s.id)).map(s=>s.id);
      const result={edition,frameMs,seen:seen.size,missing};
      fs.writeFileSync(path.join(dir,'slow-'+edition+'-'+device+'-'+frameMs+'.json'),JSON.stringify(result,null,2)+'\n');
      console.log(JSON.stringify(result));return;
    }
    if(profile){
      const {entryTime}=await import('../../../stops.js');
      const at=entryTime(mode);
      const stats=await page.evaluate(at=>new Promise(resolve=>{
        const gaps=[],long=[],requests=[],occlusion=[];let first,last;
        const start=performance.now(),clean=url=>url.split('/').at(-1).split('?')[0];
        const resources=new PerformanceObserver(l=>{for(const e of l.getEntries())requests.push([Math.round(e.startTime-start),clean(e.name),Math.round(e.duration)]);});
        resources.observe({type:'resource'});
        const frames=new PerformanceObserver(l=>{for(const f of l.getEntries())long.push({ms:Math.round(f.startTime-start),duration:Math.round(f.duration),blocking:Math.round(f.blockingDuration),scripts:(f.scripts||[]).map(x=>[clean(x.sourceURL),x.sourceFunctionName,Math.round(x.duration)])});});
        frames.observe({type:'long-animation-frame'});
        function tick(ts){
          first??=ts;
          if(last)gaps.push([+(at+(ts-first)/1000).toFixed(3),Math.round(ts-last)]);
          const fade=+document.querySelector('#scenery').dataset.fadedMountains;
          if(occlusion.at(-1)?.[1]!==fade)occlusion.push([+(at+(ts-first)/1000).toFixed(3),fade]);
          last=ts;
          if(ts-first<13600){requestAnimationFrame(tick);return;}
          const steady=gaps.filter(a=>a[0]>=Math.ceil(at+2)),sorted=steady.map(a=>a[1]).sort((a,b)=>a-b);
          resources.disconnect();frames.disconnect();
          resolve({frames:gaps.length,p95:sorted[Math.floor(sorted.length*.95)],max:sorted.at(-1),peak:steady.filter(a=>a[1]>50),long,requests,occlusion});
        }requestAnimationFrame(tick);
      }),at);
      fs.writeFileSync(path.join(dir,mode+'-'+device+'.json'),JSON.stringify(stats,null,2)+'\n');
      console.log(device,mode,Math.ceil(at+2)+'–'+Math.floor(at+13.6)+' s',stats.frames,'帧 p95',stats.p95,'最大',stats.max,'长帧',JSON.stringify(stats.peak));return;
    }
    const tap=async sel=>phone?page.locator(sel).tap():page.locator(sel).click();
    await tap('#play');
    const slider=page.locator('#position'),rect=await slider.boundingBox();
    const x0=Math.round(rect.x+9),x1=Math.round(rect.x+rect.width*.64),y=Math.round(rect.y+rect.height/2);
    if(phone){
      const client=await ctx.newCDPSession(page);
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y}]});
      for(let i=1;i<=12;i++)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/12,y}]});
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{await page.mouse.move(x0,y);await page.mouse.down();await page.mouse.move(x1,y,{steps:12});await page.mouse.up();}
    const value=+(await slider.inputValue());assert.ok(value>550&&value<720,'真实拖动后的滑块值 '+value);
    await tap('#guide');await page.waitForSelector('#detail-sources a');await tap('#close-detail');
    await page.waitForTimeout(660);assert.equal(+(await slider.inputValue()),value);
    await tap('#play');await tap('#guide');const frozen=await slider.inputValue();await page.waitForTimeout(650);
    assert.equal(await slider.inputValue(),frozen);await tap('#return');await page.waitForFunction(v=>document.querySelector('#position').value!==v,frozen,{timeout:3000});
    const result={device,edition,input:phone?'touchStart/Move/End':'mouseDown/Move/Up',from:x0,to:x1,value,pausedRestored:true,runningRestored:true};
    fs.writeFileSync(path.join(dir,'drag-'+edition+'-'+device+'.json'),JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify(result));
  }finally{clearTimeout(limit);await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
