import * as T from 'three';
import { Part } from './craft';
import { M } from './materials';
import { P,plaque } from './display';
import { liftX,liftZ } from './landmarks';
import { dress,person } from './people';

export const heights=[0,-6.25,-12.40];
export function liftJourney(t:number){
  const route=[2,1,0,1,2],stops=['地面','旅游层','地铁层'],span=5.1;
  const u=t%(4*span),i=Math.floor(u/span),from=route[i],to=route[i+1],s=u-i*span;
  const k=T.MathUtils.clamp((s-2.38)/(span-2.38),0,1),mix=k*k*(3-2*k);
  const open=s<.47?s/.47:s<1.71?1:s<2.23?1-(s-1.71)/.52:0;
  const ancient=from===0||(from===1&&(to===0?s>=1.05:s<1.05));
  return {from,to,mix,open,ancient,label:stops[from]};
}
export function buildLift(scene:T.Scene,groups:T.Group[]){
  groups.forEach((g,level)=>{
    const p=new Part(g);p.root.position.set(liftX-liftZ,0,liftZ+liftX);p.root.rotation.y=Math.PI/2;
    if(level!==0){
      for(const dx of [-.83,.83])for(const dz of [-.66,.66]){
        p.box(P.charcoal,liftX+dx,1.42,liftZ+dz,.11,2.82,.12);
        p.box(M.brass,liftX+dx,1.42,liftZ+dz+.073,.045,2.74,.028);
      }
      p.box(P.glass,liftX,1.30,liftZ-.69,1.70,2.57,.065);
      p.box(P.teal,liftX,2.60,liftZ+.68,1.79,.40,.16);
      plaque(p,level===1?'衣局 · 换装':'电梯 · 登城',liftX,2.56,liftZ+.777,1.24,.24);
      p.box(P.chalk,liftX,.10,liftZ,1.64,.20,1.35);
      p.box(M.gold,liftX,.215,liftZ+.72,1.48,.04,.09);
    }
    p.finish();
  });
  const rig=new T.Group();rig.rotation.y=Math.PI/2;scene.add(rig);const p=new Part(rig);
  p.box(M.brass,0,.115,0,1.37,.16,1.13);
  p.box(P.teal,0,.85,-.53,1.32,1.48,.075);p.box(P.steel,0,1.66,0,1.41,.095,1.15);
  for(const side of [-1,1]){p.box(M.brass,side*.65,.90,.46,.043,1.50,.055);p.box(P.glass,side*.65,.40,0,.051,.46,1.08);}
  p.box(P.cream,0,1.58,0,.94,.044,.58);p.finish();
  const rider=person(rig,'modern',0,.204,.07,1.20,1,false);
  const doors=[-1,1].map(s=>{const d=new Part(rig);
    d.box(P.steel,0,.91,.56,.64,1.39,.045);
    d.box(P.glass,0,1.05,.589,.50,.89,.021);d.box(M.brass,s*.26,.83,.605,.022,.65,.018);
    d.finish();return d.root;});
  const shafts=new Part(scene);shafts.root.position.set(liftX,0,liftZ);shafts.root.rotation.y=Math.PI/2;
  for(const x of [-.73,.73]){
    shafts.box(P.steel,x,.50,-.54,.057,1,.062);shafts.box(P.charcoal,x*.62,.50,-.62,.026,1,.027);
  }
  shafts.finish();let last='';
  return(t:number,levels:number[],top:number)=>{
    const v=liftJourney(t),y=levels[v.from]+(levels[v.to]-levels[v.from])*v.mix+.09,cut=levels[top]+(top===0?2.02:2.76);
    rig.position.set(liftX,y,liftZ);rig.visible=y+1.25<cut+.65;
    shafts.root.position.y=levels[2]+.06;shafts.root.scale.y=cut-shafts.root.position.y;
    const role=v.ancient?'lady':'modern';if(last!==role){dress(rider,role,v.ancient?2:1);last=role;}
    doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.326+.54*v.open));
    return {...v,y};
  };
}
