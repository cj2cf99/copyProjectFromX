import * as T from 'three';
import {texture,tau} from './craft';

// 一格画完衣、手和披帛，模型只在三十二格绢画之间切换。坐标以支撑脚为基准。
function paintPose(c:CanvasRenderingContext2D,angle:number){
  const sway=Math.sin(angle),turn=Math.cos(angle),x=129+8*sway,y=96+3*Math.cos(2*angle);
  c.lineJoin='round';c.lineCap='round';
  function shape(d:string,fill:string|CanvasGradient,edge?:string,weight=1){
    const p=new Path2D(d);c.fillStyle=fill;c.fill(p);
    if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke(p);}
  }
  function stroke(d:string,color:string,width:number){
    c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d));
  }
  function oval(cx:number,cy:number,rx:number,ry:number,color:string,rotate=0){
    c.beginPath();c.ellipse(cx,cy,rx,ry,rotate,0,tau);c.fillStyle=color;c.fill();
  }
  const grad=(a:number,b:number,colors:string[])=>{
    const g=c.createLinearGradient(a,0,b,0);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  const ink='#573c38',gold='#edc982',skin='#f2c694';
  const left={x:x-47-5*turn,y:y-13-31*sway},right={x:x+46-4*turn,y:y-19+31*sway};
  function scarf(side:number,hand:typeof left){
    const {x:wx,y:wy}=hand,end=side<0?7:249;
    const lift=Math.sin(angle+side*1.18),ey=wy+13+28*lift,bow=wy-32+13*turn;
    const cx=wx+side*29,hook=end-side*16;
    const points=[{x:wx,y:wy},{x:cx,y:wy+8},{x:hook-side*23,y:bow-8},{x:hook,y:bow+4},
      {x:hook+side*10,y:bow+12},{x:end-side*3,y:ey-9},{x:end,y:ey}];
    const upper:number[][]=[],lower:number[][]=[];
    for(let i=0;i<=40;i++){
      const f=i/40,k=f<.5?0:3,t=f<.5?f*2:(f-.5)*2,b=1-t,[a,h,j,d]=points.slice(k,k+4);
      const px=b*b*b*a.x+3*b*b*t*h.x+3*b*t*t*j.x+t*t*t*d.x,py=b*b*b*a.y+3*b*b*t*h.y+3*b*t*t*j.y+t*t*t*d.y;
      const dx=3*(b*b*(h.x-a.x)+2*b*t*(j.x-h.x)+t*t*(d.x-j.x)),dy=3*(b*b*(h.y-a.y)+2*b*t*(j.y-h.y)+t*t*(d.y-j.y));
      const half=(.6+2.4*Math.abs(Math.sin(2.85*f+angle*.5+side)))*Math.min(1,(1-f)*9+.08),length=Math.hypot(dx,dy)||1;
      upper.push([px-dy/length*half,py+dx/length*half]);lower.push([px+dy/length*half,py-dx/length*half]);
    }
    const outline=(pts:number[][])=>pts.map(p=>p.join(' ')).join(' L ');
    shape('M '+outline(upper)+' L '+outline(lower.reverse())+' Z',side<0?'#d77a65':'#63a999');
    stroke('M '+outline(upper),side<0?'#f2ba82':'#b2ccb0',.65);
  }
  scarf(-1,left);scarf(1,right);
  // 舞鞋留在裙底外，左足踏住毯心，另一只鞋随转体探出。
  shape('M112 215 L124 216 123 237 114 237 Q113 226 112 215Z','#e4bd95',ink,.7);
  shape('M107 234 Q115 231 124 233 L130 237 Q121 241 103 240 Q96 239 99 236 Z','#873f37',ink);
  const hem=15*sway-7,heel=x+hem+12,sole=y+136,toe=heel+18+3*turn;
  shape('M '+heel+' '+(sole-11)+' Q '+(heel+5)+' '+(sole-8)+' '+(toe-3)+' '+(sole-7)+' Q '+(toe+5)+' '+(sole-11)+' '+(toe+5)+' '+(sole-5)+' Q '+(toe-1)+' '+sole+' '+heel+' '+sole+' Z','#b45b4a',ink);
  c.save();c.translate(x,y);
  // 先画远肩和长袖，再画身体。腕部和绸带使用同一对坐标。
  for(const [side,w] of [[-1,left],[1,right]] as const){
    const s=side,wx=w.x-x,wy=w.y-y,ex=s*(29+4*turn),ey=17+s*sway*8;
    const sleeve='M '+(s*9)+' 8 Q '+(s*19)+' 3 '+ex+' '+ey+' Q '+(s*37)+' '+(ey-5)+' '+(wx-s*4)+' '+(wy+1)+' L '+(wx+s*2)+' '+(wy+4)+' Q '+(s*35)+' '+(ey+25)+' '+(s*26)+' '+(ey+23)+' Q '+(s*16)+' 37 '+(s*8)+' 18 Z';
    shape(sleeve,grad(-52,51,['#c8755e','#ffe0ac','#f4b788','#d38069']),ink,.85);
    stroke('M '+(s*10)+' 13 Q '+ex+' '+(ey+17)+' '+(wx-s*3)+' '+(wy+4),'#a65e4d',1.2);
    stroke('M '+(wx-s*6)+' '+(wy+4)+' l '+(s*6)+' 2',gold,2.6);
    oval(wx,wy,3.8,2.3,skin,-s*.40);stroke('M '+wx+' '+wy+' q '+(s*5)+' -1 '+(s*8)+' -4',skin,1.9);
  }
  // 石榴裙分片垂下，裙褶的深浅和裙摆横向一起移动。
  const skirt='M -13 22 Q 0 16 14 23 C 13 58 '+(22+hem)+' 99 '+(37+hem)+' 130 Q '+(30+hem)+' 137 '+(22+hem)+' 135 Q '+(13+hem)+' 140 '+(4+hem)+' 136 Q '+(-11+hem)+' 143 '+(-19+hem)+' 137 Q '+(-32+hem)+' 140 '+(-41+hem)+' 132 C '+(-17+hem)+' 98 -21 62 -13 22 Z';
  shape(skirt,grad(-43,39,['#924538','#e28a5e','#b64d42','#eb9b65','#a3463b']),ink,1.2);
  for(let i=-3;i<=3;i++){
    const start=i*3.6,end=i*9.8+hem;
    stroke('M '+start+' 33 Q '+(start+hem*.3)+' 84 '+end+' 132',i%2?'#f0b876':'#975045',i%2?1.45:2);
  }
  c.save();c.clip(new Path2D(skirt));
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
    const px=i*10+hem*(.63+.12*j)+(j%2)*4,py=86+j*18+3*Math.cos(i);
    for(let k=0;k<3;k++)oval(px+2.6*Math.cos(k*2.10),py+2.4*Math.sin(k*2.10),1.6,2.5,gold,k*2.10);
    oval(px,py,1,1,'#b05e48');
  }
  stroke('M '+(-41+hem)+' 127 Q '+hem+' 140 '+(38+hem)+' 126',gold,2);c.restore();
  shape('M-10 3 Q-4 6 0 4 L7 2 Q16 5 17 15 L13 24 Q0 29 -14 24 L-17 15Z','#edd5a2','#935b4b');
  shape('M-15 18 Q-2 24 14 17 L14 28 Q0 34 -14 27 Z','#367475','#684c3b');
  stroke('M-13 25 Q0 29 13 22',gold,1.7);
  shape('M3 26 Q14 56 '+(16+hem)+' 86 L'+(10+hem)+' 92 Q9 61 -1 29Z','#6daca0','#46716b',.65);
  for(const side of [-1,1])stroke('M '+(side*12)+' 7 Q '+(side*9)+' 17 '+(side*2)+' 19',gold,2);
  // 高髻、簪花、耳坠与细眉在同一头部坐标系内转动。
  c.save();c.translate(1,-8);c.rotate(-.11+.15*turn);
  shape('M-5 1 L6 1 6 13 Q0 17 -6 13Z',skin,ink,.6);
  oval(-1,-15,14,17,'#372e32');oval(-4,-32,11,12,'#393037',-.32);oval(-10,-37,7,7,'#49373a');
  stroke('M-12 -37 Q-8 -46 -2 -40 M-9 -32 Q-3 -37 1 -34','#71534b',1.4);
  stroke('M-14 -30 L11 -36',gold,1.6);oval(12,-36,2.5,2.2,gold);
  shape('M-12 -15 Q-13 -7 -9 -2 Q-3 6 3 5 Q12 2 12 -10 L10 -18 Q2 -15 -6 -21Z',skin,'#765145',.75);
  stroke('M-8 -10 Q-5 -12 -2 -10 M3 -11 Q7 -13 10 -12','#61453f',1.1);
  stroke('M-7 -7 Q-5 -8 -2 -8 M4 -8 Q7 -9 9 -10','#493b3c',1.1);
  stroke('M1 -7 L2 -4 0 -3','#c0866a',.9);stroke('M-1 0 Q2 1 4 -1','#a65148',1.2);
  oval(0,-14,1.35,1.9,'#b85b4d');
  for(let i=0;i<5;i++){const a=i*tau/5;oval(-11+3*Math.cos(a),-27+3*Math.sin(a),2.4,2.7,'#df8972',a);}
  oval(-11,-27,1.7,1.7,gold);stroke('M-11 -6 l-1 7',gold,.9);oval(-12,2,1.5,2.1,'#8fc1aa');
  c.restore();c.restore();
}

export function paperDancer(parent:T.Object3D){
  const columns=8,rows=4,size=384;
  const atlas=texture(columns*size,rows*size,c=>{
    for(let frame=0;frame<columns*rows;frame++){
      c.save();c.translate(frame%columns*size,Math.floor(frame/columns)*size);
      c.beginPath();c.rect(0,0,size,size);c.clip();c.scale(size/256,size/256);paintPose(c,frame*tau/(columns*rows));c.restore();
    }
  });
  atlas.repeat.set(1/columns,1/rows);
  const material=new T.MeshStandardMaterial({map:atlas,roughness:1,emissiveMap:atlas,emissive:0x574a44,
    alphaTest:.29,side:T.DoubleSide});
  const height=1.87;
  const mesh=new T.Mesh(new T.PlaneGeometry(2.11,height).translate(0,(240/256-.5)*height,0),material);
  mesh.name='台心纸片舞者';mesh.userData.moving=true;mesh.position.set(0,.216,.035);
  mesh.castShadow=true;parent.add(mesh);
  return(t:number)=>{
    const frame=Math.floor(t*10+1e-6)%(columns*rows);
    atlas.offset.set((frame%columns)/columns,1-(1+Math.floor(frame/columns))/rows);
  };
}
