import {extension,passages} from './corridor-route.js';

export const start=-.625,finish=extension.at(-1)[0];
export const route=[
  [0,139.710,35.601],[.045,139.681,35.592],[.075,139.666,35.582],
  [.112,139.648,35.563],[.145,139.631,35.533],[.185,139.617,35.507],
  [.207,139.621,35.486],[.232,139.626,35.466],[.265,139.635,35.454],
  [.295,139.623,35.442],[.324,139.605,35.429],[.350,139.586,35.414],
  [.378,139.563,35.403],[.410,139.545,35.374],[.443,139.544,35.349],[.476,139.556,35.326],
  [.502,139.548,35.320],[.527,139.536,35.316],[.548,139.521,35.309],
  [.565,139.500,35.310],[.588,139.484,35.311],[.605,139.481,35.307],
  [.625,139.476,35.305],[.650,139.471,35.302],[.674,139.473,35.300],
  [.695,139.471,35.302],[.718,139.476,35.305],[.735,139.481,35.307],
  [.753,139.475,35.315],[.774,139.441,35.321],[.797,139.402,35.326],
  [.813,139.364,35.328],[.83,139.330,35.320],[.85,139.313,35.312],
  [.87,139.263,35.297],[.89,139.215,35.283],[.913,139.175,35.268],
  [.935,139.155,35.256],[.955,139.136,35.228],[.972,139.113,35.195],
  [.985,139.094,35.155],[1,139.078,35.103]
];
export const tokyoRoad=[[start,139.8020,35.7145],[-.57,139.79665,35.71104],[-.51,139.790,35.705],[-.44,139.778,35.693],[-.365,139.7658,35.6812],[-.29,139.7607,35.6708],[-.19,139.7637,35.6596],[-.13,139.748,35.645],[-.075,139.739,35.629],[0,...route[0].slice(1)]];
export const shizuokaRoad=[[1,...route.at(-1).slice(1)],[1.045,139.0671,35.1009],[1.105,139.047,35.107],[1.17,139.017,35.111],[1.225,138.983,35.120],[1.27,138.943,35.129],[1.30,138.9108,35.1263],[1.34,138.9119,35.1201],[1.41,138.894,35.117],[1.48,138.867,35.108],[1.54,138.860,35.098],[1.59,138.8585,35.0839],[1.625,138.856,35.082]];
export const fullRoute=[...tokyoRoad.slice(0,-1),...route,...shizuokaRoad.slice(1),...extension.slice(1)];
export const crossings=[[.605,.674,'ship','片濑码头 → 江之岛'],[.674,.735,'ship','江之岛 → 片濑码头'],...passages];
export const passageAt=p=>crossings.find(([from,to])=>p>=from && p<to);
export const isAtSea=p=>passageAt(p)?.[2]==='ship';

// 按底图的东西、南北公里尺度量取折线弧长。路线参数本身在东段并非等距。
let km=0;
const distances=fullRoute.map(([p,lon,lat],i)=>{
  if(i)km+=Math.hypot((lon-fullRoute[i-1][1])*90.7,(lat-fullRoute[i-1][2])*111.1);
  return [p,km];
});
export function floorIndex(rows,x,column=0){
  let lo=0,hi=rows.length;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(rows[mid][column]<=x)lo=mid;else hi=mid;}
  return lo;
}
export function interpolate(rows,x,input,output){
  const i=floorIndex(rows,x,input),a=rows[i],b=rows[i+1];
  if(!b||x<=a[input])return a[output];
  return a[output]+(b[output]-a[output])*(x-a[input])/(b[input]-a[input]);
}
export const distanceAt=p=>interpolate(distances,p,0,1);
export const parameterAtKm=km=>interpolate(distances,km,1,0);

export function routeHeading(p){
  const i=Math.min(floorIndex(fullRoute,p),fullRoute.length-2),a=fullRoute[i],b=fullRoute[i+1];
  return Math.atan2(-(b[2]-a[2])*111.1,(b[1]-a[1])*90.7);
}
export function routePosition(p){
  const i=Math.min(floorIndex(fullRoute,p),fullRoute.length-2),a=fullRoute[i],b=fullRoute[i+1];
  const u=Math.max(0,Math.min(1,(p-a[0])/(b[0]-a[0])));
  return [a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2])];
}
