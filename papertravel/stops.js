import {westernRegions,westernStops} from './western-stops.js';
import {wayside} from './wayside.js';
import {visitAt,borderAt} from './corridor-route.js';
import {start,finish,crossings,passageAt,distanceAt,parameterAtKm,interpolate,floorIndex} from './route-track.js';
// 全线只常驻坐标、标题、电视短句。长文与布景按地区调入。
export {start,finish} from './route-track.js';
export const regions = {
  tokyo:{name:'东京都',roman:'Tokyo',towns:'浅草 ／ 丸之内 ／ 汐留',from:start,to:.0682},
  kanagawa:{name:'神奈川',roman:'Kanagawa',towns:'横滨 ／ 湘南 ／ 小田原',from:.0682,to:.9894},
  shizuoka:{name:'静冈县',roman:'Shizuoka',towns:'热海 → 静冈市 → 滨名湖',from:.9894,to:borderAt.imou},
  ...westernRegions
};
const entries=[
  ['asakusa','tokyo','浅草','浅草寺·雷门','雷门','ASAKUSA','人文民俗','#ae4938',-.57,1.25,'过门前抬头，朱柱之间垂着一团红。人流从它的影子下穿过去。'],
  ['marunouchi','tokyo','丸之内','东京站丸之内站舍','丸之内站舍','MARUNOUCHI','现代生活','#995738',-.365,.94,'红砖、圆顶和来往的旅客，在站前广场同框。'],
  ['hamarikyu','tokyo','汐留','滨离宫恩赐庭园','滨离宫','HAMA-RIKYU','自然风景','#427661',-.19,1.2,'桥那边有一道闸口。顺着门下的水纹看，东京湾的潮水也进了茶屋前的池子。'],
  ['yokohama','kanagawa','横滨','横滨港未来','港未来','YOKOHAMA','现代生活','#286f78',.265,1.8,'沿旧铁轨走向港湾，摩天轮从铁桥的另一侧升起。'],
  ['kamakura','kanagawa','镰仓','鹤冈八幡宫','鹤冈八幡宫','KAMAKURA','人文民俗','#a64835',.476,1.8,'顺着朱红鸟居向内看，参道、舞殿和石阶落在同一条轴线上。'],
  ['enoshima','kanagawa','藤泽','江之岛·稚儿之渊','稚儿之渊','ENOSHIMA','自然风景','#34634c',.674,.52,'近岸有人踏板，外海的大浪弯出北斋画里的白爪。渡船正绕向岛西的岩台。'],
  ['kinomiya','shizuoka','热海','来宫神社','来宫神社','KINOMIYA','人文民俗','#97633c',1.045,1.25,'绕过社殿，巨大的樟树盘着树根，撑起一片浓荫。'],
  ['genbei','shizuoka','三岛','源兵卫川','源兵卫川','GENBEI RIVER','自然风景','#39796c',1.34,1.25,'清澈的泉水流过市街，一列踏石把人带到水中央。'],
  ['numazu','shizuoka','沼津','沼津港·港口市场','沼津港','NUMAZU PORT','现代生活','#496e88',1.59,1.3,'浅木盘里闪着银色鱼腹。沿棚前的平台走，几步就到了系着渔船的水边。']
];
const east=entries.map(([id,region,town,name,short,roman,category,ink,at,reachKm,caption],art)=>({id,region,town,name,short,roman,category,ink,at,reachKm,caption,art:[3,4,5,0,1,2,6,7,8][art]}));
const west=westernStops.map((s,i)=>({...s,short:s.label??s.name,art:i+9,at:visitAt[s.id],reachKm:s.reachKm??1.8,ink:{'人文民俗':'#a44d37','自然风景':'#49765f','现代生活':'#326d78'}[s.category]}));
export const stops=[...east,...west].sort((a,b)=>a.at-b.at);
export const duration=480;

