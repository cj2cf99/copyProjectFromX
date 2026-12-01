import * as T from 'three';
import { Part } from './craft';
import { M } from './materials';
import { P,plaque } from './display';
import { liftX,liftZ } from './landmarks';
import { journeyVisitor } from './people';
import {landingFeet,liftJourney} from './journey';
export {heights} from './journey';
export function buildLift(scene:T.Scene,groups:T.Group[]){
  const glass=new T.MeshStandardMaterial({color:0xa7d9dc,roughness:.20,metalness:.18,transparent:true,opacity:.16,depthWrite:false});
  function doorFrame(p:Part,z:number,w:number,m:T.Material){
    p.box(m,0,.29,z,w,.56,.047);p.box(m,0,1.52,z,w,.16,.047);
    for(const side of [-1,1])p.box(m,side*(w/2-.023),1.01,z,.046,.92,.047);
    p.box(glass,0,1.01,z,w-.087,.91,.018);
  }
  const landings:T.Group[][]=[];
  const indicators:T.Mesh[][]=[];
  groups.forEach((g,level)=>{
    const doorway=new T.Group();g.add(doorway);doorway.position.set(liftX,landingFeet[level],liftZ);doorway.rotation.y=Math.PI/2;
    const light=new T.Mesh(new T.BoxGeometry(level===0?.43:.12,level===0?.085:.23,.036),P.jade);light.position.set(level===0?0:.83,level===0?1.83:1.31,level===0?1.079:.737);const line:T.Mesh[]=[];indicators.push(line);if(level!==0){light.userData.moving=true;doorway.add(light);line.push(light);}
    const call=new Part(doorway);call.box(P.charcoal,.83,1.25,level===0?1.04:.698,.18,.45,.052);call.ball(M.brass,[.83,1.115,level===0?1.077:.735],[.044,.043,.017]);call.finish();
    landings.push([-1,1].map(side=>{
      const leaf=new Part(doorway);leaf.root.userData.moving=true;
      doorFrame(leaf,.70,.69,level===0?M.darkWood:P.steel);
      if(level===0){
        const band=new T.Mesh(new T.BoxGeometry(.53,.066,.027),P.jade);band.position.set(0,1.12,.767);leaf.root.add(band);line.push(band);
      }
      leaf.box(M.brass,side*.29,.82,.747,.024,1.57,.018);
      leaf.finish();return leaf.root;
    }));
    const p=new Part(g);p.root.position.set(liftX-liftZ,0,liftZ+liftX);p.root.rotation.y=Math.PI/2;
    if(level!==0){
      for(const dx of [-.83,.83])for(const dz of [-.66,.66]){
        p.box(P.charcoal,liftX+dx,1.42,liftZ+dz,.11,2.82,.12);
        p.box(M.brass,liftX+dx,1.42,liftZ+dz+.073,.045,2.74,.028);
      }
      p.box(P.glass,liftX,1.30,liftZ-.69,1.70,2.57,.065);
      p.box(P.teal,liftX,2.60,liftZ+.68,1.79,.40,.16);
      plaque(p,level===1?'衣局 · 换装':'电梯 · 登城',liftX,2.56,liftZ+.777,1.24,.24);
      p.box(M.gold,liftX,landingFeet[level]-.02,liftZ+.76,1.48,.04,.12);
    }
    p.finish();
  });
  const rig=new T.Group();rig.rotation.y=Math.PI/2;scene.add(rig);const p=new Part(rig);
  p.box(M.brass,0,.115,0,1.37,.16,1.13);
  p.box(P.teal,0,.85,-.53,1.32,1.48,.075);p.box(P.steel,0,1.66,0,1.41,.095,1.15);
  for(const side of [-1,1]){p.box(M.brass,side*.65,.90,.46,.043,1.50,.055);p.box(P.glass,side*.65,.40,0,.051,.46,1.08);}
  p.box(P.cream,0,1.58,0,.94,.044,.58);p.finish();
  const {sprite:rider,outfits}=journeyVisitor(scene),riderWidth=rider.scale.x;
  const doors=[-1,1].map(s=>{const d=new Part(rig);
    doorFrame(d,.56,.64,P.steel);d.box(M.brass,s*.26,.83,.605,.022,.65,.018);
    d.finish();return d.root;});
  const shafts=new Part(scene);shafts.root.position.set(liftX,0,liftZ);shafts.root.rotation.y=Math.PI/2;
  for(const x of [-.73,.73]){
    shafts.box(P.steel,x,.50,-.54,.057,1,.062);shafts.box(P.charcoal,x*.62,.50,-.62,.026,1,.027);
  }
  shafts.finish();
  return(t:number,levels:number[],top:number,following=false)=>{
    const v=liftJourney(t),start=levels[v.from]+landingFeet[v.from],end=levels[v.to]+landingFeet[v.to];
    const feet=T.MathUtils.lerp(start,end,v.mix),y=feet-.195,cut=levels[top]+(top===0?2.02:2.76);
    rig.position.set(liftX,y,liftZ);rig.visible=following||y+1.25<cut+.65;
    shafts.root.position.y=levels[2]+.06;shafts.root.scale.y=(following?Math.max(cut,y+1.72):cut)-shafts.root.position.y;
    rider.material=outfits[v.ancient?1:0];
    rider.position.set(v.x,feet,v.z);rider.visible=v.floor>=top;
    rider.scale.x=riderWidth*(v.walking?1+.036*Math.sin(t*7):1);
    indicators.forEach((row,i)=>row.forEach(lamp=>lamp.material=v.floor===i&&v.open>.1?P.jade:P.honey));
    landings.forEach((pair,i)=>pair.forEach((leaf,k)=>leaf.position.x=(k?1:-1)*(.35+.54*(v.floor===i?v.open:0))));
    doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.326+.54*v.open));
    return {...v,y,feet};
  };
}
