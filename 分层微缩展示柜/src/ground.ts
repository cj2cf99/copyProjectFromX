import * as T from 'three';
import { Part,card,tau,texture,surface } from './craft';
import { M,warmPool } from './materials';
import { groundPaving } from './paving';
import { buildDistricts } from './districts';
import { wallX,gateZ,waterWest,waterEast,waterSouth,waterNorth } from './plan';
import { makeWater } from './atmosphere';
import { musicCourt } from './heritage';
import { festival,floatingLights } from './festival';
import { canal,arch,boatRoute,bridgeDeck } from './canal';
import { boat,bridge,contact } from './waterfront';
import { bellTower,pagoda,palace,gate } from './landmarks';
import { mountains,skyFauna } from './nature';
import { plaque,roundel,P,halfD,halfW,tierDeck } from './display';
import { person } from './people';

export const bridgeSpot=[waterWest+arch.x,2.31,arch.z] as const;
function coinShape(){
  const sh=new T.Shape();sh.absarc(0,0,.088,0,tau,false);
  const hole=new T.Path();hole.moveTo(-.030,-.030);hole.lineTo(-.030,.030);hole.lineTo(.030,.030);hole.lineTo(.030,-.030);hole.closePath();sh.holes.push(hole);
  return new T.ExtrudeGeometry(sh,{depth:.017,bevelEnabled:false,curveSegments:10});
}
function folk(p:Part,parent:T.Object3D){
  const x=-6.62,z=2.85;
  p.box(M.stone,x,.09,z,2.88,.18,1.78);
  p.box(M.rosewood,x,.93,z-.42,2.70,1.61,.16);
  for(let j=-1;j<=1;j++){
    const xx=x+j*.78;

    p.put(new T.CylinderGeometry(.29,.29,.10,32).rotateX(Math.PI/2),j===0?P.terracotta:M.bronze,[xx,.99,z-.28]);
    roundel(p,xx,.99,z-.217,.24,M.gold);
  }
  for(const dx of [-.39,.39])p.cyl(M.vermilion,x+dx,.91,z-.34,.045,1.43,8);
  plaque(p,'瓦当拓坊',x,1.67,z-.29,1.64,.30);
  p.box(M.timber,x,.43,z+.48,2.54,.16,.55);
  const rubbing=new T.MeshStandardMaterial({roughness:.96,map:texture(128,128,c=>{
    c.fillStyle='#e9dcc0';c.fillRect(0,0,128,128);c.fillStyle='#433c34';c.beginPath();c.arc(64,64,49,0,tau);c.fill();
    c.strokeStyle='#e0d3b7';c.lineWidth=3;c.beginPath();c.arc(64,64,43,0,tau);c.stroke();
    for(let j=0;j<8;j++){c.save();c.translate(64,64);c.rotate(j*tau/8);c.beginPath();c.ellipse(0,-17,8,16,0,0,tau);c.stroke();c.restore();}
  })});
  const damp=new T.MeshStandardMaterial({roughness:.91,map:texture(128,128,c=>{
    c.fillStyle='#e8d8ba';c.fillRect(0,0,128,128);c.save();c.beginPath();c.rect(14,15,55,96);c.clip();
    c.drawImage(rubbing.map!.image,0,0);c.restore();
  })});
  for(let j=-1;j<2;j++){
    p.put(surface(12,10,(u,v)=>[x+j*.68+(u-.5)*.51,.522+(j===1?.091*Math.max(0,(u+v-1.35)/.65)**2:0),z+.48+(v-.5)*.44],true),j===-1?P.ivory:j===0?damp:rubbing);
  }
  p.ball(P.ink,[x-.27,.586,z+.52],[.072,.061,.067]);p.cyl(M.darkWood,x-.27,.646,z+.52,.030,.080,9);
  p.box(M.darkWood,x+.99,.548,z+.44,.19,.049,.24);
  p.put(card,P.ink,[x+.99,.575,z+.44],[.14,.17,1],[-Math.PI/2,0,0]);
  person(parent,'drummer',x-.54,0,z+1.28,1.17,0);
  person(parent,'drummer',x+.57,0,z+1.37,1.09,4);
}
export function buildGround(parent:T.Group){
  const p=new Part(parent);tierDeck(p,-.73,0);
  groundPaving(p);
  const edging=(x0:number,z0:number,x1:number,z1:number)=>{
    const len=Math.hypot(x1-x0,z1-z0),n=Math.ceil(len/.76);
    for(let j=0;j<n;j++){const t=(j+.5)/n;
      p.box(j%5?M.limestone:M.stone,x0+(x1-x0)*t,.042,z0+(z1-z0)*t,len/n-.014,.14,.19,-Math.atan2(z1-z0,x1-x0));}
  };
  edging(-halfW,waterSouth,waterWest,waterSouth);edging(-halfW,waterNorth,waterEast,waterNorth);
  edging(waterWest,waterSouth,waterWest,halfD);edging(waterEast,waterNorth,waterEast,halfD);
  for(const [x,z,w,d] of [[0,0,7.7,7.7],[8.4,4.35,6.1,3.8],[13.1,2.1,3.5,4.1],[-21,-4.2,8.1,5.4],[wallX,gateZ,2.93,6.45]])contact(p,x,.016,z,w,d);
  bellTower(parent);
  const tang=new T.Group();tang.position.set(2.73,0,10.14);parent.add(tang);palace(tang);
  mountains(parent);pagoda(parent,13.12,2.16);gate(parent);folk(p,parent);const streets=buildDistricts(parent,p);
  const waterGroup=new T.Group();waterGroup.position.set(waterWest,-1.10,0);parent.add(waterGroup);
  const bank=new Part(waterGroup);bridge(bank);
  const drift=floatingLights(waterGroup),fair=festival(parent),music=musicCourt(parent);
  bank.finish();
  for(const [i,u] of [-.81,-.55,-.26,.10,.15,.49,.78].entries()){
    person(waterGroup,i%2?'lady':'scholar',arch.x+arch.half*u,bridgeDeck(u)+.018,arch.z+(i%3-1)*.48,.84,i%6,true,true);
  }
  const water=makeWater(waterGroup),boats=[boat(waterGroup,0),boat(waterGroup,1)];
  for(let j=0;j<2;j++){boats[j].userData.moving=true;person(boats[j],'merchant',.97,.355,.028,.59,j+1,false);}
  plaque(p,'曲 江',waterWest-.12,-.19,12.67,.95,.27,'#3e5751','#f1dba8',Math.PI/2);
  for(const [j,[x,z]] of [[-2.8,4.95],[2.10,4.98],[4.84,-2.3],[-5.6,1.1],[-4.95,-3.77],[17.1,8.88],[18.9,9.0]].entries())
    person(parent,j%2?'lady':'scholar',x,.025,z,.98,j%6,true,true);
  const shape=coinShape(),coins=Array.from({length:6},()=>{const coin=new T.Mesh(shape,M.gold);coin.userData.moving=true;parent.add(coin);return coin;});
  p.put(card,warmPool,[0,.027,2.37],[5.8,2.1,1],[-Math.PI/2,0,0]);p.finish();
  const fauna=skyFauna(parent),wp=new T.Vector3();
  function update(t:number,day:boolean,camera:T.Camera){
    fauna(t);fair(t,day);drift(t,camera);music(t);streets(t,camera);
    const u=(water.material as T.ShaderMaterial).uniforms;u.time.value=t;u.day.value=day?1:0;
    for(let j=0;j<boats.length;j++){
      const b=boatRoute(j,t),o=boats[j];o.position.set(b.x,canal.level+.012*Math.sin(2*t+j),b.z);
      o.rotation.set(.009*Math.sin(1.6*t+j),-Math.atan2(b.dz,b.dx),.010*Math.sin(1.9*t+j));
      if(j===0){u.boats.value.x=b.x;u.boats.value.y=b.z;u.course.value.x=b.dx;u.course.value.y=b.dz;}
      else{u.boats.value.z=b.x;u.boats.value.w=b.z;u.course.value.z=b.dx;u.course.value.w=b.dz;}
    }
    for(let j=0;j<coins.length;j++){
      const f=((t+j*.14)%3.68)/2.13,o=coins[j];o.visible=f<1;
      if(o.visible){wp.set(wallX+1.99+(waterWest+arch.x-wallX-1.99)*f+Math.sin(j)*.17*f,
          3.41+(2.38-3.41)*f+1.67*4*f*(1-f),gateZ+.99-.96*f+Math.cos(j)*.15*f);
        o.position.copy(wp);o.rotation.set(.62+f*8+j,f*9+j*1.23,f*4.1);}
    }
  }
  return {water,boats,update,coins};
}
