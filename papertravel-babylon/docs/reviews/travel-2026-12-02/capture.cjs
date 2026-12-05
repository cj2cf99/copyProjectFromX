// 从正常入口实速播放。只在测试浏览器中遮字，保留地图、电视图案和原生帧时钟。
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const sharp = require('sharp');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../..');
const [round, device, edition = 'web'] = process.argv.slice(2);
if (!/^r[1-9]$/.test(round) || !['desktop','phone'].includes(device) || !['web','file'].includes(edition)) {
  throw Error('用法：node capture.cjs r1 desktop|phone web|file');
}
const out = path.join(__dirname, round, device);
const phone = device === 'phone', offline = edition === 'file';
const blind = process.env.TRIP_BLIND !== '0';
const url = offline ? pathToFileURL(path.join(root, '神奈川海岸.html')).href : process.env.TRIP_URL;
const css = '.chapter-heading,.stand-name,.tv-copy,.track-meta,#region-select {visibility:hidden!important}';
const num = i => String(i + 1).padStart(2, '0');
fs.mkdirSync(out, {recursive:true});

(async () => {
  const { stops, chapters } = await import(pathToFileURL(path.join(root, 'stops.js')));
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args:['--no-proxy-server']});
  const timeout = setTimeout(() => browser.close(), 550_000);
  try {
    const ctx = await browser.newContext({viewport:phone ? {width:390,height:844} : {width:1200,height:800}, deviceScaleFactor:1, isMobile:phone, hasTouch:phone, offline});
    const page = await ctx.newPage(), errors = [], http = new Set(), records = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) http.add(new URL(r.url()).pathname); });
    await page.addInitScript(({css,blind}) => {
      window.auditBlind=blind;
      for (const name of ['fillText','strokeText']) {
        const original = CanvasRenderingContext2D.prototype[name];
        CanvasRenderingContext2D.prototype[name] = function(...args) {
          if (!window.auditBlind || (this.canvas.id !== 'scenery' && args[0]!=='东京' && args[0]!=='鹿儿岛')) return original.apply(this,args);
        };
      }
      document.addEventListener('DOMContentLoaded', () => {
        if(blind){const style = document.createElement('style');style.id='audit-blind';style.textContent = css;document.head.append(style);}
      });
      const log = window.audit = {elapsed:-1, stops:[], regions:[], modes:[], crossings:[], maxTiles:0, ordinary:0, pending:0, residents:0, budget:0, empty:0, gaps:[], longFrames:[], enabled:{}};
      let first, last;
      function sample(ts) {
        const el = document.getElementById('theatre');
        if (el?.dataset.renderer) {
          first ??= ts;
          const t = (ts - first) / 1000, d = el.dataset;
          log.elapsed = t;
          const record = (arr,v) => {if (arr.at(-1)?.[1] !== v) arr.push([+t.toFixed(3),v]);};
          record(log.stops,d.feature); record(log.regions,d.region); record(log.modes,d.transport);
          if(d.transport!=='car')record(log.crossings,document.querySelector('#route-label').textContent);
          log.maxTiles = Math.max(log.maxTiles,+d.tiles);
          if (d.feature !== 'enoshima') log.ordinary = Math.max(log.ordinary,+d.tiles);
          log.pending = Math.max(log.pending,+d.pending); log.residents = Math.max(log.residents,+d.regions);
          if (+d.tiles > (d.feature === 'enoshima' ? 13 : 12) || +d.pending > 2 || +d.regions > 2) log.budget++;
          if (!document.querySelector('#tv-caption').textContent || !document.querySelector('#tv-title').textContent) log.empty++;
          for (const b of document.querySelectorAll('.landmark:enabled')) {
            const a = log.enabled[b.dataset.stop] ||= [t,t]; a[1] = t;
          }
          if (last !== undefined) {
            const gap=Math.round(ts-last);log.gaps.push(gap);
            if(gap>=100)log.longFrames.push([+t.toFixed(3),gap,d.feature]);
          }
          last = ts;
          if (document.querySelector('#play').ariaLabel === '重播行程') {log.end = t; return;}
        }
        requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }, {css,blind});
    await page.goto(url,{waitUntil:'domcontentloaded'});
    const points = [];
    for (const [i,s] of stops.entries()) {
      const next = stops[i+1]?.arrival ?? 480;
      const prev = stops[i-1]?.arrival ?? 0;
      for (const [j,t] of [s.arrival-Math.min(.85,(s.arrival-prev)*.38),s.arrival,s.arrival+Math.min(.85,(next-s.arrival)*.38)].entries()) points.push({i,j,t,id:s.id});
    }
    const frames = new Map();
    for (const {i,j,t,id} of points) {
      await page.waitForFunction(t => window.audit.elapsed >= t,t,{polling:25,timeout:35000});
      const info = await page.evaluate(id => {
        const rect = e => {if(!e) return null; const {x,y,width,height}=e.getBoundingClientRect();return {x,y,width,height};};
        const mark = document.querySelector('[data-stop="'+id+'"]');
        return {at:window.audit.elapsed, stage:rect(document.querySelector('#theatre')), mark:rect(mark), enabled:!!mark&&!mark.disabled, ...document.querySelector('#theatre').dataset};
      },id);
      const shot = await page.screenshot({type:'jpeg',quality:85});
      const file = num(i), meta = await sharp(shot).metadata();
      if (j === 1) await sharp(shot).webp({quality:87}).toFile(path.join(out,file+'.webp'));
      const w = phone ? 208 : 280, h = phone ? 136 : 164;
      const anchor = info.mark?.width ? info.mark : {x:info.stage.x+info.stage.width/2,y:info.stage.y+info.stage.height*.44,width:0,height:0};
      const left = Math.max(0,Math.min(meta.width-w,Math.round(anchor.x+anchor.width/2-w/2)));
      const top = Math.max(0,Math.min(meta.height-h,Math.round(anchor.y+anchor.height/2-h/2)));
      const crop = await sharp(shot).extract({left,top,width:w,height:h}).png().toBuffer();
      const list = frames.get(i) || []; list.push(crop); frames.set(i,list);
      records.push({n:i+1,j,scheduled:t,at:info.at,feature:info.feature,region:info.region,mode:info.transport,enabled:info.enabled,rect:info.mark});
      if (j === 2) {
        await sharp({create:{width:w*3,height:h,channels:3,background:'#e9dfcb'}}).composite(list.map((input,k)=>({input,left:k*w,top:0}))).webp({quality:89}).toFile(path.join(out,file+'-phases.webp'));
        frames.delete(i);
        if ((i+1)%3 === 0) console.log(round,device,'已采集',i+1,'/ 48');
      }
    }
    await page.waitForFunction(()=>Number.isFinite(window.audit.end),null,{polling:100,timeout:16000});
    const log = await page.evaluate(()=>window.audit);
    assert.ok(log.end>=479&&log.end<=482,'终点应在约 480 秒到达');
    log.gaps.sort((a,b)=>a-b); log.frameCount=log.gaps.length;
    log.p95=log.gaps[Math.floor(log.gaps.length*.95)]; log.maxGap=log.gaps.at(-1); delete log.gaps;
    const report = {device, edition, blind, errors, httpCount:http.size, log, records};
    fs.writeFileSync(path.join(out,'run.json'),JSON.stringify(report,null,2)+'\n');
    assert.deepEqual(log.stops.map(a=>a[1]),stops.map(s=>s.id));
    assert.deepEqual(log.regions.map(a=>a[1]),chapters.map(a=>a[1]));
    assert.deepEqual(stops.filter(s=>!log.enabled[s.id]).map(s=>s.id),[]);
    assert.ok(log.stops.every(([at],i)=>at<stops[i].arrival));
    assert.equal(log.crossings.length,7);
    await page.evaluate(()=>{window.auditBlind=false;document.querySelector('#audit-blind')?.remove();});
    assert.equal(await page.locator('#route-label').innerText(),'抵达鹿儿岛中央站');
    assert.equal(await page.locator('#tv-title').innerText(),'天文馆商店街');
    await page.locator('#play').click();
    await page.waitForFunction(()=>document.querySelector('#theatre').dataset.feature==='asakusa'&&document.querySelector('[data-stop="asakusa"]')?.dataset.upright==='true');
    await page.selectOption('#region-select','kagoshima');
    await page.waitForFunction(()=>{const d=document.querySelector('#theatre').dataset;return d.feature==='izumi'&&+d.tiles>0&&!+d.pending;});
    await page.selectOption('#region-select','kanagawa');
    await page.locator('#position').evaluate(el=>{el.value=114;el.dispatchEvent(new Event('input',{bubbles:true}));});
    await page.waitForFunction(()=>{const d=document.querySelector('#theatre').dataset;return d.feature==='enoshima'&&d.transport==='ship'&&+d.tiles>0&&!+d.pending;});
    await page.locator('#guide').click();assert.equal(await page.locator('#detail-title').innerText(),'江之岛·稚儿之渊');
    await page.locator('#close-detail').click();
    report.replay=['asakusa','izumi','enoshima']; report.httpCount=http.size;
    fs.writeFileSync(path.join(out,'run.json'),JSON.stringify(report,null,2)+'\n');
    console.log(round,device,log.stops.length,'站',log.end,'s',log.frameCount,'帧',log.p95,'ms p95',log.budget,'次超限',errors.length,'错误');
    if (log.stops.length!==48 || log.budget || log.empty || errors.length || (offline && http.size)) process.exitCode=1;
  } finally { clearTimeout(timeout); await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
