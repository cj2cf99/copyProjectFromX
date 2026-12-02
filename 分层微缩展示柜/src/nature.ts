import * as T from 'three';
import { Part,rng,surface,texture,tau,type V } from './craft';
import { M } from './materials';
import { P,material,plaque } from './display';
import { hipRoof } from './architecture';

const pineLeaf=material(0x416653,.89);
const rockMap=texture(512,512,c=>{
  const r=rng(87);c.fillStyle='#c0bbac';c.fillRect(0,0,512,512);
  for(let i=0;i<780;i++){
    const x=r()*512,y=r()*540,l=5+r()**2*134;
    c.strokeStyle=i%4?'rgba(67,74,72,.22)':'rgba(246,226,195,.47)';c.lineWidth=.6+r()*3;
    c.beginPath();c.moveTo(x,y);c.lineTo(x-3-r()*5,y+l*.43);c.lineTo(x-3+r()*8,y+l);c.stroke();
  }
});rockMap.wrapS=T.RepeatWrapping;
const granite=new T.MeshStandardMaterial({map:rockMap,vertexColors:true,flatShading:true,roughness:.89,side:T.DoubleSide});
const snowyRock=granite.clone();
export function snowStone(snow:boolean){snowyRock.color.setHex(snow?0xe4ebef:0xc7c7bb);}
function pine(p:Part,x:number,y:number,z:number,s:number,a:number){
  const tip:V=[x+.10*s,y+1.21*s,z];p.rod(M.bark,[x,y,z],tip,s*.073,7,.47);
  for(let j=0;j<6;j++){
    const angle=a+j*2.4,len=(.50-.052*j)*s, yy=y+(.43+j*.12)*s;
    const xx=x+Math.cos(angle)*len,zz=z+Math.sin(angle)*len;
    p.rod(M.bark,[x,yy-.13*s,z],[xx,yy,zz],.036*s,6,.48);
    p.ball(pineLeaf,[xx,yy+.047*s,zz],[s*(.38-.028*j),s*.10,s*(.29-.018*j)]);
  }
  p.ball(pineLeaf,tip,[s*.28,s*.105,s*.24]);
}
function crag(p:Part,x:number,z:number,rx:number,rz:number,h:number,seed:number){
  const r=rng(seed),n=36,levels=[0,.12,.26,.41,.435,.57,.70,.728,.82,.91,.955,1],radii=[1,.94,.88,.83,.78,.75,.70,.65,.62,.55,.41,.25];
  const teeth=Array.from({length:n},()=>r()),phase=r()*tau;
  // 沿同一道竖直节理贯穿数层岩面。山脊上留薄刃和几处突起的断岩肩。
  const spine=Array.from({length:n},(_,i)=>.89+.10*Math.cos(i*tau*3/n+phase)+.065*Math.cos(i*tau*7/n+phase)+.045*teeth[i]);
  const at=(i:number,j:number):V=>{
    const t=levels[j],a=i/n*tau+.034*Math.sin(t*3.1+phase);
    const rr=radii[j]*spine[i]*(1+.027*Math.sin(i*.71+t*5.2));
    const v:V=[x+Math.cos(a)*rx*rr+t*rx*.16,h*t+(j?.22*(teeth[i]-.5):-.08),z+Math.sin(a)*rz*rr-t*rz*.16];
    if(seed===14&&t>.78){
      // 顶段岩肩收向亭板四角，保留山体原有的竖向节理。
      const k=T.MathUtils.smoothstep(t,.78,1),c=Math.cos(a),s=Math.sin(a);
      const reach=1+.055*Math.sin(3*a)+.035*teeth[i];
      v[0]=T.MathUtils.lerp(v[0],summitLocal[0]+.83*Math.sign(c)*Math.abs(c)**.47*reach,k);
      v[2]=T.MathUtils.lerp(v[2],summitLocal[2]+.67*Math.sign(s)*Math.abs(s)**.47*reach,k);
      v[1]+=k*(.151-.15*(teeth[i]-.5));
    }
    return v;
  };
  const vertices:number[]=[],uv:number[]=[],colors:number[]=[],idx:number[]=[];
  for(let j=0;j<levels.length;j++)for(let k=0;k<=n;k++){
    const i=k%n,t=levels[j];
    vertices.push(...at(i,j));
    uv.push(k/n*2.7,t*1.55);
    const shade=.61+.23*teeth[i]+.18*t+(i%4===0?-.12:0);
    const c=new T.Color().setRGB(shade*(.96+.08*t),shade*(1.01+.02*t),shade*(1.03-.08*t));colors.push(c.r,c.g,c.b);
    if(k<n&&j<levels.length-1){const q=j*(n+1)+k;idx.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2);}
  }
  for(let k=1;k<n-1;k++){const q=(levels.length-1)*(n+1);idx.push(q,q+k+1,q+k);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
  // 岩层采用顶点色，保持其独立几何，免与普通无顶点色零件合批。
  p.root.add(new T.Mesh(geo,snowyRock));
  for(const k of [3,8,14,20,27,32]){
    const first=1+(k%3),last=levels.length-2-(k%2);
    const rib=surface(2,last-first,(u,v)=>{
      const j=first+Math.round(v*(last-first)),a=at((k+Math.round(u*2))%n,j);
      const edge=u===.5?Math.sin(.18+.82*v*Math.PI)*.072+.023:-.012;
      return [a[0]+(a[0]-x)*edge,a[1]+(u===.5?.093:0),a[2]+(a[2]-z)*edge];},true);
    const color=[],uv=rib.attributes.uv;
    for(let j=0;j<uv.count;j++){const shade=.66+.11*uv.getY(j)+.06*uv.getX(j);color.push(shade,shade*1.01,shade);
      uv.setXY(j,.34+k*.09+uv.getX(j)*.22,uv.getY(j)*1.28);}
    rib.setAttribute('color',new T.Float32BufferAttribute(color,3));p.root.add(new T.Mesh(rib,snowyRock));
  }
  if(seed===14){const shoulder=at(16,8);pine(p,shoulder[0],shoulder[1]-.08,shoulder[2],.60,seed);}
  else pine(p,x+rx*.16,h+.011,z-rz*.16,.43+rx*.075,seed);
  for(let j=0;j<3;j++){const a=r()*tau,t=.29+r()*.55,rr=1-t*.59;
    const xx=x+rx*Math.cos(a)*rr,zz=z+rz*Math.sin(a)*rr;
    p.ball(graniteLedge,[xx,h*t,zz],[rx*.23,.14,rz*.27]);pine(p,xx,h*t+.08,zz,.42+r()*.35,a);}
}
const graniteLedge=material(0x92978b,.96);
import { mountainOffset,wallX,gateZ } from './plan';
const summitLocal:V=[-9.64,6.36,-4.88];
const perch:V=[-8.05,1.75,-.05];
export const summit:V=[summitLocal[0]+mountainOffset,summitLocal[1],summitLocal[2]],cityStation:V=[wallX-.89,3.74,gateZ-2.73];
export function mountains(parent:T.Object3D){
  const p=new Part(parent);p.root.position.x=mountainOffset;
  for(const [x,z,rx,rz,h,seed] of [[-10.0,-4.9,2.95,2.15,6.1,14],[-12.3,-5.4,2.27,1.95,4.92,82],[-8.1,-5.95,2.0,1.66,4.70,23],[-11.9,-3.32,2.0,1.67,3.59,32],[-8.4,-3.51,2.05,1.85,3.10,88],[-6.98,-5.37,1.39,1.4,2.9,15],[-13.1,-3.6,1.35,1.52,2.25,20]])crag(p,x,z,rx,rz,h,seed);
  const path:V[]=[];
  for(let i=0;i<44;i++){
    const t=i/43,a=-.28+t*2.95,x=-10+Math.cos(a)*(2.75-.9*t),z=-4.85+Math.sin(a)*(2.09-.80*t),y=.23+t*4.66;
    p.box(graniteLedge,x-.27*Math.cos(a),y-.21,z-.27*Math.sin(a),.95,.37,.25,-a);
    p.box(M.limestone,x,y,z,.42,.085,.22,-a);path.push([x+.17*Math.cos(a),y+.20,z+.17*Math.sin(a)]);
    if(i%4===0)p.cyl(M.brass,x+.17*Math.cos(a),y+.14,z+.17*Math.sin(a),.028,.31,6);
  }
  p.line(M.brass,path,.014,5);
  for(const [x,z,s] of [[-12.8,-1.9,1.0],[-7.0,-1.8,1.1],[-12.6,.2,.85],[-7.7,-.3,.75]])pine(p,x,0,z,s,x);
  p.line(M.bark,[[-7.7,.32,-.3],[-7.67,1.12,-.26],[-7.85,1.63,-.17],perch,[-8.37,1.77,.01]],.045,7);
  const [x,y,z]=summitLocal;p.box(M.stone,x,y-.07,z,1.27,.17,.97);
  for(const a of [-1,1])for(const b of [-1,1])p.cyl(M.vermilion,x+a*.43,y+.27,z+b*.31,.046,.62,7);
  hipRoof(p,x,z,1.33,1.02,y+.58,.35,true);
  plaque(p,'华山',-9.82,.46,-.71,.87,.34,'#5d5c4f','#ffe0a3');
  // 竹节与黑白相间的蹲姿大熊猫。
  const r=rng(441);
  p.ball(M.earth,[-10.7,-.09,1.22],[2.34,.17,1.76]);p.ball(P.moss,[-10.94,-.07,1.15],[2.04,.18,1.67]);
  for(let i=0;i<22;i++){const a=i*tau/22;
    p.ball(i%3?graniteLedge:P.granite,[-10.7+Math.cos(a)*2.17,.056,1.24+Math.sin(a)*1.65],[.105+r()*.105,.079+r()*.063,.115]);}
  for(let k=0;k<17;k++){
    const bx=-11.63+r()*1.85,bz=.40+r()*1.58,h=1.24+r()*.99,lean=.04+r()*.15;
    p.rod(pineLeaf,[bx,.01,bz],[bx+lean,h,bz],.028,7,.74);
    for(let j=1;j<6;j++){
      const t=j/6,xx=bx+lean*t;p.cyl(P.moss,xx,h*t,bz,.035,.029,7);
      if(j<2)continue;
      const s=(j+k)%2?1:-1;p.rod(pineLeaf,[xx,h*t,bz],[xx+s*.25,h*t+.12,bz+.07],.012,5);
      for(let n=0;n<3;n++)p.put(leafGeo,bambooLeaf,[xx+s*(.10+n*.073),h*t+.11,bz+.07],[.15,.24,.11],[0,k*.64,s*(.8+n*.2)]);
    }
  }
  const bear=new Part(p.root);bear.root.position.set(-10.24,.065,2.42);bear.root.rotation.y=-.08;
  const white=P.ivory,black=P.ink;
  bear.ball(white,[0,.52,0],[.51,.53,.42]);bear.ball(black,[0,.69,.03],[.50,.23,.40]);
  bear.ball(white,[0,.92,.12],[.39,.32,.32]);
  for(const s of [-1,1]){
    bear.ball(black,[s*.30,1.15,.10],[.122,.14,.096]);
    bear.ball(black,[s*.15,.95,.394],[.098,.095,.046]);bear.ball(white,[s*.14,.97,.431],[.024,.025,.016]);
    bear.ball(black,[s*.34,.24,.22],[.22,.21,.23]);bear.ball(black,[s*.38,.63,.22],[.155,.22,.17]);
  }
  bear.ball(white,[0,.835,.385],[.148,.092,.073]);bear.ball(black,[0,.852,.448],[.070,.044,.032]);
  bear.rod(pineLeaf,[-.52,.24,.40],[-.13,.82,.44],.026,6);
  bear.put(leafGeo,bambooLeaf,[-.20,.71,.43],[.15,.16,.07],[0,.45,-1.12]);bear.finish();
  p.finish();
}
const bambooLeaf=new T.MeshStandardMaterial({color:0x4f8358,roughness:.84,side:T.DoubleSide});
const leafGeo=surface(4,8,(u,v)=>[(u-.5)*Math.sin(v*Math.PI),1-2*v,.55*v*v+.15*Math.abs(2*u-1)]);
const relay:V=[-7.60,8.55,-9.42];
function cablePath(u:number,lane:number):V {
  const first=u<.36,a=first?summit:relay,b=first?relay:cityStation,t=first?u/.36:(u-.36)/.64;
  return [a[0]+(b[0]-a[0])*t,a[1]+.55+(b[1]-a[1])*t-.70*4*t*(1-t),a[2]+(b[2]-a[2])*t+lane*.27];
}
function bird(parent:T.Object3D,pheasant:boolean){
  const body=new Part(parent),cream=pheasant?M.crimson:P.ivory,feather=pheasant?M.gold:material(0xd69a8e);
  body.ball(cream,[0,0,0],[.38,.17,.18]);body.rod(cream,[.22,.025,0],[.47,.17,0],.090,8,.72);
  body.ball(pheasant?M.gold:M.crimson,[.51,.19,0],[.116,.10,.093]);
  body.rod(pheasant?M.gold:P.ink,[.57,.18,0],[pheasant?.72:.92,.105,0],.042,7,.28);
  for(let j=0;j<5;j++)body.rod(pheasant?M.brass:P.ivory,[-.22,.015,(j-2)*.035],[-(pheasant?1.22:.62)+.035*Math.abs(j-2),pheasant?-.13:.055,(j-2)*.09],.043,6,.15);
  body.finish();const wings:T.Group[]=[];
  for(const s of [-1,1]){
    const p=new Part(body.root);wings.push(p.root);
    p.put(surface(5,5,(u,v)=>{const span=(.08+.83*v)*s,w=(.38-.24*v);
      return[(u-.5)*w-.22*v,.06+.15*Math.sin(v*Math.PI),span];},s>0),cream);
    for(let i=0;i<6;i++)p.rod(i%2?feather:cream,[-.07,.095,s*(.26+i*.052)],[-.31-i*.019,-.015,s*(.59+i*.063)],.047,7,.23);
    p.finish();
  }
  body.root.userData.moving=true;return {root:body.root,wings};
}
export function skyFauna(parent:T.Object3D){
  const tracks=new Part(parent),cars:T.Group[]=[];
  for(const s of [-1,1]){
    tracks.rod(M.darkWood,[relay[0]+s*.67,0,relay[2]],[relay[0]+s*.19,relay[1]+.55,relay[2]],.079,8);
    for(let h=1;h<8;h+=1.5)tracks.rod(M.brass,[relay[0]-s*(.67-h*.054),h,relay[2]],[relay[0]+s*(.67-(h+1.5)*.054),h+1.48,relay[2]],.028,6);
  }
  tracks.box(M.bronze,relay[0],relay[1]+.50,relay[2],.76,.15,.90);
  for(let k=0;k<2;k++){
    const lane=k?1:-1;
    tracks.line(M.iron,Array.from({length:36},(_,n)=>cablePath(n/35,lane)),.022,7);
    const p=new Part(parent);p.root.userData.moving=true;p.root.name=k?'索厢乙':'索厢甲';cars.push(p.root);
    p.rod(M.iron,[0,0,0],[0,-.48,0],.042,8);p.box(P.charcoal,0,-.51,0,.90,.12,.64);
    p.box(k?P.teal:M.crimson,0,-1.03,0,.86,.26,.62);
    p.box(P.glass,0,-.76,0,.83,.38,.58);
    for(const x of [-.40,0,.40])for(const z of [-.30,.30])p.box(P.ivory,x,-.78,z,.030,.42,.026);
    p.box(P.honey,0,-1.15,.322,.38,.039,.027);
    p.finish();
  }
  for(const s of [-1,1])tracks.cyl(M.darkWood,cityStation[0]+s*.42,2.91,cityStation[2],.095,1.63);
  hipRoof(tracks,cityStation[0],cityStation[2],1.58,1.14,3.76,.34,true);tracks.finish();
  const birds=[bird(parent,false),bird(parent,false),bird(parent,true)];
  birds.forEach((b,i)=>b.root.name=['朱鹮甲','朱鹮乙','红腹锦鸡'][i]);
  const drone=new Part(parent);drone.ball(P.ivory,[0,0,0],[.25,.103,.18]);
  const propellers:T.Object3D[]=[];
  for(const x of [-.31,.31])for(const z of [-.28,.28]){
    drone.rod(P.ink,[0,0,0],[x,.04,z],.027,7);
    const rotor=new Part(drone.root);rotor.root.position.set(x,.057,z);rotor.box(P.steel,0,0,0,.39,.018,.041);rotor.finish();propellers.push(rotor.root);
    drone.ball(z>0?M.crimson:P.jade,[x,-.025,z],[.037,.028,.037]);
  }
  drone.ball(P.glass,[.13,-.12,.03],[.079,.082,.085]);drone.finish();drone.root.scale.setScalar(1.28);drone.root.userData.moving=true;drone.root.name='无人机';
  return(t:number)=>{
    const u=.5-.5*Math.cos(t*.12+.76);cars.forEach((c,i)=>{c.position.fromArray(cablePath(i?1-u:u,i?1:-1));c.rotation.z=.025*Math.sin(t*.8+i);});
    birds.forEach((b,i)=>{const a=t*(i===2?.25:.16)+i*1.78;
      const center=i===2?[-9.4,3.88,-.52]:[-7.29+i*.85,7.25+i*.64,-5.66];
      const rx=i===2?2.33:4.0,rz=i===2?1.05:1.83;
      b.root.position.set(center[0]+mountainOffset+rx*Math.cos(a),center[1]+.25*Math.sin(2*a),center[2]+rz*Math.sin(a));
      b.root.rotation.y=-Math.atan2(rz*Math.cos(a),-rx*Math.sin(a));
      b.wings.forEach((w,k)=>w.rotation.x=(k?1:-1)*Math.sin(t*(i===2?7:4.5)+i)*.58);
      if(i===2){
        const f=Math.min(1,(t%9.6)/6.8),sweep=f*tau,height=Math.sin(f*Math.PI);
        b.root.position.set(mountainOffset+perch[0]+2.45*Math.sin(sweep),perch[1]+.14+2.04*height,perch[2]+.88*(1-Math.cos(sweep)));
        b.root.rotation.y=-Math.atan2(.88*Math.sin(sweep),2.45*Math.cos(sweep));
        b.wings.forEach((w,k)=>w.rotation.x=(k?1:-1)*(.88*(1-height)+.63*height*Math.sin(t*8)));
      }
    });
    drone.root.position.set(-14.7+1.82*Math.sin(t*.18),8.13+.23*Math.sin(t*.65),-6.63+.68*Math.cos(t*.21));
    drone.root.rotation.y=t*.31;propellers.forEach((r,i)=>r.rotation.y=t*(i%2?21:-21));
  };
}
