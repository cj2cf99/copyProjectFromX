import * as T from 'three';
import { Part,card,texture,interp,surface,rng,tau,type V } from './craft';
import { M } from './materials';
import { lantern } from './architecture';
import { P,plaque,postLamp,material } from './display';
import type { CourtAction } from './workshops';
import { culturalWalk,culturalCourt } from './heritage';
import { person,stroll } from './people';
import { tree,stringOfLights } from './waterfront';
import { halfW,halfD,wallX,wallZ,gateZ } from './plan';

const ochre=material(0xbb8660), plaster=material(0xe0c69d), blackTile=material(0x444c4d),leaf=material(0x628465),shade=material(0x446952);
function placed(parent:T.Object3D,x:number,z:number,yaw=0){
  const p=new Part(parent);p.root.position.set(x,0,z);p.root.rotation.y=yaw;return p;
}
// 四坡屋面沿翼角起翘，筒瓦、滴水和正脊按建筑实际尺寸铺开。
function roof(p:Part,w:number,d:number,y:number,h:number,tang:boolean){
  const l=w/2,b=d/2,r=Math.max(.13,l-b*.76),e=tang?.24:.035;
  const fine=new Part(p.root);fine.root.userData.roofDetail=true;fine.root.userData.center=new T.Vector3(0,y+h*.5,0);
  const corners:V[]=[[-l,y+e,b],[l,y+e,b],[l,y+e,-b],[-l,y+e,-b]];
  const ridge:V[]=[[-r,y+h,0],[r,y+h,0]];
  for(let k=0;k<4;k++){
    const a=corners[k],c=corners[(k+1)%4],ra=ridge[k===0||k===3?0:1],rb=ridge[k===0||k===1?1:0];
    const at=(u:number,v:number):V=>{
      const low=interp(a,c,u),high=interp(ra,rb,u);
      low[1]=y+e*Math.abs(2*u-1)**3;
      const pt=interp(low,high,v);pt[1]-=(tang?.20:.065)*Math.sin(Math.PI*v);return pt;
    };
    p.put(surface(12,5,at),tang?M.roof:blackTile);
    const n=Math.ceil(Math.hypot(c[0]-a[0],c[2]-a[2])/.24);
    for(let j=0;j<=n;j++){
      const u=(j+.08)/(n+.16);
      (j%4===0?p:fine).line(tang?M.tile:M.ridge,[at(u,0),at(u,.30),at(u,.67),at(u,1)],.027,5);
      if(j%2===0){const q=at(u,0);fine.ball(tang?M.gold:P.granite,q,[.038,.041,.038]);}
    }
    p.line(tang?M.brass:M.soffit,Array.from({length:11},(_,i)=>at(i/10,0)),.058,7);
    p.line(tang?M.ridge:M.tile,[at(0,0),at(0,.3),at(0,.7),at(0,1)],.075,7);
  }
  p.rod(tang?M.brass:M.ridge,ridge[0],ridge[1],.076,8);
  for(const s of [-1,1])p.rod(tang?M.gold:M.ridge,[s*r,y+h,0],[s*(r+.18),y+h+(tang?.24:.11),0],.07,7,.48);
  fine.finish();
}
function hall(parent:T.Object3D,x:number,z:number,w:number,d:number,tang:boolean,name:string,yaw=0,tall=0){
  const p=placed(parent,x,z,yaw),base=tang?.34:.60,h=(tang?1.64:1.43)+tall,f=d*.44;
  p.box(tang?M.blocks:ochre,0,base/2,0,w,base,d);
  p.box(M.limestone,0,base-.035,0,w+.13,.12,d+.13);
  for(let j=0;j<3;j++)p.box(M.stone,0,base*(j+.5)/6,f+.66-j*.19,1.11,base*(j+1)/3,.27);
  p.box(tang?M.lacquer:plaster,0,base+h*.47,-.09,w*.87,h*.94,d*.73);
  const bays=Math.max(3,Math.round(w/1.23)),step=w*.87/bays;
  for(let j=0;j<bays;j++){
    const xx=(j-(bays-1)/2)*step,yy=base+h*.52,zz=d*.37;
    p.box(j===Math.floor(bays/2)?M.darkWood:M.silk,xx,yy,zz,step*.78,h*.62,.052);
    for(let k=-1;k<=1;k++)p.box(tang?M.lacquer:P.ink,xx+k*step*.18,yy,zz+.035,.035,h*.63,.027);
    for(const k of [-1,1])p.box(tang?M.lacquer:P.ink,xx,yy+k*h*.145,zz+.037,step*.79,.035,.03);
  }
  for(let j=0;j<=bays;j++)for(const side of [-1,1]){
    const xx=(j-bays/2)*step,zz=side*f;
    p.cyl(tang?M.vermilion:M.darkWood,xx,base+h/2,zz,.075,h,8);
    p.cyl(M.limestone,xx,base+.075,zz,.115,.15);
    p.box(tang?M.jade:M.lacquer,xx,base+h-.02,zz,.32,.15,.24);
    p.box(tang?M.frieze:M.darkWood,xx,base+h+.09,zz,.48,.095,.34);
  }
  p.box(tang?M.frieze:M.lacquer,0,base+h+.14,0,w+.10,.17,d);
  roof(p,w+.72,d+.68,base+h+.24,(tang?.73:.61)+tall*.19,tang);
  plaque(p,name,0,base+h-.16,f+.09,Math.min(w*.52,1.56),.28,tang?'#244844':'#572d28');
  if(tang){for(const side of [-1,1])lantern(p,side*w*.35,base+h-.27,f+.18,.16,side<0);}
  else for(const side of [-1,1]){p.box(M.lacquer,side*w*.42,base+.38,f+.04,.17,.66,.12);p.box(M.gold,side*w*.42,base+.45,f+.12,.12,.041,.026);}
  p.finish();
}
function que(p:Part,x:number,z:number){
  for(const s of [-1,1]){
    const xx=x+s*2.27;
    p.box(ochre,xx,.40,z,1.34,.8,1.32);p.box(M.stone,xx,.82,z,1.43,.13,1.39);
    p.box(plaster,xx,1.57,z,.92,1.42,1.02);
    for(const k of [-1,1])p.box(M.lacquer,xx+k*.41,1.56,z+.51,.09,1.36,.10);
    for(let k=0;k<3;k++){
      p.box(k%2?M.timber:ochre,xx,.94+k*.112,z+.518,.82-k*.04,.063,.043);
      for(const edge of [-1,1])p.box(k%2?ochre:M.lacquer,xx+edge*(.27-.04*k),2.012+k*.081,z+.49,.20+k*.053,.061,.14);
    }
    p.box(M.lacquer,xx,2.26,z,1.20,.22,1.24);
    const canopy=placed(p.root,xx,z);roof(canopy,1.73,1.61,2.38,.51,false);canopy.finish();
    plaque(p,s<0?'秦':'漢',xx,1.71,z+.54,.43,.46,'#60382c');
  }
}
function parkTree(p:Part,x:number,z:number,size:number,salt:number){
  p.cyl(M.bark,x,size*.70,z,.10*size,1.40*size,7,.70);
  for(let i=0;i<5;i++){
    const a=i*2.4+salt,rr=size*(i===0?.05:.48);
    const bx=x+rr*.86*Math.cos(a),bz=z+rr*.86*Math.sin(a),by=size*(i===0?1.76:1.23+.105*(i%3));
    p.rod(M.bark,[x,size*.81,z],[bx,by,bz],size*.055,7,.51);
    p.put(new T.IcosahedronGeometry(1,1),i%2?leaf:shade,[bx,by,bz],[size*.46,size*.30,size*.40],[.08*i,a,0]);
  }
}
function wall(parent:T.Object3D,x:number,z:number,length:number,vertical=false){
  const p=placed(parent,x,z,vertical?Math.PI/2:0),n=Math.ceil(length/2.15),step=length/n;
  for(let j=0;j<n;j++){
    const xx=(j-(n-1)/2)*step;
    p.box(M.blocks,xx,.92,0,step+.005,1.84,1.38);p.box(M.stone,xx,.15,0,step,.30,1.63);
    for(const s of [-1,1]){p.box(M.limestone,xx,1.90,s*.633,step,.10,.28);p.box(M.stone,xx,2.05,s*.66,step,.23,.19);}
    if(j%3===1)p.box(M.blocks,xx,1.10,-.72,.39,1.72,.26);
  }
  const teeth=Math.ceil(length/.53);
  for(let i=0;i<teeth;i++)for(const s of [-1,1]){
    const xx=-length/2+(i+.5)*length/teeth;
    p.box(M.blocks,xx,2.28,s*.66,.30,.38,.23);p.box(M.stone,xx,2.49,s*.66,.33,.064,.25);
  }
  p.finish();
}
function watch(parent:T.Object3D,x:number,z:number){
  const p=placed(parent,x,z);p.box(M.blocks,0,1.20,0,2.50,2.40,2.32);p.box(M.limestone,0,2.39,0,2.67,.18,2.50);
  p.box(M.lacquer,0,2.99,0,1.63,1.02,1.41);
  for(const a of [-1,1])for(const b of [-1,1])p.cyl(M.vermilion,a*.95,2.98,b*.82,.07,1.08,8);
  p.box(M.frieze,0,3.54,0,2.25,.18,1.92);roof(p,2.85,2.47,3.64,.78,true);p.finish();
}
function parkWalk(p:Part,a:V,b:V,n:number){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
  for(let j=0;j<n;j++){
    const u=(j+.5)/n,q=interp(a,b,u),wave=.40*Math.sin(u*Math.PI*4);
    p.box(j%4?M.limestone:M.stone,q[0]+nx*wave,.066,q[2]+nz*wave,l/n-.025,.056,.70,-Math.atan2(dz,dx));
    if(j%9===4){
      const z=q[2]+(dz>0&&Math.abs(q[2]-gateZ)<1.4?3.35:0);
      parkTree(p,q[0]+nx*1.29+(j===58&&dx>0?-2.24:0),z+nz*1.29,.67+.075*(j%4),j);
      const bx=q[0]-nx*.81,bz=z-nz*.81,ang=-Math.atan2(dz,dx);
      for(const lateral of [-.30,.30])p.box(M.stone,bx+dx/l*lateral,.20,bz+dz/l*lateral,.09,.28,.26,ang);
      for(const rail of [-.10,.10])p.box(M.timber,bx+nx*rail,.36,bz+nz*rail,.85,.07,.13,ang);
      p.box(M.timber,bx-nx*.18,.50,bz-nz*.18,.84,.17,.06,ang);
      for(let k=0;k<6;k++){const px=bx+dx/l*(.68+k*.11),pz=bz+dz/l*(.68+k*.11);
        p.ball(P.moss,[px,.16,pz],[.16,.14,.14]);p.ball(k%2?M.paper:M.crimson,[px+.04,.28,pz+.04],[.043,.035,.042]);}
    }
  }
}
function marketscape(p:Part,parent:T.Object3D){
  const actions:CourtAction[]=[];
  // 唐坊沿前庭布置，秦汉街把作坊的工作台朝向街心。
  hall(parent,-22,11,5.6,3,true,'曲江茶院',.14,.15);
  hall(parent,-8.7,6.65,4.3,2.12,true,'西市香铺',.06);
  hall(parent,-7.9,-6.78,4.36,2.48,false,'汉简书舍');
  hall(parent,4.42,-6.79,4.48,2.52,false,'髹漆工坊');
  // 茶席与闻香案略出前檐，在街边能直接看清不同工序。
  for(const [x,z,tea] of [[-22.75,13.17,true],[-8.72,8.19,false]] as const){
    p.box(M.wheelWood,x,.49,z,1.44,.10,.68);
    for(const s of [-1,1])p.box(M.darkWood,x+s*.53,.24,z,.10,.48,.49);
    if(tea){
      p.ball(P.jade,[x,.68,z],[.17,.125,.16]);p.cyl(M.brass,x,.797,z,.12,.028,14);
      for(let j=0;j<3;j++){const px=x-.43+j*.038;
        p.rod(M.wheelWood,[px,.553,z-.21],[px+.016,.553,z+.20],.012,6);}
      p.put(new T.TorusGeometry(.093,.018,6,18),P.jade,[x-.142,.693,z],[1,1,1],[0,0,0]);
      p.cyl(P.teal,x+.49,.56,z-.10,.126,.037,16);
      p.ball(P.moss,[x+.49,.596,z-.10],[.081,.041,.061]);
      p.rod(P.jade,[x+.11,.69,z],[x+.26,.77,z],.044,8,.68);
      for(const dx of [-.50,-.29,.42])p.cyl(M.silk,x+dx,.593,z+.12,.076,.092,12,1.22);
    }else{
      p.box(P.ivory,x,.557,z,.53,.037,.40);
      for(const side of [-1,1])p.rod(M.brass,[x+side*.123,.571,z+.109],[x+side*.095,.638,z+.083],.022,7);
      p.ball(M.bronze,[x,.68,z],[.20,.13,.17]);p.cyl(M.brass,x,.77,z,.15,.035,12);
      for(const s of [-1,1])p.rod(M.bronze,[x+s*.15,.67,z],[x+s*.26,.76,z],.032,8);
      p.cyl(P.chalk,x,.795,z,.127,.016,20);
      for(let j=0;j<3;j++){const top:V=[x+(j-1)*.077,1.125+.047*j,z+.018];p.rod(M.wheelWood,[x+(j-1)*.035,.797,z],top,.009,6);p.ball(M.crimson,top,[.012,.013,.012]);}
      for(let j=0;j<5;j++)p.rod(P.terracotta,[x+.24,.551,z-.13+j*.032],[x+.49,.555,z-.10+j*.032],.010,5);
      for(const dx of [-.48,.45])p.cyl(P.terracotta,x+dx,.63,z+.09,.10,.16,10,.72);
    }
  }
  for(const [name,x,z,type] of [
    ['曲水流觞',-14.7,13.0,'wine'],['长安织锦机',-7.9,14.45,'loom'],['丝路载乐驼',7.3,14.5,'camel'],
    ['上元灯彩架',-17.2,5.35,'lanterns'],['秦砖制坯场',-13.9,-6.75,'bricks'],['篆石小庭',-1.7,-6.92,'seals'],
    ['秦乐府钟架',10.75,-6.66,'bells'],['投壶庭',10.55,-1.52,'games'],
  ] as const){const action=culturalCourt(parent,name,x,z,type);if(action)actions.push(action);}
  que(p,-13.90,-2.44);
  const bambooInk=new T.MeshStandardMaterial({map:texture(280,192,c=>{
    c.fillStyle='#ca9d60';c.fillRect(0,0,280,192);c.font='23px KaiTi,SimSun,serif';c.fillStyle='#493326';c.textAlign='center';
    const strips=['長安','山河','歲時','春秋','日月','行旅','東西'];strips.forEach((t,i)=>{c.fillStyle='#af8252';c.fillRect(i*40,0,2,192);
      c.fillStyle='#493326';[...t+t].forEach((ch,j)=>c.fillText(ch,20+i*40,44+j*32));});
    for(const y of [22,167]){c.fillStyle='#806044';c.fillRect(0,y,280,4);}
  })});p.put(card,bambooInk,[-7.9,.621,-5.09],[1.47,.39,1],[-Math.PI/2,0,0]);
  for(let i=0;i<4;i++){
    const x=[-13.9,-7.9,-1.7,4.42][i],z=-5.09;
    p.box(M.timber,x,.50,z,1.8,.13,.54);
    for(const s of [-1,1])p.box(M.darkWood,x+s*.67,.245,z,.12,.49,.44);
    for(let j=0;j<7;j++){
      const xx=x+(j-3)*.21;
      if(i===1){
        p.box(M.wheelWood,xx,.591,z,.174,.043,.40);
        for(let k=0;k<3;k++)p.box(P.ink,xx+.016*(k%2),.615,z+(k-1)*.064,.046,.006,.024);
        for(const side of [-1,1])p.box(M.darkWood,xx,.617,z+side*.148,.212,.008,.015);
      }
      else if(i===2){p.box(P.copper,xx,.64,z,.15,.16,.18);p.ball(M.gold,[xx,.74,z],[.044,.040,.05]);}
      else if(i===3){if(j%2===0){p.cyl(M.lacquer,xx,.603,z,.13,.072,18,1.26);p.cyl(M.crimson,xx,.642,z,.128,.012,18);for(const side of [-1,1])p.ball(M.gold,[xx+side*.134,.626,z],[.046,.018,.044]);}else if(j===3){p.box(M.lacquer,xx,.64,z,.19,.13,.21);p.box(M.crimson,xx+.032,.718,z-.022,.20,.024,.22);}else{p.rod(M.wheelWood,[xx-.038,.58,z-.13],[xx+.035,.58,z+.14],.016,7);p.ball(M.crimson,[xx+.036,.58,z+.14],[.025,.016,.041]);}}
      else p.box(P.terracotta,xx,.62,z,.19,.075,.30);
    }
  }
  for(const [x1,x2,z] of [[-23.8,-18.7,13.14],[-16.4,-12.1,14.96],[-10.2,-5.4,16.21],[-.12,3.95,17.65],[-10.0,-5.85,-5.18]]){
    for(const x of [x1,x2])p.cyl(M.lacquer,x,1.16,z,.058,2.32,8);stringOfLights(p,[x1,2.31,z],[x2,2.31,z],8);
  }
  return actions;
}
import { westMarket } from './west-market';
function westCourtyard(parent:T.Object3D,p:Part){
  const x=-24.22,z=4.88,g=placed(parent,x,z);
  for(const [y,w,d,h] of [[.18,4.20,2.82,1.39],[2.19,2.88,2.03,1.03]]){
    g.box(M.lacquer,0,y+h*.45,0,w*.77,h*.90,d*.68);
    for(let j=0;j<5;j++){
      const xx=(j-2)*w*.157;g.box(M.silk,xx,y+h*.49,d*.345,w*.13,h*.61,.046);
      for(let k=-1;k<=1;k++)g.box(M.timber,xx+k*w*.037,y+h*.49,d*.37,.035,h*.62,.028);
    }
    for(const a of [-1,1])for(const b of [-1,1])g.cyl(M.vermilion,a*w*.43,y+h*.50,b*d*.43,.083,h);
    g.box(M.frieze,0,y+h,0,w,.20,d);roof(g,w+.70,d+.66,y+h+.12,.71,true);
    for(const a of [-1,1])lantern(g,a*w*.37,y+h-.24,d*.45,.16,true);
  }
  for(const edge of [-1,1])for(let j=0;j<3;j++){
    g.box(M.vermilion,edge*1.43,.22+j*.11,1.31-j*.12,.65,.105,.25);
    g.line(M.brass,[[edge*1.82,.55,1.38],[edge*1.82,.74,1.02],[edge*1.82,.80,.84]],.025);
  }
  g.box(M.limestone,0,.11,0,4.72,.22,3.19);plaque(g,'上元彩楼',0,3.05,1.05,1.50,.28);g.finish();
  for(const [xx,zz,ang,len] of [[-27.75,7.63,Math.PI/2,5.76],[-25.02,9.85,0,5.19]]){
    const c=placed(parent,xx,zz,ang);for(let i=0;i<5;i++)for(const side of [-1,1])c.cyl(M.lacquer,(i-2)*len/4,.70,side*.38,.055,1.40,8);
    c.box(M.frieze,0,1.44,0,len+.26,.15,.88);roof(c,len+.56,1.32,1.52,.36,true);c.finish();
  }
  for(const [k,[xx,zz]] of [[9.55,6.38],[-15.65,16.48]].entries()){
    const j=k+3;
    const q=placed(parent,xx,zz,j%2?.17:-.12);
    for(const a of [-1,1])for(const b of [-1,1])q.cyl(M.timber,a*.93,.76,b*.39,.04,1.51,7);
    q.box(M.wheelWood,0,.62,0,2.15,.12,.99);
    const fabrics=[M.silk,M.jade,M.lamp];q.put(surface(12,4,(u,v)=>[(u-.5)*2.35,1.70-.28*v+.055*Math.cos(u*12),-.50+v*1.14],true),fabrics[j%3]);
    if(k===0)for(const side of [-1,1])lantern(q,side*.84,1.30,.44,.14,side>0);
    for(let k=-2;k<=2;k++){
      if(j%3===1){const r=.154;q.cyl(M.bronze,k*.36,.79,0,r,.20,12,.81);q.ball(M.gold,[k*.36,.91,0],[.043,.035,.043]);}
      else if(j%3===2)q.rod(M.robes[(k+3)%6],[k*.36,.77,-.31],[k*.36,.77,.28],.105,10);
      else{q.cyl(P.terracotta,k*.36,.76,0,.13,.20,10,.67);for(let n=0;n<4;n++){const a=n*2.4;q.ball(M.robes[(j+n)%5],[k*.36+.075*Math.cos(a),.95+.027*(n%2),.072*Math.sin(a)],[.072,.056,.069]);}}
    }
    q.finish();person(parent,'merchant',xx-.12,.02,zz-.67,.98,j);
  }
  for(const [xx,zz] of [[-27.58,14.19],[-27.35,.12],[-19.8,3.11],[-17.8,12.07],[3.26,9.04],[-13.4,1.70]]){
    p.box(M.stone,xx,.12,zz,1.62,.24,.92);p.box(P.moss,xx,.25,zz,1.50,.065,.80);
    for(let j=0;j<11;j++){const a=j*2.4,r=.15+.047*j;p.ball(M.robes[j%3===0?2:4],[xx+r*Math.cos(a),.31+.045*(j%3),zz+.51*r*Math.sin(a)],[.098,.075,.09]);}
  }
}
function lampTower(parent:T.Object3D,x:number,z:number){
  const p=placed(parent,x,z);
  p.box(M.limestone,0,.16,0,2.48,.32,2.35);
  for(const [y,w,h] of [[.31,1.73,1.63],[2.30,1.18,1.17]]){
    p.box(M.silk,0,y+h/2,0,w*.84,h,w*.84);
    for(const face of [-1,1])for(let j=-2;j<=2;j++){
      const xx=j*w*.158;p.box(M.rosewood,xx,y+h*.49,face*w*.425,.030,h*.94,.025);
      p.box(M.brass,xx,y+h*(j%2?.72:.27),face*w*.438,w*.151,.027,.024);
    }
    for(const s of [-1,1])p.box(M.timber,s*w*.42,y+h*.57,0,.028,.055,w*.85);
    for(const a of [-1,1])for(const b of [-1,1])p.cyl(M.lacquer,a*w*.46,y+h*.5,b*w*.46,.069,h,8);
    p.box(M.frieze,0,y+h,0,w+.24,.20,w+.24);roof(p,w+.78,w+.64,y+h+.11,.46,true);
  }
  for(let i=0;i<8;i++){const a=i*tau/8,x1=1.48*Math.cos(a),z1=1.48*Math.sin(a);
    p.rod(M.brass,[0,2.47,0],[x1,2.18,z1],.034,7);lantern(p,x1,1.88,z1,.21,i%2===0);}
  p.cyl(M.gold,0,4.28,0,.055,.42,8,.24);p.finish();
}
export function buildDistricts(parent:T.Object3D,p:Part){
  wall(parent,(wallX-halfW+.68)/2,wallZ,halfW+wallX-.68);
  const endA=gateZ-3.53,endB=gateZ+2.71;
  wall(parent,wallX,(endA+wallZ)/2,endA-wallZ,true);wall(parent,wallX,(halfD-.85+endB)/2,halfD-.85-endB,true);
  for(const [x,z] of [[wallX,wallZ],[-27.75,wallZ],[-5,wallZ],[wallX,17.20]])watch(parent,x,z);
  parkWalk(p,[-27.70,0,-9.61],[15.55,0,-9.61],69);parkWalk(p,[15.4,0,-9.16],[15.4,0,16.72],44);
  for(const [x,z] of [[-22.2,-9.43]]){
    const g=placed(parent,x,z);for(const a of [-1,1])for(const b of [-1,1])g.cyl(M.vermilion,a*.64,.79,b*.56,.055,1.58);
    roof(g,1.97,1.86,1.61,.66,true);g.finish();
  }
  for(const [x,z] of [[-17,-9.5],[-1.0,-9.48],[15.6,-5.5],[15.5,9.7]])for(let j=0;j<5;j++){
    p.ball(j%2?P.moss:M.stone,[x+.28*Math.sin(j*2.2),.15+j*.026,z+.29*Math.cos(j*2.2)],[.31,.20+j*.023,.25]);}
  const actions=marketscape(p,parent);westCourtyard(parent,p);
  actions.push(...westMarket(parent));
  for(const [x,z] of [[-18.52,11.1],[-27.72,6.89],[12.5,15.5],[-3.8,5.5]])tree(p,x,.018,z,.91,x*77);
  lampTower(parent,-4.40,9.3);
  culturalWalk(parent,p);
  for(const x of [-27.1,-21.9,-15,-8.5,-.45,7.08,15.2,21.9])postLamp(p,x,.01,-17.36,1.18);
  for(const z of [-14.9,-5.5,2.32,11.6,17.10])postLamp(p,27.68,.01,z,1.22);
  for(const [x,z] of [[-18.1,1.9],[-14.2,7.1],[5.8,11.1],[14.41,11.73],[-1.65,16.83],[-24.6,14.5],[-9.55,2.02],[-25.8,1.20],[3.4,-4.55],[12.89,-5.10],[-23,-16.77],[27.15,8.65]])postLamp(p,x,.01,z,1.64);
  const rd=rng(2001);
  for(const [x,z,n] of [[-18.45,14.7,5],[-12,16.9,4],[-7.0,11.1,4],[4.10,12.0,4],[9.15,11.6,4],[-12.1,-4.17,4],[-6.65,-4.1,3],[3.25,-4.02,3],[8.8,-4.1,3],[-21.1,-9.35,3],[15.37,.14,2],[-18.5,-16.78,3],[27.05,13.5,2]]){
    for(let j=0;j<n;j++){
      const xx=x+(j-(n-1)*.5)*.57,zz=z+(rd()-.5)*.36,role=j%3===1?'lady':j%3===0?'scholar':'merchant';
      const height=.88+rd()*.16,variant=Math.floor(rd()*30);
      if(j<2){const vertical=x>15;stroll(parent,role,xx,.004,zz,xx+(vertical?0:1.6),zz+(vertical?2.15:0),height,variant,true);}
      else person(parent,role,xx,.004,zz,height,variant,true,true);
    }
  }
  return (t:number,camera:T.Camera)=>{for(const act of actions)act(t,camera);};
}
