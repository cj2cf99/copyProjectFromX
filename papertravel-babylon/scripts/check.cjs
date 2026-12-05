// 在 Chromium 真实页面验证交互，控制动画帧的时间戳以复现同一段行程。
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const evidenceRoot = path.resolve(process.env.TRIP_EVIDENCE || path.join(root,'docs/reviews/babylon-local'));
const portable = pathToFileURL(path.join(root, '神奈川海岸.html')).href;
const entry = process.env.TRIP_URL || portable;

const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

function controlledFrames(fallback) {
  const original = HTMLCanvasElement.prototype.getContext;
  let waveDraws=0,wavePictures=0;
  Object.defineProperty(window, 'waveDraws', {get:()=>waveDraws});
  Object.defineProperty(window, 'wavePictures', {get:()=>wavePictures});
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
    if(fallback==='paper'&&this.id==='stage'&&kind.includes('webgl'))return null;
    if(fallback===true && kind==='webgl')return null;
    const ctx=original.call(this,kind,...rest);
    if(this.id==='ocean' && ctx && !ctx.tripObserved){
      const method=kind==='webgl'?'drawElements':'fillRect', draw=ctx[method];
      ctx[method]=function(...args){waveDraws++;return draw.apply(this,args);};
      if(kind==='2d'){
        const picture=ctx.drawImage;
        ctx.drawImage=function(...args){if(!args[0]?.windPrint)wavePictures++;return picture.apply(this,args);};
      }
      ctx.tripObserved=true;
    }
    return ctx;
  };
  Math.random = () => .5;
  let timestamp = 0, serial = 0;
  const pending = new Map();
  window.requestAnimationFrame = cb => {pending.set(++serial, cb); return serial;};
  window.cancelAnimationFrame = id => pending.delete(id);
  window.advanceTrip = ms => {
    timestamp += ms;
    const callbacks = Array.from(pending.values());
    pending.clear();
    for (const callback of callbacks) callback(timestamp);
  };
}
async function advance(page, ms, frames=1) {
  await page.evaluate(([ms, frames]) => {
    for(let i=0;i<frames;i++) window.advanceTrip(ms/frames);
  }, [ms, frames]);
}
async function hit(page, selector, touch) {
  const point = await page.locator(selector).evaluate(el => {
    const r = el.getBoundingClientRect();
    for (const v of [.50,.68,.36,.82,.18]) for (const u of [.5,.30,.70,.12,.88]) {
      const x=r.left+u*r.width, y=r.top+v*r.height;
      if (el.contains(document.elementFromPoint(x,y))) return {x,y};
    }
    return null;
  });
  if (!point) throw Error(selector+' 没有可触位置');
  if (touch) await page.touchscreen.tap(point.x,point.y);
  else await page.mouse.click(point.x,point.y);
}
async function seek(page, value) {
  await page.locator('#position').evaluate((el,value) => {
    el.value = value; el.dispatchEvent(new Event('input', {bubbles:true}));
  }, value);
}
async function dismiss(page, action) {
  await page.locator('#detail').evaluate(el => {
    window.tripClosed = new Promise(resolve => el.addEventListener('close', () => resolve(true), {once:true}));
  });
  await action();
  await page.evaluate(() => window.tripClosed);
}
async function seekRoad(page,p){const {timeAt,duration}=await import('../stops.js');await seek(page,Math.round(timeAt(p)/duration*1000));}
async function main() {
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-proxy-server','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try {
    const {run}=require('./check-route.cjs');
    for(const mode of (process.argv.slice(2).length?process.argv.slice(2):['desktop','phone']))await run(browser,entry,mode==='phone');
    const real=await browser.newPage();await real.goto(entry,{waitUntil:'load'});
    await real.waitForFunction(()=>Number(document.querySelector('#position').value)>12,undefined,{timeout:14000});
    console.log('native requestAnimationFrame=OK');await real.close();
  } finally { await browser.close(); }
}
if(require.main===module) main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={controlledFrames,advance,seek,seekRoad,dismiss,hit,portable,chrome,evidenceRoot};
