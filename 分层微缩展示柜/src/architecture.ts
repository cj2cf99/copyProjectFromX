import * as T from 'three';
import { Part, V, card, interp, lerp, surface } from './craft';
import { M } from './materials';
import { lightAt } from './optics';

export function lantern(p:Part,x:number,y:number,z:number,r:number,apricot=false) {
  const m=apricot?M.amber:M.lamp;
  lightAt(p.root,[x,y,z],r*8.3,apricot?.981:.974,apricot?.94:.30);
  p.rod(M.darkWood,[x,y+r*1.63,z],[x,y+r*.8,z],r*.045,5);
  p.ball(m,[x,y,z],[r,r*1.04,r]);
  for(const s of [-1,1]) {
    p.cyl(M.brass,x,y+s*r*.91,z,r*.56,r*.16,10);
    p.cyl(M.gold,x,y+s*r*.78,z,r*.67,r*.055,10);
  }
  p.cyl(M.crimson,x,y-r*1.35,z,r*.11,r*.58,6,.53);
}
function rectangle(x:number,z:number,w:number,d:number):V[]{
  return [[x-w/2,0,z-d/2],[x+w/2,0,z-d/2],[x+w/2,0,z+d/2],[x-w/2,0,z+d/2]];
}

/** 屋面的瓦垄沿弯曲坡线铺设，翼角和正脊使用独立的收分曲线。 */
export function roof(p:Part,outer:V[],inner:V[],y:number,rise:number,lift:number,spacing:number,glazed=false) {
  const count=outer.length;
  const fine=new Part(p.root);fine.root.userData.roofDetail=true;
  fine.root.userData.center=new T.Vector3(outer.reduce((s,a)=>s+a[0],0)/count,y+rise/2,outer.reduce((s,a)=>s+a[2],0)/count);
  for(let k=0;k<count;k++) {
    const next=(k+1)%count;
    const sample=(u:number,t:number):V=>{
      const a=interp(inner[k],inner[next],u), b=interp(outer[k],outer[next],u);
      const curl=lift*Math.pow(Math.abs(2*u-1),3.2)*t*t;
      return [lerp(a[0],b[0],t),y+rise*Math.pow(1-t,1.82)+curl,lerp(a[2],b[2],t)];
    };
    p.put(surface(12,7,sample),glazed?M.greenGlaze:M.roof);
    p.put(surface(12,2,(u,t)=>{const a=sample(u,t);a[1]-=.075;return a;},true),M.soffit);
    const edge=(u:number,h:number):V=>{const v=sample(u,1);v[1]+=h;return v;};
    p.put(surface(14,1,(u,v)=>edge(u,-.02-v*.125)),M.darkWood);
    for(let i=0;i<12;i++) {
      p.rod(M.brass,edge(i/12,-.075),edge((i+1)/12,-.075),spacing*.16,6);
    }
    const width=Math.hypot(outer[k][0]-outer[next][0],outer[k][2]-outer[next][2]);
    const n=Math.max(5,Math.round(width/spacing));
    for(let i=0;i<n;i++) {
      const u=(i+.5)/n;
      const rolls=i%5===0?p:fine;
      for(let j=0;j<5;j++){
        const a=sample(u,j/5), b=sample(u,(j+1)/5);
        a[1]+=.012;b[1]+=.012;
        rolls.rod(glazed?M.greenRoll:i%5===0?M.ridge:M.tile,a,b,spacing*(.17+.075*(j/4)),7);
      }
      const v=sample(u,1);
      if(glazed){
        const dx=outer[next][0]-outer[k][0],dz=outer[next][2]-outer[k][2];
        const nx=dz/width,nz=-dx/width;
        fine.rod(M.greenRoll,v,[v[0]+nx*.055,v[1]-.012,v[2]+nz*.055],spacing*.28,10);
        const drip=edge((i+1)/n,-.018);
        fine.cyl(M.greenGlaze,drip[0],drip[1]-.042,drip[2],spacing*.25,.082,4,.14);
      }else fine.ball(M.ridge,v,[spacing*.29,spacing*.25,spacing*.29]);
    }
    const hip:V[]=[];
    for(let j=0;j<9;j++){const v=sample(0,j/8);v[1]+=.052;hip.push(v);}
    p.line(glazed?M.greenRoll:M.ridge,hip,spacing*.57,9);
    const tip=outer[k], base=inner[k];
    const dx=tip[0]-base[0],dz=tip[2]-base[2],norm=Math.hypot(dx,dz)||1;
    const points:V[]=[];
    for(let j=0;j<6;j++){
      const t=j/5;
      points.push([tip[0]+dx/norm*lift*.67*t,y+lift+.052+lift*(t*t*.78),tip[2]+dz/norm*lift*.67*t]);
      if(j) p.rod(M.brass,points[j-1],points[j],spacing*(.55-.065*j),7,.80);
    }
    p.ball(M.gold,points[5],[spacing*.19,spacing*.32,spacing*.19]);
  }
  fine.finish();
}
export function hipRoof(p:Part,x:number,z:number,w:number,d:number,y:number,h:number,small=false) {
  roof(p,rectangle(x,z,w,d),rectangle(x,z,w*.58,d*.055),y,h,Math.min(h*.52,d*.12),small?.125:.157);
  p.rod(M.ridge,[x-w*.30,y+h+.028,z],[x+w*.30,y+h+.028,z],small?.045:.077,9);
  for(const s of [-1,1]){
    p.rod(M.brass,[x+s*w*.282,y+h,z],[x+s*w*.332,y+h*1.26,z],small?.045:.07,8,.3);
  }
}
export function shop(p:Part,x:number,z:number,w:number,d:number,y:number,label:T.Material,ry=0) {
  const sub=new Part(p.root);sub.root.position.set(x,y,z);sub.root.rotation.y=ry;
  sub.box(M.stone,0,.08,0,w+.20,.16,d+.20);
  sub.box(M.timber,0,.19,0,w,.12,d);
  const front=d*.5;
  sub.box(M.darkWood,0,.79,-d*.15,w,1.12,d*.62);
  for(const side of [-1,1]){
    const frameX=side*(w*.5+.007),midZ=-d*.15;
    sub.box(M.silk,frameX,.85,midZ,.039,.64,d*.46);
    for(const h of [.50,.57,1.10,1.19])sub.box(M.lacquer,frameX+side*.024,h,midZ,.052,.036,d*.50);
    for(let j=-2;j<=2;j++)sub.box(M.darkWood,frameX+side*.029,.84,midZ+j*d*.092,.053,.67,.029);
    sub.box(M.frieze,frameX,1.33,midZ,.07,.17,d*.62);
  }
  const bays=w>2.7?4:3;
  for(let i=0;i<bays;i++){
    const bx=-w*.5+w*(i+.5)/bays;
    sub.box(M.silk,bx,.85,-d*.15+.33*d,w/bays*.85,.72,.045);
    for(let j=-1;j<=1;j++)sub.box(M.darkWood,bx+j*w/bays*.205,.86,-d*.15+.36*d,.027,.76,.037);
    for(const h of [.62,1.05])sub.box(M.lacquer,bx,h,-d*.15+.37*d,w/bays*.89,.035,.039);
    lantern(sub,bx,1.29,front,.114,i%2===1);
  }
  for(let j=0;j<=bays;j++)for(const zc of [-front,front]){
    const bx=-w*.5+w*j/bays;
    sub.cyl(M.vermilion,bx,.87,zc,.061,1.43,9);
    sub.cyl(M.limestone,bx,.27,zc,.093,.12,10);
    sub.box(M.frieze,bx,1.45,zc,.22,.14,.19);
  }
  sub.box(M.frieze,0,1.52,front,w+.14,.18,.13);
  sub.box(M.gold,0,1.63,front,w+.18,.032,.16);
  hipRoof(sub,0,0,w+.67,d+.63,1.67,.69);
  sub.box(M.timber,0,.54,front-.15,w*.72,.46,.23);
  sub.box(M.gold,0,.78,front-.15,w*.75,.034,.26);
  for(let j=0;j<5;j++){
    const bx=(j-2)*w*.124;
    sub.ball(j%2?M.jade:M.amber,[bx,.84,front-.15],[.077,.076,.077]);
    sub.cyl(M.brass,bx,.902,front-.15,.038,.034,8);
  }
  const bx=-w*.5+.12;
  sub.rod(M.gold,[bx-.19,1.56,front+.20],[bx+.22,1.56,front+.20],.026);
  sub.put(card,label,[bx,1.00,front+.22],[.34,.99,1]);
  sub.finish();
  return sub.root;
}

