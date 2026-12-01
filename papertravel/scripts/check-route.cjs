// 在可复现的真实浏览器帧中检查连续路线、电视和分块资源，以及离线入口。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {chromium}=require('playwright');
const {controlledFrames,advance,seek,dismiss,hit,portable,chrome}=require('./check.cjs');
async function run(browser,entry,phone=false,film=false){
  const {stops,regionAtTime,nearbyAt,duration,positionAt,timeAt,regions,chapters}=await import('../stops.js');
  const {distanceAt,passageAt}=await import('../route-track.js');
  const {routePosition,project,landscapeView,crossings}=await import('../scene.js');
  for(const id of Object.keys(regions)){
    const local=stops.filter(s=>s.region===id);
    assert.equal(local.length,3);assert.deepEqual(new Set(local.map(s=>s.category)),new Set(['人文民俗','自然风景','现代生活']));
  }
  for(const [w,h] of [[1200,640],[390,640]])for(const stop of stops){
    const v=landscapeView(w,h,stop.at),previous=Math.min(w/(w<600?16:28),h/12.8)*(1+v.local*1.06);
    assert.ok(Math.abs(v.scale/previous-.70)<1e-10);
  }
  const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1200,height:800},deviceScaleFactor:1,isMobile:phone,hasTouch:phone,offline:entry.startsWith('file:')});
  try{
    await ctx.addInitScript(controlledFrames,false);
    const page=await ctx.newPage(),errors=[],urls=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(req.url().startsWith('http'))urls.push(new URL(req.url()).pathname);});
    await page.goto(entry,{waitUntil:'load'});
    const stage=page.locator('#theatre'),tv=page.locator('#guide');
    await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer==='canvas2d',null,{polling:40});
    await advance(page,0);await page.waitForTimeout(220);await advance(page,0);
    const initial=[...urls],online=entry.startsWith('http');
    if(!film && online){assert.ok(initial.includes('/assets/regions/tokyo.json'));assert.ok(initial.every(s=>!s.includes('/regions/shizuoka')&&!s.includes('/regions/kanagawa')&&!s.includes('crest-ink')&&!s.includes('enoshima.webp')));assert.ok(initial.filter(s=>/corridor\/-?\d/.test(s)).length<17);}
    assert.equal(await page.locator('#tickets,#stops').count(),0);
    async function atTime(t){
      const tick=Math.floor(1000*t/duration);
      await seek(page,tick);await advance(page,0);await advance(page,(t-tick*duration/1000)*1000,8);
    }
    async function jump(p){await atTime(timeAt(p));}
    if(film){
      const b=await stage.boundingBox(),clip={x:Math.ceil(b.x),y:Math.ceil(b.y),width:Math.floor(b.width)-1,height:Math.floor(b.height)-1};
      const pics=[];for(let n=0;n<=210;n++){if(n)await advance(page,62.5);pics.push(await sharp(await page.screenshot({clip})).resize({width:720}).png().toBuffer());}
      const output=process.env.TRIP_FILM;fs.mkdirSync(path.dirname(output),{recursive:true});
      await sharp(pics,{join:{animated:true}}).webp({quality:76,effort:3,loop:0,delay:pics.map((_,i)=>62+i%2)}).toFile(output);
      const m=await sharp(output,{animated:true}).metadata();assert.equal(m.pages,pics.length);console.log('film='+m.pages+' frames '+m.width+'x'+m.pageHeight+' bytes='+fs.statSync(output).size);return;
    }
    let maxTiles=0,maxRegions=0,maxPending=0;const channels=new Set();
    const timed=await page.evaluate(()=>{
      const changes=[];let previous='';
      for(let sec=0;sec<=480;sec++){
        if(sec)window.advanceTrip(1000);
        const el=document.querySelector('#theatre'),id=el.dataset.feature,txt=document.querySelector('#tv-title').textContent;
        if(!txt)throw Error('空电视 '+sec);if(id!==previous){changes.push([sec,id,el.dataset.region]);previous=id;}
      }
      return changes;
    });
    assert.equal(timed.length,48);
    for(const [i,[t,id,region]] of timed.entries()){
      assert.equal(t,Math.ceil(stops[i].showAt));assert.equal(id,stops[i].id);
      assert.equal(region,regionAtTime(t));channels.add(id);
    }
    let minCar=Infinity;
    for(let tick=0;tick<duration*10;tick++){
      const t=tick/10,from=positionAt(t),to=positionAt(t+.1);
      const speed=(distanceAt(to)-distanceAt(from))*10;
      assert.ok(speed>0);assert.ok(Math.abs(timeAt(from)-t)<.00001);
      if(!passageAt(from)&&!passageAt(to))minCar=Math.min(minCar,speed);
    }
    assert.ok(minCar>.8,'地图内行车速度 '+minCar);
    assert.equal(await page.locator('#route-label').innerText(),'抵达鹿儿岛中央站');
    assert.equal(await page.locator('#play').getAttribute('aria-label'),'重播行程');
    await seek(page,994);assert.equal(await page.locator('#play').getAttribute('aria-label'),'继续行程');
    await seek(page,1000);await page.keyboard.press('Space');await advance(page,0);
    assert.equal(await stage.getAttribute('data-feature'),'asakusa');assert.equal(await page.locator('#play').getAttribute('aria-label'),'暂停行程');
    for(let i=0;i<stops.length;i++){
      await jump(stops[i].at);
      const state=await stage.evaluate(el=>({...el.dataset,caption:document.querySelector('#tv-title').textContent}));
      assert.ok(state.caption);assert.equal(state.feature,stops[i].id);maxTiles=Math.max(maxTiles,+state.tiles);maxRegions=Math.max(maxRegions,+state.regions);maxPending=Math.max(maxPending,+state.pending);
    }
    assert.ok(maxTiles<=13 && maxRegions<=2 && maxPending<=2);
    for(const [from,to,kind] of crossings){
      await jump((from+to)/2);assert.equal(await stage.getAttribute('data-transport'),kind);
    }
    for(const [t] of chapters.slice(1)){
      for(const delta of [-1,1]){
        await atTime(t+delta);
        const expected=regionAtTime(t+delta);
        assert.equal(await page.locator('#region-select').inputValue(),expected);
        const state=await stage.evaluate(el=>({...el.dataset}));
        assert.equal(state.region,expected);assert.equal(+state.regions,nearbyAt(t+delta).length);
        maxRegions=Math.max(maxRegions,+state.regions);
      }
      const p=positionAt(t);
      const a=project(...routePosition(p-.00001)),b=project(...routePosition(p+.00001));
      assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.025);
    }
    async function read(selector,stop){
      await hit(page,selector,phone);
      await page.waitForFunction(()=>document.querySelector('#detail-sources a'),null,{polling:40,timeout:4500});
      assert.equal(await page.locator('#detail-title').innerText(),stop.name);
      assert.ok((await page.locator('#detail-lead').innerText()).length>20);
      const clock=await page.locator('#clock').innerText(),caption=await page.locator('#tv-caption').innerText();
      await advance(page,3000);assert.equal(await page.locator('#clock').innerText(),clock);
      assert.equal(await page.locator('#tv-caption').innerText(),caption);
      await dismiss(page,()=>hit(page,'#close-detail',phone));await advance(page,0);
    }
    const openings=[];
    for(const stop of stops){
      // 电视在来路上即可阅读，纸片只有立稳才允许实点。每次都从行进中逐帧穿过机位。
      const begin=Math.max(0,stop.showAt-.45);
      await atTime(begin);await page.waitForTimeout(18);
      const mark=page.locator('.landmark[data-stop="'+stop.id+'"]');
      let turned=false,stood=false,firstFold,firstUpright;
      for(let step=0;step<80;step++){
        const t=begin+step*.075;
        if(step)await advance(page,75,4);
        if(!turned && await stage.getAttribute('data-feature')===stop.id){
          assert.ok(t<stop.arrival,stop.id+' 电视开场延迟');
          assert.equal(await page.locator('#tv-caption').innerText(),stop.caption);
          await read('#guide',stop);turned=true;
        }
        if(!await mark.count())continue;
        const pose=await mark.evaluate(el=>({shown:!el.hidden,up:!el.disabled,
          rise:Number(el.style.transform.match(/matrix\(([^)]+)/)?.[1].split(',')[3])}));
        if(pose.shown&&pose.rise>.32&&firstFold===undefined)firstFold=t;
        if(pose.up&&!stood){
          firstUpright=t;await read('.landmark[data-stop="'+stop.id+'"]',stop);stood=true;
        }
        if(turned&&stood)break;
      }
      assert.ok(firstFold<stop.arrival,stop.id+' 经过前纸片未起折 '+firstFold);
      assert.ok(turned&&stood,stop.id+' 未能在途中打开电视和纸景');
      openings.push({id:stop.id,arrival:stop.arrival,showAt:stop.showAt,firstFold,firstUpright});
    }
    const evidence=path.resolve(__dirname,'../docs/reviews/approach');
    fs.mkdirSync(evidence,{recursive:true});
    const device=phone?'phone':'desktop',edition=online?'':'-file';
    fs.writeFileSync(path.join(evidence,device+edition+'-clicks.json'),JSON.stringify(openings,null,2)+'\n');
    // 在未等旧请求完成时连续跨区，再等最后一次请求。标题、图块与地区数据均须属于当前镜头。
    for(const region of ['kagoshima','saga','fukuoka','shiga','tokyo']){await page.selectOption('#region-select',region);await advance(page,0);assert.equal(await stage.getAttribute('data-region'),region);}
    for(const p of [stops.at(-1).at,-.53,.67,stops[24].at,-.51])await jump(p);
    await page.waitForFunction(()=>{window.advanceTrip(0);return Number(document.querySelector('#theatre').dataset.tiles)>0;},null,{polling:40,timeout:6000});await advance(page,20);
    assert.equal(await stage.getAttribute('data-region'),'tokyo');
    assert.equal(await stage.getAttribute('data-regions'),'1');
    assert.ok(Number(await stage.getAttribute('data-tiles'))>0);
    const box=await tv.boundingBox(),stageBox=await stage.boundingBox();
    assert.ok(box.x>stageBox.x+stageBox.width*.4 && box.y>stageBox.y+stageBox.height*.58 && box.x+box.width<stageBox.x+stageBox.width);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if(!online)assert.equal(urls.length,0);
    const range=await page.locator('#position').inputValue();await page.locator('#play').dispatchEvent('click');await tv.click({force:true});await dismiss(page,()=>page.keyboard.press('Escape'));await advance(page,700);assert.equal(await page.locator('#position').inputValue(),range);
    await page.locator('.theme-toggle').dispatchEvent('click');assert.deepEqual(errors,[]);
    console.log((phone?'phone':'desktop')+' '+(online?'HTTP':'offline')+' channels='+channels.size+' prearrivalFolds='+openings.length+' clicks='+openings.length*2+' minCarKmPerSec='+minCar.toFixed(2)+' maxTiles='+maxTiles+' maxRegions='+maxRegions+' maxTileRequests='+maxPending+' details/pause/reverse/edges=OK errors=0');
  }finally{await ctx.close();}
}
async function main(){
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-proxy-server']});try{
    const url=process.env.TRIP_URL||portable;
    if(process.env.TRIP_FILM){const u=new URL(url);u.searchParams.set('at','shonan');await run(browser,u.href,false,true);}
    else{await run(browser,url);await run(browser,url,true);}
  }finally{await browser.close();}
}
module.exports={run};if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
