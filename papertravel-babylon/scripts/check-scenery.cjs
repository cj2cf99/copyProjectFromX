// 验证地理方位、地图纸景的按需绘制和进出场。可从本机实际页面录制一段连续行程。
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const {chromium}=require('playwright');
const {controlledFrames,advance,seekRoad,portable,chrome}=require('./check.cjs');
const root=path.resolve(__dirname,'..');
const dataModule=text=>'data:text/javascript;base64,'+Buffer.from(text).toString('base64');

async function paintChecks(browser){
  const spring=dataModule(fs.readFileSync(path.join(root,'vendor/paper-motion.js'),'utf8'));
  const source=fs.readFileSync(path.join(root,'paper-world.js'),'utf8').replace('./vendor/paper-motion.js',spring);
  const page=await browser.newPage();
  try{
    const results=await page.evaluate(async url=>{
      const {drawPieces}=await import(url);
      const stage=document.createElement('canvas');stage.width=640;stage.height=360;
      const g=stage.getContext('2d',{willReadFrequently:true});
      const create=document.createElement.bind(document),draw=g.drawImage.bind(g);
      let canvases=0,strokes=[],last='';
      document.createElement=(tag,...rest)=>{if(tag==='canvas')canvases++;return create(tag,...rest);};
      g.drawImage=(image,x,y,w,h)=>{strokes.push(w);last='paper';draw(image,x,y,w,h);};
      const car=()=>{last='car';g.fillStyle='#e60073';g.fillRect(316,157,9,7);};
      const result=[];
      for(const kind of ['tree','pine','ridge','house','port','bush']){
        const item={kind,x:0,y:0,id:3,size:1};
        let time=0;
        function frame(x,n=1,scale=56){
          const v={w:640,h:360,screen:(xx,yy)=>[x+xx*scale,160-yy*scale],scale,sightKm:16,cart:[320,160],vehicle:[(320-x)/scale,0]};
          for(let j=0;j<n;j++){
            time+=1/30;strokes=[];last='';g.clearRect(0,0,640,360);
            drawPieces(g,[item],v,time,[{x:320,y:154,foot:160,radius:16}],car,[],1/30,false);
          }
          return strokes.at(-1)||0;
        }
        const cold=canvases;
        if(frame(818)!==0 || frame(630,1,10)!==0 || item.motion || canvases!==cold)throw Error('远处提前绘制 '+kind);
        const edge=frame(639),allocated=canvases-cold,mid=frame(609,16),full=frame(506,20);
        if(!allocated || !(edge<mid && mid<full && edge/full<.26) || item.motion.spring.p!==0)throw Error('入场未贴地渐大 '+kind);
        let peak=0;
        for(let n=0;n<50;n++){frame(330);peak=Math.max(peak,item.motion.spring.p);}
        if(peak<=1.025 || Math.abs(item.motion.spring.p-1)>.02 || last!=='car' || g.getImageData(320,160,1,1).data[0]!==230)throw Error('立起或车身遮挡 '+kind);
        frame(147,55);if(item.motion.spring.p!==0)throw Error('驶过后没有回落 '+kind);
        const warm=canvases;frame(-118);
        if(strokes.length!==0 || item.motion || canvases!==warm)throw Error('离场仍绘制 '+kind);
        const again=frame(639);
        if(Math.abs(again-edge)>.01 || item.motion.spring.p!==0 || canvases!==warm)throw Error('重新入场尺寸或纹样异常 '+kind);
        result.push(kind+' '+[edge/full,mid/full,1].map(x=>x.toFixed(2)).join('/')+' overshoot='+peak.toFixed(2));
      }
      const mountain={kind:'ridge',id:3,x:0,y:0,size:1},view={w:640,h:360,screen:()=>[320,180],scale:24,sightKm:16,cart:[320,160],vehicle:[0,0]};
      const target={x:320,y:154,foot:160,radius:9};
      const imprint=targets=>{
        g.clearRect(0,0,640,360);drawPieces(g,[mountain],view,0,targets,()=>{},[],0,true);
        return g.getImageData(0,0,640,360).data;
      };
      const solid=imprint([]),local=imprint([target]),behind=imprint([{...target,foot:198}]);
      let open=0,intact=0,backDelta=0;
      for(let y=90;y<168;y++)for(let x=245;x<393;x++){
        const i=(y*640+x)*4+3;if(solid[i]<240)continue;
        const d=Math.hypot(x-target.x,y-target.y);
        if(d<6 && solid[i]-local[i]>120)open++;
        if(d>23 && Math.abs(solid[i]-local[i])<=3)intact++;
        backDelta=Math.max(backDelta,Math.abs(behind[i]-solid[i]));
      }
      if(open<65 || intact<450 || backDelta>3)throw Error('山片局部淡化、实色坡像素、后置最大差 '+[open,intact,backDelta]);
      result.push('局部遮挡淡化 '+open+' px / 仍实色 '+intact+' px; 后置山片保持原样');
      return result;
    },dataModule(source));
    console.log('coldDraws=0 coldTextureAllocations=0 carVisible=OK');for(const s of results)console.log(s);
  } finally {await page.close();}
}

