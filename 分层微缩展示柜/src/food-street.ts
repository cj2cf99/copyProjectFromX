import * as T from 'three';
import {Part,hoop,surface,tau,texture,type V} from './craft';
import {M} from './materials';
import {P,material,plaque} from './display';
import {lantern} from './architecture';
import {sodaBottle,sodaCounter} from './exhibit-art';
import {foodSamples,filledBun} from './food';

const linen=material(0xd4b58c,.94),indigo=material(0x50677d,.91);
const apron=material(0xe1c89f,.94),iron=material(0x494339,.81);
const dishes=['肉夹馍','凉皮','冰峰','羊肉泡馍','锅盔'];
const counters=[[-9.13,-3.39],[-6.96,-3.44],[-4.69,-3.86],[-2.60,-3.48],[-.39,-3.29]];
const cookingBoard=material(0xc59864,.90);
const bladeFace=material(0x88938e,.45,.34),sharpened=material(0xbcc5bb,.32,.48);
const workCloth=texture(192,192,c=>{
  c.fillStyle='#eadfc8';c.fillRect(0,0,192,192);
  for(let n=0;n<192;n+=3){
    c.fillStyle=n%2?'#b8a88e35':'#fff4de42';c.fillRect(0,n,192,1);
    c.fillStyle='#fff5df4a';c.fillRect(n,0,1,192);
  }
});
workCloth.wrapS=workCloth.wrapT=T.RepeatWrapping;workCloth.repeat.set(3,3);
apron.map=workCloth;indigo.map=workCloth;
const handSkin=material(0xcba38a,.91),knuckle=material(0xdab69b,.88),crease=material(0x9d735b,.94);
function cookHand(p:Part,at:V,holding:boolean){
  const q=new Part(p.root);q.root.position.fromArray(at);
  q.ball(handSkin,[0,.003,.006],[.044,.020,.044]);
  for(let j=0;j<4;j++){
    const across=(j-1.5)*.018,len=.044+.009*Math.sin((j+.30)*.86);
    const a:V=holding?[-.025,.006,across]:[.017,.003,across+.014];
    const b:V=holding?[-.041,-.012,across]:[.019+len,-.008,across+.022];
    const tip:V=holding?[-.019,-.029,across+.003]:[.024+len,-.027,across+.020];
    q.rod(handSkin,a,b,.010,10,.94);q.ball(knuckle,b,[.010,.009,.010]);q.rod(handSkin,b,tip,.009,9,.74);
  }
  q.rod(knuckle,[.018,.012,-.017],[.042,.004,.015],.014,10,.75);
  q.rod(handSkin,[.042,.004,.015],[.026,-.012,.038],.011,9,.70);
  q.line(crease,[[-.016,.020,-.021],[.003,.023,-.012],[.012,.022,-.005]],.0015,6);
  q.finish();
}

