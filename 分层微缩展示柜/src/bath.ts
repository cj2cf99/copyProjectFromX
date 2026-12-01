import * as T from 'three';
import { Part,card,surface,tau,type V } from './craft';
import { M } from './materials';
import { P,material,plaque } from './display';
import { lantern } from './architecture';
import { bath,backRest } from './plan';
import { figures } from './clay';

const ash=[0x929384,0xa0a190,0x939c91,0xa3a597,0x95998b].map(c=>{
  const m=M.blocks.clone();m.color.setHex(c);m.roughness=.84;return m;
});
const coping=material(0xa6a69a,.81),submerged=material(0x658b82,.70),plaster=material(0xd5b991);
const water=new T.MeshPhysicalMaterial({color:0x73b7ae,transparent:true,opacity:.48,depthWrite:false,roughness:.21,metalness:.05,clearcoat:.7,side:T.DoubleSide});
function edge(a:number,f:number,h:number):V{
  const r=1+.145*Math.cos(4*a);
  return [2.20*f*r*Math.cos(a),h,1.28*f*r*Math.sin(a)];
}
function rim(p:Part,outer:number,inner:number,y1:number,y2:number,n:number,offset:number){
  for(let j=0;j<n;j++){
    const from=(j+offset)*tau/n+.003,end=(j+1+offset)*tau/n-.003;
    const g=surface(9,1,(u,v)=>edge(from+(end-from)*u,outer+(inner-outer)*v,y1+(y2-y1)*v),true);
    p.put(g,ash[(j+Math.floor(offset*3))%ash.length]);
  }
}
export function bathTableau(parent:T.Group,x:number,z:number,scenery:T.Material){
  const p=new Part(parent);p.root.position.set(x,0,z);p.root.name='海棠汤室';
  // 展板已经开孔，房内地坪由矩形孔沿收至海棠花池口。
  p.put(surface(144,1,(u,v)=>{
    const a=tau*u,c=Math.cos(a),s=Math.sin(a),r=Math.min((bath.rx+.021)/Math.max(.0001,Math.abs(c)),(bath.rz+.021)/Math.max(.0001,Math.abs(s)));
    const inner=edge(a,1,bath.floor);return [inner[0]+(r*c-inner[0])*v,bath.floor,inner[2]+(r*s-inner[2])*v];
  }),coping);
  // 外券石、第一层池壁、内台、第二层池壁、池底真实错层。
  const layer:[number,number,number,number,number,number][]=[
    [1,.949,bath.floor,bath.floor,16,0],[.949,.935,bath.floor,bath.floor-.024,16,0],[.935,.924,bath.floor-.024,-.345,16,0],
    [.924,.772,-.345,-.351,16,0],[.772,.755,-.351,-.374,16,0],[.755,.716,-.374,-.88,8,0],
    [.716,.576,-.88,-.91,8,0],[.576,.552,-.91,bath.bottom,8,0],
  ];
  // 环面参数沿圆周和径向向内推进，石面的上表和内壁都朝向观者。
  for(const row of layer)rim(p,...row);
  p.put(surface(96,1,(u,v)=>edge(u*tau,.555*(1-v),bath.bottom),true),submerged);
  for(const side of [-1,1])for(let j=0;j<5;j++){const f=j/4,xx=side*(1.94-.82*f),yy=-.077-j*.22;
    p.box(ash[j],xx,yy-.079,.05,.30,.136,.65);
    p.put(surface(12,5,(u,v)=>[xx+side*(.16-.295*v),yy-.014*Math.sin(u*Math.PI)*v,.05+(u-.5)*.65],side<0),ash[j]);
    p.rod(M.stone,[xx-side*.137,yy-.016,-.277],[xx-side*.137,yy-.016,.377],.020,12);
  }
  p.cyl(M.bronze,0,bath.bottom+.052,0,.176,.086,28);p.cyl(P.night,0,bath.bottom+.099,0,.120,.016,28);
  // 水口低于最后一级石踏步，石座和陶管各有内沿，从斜上方可见管腔。
  const mouth=new T.LatheGeometry([[.30,0],[.30,.021],[.23,.052],[.171,.061],[.143,.050],[.143,.010]].map(([r,h])=>new T.Vector2(r,h)),40);
  p.put(mouth,submerged,[0,bath.bottom+.009,0]);
  for(let j=0;j<4;j++){const a=j*tau/4+.24;
    p.rod(submerged,[.26*Math.cos(a),bath.bottom+.014,.26*Math.sin(a)],[.51*Math.cos(a),bath.bottom+.014,.51*Math.sin(a)],.009,5);
  }
  for(let j=0;j<6;j++){const a=j*tau/6;p.cyl(M.brass,.150*Math.cos(a),bath.bottom+.10,.150*Math.sin(a),.011,.013,7);}
  // 后台顺着池壁形成坐榻，水下屈膝与后壁都有承托。
  const seatMat=material(0x77968b,.79);
  p.put(surface(32,8,(u,v)=>{const a=(u-.5)*Math.PI,r=.54+.023*Math.cos(4*a);
    return [.016+(r+.15)*Math.sin(a),-.835+.023*v,-.96+(.22+.52*v)*Math.cos(a)];},true),seatMat);
  p.put(surface(32,3,(u,v)=>{const a=(u-.5)*Math.PI;
    return [.016+(.69+.023*Math.cos(4*a))*Math.sin(a),-1.23+.419*v,-.96+.74*Math.cos(a)];}),seatMat);
  for(let j=0;j<9;j++){
    const x0=-1.12+j*2.24/9+.005,x1=x0+2.24/9-.01;
    const ledge=surface(7,12,(u,v)=>{const x=x0+(x1-x0)*u,{y,z}=backRest(x),a=v*Math.PI;
      return[x,y-.089+.089*Math.sin(a),z-.167*Math.cos(a)];},true);
    p.put(ledge,ash[j%5]);p.box(ash[j%5],(x0+x1)/2,backRest((x0+x1)/2).y-.15,backRest((x0+x1)/2).z,x1-x0,.16,.31);
  }
  p.put(surface(120,2,(u,v)=>edge(u*tau,.744*(1-v),bath.water),true),water);
  const petals=[material(0xc58883,.73),material(0xe1b49c,.72)];
  for(let j=0;j<12;j++){
    const a=j*2.4,rr=.73+.12*(j%4),xx=rr*Math.sin(a),zz=.72*rr*Math.cos(a);
    p.put(surface(4,4,(u,v)=>[(u-.5)*Math.sin(v*Math.PI)*.091,.006*Math.sin(v*Math.PI),v*.105],true),petals[j%2],[xx,bath.water+.015,zz],[1,1,1],[0,a,0]);
  }
  const ripple=new T.MeshBasicMaterial({color:0xc1ded0,transparent:true,opacity:.28,depthWrite:false});
  for(let j=0;j<4;j++){
    const pts:V[]=[];for(let k=0;k<22;k++){const a=.35+j*.9+k*.07;pts.push([.08+(.42+j*.17)*Math.cos(a),bath.water+.005,-.43+(.24+j*.17)*Math.sin(a)]);}
    p.line(ripple,pts,.008,5);
  }
  // 汤殿剖去屋顶，前门朝观众开放，侧墙前段降为矮槛。
  p.box(plaster,0,1.43,-2.63,7.50,2.78,.22);p.box(M.stone,0,.24,-2.49,7.53,.46,.15);
  p.put(card,scenery,[0,1.40,-2.501],[5.73,1.79,1]);
  p.box(M.frieze,0,2.80,-2.63,7.74,.22,.32);plaque(p,'华 清 宫 · 海 棠 汤',0,2.66,-2.47,3.02,.32);
  for(const s of [-1,1]){
    const xx=s*3.64;
    p.box(plaster,xx,.89,-1.59,.20,1.70,1.97);p.box(M.frieze,xx,1.78,-1.59,.28,.15,2.14);
    p.box(M.stone,xx,.25,.59,.25,.48,2.48);p.box(M.limestone,xx,.53,.58,.32,.08,2.49);
    for(const zz of [-2.48,-.64,1.85]){const h=zz>1?.92:2.63;p.cyl(M.vermilion,xx,h/2+.045,zz,.101,h,10);p.cyl(M.limestone,xx,.15,zz,.154,.24,12);}
    lantern(p,xx-s*.37,2.21,-2.17,.154,true);
    p.box(M.limestone,s*2.43,.14,2.23,2.11,.25,.25);
  }
  figures(p.root);p.finish();
}
