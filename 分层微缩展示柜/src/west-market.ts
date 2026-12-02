import * as T from 'three';
import {Part, surface, tau, hoop, texture, type V} from './craft';
import {P, material, plaque} from './display';
import {M} from './materials';
import {person} from './people';
import {shopWorker,type CourtAction} from './workshops';
import {contact} from './waterfront';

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
  const actions:CourtAction[]=[];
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
      const staff=shopWorker(p.root,'香铺掌柜',.32,.002,-.43,1.58);
      const feet=new Part(p.root);feet.root.userData.moving=true;feet.root.position.set(.32,.002,-.43);
      for(const side of [-1,1]){
        contact(feet,side*.142,0,0,.26,.180);
        contact(feet,side*.142,.001,0,.159,.081);
      }
      feet.finish();
      const stick=new Part(p.root);stick.root.userData.moving=true;
      stick.rod(cinnabar,[0,0,0],[0,.31,0],.012,8);stick.ball(M.gold,[0,.012,0],[.013,.016,.013]);stick.finish();
      const ashY=.73+1.20*.3;
      const ember=new T.Mesh(new T.SphereGeometry(.028,12,8),new T.MeshBasicMaterial({color:0xf28d3e}));
      ember.userData.moving=true;ember.position.set(.168,ashY+.012,.130);p.root.add(ember);
      const tip=new T.Mesh(new T.SphereGeometry(.015,10,7),new T.MeshBasicMaterial({color:0xff9d49}));
      tip.userData.moving=true;tip.position.y=.009;stick.root.add(tip);
      const smoke=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,map:texture(100,180,c=>{
        const trail=new Path2D('M50 178 C43 155 73 146 61 120 C54 103 24 101 37 76 C48 57 75 58 64 35 Q54 20 63 4');
        c.lineCap='round';c.filter='blur(3px)';c.strokeStyle='rgba(84,91,90,.72)';c.lineWidth=13;c.stroke(trail);
        const mist=c.createLinearGradient(0,178,0,4);mist.addColorStop(0,'#f4e4b9');mist.addColorStop(.45,'#e5daca');mist.addColorStop(1,'#e6e1d100');
        c.filter='blur(1.1px)';c.strokeStyle=mist;c.lineWidth=7;c.stroke(trail);
      })}));
      smoke.name='入炉余烟';smoke.userData.moving=true;smoke.center.set(.50,0);smoke.position.set(.168,ashY+.024,.130);p.root.add(smoke);
      const right=new T.Vector3();
      actions.push((t,camera)=>{
        const phase=(t%4.68)/4.68,between=T.MathUtils.smoothstep(phase,.06,.45)*(1-T.MathUtils.smoothstep(phase,.65,.98));
        const lift=.22*Math.sin(Math.PI*between);
        stick.root.position.set(.62-.452*between,.85+.248*between+lift,.042+.088*between);
        stick.root.rotation.z=-1.30*(1-between)+.08*between;
        const rise=T.MathUtils.smoothstep(phase,.39,.72),fade=1-T.MathUtils.smoothstep(phase,.83,.997);
        ember.visible=phase>.39&&phase<.85;ember.scale.setScalar(.45+.55*rise*fade);tip.visible=phase>.41&&phase<.98;
        smoke.visible=rise*fade>.006;smoke.material.opacity=rise*fade*.86;
        smoke.scale.set(.13+.14*rise,.09+.44*rise,1);smoke.material.rotation=.12*Math.sin(phase*tau);
        right.set(0,.206,0).applyEuler(stick.root.rotation).add(stick.root.position);
        const axis=camera.matrixWorld.elements;feet.root.rotation.y=Math.atan2(-axis[2],axis[0]);staff(camera,right);
      });
    }
    if(i===2){
      const colors=[indigo,cinnabar,P.teal,flax];for(let j=0;j<4;j++)silkRoll(p,-.67+j*.38,-.059,colors[j],.126);
      p.put(surface(18,8,(u,v)=>[.31+u*.54,.759-Math.max(0,v-.58)*.69+.014*Math.sin(u*11),.02+Math.min(v,.62)*.83]),indigo);
      for(let j=0;j<6;j++)p.line(flax,[[.327+j*.094,.77,.21],[.327+j*.094,.77,.49],[.327+j*.094,.49,.54]],.007);
    }
    const staffX=[-.43,.30,.64][i];
    if(i!==1)person(p.root,'merchant',staffX,.04,[-.87,-.84,-.90][i],[1.48,1.56,1.50][i],i+2,false);
    p.finish();
  }
  return actions;
}
