// 使用浏览器原生时钟从首页走到终点，同时核验断网文件与 HTTP 版。
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');
const {chrome,portable,evidenceRoot:evidence}=require('./check.cjs');
const entry=process.env.TRIP_URL||'http://127.0.0.1:51417/';

async function traverse(browser,url,offline,stops,solo){
  const ctx=await browser.newContext({viewport:offline?{width:390,height:844}:{width:1200,height:800},offline,isMobile:offline,hasTouch:offline});
  const page=await ctx.newPage(),errors=[],requests=[];
  const packedHash=offline?require('node:crypto').createHash('sha256').update(fs.readFileSync(require('node:url').fileURLToPath(url))).digest('hex'):undefined;
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.text().startsWith('行程已至'))console.log(offline?'FILE':'HTTP',m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(new URL(r.url()).pathname);});
  await page.addInitScript(()=>{
    window.journeyLog={stops:[],broadcasts:[],chapters:[],modes:[],crossings:[],upright:{},maxTiles:0,maxOrdinary:0,maxPending:0,maxRegions:0,maxGap:0,late:0,frames:0,emptyTV:0,budgetErrors:0};
    const gaps=Array(201).fill(0);
    const stats=window.journeyLog;let last=0,start=0;
    function sample(ts){
      const stage=document.getElementById('theatre');
      if(stage?.dataset.renderer){
        if(!start)start=ts;
        const {feature,broadcast,region,transport,tiles,pending,regions}=stage.dataset,n=Number(tiles);
        const label=document.querySelector('#tv-title').textContent,elapsed=+(ts-start).toFixed(0);
        if(!label)stats.emptyTV++;
        if(stats.broadcasts.at(-1)?.id!==broadcast)
          stats.broadcasts.push({id:broadcast,ms:elapsed,title:label,caption:document.querySelector('#tv-caption').textContent});
        if(stats.stops.at(-1)?.id!==feature){
          stats.stops.push({id:feature,region,ms:elapsed,title:label,caption:document.querySelector('#tv-caption').textContent});
          if(stats.stops.length%12===0)console.log('行程已至 '+stats.stops.length+'/48 '+label);
        }
        if(stats.chapters.at(-1)?.region!==region)stats.chapters.push({region,ms:elapsed});
        for(const el of document.querySelectorAll('.landmark:enabled')){
          const id=el.dataset.stop;
          if(!stats.upright[id])stats.upright[id]=[elapsed,elapsed];else stats.upright[id][1]=elapsed;
        }
        if(transport==='ship'||transport==='plane'){
          const crossing=document.querySelector('#route-label').textContent;
          if(stats.crossings.at(-1)!==crossing)stats.crossings.push(crossing);
        }
        if(stats.modes.at(-1)?.mode!==transport)stats.modes.push({mode:transport,ms:elapsed});
        stats.maxTiles=Math.max(stats.maxTiles,n);stats.maxPending=Math.max(stats.maxPending,+pending);stats.maxRegions=Math.max(stats.maxRegions,+regions);
        if(feature!=='enoshima')stats.maxOrdinary=Math.max(stats.maxOrdinary,n);
        if(n>13||(n>12&&feature!=='enoshima')||+pending>2||+regions>2)stats.budgetErrors++;
        if(last){
          const gap=Math.round(ts-last);stats.frames++;gaps[Math.min(200,gap)]++;
          if(gap>stats.maxGap){stats.maxGap=gap;stats.slowest={ms:elapsed,feature,transport,region};}
          if(ts-last>50)stats.late++;
        }
        last=ts;
        if(document.querySelector('#play').getAttribute('aria-label')==='重播行程'){
          stats.endMs=elapsed;let count=0;
          stats.p95=gaps.findIndex(n=>(count+=n)>=stats.frames*.95);return;
        }
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>window.journeyLog?.endMs,null,{polling:500,timeout:540000});
  const log=await page.evaluate(()=>window.journeyLog);
  fs.mkdirSync(evidence,{recursive:true});
  const {chapters,broadcasts}=await import('../stops.js');
  assert.deepEqual(log.broadcasts.map(s=>s.id),broadcasts.map(s=>s.id));
  assert.deepEqual(log.broadcasts.map(s=>s.title),broadcasts.map(s=>s.label??s.name));
  assert.deepEqual(log.broadcasts.map(s=>s.caption),broadcasts.map(s=>s.caption));
  for(const [i,s] of broadcasts.entries())assert.ok(log.broadcasts[i].ms/1000<s.arrival,s.id+' 播报应在经过前出现');
  assert.deepEqual(log.chapters.map(c=>c.region),chapters.map(c=>c[1]));
  assert.deepEqual(log.stops.map(s=>s.id),stops.map(s=>s.id));assert.equal(log.emptyTV+log.budgetErrors,0);
  assert.deepEqual(log.stops.map(s=>s.title),stops.map(s=>s.label??s.name));
  assert.deepEqual(log.stops.map(s=>s.caption),stops.map(s=>s.caption));
  const missing=stops.filter(stop=>!log.upright[stop.id]).map(stop=>stop.id);
  if(missing.length){
    const failed='journey-'+(offline?'file':'http')+'-missing.json';
    fs.writeFileSync(path.join(evidence,failed),JSON.stringify({missing,log},null,2)+'\n');
  }
  assert.deepEqual(missing,[],'全程未观测到立稳的地标：'+missing.join('、'));
  for(const [i,s] of stops.entries())assert.ok(log.stops[i].ms/1000<s.arrival,s.id+' 应在经过前上电视');
  const {crossings}=await import('../scene.js');assert.deepEqual(log.crossings,crossings.map(c=>c[3]));
  assert.equal(await page.locator('#route-label').innerText(),'抵达鹿儿岛中央站');
  assert.equal(await page.locator('#tv-title').innerText(),'天文馆商店街');
  assert.equal(log.modes.filter(m=>m.mode==='plane').length,1);
  assert.deepEqual(errors,[]);if(offline)assert.equal(requests.length,0);
  await page.locator('#restart').click();
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.feature==='asakusa' &&
    document.querySelector('.landmark[data-stop="asakusa"]')?.dataset.upright==='true');
  await sharp(await page.screenshot()).webp({quality:86}).toFile(path.join(evidence,offline?'phone-tokyo.webp':'desktop-tokyo.webp'));
  await page.selectOption('#region-select','kagoshima');
  await page.waitForFunction(()=>{const v=document.querySelector('#theatre').dataset;return v.feature==='izumi'&&+v.tiles>0&&+v.pending===0;});
  assert.equal(await page.locator('#tv-title').innerText(),'出水麓武家屋敷群');
  log.jumpSequence=['asakusa','izumi'];
  // 原页面跨区返回，再用同一进度条进入湘南航程，保留原概览与分块队列。
  await page.selectOption('#region-select','kanagawa');
  await page.locator('#position').focus();
  await page.locator('#position').evaluate(slider=>{slider.value=114;slider.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.feature==='enoshima');
  await page.waitForFunction(()=>{const v=document.querySelector('#theatre').dataset;return v.transport==='ship'&&+v.tiles>0&&+v.pending===0;});
  log.jumpSequence.push('enoshima');
  await page.locator('#guide').click();assert.equal(await page.locator('#detail-title').innerText(),'江之岛·稚儿之渊');
  await page.locator('#close-detail').click();
  log.offline=offline;log.portableSha256=packedHash;log.distinctHTTP=new Set(requests).size;log.errors=errors;log.replayAndShonan=true;
  const name='journey-'+(offline?'file':'http')+(solo?'-solo':'')+'.json';
  fs.writeFileSync(path.join(evidence,name),JSON.stringify(log,null,2)+'\n');
  console.log(offline?'FILE':'HTTP','480s',log.stops.length,'站',log.broadcasts.length,'段',log.frames,'帧',log.endMs,'ms',log.modes.map(m=>m.mode).join('/'),'回访与重播 OK');
  await ctx.close();
}
(async()=>{
  const {stops}=await import('../stops.js');
  const mode=process.argv[2];assert.ok(!mode||['web','file'].includes(mode));
  await Promise.all((mode?[mode==='file']:[false,true]).map(async offline=>{
    const browser=await chromium.launch({executablePath:chrome,args:['--no-proxy-server']});
    try{await traverse(browser,offline?portable:entry,offline,stops,Boolean(mode));}finally{await browser.close();}
  }));
})().catch(e=>{console.error(e);process.exitCode=1;});