async function chapter(browser,entry,viewport,at){
  const ctx=await browser.newContext({viewport,deviceScaleFactor:1,offline:entry.startsWith('file:')});
  await ctx.addInitScript(controlledFrames,'paper');
  await ctx.addInitScript(()=>{
    const ellipse=CanvasRenderingContext2D.prototype.ellipse;
    CanvasRenderingContext2D.prototype.ellipse=function(x,y,rx,ry,...rest){
      if(this.canvas.id==='scenery' && ((x===40 && rx===2.7 && ry===3.4) || (x===36 && rx===2.3 && ry===2.3))){
        const m=this.getTransform();
        window.paintedHeading={kind:x===40?'car':'ship',angle:Math.atan2(m.b*this.canvas.clientHeight/this.canvas.height,m.a*this.canvas.clientWidth/this.canvas.width)};
      }
      return ellipse.call(this,x,y,rx,ry,...rest);
    };
  });
  const url=new URL(entry);url.searchParams.set('at',at);
  const page=await ctx.newPage();await page.goto(url.href,{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer==='canvas2d',undefined,{polling:40});
  await advance(page,0);return {ctx,page};
}
async function checkCoast(browser,entry,viewport){
  const {ctx,page}=await chapter(browser,entry,viewport,'shonan');
  try{
    const {landscapeView,atlasView,routePosition,routeHeading,fullRoute}=await import('../scene.js');
    const [w,h]=await page.locator('#theatre').evaluate(t=>[t.clientWidth,t.clientHeight]);
    const {duration,positionAt}=await import('../stops.js');
    const inset=atlasView(w);
    for(const [,lon,lat] of fullRoute){
      const [x,y]=inset.point(lon,lat);assert.ok(x>3 && x<inset.width-3 && y>3 && y<inset.height-3);
    }
    for(const p of [-.625,-.365,.265,.476,.65,.674,.718,1,1.625]){
      const v=landscapeView(w,h,p),[lon,lat]=routePosition(p);
      for(const map of [v,inset]){
        const [x,y]=map.point(lon,lat),east=map.point(lon+.01,lat),north=map.point(lon,lat+.01);
        assert.ok(east[0]>x && Math.abs(east[1]-y)<1e-7 && north[1]<y && Math.abs(north[0]-x)<1e-7);
        const tokyo=map.point(139.79665,35.71104),numazu=map.point(138.8585,35.0839);
        assert.ok(tokyo[0]>numazu[0] && tokyo[1]<numazu[1]);
        const katase=map.point(139.481,35.307),island=map.point(139.473,35.300);
        assert.ok(island[0]<katase[0] && island[1]>katase[1]);
        const bay=map.point(139.68,35.45),pier=map.point(139.635,35.454);
        assert.ok(bay[0]>pier[0]);
        const eastKm=map.point(lon+1/90.7,lat),northKm=map.point(lon,lat+1/111.1);
        assert.ok(Math.abs((eastKm[0]-x)-(y-northKm[1]))<1e-7,'东西、南北一公里应等长');
        const back=map.screen(...map.gridAt(x,y));
        assert.ok(Math.hypot(back[0]-x,back[1]-y)<1e-7);
      }
    }
    for(let i=1;i<fullRoute.length;i++){
      const [t0,lon0,lat0]=fullRoute[i-1],[t1,lon1,lat1]=fullRoute[i],t=(t0+t1)/2,v=landscapeView(w,h,t);
      const from=v.point(lon0,lat0),to=v.point(lon1,lat1),course=routeHeading(t);
      const onScreen=Math.atan2(to[1]-from[1],to[0]-from[0]);assert.ok(Math.cos(onScreen-course)>.999999);
    }
    await page.locator('#play').dispatchEvent('click');
    const bearings=[];
    for(const at of [-.46,.215,.635,.709,1.18]){
      await seekRoad(page,at);
      const p=positionAt(duration*Number(await page.locator('#position').inputValue())/1000);
      const ink=await page.evaluate(()=>window.paintedHeading),theta=routeHeading(p);
      assert.equal(ink.kind,(at>.6 && at<.735)?'ship':'car');
      assert.ok(Math.cos(ink.angle-theta)>.999999,'车头或船艏没有沿真实航向转动');
      if(ink.kind==='ship')bearings.push(ink.angle);
    }
    assert.ok(Math.cos(bearings[0]-bearings[1])<-.99,'出岛和回岸的船头应相反');
    await seekRoad(page,.650);await page.waitForTimeout(180);await advance(page,0);
    const v=landscapeView(w,h,.65);
    const alpha=await page.locator('#scenery').evaluate((cv,points)=>{
      const g=cv.getContext('2d'),rx=cv.width/cv.clientWidth,ry=cv.height/cv.clientHeight;
      return points.map(([x,y])=>{
        const data=g.getImageData(Math.round(x*rx)-3,Math.round(y*ry)-3,7,7).data;
        return Array.from(data).filter((_,i)=>i%4===3).sort((a,b)=>a-b)[24];
      });
    },[v.point(139.482,35.281),v.point(139.480,35.33)]);
    assert.ok(alpha[0]<70 && alpha[1]>210,'江之岛前海与后岸的地图透明度 '+alpha);
    const insetWater=await page.locator('#scenery').evaluate((cv,samples)=>{
      const g=cv.getContext('2d'),rx=cv.width/cv.clientWidth,ry=cv.height/cv.clientHeight;
      return samples.map(([x,y])=>Array.from(g.getImageData(Math.round(x*rx),Math.round(y*ry),1,1).data));
    },[[137.10,34.15],[136.95,35.75],[138.55,35.65]].map(ll=>{const [x,y]=inset.point(...ll);return [w-inset.width-13+x,12+y];}));
    assert.ok(insetWater[0][2]>insetWater[0][0]+14 && insetWater.slice(1).every(rgb=>rgb[2]<rgb[0]),'小图相模湾和神奈川、邻县陆地 '+insetWater);
    console.log(viewport.width+'px northUp=main/inset headingLegs='+(fullRoute.length-1)+' rasterSea/LandAlpha='+alpha.join('/')+' insetOcean/Honshu/Yamanashi=OK paintedCar/boatReturn=OK');
  } finally {await ctx.close();}
}
async function film(browser,entry,output){
  const {ctx,page}=await chapter(browser,entry,{width:960,height:720},'kamakura');
  try{
    const b=await page.locator('#theatre').boundingBox();
    const clip={x:Math.ceil(b.x),y:Math.ceil(b.y),width:Math.floor(b.width)-1,height:Math.floor(b.height)-1};
    const frames=[];
    for(let i=0;i<281;i++){
      if(i)await advance(page,62.5);
      frames.push(await sharp(await page.screenshot({clip})).resize({width:768}).png().toBuffer());
    }
    fs.mkdirSync(path.dirname(output),{recursive:true});
    const delay=frames.map((_,i)=>62+i%2);
    await sharp(frames,{join:{animated:true}}).webp({quality:74,effort:4,loop:0,delay}).toFile(output);
    const m=await sharp(output,{animated:true}).metadata();
    assert.equal(m.pages,frames.length);assert.deepEqual(m.delay,delay);
    console.log('film='+m.pages+' frames '+m.width+'x'+m.pageHeight+' '+delay.reduce((a,b)=>a+b,0)+'ms bytes='+fs.statSync(output).size);
  } finally{await ctx.close();}
}
async function main(){
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-proxy-server']});
  try{
    const entry=process.env.TRIP_URL||portable;
    await paintChecks(browser);
    await checkCoast(browser,entry,{width:1365,height:850});await checkCoast(browser,entry,{width:390,height:844});
    if(process.env.TRIP_SCENERY_FILM)await film(browser,entry,process.env.TRIP_SCENERY_FILM);
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
