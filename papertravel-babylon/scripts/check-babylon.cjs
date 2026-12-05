// 使用原行程的点击、滑条操作，在系统 Chrome 中验证实际 WebGL 画面和断网包。
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {chrome,portable,hit,seek,dismiss}=require('./check.cjs');
const dir=path.resolve(process.env.TRIP_EVIDENCE||'docs/reviews/babylon-local');
const url=process.env.TRIP_URL||'http://127.0.0.1:51417/index.html';
fs.mkdirSync(dir,{recursive:true});
async function run(browser,mode){
  const phone=mode==='phone',offline=mode==='offline',fallback=mode==='fallback';
  const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1200,height:800},isMobile:phone,hasTouch:phone});
  const errors=[],network=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200));});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,100));});
  if(offline){
    await page.context().setOffline(true);
    page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url().slice(0,80));});
  }
  if(fallback)await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind.includes('webgl')?null:get.call(this,kind,...args);};
  });
  const data=()=>page.evaluate(()=>({...theatre.dataset,...stage.dataset}));
  const snap=async name=>{await page.waitForTimeout(250);return page.screenshot({path:path.join(dir,mode+'-'+name+'.png')});};
  const click=s=>hit(page,s,phone);
  const close=()=>dismiss(page,()=>click('#close-detail'));
  try{
    await page.goto(offline?portable:url);
    await page.waitForFunction(()=>theatre.dataset.renderer&&Number(position.value)>0,null,{timeout:12000});
    assert.equal((await data()).renderer,fallback?'canvas2d':'babylon');
    await click('#guide');
    const held=await page.locator('#position').inputValue();
    await page.waitForSelector('#detail[open] #detail-sources a',{state:'attached'});
    await page.waitForTimeout(200);
    assert.equal(await page.locator('#position').inputValue(),held);
    await close();
    await page.waitForFunction(v=>position.value!==v,held);
    await click('#play');
    if(fallback){await seek(page,115);await page.waitForTimeout(500);await snap('shonan');assert.deepEqual(errors,[]);console.log(mode,'OK');return;}
    const {broadcasts,chapters}=await import('../stops.js');
    const ids=new Set(),seen=new Set();
    let maxTiles=0,maxMeshes=0,maxPrints=0;
    const shot=new Set(phone?['asakusa','odawara','genbei','arashiyama','enoshima']:['asakusa','enoshima','odawara','genbei','arashiyama','kora','sakurajima']);
    for(const s of broadcasts){
      if(mode!=='desktop'&&!shot.has(s.id)&&s.id!=='kora')continue;
      await seek(page,Math.floor(s.arrival/.48));
      assert.equal((await data()).broadcast,s.id);
      await page.waitForFunction(id=>theatre.dataset.broadcast===id&&theatre.dataset.pending==='0'&&document.querySelector('#tv-art').getAttribute('aria-label'),s.id,{timeout:4000});
      await page.waitForTimeout(shot.has(s.id)?310:55);
      const d=await data();
      assert.equal(d.broadcast,s.id);
      assert.ok(Number(d.tiles)<=13&&Number(d.pending)<=2);
      assert.ok(Number(d.pieces)>0,'缺少纸景 '+s.id);
      maxTiles=Math.max(maxTiles,+d.tiles);maxMeshes=Math.max(maxMeshes,+d.meshes);maxPrints=Math.max(maxPrints,+d.prints);
      ids.add(s.id);seen.add(d.region);
      if(shot.has(s.id))await snap(s.id);
      if(s.id==='asakusa'||s.id==='genbei'){
        if(s.id==='asakusa'){
          const pos=await page.locator('#position').inputValue();
          await click('#view-angle');await page.waitForTimeout(680);
          assert.equal(await page.locator('#view-angle').getAttribute('aria-pressed'),'true');
          assert.equal(await page.locator('#position').inputValue(),pos);
          await snap('overhead');
        }
        const selector='[data-stop="'+s.id+'"][data-upright="true"]';
        await click(selector);
        await page.waitForSelector('#detail[open] #detail-sources a',{state:'attached'});
        assert.equal(await page.locator('#detail-title').textContent(),s.name);
        if(s.id==='asakusa')await snap('detail');
        await click('#detail-action');await page.waitForTimeout(140);await close();
        assert.equal(await page.locator('#play').getAttribute('aria-label'),'继续行程');
        if(s.id==='asakusa'){await click('#view-angle');await page.waitForTimeout(620);}
      }
      if(s.id==='enoshima'){
        assert.equal(d.transport,'ship');
        await click('#guide');await click('#next-art');await click('#next-art');
        await page.waitForFunction(()=>document.querySelector('#detail-art').getAttribute('aria-label')?.includes('北斋'),null,{timeout:4000});
        await snap('wave-detail');await close();
      }
      if(s.id==='odawara'){
        await click('#map-person');assert.equal(await page.locator('#detail-title').textContent(),s.name);await close();
      }
    }
    if(mode==='desktop'){assert.equal(ids.size,69);assert.equal(seen.size,16);}
    for(const [sec,region] of chapters){
      await seek(page,Math.ceil((sec+.5)/.48));
      assert.equal((await data()).region,region);
    }
    await seek(page,767);await page.waitForTimeout(350);
    assert.equal((await data()).transport,'plane');await snap('strait');
    for(const r of ['tokyo','kagoshima','kanagawa']){
      await page.selectOption('#region-select',r);assert.equal((await data()).region,r);
    }
    await seek(page,115);await page.waitForTimeout(500);assert.equal((await data()).broadcast,'enoshima');
    await seek(page,1000);await click('#play');
    await page.waitForFunction(()=>theatre.dataset.region==='tokyo'&&Number(position.value)>0&&Number(position.value)<25);
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    console.log(mode,JSON.stringify({stories:ids.size,borders:chapters.length-1,maxTiles,maxMeshes,maxPrints,offline,errors,network,replay:true}));
  }finally{if(errors.length)console.log(errors.slice(0,4));await page.close();}
}
(async()=>{
  const browser=await chromium.launch({executablePath:chrome,headless:true});
  try{for(const mode of process.argv.length>2?process.argv.slice(2):['desktop','phone','offline','fallback'])await run(browser,mode);}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
