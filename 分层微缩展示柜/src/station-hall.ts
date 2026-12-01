import { Part,texture,tau,card,cube } from './craft';
import { slab } from './materials';
import { P,plaque,luminous,material,floorTiles,sign } from './display';
import { person,stroll } from './people';
import * as T from 'three';

const edge=luminous(0xb7e1d5,.46), blue=material(0x476875);
function concourse(p:Part,x:number,z:number,w:number,d:number){
  slab(p,x,.358,z,w,d,floorTiles('#bdc6b9','#b1bdb2','#98a695',6));
  for(const s of [-1,1]){p.box(P.steel,x+s*(w/2-.20),1.82,z-d/2+.15,.31,2.98,.37);
    p.box(P.teal,x+s*(w/2-.20),1.77,z-d/2+.15,.33,.49,.40);}
  p.box(P.charcoal,x,3.32,z-d/2+.15,w,.21,.46);p.box(P.cream,x,3.205,z-d/2+.15,w-.32,.048,.29);
}
function stairs(p:Part,x:number,z:number){
  const tread=new T.MeshStandardMaterial({roughness:.57,metalness:.26,map:texture(128,48,c=>{
    c.fillStyle='#646e6b';c.fillRect(0,0,128,48);c.fillStyle='#a3a8a0';for(let j=0;j<32;j++)c.fillRect(j*4,0,1,48);
    c.fillStyle='#d0aa53';c.fillRect(0,41,128,5);
  })});
  const steps=new T.InstancedMesh(cube,tread,12),object=new T.Object3D();
  steps.name='扶梯踏板'+x;steps.userData.moving=true;steps.frustumCulled=false;p.root.add(steps);
  for(let j=0;j<11;j++){
    const h=.21+j*.147,zz=z-j*.28;
    for(const s of [-1,1])p.box(P.glass,x+s*.86,.63+h,zz,.072,.59,.29);
  }
  for(const s of [-1,1])p.rod(P.ink,[x+s*.86,1.09,z+.18],[x+s*.86,2.69,z-2.98],.065,8);
  for(const end of [0,1])p.box(P.steel,x,.575+1.47*end,z+.27-3.34*end,1.55,.073,.44);
  const update=(time:number)=>{for(let i=0;i<12;i++){
    const phase=((i+time*(x===-21.8?-.97:.97))%12+12)%12-.5;
    const rise=Math.min(10,Math.max(0,phase));object.position.set(x,.477+.147*rise,z-.28*phase);
    object.scale.set(1.49,.163,.279);object.updateMatrix();steps.setMatrixAt(i,object.matrix);
  }steps.instanceMatrix.needsUpdate=true;};update(0);return update;
}
function stationClock(p:Part,x:number,z:number){
  const m=new T.MeshStandardMaterial({map:texture(144,144,c=>{
    c.fillStyle='#ede6ca';c.fillRect(0,0,144,144);c.translate(72,72);c.strokeStyle='#2a4447';
    for(let j=0;j<60;j++){if(j%5===0)continue;c.save();c.rotate(j*tau/60);c.lineWidth=1;c.beginPath();c.moveTo(0,-56);c.lineTo(0,-52);c.stroke();c.restore();}
    for(let j=0;j<12;j++){c.save();c.rotate(j*tau/12);c.lineWidth=j%3?2:5;c.beginPath();c.moveTo(0,-56);c.lineTo(0,-47);c.stroke();c.restore();}
    c.fillStyle='#315254';c.font='bold 14px Arial';c.textAlign='center';c.textBaseline='middle';
    for(const [s,dx,dy] of [['12',0,-37],['3',38,0],['6',0,38],['9',-38,0]] as const)c.fillText(s,dx,dy);
  }),emissive:0xc8cfb5,emissiveIntensity:.22});
  p.box(P.steel,x,1.49,z-.12,.12,2.25,.13);
  p.put(new T.CylinderGeometry(.52,.52,.10,40).rotateX(Math.PI/2),P.ink,[x,2.76,z]);
  p.put(new T.CircleGeometry(.46,36),m,[x,2.76,z+.057]);
  const hands=[.21,.32,.36].map((length,i)=>{
    const hand=new Part(p.root);hand.root.userData.moving=true;hand.root.position.set(x,2.76,z+.069+i*.008);
    hand.box(i===2?P.fabric:P.ink,0,length*.42,0,i===2?.012:.024,length,.009);hand.finish();return hand.root;
  });
  return(t:number)=>{const seconds=10*3600+8*60+t;[43200,3600,60].forEach((period,i)=>hands[i].rotation.z=-tau*(seconds%period)/period);};
}
const ticketScreen=new T.MeshBasicMaterial({map:texture(192,128,c=>{
  c.fillStyle='#143d4d';c.fillRect(0,0,192,128);c.fillStyle='#b8f3e2';c.font='bold 24px Microsoft YaHei';c.fillText('购买单程票',13,33);
  for(let j=0;j<3;j++){c.fillStyle=['#cf9860','#68bda7','#7e9fcc'][j];c.fillRect(14+j*57,50,49,48);}
  c.fillStyle='#cde4d9';c.font='14px Microsoft YaHei';c.fillText('选择线路',14,118);
}),toneMapped:false});
export function stationHall(world:T.Group,p:Part){
  for(const [x,z,w,d] of [[-18.7,15.3,15.8,5.4],[11.9,15.53,14.3,5.40],[-15,-12.4,19.3,8.6],[15.8,-11.9,22.5,8.5]])concourse(p,x,z,w,d);
  const escalators=[[-24,16.2],[-21.8,16.2],[23.9,-11.1]].map(([x,z])=>stairs(p,x,z));
  for(const [x,z,name] of [[-19,14.0,'南 门'],[12.8,12.25,'换乘咨询'],[18.5,-13.5,'行李寄存'],[-19,-11.7,'自助售票']] as [number,number,string][]){
    plaque(p,name,x,2.46,z,2.36,.43,'#285552','#ebeed7');for(const s of [-1,1])p.box(P.steel,x+s*1.09,1.44,z-.05,.064,2.15,.077);
  }
  for(let j=0;j<5;j++){const x=-18.75+j*1.10,z=-13.32;
    p.box(P.teal,x,1.11,z,.86,1.52,.65);p.box(P.glass,x,1.40,z+.34,.58,.46,.035);
    p.put(card,ticketScreen,[x,1.40,z+.364],[.53,.40,1]);p.box(edge,x,.99,z+.36,.44,.066,.039);p.box(P.ink,x,.82,z+.36,.25,.066,.039);p.box(P.chalk,x,.788,z+.399,.170,.010,.056);p.box(P.jade,x+.285,1.02,z+.362,.073,.043,.014);}
  for(let j=0;j<6;j++)for(let k=0;k<3;k++){
    const x=17.76+j*.70,y=.70+k*.54,z=-15.16;
    p.box((j+k)%3===0?blue:P.steel,x,y,z,.68,.51,.73);p.box(P.ink,x+.21,y+.05,z+.371,.084,.13,.021);
    for(const dy of [-.12,.13])p.box(P.charcoal,x-.30,y+dy,z+.375,.030,.078,.020);
    p.box(P.steel,x+.213,y+.018,z+.393,.038,.048,.008);
    plaque(p,String(1+j+k*6).padStart(2,'0'),x-.14,y+.075,z+.385,.228,.139,'#dce6dd','#223c3c');
  }
  p.box(P.teal,12.55,.77,13.66,4.10,.82,1.04);p.box(P.chalk,12.55,1.24,13.66,4.23,.13,1.14);
  for(const [i,x] of [11.42,13.60].entries()){
    p.box(P.ink,x,1.50,13.68,.64,.41,.090);p.put(card,sign(i?'换乘 ↓':'东行 →','#246067','#d5f4d5',2.4),[x,1.50,13.736],[.55,.29,1]);
  }
  p.box(P.ink,12.54,1.315,14.02,.39,.029,.22);p.ball(P.steel,[12.54,1.378,14.00],[.083,.059,.069]);p.cyl(edge,12.54,1.442,14,.024,.030,9);
  for(let i=0;i<3;i++)p.put(card,sign('换乘','#ece8cd','#29615e',1.4),[13.08+i*.052,1.32+i*.005,14.01],[.24,.18,1],[-Math.PI/2,0,-.07*i]);
  plaque(p,'换乘咨询　ⓘ',12.55,.85,14.20,2.16,.33,'#1c5357','#e0eee3');
  person(world,'commuter',12.75,.358,13.12,1.62,4,false);
  const clock=stationClock(p,-9.50,12.65);
  for(const seatX of [-24.2,-13.2,6.7,18.56,25.47])for(const z of [-5.61,12.74]){
    const x=seatX===-13.2&&z<0?-15.65:seatX;
    p.box(P.teal,x,.65,z,2.47,.15,.50);p.box(P.teal,x,.94,z-.22,2.47,.45,.11);
    for(const s of [-1,1])p.box(P.steel,x+s*.74,.49,z,.095,.33,.32);
  }
  for(const [x,z] of [[-17.4,13.18],[7.0,15.36],[-25.8,-8.89],[23.6,14.70]]){
    p.box(P.granite,x,.62,z,.77,.53,.70);for(let j=0;j<5;j++){const a=j*2.4;p.ball(P.moss,[x+.19*Math.sin(a),1.14+.19*Math.cos(a),z+.19*Math.cos(a)],[.22,.30,.18]);}
  }
  for(const [x,z,n] of [[-21.9,12.69,3],[20.5,12.57,3],[-21,-4.81,3],[20,-4.78,3],[-19.6,14.9,4],[10.2,14.76,3],[-16.6,-10.35,3],[20.8,-12.2,2],[-8.6,12.9,2]]){
    for(let j=0;j<n;j++){
      const role=j%2?'modern':'commuter',v=(j+Math.floor(Math.abs(x)))%6,xx=x+j*.67,zz=z+(j%2)*.42;
      if(j===0)stroll(world,role,xx,.371,zz,xx+1.62,zz,.94,v);else person(world,role,xx,.371,zz,.94,v);
    }
  }
  return(t:number)=>{clock(t);for(const step of escalators)step(t);};
}
