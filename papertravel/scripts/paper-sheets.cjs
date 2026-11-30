// 制图时一次性印好四种纹样及其阴影，地图入场时只需解码所见种类的一个小图集。
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {chromium}=require('playwright'),{chrome}=require('./check.cjs'),root=path.resolve(__dirname,'..');
const data=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
(async()=>{
  const motion=data(fs.readFileSync(path.join(root,'vendor/paper-motion.js'),'utf8'));
  const src=data(fs.readFileSync(path.join(root,'paper-world.js'),'utf8').replace('./vendor/paper-motion.js',motion)+'\nexport {sprite,paperLayer};');
  const browser=await chromium.launch({executablePath:chrome,headless:true});const dest=path.join(root,'assets/paper');fs.mkdirSync(dest,{recursive:true});
  try{
    const page=await browser.newPage();
    for(const kind of ['tree','pine','house','ridge','port','bush']){
      const png=await page.evaluate(async ([module,kind])=>{
        const {sprite,paperLayer}=await import(module),cv=document.createElement('canvas');cv.width=800;cv.height=426;
        const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
        for(let i=0;i<4;i++){const art=sprite(kind,i);for(const [row,ink] of [art,paperLayer(art,'shadow'),paperLayer(art,'distant')].entries())g.drawImage(ink,i*200,row*142,200,142);}
        return cv.toDataURL('image/png').split(',')[1];
      },[src,kind]);
      await sharp(Buffer.from(png,'base64')).webp({quality:91,alphaQuality:100,effort:4}).toFile(path.join(dest,kind+'.webp'));
    }
  }finally{await browser.close();}
  console.log('paper atlases=6 variants=4 face/shadow/distant=3');
})().catch(e=>{console.error(e);process.exitCode=1;});
