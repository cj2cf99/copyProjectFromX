import { FlapSpring } from './vendor/paper-motion.js';

// 纸模型的落脚点采用地图坐标。只在纸边入画后准备纹样、投影和折痕。
const noise=n=>{const h=Math.sin(n*78.233+1.7)*43758.5453;return h-Math.floor(h);};
const clamp=x=>Math.min(1,Math.max(0,x));
function face(c,pts,fill,edge='#665c42',weight=1.15){
  c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();
  c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke();}
}
function stroke(c,x,y,xx,yy,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function round(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function evergreen(c,n){
  face(c,[[-4,0],[-4,-35],[2,-37],[5,0]],'#8c6843');
  const tones=n%2?['#355744','#5b764f','#8d9963']:['#415947','#738052','#a1a36b'];
  for(let j=0;j<3;j++){
    const y=-13-j*20,r=28-j*6;
    face(c,[[-r,y-1],[-r*.62,y-10],[-r*.77,y-9],[-r*.26,y-28],[0,y-43],[r*.38,y-26],[r*.65,y-19],[r*.50,y-19],[r,y-4],[r*.53,y-5],[r*.71,y],[0,y+3]],tones[1],'#536045',1.4);
    face(c,[[0,y-42],[r*.31,y-25],[r*.61,y-18],[r*.48,y-18],[r*.97,y-4],[r*.43,y-5],[r*.68,y],[1,y+3]],tones[0],null);
    stroke(c,-r*.7,y-3,-2,y-35,tones[2],1.8);stroke(c,-r*.40,y-1,-1,y-28,tones[2],1);
  }
}
function broadleaf(c,n){
  const fill=['#bd8851','#a67548','#859052','#bf7850'][n%4],side=['#9b754a','#905e42','#697c48','#a96143'][n%4];
  const pts=[];for(let i=0;i<48;i++){
    const a=i/48*Math.PI*2,r=1+.07*Math.sin(i*2.19+n);
    pts.push([Math.cos(a)*31*r,-53+Math.sin(a)*32*r]);
  }
  face(c,pts,fill,'#735f43',1.5);
  face(c,[[0,-83],[15,-68],[19,-46],[13,-26],[0,-19]],side,null);
  face(c,[[-4,0],[-2,-43],[-12,-59],[-4,-53],[0,-65],[3,-52],[11,-62],[5,-45],[5,0]],'#76583d');
  for(let i=0;i<24;i++){const a=noise(i+n*50)*6.28,r=Math.sqrt(noise(11*i+n))*24,x=Math.cos(a)*r,y=-54+Math.sin(a)*r;
    face(c,[[x-2,y+3],[x-3,y-1],[x,y-5],[x+2,y-2]],i%3?'#966747':'#d7a15d',null);}
}
function house(c,n,port){
  const w=port?33:27,h=port?48+7*(n%3):24;
  face(c,[[-w,-h],[-2,-h-5],[-2,1],[-w,-4]],'#d6ba86');
  face(c,[[-2,1],[-2,-h-5],[w,-h+1],[w,-5]],port?'#b1b8a1':'#b59568');
  if(port)face(c,[[-w,-h],[-3,-h-10],[w-2,-h-7],[w,-h+1],[-2,-h-3]],'#d8d2b4');
  else{
    face(c,[[-w-6,-h+1],[-10,-h-20],[12,-h-19],[-1,-h+1]],n%2?'#a85a41':'#657469');
    face(c,[[-1,-h+1],[12,-h-19],[w+6,-h+1],[w-1,-h+4]],n%2?'#874f3e':'#475b57');
    for(let i=0;i<4;i++)stroke(c,-w+i*5,-h-1,-10+i*5,-h-16,'#d6bc8d',.9);
  }
  const floors=port?4:1;
  for(let j=0;j<floors;j++)for(let i=0;i<3;i++){
    const x=-w+4+i*(w-4)/3,y=-h+7+j*(h-10)/floors;
    face(c,[[x,y],[x+4,y-1],[x+4,y+6],[x,y+7]],i%3?'#677e7c':'#ebcc8f',null);
    face(c,[[5+i*7,y-2],[9+i*7,y-1],[9+i*7,y+5],[5+i*7,y+4]],'#657b75',null);
  }
  if(!port){face(c,[[-13,0],[-13,-15],[-6,-16],[-6,0]],'#675842');stroke(c,-23,-2,-23,-22,'#907652',1.8);}
}
function ridge(c,n){
  const line=[[-64,0],[-55,-11],[-45,-16],[-37,-33],[-23,-40],[-14,-62],[-7,-67],[0,-81],[9,-70],[16,-66],[25,-45],[36,-41],[43,-24],[56,-15],[65,0]];
  face(c,line,'#889368','#606f55',1.4);
  face(c,[[0,-81],[9,-70],[16,-66],[25,-45],[36,-41],[43,-24],[56,-15],[65,0],[23,0],[14,-28],[4,-41],[7,-53]],'#687d5d',null);
  for(let i=0;i<8;i++){
    const x=-45+i*9,y=-12-Math.sin((i+1)/10*Math.PI)*36;
    stroke(c,x,y,x-8,-7,'#b1b28a',1.2);
    if(i%2)stroke(c,x+3,y+7,x+7,-8,'#697f5f',.8);
  }
  stroke(c,-37,-32,-22,-39,'#cbbe8e',1.5);stroke(c,-14,-61,0,-80,'#d0c598',1.8);
}
function undergrowth(c,n){
  if(n%2){
    face(c,[[-24,-1],[-18,-11],[-9,-8],[-4,-20],[4,-12],[13,-15],[23,-3],[14,0]],'#7d8c5f','#56694e');
    for(let j=0;j<6;j++)round(c,-12+j*4,-6-noise(j+n)*5,1.6,j%2?'#dbbd76':'#bb7050');
  }else{
    face(c,[[-18,0],[-10,-14],[2,-20],[14,-12],[21,-1]],'#9c997d');
    face(c,[[2,-20],[14,-12],[21,-1],[7,-3]],'#777d6a',null);stroke(c,-9,-13,1,-18,'#d4c8a3',1.2);
  }
}
let grain;
function paperGrain(){
  if(grain)return grain;
  grain=document.createElement('canvas');grain.width=278;grain.height=198;
  const c=grain.getContext('2d',{willReadFrequently:true});c.scale(2,2);
  for(let i=0;i<700;i++){
    c.fillStyle=i%3?'#fbebbd38':'#513f392a';
    c.fillRect(2+noise(i*9)*134,1+noise(i*13)*93,.7+noise(i)*1.4,.65);
  }
  return grain;
}
const art=new Map();
const shades=new WeakMap(),distant=new WeakMap();
function sprite(kind,n){
  n=n%4;
  const key=kind+n;if(art.has(key))return art.get(key);
  const cv=document.createElement('canvas');cv.width=278;cv.height=198;
  const c=cv.getContext('2d',{willReadFrequently:true});c.scale(2,2);c.translate(69,94);c.lineJoin='round';c.lineCap='round';
  if(kind==='pine')evergreen(c,n);else if(kind==='tree')broadleaf(c,n);
  else if(kind==='ridge')ridge(c,n);else if(kind==='house'||kind==='port')house(c,n,kind==='port');
  else undergrowth(c,n);
  c.globalCompositeOperation='source-atop';
  c.drawImage(paperGrain(),-69,-94,139,99);
  const card=document.createElement('canvas');card.width=cv.width;card.height=cv.height;
  const printed=card.getContext('2d',{willReadFrequently:true});printed.drawImage(cv,2,2);
  printed.globalCompositeOperation='source-in';printed.fillStyle='#beaa7c';printed.fillRect(0,0,card.width,card.height);
  printed.globalCompositeOperation='source-over';printed.drawImage(cv,0,0);
  art.set(key,card);return card;
}
function paperLayer(base,kind){
  const cache=kind==='shadow'?shades:distant;
  if(cache.has(base))return cache.get(base);
  const cv=document.createElement('canvas');cv.width=base.width;cv.height=base.height;const c=cv.getContext('2d',{willReadFrequently:true});
  c.filter=kind==='shadow'?'blur(3px)':'blur(1.6px)';c.drawImage(base,0,0);
  if(kind==='shadow'){c.globalCompositeOperation='source-in';c.fillStyle='#594a36';c.fillRect(0,0,cv.width,cv.height);}
  cache.set(base,cv);return cv;
}
// 只有位于目标之前、且目标落在山体投影轮廓内的那一座山发生透明度变化。
export function mountainOpacity(mx,my,sx,sy,targets,slant=0,depthY=my){
  let alpha=1;
  for(const target of targets){
    if(depthY<=target.foot+1)continue;
    const at=(my-target.y)/sy;if(at<0||at>1.03)continue;
    const half=sx*(1-at*.91),distance=Math.abs(target.x-(mx+slant*(target.y-my)));
    const edge=clamp((half+target.radius-distance)/(target.radius+5));
    const vertical=clamp((sy+6-(my-target.y))/10);
    const depth=clamp((depthY-target.foot-1)/9);
    alpha=Math.min(alpha,1-.79*edge*vertical*depth);
  }
  return alpha;
}
const forms={
  tree:{width:70,height:89,reach:4.5,weight:.35}, pine:{width:58,height:95,reach:4.5,weight:.38},
  house:{width:68,height:45,reach:3.5,weight:.44}, port:{width:69,height:74,reach:3.7,weight:.49},
  ridge:{width:131,height:82,reach:4.9,weight:.70}, bush:{width:48,height:23,reach:2.9,weight:.23}
};
function ease(t){t=clamp(t);return t*t*(3-2*t);}

function foldInView(item,v,foot,w,h,reach,weight,dt,snap,sight=v.sightKm){
  const [x,y]=foot,seed=.17;
  // 用刚入场的小剪影判断四条边。画外只有坐标，即使完整高度很高也不会提前生成山片。
  const edge=Math.min(x+seed*(w*.49+h*.63),v.w-x+seed*w*.49,
    y+seed*w*.043,v.h-y+seed*(h*.37+w*.043));
  const distance=Math.hypot(v.vehicle[0]-item.x,v.vehicle[1]-item.y);
  if(edge<=0 || distance>=sight){item.motion=null;return null;}
  const band=Math.min(96,Math.min(v.w,v.h)*.18);
  const atEdge=seed+(1-seed)*ease(edge/band),inRange=ease((sight-distance)/Math.min(3,sight*.22));
  // 地图跳转或窗口变化时，新进入的纸片也从小尺寸展开。暂停拖动只取该处的静态姿态。
  const motion=item.motion??={spring:new FlapSpring({size:weight}),age:0};
  motion.age=snap ? .36 : Math.min(.36,motion.age+dt);
  const growing=seed+(1-seed)*ease(motion.age/.36);
  const grow=Math.min(atEdge,growing)*inRange;
  const near=grow>.88 && reach>0 && distance<=reach;
  if(snap)motion.spring.reset(Number(near));else motion.spring.set(Number(near));
  const fold=motion.spring.step(dt),angle=fold*Math.PI/2,ground=Math.cos(angle),lift=Math.sin(angle);
  const stage=v.stage;
  const shear=stage?-Math.sin(stage.yaw)*ground:-.60*ground;
  const rise=stage?Math.cos(stage.yaw)*stage.elevation*ground+stage.forward*lift:.27*ground+.97*lift;
  return {owner:item,x,y,w:w*grow,h:h*grow,grow,near,fold,ground,lift,shear,rise,
    depth:y-Math.max(0,ground)*.16*h*grow,alpha:1};
}

export function landmarkPose(mark,v,dt,snap){
  const distance=Math.hypot(v.vehicle[0]-mark.x,v.vehicle[1]-mark.y);
  const reach=mark.reachKm;
  // 进场可以提前一个折页动作；经过后回到原来的贴近距离。窄港口沿用较小半径。
  const inbound=v.seconds>=mark.stop.showAt && v.seconds<mark.stop.arrival;
  const unfoldReach=inbound?Math.min(3.5,reach*1.85):reach;
  const approach=ease((reach+2.4-distance)/2.4);
  const width=(v.stage?(v.w<600?124:Math.min(215,v.w*.18)):(v.w<600?85:Math.min(146,Math.max(124,v.w*.12))))*(.40+.60*approach);
  // 只错开屏幕上的折痕，地理锚点和开合距离仍取自景点坐标。
  const [x,y]=v.screen(mark.x,mark.y),foot=[x+4.2,y-(v.w<600?17:23)];
  // 密集街区两处会同时落在近车半径内。新页开始时，经过的上一张交还画面。
  const passed=mark.stop.at<v.featureAt;
  const pose=foldInView(mark,v,foot,width,width*.70,passed?0:unfoldReach,.43,dt,snap);
  if(!pose)return null;
  pose.mark=mark;
  if(v.stage){
    pose.image=mark.cutout();
    if(pose.image){
      const aspect=pose.image.width/pose.image.height;
      pose.h=Math.min(pose.w/aspect/.854,pose.w*.92);
      pose.w=pose.h*aspect*.854;
      pose.rect=[-pose.w/2,-pose.h,pose.w,pose.h];return pose;
    }
  }
  pose.paper=mark.print();
  pose.rect=[-pose.w/2,-pose.h*100/105,pose.w,pose.h];
  return pose;
}

export function sceneryPose(item,v,dt,snap){
  const form=forms[item.kind],ridge=item.kind==='ridge';
  const [x,y]=v.screen(item.x,item.y);
  const unit=.70*(v.w<600?.84:1.08)*item.size*(.84+.26*clamp(y/v.h))*(ridge?1.45:1);
  const reach=Math.min(form.reach,.35*Math.min(v.w,v.h)/v.scale);
  const pose=foldInView(item,v,[x,y],form.width*unit,form.height*unit,reach,form.weight,dt,snap,Math.min(7,v.sightKm));
  if(!pose)return null;
  const k=unit*pose.grow;
  pose.rect=[-69*k,-94*k,139*k,99*k];pose.ridge=ridge;
  return pose;
}

// 山片上的遮挡只擦淡目标附近的纸。用同一张小画布保留山顶、侧坡和原有纸纹。
let ridgeMask;
function visibleRidge(p){
  if(!ridgeMask){ridgeMask=document.createElement('canvas');ridgeMask.width=278;ridgeMask.height=198;}
  // 小蒙版每帧擦写后立即盖到主图。保留在 CPU 侧，避免重复同步两张加速画布。
  const c=ridgeMask.getContext('2d',{willReadFrequently:true}),{width,height}=ridgeMask;
  c.clearRect(0,0,width,height);
  if(p.sheet)c.drawImage(p.sheet,p.variant*200,p.distant?284:0,200,142,0,0,width,height);
  else c.drawImage(p.distant?paperLayer(p.paper,'distant'):p.paper,0,0,width,height);
  const [x,y,w,h]=p.rect;
  const screen=new DOMMatrix([p.horizontal??.98,p.slope??.085,p.shear,p.rise,p.x,p.y]).translate(x,y).scale(w/width,h/height);
  c.save();c.setTransform(screen.inverse());c.globalCompositeOperation='destination-out';
  for(const target of p.covered){
    const radius=target.radius*1.5+4;
    const wash=c.createRadialGradient(target.x,target.y,radius*.42,target.x,target.y,radius);
    wash.addColorStop(0,'rgba(0,0,0,'+(1-target.alpha)+')');wash.addColorStop(1,'transparent');
    c.fillStyle=wash;c.fillRect(target.x-radius,target.y-radius,2*radius,2*radius);
  }
  c.restore();return ridgeMask;
}

function paintPaper(g,p,shadow,time){
  g.save();g.translate(p.x+(shadow?1.1*p.grow:0),p.y+(shadow?1.2*p.grow:0));
  g.transform(.98,.085,shadow?-.60*p.ground-.40*p.lift:p.shear,shadow?.27*p.ground-.22*p.lift:p.rise,0,0);
  g.globalAlpha=(p.covered?1:p.alpha)*(shadow?.29-.06*p.lift:1);
  if(!shadow && p.covered){g.drawImage(visibleRidge(p),...p.rect);g.restore();return;}
  if(p.sheet){
    const row=shadow?1:p.distant?2:0;g.drawImage(p.sheet,p.variant*200,row*142,200,142,...p.rect);g.restore();return;
  }
  const ink=shadow?paperLayer(p.paper,'shadow'):p.distant?paperLayer(p.paper,'distant'):p.paper;
  g.drawImage(ink,...p.rect);
  const detail=!shadow && p.lift>.7 && p.mark?.animate;
  if(detail){g.translate(p.rect[0],p.rect[1]);g.scale(p.rect[2]/150,p.rect[3]/105);detail(g,time);}
  g.restore();
}

function printSurface(g,p,time,w,h){
  if(p.image){g.drawImage(p.image,0,0,w,h);return;}
  if(p.covered){g.drawImage(visibleRidge(p),0,0,w,h);return;}
  if(p.sheet){g.drawImage(p.sheet,p.variant*200,p.distant?284:0,200,142,0,0,w,h);return;}
  g.drawImage(p.distant?paperLayer(p.paper,'distant'):p.paper,0,0,w,h);
  if(p.mark&&p.lift>.7){g.scale(w/150,h/105);p.mark.animate(g,time);}
}

export function drawPieces(g,items,v,time,targets,drawCar,landmarks,dt,snap,sheets,render3d){
  sheets?.begin();
  const list=landmarks.slice();
  for(const item of items){
    const p=sceneryPose(item,v,dt,snap);
    if(!p)continue;
    if(v.stage){p.horizontal=Math.cos(v.stage.yaw);p.slope=Math.sin(v.stage.yaw)*v.stage.elevation;}
    else if(item.kind==='tree'||item.kind==='pine')p.shear+=.013*p.lift*Math.sin(time*1.06+item.id);
    const opacity=nearby=>mountainOpacity(p.x,p.y,p.w/2,p.h*p.rise,nearby,p.shear/p.rise,p.depth);
    p.alpha=opacity(targets);
    if(p.ridge && p.alpha<1)p.covered=targets.map(t=>({...t,alpha:opacity([t])})).filter(t=>t.alpha<1);
    if(sheets){
      p.sheet=sheets.get(item.kind);
      if(p.sheet===undefined){item.motion=null;continue;}
      p.variant=item.id%4;
    }
    if(!p.sheet)p.paper=sprite(item.kind,item.id);
    p.distant=Math.abs(p.y-v.cart[1])>v.h*.38;
    p.textureKey=item.kind+':'+(item.id%4)+':'+p.distant;
    list.push(p);
  }
  if(render3d){
    render3d(list,printSurface);
    drawCar();
    return list.filter(p=>p.ridge && p.alpha<.98).length;
  }
  for(const p of list){
    paintPaper(g,p,true);
    if(p.mark && p.lift>.1){
      // 纸脚的背胶舌压在原折痕上，影子绕同一条底边转动。
      g.save();g.translate(p.x,p.y);g.transform(.98,.085,0,1,0,0);
      g.globalAlpha=.85*p.lift;
      face(g,[[-p.w*.19,-1],[p.w*.20,-1],[p.w*.24,2.6],[-p.w*.15,2.6]],'#e6d8b4','#97846c',.65);
      stroke(g,-p.w*.18,.2,p.w*.19,.2,'#76634e',.85);
      g.restore();
    }
  }
  list.sort((a,b)=>a.depth-b.depth);
  const raised=[];
  for(const p of list){
    if(p.mark && (p.near || p.fold>.05))raised.push(p);
    else paintPaper(g,p,false,time);
  }
  // 立起的景点完整露出，贴地时重新参与地面的深度排序。
  for(const p of raised)paintPaper(g,p,false,time);
  // 临海弯道仍可能与近处屋檐重合。布景按深度淡化后再画车船，保留行车轮廓。
  drawCar();
  return list.filter(p=>p.ridge && p.alpha<.98).length;
}
