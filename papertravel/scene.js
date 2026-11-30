import { vehicle,airplane } from './art.js';
import {extension,passages,railway} from './corridor-route.js';
import {mapRect} from './map-index.js';
import { drawPieces } from './paper-world.js';
import {start,finish} from './stops.js';
const rad=40*Math.PI/180,A=Math.cos(rad),B=Math.sin(rad);
const clamp=x=>Math.max(0,Math.min(1,x));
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
// 地形瓦片沿用制图时的斜向网格。显示方位只由下面的正北视图决定。
export function project(lon,lat){
  const e=(lon-139.36)*90.7,n=(lat-35.42)*111.1;
  return [-A*e-B*n,-B*e+A*n];
}
// 先把瓦片网格还原成以公里计的正东、正北，再映射到屏幕。
function northUp(scale,ox,oy){
  const a=-A*scale,b=B*scale,c=-B*scale,d=-A*scale;
  const screen=(x,y)=>[a*x+c*y+ox,b*x+d*y+oy];
  const point=(lon,lat)=>screen(...project(lon,lat));
  function gridAt(px,py){
    const east=(px-ox)/scale,north=(oy-py)/scale;
    return [-A*east-B*north,-B*east+A*north];
  }
  return {matrix:[a,b,c,d,ox,oy],screen,point,gridAt};
}
function routeSegment(p){
  let lo=0,hi=fullRoute.length-1;
  while(hi-lo>1){const i=(lo+hi)>>1;if(fullRoute[i][0]<=p)lo=i;else hi=i;}
  return hi;
}
export function routeHeading(p){
  const i=routeSegment(p),from=fullRoute[i-1],to=fullRoute[i];
  return Math.atan2(-(to[2]-from[2])*111.1,(to[1]-from[1])*90.7);
}
export function routePosition(p){
  const i=routeSegment(p);
  const [t0,x0,y0]=fullRoute[i-1],[t1,x1,y1]=fullRoute[i],k=clamp((p-t0)/(t1-t0));
  return [x0+k*(x1-x0),y0+k*(y1-y0)];
}
export function landscapeView(w,h,p){
  const ramp=v=>{v=clamp(v);return v*v*(3-2*v);};
  const local=ramp((p-.55)/.07)*ramp((.793-p)/.067);
  // 跟随位置和近岛缩放可以变化，屏幕北方始终朝上。
  const scale=Math.min(w/(w<600?16:28),h/12.8)*(1+local*1.06)*.70;
  let cx=0,cy=0;
  for(const step of [-.013,0,.013,.026]){const [x,y]=project(...routePosition(Math.max(start,Math.min(finish,p+step))));cx+=x/4;cy+=y/4;}
  const vehicle=project(...routePosition(p));
  const lead=Math.hypot(cx-vehicle[0],cy-vehicle[1]),k=Math.min(1,1.25/(lead||1));
  cx=vehicle[0]+(cx-vehicle[0])*k;cy=vehicle[1]+(cy-vehicle[1])*k;
  const ox=w*.5-(-A*cx-B*cy)*scale,oy=h*.46+(-B*cx+A*cy)*scale;
  const view=northUp(scale,ox,oy);
  const corners=[[0,0],[w,0],[0,h],[w,h]].map(([x,y])=>view.gridAt(x,y));
  const xx=corners.map(pt=>pt[0]),yy=corners.map(pt=>pt[1]);
  const gridBounds={left:Math.min(...xx),right:Math.max(...xx),bottom:Math.min(...yy),top:Math.max(...yy)};
  const cart=view.screen(...vehicle);
  const sightKm=Math.min(19,.69*Math.max(w,h)/scale);
  return {...view,w,h,scale,local,vehicle,cart,sightKm,gridBounds};
}
let paths;
function roadPaths(){
  if(paths)return paths;
  const road=new Path2D(),ship=new Path2D(),plane=new Path2D(),trunk=new Path2D();
  railway.forEach((ll,i)=>trunk[i?'lineTo':'moveTo'](...project(...ll)));
  let previous=null;
  for(let i=1;i<fullRoute.length;i++){
    const a=fullRoute[i-1],b=fullRoute[i],mode=passageAt((a[0]+b[0])/2)?.[2];
    const path=mode==='ship'?ship:mode==='plane'?plane:road;
    if(path!==previous)path.moveTo(...project(a[1],a[2]));
    path.lineTo(...project(b[1],b[2]));previous=path;
  }
  return paths={road,ship,plane,trunk};
}
function lettering(g,text,x,y,size,color,background='#f2ebd4'){
  g.font='600 '+size+'px "Microsoft YaHei",sans-serif';g.lineWidth=2.8;
  g.strokeStyle=background;g.lineJoin='round';g.strokeText(text,x,y);g.fillStyle=color;g.fillText(text,x,y);
}
function mapBase(g,v,terrain){
  const {w,h,point,scale}=v;
  g.save();g.transform(...v.matrix);
  g.drawImage(terrain.main,...mapRect);
  terrain.tiles.paint(g);
  const mobile=w<600,paths=roadPaths();
  function stroke(path,color,width,dash=[]){
    g.strokeStyle=color;g.lineWidth=width/scale;g.setLineDash(dash.map(n=>n/scale));g.stroke(path);
  }
  g.lineJoin='round';g.lineCap='round';
  stroke(paths.trunk,'#937e5c',mobile?1.3:1.9,[4,3]);
  stroke(paths.road,'#a38c69',mobile?7.7:11.2);stroke(paths.road,'#ecd5ac',mobile?6:9);stroke(paths.road,'#fff1d7',1,[5,7]);
  stroke(paths.ship,'#285674',1.8,[2,4]);stroke(paths.plane,'#86513a',2,[6,4]);
  g.restore();
  const names=[
    ['丹泽山地',139.161,35.478,'#405641'],['箱根',139.012,35.239,'#4e5b49'],
    ['小田原',139.155,35.256,'#6b513a'],['新横滨',139.617,35.507,'#6b513a'],
    ['品川',139.738,35.628,'#656959'],['浅草',139.799,35.714,'#656959'],['热海',139.080,35.091,'#656959'],['三岛',138.914,35.128,'#656959'],['沼津',138.856,35.093,'#656959'],
    ...[['静冈',138.386,34.974],['滨松',137.735,34.704],['名古屋',136.881,35.17],['米原',136.29,35.316],['京都',135.759,34.985],['新大阪',135.50,34.734],['新神户',135.195,34.707],['冈山',133.918,34.667],['福山',133.363,34.489],['广岛',132.475,34.398],['德山',131.802,34.053],['新山口',131.396,34.094],['小仓',130.883,33.886],['博多',130.42,33.59],['新鸟栖',130.49,33.37],['熊本',130.688,32.790],['川内',130.312,31.814],['鹿儿岛中央',130.543,31.584]].map(a=>[...a,'#626c5b'])
  ];
  g.textAlign='center';
  for(const [name,lon,lat,color] of names){
    const [x,y]=point(lon,lat);if(x< -20||x>w+20||y< -20||y>h+20)continue;lettering(g,name,x,y+(name==='新横滨'?16:10),mobile?9:12,color);
  }
  if(v.local>.55){
    for(const [name,lon,lat,dx,dy] of [['片濑码头',139.481,35.307,-9,-12],['江之岛',139.481,35.299,16,19]]){
      const [x,y]=point(lon,lat);lettering(g,name,x+dx,y+dy,mobile?10:13,'#385959');
    }
  }
  g.textAlign='left';
  const [gx,gy]=point(139.403,35.490);
  lettering(g,'神奈川县',gx,gy,mobile?13:17,'#4b624b','#e7e6c5');
  const sx=mobile?14:25,legendY=h-30;
  g.save();g.translate(sx+12,legendY-17);
  g.fillStyle='#324e51';g.beginPath();g.moveTo(0,-9);g.lineTo(4,5);g.lineTo(0,2);g.lineTo(-4,5);g.closePath();g.fill();
  g.textAlign='center';lettering(g,'N',0,-13,10,'#334f50');g.restore();
  const km=v.local>.3?1:2;
  g.lineWidth=2;g.strokeStyle='#3c5550';g.beginPath();g.moveTo(sx,legendY);g.lineTo(sx,legendY+4);g.lineTo(sx+km*scale,legendY+4);g.lineTo(sx+km*scale,legendY);g.stroke();
  lettering(g,km+' km',sx+1,legendY+17,10,'#334f50');
}
export function atlasView(w){
  const width=w<600?101:153,k=width/949;
  return {...northUp(k,870*k,68*k),width,height:549*k};
}
let insetCache;
function atlas(g,v,terrain,p){
  const inset=atlasView(v.w),{width,height}=inset;
  if(insetCache?.width!==width){
    const paper=document.createElement('canvas');paper.width=Math.ceil(width*2);paper.height=Math.ceil(height*2);
    const ctx=paper.getContext('2d');ctx.scale(2,2);
    ctx.fillStyle='#91b4b5';ctx.fillRect(0,0,width,height);
    ctx.save();ctx.transform(...inset.matrix);ctx.drawImage(terrain.main,...mapRect);ctx.restore();
    ctx.beginPath();fullRoute.forEach(([,lon,lat],i)=>ctx[i?'lineTo':'moveTo'](...inset.point(lon,lat)));
    ctx.strokeStyle='#805739';ctx.lineWidth=1.4;ctx.stroke();
    for(const [ll,label,side] of [[fullRoute[0],'东京',-1],[fullRoute.at(-1),'鹿儿岛',1]]){
      const [x,y]=inset.point(ll[1],ll[2]);ctx.textAlign=side<0?'right':'left';lettering(ctx,label,x+side*4,y+2,v.w<600?8:10,'#544433');
    }
    insetCache={width,paper};
  }
  g.save();g.translate(v.w-width-13,12);g.drawImage(insetCache.paper,0,0,width,height);
  const [xx,yy]=inset.point(...routePosition(p));g.fillStyle='#a6412e';g.strokeStyle='#ffefd0';g.lineWidth=1.4;
  g.beginPath();g.arc(xx,yy,3.5,0,Math.PI*2);g.fill();g.stroke();
  g.strokeStyle='#9a8d71';g.lineWidth=1;g.strokeRect(0,0,width,height);g.restore();
}
export function drawForeground(g,view,p,time,terrain,pixelRatio,landmarks,dt,snap){
  const {w,cart}=view;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height);
  g.setTransform(pixelRatio.x,0,0,pixelRatio.y,0,0);
  mapBase(g,view,terrain);
  const mode=passageAt(p)?.[2],floating=mode==='ship';
  const zoom=(w<600?.52:.67)*.70;
  const targets=[{x:cart[0],y:cart[1]-19*zoom,foot:cart[1],radius:35*zoom}];
  for(const m of landmarks){
    targets.push({x:m.x-m.shear*m.h*.5,y:m.y-m.rise*m.h*.48,foot:m.depth,radius:m.w*.32});
  }
  const drawCar=()=>{
  g.save();g.translate(cart[0],cart[1]);
  g.strokeStyle=floating?'#194b64':'#a74932';g.fillStyle='#fff3d5';g.lineWidth=1.6;
  g.beginPath();g.ellipse(0,0,zoom*17,zoom*7,0,0,Math.PI*2);g.fill();g.stroke();
  g.translate(0,-2+(floating?Math.sin(time*2)*1.6:0));
  g.scale(zoom,zoom);if(mode==='plane')airplane(g,routeHeading(p));else vehicle(g,floating,time,routeHeading(p));g.restore();
  };
  const faded=drawPieces(g,terrain.pieces,view,time,targets,drawCar,landmarks,dt,snap,terrain.sheets);
  g.canvas.dataset.fadedMountains=String(faded);
  atlas(g,view,terrain,p);
}
