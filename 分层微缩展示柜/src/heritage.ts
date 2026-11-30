import * as T from 'three';
import { Part,hoop,surface,tau,texture,type V } from './craft';
import { M } from './materials';
import { P,material,plaque } from './display';
import { weavingCourt,pitchPotCourt,type CourtAction } from './workshops';
import { lantern } from './architecture';
import { person } from './people';

const clay=material(0xca864d),ochre=material(0xd9a563),celadon=material(0x648977,.41),stone=material(0x9a998a),stoneCut=material(0x687064);
const weave=new T.MeshStandardMaterial({roughness:.89,map:texture(192,192,c=>{
  c.fillStyle='#866342';c.fillRect(0,0,192,192);
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
    const k=(i+j)%2;c.fillStyle=k?'#c9a262':'#a78050';c.fillRect(i*16+1,j*16+1,k?14:11,k?10:14);
    c.fillStyle='#e5c790';c.fillRect(i*16+2,j*16+2,k?12:2,k?2:12);
  }
})});
function turned(p:Part,m:T.Material,x:number,y:number,z:number,profile:number[][],n=28){
  p.put(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),m,[x,y,z]);
}
function ring(p:Part,m:T.Material,x:number,y:number,z:number,r:number,t:number){
  p.put(hoop(r,t,32),m,[x,y,z],[1,1,1],[Math.PI/2,0,0]);
}
function beast(p:Part,x:number,y:number,z:number,size:number,m:T.Material,cat:boolean){
  const q=new Part(p.root);q.root.position.set(x,y,z);q.root.scale.setScalar(size);
  q.ball(m,[0,.42,-.04],[.34,.42,.31]);q.ball(m,[0,.88,.12],[.39,.33,.28]);
  for(const s of [-1,1]){
    q.ball(m,[s*.205,.18,.13],[.112,.19,.15]);q.ball(m,[s*.23,.105,-.16],[.16,.11,.17]);
    q.put(new T.ConeGeometry(.12,.22,8),m,[s*.26,1.15,.08],[1,1,.72],[0,0,-s*.26]);
    q.ball(cat?P.ivory:m,[s*.16,.92,.357],[.126,.085,.043]);q.ball(cat?P.ink:M.darkWood,[s*.16,.936,.395],[.038,.049,.019]);
    q.ball(m,[s*.081,.798,.385],[.11,.086,.068]);
    for(let j=0;j<6;j++){const a=j*.65;q.ball(cat?(j%2?P.fabric:celadon):m,[s*(.29+.034*Math.sin(a)),.68+j*.076,.12+.053*Math.cos(a)],[.065,.078,.055]);}
  }
  q.ball(cat?P.fabric:m,[0,.85,.424],[.082,.045,.043]);
  if(cat){for(let i=0;i<8;i++){
    const a=i*tau/8;q.ball(i%2?P.teal:P.fabric,[.11*Math.cos(a),.47+.13*Math.sin(a),.266],[.070,.061,.018]);}
    for(const s of [-1,1])for(let j=0;j<3;j++)q.rod(P.ink,[s*.035,1.06+j*.041,.33-j*.045],[s*(.19-j*.04),1.04+j*.043,.33-j*.042],.015);
  }else{
    // 石刻的垂眉、圈鬃、门牙与踩球前爪刻在同一石座上。
    const cut=stoneCut;
    for(const side of [-1,1]){
      q.line(m,[[side*.055,1.01,.322],[side*.16,1.045,.345],[side*.265,1.007,.300]],.044,9);
      for(let j=0;j<5;j++){const a=-.68+j*.42,x=side*(.255+.080*Math.cos(a)),y=.86+.23*Math.sin(a),z=.25-.055*j;
        const ring:V[]=Array.from({length:11},(_,k)=>{const f=k/10,t=f*tau*1.21,r=.056*(1-.75*f);return[x+r*Math.cos(t),y+r*Math.sin(t),z+.012*f];});
        q.line(m,ring,.020,6);}
      q.ball(m,[side*.089,.737,.414],[.024,.037,.019]);q.line(cut,[[side*.04,.757,.431],[side*.108,.746,.408],[side*.168,.77,.368]],.009,6);
      for(let j=0;j<3;j++)q.ball(m,[side*.217+(j-1)*.045,.112,.267],[.032,.035,.067]);
    }
    q.ball(m,[-.225,.12,.236],[.138,.124,.137]);q.line(cut,[[-.305,.11,.326],[-.221,.175,.348],[-.128,.125,.340]],.007);
    q.line(m,[[.29,.28,-.15],[.42,.42,-.31],[.38,.65,-.39],[.24,.74,-.35]],.064);}
  q.finish();
}
function drum(p:Part,x:number,y:number,z:number,r:number){
  const body=new Part(p.root);body.root.position.set(x,y,z);body.root.rotation.z=.99;
  turned(body,P.fabric,0,0,0,[[r*.71,-r*1.1],[r*.97,-r*.62],[r,0],[r*.97,r*.62],[r*.71,r*1.1]]);
  for(const s of [-1,1]){
    body.cyl(P.ivory,0,s*r*1.1,0,.73*r,.039);ring(body,M.gold,0,s*r*1.08,0,.73*r,.024);
  }
  for(let j=0;j<12;j++){const a=j*tau/12,b=a+tau/12;
    body.line(M.silk,[[.73*r*Math.cos(a),-r*1.08,.73*r*Math.sin(a)],[r*Math.cos(b),0,r*Math.sin(b)],[.73*r*Math.cos(a),r*1.08,.73*r*Math.sin(a)]],.015);}
  body.finish();
}
function stringInstrument(p:Part){
  const q=new Part(p.root);q.root.rotation.z=-.32;q.root.position.set(-.13,.26,0);
  q.ball(M.darkWood,[0,.47,0],[.34,.43,.14]);q.ball(weave,[0,.47,.09],[.296,.364,.083]);
  q.box(M.darkWood,0,1.25,0,.12,1.40,.12);q.ball(M.timber,[0,2,0],[.11,.17,.082]);q.box(M.brass,0,.48,.184,.228,.038,.04);
  for(let i=0;i<3;i++){q.rod(M.silk,[(i-1)*.022,.39,.174],[(i-1)*.021,1.97,.071],.009,5);
    const s=i%2?1:-1;q.rod(M.timber,[0,1.75+i*.123,0],[s*.22,1.75+i*.123,0],.035,7,1.5);}
  q.finish();
}
function shackle(p:Part){
  for(const [w,h,y] of [[.71,.13,.10],[.48,1.05,.67],[.55,.12,1.25],[.64,.10,1.34]])p.box(stone,0,y,0,w,h,w*.91);
  beast(p,0,1.36,0,.72,stone,false);
  p.put(hoop(.087,.024,20),M.bronze,[0,1.03,.254]);
  p.line(M.wheelWood,[[.065,1.03,.28],[.24,.81,.34],[.19,.55,.35],[.06,.56,.30]],.023);
}
function tigerTally(p:Part){
  // 两扇错开陈列，错金纹与背脊的合缝从侧面可见。
  for(const side of [-1,1]){
    const q=new Part(p.root);q.root.position.set(-.08,.31,side*.20);q.root.scale.set(1,1,.57);
    q.ball(M.bronze,[0,.49,0],[.70,.22,.22]);q.ball(M.bronze,[.59,.58,.015],[.23,.22,.20]);q.ball(M.bronze,[.78,.52,.025],[.17,.11,.15]);
    for(const a of [-1,1]){q.ball(M.bronze,[a*.42,.28,.03],[.09,.23,.13]);q.ball(M.bronze,[a*.42+.07,.10,.065],[.18,.072,.13]);}
    q.put(new T.ConeGeometry(.078,.18,8),M.bronze,[.54,.811,.05]);
    q.line(M.bronze,[[-.54,.53,0],[-.81,.50,0],[-1.0,.31,0],[-.99,.17,0],[-.85,.21,0]],.055);
    for(let j=0;j<10;j++){const x=(j-4.5)*.093;
      q.line(M.gold,[[x-.025,.43,.20],[x,.55,.218],[x+.029,.52,.20]],.012,5);}
    q.ball(M.gold,[.70,.62,.164],[.034,.026,.02]);q.finish();
  }
}
function teaBasket(p:Part){
  for(const [x,z,r,h] of [[-.37,.04,.42,.78],[.47,-.04,.29,.53]]){
    turned(p,weave,x,.23,z,[[0,0],[r*.74,.016],[r*.99,h*.82],[r,h],[r-.037,h],[r*.75,.12]]);
    ring(p,M.wheelWood,x,.24+h,z,r,.032);
    p.line(M.wheelWood,Array.from({length:21},(_,i)=>[x+r*Math.cos(i*Math.PI/20),.24+h+r*.85*Math.sin(i*Math.PI/20),z] as V),.034);
    for(let j=0;j<25;j++){const a=j*2.4,rr=r*Math.sqrt((j+.5)/26)*.83;
      p.put(new T.SphereGeometry(1,6,4),j%2?P.teal:P.moss,[x+rr*Math.cos(a),.24+h-.07+.08*(1-rr/r),z+rr*Math.sin(a)],[.084,.034,.034],[.2,a,.4]);}
  }
}
function silkworm(p:Part){
  p.put(surface(16,9,(u,v)=>[(u-.5)*1.77,.34+.12*Math.sin(v*Math.PI)+.09*Math.cos(u*4.1),(.5-v)*.83*Math.sin(u*Math.PI)],true),P.moss);
  const spine:V[]=[];for(let j=0;j<13;j++){
    const f=j/12,x=-.64+f*1.23,y=.52+.42*f**4,z=.08*Math.sin(f*4);
    const r=.123+.044*Math.sin(f*Math.PI);p.ball(M.gold,[x,y,z],[r,r*.82,r]);spine.push([x,y+r*.78,z]);
    for(const s of [-1,1])if(j>1&&j<11&&j%2===0)p.rod(M.brass,[x,y-.04,z+.06*s],[x-.04,y-.14,z+.14*s],.020);
  }p.line(M.brass,spine,.014);
}
function skiff(p:Part){
  for(const side of [-1,1]){
    p.put(surface(20,4,(u,v)=>{const q=u*2-1;return[q*1.12,.28+.29*v+.26*q**4,side*(.13+.19*v)*(1-q*q)];},side<0),M.timber);
    p.line(M.brass,Array.from({length:19},(_,j)=>{const q=j/9-1;return[q*1.12,.58+.26*q**4,side*.32*(1-q*q)] as V;}),.019);
  }
  for(let j=-2;j<=2;j++)p.box(M.wheelWood,j*.32,.48,0,.12,.07,.46*(1-(j*.235)**2));
  p.rod(M.timber,[-.76,.28,.47],[.37,.87,-.48],.031);p.put(new T.SphereGeometry(1,12,8),M.timber,[-.77,.28,.48],[.23,.035,.073],[0,.65,.28]);
}
const exhibits=[
  ['绥德石狮','陕北',-25.3,-17.79],['安塞腰鼓','陕北',-18.5,-17.79],['说书三弦','陕北',-11.6,-17.79],
  ['关中拴马桩','关中',-4.1,-17.79],['凤翔泥坐虎','关中',3.4,-17.79],['错金杜虎符','关中',10.8,-17.79],
  ['石泉铜蚕','陕南',28.04,-10.2],['汉中茶篓','陕南',28.04,-.60],['汉水木舟','陕南',28.04,14.03],
] as const;
export {exhibits};
export function culturalWalk(parent:T.Object3D,p:Part){
  for(const [i,[name,region,x,z]] of exhibits.entries()){
    const g=new Part(parent);g.root.name=name;g.root.position.set(x,0,z);if(i>=6)g.root.rotation.y=-Math.PI/2;
    g.box(M.stone,0,.065,0,2.86,.13,1.14);g.box(i<3?clay:i<6?stone:celadon,0,.18,0,2.44,.14,.91);
    switch(i){case 0:beast(g,0,.25,0,1.20,stone,false);break;case 1:drum(g,-.04,.85,0,.49);for(const s of [-1,1])g.rod(M.timber,[s*.55,.3,.24],[s*.47,.86,-.26],.036);break;
      case 2:stringInstrument(g);break;case 3:shackle(g);break;case 4:beast(g,0,.24,0,1.10,P.ivory,true);break;case 5:tigerTally(g);break;
      case 6:silkworm(g);break;case 7:teaBasket(g);break;case 8:skiff(g);break;}
    plaque(g,region+' · '+name.replace(/^关中/,''),0,.23,.59,2.25,.27,['#674538','#31534e','#3c5363'][Math.floor(i/3)]);g.finish();
  }
  for(const [x,z,name,ang] of [[-27.8,-17.75,'陕 北',0],[-7.35,-17.73,'关 中',0],[28.1,-14.08,'陕 南',-Math.PI/2],[28.38,6.64,'了解三秦',-Math.PI/2]] as const){
    const g=new Part(parent);g.root.position.set(x,0,z);g.root.rotation.y=ang;
    g.box(M.blocks,0,.28,0,.81,.56,.51);g.box(M.rosewood,0,.99,0,.76,1.42,.19);
    plaque(g,name,0,1.13,.115,.87,.43);g.finish();
  }
  for(let i=0;i<28;i++)p.box(i%5===0?M.brass:M.stone,-28+i*2.02,.047,-17.02,1.89,.04,.095);
  for(let i=0;i<16;i++)p.box(i%5===0?M.brass:M.stone,27.22,.047,-15.8+i*2.05,.095,.04,1.91);
}
function chimes(p:Part){
  for(const s of [-1,1]){p.box(M.stone,s*1.66,.19,0,.52,.32,.57);p.cyl(M.lacquer,s*1.66,1.28,0,.124,2.04);p.ball(M.brass,[s*1.66,2.38,0],[.16,.15,.16]);}
  for(let row=0;row<2;row++){
    const y=1.33+row*.94;p.box(M.lacquer,0,y,0,3.44,.14,.13);p.box(M.gold,0,y+.051,.08,3.47,.025,.026);
    for(let i=0;i<6;i++){const x=(i-2.5)*.52,r=.147+(5-i)*.014,h=.27+(5-i)*.037;
      p.rod(M.brass,[x,y-.06,0],[x,y-.22,0],.030);
      turned(p,M.bronze,x,y-.21-h,0,[[r*.97,0],[r,h*.11],[r*.74,h*.77],[r*.5,h],[.04,h+.035]],18);
      for(let j=0;j<3;j++)for(const side of [-1,1])p.ball(M.brass,[x+side*r*.42,y-.27-j*.057,r*.78],[.027,.023,.016]);
    }
  }
}
function camel(p:Part){
  const glaze=material(0xcb9150,.38),saddle=material(0x32796e,.45);
  p.ball(glaze,[.06,1.25,0],[.94,.47,.37]);for(const s of [-1,1])for(const z of [-.21,.21]){
    const x=s*.58;p.line(glaze,[[x,1.21,z],[x+s*.06,.66,z],[x-s*.09,.27,z+.02]],.087,9);
    p.ball(glaze,[x-s*.09+.035,.22,z+.02],[.136,.077,.094]);}
  p.line(glaze,[[.68,1.31,0],[1.01,1.53,0],[1.11,1.98,0],[1.29,2.14,0]],.176,12);
  p.ball(glaze,[1.45,2.12,0],[.26,.147,.143]);for(const s of [-1,1]){
    p.ball(glaze,[1.26,2.28,s*.085],[.069,.12,.046]);p.ball(P.ink,[1.42,2.17,s*.113],[.033,.031,.016]);}
  p.line(glaze,[[-.77,1.36,0],[-.96,.98,0],[-1.03,.75,.03]],.048);
  p.box(saddle,0,1.67,0,1.54,.14,.91);
  for(const [i,[x,z]] of [[-.48,-.21],[.43,-.21],[-.47,.24],[.43,.23],[0,0]].entries()){
    const h=i===4?.47:.23;
    p.ball(i%2?M.silk:saddle,[x,1.76+h*.49,z],[.12,h*.71,.092]);p.ball(ochre,[x,1.81+h,z],[.075,.089,.071]);
    if(i<4)p.line(M.wheelWood,[[x-.09,1.79+h*.5,z+.03],[x+.098,1.87+h*.55,z+.095]],.023);
    else for(const s of [-1,1])p.line(M.silk,[[x,2.11,z],[x+s*.15,2.13,z],[x+s*.21,2.25,z]],.036);}
}
function wineGarden(p:Part){
  const pts:V[]=Array.from({length:27},(_,i)=>[(i/26-.5)*3.65,.155,.51*Math.sin(i/26*Math.PI*2.3)] as V);
  for(let j=1;j<pts.length;j++){p.rod(M.limestone,pts[j-1],pts[j],.265,10);const a=[...pts[j-1]] as V,b=[...pts[j]] as V;a[1]+=.074;b[1]+=.074;p.rod(P.teal,a,b,.195,10);}
  for(const k of [5,12,21]){const [x,,z]=pts[k];turned(p,P.copper,x,.392,z,[[.055,0],[.11,.035],[.105,.078]],16);for(const s of [-1,1])p.ball(P.copper,[x+s*.102,.455,z],[.045,.024,.05]);}
  for(const s of [-1,1]){p.box(M.stone,s*.99,.27,.88,.85,.23,.46);p.cyl(M.limestone,s*.99,.43,.88,.34,.10);}
}
function brickYard(p:Part){
  for(let i=0;i<4;i++)for(let j=0;j<7-i;j++)p.box(i%2?P.terracotta:clay,(j-(6-i)/2)*.37,.24+i*.147,-.11,.345,.139,.53);
  for(let i=0;i<3;i++){const x=(i-1)*.79;p.box(M.timber,x,.23,.62,.62,.12,.40);
    for(const s of [-1,1])p.box(M.darkWood,x+s*.28,.33,.62,.06,.12,.41);p.box(P.terracotta,x,.311,.62,.47,.066,.29);}
}
function sealCourt(p:Part){
  for(let k=-1;k<=1;k++){const x=k*.91,w=.64,h=1.25+(k===0?.55:0);
    p.box(M.stone,x,.26,0,.85,.26,.55);p.box(P.granite,x,.42+h/2,0,w,h,.32);p.ball(P.granite,[x,.42+h,0],[w/2,.18,.16]);
    plaque(p,['篆','石鼓','印'][k+1],x,.70+h*.42,.168,w*.75,.56,'#55554c','#d0bda0');}
}
export function culturalCourt(parent:T.Object3D,name:string,x:number,z:number,kind:string){
  const p=new Part(parent);p.root.name=name;p.root.position.set(x,0,z);
  p.box(M.stone,0,.055,0,kind==='bells'?4.10:3.87,.11,2.12);p.box(M.limestone,0,.123,0,kind==='bells'?3.96:3.74,.055,2.00);
  let action:CourtAction|undefined;
  switch(kind){
    case 'loom':action=weavingCourt(p);break;case 'bells':chimes(p);break;case 'camel':camel(p);break;case 'wine':wineGarden(p);break;case 'bricks':brickYard(p);break;case 'seals':sealCourt(p);break;
    case 'games':action=pitchPotCourt(p);break;
    case 'lanterns':
      for(const s of [-1,1]){p.cyl(M.vermilion,s*1.47,1.12,0,.083,1.94);p.box(M.brass,s*1.47,2.15,0,.25,.15,.25);}
      p.rod(M.timber,[-1.68,2.13,0],[1.68,2.13,0],.068);
      for(let j=0;j<5;j++){const x=(j-2)*.56,h=1.46+(j%2)*.29;p.rod(M.brass,[x,2.12,0],[x,h,0],.014);lantern(p,x,h,0,.20+(j===2?.10:0),j%2===0);}
      break;
  }
  plaque(p,name,0,.30,1.02,1.80,.26);p.finish();
  if(kind==='bricks')person(parent,'merchant',x-1.33,.15,z+.32,1.02,1,false);
  return action;
}

