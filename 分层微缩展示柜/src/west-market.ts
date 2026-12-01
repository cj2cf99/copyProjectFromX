import * as T from 'three';
import {Part, surface, tau, hoop, type V} from './craft';
import {P, material, plaque} from './display';
import {M} from './materials';
import {person} from './people';

const flax=material(0xc6a56e), indigo=material(0x485f78), cinnabar=material(0xa24c3e), reed=material(0x426942);
function vessel(p:Part,m:T.Material,x:number,z:number,profile:number[][]){
  p.put(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24),m,[x,.73,z]);
}
function flowers(p:Part,x:number,z:number,tall:boolean){
  const h=tall?.38:.25;
  vessel(p,tall?P.teal:flax,x,z,[[.09,0],[.11,.025],[.16,.10],[.15,h*.64],[.068,h*.82],[.065,h],[.086,h+.01],[.061,h+.018],[.051,h-.037]]);
  for(let k=0;k<4;k++){
    const a=k*2.40,x1=x+Math.cos(a)*.14,z1=z+Math.sin(a)*.115,y=.76+h+.18+.045*(k%2);
    p.rod(reed,[x,.74+h,z],[x1,y,z1],.009,6);
    p.put(surface(4,2,(u,v)=>[x+(x1-x)*u-.050*Math.sin(Math.PI*u)*v,.78+h+u*.12,z+(z1-z)*u+.075*v*Math.sin(Math.PI*u)]),reed);
    for(let j=0;j<5;j++)p.ball(tall?M.paper:cinnabar,[x1+.04*Math.cos(j*tau/5),y+.020,z1+.04*Math.sin(j*tau/5)],[.047,.035,.038]);
    p.ball(M.gold,[x1,y+.044,z1],[.028,.026,.025]);
  }
}
function incense(p:Part,x:number,z:number,size:number){
  const q=new Part(p.root);q.root.position.set(x,.73,z);q.root.scale.setScalar(size);
  for(let j=0;j<3;j++){const a=j*tau/3;q.rod(M.bronze,[.12*Math.cos(a),.03,.12*Math.sin(a)],[.09*Math.cos(a),.14,.09*Math.sin(a)],.025);}
  q.ball(M.bronze,[0,.20,0],[.20,.12,.17]);q.cyl(M.gold,0,.276,0,.163,.026,18);
  q.cyl(P.ink,0,.294,0,.134,.019,18);
  for(const s of [-1,1])q.line(M.brass,[[s*.14,.20,0],[s*.23,.24,0],[s*.227,.33,0],[s*.157,.294,0]],.018);
  for(let k=0;k<3;k++)q.rod(flax,[(k-1)*.028,.294,0],[(k-1)*.076,.58+.048*k,.013*k],.008,5);
  q.finish();
}
function silkRoll(p:Part,x:number,z:number,m:T.Material,r:number){
  p.rod(m,[x,.73+r,z-.22],[x,.73+r,z+.23],r,18);
  p.rod(flax,[x,.73+r,z-.257],[x,.73+r,z+.256],r*.29,10);
  for(const zz of [z-.154,z+.143])p.put(hoop(r+.002,.010,16),flax,[x,.73+r,zz]);
}
export function westMarket(parent:T.Object3D){
  const stalls:[number,number,number,string,T.Material][]=[[-15.96,8.52,.14,'花',flax],[-13.18,7.95,0,'香',P.teal],[-10.4,8.46,-.18,'锦',cinnabar]];
  for(const [i,[x,z,angle,title,cloth]] of stalls.entries()){
    const p=new Part(parent);p.root.position.set(x,0,z);p.root.rotation.y=angle;
    for(const a of [-1,1]){
      p.box(M.timber,a*.87,.34,0,.11,.68,.78);
      p.cyl(M.timber,a*.98,1.09,-.53,.052,2.18,9);
      p.line(M.timber,[[a*.98,1.85,-.52],[a*.98,2.16,.06]],.041);
    }
    p.box(M.wheelWood,0,.665,0,2.22,.13,1.00);
    p.box(M.timber,0,.59,.46,2.12,.093,.056);
    p.rod(M.darkWood,[-1.15,2.19,.06],[1.16,2.19,.06],.039,8);
    const canopy=(u:number,v:number):V=>[(u-.5)*2.42,2.36-.19*v-.057*Math.sin(v*Math.PI)+.021*Math.cos(u*Math.PI*12)*v,-.72+v*.83];
    p.put(surface(20,5,canopy,true),cloth);p.put(surface(20,5,canopy),cloth);
    for(let j=0;j<10;j++){
      const xx=(j-4.5)*.239;p.box(j%2?cloth:flax,xx,2.135,.10,.234,.095,.018);
    }
    plaque(p,title,-1.00,1.79,.13,.30,.36);
    if(i===0){flowers(p,-.64,0,true);flowers(p,-.08,.10,false);flowers(p,.57,.038,true);}
    if(i===1){
      incense(p,-.56,.04,.82);incense(p,.09,.03,1.20);
      p.box(flax,.70,.78,.02,.33,.085,.39);
      for(let j=0;j<5;j++)p.rod(cinnabar,[.57+j*.047,.842,-.16],[.61+j*.047,.842,.18],.012,6);
    }
    if(i===2){
      const colors=[indigo,cinnabar,P.teal,flax];for(let j=0;j<4;j++)silkRoll(p,-.67+j*.38,-.059,colors[j],.126);
      p.put(surface(18,8,(u,v)=>[.31+u*.54,.759-Math.max(0,v-.58)*.69+.014*Math.sin(u*11),.02+Math.min(v,.62)*.83]),indigo);
      for(let j=0;j<6;j++)p.line(flax,[[.327+j*.094,.77,.21],[.327+j*.094,.77,.49],[.327+j*.094,.49,.54]],.007);
    }
    const staffX=[-.43,.30,.64][i];
    person(p.root,'merchant',staffX,.04,[-.87,-.84,-.90][i],[1.48,1.56,1.50][i],i+2,false);
    p.finish();
  }
}
