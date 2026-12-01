import * as T from 'three';
import { Part,card,texture,hoop,tau,surface,rng } from './craft';
import { M,slab,bannerMaterial } from './materials';
import { P,plaque,roundel,postLamp,tierDeck,floorTiles } from './display';
import { lantern } from './architecture';
import { person,seatSpectator } from './people';
import { liftX,liftZ } from './landmarks';
import { museumPanel } from './murals';
import { halfW,halfD,galleryShift,bath,shaftHole } from './plan';
import { sodaCounter } from './exhibit-art';
import { foodSamples } from './food';
import { wardrobe } from './wardrobe';
import { craftHalls } from './craft-halls';
import { bathTableau } from './bath';

const wallArt=texture(896,320,c=>{
  const r=rng(770);const g=c.createLinearGradient(0,0,0,320);g.addColorStop(0,'#233c47');g.addColorStop(1,'#8a9174');c.fillStyle=g;c.fillRect(0,0,896,320);
  c.fillStyle='#e1b775';c.beginPath();c.arc(670,76,30,0,tau);c.fill();
  for(let k=0;k<4;k++){
    const top=80+k*44;c.beginPath();c.moveTo(0,320);
    for(let x=0;x<=900;x+=3){const y=top+Math.sin(x*.011+k*1.8)*26+Math.cos(x*.027+k*2)*16+Math.sin(x*.057+k)*8;c.lineTo(x,y);}
    c.lineTo(896,320);c.fillStyle=['#788986','#617c74','#496961','#364f51'][k];c.fill();
  }
  c.lineWidth=1.5;for(let i=0;i<80;i++){const x=r()*900,y=144+r()*166;c.strokeStyle='rgba(234,199,137,.27)';c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+12,y-3,x+19,y+3,x+34,y);c.stroke();}
  c.fillStyle='#e5c88d';c.font='32px KaiTi, SimSun, serif';c.textAlign='center';for(const [k,ch] of [...'秦岭烟岚'].entries())c.fillText(ch,73,65+k*45);
  c.strokeStyle='#ca9955';c.lineWidth=5;c.strokeRect(7,7,882,306);c.lineWidth=1;c.strokeRect(15,15,866,290);
});
const scenery=new T.MeshStandardMaterial({map:wallArt,emissive:0xffffff,emissiveMap:wallArt,emissiveIntensity:.27});
const curtain=texture(256,256,c=>{
  const g=c.createLinearGradient(0,0,256,0);for(let i=0;i<=8;i++)g.addColorStop(i/8,i%2?'#bc423e':'#602c37');
  c.fillStyle=g;c.fillRect(0,0,256,256);c.strokeStyle='#e4ab62';c.lineWidth=3;c.strokeRect(8,8,240,240);
  c.lineWidth=2;for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=40+i*84,y=38+j*58;c.beginPath();c.moveTo(x-13,y);c.bezierCurveTo(x-5,y-16,x+16,y-10,x+13,y);c.bezierCurveTo(x+8,y+10,x-3,y+7,x-3,y);c.stroke();}
});
const brocade=new T.MeshStandardMaterial({map:curtain,emissive:0x694035,emissiveIntensity:.30,side:T.DoubleSide});
function operaHouse(p:Part,parent:T.Group){
  const x=.30,z=5.24,w=6.12;
  p.box(M.darkWood,x,.20,z,w,.40,3.0);p.box(M.gold,x,.416,z,w+.08,.048,3.07);
  p.box(M.wheelWood,x,.475,z,w,.075,2.99);
  for(const s of [-1,1]){
    p.box(M.rosewood,x+s*2.91,1.64,z-.12,.18,2.43,2.64);
    p.put(card,brocade,[x+s*2.67,1.88,z+1.28],[.52,2.03,1]);
    for(const zz of [-1.27,1.27]){
      p.cyl(M.vermilion,x+s*2.92,1.66,z+zz,.11,2.48,12);
      for(const y of [.58,.75,2.64])p.cyl(M.gold,x+s*2.92,y,z+zz,.128,.057,12);
    }
    p.put(card,bannerMaterial(s<0?'一声秦韵':'满座乡音',true),[x+s*2.89,1.54,z+1.40],[.31,1.26,1]);
  }
  p.box(M.darkWood,x,1.64,z-1.31,w,2.38,.16);
  p.put(card,scenery,[x,1.62,z-1.20],[5.68,2.04,1]);
  p.box(M.frieze,x,2.80,z+1.25,w+.19,.26,.21);
  p.box(M.gold,x,2.98,z+1.24,w+.29,.071,.30);
  p.box(M.rosewood,x,3.06,z+1.09,w+.43,.09,.61);
  for(let i=0;i<15;i++){const xx=x+(i-7)*.395;
    p.put(surface(7,1,(u,v)=>[xx+(u-.5)*.404,2.74-v*(.13+.11*Math.sin(Math.PI*u)),z+1.39]),brocade);
    p.cyl(M.gold,xx,2.51,z+1.395,.015,.07,6);
  }
  plaque(p,'秦 腔',x,2.95,z+1.41,1.62,.43,'#512d2d','#ffdb84');
  for(let i=0;i<7;i++){const xx=x+(i-3)*.74;
    p.box(M.frieze,xx,.26,z+1.512,.68,.24,.048);
    p.ball(P.honey,[xx,.505,z+1.46],[.068,.043,.053]);
  }
  // 花脸与旦角的水袖、翎子和靠旗保留各自的纸裁轮廓。
  person(parent,'opera',x-.59,.54,z+1.10,1.66,0);
  person(parent,'dan',x+1.03,.54,z+.91,1.59,1);
  person(parent,'musician',x-2.00,.53,z-.21,1.02,2);
  p.rod(M.brass,[x-2.40,.60,z+.08],[x-2.40,1.69,z+.08],.033);
  p.put(new T.CylinderGeometry(.27,.27,.047,26).rotateX(Math.PI/2),M.brass,[x-2.40,1.31,z+.08]);
  p.put(hoop(.18,.014,28),M.gold,[x-2.40,1.31,z+.116]);
  p.cyl(M.crimson,x-1.63,.72,z+.30,.27,.33,16);p.cyl(P.ivory,x-1.63,.90,z+.30,.27,.041,16);
  const sticks=[-1,1].map(side=>{const stick=new Part(parent);stick.root.userData.moving=true;
    stick.root.position.set(x-1.92+side*.09,1.12,z+.03);
    stick.rod(M.wheelWood,[0,0,0],[.27,-.14,.24+side*.07],.018,7);
    stick.finish();return stick.root;});
  for(const s of [-1,1]){lantern(p,x+s*2.43,2.44,z+1.13,.20,true);
    p.rod(M.brass,[x+s*2.30,.66,z-.75],[x+s*2.30,2.25,z-.75],.029);
  }
  for(const [dx,dz] of [[-1.91,2.13],[-.48,2.52],[1.05,2.16],[2.35,2.50]]){
    p.box(M.timber,x+dx,.30,z+dz,.68,.095,.39);
    for(const side of [-1,1])p.box(P.charcoal,x+dx+side*.25,.147,z+dz,.075,.29,.25);
    seatSpectator(parent,x+dx,z+dz+.068,x+.16,z+.30,Math.round((dx+2)*1.1));
    p.box(M.timber,x+dx,.57,z+dz+.19,.66,.112,.073);
    for(const s of [-1,1])p.box(M.darkWood,x+dx+s*.28,.43,z+dz+.19,.052,.37,.068);
  }
  return(t:number)=>sticks.forEach((stick,i)=>stick.rotation.x=-.33+.49*Math.cos(t*6.4+i*Math.PI));
}
function hotSpring(parent:T.Group){
  const x=bath.x,z=bath.z-galleryShift;
  bathTableau(parent,x,z,scenery);
  const steamTex=texture(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(230,248,230,.76)');g.addColorStop(.48,'rgba(213,239,229,.33)');g.addColorStop(1,'rgba(213,239,229,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});
  const mists=Array.from({length:10},()=>{const m=new T.SpriteMaterial({map:steamTex,transparent:true,depthWrite:false,opacity:.30});const s=new T.Sprite(m);parent.add(s);return s;});
  return(t:number)=>mists.forEach((s,i)=>{const f=(t*.24+i*.19)%1,a=i*2.4;
    s.position.set(x+Math.cos(a)*(1.32+.26*f)+.11*Math.sin(t*.57+a),bath.water+.09+.87*f,z+Math.sin(a)*.95);
    s.scale.set(.20+.57*f,.33+.78*f,1);s.material.opacity= .21*Math.sin(Math.PI*f);});
}
const dishes=['肉夹馍','凉皮','冰峰','羊肉泡馍','锅盔'];
function foodStall(p:Part,parent:T.Group,i:number,x:number,z:number){
  const w=1.84,color=[P.teal,M.crimson,P.jade,M.amber,M.vermilion][i];
  p.box(M.darkWood,x,.57,z,w,1.12,1.09);
  p.box(color,x,.59,z+.56,w-.075,.71,.05);
  p.box(M.wheelWood,x,1.16,z,w+.14,.13,1.23);
  for(const s of [-1,1])p.cyl(M.timber,x+s*.84,1.42,z-.38,.043,2.57,8);
  p.box(color,x,2.54,z,w+.14,.12,1.34);
  p.put(surface(12,2,(u,v)=>[x+(u-.5)*(w+.21),2.51-.25*v+.035*Math.cos(u*12*Math.PI),z-.62+1.36*v],true),color);
  plaque(p,dishes[i],x,2.28,z+.74,w-.06,.34,i%2?'#873d30':'#285650','#ffe0a3');
  lantern(p,x-.71,2.00,z+.56,.108,i%2===0);
  if(i===2){
    sodaCounter(p,x,z);
  }else foodSamples(p,i,x,z);
  person(parent,'merchant',x+.35, .04,z-.68,1.12,i);
}
export function buildGallery(world:T.Group){
  const base=new Part(world);tierDeck(base,0,1);
  const floor=floorTiles('#93816c','#8e7768','#60594f',6);
  const {x,z,rx,rz}=bath;
  const h=shaftHole;
  for(const [x0,x1,z0,z1] of [[-halfW,halfW,-halfD,h.z-h.rz],[-halfW,h.x-h.rx,h.z-h.rz,h.z+h.rz],
    [h.x+h.rx,halfW,h.z-h.rz,h.z+h.rz],[-halfW,halfW,h.z+h.rz,z-rz],
    [-halfW,halfW,z+rz,halfD],[-halfW,x-rx,z-rz,z+rz],[x+rx,halfW,z-rz,z+rz]])
    slab(base,(x0+x1)/2,.011,(z0+z1)/2,x1-x0,z1-z0,floor);
  base.finish();
  const crafts=craftHalls(world),parent=new T.Group();parent.position.z=galleryShift;world.add(parent);
  const p=new Part(parent);
  const ring=floorTiles('#c4ab87','#b6a184','#796d60',5);
  for(const [x,z,w,d] of [[0,7.91,27.7,1.91],[0,-6.76,27.7,1.64],[-13.02,.45,1.66,13.50],[13.02,.45,1.66,13.50]])slab(p,x,.026,z,w,d,ring);
  for(const z of [-7.66,-5.89,6.91,8.91])p.box(M.brass,0,.037,z,27.85,.022,.037);
  for(const x of [-13.91,-12.11,12.11,13.91])p.box(M.brass,x,.038,-.04,.039,.022,14.18);
  for(let i=0;i<5;i++)foodStall(p,parent,i,-8.90+2.09*i,-3.57);
  // 前排另设食案与食客，从全景剖面也能辨出饮食街。
  for(const zz of [1.32,4.89]){
    p.box(M.timber,-4.52,.72,zz,1.68,.13,.85);for(const x of [-5.15,-3.89])p.box(M.darkWood,x,.36,zz,.12,.72,.62);
    for(let j=-1;j<=1;j++){p.cyl(P.ivory,-4.53+j*.45,.84,zz,.15,.085,12,1.28);p.cyl(M.amber,-4.53+j*.45,.89,zz,.156,.021,12);}
    person(parent,'modern',-4.57,.04,zz+.82,.95,3);person(parent,'modern',-5.49,.04,zz-.18,.95,1);
  }
  const play=operaHouse(p,parent);wardrobe(p,parent,brocade);const steam=hotSpring(parent);
  // 后街形成连续的环廊，墙上是城门看得见的弧形展龛与旅图。
  for(let i=0;i<5;i++){
    const x=-10.75+i*5.38;
    p.box(M.darkWood,x,1.38,-8.94,4.91,2.64,.16);
    p.put(card,museumPanel(i),[x,1.43,-8.843],[4.64,2.20,1]);
    for(const s of [-1,1])p.cyl(M.vermilion,x+s*2.39,1.38,-8.72,.095,2.78,10);
    p.box(M.frieze,x,2.61,-8.72,4.98,.19,.17);
    for(const side of [-1,1]){
      p.box(M.brass,x+side*1.91,2.53,-8.66,.36,.055,.14);
      p.box(P.cream,x+side*1.91,2.492,-8.605,.30,.036,.036);
    }
  }
  // 后侧和两翼共用一条有檐的环廊，临镜的一边敞开看戏。
  for(const z of [-8.82,-6.89]){p.box(M.rosewood,0,2.96,z,27.8,.20,.19);p.box(M.brass,0,3.083,z,27.88,.035,.22);}
  for(let i=0;i<=12;i++){const x=-13.44+i*2.24;
    p.box(M.timber,x,2.99,-7.87,.097,.17,2.13);
    if(i%2===0){const post=x+(i===6?2.50:i===8?3.47:0);p.cyl(M.vermilion,post,1.48,-6.93,.071,2.96,9);p.cyl(M.limestone,post,.13,-6.93,.142,.26,10);
      for(const d of [-1,1])p.rod(M.jade,[post,2.60,-6.93],[post+.29*d,2.87,-6.93],.056,7);}
  }
  for(const side of [-1,1]){
    const x=side*13.17;
    for(const dx of [-.57,.57])p.box(M.timber,x+dx,2.76,.10,.12,.16,13.64);
    for(let j=0;j<10;j++){const z=-6.58+j*1.43;
      p.box(M.timber,x,2.83,z,1.39,.11,.105);
      if(j%3===0){p.cyl(M.vermilion,x+side*.57,1.40,z,.070,2.80,9);lantern(p,x,2.51,z,.12,j%2===0);}
    }
  }
  const cabinetX=6.39;
  for(let j=0;j<3;j++){
    const xx=cabinetX+j*2.02;p.box(P.teal,xx,.44,-3.56,1.54,.88,1.00);
    p.box(M.brass,xx,.90,-3.56,1.62,.06,1.06);
    p.put(new T.CylinderGeometry(.325,.325,.10,28).rotateX(Math.PI/2),j%2?P.terracotta:M.bronze,[xx,1.37,-3.54]);
    roundel(p,xx,1.37,-3.475,.26,M.gold);
    for(let k=0;k<(j===0?8:j===1?4:12);k++){
      const a=k*tau/(j===0?8:j===1?4:12);
      if(j===1){const arc:Array<[number,number,number]>=Array.from({length:13},(_,n)=>{const b=n*.40+a,r=.076*(1-n/18);
        return [xx+.14*Math.cos(a)+r*Math.cos(b),1.37+.14*Math.sin(a)+r*Math.sin(b),-3.426];});p.line(M.brass,arc,.013,6);}
      else p.put(new T.SphereGeometry(1,8,5),M.brass,[xx+.13*Math.sin(a),1.37+.13*Math.cos(a),-3.424],[j===0?.032:.017,.073,.014],[0,0,-a]);
    }
    plaque(p,['莲纹','云纹','葵纹'][j],xx,.52,-3.03,.63,.23);
  }
  plaque(p,'百味长安',-4.67,2.96,-4.49,2.38,.39);
  for(const [x,z] of [[-12.87,-.4],[-12.3,6.78],[3.94,-4.1],[4.72,5.75],[11.76,6.08],[-6.79,6.15]])postLamp(p,x,0,z,1.40);
  for(const [x,z,k] of [[-7,-1,3],[-3.72,-1.49,1],[1.60,-1.82,2],[5.50,-1.9,5],[7.20,-1.67,1],[11.54,.33,3],[-11.47,7.45,1],[-7.13,6.87,4],[4.9,7.85,2],[-4,-6.73,5],[3.19,-6.75,3],[12.61,-4.93,4],[-11.35,-4.79,2],[6.31,3.25,2]])person(parent,'modern',x,.04,z,.93,k);
  for(const x of [-13.96,13.96])for(const z of [-8.54,-.71,8.33]){
    p.box(M.darkWood,x,2.01,z,.21,4.02,.22);p.box(M.brass,x,.21,z,.31,.06,.32);
  }
  plaque(p,'换装 · 登城',liftX-1.12,1.59,liftZ-galleryShift+1.05,1.39,.31);
  p.finish();return(t:number)=>{play(t);steam(t);crafts(t);};
}
