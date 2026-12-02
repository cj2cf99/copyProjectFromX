import * as T from 'three';
import {Part, orb, surface, tau, type V} from './craft';
import {material, P} from './display';
import {M} from './materials';

const honey=material(0xac6933,.34), cream=material(0xe5bd7c,.42), mane=material(0x774128,.64);
const green=material(0x496c58,.83), wine=material(0x95523d,.85), ivory=material(0xd2b991,.82);
const skin=material(0xc39671,.89), timber=material(0x75462d,.65), brass=material(0xb48b50,.58);
type Ring=[number,number,number,number,number];

// 沿骨线放置椭圆断面；膝、飞节、驼颈与下颌可以各自收放。
function sculpt(p:Part,m:T.Material,rings:Ring[]){
  const path=new T.CatmullRomCurve3(rings.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'catmullrom',.36);
  const side=new T.Vector3(),normal=new T.Vector3(),binormal=new T.Vector3(),center=new T.Vector3();
  const geometry=surface(18,(rings.length-1)*4,(u,v)=>{
    path.getPoint(v,center);path.getTangent(v,normal);
    side.set(0,0,1).addScaledVector(normal,-normal.z).normalize();binormal.crossVectors(normal,side);
    const t=v*(rings.length-1),i=Math.min(rings.length-2,Math.floor(t)),f=t-i;
    const a=T.MathUtils.lerp(rings[i][3],rings[i+1][3],f),b=T.MathUtils.lerp(rings[i][4],rings[i+1][4],f);
    return center.addScaledVector(side,a*Math.cos(tau*u)).addScaledVector(binormal,b*Math.sin(tau*u)).toArray() as V;
  });
  p.put(geometry,m);
}
function limb(q:Part,m:T.Material,arm:V[],thick:number,grip='握'){
  q.rod(m,arm[0],arm[1],thick,10,.77);q.ball(m,arm[1],[thick*.82,thick*.83,thick*.81]);
  const plucking=grip==='拨',forearm=plucking?new Part(q.root):q;
  let wrist=arm[2];
  if(plucking){
    forearm.root.userData.moving=true;forearm.root.position.fromArray(arm[1]);
    wrist=[arm[2][0]-arm[1][0],arm[2][1]-arm[1][1],arm[2][2]-arm[1][2]];
  }
  forearm.rod(m,plucking?[0,0,0]:arm[1],wrist,thick*.77,10,.60);
  const side=arm[0][0]>0?-1:1,hand=new Part(forearm.root);hand.root.position.fromArray(wrist);
  hand.root.userData.moving=grip!=='握';
  hand.put(orb,skin,[0,0,.005],[.029,.019,.021],[0,0,side*.25]);
  hand.rod(skin,[0,.008,.011],[side*.023,.024,.018],.009,7,.53);
  for(let k=0;k<4;k++){
    const x=(k-1.5)*.012;
    if(grip==='笛'){
      hand.line(skin,[[x,.010,.012],[x+side*.012,.022,.025],[x+side*.018,-.002,.024]],.0058,6);
    }else{
      const reach=grip==='拨'&&k===1?.054:.029-.004*k;
      hand.rod(skin,[side*.012,.011-k*.007,.015],[side*reach,.013-k*.008,.023],.0058,6,.67);
    }
  }
  hand.finish();return plucking?forearm.finish():hand.root;
}
function head(q:Part,y:number,tilt:number){
  q.put(orb,skin,[0,y,0],[.093,.122,.087],[0,0,tilt]);
  q.ball(M.hair,[0,y+.077,-.009],[.096,.061,.088]);
  q.ball(M.hair,[-.018,y+.14,-.025],[.048,.048,.05]);
  q.ball(skin,[0,y-.003,.087],[.022,.035,.021]);
  for(const s of [-1,1]){
    q.rod(M.hair,[s*.026,y+.024,.080],[s*.057,y+.028,.069],.006,5);
    q.ball(P.ink,[s*.040,y+.010,.079],[.010,.006,.006]);
  }
  q.rod(wine,[-.018,y-.044,.078],[.018,y-.044,.078],.005,5);
}
function musician(parent:Part,x:number,z:number,angle:number,kind:number,robe:T.Material){
  const q=new Part(parent.root);q.root.position.set(x,1.70,z);q.root.rotation.y=angle;
  const hands:T.Object3D[]=[];
  q.ball(robe,[0,.119,0],[.139,.136,.106]);
  q.put(orb,robe,[-.012,.253,.002],[.133,.170,.095],[0,0,-.09]);
  for(const s of [-1,1]){
    q.rod(robe,[s*.056,.11,0],[s*.153,.065,.113],.073,10,.86);
    q.rod(robe,[s*.153,.065,.113],[s*.03,.047,.175],.062,9,.65);
  }
  q.line(ivory,[[-.080,.357,.052],[.010,.282,.094],[.083,.328,.066]],.011);
  q.cyl(wine,0,.173,.002,.115,.033,12);head(q,.463,kind===0?-.14:.05);
  if(kind===0){
    q.put(orb,brass,[-.058,.233,.149],[.088,.110,.037],[0,0,-.34]);
    q.put(orb,ivory,[-.059,.234,.177],[.078,.096,.016],[0,0,-.34]);
    q.rod(timber,[-.039,.269,.168],[.141,.526,.172],.030,9,.68);
    for(let k=0;k<4;k++){
      q.rod(brass,[-.077+k*.010,.190,.195],[.115+k*.006,.486,.196],.0025,5);
      const y=.402+k*.032,x=.058+k*.021;q.rod(ivory,[x-.023,y+.014,.199],[x+.020,y-.012,.199],.004,5);
    }
    q.rod(timber,[.101,.488,.169],[.175,.514,.168],.010);
    hands.push(limb(q,robe,[[-.10,.33,.02],[-.182,.246,.107],[-.085,.223,.178]],.046,'拨'));
    hands.push(limb(q,robe,[[.091,.333,.033],[.178,.264,.096],[.096,.414,.180]],.045,'按'));
  }else if(kind===1){
    q.rod(cream,[-.074,.407,.129],[.238,.468,.152],.017,9);
    for(let k=0;k<5;k++)q.ball(timber,[.030+k*.035,.442+k*.006,.155],[.006,.005,.004]);
    hands.push(limb(q,robe,[[-.095,.33,.022],[-.163,.312,.114],[.006,.413,.129]],.045,'笛'));
    hands.push(limb(q,robe,[[.096,.33,.015],[.202,.348,.093],[.144,.443,.136]],.045,'笛'));
  }else if(kind===2){
    for(let k=0;k<7;k++)q.rod(cream,[(k-3)*.024,.22+k*.009,.132],[(k-3)*.024,.398,.132],.013,8);
    q.box(wine,0,.312,.135,.171,.018,.037);
    limb(q,robe,[[-.10,.331,.023],[-.155,.248,.091],[-.064,.329,.148]],.045);
    limb(q,robe,[[.10,.331,.023],[.15,.25,.089],[.068,.351,.148]],.045);
  }else{
    q.put(orb,wine,[0,.184,.168],[.128,.075,.080]);
    for(const s of [-1,1]){
      q.ball(ivory,[s*.103,.188,.17],[.033,.069,.076]);
      limb(q,robe,[[s*.09,.33,.02],[s*.172,.286,.068],[s*.128,.218,.156]],.045);
    }
  }
  q.finish();
  return (time:number)=>hands.forEach((hand,i)=>{
    if(kind===0&&i===0){
      const f=(time%2.88)/2.88,s=T.MathUtils.smoothstep;
      const lift=s(f,.08,.34)*(1-s(f,.39,.51)),echo=s(f,.51,.60)*(1-s(f,.65,.78));
      hand.rotation.z=.87*lift-.19*echo;hand.rotation.y=-.28*lift;return;
    }
    const beat=Math.sin(time*(kind===0?8.7:4.35)+i*1.6);
    hand.rotation.z=.09*beat;hand.rotation.x=.10*beat;
  });
}
export function caravan(p:Part){
  sculpt(p,honey,[[-1.12,1.27,0,.035,.06],[-.94,1.28,0,.31,.32],[-.66,1.27,0,.42,.45],[-.13,1.26,0,.39,.41],[.42,1.27,0,.43,.45],[.76,1.35,0,.32,.35],[.88,1.40,0,.10,.16]]);
  for(const [x,z,knee,ankle,foot,back] of [[.59,.25,.69,.65,.71,0],[.60,-.25,.82,.88,1.03,0],[-.68,.24,-.53,-.88,-.73,1],[-.68,-.24,-.78,-1.04,-1.14,1]]){
    sculpt(p,honey,[[x,1.37,z,.184,.22],[x,1.03,z,.143,.175],[knee,.79,z,.098,.11],[ankle,.49,z,.079,back?.122:.079],[foot-.043,.29,z,.060,.068],[foot,.233,z,.074,.073]]);
    for(const side of [-1,1])p.put(orb,cream,[foot+.057,.204,z+side*.046],[.136,.061,.057],[0,-side*.12,0]);
  }
  sculpt(p,honey,[[.58,1.39,0,.32,.31],[.90,1.43,0,.276,.29],[1.07,1.62,0,.218,.24],[1.12,1.89,0,.165,.186],[1.18,2.16,0,.137,.156],[1.30,2.27,0,.155,.145]]);
  sculpt(p,honey,[[1.13,2.21,0,.051,.059],[1.29,2.28,0,.164,.171],[1.43,2.27,0,.145,.138],[1.58,2.24,0,.115,.094],[1.69,2.235,0,.074,.056]]);
  p.ball(cream,[1.51,2.159,0],[.186,.057,.102]);
  for(const s of [-1,1]){
    p.put(orb,honey,[1.214,2.427,s*.099],[.063,.112,.047],[s*.52,0,.28]);
    p.ball(mane,[1.407,2.310,s*.128],[.048,.035,.025]);p.ball(P.ink,[1.420,2.314,s*.148],[.026,.026,.014]);
    p.ball(ivory,[1.432,2.323,s*.16],[.007,.007,.005]);p.ball(mane,[1.627,2.252,s*.086],[.025,.012,.011]);
    p.line(timber,[[1.66,2.21,s*.072],[1.55,2.202,s*.111],[1.42,2.199,s*.143]],.009,6);
    p.line(wine,[[1.58,2.295,s*.064],[1.54,2.229,s*.116],[1.46,2.183,s*.143],[1.28,2.29,s*.163],[1.18,2.36,s*.125]],.014,7);
    p.line(timber,[[1.47,2.175,s*.141],[1.17,1.90,s*.228],[.85,1.66,s*.347],[.32,1.57,s*.401]],.014,6);
  }
  for(let j=0;j<6;j++)p.put(orb,mane,[1.01+j*.027,1.68+j*.092,0],[.080,.107,.105],[0,0,.30]);
  sculpt(p,mane,[[-.97,1.38,0,.055,.059],[-1.11,1.23,.01,.037,.043],[-1.14,.95,.02,.032,.035],[-1.19,.79,.07,.047,.075],[-1.23,.72,.09,.020,.023]]);
  for(const x of [-.53,.49])p.ball(honey,[x,1.54,0],[.30,.37,.26]);
  for(const s of [-1,1]){
    p.put(surface(16,7,(u,v)=>[(u-.5)*1.60,1.68-v*(.31+.062*Math.cos((u-.5)*Math.PI)),s*(.38+v*.09)],s>0),green);
    p.line(cream,[[-.80,1.36,s*.47],[0,1.306,s*.47],[.80,1.36,s*.47]],.016);
    for(let j=-4;j<=4;j++){
      const x=j*.162;p.line(cream,[[x-.06,1.55,s*.435],[x,1.45,s*.46],[x+.06,1.55,s*.435]],.012,6);
      p.ball(brass,[x,1.319+.033*Math.abs(x),s*.464],[.021,.038,.02]);
    }
  }
  p.box(timber,0,1.652,0,1.86,.074,1.08);p.box(wine,0,1.697,0,1.85,.031,1.075);
  const seats:[number,number,number,number,T.Material][]=[[-.69,.27,.20,0,wine],[-.21,.30,.05,1,green],[.40,.29,-.16,2,ivory],[.75,.02,1.18,3,green],[-.70,-.28,-2.70,1,ivory],[-.17,-.29,3.03,3,wine],[.39,-.30,2.76,0,green]];
  const players=seats.map(([x,z,a,k,m])=>musician(p,x,z,a,k,m));
  const q=new Part(p.root);q.root.position.set(.018,1.72,-.025);
  q.put(new T.LatheGeometry([[.134,0],[.151,.03],[.124,.17],[.079,.35],[.070,.39]].map(([r,y])=>new T.Vector2(r,y)),18),wine);
  q.put(orb,ivory,[.018,.448,0],[.107,.148,.074],[0,0,-.18]);head(q,.628,-.20);
  for(const s of [-1,1]){
    const wrist:V=s<0?[-.224,.60,.078]:[.256,.565,.084];
    limb(q,ivory,[[s*.073,.501,.009],[s*.179,.464,.044],wrist],.042);
    q.line(green,[wrist,[wrist[0]+s*.055,wrist[1]+.067,.066],[wrist[0]+s*.112,wrist[1]+.053,.047],[wrist[0]+s*.153,wrist[1]-.068,.041]],.023);
  }
  q.finish();
  return (time:number)=>{for(const play of players)play(time);};
}
