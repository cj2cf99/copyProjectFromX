// 慢网与来回拖动时量取真实请求、底图覆盖、已释放位图和浏览器帧间隔。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {chrome,controlledFrames,advance,seekRoad}=require('./check.cjs');
const url=process.env.TRIP_URL||'http://127.0.0.1:51378/';
async function seams(){
  const dir=path.resolve(__dirname,'../assets/corridor'),cells=new Map();
  const mask=fs.readFileSync(path.join(dir,'water.rle'));
  const {data:overview,info}=await sharp(path.join(dir,'overview.webp')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(mask.readUInt16LE(0),info.width);assert.equal(mask.readUInt16LE(2),info.height);
  let cursor=0;
  for(let offset=4;offset<mask.length;offset+=3){
    const end=cursor+mask.readUInt16LE(offset),alpha=mask[offset+2];
    while(cursor<end){assert.equal(alpha,overview[cursor*4+3]);cursor++;}
  }
  assert.equal(cursor,info.width*info.height);console.log('waterMaskBytes='+mask.length+' exactCoastPixels='+cursor);
  for(const f of fs.readdirSync(dir).filter(f=>/^-?\d/.test(f)))cells.set(f.slice(0,-5),await sharp(path.join(dir,f)).ensureAlpha().raw().toBuffer());
  const {project}=await import('../scene.js');
  for(const [lon,lat,alpha] of [[138.80,35.397,255],[139.44,35.51,255],[139.68,35.45,0],[139.45,35.18,0]]){
    const [x,y]=project(lon,lat),tx=Math.floor(x/32),ty=Math.floor(y/32);
    const tile=cells.get(tx+'_'+ty),col=1+Math.floor((x-tx*32)*12),row=1+Math.floor((y-ty*32)*12);
    assert.equal(tile[(row*386+col)*4+3],alpha,'细图陆海 '+[lon,lat]);
  }
  let pairs=0,worst=0;
  for(const [key,a] of cells){
    const [x,y]=key.split('_').map(Number);
    for(const [dx,dy] of [[1,0],[0,1]]){
      const b=cells.get((x+dx)+'_'+(y+dy));if(!b)continue;pairs++;
      let sum=0;
      for(let i=1;i<=384;i++){
        const ai=(dx?i*386+385:385*386+i)*4,bi=(dx?i*386+1:386+i)*4;
        for(let k=0;k<3;k++)sum+=Math.abs(a[ai+k]*a[ai+3]/255-b[bi+k]*b[bi+3]/255);
        sum+=Math.abs(a[ai+3]-b[bi+3]);
      }
      worst=Math.max(worst,sum/(384*4));
    }
  }
  const {tileIds}=await import('../map-index.js');assert.deepEqual(new Set(cells.keys()),tileIds);assert.ok(pairs>cells.size);assert.ok(worst<5,'相邻地图边缘差异 '+worst);
  console.log('adjacentTileEdges='+pairs+' worstPremultipliedMean='+worst.toFixed(2)+'/255');
}
async function main(){
  await seams();
  const {visitAt}=await import('../corridor-route.js');
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-proxy-server']});
  try{
    const ctx=await browser.newContext({viewport:{width:1200,height:800}});
    await ctx.addInitScript(controlledFrames,false);
    await ctx.addInitScript(()=>{
      const create=window.createImageBitmap.bind(window),close=ImageBitmap.prototype.close;
      const live=new Set();window.bitmapCounts={released:0,peak:0};
      window.createImageBitmap=async(...args)=>{const im=await create(...args);if(im.width===386){live.add(im);window.bitmapCounts.peak=Math.max(live.size,window.bitmapCounts.peak);}return im;};
      ImageBitmap.prototype.close=function(){if(live.delete(this))window.bitmapCounts.released++;return close.call(this);};
    });
    const page=await ctx.newPage(),requested=new Set(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>requested.add(new URL(r.url()).pathname));
    let release;const gate=new Promise(r=>{release=r;});
    await page.route(/\/assets\/corridor\/-?\d+_-?\d+\.webp/,async route=>{await gate;await route.continue().catch(()=>{});});
    await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer,null,{polling:40});await advance(page,0);
    for(const p of [-.57,.56,visitAt.hikone,visitAt.kurashiki,visitAt.kumamotojo,visitAt.tenmonkan]){
      await seekRoad(page,p);await advance(page,0);
      const visible=await page.locator('#scenery').evaluate(cv=>{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let seen=0,n=0;for(let i=3;i<d.length;i+=160){seen+=d[i]>230;n++;}return seen/n;});
      assert.ok(visible>.17,'网络等待期间底图空白 '+p+' '+visible);
      assert.ok(await page.locator('#tv-title').innerText());
    }
    release();const snaps=[];
    for(const p of [visitAt.himeji,visitAt.itsukushima,visitAt.sakurajima,.65,-.57,visitAt.tenmonkan]){
      await seekRoad(page,p);await advance(page,600,20);await page.waitForTimeout(260);await advance(page,0);
      if(snaps.length<3){
        const b=await page.locator('#theatre').boundingBox(),clip={x:Math.ceil(b.x),y:Math.ceil(b.y),width:Math.floor(b.width)-1,height:Math.floor(b.height)-1};
        snaps.push(await sharp(await page.screenshot({clip})).resize(840).png().toBuffer());
      }
    }
    const counts=await page.evaluate(()=>window.bitmapCounts);assert.ok(counts.released>=10 && counts.peak<=14);
    assert.equal(await page.locator('#tv-title').innerText(),'天文馆商店街');assert.deepEqual(errors,[]);
    if(process.env.TRIP_CONTACT){const output=process.env.TRIP_CONTACT,meta=await sharp(snaps[0]).metadata();
      fs.mkdirSync(path.dirname(output),{recursive:true});
      await sharp({create:{width:meta.width,height:meta.height*3,channels:3,background:'#e5ddc6'}}).composite(snaps.map((input,i)=>({input,left:0,top:meta.height*i}))).webp({quality:86}).toFile(output);}
    console.log('delayedTiles=coarseVisible(6/6) reverseLast=Kagoshima createdPeak='+counts.peak+' closedTileBitmaps='+counts.released+' distinctTiles='+[...requested].filter(s=>/corridor\/-?\d/.test(s)).length+'/'+(await import('../map-index.js')).tileIds.size);
    await ctx.close();
    const real=await browser.newPage({viewport:{width:1200,height:800}});await real.goto(url,{waitUntil:'load'});
    const timings=await real.evaluate(async()=>{const times=[];let prev=0;return new Promise(resolve=>{
      function tick(t){if(prev)times.push(t-prev);prev=t;
        if(times.length===30||times.length===80){const el=document.querySelector('#position');el.value=times.length===30?310:723;el.dispatchEvent(new Event('input'));}
        if(times.length<150){requestAnimationFrame(tick);return;}const slow=times.map((ms,frame)=>({frame,ms:Math.round(ms)})).filter(d=>d.ms>40);times.sort((a,b)=>a-b);resolve({median:times[74],p95:times[142],max:times.at(-1),slow});}
      requestAnimationFrame(tick);});});
    console.log('nativeRAF median/p95/maxMs='+[timings.median,timings.p95,timings.max].map(n=>n.toFixed(1)).join('/')+' samples=150 slowFrames='+JSON.stringify(timings.slow));await real.close();
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
