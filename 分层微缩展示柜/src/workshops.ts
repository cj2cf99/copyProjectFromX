import * as T from 'three';
import { Part,Y,card,hoop,surface,tau,texture } from './craft';
import { M } from './materials';
import { P,material } from './display';
import { workshopPaper,sleeveSilk } from './exhibit-art';
import { costume } from './art';
import { standUpright } from './people';
import { contact } from './waterfront';

export type CourtAction=(time:number,camera:T.Camera)=>void;
const skin=material(0xd5a482,.94),thread=material(0xd99a55,.77),binding=material(0xb99970,.89),cane=material(0xe7c38d,.72);
const smooth=(x:number,a:number,b:number)=>T.MathUtils.smoothstep(x,a,b);
const vector=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function moving(parent:T.Object3D,name:string){
  const o=new T.Group();o.name=name;o.userData.moving=true;parent.add(o);return o;
}
function lathe(rows:number[][],n=24){return new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n);}
const upperCut=lathe([[.033,0],[.092,.11],[.105,.45],[.078,1]],12);
const lowerCut=lathe([[.070,0],[.085,.24],[.094,.72],[.078,.94],[.065,1]],16);
const cuffCut=lathe([[.080,.92],[.083,.946],[.071,.974],[.065,.988],[.057,.984]],16);
const handPaper=new T.MeshBasicMaterial({color:0xf0e2d1,side:T.DoubleSide,transparent:true,alphaTest:.16,map:texture(112,80,c=>{
  const g=c.createLinearGradient(20,12,64,68);g.addColorStop(0,'#f2cfaa');g.addColorStop(.60,'#ddb18c');g.addColorStop(1,'#bb886a');
  c.fillStyle=g;c.strokeStyle='#9e735d';c.lineWidth=1.25;c.lineJoin='round';c.lineCap='round';
  const palm=new Path2D('M6 34 Q25 31 36 24 Q47 17 57 20 L72 15 Q78 15 75 20 L62 27 Q68 26 76 23 L95 21 Q100 22 96 26 L77 32 L99 29 Q105 30 99 35 L78 41 L96 39 Q101 40 96 45 L73 52 L84 51 Q89 52 85 56 L64 62 Q51 63 38 55 L12 55 Z');
  c.fill(palm);c.stroke(palm);
  for(const d of ['M42 29 Q51 30 58 27','M49 43 Q56 37 63 36','M56 52 Q61 49 66 49']){
    c.strokeStyle='#bb8b71';c.stroke(new Path2D(d));
  }
})});
const wristCut=lathe([[.031,0],[.042,.32],[.032,1]],10);
const brocade=new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide,map:texture(640,320,c=>{
  c.fillStyle='#9a3f3e';c.fillRect(0,0,640,320);
  for(let i=-1;i<4;i++)for(let j=0;j<2;j++){
    const cx=105+i*211+(j%2)*104,cy=84+j*150;c.save();c.translate(cx,cy);
    c.strokeStyle='#dfb26b';c.lineWidth=2.8;c.beginPath();c.ellipse(0,0,79,61,0,0,tau);c.stroke();
    for(let k=0;k<38;k++){const a=tau*k/38;c.fillStyle='#f0c888';c.beginPath();c.ellipse(85*Math.cos(a),67*Math.sin(a),3.1,3.7,a,0,tau);c.fill();}
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.fillStyle='#e5ac68';c.beginPath();c.moveTo(5,-15);c.quadraticCurveTo(17,-36,22,-13);c.quadraticCurveTo(34,-8,55,-22);
      c.quadraticCurveTo(48,5,29,10);c.quadraticCurveTo(40,23,54,28);c.quadraticCurveTo(19,28,14,9);c.lineTo(10,-9);c.closePath();c.fill();
      c.fillStyle='#55928b';c.beginPath();c.ellipse(32,0,13,4,-.38,0,tau);c.fill();c.fillStyle='#583635';c.fillRect(14,-20,3,3);c.restore();
    }
    c.restore();
  }
  for(let y=0;y<320;y+=3){c.fillStyle=y%2?'#472f251d':'#ffebbb32';c.fillRect(0,y,640,1);}
})});
// 示意手直接跟随操作点，整张人物原画保留自然站姿。
const gestureInk=new T.SpriteMaterial({transparent:true,alphaTest:.09,depthWrite:false,toneMapped:false,map:texture(144,112,c=>{
  c.lineJoin='round';c.lineCap='round';
  const outline=new Path2D('M120 63 L106 83 Q99 93 85 90 L63 84 Q52 80 45 70 L29 56 Q23 48 30 44 Q35 41 43 47 L53 53 L29 30 Q24 24 29 20 Q34 16 41 21 L68 40 L52 23 Q48 18 53 15 Q58 11 65 17 L85 33 L78 24 Q76 19 81 17 Q86 16 91 21 L107 35 Q118 45 120 63 Z');
  c.strokeStyle='#41695f';c.lineWidth=8;c.stroke(outline);
  c.fillStyle='rgba(213,239,215,.93)';c.fill(outline);
  c.strokeStyle='#9fbf9c';c.lineWidth=2.5;c.stroke(new Path2D('M56 52 Q66 55 72 50 M72 37 L82 46 M90 29 L99 39'));
})});
let shopCoat:T.SpriteMaterial;
export function shopWorker(parent:T.Object3D,name:string,x:number,y:number,z:number,height:number){
  if(!shopCoat){
    const source=costume('merchant',1)!;
    const map=texture(248,464,c=>{
      c.drawImage(source.map!.image,0,0,248,464);
      const fade=c.createLinearGradient(0,140,0,250);
      fade.addColorStop(0,'rgba(96,49,49,0)');fade.addColorStop(1,'rgba(96,49,49,.34)');
      c.globalCompositeOperation='source-atop';c.fillStyle=fade;c.fillRect(0,140,248,324);
    });
    shopCoat=source.clone();shopCoat.map=map;shopCoat.toneMapped=true;shopCoat.color.setHex(0xf0e7d6);standUpright(shopCoat);
  }
  const body=new T.Sprite(shopCoat),hand=new T.Sprite(gestureInk);
  body.name=name+'纸像';body.center.set(.5,.011);body.position.set(x,y,z);body.scale.set(height*248/454,height*464/454,1);
  hand.name=name+'操作示意手';hand.center.set(.26,.64);hand.scale.set(.174,.135,1);parent.add(body,hand);
  body.userData.moving=true;hand.userData.moving=true;
  const front=vector();
  return (camera:T.Camera,target:T.Vector3)=>{
    front.setFromMatrixColumn(camera.matrixWorld,2);
    hand.position.copy(target).addScaledVector(front,.042);
  };
}
export function paperWorker(parent:T.Object3D,name:string,style:number,x:number,y:number,z:number,height:number){
  const root=moving(parent,name),base=vector(x,y,z),body=new T.Sprite(workshopPaper[style].clone());
  body.name=name+'纸像';body.center.set(.5,style===1?13/464:style===2?15/464:.31);body.scale.set(height*248/(style?464:385),height,1);root.add(body);
  if(style){body.material.toneMapped=true;body.material.color.setHex(0xf0e7d6);}
  const right=vector(),up=vector(),front=vector(),sleeve=sleeveSilk[style],width=body.scale.x;
  const arms=[-1,1].map(side=>{
    const upper=new T.Mesh(upperCut,sleeve),lower=new Part(root),palm=new Part(root),wrist=new T.Mesh(wristCut,skin);
    root.add(upper,wrist);lower.put(lowerCut,sleeve);lower.put(cuffCut,binding);
    palm.root.name=name+(side<0?'左手':'右手');palm.root.scale.setScalar(.85);
    palm.put(card,handPaper,[-side*.014,0,.008],[-side*.146,.096,1]);
    return {upper,wrist,cuff:vector(),lower:lower.finish(),hand:palm.finish(),shoulder:vector(),elbow:vector()};
  });
  const axis=vector();
  function segment(o:T.Object3D,a:T.Vector3,b:T.Vector3){
    axis.subVectors(b,a);o.position.copy(a);o.scale.set(1,axis.length(),.70);o.quaternion.setFromUnitVectors(Y,axis.normalize());
  }
  return (camera:T.Camera,lean:number,bob:number,wrists:readonly T.Vector3[])=>{
    right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);front.setFromMatrixColumn(camera.matrixWorld,2);
    const cs=Math.cos(lean),sn=Math.sin(lean);body.material.rotation=lean;body.position.copy(base);body.position.y+=bob;
    const facing=T.MathUtils.clamp(axis.subVectors(wrists[1],wrists[0]).dot(right)/.20,-1,1);
    arms.forEach(({upper,lower,wrist,cuff,hand,shoulder,elbow},i)=>{
      const s=i?1:-1,dx=s*.158*width*facing,dy=height*((style?.735:.710)-body.center.y),w=wrists[i];
      shoulder.copy(body.position).addScaledVector(right,dx*cs-dy*sn).addScaledVector(up,dx*sn+dy*cs).addScaledVector(front,.014);
      elbow.lerpVectors(shoulder,w,.49).addScaledVector(right,s*.095*facing).addScaledVector(front,.045);elbow.y-=.13;
      cuff.lerpVectors(elbow,w,.79);
      segment(upper,shoulder,elbow);segment(lower,elbow,cuff);segment(wrist,cuff,w);
      hand.position.copy(w).addScaledVector(front,.029);hand.quaternion.copy(camera.quaternion);
    });
  };
}
export function weavingCourt(p:Part):CourtAction{
  const parent=p.root;
  for(const s of [-1,1]){
    p.rod(M.darkWood,[s*.92,.16,-.46],[s*.92,1.41,-.34],.068);
    p.rod(M.timber,[s*.92,.16,.77],[s*.92,.96,.65],.063);
    p.rod(M.timber,[s*.92,.55,.73],[s*.92,.83,-.43],.073);
    p.box(M.darkWood,s*.24,.33,-.86,.075,.35,.25);
  }
  p.box(M.wheelWood,0,.52,-.86,.72,.086,.37);
  p.box(P.fabric,0,.571,-.86,.645,.044,.31);
  for(const [y,z,r] of [[.80,.70,.093],[1.16,-.44,.057],[1.383,-.34,.045]])p.rod(M.wheelWood,[-1.02,y,z],[1.02,y,z],r,14);
  for(const s of [-1,1])p.rod(M.brass,[s*.88,1.37,-.33],[s*.88,1.21,-.16],.015,6);
  const warp=[0,1].map(i=>{
    const part=new Part(parent);part.root.userData.moving=true;part.root.position.set(0,.996,.254);
    for(let j=i;j<30;j+=2){const x=(j-14.5)*.049;
      part.rod(j%5<2?binding:M.silk,[x,0,0],[x,.165,-.694],.009,6);}
    return part.finish();
  });
  const textile=surface(28,10,(u,v)=>[(u-.5)*1.46,.829+.167*v+.008*Math.cos(u*41),.71-v*.456],true);
  p.put(textile,brocade);
  p.put(surface(24,9,(u,v)=>[(u-.5)*1.46,.828-.285*v,.71+.051*Math.sin(Math.PI*v*.72)],true),brocade);
  for(let j=0;j<43;j++){const x=(j-21)*.034;p.rod(j%3?binding:thread,[x,.545,.750],[x+.009,.490+(j%3)*.006,.749],.006,5);}
  const beater=new Part(parent);beater.root.name='织筘';beater.root.userData.moving=true;beater.root.position.set(0,1.383,-.32);
  for(const s of [-1,1])beater.rod(M.rosewood,[s*.79,0,0],[s*.79,-.37,.415],.032);
  for(let i=0;i<21;i++){const x=(i-10)*.075;beater.rod(binding,[x,-.18,.237],[x,-.35,.383],.008,5);}
  for(const [y,z] of [[-.18,.237],[-.35,.39]])beater.rod(M.wheelWood,[-.83,y,z],[.83,y,z],.035,8);
  beater.finish();
  const shuttle=new Part(parent);shuttle.root.name='锦机木梭';shuttle.root.userData.moving=true;
  const shape=new T.Shape();shape.moveTo(-.211,0);shape.quadraticCurveTo(-.09,.067,0,.066);shape.quadraticCurveTo(.12,.059,.211,0);
  shape.quadraticCurveTo(.09,-.067,0,-.066);shape.quadraticCurveTo(-.11,-.058,-.211,0);
  shuttle.put(new T.ExtrudeGeometry(shape,{depth:.042,bevelEnabled:true,bevelSegments:2,bevelSize:.013,bevelThickness:.009,curveSegments:10}).rotateX(-Math.PI/2),M.rosewood,[0,-.018,0]);
  shuttle.ball(P.ink,[0,.026,0],[.123,.016,.036]);shuttle.rod(thread,[-.083,.046,0],[.083,.046,0],.031,14);
  for(const x of [-.102,-.044,0,.042,.102])shuttle.put(hoop(.029,.005,14),binding,[x,.046,0],[1,1,1],[0,Math.PI/2,0]);shuttle.finish();
  for(let j=0;j<3;j++){const x=1.14+j*.155;p.cyl(M.timber,x,.30,-.23,.076,.26);p.cyl(j===1?P.teal:thread,x,.31,-.23,.093,.148,12);}
  const weaver=paperWorker(parent,'唐坊织女',0,0,.627,-.86,1.72),hands=[vector(),vector()];
  return (t,camera)=>{
    const turn=Math.floor(t/2.18),f=t/2.18-turn,send=turn%2?1:-1;
    const x=send*(.65-.18*smooth(f,.12,.31)-.94*smooth(f,.31,.57)-.18*smooth(f,.57,.73));
    const z=.167,y=1.054+.020*Math.sin(Math.PI*smooth(f,.31,.57));
    shuttle.root.position.set(x,y,z);shuttle.root.rotation.y=.045*send*Math.sin(Math.PI*smooth(f,.12,.73));
    const change=send*(1-2*smooth(f,.76,.96));warp[0].rotation.x=change*.089;warp[1].rotation.x=-change*.089;
    const beat=Math.sin(Math.PI*smooth(f,.73,.98));beater.root.rotation.x=-.22*beat;
    hands.forEach((hand,i)=>{
      const side=i?1:-1,grip=side===send?1-smooth(f,.31,.42):smooth(f,.44,.57);
      const rest=side*.52,handX=T.MathUtils.lerp(rest,x+side*.10,grip);
      hand.set(handX,T.MathUtils.lerp(1.11,y+.035,grip)-beat*.025,T.MathUtils.lerp(.035,z,grip)+beat*.057);
    });
    weaver(camera,-.042*x,.014*beat,hands);
  };
}
export function pitchPotCourt(p:Part):CourtAction{
  const parent=p.root,cz=.26;
  const vessel=lathe([[.07,.0],[.20,.02],[.203,.071],[.131,.108],[.190,.18],[.248,.34],[.216,.48],[.111,.60],
    [.078,.69],[.079,.805],[.110,.824],[.108,.866],[.070,.869],[.061,.835],[.059,.62],[.11,.52],[.016,.22]],40);
  const deck=.1505;
  contact(p,0,deck+.002,cz,.60,.46);p.put(vessel,M.bronze,[0,deck,cz]);
  for(const [r,y] of [[.178,.192],[.237,.515],[.212,.622],[.085,.925],[.105,1.006]])p.put(hoop(r,.012,34),M.brass,[0,y,cz],[1,1,1],[Math.PI/2,0,0]);
  for(const s of [-1,1])p.put(hoop(.076,.020,22),M.bronze,[s*.114,.862,cz],[1,.78,1]);
  for(let j=0;j<12;j++){const a=j*tau/12;p.ball(M.brass,[.223*Math.sin(a),.553,cz+.223*Math.cos(a)],[.023,.033,.019]);}
  const cast=[-1,1].map((s,i)=>{
    const x=s*1.32,z=s*.055-.12;
    const actor=paperWorker(parent,i?'投壶女客':'投壶男客',i+1,x,deck,z,i?1.72:1.84);
    const feet=new Part(parent);feet.root.userData.moving=true;feet.root.position.set(x,deck+.002,z);
    for(const side of [-1,1]){
      const dx=side*(i?.043:.160);contact(feet,dx,0,0,i?.15:.24,.17);
      contact(feet,dx,.0008,.004,i?.085:.154,.075);
    }
    feet.finish();
    contact(p,s*1.04,deck+.002,.34,.33,.30);
    for(let k=0;k<3;k++)p.rod(M.wheelWood,[s*1.04+k*.038,.28,.33],[s*1.03+(k-1)*.069,.77+k*.037,.36],.015,7);
    p.put(lathe([[.085,0],[.112,.018],[.095,.28],[.105,.32],[.083,.33],[.069,.24]],18),M.timber,[s*1.04,.165,.34]);
    p.put(hoop(.100,.012,24),M.brass,[s*1.04,.448,.34],[1,1,1],[Math.PI/2,0,0]);
    const tally=new Part(parent);tally.root.name=i?'乙方木筹':'甲方木筹';tally.root.userData.moving=true;
    tally.cyl(cane,0,.256,0,.023,.512,10);tally.ball(binding,[0,0,0],[.022,.024,.022]);
    for(const y of [.377,.411,.485])tally.cyl(i?P.teal:P.fabric,0,y,0,.025,.029,10);tally.finish();
    return {s,i,x,z,actor,feet:feet.root,tally:tally.root,hands:[vector(),vector()]};
  });
  const take=vector(),aim=vector(),release=vector(),follow=vector(),w=vector(),tip=vector(),start=vector(),end=vector(),direction=vector();
  const turnTime=3.55;
  return(t,camera)=>{
    const turn=Math.floor(t/turnTime),f=t/turnTime-turn;
    for(const {s,i,x,z,actor,feet,tally,hands} of cast){
      const active=turn%2===i,handIndex=s<0?1:0,settle=smooth(f,.62,.90);
      take.set(s*1.04,.695,.34);aim.set(s*1.28,1.56,z+.24);release.set(s*.82,1.58,cz+.045);follow.set(s*.94,1.17,cz+.075);
      if(active){
        if(f<.30)w.lerpVectors(take,aim,smooth(f,.025,.28));
        else if(f<.40)w.lerpVectors(aim,release,smooth(f,.30,.40));
        else if(f<.62)w.lerpVectors(release,follow,smooth(f,.41,.56));
        else w.lerpVectors(follow,take,settle);
        if(f<.40){
          const angle=s*(.13+.58*smooth(f,.08,.30)-.92*smooth(f,.30,.40));
          direction.set(Math.sin(angle),Math.cos(angle),.025).normalize();tip.copy(w).addScaledVector(direction,-.22);
        }else if(f<.76){
          const u=(f-.40)/.36;
          direction.set(Math.sin(-.21*s*(1-u)),Math.cos(.21*(1-u)),.025*(1-u)).normalize();
          start.set(Math.sin(-.21*s),Math.cos(.21),.025).normalize().multiplyScalar(-.22).add(release);
          end.set(s*.024,1.035,cz);tip.lerpVectors(start,end,u);tip.y+=.63*4*u*(1-u);
        }else{
          direction.set(0,1,0);tip.set(s*.024,1.035-.272*smooth(f,.76,.875),cz);
        }
      }else{
        w.copy(take);w.y+=.025*Math.sin(Math.PI*f);
        direction.set(0,1,0);tip.set(s*.024,.763-.32*smooth(f,.50,.81),cz);
      }
      tally.visible=active||f<.81;tally.position.copy(tip);tally.quaternion.setFromUnitVectors(Y,direction);
      hands[handIndex].copy(w);hands[1-handIndex].set(x+s*.153,1.033+.027*Math.sin(f*tau),z+.20);
      const gesture=active?Math.sin(Math.PI*smooth(f,.07,.74)):.14*Math.sin(f*tau);
      const right=camera.matrixWorld.elements;
      feet.rotation.y=Math.atan2(-right[2],right[0]);
      actor(camera,s*.012*gesture,-.004,hands);
    }
  };
}
