// 地点用经纬路线锚定。调速前后均在同一地理位置取景，并从来路连续开到该点。
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {controlledFrames,advance,seek,hit,dismiss,portable,chrome,evidenceRoot}=require('./check.cjs');
const [phase='after',edition='web']=process.argv.slice(2);
const samples=new Set(['odawara','fujikawa','abekawa','hamanako','bizen','tokuyama','takase','ashikita','sendairope','enoshima','arashiyama','okonomimura']);
const gestures=new Set(['odawara','enoshima','arashiyama','okonomimura','abekawa','fujikawa','hamanako']);
(async()=>{
  const {wayside}=await import('../wayside.js');
  const {stops,broadcasts,timeAt,duration}=await import('../stops.js');
  const {distanceAt,routePosition}=await import('../route-track.js');
  const browser=await chromium.launch({executablePath:chrome,args:['--no-proxy-server']});
  const dir=path.join(evidenceRoot,phase,edition);fs.mkdirSync(dir,{recursive:true});
  try {
    for(const phone of [false,true]){
      const device=phone?'phone':'desktop',ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1200,height:800},isMobile:phone,hasTouch:phone,offline:edition==='file'});
      const page=await ctx.newPage(),errors=[],requests=[];
      page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
      await page.addInitScript(controlledFrames,false);await page.goto(edition==='file'?portable:process.env.TRIP_URL);
      await page.waitForFunction(()=>document.querySelector('#theatre')?.dataset.renderer,null,{polling:30});
      const records=[];
      const itinerary=phase==='after'?broadcasts:[...wayside,...stops.filter(s=>samples.has(s.id))];
      const picture=page.locator('.detail-picture'),actor=page.locator('#detail-people');
      async function savePicture(name){
        await require('sharp')(await picture.screenshot({animations:'disabled'})).resize({width:430}).webp({quality:90}).toFile(path.join(dir,name+'.webp'));
      }
      for(const spot of itinerary){
        const t=timeAt(spot.at),tick=Math.floor(Math.max(0,t-1.5)*1000/duration);
        await seek(page,tick);await advance(page,0);await page.waitForTimeout(45);
        await advance(page,(t-tick*duration/1000)*1000,55);
        const title=await page.locator('#tv-title').innerText(),caption=await page.locator('#tv-caption').innerText();
        if(samples.has(spot.id))await require('sharp')(await page.screenshot()).webp({quality:87}).toFile(path.join(dir,device+'-'+spot.id+'.webp'));
        const row={id:spot.id,t:+t.toFixed(3),km:+distanceAt(spot.at).toFixed(1),ll:routePosition(spot.at),title,caption};records.push(row);
        if(phase==='after'){
          assert.equal(title,spot.label??spot.name,spot.id+' 同位置电视');
          await hit(page,'#guide',phone);await page.waitForSelector('#detail-sources a');
          assert.equal(await page.locator('#detail-title').innerText(),spot.name);
          await page.locator('#detail').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
          const pause=await page.locator('#position').inputValue(),still=await actor.evaluate(el=>el.toDataURL());
          if(phone&&gestures.has(spot.id))await savePicture('gesture-'+spot.id+'-rest');
          await hit(page,'#detail-action',phone);await advance(page,680,18);
          assert.equal(await page.locator('#position').inputValue(),pause,'看人物动作时不能推进旅程');
          assert.notEqual(await actor.evaluate(el=>el.toDataURL()),still,spot.id+' 点动作后画布应变化');
          row.action=await page.locator('#detail-action').innerText();
          if(phone&&gestures.has(spot.id))await savePicture('gesture-'+spot.id+'-moving');
          assert.ok(await page.locator('#detail-story').innerText(),spot.id+' 人物见闻');
          assert.notEqual(await page.locator('#detail-story').innerText(),await page.locator('#detail-look').innerText(),spot.id+' 人物与观察说明');
          if(samples.has(spot.id)&&phone)await require('sharp')(await page.screenshot()).webp({quality:88}).toFile(path.join(dir,'detail-'+spot.id+'.webp'));
          await dismiss(page,()=>hit(page,'#close-detail',phone));await advance(page,0);
          if(['odawara','abekawa','arashiyama'].includes(spot.id)){
            await hit(page,'#play',phone);
            await hit(page,'#map-person',phone);
            assert.equal(await page.locator('#detail-title').innerText(),spot.name);
            await advance(page,800,24);assert.notEqual(await actor.evaluate(el=>el.toDataURL()),still);
            await dismiss(page,()=>hit(page,'#close-detail',phone));await advance(page,600,12);
            assert.equal(await page.locator('#position').inputValue(),pause,spot.id+' 原先暂停应保持');
            await hit(page,'#play',phone);await advance(page,0);row.mapHit=true;
          }
          await advance(page,1000,12);
          assert.notEqual(await page.locator('#position').inputValue(),pause,'关窗后续播');
        }
      }
      assert.deepEqual(errors,[]);if(edition==='file')assert.equal(requests.length,0);
      fs.writeFileSync(path.join(dir,device+'.json'),JSON.stringify(records,null,2)+'\n');
      console.log(device,edition,phase,records.length,'positions; errors=0');
      await ctx.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
