// 从东京首页随路线进入相模湾，取实际舞台在八秒钟内的连续帧。
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const {chromium}=require('playwright');
const {chrome,controlledFrames,advance}=require('./check.cjs');
(async()=>{
  const browser=await chromium.launch({executablePath:chrome});
  const folder=path.resolve(__dirname,'../docs/reviews/approach/regional/kanagawa');
  fs.mkdirSync(folder,{recursive:true});
  try{
    const ctx=await browser.newContext({viewport:{width:1000,height:750},deviceScaleFactor:1});
    await ctx.addInitScript(controlledFrames,false);
    const page=await ctx.newPage();
    await page.goto(process.env.TRIP_URL||'http://127.0.0.1:51416/');
    await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer,null,{polling:40});
    await advance(page,0);await page.waitForTimeout(120);await advance(page,0);
    for(let s=0;s<51;s++){await advance(page,1000,20);await page.waitForTimeout(12);}
    const rect=await page.locator('#theatre').boundingBox(),clip={x:Math.ceil(rect.x),y:Math.ceil(rect.y),width:Math.floor(rect.width)-1,height:Math.floor(rect.height)-1};
    const film=[],shots=[];
    for(let i=0;i<=128;i++){
      if(i)await advance(page,62.5);
      const shot=await page.screenshot({type:'jpeg',quality:84,clip});
      film.push(await sharp(shot).resize(720).png().toBuffer());
      if([0,32,64,88,128].includes(i))shots.push(shot);
      if(i===64){assert.equal(await page.locator('#tv-title').innerText(),'江之岛·稚儿之渊');assert.equal(await page.locator('#theatre').getAttribute('data-transport'),'ship');}
    }
    await sharp(film,{join:{animated:true}}).webp({quality:78,effort:2,delay:film.map((_,i)=>62+i%2),loop:0}).toFile(path.join(folder,'sagami-51-59.webp'));
    const thumbs=await Promise.all(shots.map(s=>sharp(s).resize(420).png().toBuffer()));
    const {height}=await sharp(thumbs[0]).metadata();
    const ref=await sharp(path.resolve(__dirname,'../assets/hokusai-JP1847.jpg')).resize(420,height,{fit:'contain',background:'#e4dcc7'}).png().toBuffer();
    await sharp({create:{width:840,height:height*3,channels:3,background:'#e4dcc7'}}).composite([...thumbs,ref].map((input,i)=>({input,top:Math.floor(i/2)*height,left:i%2*420}))).webp({quality:90}).toFile(path.join(folder,'sagami-print.webp'));
    console.log('正常东京入口，51、53、55、56.5、59 秒；实录 '+film.length+' 帧 / 16 fps；55 秒船与江之岛电视同时可见。');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
