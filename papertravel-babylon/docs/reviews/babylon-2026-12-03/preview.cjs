// 从项目根目录运行，以同一滑条刻度取原版与实验版画面，另抓取折页连续帧。
const {chromium}=require('playwright'),sharp=require('sharp'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chrome,seek,controlledFrames,advance,portable}=require('../../../scripts/check.cjs');
const output=name=>path.join(__dirname,name);
(async()=>{
  const browser=await chromium.launch({executablePath:chrome});
  try{
    const pictures=[];
    for(const [name,url] of [['canvas',pathToFileURL(path.resolve('../papertravel/神奈川海岸.html')).href],['babylon',portable]]){
      const page=await browser.newPage({viewport:{width:1200,height:800},offline:true});
      await page.goto(url);await page.waitForFunction(()=>theatre.dataset.renderer);
      await page.locator('#play').click();await seek(page,162);
      await page.waitForFunction(()=>theatre.dataset.broadcast==='genbei'&&theatre.dataset.pending==='0');
      await page.waitForTimeout(700);
      const shot=await page.locator('#theatre').screenshot();
      const pic=await sharp(shot).resize(780).webp({quality:92}).toBuffer();
      require('node:fs').writeFileSync(output(name+'-genbei.webp'),pic);pictures.push(pic);
      console.log(name,await page.evaluate(()=>[theatre.dataset.renderer,theatre.dataset.broadcast,position.value]));
      await page.close();
    }
    const {width,height}=await sharp(pictures[0]).metadata();
    await sharp({create:{width,height:2*height+6,channels:3,background:'#c2ab83'}})
      .composite(pictures.map((input,i)=>({input,top:i*(height+6),left:0}))).webp({quality:93}).toFile(output('comparison.webp'));
    const page=await browser.newPage({viewport:{width:1024,height:770},offline:true});
    await page.addInitScript(controlledFrames,false);
    await page.goto(portable+'?at=odawara');
    await page.waitForFunction(()=>theatre.dataset.renderer==='babylon',null,{polling:60});
    await advance(page,0);await page.waitForTimeout(500);await advance(page,0);
    const b=await page.locator('#theatre').boundingBox();
    const clip={x:Math.ceil(b.x),y:Math.ceil(b.y),width:Math.floor(b.width)-1,height:Math.floor(b.height)-1};
    const frames=[];
    for(let i=0;i<=54;i++){
      await advance(page,80,2);
      const shot=await page.screenshot({clip});
      frames.push(await sharp(shot).resize(750).png().toBuffer());
    }
    await sharp(frames,{join:{animated:true}}).webp({quality:84,loop:0,effort:2,delay:frames.map(()=>80)}).toFile(output('odawara.webp'));
    console.log('odawara',frames.length,'frames');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