// 近站三公里留给看纸景，开阔路段共用一个巡航速度。长距离按公里分得时间。
const clock=[[0,0]];
function addLegs(from,to,seconds,townSpeed){
  const markers=[...stops.map(s=>s.at),...crossings.flatMap(([a,b])=>[a,b])];
  const cuts=[from,...new Set(markers.filter(p=>p>from&&p<to).sort((a,b)=>a-b)),to];
  const steps=[];let townTime=0,openKm=0,crossingTime=0;
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],km=distanceAt(a),end=distanceAt(b),length=end-km;
    const mode=passageAt((a+b)/2);
    if(mode){
      const seconds=(mode[2]==='plane'?4:3)*length/(distanceAt(mode[1])-distanceAt(mode[0]));
      steps.push([end,seconds,0]);crossingTime+=seconds;continue;
    }
    const count=Math.ceil(length/.5),step=length/count;
    for(let j=0;j<count;j++){
      const offset=(j+.5)*step,nearEnd=Math.min(offset,length-offset);
      const u=Math.max(0,Math.min(1,(nearEnd-3)/3)),open=u*u*(3-2*u);
      const local=step*(1-open)/townSpeed,far=step*open;
      steps.push([km+(j+1)*step,local,far]);townTime+=local;openKm+=far;
    }
  }
  const secondsPerKm=(seconds-crossingTime-townTime)/openKm,begin=clock.at(-1)[0];
  for(const [km,fixed,far] of steps)clock.push([clock.at(-1)[0]+fixed+far*secondsPerKm,km]);
  clock.at(-1)[0]=begin+seconds;
}
const island=stops.find(s=>s.id==='enoshima');
addLegs(start,island.at,55,.95);
addLegs(island.at,finish,duration-55,1.55);
export const positionAt=seconds=>parameterAtKm(interpolate(clock,seconds,0,1));
export const timeAt=p=>interpolate(clock,distanceAt(p),1,0);

// 在来路最后几公里翻页。相邻两点至少让前一页陪车经过自己的地标。
const programme=[];
for(const [i,s] of stops.entries()){
  s.arrival=timeAt(s.at);
  const approaching=interpolate(clock,Math.max(0,distanceAt(s.at)-3.5),1,0);
  s.showAt=Math.max(approaching,s.arrival-3.4,i?stops[i-1].arrival+.18:0);
  programme.push([s.showAt,s]);
}
export const guideAtTime=seconds=>programme[floorIndex(programme,seconds)][1];
export const guideAt=p=>guideAtTime(timeAt(p));

// 车窗短叙事接在上一站之后，下一站的进路优先。文化见闻不占用参观点名额。
for(const note of wayside){
  const previous=guideAtTime(timeAt(note.at));
  note.arrival=timeAt(note.at);
  note.showAt=Math.max(previous.arrival+1.2,note.arrival-3.2);
  note.wayside=true;
  note.category='沿途车窗';
  note.ink='#92633c';
}
export const broadcasts=[...stops,...wayside].sort((a,b)=>a.showAt-b.showAt);
const broadcastTimes=broadcasts.map(s=>[s.showAt,s]);
export const broadcastAtTime=t=>broadcastTimes[floorIndex(broadcastTimes,t)][1];

const borders={yokohama:regions.tokyo.to,kinomiya:regions.kanagawa.to,...borderAt};
export const chapters=[[0,stops[0].region],
  ...stops.filter(s=>Object.hasOwn(borders,s.id)).map(s=>[timeAt(borders[s.id]),s.region])];
export const regionAtTime=t=>chapters[floorIndex(chapters,t)][1];
export const regionAt=p=>regionAtTime(timeAt(p));
for(const [id,r] of Object.entries(regions)){
  const places=stops.filter(s=>s.region===id);
  r.towns??=[...new Set(places.map(s=>s.town))].join(' ／ ');
  r.first=Math.max(chapters.find(c=>c[1]===id)[0],places[0].showAt);
}
export function nearbyAt(t){
  return [...new Set([regionAtTime(t),broadcastAtTime(t).region,regionAtTime(t+3),regionAtTime(t-3)])].slice(0,2);
}
export function entryTime(id){
  if(id==='shonan')return island.arrival-7.2;
  if(Object.hasOwn(regions,id))return regions[id].first;
  return broadcasts.find(s=>s.id===id)?.showAt??0;
}
