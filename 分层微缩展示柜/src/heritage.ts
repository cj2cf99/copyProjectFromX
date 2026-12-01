import * as T from 'three';
import { Part,card,hoop,surface,tau,texture,type V } from './craft';
import { M } from './materials';
import { P,material,plaque } from './display';
import { weavingCourt,pitchPotCourt,type CourtAction } from './workshops';
import { lantern } from './architecture';
import { guardianLion } from './guardian-lion';
import { caravan } from './caravan';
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
  if(cat){q.ball(m,[0,.42,-.04],[.34,.42,.31]);q.ball(m,[0,.88,.12],[.39,.33,.28]);}
  else{
    const cut=new T.IcosahedronGeometry(1,1);
    q.put(cut,m,[0,.32,-.13],[.375,.32,.34],[.20,.22,0]);
    q.put(cut,m,[0,.56,.02],[.278,.36,.27],[-.19,-.12,0]);
    q.put(cut,m,[0,.90,.11],[.397,.317,.29],[.04,.13,0]);
    for(const t of [-1,1]){
      q.put(cut,m,[t*.22,.24,.12],[.102,.235,.115],[-.11,0,t*.07]);
      for(let j=0;j<4;j++)q.line(stoneCut,[[t*(.21+j*.017),.57-j*.045,.223],[t*(.247+j*.014),.50-j*.042,.225],[t*(.251+j*.014),.474-j*.039,.202]],.006);
      q.line(stoneCut,[[t*.053,1.016,.325],[t*.145,1.054,.344],[t*.229,1.01,.323]],.012);
    }
  }
  for(const s of [-1,1]){
    q.ball(m,[s*.205,.18,.13],[.112,.19,.15]);q.ball(m,[s*.23,.105,-.16],[.16,.11,.17]);
    if(cat)q.put(new T.ConeGeometry(.12,.22,8),m,[s*.26,1.15,.08],[1,1,.72],[0,0,-s*.26]);
    else q.ball(m,[s*.29,1.055,.09],[.127,.102,.11]);
    q.ball(cat?P.ivory:m,[s*.16,.92,.357],[.126,.085,.043]);q.ball(cat?P.ink:M.darkWood,[s*.16,.936,.395],[.038,.049,.019]);
    q.ball(m,[s*.081,.798,.385],[.11,.086,.068]);
    for(let j=0;j<6;j++){const a=j*.65;q.ball(cat?(j%2?P.fabric:celadon):m,[s*(.29+.034*Math.sin(a)),.68+j*.076,.12+.053*Math.cos(a)],[.065,.078,.055]);}
  }
  q.ball(cat?P.fabric:m,[0,.85,.424],[.082,.045,.043]);
  if(cat){for(let i=0;i<8;i++){
    const a=i*tau/8;q.ball(i%2?P.teal:P.fabric,[.11*Math.cos(a),.47+.13*Math.sin(a),.266],[.070,.061,.018]);}
    q.ball(P.ink,[0,.858,.456],[.054,.032,.021]);q.line(P.fabric,[[-.122,.763,.409],[0,.739,.445],[.122,.763,.409]],.013,7);
    q.rod(P.ink,[0,1.035,.362],[0,1.18,.263],.016);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)q.rod(P.ink,[s*.018,1.055+j*.041,.358-j*.042],[s*(.21-j*.035),1.035+j*.043,.343-j*.042],.019);
      for(let j=0;j<3;j++)q.line(P.ink,[[s*.25,.88-j*.06,.348],[s*.32,.90-j*.055,.295],[s*.35,.92-j*.045,.24]],.017);
      q.line(P.fabric,[[s*.12,.63,.25],[s*.23,.56,.26],[s*.25,.43,.21]],.022);
    }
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
    q.put(new T.IcosahedronGeometry(.143,1),m,[-.233,.125,.235]);
    for(let j=0;j<3;j++)q.ball(m,[-.236+(j-1)*.046,.236,.270],[.036,.039,.065]);
    q.line(cut,[[-.305,.11,.326],[-.221,.175,.348],[-.128,.125,.340]],.007);
    q.line(m,[[.29,.28,-.15],[.42,.42,-.31],[.38,.65,-.39],[.24,.74,-.35]],.064);}
  q.finish();
}
function drum(p:Part,x:number,y:number,z:number,r:number){
  const body=new Part(p.root);body.root.position.set(x,y,z);body.root.rotation.z=.99;
  turned(body,P.fabric,0,0,0,[[r*.71,-r*1.1],[r*.97,-r*.62],[r,0],[r*.97,r*.62],[r*.71,r*1.1]]);
  for(const s of [-1,1]){
    body.cyl(P.ivory,0,s*r*1.1,0,.73*r,.039);ring(body,M.gold,0,s*r*1.08,0,.73*r,.024);
  }
  for(let j=0;j<12;j++){const a=j*tau/12;
    const rope:V[]=Array.from({length:11},(_,i)=>{const u=i/5-1,v=Math.abs(u);
      const b=a+(1-v)*tau/12,rr=r*(1.05-.27*Math.max(0,(v-.54)/.46));
      return [rr*Math.cos(b),u*r*1.1,rr*Math.sin(b)];});
    body.line(M.silk,rope,.015,6);
    for(const s of [-1,1])body.ball(M.gold,[r*.71*Math.cos(a),s*r*1.13,r*.71*Math.sin(a)],[.019,.016,.019]);
  }
  body.finish();
}
function stringInstrument(p:Part){
  const q=new Part(p.root);q.root.rotation.z=-.32;q.root.position.set(-.13,.26,0);
  q.ball(M.darkWood,[0,.47,0],[.34,.43,.14]);q.ball(weave,[0,.47,.09],[.296,.364,.083]);
  q.box(M.darkWood,0,1.25,0,.12,1.40,.12);q.ball(M.timber,[0,2,0],[.11,.17,.082]);q.box(M.brass,0,.48,.184,.228,.038,.04);
  q.box(M.paper,0,.52,.185,.19,.051,.045);q.box(M.paper,0,1.85,.066,.133,.027,.041);
  for(let i=0;i<3;i++){q.rod(M.silk,[(i-1)*.048,.41,.211],[(i-1)*.038,1.91,.091],.008,6);
    const s=i%2?1:-1;q.rod(M.timber,[0,1.75+i*.123,0],[s*.22,1.75+i*.123,0],.035,7,1.5);}
  q.finish();
}
function shackle(p:Part){
  for(const [w,h,y] of [[.71,.13,.10],[.48,1.05,.67],[.55,.12,1.25],[.64,.10,1.34]])p.box(stone,0,y,0,w,h,w*.91);
  for(const side of [-1,1])for(let j=0;j<3;j++)p.line(stoneCut,[[side*.18,1.18-j*.19,.228],[side*.12,1.12-j*.19,.228],[side*.18,1.05-j*.19,.228]],.012,6);
  beast(p,0,1.36,0,.72,ochre,false);
  p.put(hoop(.087,.024,20),M.bronze,[0,1.03,.254]);
  for(let i=0;i<4;i++)p.rod(ochre,[.157+.016*i,.716+i*.017,.36],[.204+.015*i,.695+i*.017,.352],.009,5);
  p.line(M.wheelWood,[[.065,1.03,.28],[.24,.81,.34],[.19,.55,.35],[.06,.56,.30]],.023);
}
function tigerTally(p:Part){
  // 两扇错开陈列，错金纹与背脊的合缝从侧面可见。
  for(const side of [-1,1]){
    const q=new Part(p.root);q.root.position.set(-.08+side*.12,.31,side*.22);
    const half=new T.SphereGeometry(1,16,10,side>0?0:Math.PI,Math.PI),face=new T.CircleGeometry(1,24);
    for(const [x,y,rx,ry,rz] of [[0,.49,.70,.22,.22],[.59,.58,.23,.22,.20],[.78,.52,.17,.11,.15]]){
      q.put(half,M.bronze,[x,y,0],[rx,ry,rz]);
      q.put(face,P.copper,[x,y,0],[rx,ry,1],[0,side>0?Math.PI:0,0]);
    }
    for(const x of [-.2,.2]){
      if(side<0)q.rod(M.brass,[x,.49,.007],[x,.49,.082],.036,8);
      else q.put(new T.CircleGeometry(.039,14),P.ink,[x,.49,-.008],[1,1,1],[0,Math.PI,0]);
    }
    for(const a of [-1,1]){q.ball(M.bronze,[a*.42,.28,.03],[.09,.23,.13]);q.ball(M.bronze,[a*.42+.07,.10,.065],[.18,.072,.13]);}
    q.put(new T.ConeGeometry(.078,.18,8),M.bronze,[.54,.811,.05]);
    q.line(M.bronze,[[-.54,.53,0],[-.81,.50,0],[-1.0,.31,0],[-.99,.17,0],[-.85,.21,0]],.055);
    for(let j=0;j<10;j++){const x=(j-4.5)*.093;
      q.line(M.gold,[[x-.025,.43,side*.20],[x,.55,side*.218],[x+.029,.52,side*.20]],.012,5);}
    q.ball(M.gold,[.70,.62,.164],[.034,.026,.02]);q.finish();
  }
}
function teaBasket(p:Part){
  for(const [x,z,r,h] of [[-.37,.04,.42,.78],[.47,-.04,.29,.53]]){
    turned(p,weave,x,.23,z,[[0,0],[r*.74,.016],[r*.99,h*.82],[r,h],[r-.037,h],[r*.75,.12]]);
    ring(p,M.wheelWood,x,.24+h,z,r,.032);
    for(let j=0;j<12;j++){const path:V[]=Array.from({length:8},(_,k)=>{const t=k/7,a=j*tau/12+t*.29,rr=r*(.75+.245*t);return[x+rr*Math.cos(a),.25+h*t,z+rr*Math.sin(a)];});p.line(M.timber,path,.009,5);}
    for(let j=1;j<=4;j++)ring(p,j%2?M.timber:M.wheelWood,x,.23+h*j/5,z,r*(.74+.25*j/5),.011);
    p.line(M.wheelWood,Array.from({length:21},(_,i)=>[x+r*Math.cos(i*Math.PI/20),.24+h+r*.85*Math.sin(i*Math.PI/20),z] as V),.034);
    for(let j=0;j<25;j++){const a=j*2.4,rr=r*Math.sqrt((j+.5)/26)*.83;
      p.put(new T.SphereGeometry(1,6,4),j%2?P.teal:P.moss,[x+rr*Math.cos(a),.24+h-.07+.08*(1-rr/r),z+rr*Math.sin(a)],[.084,.034,.034],[.2,a,.4]);}
  }
}
function silkworm(p:Part){
  const leaf=(u:number,v:number):V=>[(u-.5)*1.77,.34+.12*Math.sin(v*Math.PI)+.09*Math.cos(u*4.1),(.5-v)*.83*Math.sin(u*Math.PI)];
  p.put(surface(24,10,leaf),P.moss);
  for(let j=1;j<8;j++)for(const side of [-1,1]){
    const a=leaf(j/9,.5),b=leaf(j/9+.075,.5+side*.41);a[1]+=.008;b[1]+=.008;p.rod(celadon,a,b,.009,5);
  }
  const spine:V[]=[];for(let j=0;j<13;j++){
    const f=j/12,x=-.64+f*1.23,y=.52+.42*f**4,z=.08*Math.sin(f*4);
    const r=.123+.044*Math.sin(f*Math.PI);p.ball(j%3?M.bronze:P.copper,[x,y,z],[r*.95,r*.78,r]);p.put(hoop(r*.82,.013,14),M.brass,[x+.025,y,z],[1,1,.93],[0,Math.PI/2,0]);spine.push([x,y+r*.78,z]);
    for(const s of [-1,1])if(j>1&&j<11&&j%2===0)p.rod(M.brass,[x,y-.04,z+.06*s],[x-.04,y-.14,z+.14*s],.020);
  }p.line(M.brass,spine,.014);
  for(const side of [-1,1])p.rod(M.bronze,[.59,.93,side*.040],[.67,.98,side*.067],.017,7,.55);
}
function skiff(p:Part){
  for(const x of [-.55,.55])p.box(M.darkWood,x,.28,0,.15,.12,.52);
  p.put(surface(22,1,(u,v)=>{const a=2*u-1;return [1.12*a,.29+.26*a**4,(.5-v)*.26*(1-a*a)];}),M.rosewood);
  for(const side of [-1,1]){
    p.put(surface(20,4,(u,v)=>{const q=u*2-1;return[q*1.12,.28+.29*v+.26*q**4,side*(.13+.19*v)*(1-q*q)];},side<0),M.timber);
    p.line(M.brass,Array.from({length:19},(_,j)=>{const q=j/9-1;return[q*1.12,.58+.26*q**4,side*.32*(1-q*q)] as V;}),.019);
  }
  for(let j=-2;j<=2;j++){const ww=.128*(1-Math.abs(j*.22));
    p.line(M.darkWood,[[-.88,.47+Math.abs(j)*.019,j*ww*.44],[-.39,.304,j*ww],[.41,.304,j*ww],[.88,.47+Math.abs(j)*.019,j*ww*.44]],.009,5);}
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
    switch(i){case 0:guardianLion(g);break;case 1:drum(g,-.04,.85,0,.49);for(const side of [-1,1])g.rod(M.wheelWood,[side*.68,.305,.23],[side*.34,.305,.32],.021,7);for(const s of [-1,1])g.rod(M.timber,[s*.55,.3,.24],[s*.47,.86,-.26],.036);break;
      case 2:stringInstrument(g);break;case 3:shackle(g);break;case 4:beast(g,0,.24,0,1.10,P.ivory,true);break;case 5:tigerTally(g);break;
      case 6:silkworm(g);break;case 7:teaBasket(g);break;case 8:skiff(g);break;}
    plaque(g,region+' · '+name.replace(/^关中/,''),0,.23,.59,2.25,.27,['#674538','#31534e','#3c5363'][Math.floor(i/3)]);g.finish();
  }
  for(const [x,z,name,ang] of [[-27.8,-17.75,'陕 北',0],[-7.35,-17.73,'关 中',0],[28.1,-14.08,'陕 南',-Math.PI/2],[28.36,4.75,'了解三秦',-Math.PI/2]] as const){
    const g=new Part(parent);g.root.position.set(x,0,z);g.root.rotation.y=ang;
    if(name==='了解三秦'){
      const map=texture(768,336,c=>{
        c.fillStyle='#ede0c4';c.fillRect(0,0,768,336);c.strokeStyle='#947957';c.lineWidth=4;c.strokeRect(9,9,750,318);
        c.font='bold 23px "Microsoft YaHei"';c.textAlign='center';
        const groups=[['陕北','石狮','腰鼓','三弦'],['关中','拴马桩','泥坐虎','杜虎符'],['陕南','铜蚕','茶篓','木舟']];
        for(let i=0;i<3;i++){
          const top=24+i*99,tone=['#995b3e','#43705c','#496e83'][i];
          c.fillStyle=tone;c.fillRect(24,top,100,76);c.fillStyle='#fff1cf';c.fillText(groups[i][0],74,top+47);
          c.strokeStyle=tone;c.lineWidth=3;c.beginPath();c.moveTo(140,top+28);c.lineTo(709,top+28);c.stroke();
          for(let j=0;j<3;j++){const u=219+j*204;c.beginPath();c.fillStyle='#e9d9b7';c.arc(u,top+28,17,0,tau);c.fill();c.stroke();
            c.fillStyle=tone;c.font='bold 16px sans-serif';c.fillText(String(39+i*3+j),u,top+34);c.font='bold 23px "Microsoft YaHei"';c.fillText(groups[i][j+1],u,top+68);}
        }
      });
      for(const dx of [-.93,.93])g.box(M.timber,dx,.49,0,.09,.94,.10);
      g.box(M.darkWood,0,1.08,0,2.56,1.15,.092);
      g.put(card,new T.MeshStandardMaterial({map,roughness:.86}),[0,1.08,.053],[2.48,1.085,1]);
      g.finish();continue;
    }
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
      p.put(hoop(.051,.014,14),M.brass,[x,y-.105,0]);p.rod(M.bronze,[x,y-.144,0],[x,y-.216,0],.020,7);
      turned(p,M.bronze,x,y-.21-h,0,[[r*.97,0],[r,h*.11],[r*.74,h*.77],[r*.5,h],[.04,h+.035]],18);
      for(let j=0;j<3;j++)for(const side of [-1,1])p.ball(M.brass,[x+side*r*.42,y-.27-j*.057,r*.78],[.027,.023,.016]);
    }
  }
}
function wineGarden(p:Part){
  const ribbon=(u:number,offset:number,h:number):V=>{const a=u*Math.PI*2.3,dz=.51*Math.PI*2.3*Math.cos(a),length=Math.hypot(3.65,dz);
    return [(u-.5)*3.65-offset*dz/length,h,.51*Math.sin(a)+offset*3.65/length];};
  p.put(surface(48,1,(u,v)=>ribbon(u,(v-.5)*.42,.236),true),P.teal);
  for(const side of [-1,1])p.line(M.limestone,Array.from({length:43},(_,i)=>ribbon(i/42,side*.248,.247)),.064,8);
  const cups=[0,1,2].map(i=>{
    const q=new Part(p.root);q.root.userData.moving=true;q.root.name='流觞耳杯'+(i+1);turned(q,P.copper,0,0,0,[[.052,0],[.115,.033],[.109,.076],[.092,.075],[.069,.038]],18);
    q.cyl(clay,0,.042,0,.067,.009,16);
    for(const side of [-1,1])q.ball(M.brass,[side*.105,.053,0],[.047,.021,.041]);q.finish();return q.root;
  });
  for(const s of [-1,1]){p.box(M.stone,s*.99,.27,.88,.85,.23,.46);p.cyl(M.limestone,s*.99,.43,.88,.34,.10);}
  return(t:number)=>cups.forEach((cup,i)=>{const u=.5-.47*Math.cos(t*.32+i*tau/3);cup.position.fromArray(ribbon(u,0,.241));cup.rotation.y=-Math.atan2(3.69*Math.cos(u*Math.PI*2.3),3.65);});
}
function brickYard(p:Part){
  for(let i=0;i<4;i++)for(let j=0;j<7-i;j++)p.box(i%2?P.terracotta:clay,(j-(6-i)/2)*.37,.24+i*.147,-.11,.345,.139,.53);
  p.rod(M.timber,[-1.22,.39,.44],[-.79,.45,.75],.027,8);p.box(M.wheelWood,-1.27,.384,.43,.24,.045,.14,.37);
  for(let i=0;i<3;i++){const x=(i-1)*.79;p.box(M.timber,x,.23,.62,.62,.12,.40);
    for(const s of [-1,1])p.box(M.darkWood,x+s*.28,.33,.62,.06,.12,.41);if(i!==0)p.box(i===1?P.terracotta:clay,x,.311,.62,.47,.066,.29);}
}
function sealCourt(p:Part){
  p.box(P.ivory,.56,.166,.61,.59,.025,.38);p.box(P.fabric,.52,.184,.62,.19,.013,.19);for(let j=-1;j<2;j++)p.box(P.ivory,.52+j*.038,.194,.62,.010,.006,.14);
  for(let k=-1;k<=1;k++){const x=k*.91,w=.64,h=1.25+(k===0?.55:0);
    p.box(M.stone,x,.26,0,.85,.26,.55);p.box(P.granite,x,.42+h/2,0,w,h,.32);p.ball(P.granite,[x,.42+h,0],[w/2,.18,.16]);
    plaque(p,['篆','石鼓','印'][k+1],x,.70+h*.42,.168,w*.75,.56,'#55554c','#d0bda0');}
}
export function culturalCourt(parent:T.Object3D,name:string,x:number,z:number,kind:string){
  const p=new Part(parent);p.root.name=name;p.root.position.set(x,0,z);
  p.box(M.stone,0,.055,0,kind==='bells'?4.10:3.87,.11,2.12);p.box(M.limestone,0,.123,0,kind==='bells'?3.96:3.74,.055,2.00);
  let action:CourtAction|undefined;
  switch(kind){
    case 'loom':action=weavingCourt(p);break;case 'bells':chimes(p);break;case 'camel':caravan(p);break;case 'wine':action=wineGarden(p);break;case 'bricks':brickYard(p);break;case 'seals':sealCourt(p);break;
    case 'games':action=pitchPotCourt(p);break;
    case 'lanterns':
      for(const s of [-1,1]){p.cyl(M.vermilion,s*1.47,1.12,0,.083,1.94);p.box(M.brass,s*1.47,2.15,0,.25,.15,.25);}
      p.rod(M.timber,[-1.68,2.13,0],[1.68,2.13,0],.068);
      for(let j=0;j<5;j++){const x=(j-2)*.56,h=1.46+(j%2)*.29;p.rod(M.brass,[x,2.12,0],[x,h,0],.014);lantern(p,x,h,0,.20+(j===2?.10:0),j%2===0);const low=h-(j===2?.33:.22);p.cyl(M.brass,x,low,0,.055,.042,8);for(let k=-1;k<=1;k++)p.rod(M.crimson,[x+k*.018,low-.01,0],[x+k*.028,low-.14-.023*(k===0?1:0),.007],.009,6);}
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