function trestle(p:Part,x:number,z:number,w:number,d:number,paint:T.Material){
  p.box(M.wheelWood,x,1.165,z,w,.122,d);
  for(const side of [-1,1]){
    const xx=x+side*(w/2-.13);
    for(const end of [-1,1])p.rod(M.timber,[xx+side*.038,.042,z+end*(d/2-.03)],[xx,.99,z+end*(d/2-.14)],.062,6);
    p.box(M.timber,xx,.41,z,.09,.10,d-.12);
  }
  p.box(M.timber,x,.41,z,w-.24,.086,.095);
  p.box(paint,x,1.014,z+d/2-.048,w-.13,.19,.07);
}
function awning(p:Part,x:number,z:number,w:number){
  // 布棚只覆盖切配台，前沿挑空，后面留出能走进去的工作道。
  const back=z-.84,front=z+.40;
  for(const s of [-1,1]){
    const xx=x+s*(w/2-.12);
    p.cyl(M.timber,xx,1.39,back,.049,2.70,9);p.cyl(M.stone,xx,.14,back,.111,.23,9);
    p.rod(M.timber,[xx,2.69,back],[xx,2.44,front],.040,8);
    p.rod(M.timber,[xx,2.14,back],[xx,2.51,front-.33],.031,8);
  }
  for(let i=0;i<8;i++){
    const at=(u:number,v:number):V=>[x-w/2+w*(i+u)/8,2.70-.25*v-.060*Math.sin(v*Math.PI),back+v*(front-back)];
    const m=i%2?linen:P.teal;p.put(surface(1,8,at),m);p.put(surface(1,8,at,true),m);
    p.put(surface(8,1,(u,v)=>{const pos=at(u,1);pos[1]-=v*(.070+.05*Math.sin(u*Math.PI));return pos;},true),m);
  }
  lantern(p,x-w*.43,2.22,front-.06,.123,true);
  plaque(p,'百味长安',x,2.54,front+.045,1.02,.21);
}
type Trade='切馍'|'递瓶'|'翻饼';
function cook(parent:T.Group,trade:Trade,x:number,z:number,yaw:number){
  const figure=new Part(parent),shirt=trade==='切馍'?indigo:trade==='递瓶'?P.teal:P.fabric;
  figure.root.name=trade+'摊主';figure.root.position.set(x,.035,z);figure.root.rotation.y=yaw;figure.root.scale.setScalar(.90);
  const f=figure;
  for(const side of [-1,1]){
    const footZ=side*.066;
    f.rod(P.charcoal,[side*.122,.10,footZ],[side*.083,.82,.008],.087,9,1.12);
    f.ball(M.darkWood,[side*.123,.066,footZ+.050],[.092,.061,.154]);
  }
  const profile=[[.208,0],[.234,.051],[.184,.40],[.225,.64],[.179,.71],[.083,.746]];
  const coat=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),16);
  f.put(coat,shirt,[0,.72,0],[1,1,.77],[.099,0,0]);
  // 围裙正面、背后的腰结和帽巾随身体朝向食案，背面也有可读的工装轮廓。
  f.put(surface(10,6,(u,v)=>{const a=(u-.5)*(1.56+.58*v),r=.158+.079*v;
    return [r*Math.sin(a),1.39-.64*v,.107+r*.92*Math.cos(a)+.012*Math.sin(3*Math.PI*u)*v];},true),apron);
  f.line(linen,[[-.105,1.39,.135],[-.086,1.46,.035],[0,1.47,-.074],[.089,1.45,.017],[.112,1.39,.14]],.015,6);
  f.put(hoop(.192,.016,24),linen,[0,1.075,.012],[1,.83,1],[Math.PI/2,0,0]);
  f.line(linen,[[0,1.08,-.146],[-.052,1.11,-.178],[-.079,1.04,-.174],[-.035,1.07,-.171],[.04,.93,-.17]],.014,5);
  f.cyl(M.skin,0,1.455,.075,.078,.145,12);
  const head=new Part(f.root);head.root.position.set(0,1.60,.087);head.root.rotation.set(.17,trade==='递瓶'?-.24:.12,0);
  head.ball(M.skin,[0,0,0],[.139,.169,.129]);
  head.ball(M.hair,[0,.076,-.015],[.143,.105,.128]);
  for(const s of [-1,1]){
    head.ball(M.skin,[s*.132,-.005,0],[.029,.043,.026]);
    head.line(M.hair,[[s*.024,.017,.124],[s*.049,.022,.122],[s*.080,.013,.108]],.0048,7);
    head.ball(P.ink,[s*.052,-.006,.122],[.013,.008,.005]);
  }
  head.ball(M.skin,[0,-.031,.128],[.027,.035,.032]);
  head.rod(M.rosewood,[-.029,-.077,.109],[.029,-.081,.109],.005,6);
  const cap=trade==='切馍'?linen:trade==='递瓶'?indigo:apron;
  head.ball(cap,[0,.119,-.020],[.151,.087,.136]);
  head.cyl(cap,0,.072,-.013,.143,.047,16);
  if(trade==='递瓶')head.ball(M.hair,[0,.040,-.132],[.066,.071,.062]);
  else head.put(new T.SphereGeometry(1,10,6),cap,[.088,.036,-.109],[.053,.080,.027],[0,0,-.40]);
  head.finish();
  const elbow:V=[.225,1.145,.177],wrist:V=[-.047,.015,.31];
  f.rod(shirt,[.155,1.37,.067],elbow,.085,10,.77);
  const hand=new Part(f.root);hand.root.name=trade+'的前臂';hand.root.userData.moving=true;hand.root.position.fromArray(elbow);
  hand.rod(shirt,[0,0,0],[-.031,.03,.16],.073,9,.85);
  hand.rod(handSkin,[-.031,.03,.16],wrist,.042,14,.72);
  cookHand(hand,wrist,true);
  const leftElbow:V=[-.226,1.11,.13],leftHand:V=trade==='切馍'?[-.024,1.085,.553]:[-.092,1.075,.452];
  f.rod(shirt,[-.157,1.38,.083],leftElbow,.088,10,.76);
  f.rod(shirt,leftElbow,[-.167,1.225,.292],.072,9,.86);
  f.rod(handSkin,[-.167,1.225,.292],leftHand,.040,14,.76);
  cookHand(f,leftHand,false);
  const [wx,wy,wz]=wrist;
  if(trade==='切馍'){
    hand.rod(M.darkWood,[wx,wy,wz-.055],[wx,wy,wz+.075],.022,14);
    hand.rod(M.brass,[wx,wy,wz+.061],[wx,wy,wz+.077],.0225,14);
    hand.box(bladeFace,wx,wy-.054,wz+.12,.014,.098,.184);
    for(const side of [-1,1])hand.put(surface(1,1,(u,v)=>[wx+side*(.0075-.0065*v),wy-.102-.013*v,wz+.028+.184*u],side<0),sharpened);
    f.box(cookingBoard,.05,.987,.57,.55,.045,.28);
    filledBun(f,.085,1.011,.58,.40,-.45);
  }else if(trade==='递瓶'){
    const bottle=new Part(hand.root);bottle.root.position.set(wx-.031,wy-.10,wz+.015);bottle.root.scale.setScalar(.39);
    sodaBottle(bottle,0,0,0);bottle.finish();
  }else{
    hand.rod(M.wheelWood,[wx,wy+.015,wz-.058],[wx,wy-.118,wz+.26],.019,8);
    hand.ball(iron,[wx,wy-.123,wz+.27],[.062,.012,.084]);
  }
  hand.finish();f.finish();
  return(t:number)=>{
    if(trade==='递瓶')hand.root.rotation.y=-.19+.18*Math.sin(.90*t);
    else hand.root.rotation.x=trade==='切馍'?-.36*(.5+.5*Math.cos(3.2*t)):-.18-.17*Math.sin(1.55*t);
  };
}
export function foodStreet(parent:T.Group){
  const p=new Part(parent),tableHeight=.90;
  p.root.scale.y=tableHeight/1.226;
  const [bread,cold,drinks,soup,oven]=counters;
  trestle(p,bread[0],bread[1],2.03,1.10,P.teal);
  trestle(p,cold[0],cold[1],1.87,.97,P.teal);
  // 构件与手在同一比例下取景：碗放在席上，筷搭在筷枕上，调味罐靠近取餐口。
  const props=new Part(parent);
  for(const i of [0,1,3]){
    const [x,z]=counters[i];props.box(i===0?cookingBoard:linen,x,.897,z+.11,i===0?.74:.92,.009,.47);
    if(i===0)continue;
    props.box(P.teal,x+.49,.918,z+.09,.06,.034,.12);
    for(const k of [-1,1])props.rod(M.wheelWood,[x+.39,.918,z+.03+k*.018],[x+.62,.94,z+.16+k*.018],.008,7,.65);
    props.cyl(i===1?P.terracotta:indigo,x-.56,.974,z-.12,.082,.14,20,.88);
    props.cyl(i===1?P.fabric:M.bronze,x-.56,1.046,z-.12,.074,.012,20);
    props.rod(M.wheelWood,[x-.56,1.044,z-.11],[x-.62,1.15,z-.16],.011,7);
  }
  props.finish();
  const canopy=new Part(parent);canopy.root.scale.y=.84;awning(canopy,-8.05,-3.52,4.19);canopy.finish();
  const [cx,cz]=drinks;
  p.box(P.teal,cx,.75,cz,1.72,.78,.86);p.box(M.wheelWood,cx,1.166,cz,1.95,.122,1.19);
  for(const side of [-1,1]){
    const x=cx+side*.61;
    p.put(hoop(.265,.038,22),M.iron,[x,.30,cz+.36]);
    for(let k=0;k<5;k++){const a=k*Math.PI/5;p.rod(M.wheelWood,[x+.25*Math.cos(a),.30+.25*Math.sin(a),cz+.36],[x-.25*Math.cos(a),.30-.25*Math.sin(a),cz+.36],.017,6);}
    p.box(M.brass,x,.73,cz+.438,.03,.71,.014);
  }
  trestle(p,soup[0],soup[1],1.92,1.05,P.fabric);
  const [ox,oz]=oven;
  p.cyl(M.blocks,ox,.54,oz,.67,1.02,32,.96);p.cyl(P.terracotta,ox,1.05,oz,.74,.13,32);
  p.put(new T.LatheGeometry([[.76,0],[.89,.035],[.92,.09],[.87,.115],[.63,.117]].map(([r,h])=>new T.Vector2(r,h)),36),iron,[ox,1.108,oz],[1,1,.76]);
  p.cyl(iron,ox,1.199,oz,.88,.043,36);
  // 炉身开口、火床和炉旁短案使东端从侧后也能认成烤炉。
  p.box(M.vault,ox,.38,oz+.635,.43,.30,.073);
  for(const s of [-1,1])p.box(M.rosewood,ox+s*.215,.38,oz+.65,.053,.35,.069);
  p.box(P.terracotta,ox,.56,oz+.642,.52,.072,.10);
  for(let j=0;j<4;j++)p.rod(j%2?P.copper:M.darkWood,[ox-.16+j*.095,.265,oz+.69],[ox-.12+j*.095,.283,oz+.56],.028,6);
  for(const [i,[x,z]] of counters.entries()){
    const size=[.42,.53,.36,.58,.83][i],samples=new Part(parent);
    samples.root.position.set(x,tableHeight-1.226*size,z+.08);
    samples.root.scale.setScalar(size);
    if(i===2)sodaCounter(samples,0,0);else foodSamples(samples,i,0,0);
    samples.finish();
    const front=i===2?.63:i===4?.88:.57;
    plaque(p,dishes[i],x,.985,z+front,i===2?.60:.77,.19,i>2?'#803e32':'#315c54','#ffe1ac');
  }
  p.finish();
  const staff=[cook(parent,'切馍',-9.51,-4.17,.48),cook(parent,'递瓶',-5.70,-4.08,1.31),cook(parent,'翻饼',.59,-3.44,-1.40)];
  return(t:number)=>staff.forEach(work=>work(t));
}
