import { vehicle,airplane } from './art.js';
import {drawFigure} from './people.js';
import {railway} from './corridor-route.js';
import {mapRect} from './map-index.js';
import { drawPieces } from './paper-world.js';
import {start,finish,fullRoute,passageAt,routePosition,routeHeading} from './route-track.js';
export {route,tokyoRoad,shizuokaRoad,fullRoute,crossings,passageAt,isAtSea,routeHeading,routePosition} from './route-track.js';
const rad=40*Math.PI/180,A=Math.cos(rad),B=Math.sin(rad);
const clamp=x=>Math.max(0,Math.min(1,x));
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

function mapBase(g,v,terrain,pad=0){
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
  stroke(paths.road,'#ac9674',mobile?5.7:8);stroke(paths.road,'#ead7b4',mobile?4.3:6.3);stroke(paths.road,'#fff0d1',.75,[4,6]);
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
    const [x,y]=point(lon,lat);if(x< -20-pad||x>w+20+pad||y< -20-pad||y>h+20+pad)continue;lettering(g,name,x,y+(name==='新横滨'?16:10),mobile?9:12,color);
  }
  if(v.local>.55){
    for(const [name,lon,lat,dx,dy] of [['片濑码头',139.481,35.307,-9,-12],['江之岛',139.481,35.299,16,19]]){
      const [x,y]=point(lon,lat);lettering(g,name,x+dx,y+dy,mobile?10:13,'#385959');
    }
  }
  g.textAlign='left';
  const [gx,gy]=point(139.403,35.490);
  lettering(g,'神奈川县',gx,gy,mobile?13:17,'#4b624b','#e7e6c5');
}
function compass(g,v){
  const {w,h,scale}=v,mobile=w<600;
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
// 街面和水面的纸人与竖起的地标分开落脚。每个近景只添一种相关的生活动作。
const streetPeople={
  odawara:['carry',-35,3], fujikawa:['rake',27,2], hamanako:['net',28,-4],
  numazu:['fish',-37,4], lacollina:['cake',30,2], nishiki:['skewer',34,1],
  arashiyama:['camera',-34,5], korakuen:['plant',-30,0], okonomimura:['savour',32,4],
  nakasu:['noodles',30,2], yoshinogari:['rice',-34,1], tosu:['scarf',32,4],
  takase:['rice',26,3], tenmonkan:['commute',-31,3]
};
function drawStreetPeople(g,v,time){
  const s=v.broadcast;if(!s)return;
  const surf=s.id==='enoshima',group=streetPeople[s.id];if(!surf&&!group)return;
  // 冲浪者在片濑西滨近岸的小浪上；北斋构图和渡船各有自己的海面位置。
  const ll=surf?[139.4728,35.3053]:s.ll||routePosition(s.at);
  const [gx,gy]=project(...ll),distance=Math.hypot(gx-v.vehicle[0],gy-v.vehicle[1]);
  if(distance>=7)return;
  const [x,y]=v.screen(gx,gy),k=v.w<600?.72:.92,bob=surf?Math.sin(time*2)*1.5:0;
  const xx=x+(surf?Math.sin(time*.9)*9*k:group[1]*k),yy=y+(surf?bob:group[2]*k);
  if(xx< -12||xx>v.w+12||yy<0||yy>v.h+20)return;
  g.save();g.globalAlpha=Math.min(1,(7-distance)/2);
  if(surf){
    g.beginPath();g.moveTo(xx-19*k,yy+4*k);g.quadraticCurveTo(xx-8*k,yy-2*k,xx+9*k,yy+3*k);
    g.strokeStyle='#cee4d9';g.lineWidth=1.8*k;g.stroke();
  }
  drawFigure(g,surf?'surf':group[0],time+.6,xx,yy,surf||group[1]<0?1:-1,k);g.restore();
  if(distance<5)return {x:xx,y:yy-13*k};
}
export function drawForeground(g,view,p,time,terrain,pixelRatio,landmarks,dt,snap){
  const {w,cart}=view;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height);
  g.setTransform(pixelRatio.x,0,0,pixelRatio.y,0,0);
  if(!view.stage)mapBase(g,view,terrain);
  const mode=passageAt(p)?.[2],floating=mode==='ship';
  const zoom=(w<600?.52:.67)*.70;
  const targets=[{x:cart[0],y:cart[1]-19*zoom,foot:cart[1],radius:35*zoom}];
  for(const m of landmarks){
    if(m.focused)targets.push({x:m.x-m.shear*m.h*.5,y:m.y-m.rise*m.h*.48,foot:m.depth,radius:m.w*.32});
  }
  let streetPerson;
  const drawCar=()=>{
  streetPerson=drawStreetPeople(g,view,time);
  if(view.stage)return;
  g.save();g.translate(cart[0],cart[1]);
  // 车辆的纸影由轮距与船体决定，落点留给真实路线。
  g.translate(0,-2+(floating?Math.sin(time*2)*1.6:0));
  g.scale(zoom,zoom);if(mode==='plane')airplane(g,routeHeading(p));else vehicle(g,floating,time,routeHeading(p));g.restore();
  };
  const render3d=view.stage?(list,print)=>{
    view.tilesVersion=terrain.tiles.version;
    view.bufferWidth=g.canvas.width;view.bufferHeight=g.canvas.height;
    view.stage.render(view,list,time,mode,routeHeading(p),(ctx,pad)=>mapBase(ctx,view,terrain,pad),print);
  }:null;
  const faded=drawPieces(g,terrain.pieces,view,time,targets,drawCar,landmarks,dt,snap,terrain.sheets,render3d);
  compass(g,view);
  g.canvas.dataset.fadedMountains=String(faded);
  atlas(g,view,terrain,p);
  return streetPerson;
}
