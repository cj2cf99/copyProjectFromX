import {westernRegions,westernStops} from './western-stops.js';
import {extension,visitAt,borderAt,passages} from './corridor-route.js';
// 全线只常驻坐标、标题、电视短句。长文与布景按地区调入。
export const start = -.625, finish = extension.at(-1)[0], slotSeconds=10;
export const regions = {
  tokyo:{name:'东京都',roman:'Tokyo',towns:'浅草 ／ 丸之内 ／ 汐留',from:start,to:.0682},
  kanagawa:{name:'神奈川',roman:'Kanagawa',towns:'横滨 ／ 镰仓 ／ 江之岛',from:.0682,to:.9894},
  shizuoka:{name:'静冈县',roman:'Shizuoka',towns:'热海 ／ 三岛 ／ 沼津',from:.9894,to:borderAt.imou},
  ...westernRegions
};
const entries=[
  ['asakusa','tokyo','浅草','浅草寺·雷门','雷门','ASAKUSA','人文民俗','#ae4938',-.57,1.25,'大灯笼悬在雷门下。穿过门洞，就是浅草的仲见世。'],
  ['marunouchi','tokyo','丸之内','东京站丸之内站舍','丸之内站舍','MARUNOUCHI','现代生活','#995738',-.365,.94,'红砖、圆顶和来往的旅客，在站前广场同框。'],
  ['hamarikyu','tokyo','汐留','滨离宫恩赐庭园','滨离宫','HAMA-RIKYU','自然风景','#427661',-.19,1.2,'海水穿过水闸，东京湾的潮汐也进入了庭园。'],
  ['yokohama','kanagawa','横滨','横滨港未来','港未来','YOKOHAMA','现代生活','#286f78',.265,1.8,'沿旧铁轨走向港湾，摩天轮从铁桥的另一侧升起。'],
  ['kamakura','kanagawa','镰仓','鹤冈八幡宫','鹤冈八幡宫','KAMAKURA','人文民俗','#a64835',.476,1.8,'顺着朱红鸟居向内看，参道、舞殿和石阶落在同一条轴线上。'],
  ['enoshima','kanagawa','藤泽','江之岛·稚儿之渊','稚儿之渊','ENOSHIMA','自然风景','#34634c',.674,.52,'渡船绕向岛西。浪花退下去，岩台的纹理才露出来。'],
  ['kinomiya','shizuoka','热海','来宫神社','来宫神社','KINOMIYA','人文民俗','#97633c',1.045,1.25,'绕过社殿，巨大的樟树盘着树根，撑起一片浓荫。'],
  ['genbei','shizuoka','三岛','源兵卫川','源兵卫川','GENBEI RIVER','自然风景','#39796c',1.34,1.25,'清澈的泉水流过市街，一列踏石把人带到水中央。'],
  ['numazu','shizuoka','沼津','沼津港·港口市场','沼津港','NUMAZU PORT','现代生活','#496e88',1.59,1.3,'鱼市、食堂和码头挨在一起。沿木平台走，眼前就是渔港。']
];
const east=entries.map(([id,region,town,name,short,roman,category,ink,at,reachKm,caption],art)=>({id,region,town,name,short,roman,category,ink,at,reachKm,caption,art:[3,4,5,0,1,2,6,7,8][art]}));
const west=westernStops.map((s,i)=>({...s,short:s.name,art:i+9,at:visitAt[s.id],reachKm:1.8,ink:{'人文民俗':'#a44d37','自然风景':'#49765f','现代生活':'#326d78'}[s.category]}));
export const stops=[...east,...west].sort((a,b)=>a.at-b.at);
export const duration=stops.length*slotSeconds;
for(const [id,r] of Object.entries(regions)){
  const places=stops.filter(s=>s.region===id);
  r.towns??=[...new Set(places.map(s=>s.town))].join(' ／ ');
  r.first=stops.indexOf(places[0])*slotSeconds;
}
const boundaries={yokohama:regions.tokyo.to,kinomiya:regions.kanagawa.to,...borderAt};
const anchors=[[0,start],[duration,finish]];
for(const [i,s] of stops.entries()){
  const mid=(i+.5)*slotSeconds;
  anchors.push([mid,s.at]);
  if(boundaries[s.id]!==undefined)anchors.push([i*slotSeconds,boundaries[s.id]]);
  // 站点附近留出读图和点击的时间，长途接驳使用同一条连续行程线。
  if(['karato','mojiko'].includes(s.id))anchors.push([mid-.95,s.at-.00065],[mid+.95,s.at+.00065]);
  else if(!['enoshima','itsukushima','sakurajima'].includes(s.id)){
    const room=Math.min(s.at-(stops[i-1]?.at??start),(stops[i+1]?.at??finish)-s.at);
    const step=Math.min(s.at<1.625?.002:.004,room*.10);
    anchors.push([mid-.95,s.at-step],[mid+.95,s.at+step]);
  }
}
const center=id=>(stops.findIndex(s=>s.id===id)+.5)*slotSeconds;
anchors.push([center('enoshima')-3,.605],[center('enoshima')+3,.735]);
for(const [id,label] of [['itsukushima','宫岛口'],['sakurajima','鹿儿岛港']]){
  const out=passages.find(v=>v[3].startsWith(label+' →')),back=passages.find(v=>v[3].endsWith('→ '+label));
  anchors.push([center(id)-3,out[0]],[center(id)+3,back[1]]);
}
const flight=passages.find(x=>x[2]==='plane'),cross=center('mojiko')-5;
anchors.push([cross-2,flight[0]],[cross+2,flight[1]]);
anchors.sort((a,b)=>a[0]-b[0]);
function interpolate(x,input,output){
  let lo=0,hi=anchors.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(anchors[mid][input]<=x)lo=mid;else hi=mid;}
  const a=anchors[lo],b=anchors[hi],f=Math.max(0,Math.min(1,(x-a[input])/(b[input]-a[input])));
  return a[output]+f*(b[output]-a[output]);
}
export const positionAt=seconds=>interpolate(seconds,0,1);
export const timeAt=p=>interpolate(p,1,0);
export const guideAtTime=seconds=>stops[Math.max(0,Math.min(stops.length-1,Math.floor(seconds/slotSeconds)))];
export const guideAt=p=>guideAtTime(timeAt(p));
export const regionAt=p=>guideAt(p).region;
export function nearbyAt(seconds){
  const region=guideAtTime(seconds).region,back=guideAtTime(seconds-3).region,next=guideAtTime(seconds+3).region;
  return [...new Set([region,back,next])];
}
export function entryTime(id){
  if(id==='shonan')return center('enoshima')-7.2;
  if(id==='kamakura')return center('kamakura')-3;
  if(Object.hasOwn(regions,id))return regions[id].first;
  const n=stops.findIndex(s=>s.id===id);return n<0?0:n*slotSeconds;
}
