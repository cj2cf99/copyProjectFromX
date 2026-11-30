import { Part,texture,tau } from './craft';
import { slab } from './materials';
import { P,plaque,luminous,material,floorTiles } from './display';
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
  for(let j=0;j<11;j++){
    const h=.21+j*.147,zz=z-j*.28;
    p.box(P.tile,x,.35+h/2,zz,1.5,h,.285);
    p.box(P.steel,x,.355+h,zz+.09,1.48,.025,.054);
    for(const s of [-1,1])p.box(P.glass,x+s*.86,.63+h,zz,.072,.59,.29);
  }
  for(const s of [-1,1])p.rod(P.ink,[x+s*.86,1.09,z+.18],[x+s*.86,2.69,z-2.98],.065,8);
}
function stationClock(p:Part,x:number,z:number){
  const m=new T.MeshStandardMaterial({map:texture(144,144,c=>{
    c.fillStyle='#ede6ca';c.fillRect(0,0,144,144);c.translate(72,72);c.strokeStyle='#2a4447';
    for(let j=0;j<12;j++){c.save();c.rotate(j*tau/12);c.lineWidth=j%3?2:5;c.beginPath();c.moveTo(0,-56);c.lineTo(0,-47);c.stroke();c.restore();}
    c.lineCap='round';c.lineWidth=5;c.beginPath();c.moveTo(-22,-17);c.lineTo(0,0);c.lineTo(24,-32);c.stroke();
  }),emissive:0xc8cfb5,emissiveIntensity:.22});
  p.box(P.steel,x,1.63,z,.12,2.6,.13);
  p.put(new T.CylinderGeometry(.52,.52,.10,40).rotateX(Math.PI/2),P.ink,[x,2.76,z]);
  p.put(new T.CircleGeometry(.46,36),m,[x,2.76,z+.057]);
}
export function stationHall(world:T.Group,p:Part){
  for(const [x,z,w,d] of [[-18.7,15.3,15.8,5.4],[11.9,15.53,14.3,5.40],[-15,-12.4,19.3,8.6],[15.8,-11.9,22.5,8.5]])concourse(p,x,z,w,d);
  for(const [x,z] of [[-24,16.2],[-21.8,16.2],[23.9,-11.1]])stairs(p,x,z);
  for(const [x,z,name] of [[-19,14.0,'南 门'],[12.8,12.25,'换乘咨询'],[18.5,-13.5,'行李寄存'],[-19,-11.7,'自助售票']] as [number,number,string][]){
    plaque(p,name,x,2.46,z,2.36,.43,'#285552','#ebeed7');for(const s of [-1,1])p.box(P.steel,x+s*1.09,1.44,z-.05,.064,2.15,.077);
  }
  for(let j=0;j<5;j++){const x=-18.75+j*1.10,z=-13.32;
    p.box(P.teal,x,1.11,z,.86,1.52,.65);p.box(P.glass,x,1.40,z+.34,.58,.46,.035);
    p.box(edge,x,.99,z+.36,.44,.066,.039);p.box(P.ink,x,.82,z+.36,.25,.066,.039);}
  for(let j=0;j<6;j++)for(let k=0;k<3;k++){
    const x=17.76+j*.70,y=.70+k*.54,z=-15.16;
    p.box((j+k)%3===0?blue:P.steel,x,y,z,.68,.51,.73);p.box(P.ink,x+.21,y+.05,z+.371,.084,.13,.021);
  }
  p.box(P.teal,12.55,.88,13.66,4.10,1.04,1.04);p.box(P.chalk,12.55,1.46,13.66,4.23,.13,1.14);
  for(const x of [11.42,13.60]){p.box(P.ink,x,1.72,13.68,.64,.41,.090);p.box(blue,x,1.72,13.74,.55,.31,.025);}
  stationClock(p,-9.50,12.65);
  for(const x of [-24.2,-13.2,6.7,18.56,25.47])for(const z of [-5.61,12.74]){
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
}
