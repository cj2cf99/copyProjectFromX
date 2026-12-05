// 同一机位记录清水寺前后的移动、电视与地标，原帧同时用于动图和对照图。
const {chromium}=require('playwright');
const sharp=require('sharp');
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {controlledFrames,advance,chrome}=require('./check.cjs');

async function main(){
  const version=process.argv[2]||'after';
  if(!['before','after'].includes(version))throw Error('机位版本应为 before 或 after');
  const out=path.resolve(process.env.TRIP_EVIDENCE||'docs/reviews/babylon-local');
  fs.mkdirSync(out,{recursive:true});
  const url=process.env.TRIP_URL||'http://127.0.0.1:51417/';
  const browser=await chromium.launch({executablePath:chrome,args:['--no-proxy-server']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await page.addInitScript(controlledFrames,false);await page.goto(url);
    await page.waitForFunction(()=>document.querySelector('#theatre')?.dataset.renderer,null,{polling:40});
    await advance(page,0);
    const times=await page.evaluate(async()=>{
      const {stops,timeAt}=await import('./stops.js');
      return Object.fromEntries(stops.map(s=>[s.id,timeAt(s.at)]));
    });
    const target=times.kiyomizu,lead=3,clip=await page.locator('#theatre').boundingBox();
    await advance(page,(target-lead-1)*1000);await page.waitForTimeout(160);
    await advance(page,1000,30);await page.waitForFunction(()=>{window.advanceTrip(0);return +document.querySelector('#theatre').dataset.pending===0;},null,{polling:40});
    const frames=[],rows=[];
    for(let i=0;i<=24;i++){
      if(i)await advance(page,250,8);
      const time=target-lead+i*.25;
      rows.push(await page.evaluate(async t=>{
        const {positionAt}=await import('./stops.js'),{routePosition}=await import('./scene.js');
        const oldPaper=document.querySelector('.landmark[data-stop="kiyomizu"]');
        const shear=Number(oldPaper?.style.transform.match(/matrix\(([^)]+)/)?.[1].split(',')[2]);
        return {t:+t.toFixed(3),lonLat:routePosition(positionAt(t)),feature:document.querySelector('#theatre').dataset.feature,kiyomizuShear:shear,
          title:document.querySelector('#tv-title').textContent,caption:document.querySelector('#tv-caption').textContent,
          upright:Array.from(document.querySelectorAll('.landmark:enabled'),el=>el.dataset.stop)};
      },time));
      frames.push(await page.screenshot({clip}));
    }
    if(version==='after'){
      const market=rows.find(row=>row.t>=times.nishiki);
      assert.equal(market.feature,'nishiki');
      assert.ok(!market.upright.includes('kiyomizu')&&market.kiyomizuShear<-.55,'经过锦市场时清水寺应已伏回');
    }
    await sharp(frames,{join:{animated:true}}).webp({quality:76,effort:3,delay:250,loop:0}).toFile(path.join(out,version+'-kyoto.webp'));
    const picks=[4,12,20],{width,height}=await sharp(frames[0]).metadata();
    const strip=await sharp({create:{width:width*picks.length,height,channels:3,background:'#f4ecd7'}})
      .composite(picks.map((n,i)=>({input:frames[n],top:0,left:i*width}))).png().toBuffer();
    await sharp(strip).resize({width:810}).webp({quality:85}).toFile(path.join(out,version+'-frames.webp'));
    fs.writeFileSync(path.join(out,version+'-kyoto.json'),JSON.stringify(rows,null,2)+'\n');
    console.log(version,'清水寺经过',target,'锦市场经过',times.nishiki,'三帧',picks.map(i=>[rows[i].t,rows[i].feature,rows[i].upright]));
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