export function musicCourt(parent:T.Group){
  const p=new Part(parent);p.root.position.set(12,0,8.91);p.root.name='唐乐舞坪';
  p.cyl(M.stone,0,.095,0,1.69,.18,44);p.cyl(P.fabric,0,.19,0,1.60,.041,48);
  for(const r of [1.05,1.43,1.54])ring(p,r===1.43?M.jade:M.gold,0,.217,0,r,.018);
  for(let i=0;i<16;i++){const a=i*tau/16,pts:V[]=[];
    for(let j=0;j<=12;j++){const t=j*tau/12,r=1.28+.11*Math.cos(t),v=a+.062*Math.sin(t);pts.push([r*Math.cos(v),.222,r*Math.sin(v)]);}p.line(M.brass,pts,.011,5);}
  const lute=new Part(p.root);lute.root.position.set(-1.05,.42,.17);lute.root.rotation.set(-.17,.19,-.25);
  const shape=new T.Shape();shape.moveTo(0,0);shape.bezierCurveTo(-.27,.02,-.35,.34,-.16,.58);shape.quadraticCurveTo(-.064,.71,-.062,.81);shape.lineTo(.062,.81);shape.quadraticCurveTo(.064,.71,.16,.58);shape.bezierCurveTo(.35,.34,.27,.02,0,0);
  lute.put(new T.ExtrudeGeometry(shape,{depth:.066,bevelEnabled:true,bevelSize:.018,bevelThickness:.024,bevelSegments:2,curveSegments:16}),ochre);
  lute.box(M.timber,0,.91,.034,.13,.68,.09);lute.ball(M.rosewood,[0,1.265,.035],[.083,.125,.048]);lute.box(M.rosewood,0,.21,.10,.223,.056,.045);
  for(let k=0;k<4;k++){
    lute.rod(M.silk,[(k-1.5)*.024,.226,.119],[(k-1.5)*.018,1.28,.094],.0055,5);
    const s=k%2?1:-1;lute.rod(M.rosewood,[0,1.10+k*.055,.051],[s*.135,1.115+k*.055,.049],.017,6,1.4);}
  for(let k=0;k<7;k++)lute.box(M.brass,0,.52+k*.074,.099,.148-.007*k,.015,.017);lute.finish();
  const pipes=new Part(p.root);pipes.root.position.set(.99,.47,-.30);pipes.root.rotation.z=-.09;
  for(let j=0;j<10;j++){const h=.35+.049*j; pipes.cyl(M.wheelWood,(j-4.5)*.065,.86-h/2,0,.034,h,9);pipes.cyl(P.ink,(j-4.5)*.065,.864,0,.023,.009,8);}
  for(const yy of [.63,.72])pipes.box(M.lacquer,0,yy,0,.66,.041,.087);pipes.finish();
  for(const s of [-1,1])p.rod(M.timber,[s*.11-1.04,.22,.19],[s*.13-1.02,.56,.13],.034);
  p.box(M.timber,1.0,.47,-.31,.76,.07,.27);for(const s of [-1,1])p.box(M.darkWood,.99+s*.23,.32,-.31,.078,.30,.18);
  drum(p,.83,.55,.66,.24);plaque(p,'唐乐舞坪',0,.32,1.48,1.28,.24);
  const lady=person(p.root,'lady',0,.217,.02,1.29,2,false);
  person(p.root,'musician',-1.04,.215,-.24,1.00,2,false);
  const ribbons=[-1,1].map(s=>{const g=surface(35,1,(u,v)=>[s*u,v,0]),m=(s<0?P.fabric:M.jade).clone();m.side=T.DoubleSide;
    const o=new T.Mesh(g,m);o.userData.moving=true;o.frustumCulled=false;p.root.add(o);return g;});
  p.finish();
  return(t:number)=>{
    lady.position.set(.065*Math.sin(t*1.51),.221+.024*Math.abs(Math.sin(t*2)),.02);
    for(let j=0;j<2;j++){const s=j?1:-1,g=ribbons[j],pos=g.attributes.position;
      for(let k=0;k<=35;k++){const u=k/35,angle=4.23*u-t*2.23+j*1.8,w=.039*(1-.4*u);
        const x=lady.position.x+s*(.07+u*.96),y=.915+.39*Math.sin(angle)*u+.20*Math.sin(Math.PI*u),z=.16+.20*u+.19*u*Math.cos(angle);
        for(let edge=0;edge<2;edge++)pos.setXYZ(edge*36+k,x,y+(edge?1:-1)*w,z+(edge?1:-1)*.019*Math.cos(angle));}
      pos.needsUpdate=true;g.computeVertexNormals();}
  };
}
