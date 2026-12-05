// 纸人使用自己的手势与道具。坐标与景物印版相同，脚底固定在所服务的柜台、步道或船上。
const visitors = {
  asakusa: ['bow', 36, 93, 1],
  marunouchi: ['commute', 108, 95, -1],
  hamarikyu: ['tend', 33, 96, 1],
  yokohama: ['camera', 52, 96, 1],
  kamakura: ['bow', 75, 94, 1],
  enoshima: ['surf', 35, 99, 1],
  kinomiya: ['look', 113, 94, -1],
  genbei: ['step', 72, 90, 1],
  numazu: ['fish', 34, 93, 1],
  imou: ['look', 45, 93, 1],
  osu: ['shop', 91, 94, -1],
  nagoya: ['look', 30, 94, 1],
  yanagase: ['shop', 123, 92, -1],
  ukai: ['line', 76, 75, 1],
  yoro: ['step', 118, 97, -1],
  hikone: ['camera', 30, 97, 1],
  lacollina: ['cake', 44, 94, 1],
  otsu: ['look', 30, 94, 1],
  kiyomizu: ['look', 88, 66, 1],
  nishiki: ['skewer', 120, 94, -1],
  arashiyama: ['camera', 93, 96, -1],
  minoh: ['camera', 32, 97, 1],
  osakacastle: ['look', 28, 96, 1],
  dotonbori: ['takoyaki', 118, 96, -1],
  maya: ['camera', 37, 93, 1],
  harborland: ['carry', 33, 97, 1],
  himeji: ['camera', 118, 96, -1],
  korakuen: ['plant', 38, 91, 1],
  kurashiki: ['boat', 74, 101, 1],
  kojima: ['sew', 113, 96, -1],
  onomichi: ['camera', 117, 54, -1],
  okonomimura: ['serve', 37, 92, 1],
  itsukushima: ['bow', 110, 89, -1],
  kintai: ['step', 75, 56, 1],
  akiyoshi: ['look', 34, 92, 1],
  karato: ['fish', 45, 94, 1],
  mojiko: ['commute', 48, 96, 1],
  nakasu: ['noodles', 93, 95, -1],
  tosu: ['scarf', 85, 89, 1],
  mitarai: ['step', 114, 97, -1],
  yoshinogari: ['rice', 85, 96, -1],
  kora: ['look', 29, 95, 1],
  kumamotojo: ['look', 120, 96, -1],
  suizenji: ['camera', 32, 95, 1],
  yatsushiro: ['wave', 93, 96, -1],
  izumi: ['sweep', 107, 96, -1],
  sakurajima: ['step', 90, 95, -1],
  tenmonkan: ['commute', 122, 94, -1]
};
const trades = {
  carry:['carry',62,88,1], lantern:['lantern',52,94,1], shrimp:['rake',78,91,-1],
  mochi:['mochi',57,93,1], nori:['net',60,89,1], irrigate:['gate',65,91,1],
  pass:['carry',62,89,1], weir:['gate',65,91,1], creek:['dredge',58,90,1],
  confluence:['boat',71,78,1], ferry:['boat',71,78,1],
  reeds:['bind',65,91,1], octopus:['haul',66,77,1],
  pottery:['pot',58,91,1], camera:['camera',103,94,-1], brew:['brew',63,91,1],
  industry:['boat',47,90,1], coal:['boat',49,83,1], rice:['rice',62,89,1],
  sail:['line',59,80,1], rope:['rope',61,93,1]
};
const names = {
  bow:'看旅人行礼', commute:'跟着旅人走', tend:'看园丁修枝', camera:'举起相机',
  surf:'让冲浪者转板', look:'循着手势望去', step:'看踏脚的位置', fish:'接过一尾鱼',
  shop:'接过纸袋', line:'看船工收绳', cake:'尝一口年轮蛋糕', skewer:'尝一口串食',
  takoyaki:'挑起一颗章鱼烧', carry:'挑起行囊', plant:'看看田间劳作', boat:'撑一下船篙',
  sew:'翻起裤脚走针', serve:'接过热食', noodles:'挑起一筷面', scarf:'举起球迷围巾',
  rice:'扶一把米俵', wave:'挥手打招呼', sweep:'扫过门前的石路', lantern:'展开折叠提灯',
  mochi:'蘸一团黄豆粉', gate:'提起木闸板', dredge:'清一铲沟泥',
  rake:'翻开晒场的樱虾', net:'提起海苔网', bind:'扎起一束芦苇', haul:'提起章鱼壶',
  pot:'转动陶坯', brew:'翻动一捧蒸米', rope:'一起拉紧大绳'
};
function cast(spot){return spot.wayside?trades[spot.art]:visitors[spot.id];}
export function actionName(spot){return spot.id==='okonomimura'?'用小铲分一角饼':names[cast(spot)[0]];}
const dark='#36494a', skin='#e0ac7d', indigo='#406477', red='#ac5140', straw='#caaa70';
function stroke(c,x,y,xx,yy,col,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
function ellipse(c,x,y,rx,ry,col){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();
}
function shape(c,pts,col){
  c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fillStyle=col;c.fill();
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
const walking=new Set(['commute','carry','step','shop','sweep']);
const work=new Set(['tend','fish','line','carry','plant','boat','sew','serve','mochi','gate','dredge','rice','sweep','lantern','rake','net','bind','haul','pot','brew','rope']);
export function drawFigure(c,action,t,x,y,facing=1,size=1){
  const lift=(1-Math.cos(t*2.8))*.5,step=Math.sin(t*3),walk=walking.has(action);
  const crouch=action==='surf'?3+lift*3:action==='bow'?lift*3:['rake','plant','pot','rope'].includes(action)?2+lift*2:0;
  const lean=action==='surf'||action==='rope'?lift*4:action==='bow'?lift*4:0;
  const coat=work.has(action)?indigo:action==='surf'||action==='scarf'?red:'#ab724b';
  c.save();c.translate(x,y);c.scale(facing*size,size);c.lineJoin='round';c.lineCap='round';
  ellipse(c,1,1,8.5,1.6,'#4a453133');
  if(action==='surf'){
    shape(c,[-16,1,-8,0,15,-2,20,-5,17,0,4,3,-12,4], '#d39a54');
    stroke(c,-14,5,-20,6,'#e8efe1',1.6);stroke(c,-12,7,-6,6,'#8fbcba',1.4);
  }
  const stride=walk?step*3:0;
  stroke(c,-2,-10+crouch,-4-stride,0,dark,3.9);stroke(c,2,-10+crouch,5+stride,0,'#506261',3.8);
  stroke(c,-4-stride,0,-2-stride,0,'#614f40',2);stroke(c,5+stride,0,7+stride,0,'#614f40',2);
  c.translate(lean,crouch);
  shape(c,[-4,-22,3,-23,5,-18,5,-9,-5,-8,-6,-15],coat);
  shape(c,[-4,-22,0,-20,3,-22,1,-17], '#dfd8b8');
  stroke(c,-4,-11,4,-12,work.has(action)?'#a99372':'#775f4e',1.3);
  ellipse(c,0,-26,4.2,4.8,skin);shape(c,[1,-27,5,-26,6,-24,2,-24],skin);
  if(['rake','plant','net','boat','rice','carry'].includes(action)){
    shape(c,[-8,-27,-2,-33,2,-33,8,-28,2,-27],straw);stroke(c,-7,-27,7,-28,'#806942',1.2);
  }else{
    shape(c,[-4,-24,-5,-28,-2,-31,3,-31,5,-28,1,-27,-2,-27,-2,-23],dark);
    if(work.has(action))stroke(c,-4,-28,4,-28,'#e8d8b7',1.7);
  }
  const eyeY=-26+Number(action==='bow')*lift;ellipse(c,2.6,eyeY,.52,.55,dark);
  let hx=7,hy=-17,otherX=-4,otherY=-12;
  if(['camera','look','wave','scarf'].includes(action)){hx=5+lift*2;hy=-18-lift*8;otherX=action==='scarf'?-9:5;otherY=hy+2;}
  else if(['serve','fish','shop','cake','taste','savour','mochi','takoyaki','skewer','noodles'].includes(action)){hx=7+lift*7;hy=-15-lift*3;otherX=5;otherY=-14;}
  else if(action==='gate'||action==='dredge'){hx=9;hy=-15-lift*9;otherX=8;otherY=hy+5;}
  else if(['rake','boat','tend','plant','rope','line','sweep','haul','bind','net'].includes(action)){hx=7+lift*5;hy=-22+lift*7;otherX=4;otherY=-13;}
  else if(['sew','brew','pot','lantern','rice'].includes(action)){hx=7;hy=-17-lift*4;otherX=8+lift*2;otherY=-12;}
  else if(action==='surf'){hx=10;hy=-16+step*3;otherX=-10;otherY=-19-step*3;}
  else if(action==='bow'){hx=7;hy=-20;otherX=7;otherY=-19;}
  else if(action==='carry'){hx=5;hy=-22;otherX=-5;otherY=-12;}
  else if(walk){hx=4+step*3;hy=-13;otherX=-4-step*3;}
  stroke(c,-3,-20,otherX,otherY,coat,3.6);ellipse(c,otherX,otherY,1.5,1.5,skin);
  stroke(c,2,-20,hx,hy,coat,3.9);ellipse(c,hx,hy,1.7,1.6,skin);
  switch(action){
    case 'camera':
      rect(c,hx-1,hy-2,9,5,dark);ellipse(c,hx+5,hy+.3,2.1,2,'#bdc9b7');ellipse(c,hx+5,hy+.3,1.1,1.1,'#527786');
      if(lift>.94){stroke(c,hx+9,hy-2,hx+12,hy-5,'#fff0be',1.3);stroke(c,hx+10,hy,hx+14,hy,'#fff0be',1.2);}break;
    case 'look': stroke(c,hx,hy,hx+6,hy-2,skin,1.8);break;
    case 'commute': case 'shop':
      stroke(c,hx,hy,hx+1,hy+3,dark,1);rect(c,hx-2,hy+3,7,7,action==='shop'?'#dbac67':'#79584c');break;
    case 'lantern': {
      const h=5+lift*11;stroke(c,hx,hy,hx+1,hy+3,dark,1.2);
      rect(c,hx-3,hy+3,8,h,'#e9b663');for(let j=1;j<=4;j++)stroke(c,hx-3,hy+3+h*j/5,hx+5,hy+3+h*j/5,'#a26b46',.9);
      rect(c,hx-3,hy+2,8,2,dark);rect(c,hx-3,hy+3+h,8,2,dark);break;}
    case 'serve': case 'savour': {
      stroke(c,hx,hy,hx+4,hy-1,'#795339',1.7);
      shape(c,[hx+3,hy-2,hx+8,hy-4,hx+13,hy-2,hx+5,hy+1],'#bac5bd');
      shape(c,[hx+4,hy-3,hx+12,hy-6,hx+11,hy-2,hx+5,hy-1],'#aa633d');
      stroke(c,hx+5,hy-2,hx+11,hy-4,'#e2c789',1);ellipse(c,hx+8,hy-4,1,.7,'#718854');break;}
    case 'mochi': case 'taste': {
      ellipse(c,hx+4,hy,6.9,1.8,'#6e644e');ellipse(c,hx+3,hy-3,3.9,2.9,'#cc9c5b');ellipse(c,hx+7,hy-2,2.7,2.2,'#e5c988');break;}
    case 'gate': rect(c,hx-4,hy-1,9,12,'#9b7955');for(const i of [3,8])stroke(c,hx-4,hy+i,hx+5,hy+i,'#d1ad75',1.2);break;
    case 'dredge': stroke(c,hx-2,hy-7,hx+8,hy+15,straw,1.8);shape(c,[hx+6,hy+12,hx+11,hy+11,hx+13,hy+16,hx+9,hy+19],'#766d58');break;
    case 'fish': case 'cake': case 'takoyaki': case 'skewer': case 'noodles': {
      if(action==='fish'){ellipse(c,hx+4,hy-2,6.5,2.6,'#b5c7bd');shape(c,[hx+9,hy-2,hx+14,hy-5,hx+13,hy+1],'#63838a');ellipse(c,hx+1,hy-2,.7,.7,dark);}
      else if(action==='skewer'||action==='takoyaki'){stroke(c,hx,hy,hx+8,hy-8,straw,1.4);for(let i=1;i<4;i++)ellipse(c,hx+i*2,hy-i*2,2,2,'#c2804b');}
      else if(action==='noodles'){shape(c,[hx-5,hy,hx+5,hy,hx+3,hy+4,hx-3,hy+4],'#527e80');stroke(c,otherX,otherY-3,otherX+8,otherY-6,dark,1.1);stroke(c,hx+1,hy-1,otherX+5,otherY-5,'#e8c773',1);}
      else{stroke(c,hx-2,hy,hx+7,hy-1,'#ddd8bd',2.1);rect(c,hx+2,hy-5,7,4,action==='cake'?'#ca9351':'#bd8957');stroke(c,hx+2,hy-3,hx+9,hy-3,'#f0cf86',1);}break;}
    case 'carry': stroke(c,-14,-23,16,-24,'#a98251',2);for(const j of [-12,13]){stroke(c,j,-23,j,-15,dark,1);shape(c,[j-4,-15,j+4,-15,j+5,-9,j-4,-8],straw);}break;
    case 'boat': stroke(c,hx+2,hy-12,hx-5-lift*5,6,'#8c7147',2.1);break;
    case 'rake': case 'sweep': case 'plant': case 'tend': {
      const xx=hx+7+lift*4;stroke(c,hx,hy,xx,-1,'#986e48',1.7);
      if(action==='sweep'||action==='rake')for(let i=0;i<4;i++)stroke(c,xx-2,-4,xx-4+i*2,0,action==='rake'?'#715846':straw,1.1);
      else if(action==='plant')for(let i=0;i<3;i++)stroke(c,xx,-1,xx+i*2-2,-5-i,'#658251',1.2);break;}
    case 'haul': stroke(c,hx,hy,hx+1,hy+9-lift*3,'#795f43',1.2);ellipse(c,hx+1,hy+12-lift*3,4.5,5,'#aa6846');ellipse(c,hx+1,hy+9-lift*3,2.8,1.4,dark);break;
    case 'line': case 'rope': stroke(c,hx,hy,hx+18,hy+(action==='line'?8:0),straw,action==='rope'?4:1.1);break;
    case 'pot': case 'brew': ellipse(c,hx+3,-12,6,4,action==='pot'?'#a85e45':'#e4d5ac');ellipse(c,hx+3,-15,4.5,1.2,action==='pot'?'#644739':'#f7e9c9');break;
    case 'sew': shape(c,[hx-2,hy,hx+8,hy-1,hx+9,hy+5,hx-2,hy+7],'#486b81');stroke(c,hx+2,hy,hx+4+lift*2,hy-4,'#e3d5ac',.9);break;
    case 'net': case 'bind': for(let i=0;i<5;i++)stroke(c,hx+i,hy,hx+i-3,hy+11,action==='net'?'#446b55':straw,1.3);break;
    case 'rice': ellipse(c,hx+1,hy-1,6.8,4.5,straw);for(const i of [-2,3])stroke(c,hx+i,hy-5,hx+i+1,hy+3,'#816a49',.9);break;
    case 'scarf': stroke(c,otherX-1,otherY-2,hx+3,hy-2,'#447e98',3.6);stroke(c,hx+3,hy-2,hx+4,hy+3,'#e8d7a7',2.4);break;
  }
  c.restore();
}
export function drawCast(c,spot,t){
  const [action,x,y,face]=cast(spot);
  drawFigure(c,action,t,x,y,face,spot.wayside?1.19:1);
  if(spot.id==='okonomimura'||spot.id==='abekawa')drawFigure(c,spot.id==='abekawa'?'taste':'savour',t+.75,x+32,y+2,-1,.85);
  if(spot.id==='takase'){
    const roll=(1-Math.cos(t*2.8))*.5;
    drawFigure(c,'rice',t+.65,96,94,-1,.94);
    c.save();c.translate(70+roll*16,76+roll*6);c.rotate(roll*2.4);
    ellipse(c,0,0,4.7,4.4,straw);stroke(c,-1,-4,0,4,'#826849',1.1);c.restore();
  }
  if(spot.id==='sendairope')drawFigure(c,'rope',t+.24,107,93,-1,1.05);
}
