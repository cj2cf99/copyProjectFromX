// 在真实舞台上检查三道折痕。暂时略去一张剪影并比较画布像素，确认平躺时也能看见。
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');
const {chromium}=require('playwright');
const {controlledFrames,advance,seek,seekRoad,dismiss,portable,chrome}=require('./check.cjs');
const root=path.resolve(__dirname,'..');

async function countScenery(){
  const {project,routePosition,landscapeView}=await import('../scene.js'),{stops,duration,regions,positionAt}=await import('../stops.js');
  const {sceneryPose}=await import('../paper-world.js');
  const groups=Object.keys(regions).map(id=>JSON.parse(fs.readFileSync(path.join(root,'assets/regions',id+'.json'),'utf8')).pieces);
  const items=groups.flat(),marks=stops.map(s=>project(...(s.ll||routePosition(s.at))));
  const fromStop=Math.min(...items.flatMap(p=>marks.map(([x,y])=>Math.hypot(p.x-x,p.y-y))));
  const {mapRect}=await import('../map-index.js');
  const {data,info}=await sharp(path.join(root,'assets/corridor/overview.webp')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(const item of items){
    const i=(Math.floor((item.y-mapRect[1])*info.height/mapRect[3])*info.width+Math.floor((item.x-mapRect[0])*info.width/mapRect[2]))*4;
    assert.ok(data[i+3]>185,'布景须在陆地 '+item.kind+'/'+item.id+'/'+item.x);
  }
  assert.ok(items.length<=30 && fromStop>=3);
  console.log('props='+groups.map(g=>g.length).join('/')+' total='+items.length+' stopClearance='+fromStop.toFixed(2)+'km allOnLand=OK');
  for(const [w,h] of [[1276,660],[362,659],[1498,780],[736,450]]){
    const cycle=new Map(),complete=new Set();let max=0;
    for(let frame=0;frame<=duration*30;frame++){
      const v=landscapeView(w,h,positionAt(frame/30));let visible=0;
      for(const item of items){
        const prev=cycle.get(item)??0,p=sceneryPose(item,v,1/30,false);
        if(!p){
          assert.equal(item.motion,null);
          if(prev===3)complete.add(item.kind);
          cycle.delete(item);continue;
        }
        visible++;
        if(!prev){assert.ok(p.grow<.25 && p.fold===0);cycle.set(item,1);}
        if(prev===1 && p.fold>1.02)cycle.set(item,2);
        if(prev===2 && p.fold===0)cycle.set(item,3);
      }
      max=Math.max(max,visible);
    }
    assert.deepEqual([...complete].sort(),['bush','house','pine','port','ridge','tree']);
    assert.ok(max<=2,'同屏布景过密 '+max);
    console.log(w+'px realRoute entry/stand/refold/unload='+[...complete].sort().join('/')+' maxScenery='+max);
  }
}
function observeInk(){
  const original=CanvasRenderingContext2D.prototype.drawImage;
  window.inks={};
  CanvasRenderingContext2D.prototype.drawImage=function(source,...rest){
    const id=this.canvas.id==='scenery' && source.dataset?.print;
    if(this.canvas.id==='scenery' && (id || (source.width===800 && source.height===426)))window.frontPaper=id||null;
    if(id){
      const m=this.getTransform(),v=this.canvas;
      window.inks[id]={shear:m.c/(v.width/v.clientWidth),x:m.e/(v.width/v.clientWidth),y:m.f/(v.height/v.clientHeight),width:rest.at(-2)};
      if(id===window.omitInk)return;
    }
    return original.call(this,source,...rest);
  };
  window.inkPixels=id=>{
    const paper=window.inks[id],cv=document.querySelector('#scenery'),g=cv.getContext('2d');
    const rx=cv.width/cv.clientWidth,ry=cv.height/cv.clientHeight;
    const left=Math.max(0,Math.floor((paper.x-115)*rx)),top=Math.max(0,Math.floor((paper.y-111)*ry));
    const w=Math.min(cv.width-left,Math.ceil(245*rx)),h=Math.min(cv.height-top,Math.ceil(138*ry));
    const read=()=>g.getImageData(left,top,w,h).data;
    const first=read();window.omitInk=id;window.advanceTrip(0);
    const second=read();window.omitInk=null;window.advanceTrip(0);
    let n=0;
    for(let i=0;i<second.length;i+=4){
      if(Math.max(...[0,1,2,3].map(c=>Math.abs(first[i+c]-second[i+c])))>24)n++;
    }
    return Math.round(n/(rx*ry));
  };
}
async function open(browser,entry,viewport,phone=false,at){
  const ctx=await browser.newContext({viewport,deviceScaleFactor:phone?2:1,isMobile:phone,hasTouch:phone,offline:entry.startsWith('file:')});
  await ctx.addInitScript(controlledFrames,'paper');await ctx.addInitScript(observeInk);
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url=new URL(entry);
  if(at)url.searchParams.set('at',at);else url.searchParams.delete('at');
  await page.goto(url.href,{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#theatre').dataset.renderer==='canvas2d',undefined,{polling:40});
  await advance(page,0);return {ctx,page,errors};
}
async function follow(page,landmark,id,ms){
  return page.evaluate(([id,index,ms])=>{
    const btn=document.querySelector('.landmark[data-stop="'+id+'"]'),n=Math.ceil(ms/33);
    let peak=-1,hingeError=0,enabled=!btn.disabled,entries=0;
    for(let i=0;i<n;i++){
      window.advanceTrip(ms/n);const p=window.inks[id];
      peak=Math.max(peak,p.shear);
      if(!btn.disabled && !enabled)entries++;enabled=!btn.disabled;
      hingeError=Math.max(hingeError,Math.abs(p.x-parseFloat(btn.style.left)),Math.abs(p.y-parseFloat(btn.style.top)));
    }
    return {peak,hingeError,entries,disabled:btn.disabled,shear:window.inks[id].shear};
  },[id,landmark,ms]);
}
async function checkViewport(browser,entry,phone){
  const {ctx,page,errors}=await open(browser,entry,phone?{width:390,height:844}:{width:1365,height:850},phone);
  try {
    const {timeAt,positionAt,duration,entryTime}=await import('../stops.js');
    const stops=[['yokohama',.210,.265,.319],['kamakura',.429,.476,.540],['enoshima',.606,.674,.735]].map(([id,a,b,c])=>[id,timeAt(a),timeAt(b),timeAt(c)+.4]);
    for(const [i,[id,begin,mid,end]] of stops.entries()){
      await page.locator('#restart').dispatchEvent('click');await advance(page,0);
      await advance(page,begin*1000-650);await advance(page,650,16);
      const btn=page.locator('.landmark[data-stop="'+id+'"]');
      assert.ok(await btn.isDisabled());
      assert.ok(Math.abs(await page.evaluate(id=>window.inks[id].shear,id)+.60)<.002);
      const before=await page.evaluate(id=>window.inkPixels(id),id);
      const up=await follow(page,i,id,(mid-begin)*1000);
      assert.ok(!up.disabled && up.peak>.025 && Math.abs(up.shear)<.01 && up.hingeError<.02);
      assert.equal(up.entries,1,'立稳后只开放一次触点 '+id);
      assert.equal(await page.evaluate(()=>window.frontPaper),id,'立起的地标应完整露在布景前方');
      const rect=await btn.boundingBox();await page.mouse.click(rect.x+rect.width/2,rect.y+rect.height*.52);
      assert.ok(await page.locator('#detail').isVisible());
      const pause=await page.evaluate(id=>JSON.stringify(window.inks[id]),id);await advance(page,3000);
      assert.equal(await page.evaluate(id=>JSON.stringify(window.inks[id]),id),pause);
      await dismiss(page,()=>page.keyboard.press('Escape'));await advance(page,0);
      const down=await follow(page,i,id,(end-mid)*1000);
      assert.ok(down.disabled && Math.abs(down.shear+.60)<.002 && down.hingeError<.02);
      const after=await page.evaluate(id=>window.inkPixels(id),id);
      assert.ok(before>70 && after>70,'贴地可见面积 '+id+' '+[before,after]);
      const flat=await btn.boundingBox();await page.mouse.click(flat.x+flat.width/2,flat.y+flat.height/2);
      assert.equal(await page.locator('#detail').isVisible(),false);
      console.log((phone?'phone':'desktop')+' '+id+' flatInk='+before+'/'+after+'px rebound='+up.peak.toFixed(3)+' hingeError='+up.hingeError.toFixed(3)+'px click/pause/refold=OK');
    }
    // 进入屏幕的那部分纸先画出来，边缘由真实行车方向决定。
    const {landscapeView,routePosition}=await import('../scene.js');
    const [w,h]=await page.locator('#theatre').evaluate(t=>[t.clientWidth,t.clientHeight]);
    const ll=routePosition(.674);let edge=0,lastEdge=-Infinity;
    for(let k=0;k<Math.ceil(1000*timeAt(.674)/duration);k++){
      const [x,y]=landscapeView(w,h,positionAt(k/1000*duration)).point(...ll);
      const fx=x+4.2,fy=y-(w<600?17:23),fromEdge=Math.min(fx,w-fx,fy,h-fy);
      if(lastEdge<0 && fromEdge>=0){edge=k;break;}
      lastEdge=fromEdge;
    }
    assert.ok(edge);await seek(page,edge);await advance(page,0);
    const clipped=await page.evaluate(()=>window.inkPixels('enoshima'));
    const small=await page.evaluate(()=>window.inks.enoshima.width);
    assert.ok(clipped>0 && small>0 && small<30 && await page.locator('.landmark[data-stop="enoshima"]').isVisible() && await page.locator('.landmark[data-stop="enoshima"]').isDisabled());
    await page.locator('#play').dispatchEvent('click');
    await seekRoad(page,.476);const shrine=page.locator('.landmark').nth(1);assert.ok(await shrine.isEnabled());
    await shrine.focus();await page.keyboard.press('Enter');
    assert.equal(await page.locator('#detail-title').innerText(),'鹤冈八幡宫');
    await dismiss(page,()=>page.keyboard.press('Escape'));
    assert.equal(await page.locator('#play').getAttribute('aria-label'),'继续行程');
    await seekRoad(page,.430);assert.ok(await page.locator('.landmark').nth(1).isDisabled());
    console.log((phone?'phone':'desktop')+' enteringEdge='+clipped+'px pausedSeek/keyboard=OK');
    assert.deepEqual(errors,[]);
  } finally {await ctx.close();}
}
async function film(browser,entry,output){
  const {ctx,page}=await open(browser,entry,{width:960,height:720},false,'kamakura');
  try{
    const {entryTime,duration}=await import('../stops.js');assert.equal(await page.locator('#position').inputValue(),String(Math.round(entryTime('kamakura')/duration*1000)));
    const b=await page.locator('#theatre').boundingBox();
    const clip={x:Math.ceil(b.x),y:Math.ceil(b.y),width:Math.floor(b.width)-1,height:Math.floor(b.height)-1};
    const frames=[];
    for(let i=0;i<171;i++){
      if(i)await advance(page,50);
      frames.push(await sharp(await page.screenshot({clip})).resize({width:768}).png().toBuffer());
    }
    fs.mkdirSync(path.dirname(output),{recursive:true});
    await sharp(frames,{join:{animated:true}}).webp({quality:76,effort:4,loop:0,delay:frames.map(()=>50)}).toFile(output);
    const info=await sharp(output,{animated:true}).metadata();
    assert.equal(info.pages,171);assert.ok(info.delay.every(t=>t===50));
    console.log('film='+info.pages+' frames, 50ms/frame, '+info.width+'x'+info.pageHeight+' bytes='+fs.statSync(output).size);
  } finally {await ctx.close();}
}
async function main(){
  await countScenery();
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-proxy-server']});
  try{
    const entry=process.env.TRIP_URL||portable;
    await checkViewport(browser,entry,false);await checkViewport(browser,entry,true);
    if(process.env.TRIP_FOLD_FILM)await film(browser,entry,process.env.TRIP_FOLD_FILM);
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
