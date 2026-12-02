import * as T from 'three';
import { Part,V, card,interp,lerp,rng,surface,tau,texture } from './craft';
import { M,cabinWindow } from './materials';
import { hipRoof,lantern } from './architecture';
import { plaque,P } from './display';
import { arch,bridgeCeiling,bridgeDeck } from './canal';

const shady=new T.MeshBasicMaterial({map:texture(96,96,c=>{
  const g=c.createRadialGradient(48,48,4,48,48,47);g.addColorStop(0,'rgba(25,19,20,.80)');g.addColorStop(.6,'rgba(24,24,21,.42)');g.addColorStop(1,'rgba(24,25,24,0)');
  c.fillStyle=g;c.fillRect(0,0,96,96);
}),transparent:true,depthWrite:false});
export function contact(p:Part,x:number,y:number,z:number,w:number,d:number){
  p.put(card,shady,[x,y,z],[w,d,1],[-Math.PI/2,0,0]);
}
export function bridge(p:Part) {
  const {x:cx,z:cz,half,radius:span,depth:thick}=arch;
  const top=bridgeDeck;
  const lower=(u:number)=>bridgeCeiling(cx+u*half);
  for(const s of [-1,1]){
    // 墩台、拱腹和楔形拱券分别建模，桥洞贯通两岸。
    p.put(surface(80,1,(a,b)=>{
      const u=2*a-1;return[cx+half*u,lerp(lower(u),top(u),b),cz+s*thick*.5];
    },s<0),M.blocks);
    const zz=cz+s*(thick*.5+.022);
    for(let i=0;i<27;i++){
      const a=i*Math.PI/27+.006,b=(i+1)*Math.PI/27-.006;
      p.put(surface(3,1,(v,t)=>{
        const ang=lerp(a,b,v);return[cx+(span+t*.21)*Math.cos(ang),arch.spring+(arch.rise+t*.23)*Math.sin(ang),zz];
      },s>0),i%4?M.limestone:M.stone);
    }
    const h=(u:number,offset:number):V=>[cx+u*half,top(u)+offset,zz+s*.035];
    for(let i=0;i<24;i++){
      const a=-1+i/12,b=-1+(i+1)/12;
      p.rod(M.limestone,h(a,.035),h(b,.035),.060,8);
      p.rod(M.limestone,h(a,.51),h(b,.51),.065,8);
      p.rod(M.gold,h(a,.55),h(b,.55),.024,7);
      const m=(a+b)/2;
      p.line(M.brass,[h(a,.30),h(m,.43),h(b,.30),h(m,.16),h(a,.30)],.022,6);
    }
    for(let j=0;j<=12;j++){
      const u=-1+j/6, [x,y,z]=h(u,0),wide=j%3===0||j===2;
      p.box(M.stone,x,y+.27,z,wide?.17:.11,.55,wide?.17:.11);
      if(wide){
        p.box(M.limestone,x,y+.55,z,.21,.078,.21);
        if(j===2||j>0&&j%6===0){
          p.cyl(M.brass,x,y+.75,z,.042,.36,8);
          lantern(p,x,y+.99,z,.185,j===6);
        } else p.ball(M.limestone,[x,y+.68,z],[.10,.11,.10]);
      } else {
        const a=h(u-.06,.12),b=h(u+.06,.30);
        p.rod(M.stone,a,b,.019,6);
      }
    }
  }
  for(const s of [-1,1]){
    const faceZ=cz+s*(thick*.5+.048);
    for(const off of [.025,.235]){
      const points:V[]=Array.from({length:49},(_,j)=>{const a=j*Math.PI/48;return[cx+(span+off)*Math.cos(a),arch.spring+(arch.rise+off)*Math.sin(a),faceZ];});
      p.line(M.limestone,points,.035,8);
    }
    // 桥心锁石从券面微凸，石翼朝桥内退进。船行净空沿用内券曲线。
    const block=(u:number,v:number):V=>[cx+(u-.5)*(.29+.15*v),arch.spring+arch.rise+.014+.30*v,faceZ+s*(.045+.063*v)];
    p.put(surface(1,1,block,s<0),M.limestone);
    for(const edge of [0,1])p.put(surface(1,1,(u,v)=>{const q=block(edge,v);q[2]=faceZ+s*.115*u;return q;},s*(edge?1:-1)>0),M.stone);
    for(const side of [-1,1]){
      for(const bay of [2,4,8,10]){
        if((side>0)!==(bay>6))continue;
        const u=-1+(bay+.5)/6,xx=cx+u*half,yy=top(u),z=faceZ+s*.03;
        // 矮栏板的云头与莲瓣留空，仍可从船上看见步道。
        p.line(M.limestone,[[xx-.28,yy+.19,z],[xx-.20,yy+.23,z],[xx-.14,yy+.31,z],[xx,yy+.26,z],[xx+.14,yy+.31,z],[xx+.21,yy+.23,z],[xx+.28,yy+.19,z]],.038,7);
        p.ball(M.stone,[xx,yy+.21,z],[.075,.097,.042]);
      }
    }
    for(const side of [-1,1]){
      const offset=side*(half-(side<0?.83:.23));
      const x=cx+offset,z=cz+s*(thick*.5+.15),y=top(offset/half);
      // 起拱线外的桥台以三层石趾收分，迎水端在水线之上形成一圈压顶。
      for(let course=0;course<3;course++){
        const toeX=cx+side*(span+.51),toeZ=cz+s*(thick*.5+.084);
        const width=1.04-.115*course,height=.185;
        p.box(course===1?M.blocks:M.stone,toeX,.57+height*course,toeZ,width,height-.009,.32-.042*course);
      }
      p.box(M.stone,x,y+.14,z,.47,.30,.43);p.cyl(M.brass,x,y+.65,z,.086,.80,8);
      lantern(p,x,y+1.23,z,.24,true);p.cyl(M.gold,x,y+1.56,z,.04,.19,8,.45);
      const xx=cx+side*3.15;
      for(let k=0;k<5;k++){const a=k*.64;p.ball(k%2?M.brass:P.copper,[xx+.14*k*side,1.48+.15*Math.sin(a),faceZ+s*.018],[.115,.052,.029]);}
    }
    plaque(p,'洒 金 桥',cx,top(0)-.16,faceZ+s*.045,1.25,.32,'#30534d','#ffdb91',s>0?0:Math.PI);
  }
  p.put(surface(68,2,(a,v)=>{const u=a*2-1;return[cx+u*half,top(u),cz+(v-.5)*thick];},true),M.limestone);
  // 船上看到的是朝内的券腹。石块之间的灰缝露出后方稍深的连续拱壳。
  const vaultPoint=(a:number,z:number,recess:number):V=>[
    cx+(span+recess)*Math.cos(a),arch.spring+(arch.rise+recess)*Math.sin(a),cz+z
  ];
  const vault=new Part(p.root);vault.root.name='洒金桥内券';vault.root.userData.keepSeparate=true;
  vault.put(surface(64,1,(u,v)=>vaultPoint(u*Math.PI,(v-.5)*thick,.025),true),M.vault);
  for(let row=0;row<3;row++)for(let i=0;i<(row===1?20:19);i++){
    const shift=row===1?.5:0,a=Math.max(0,(i-shift)/19)*Math.PI+.003;
    const b=Math.min(1,(i+1-shift)/19)*Math.PI-.003;
    vault.put(surface(4,1,(u,v)=>vaultPoint(lerp(a,b,u),-thick/2+row*thick/3+.007+v*(thick/3-.014),0),true),
      (i+row)%4===0?M.limestone:M.stone);
  }
  vault.finish();
  for(let i=0;i<32;i++){
    const u=-.98+i*.062; const x=cx+u*half;
    p.rod(M.stone,[x,top(u)+.004,cz-thick*.48],[x,top(u)+.004,cz+thick*.48],.012,5);
  }
}
export function tree(p:Part,x:number,y:number,z:number,size:number,seed:number,willow=false){
  const r=rng(seed),leaf=willow?M.willow:M.blossom;
  const tr=(a:number,b:number,c:number):V=>[x+a*size,y+b*size,z+c*size];
  p.cyl(M.stone,x,y+.07,z,.48*size,.15,10);
  p.cyl(M.earth,x,y+.16,z,.41*size,.05,10);
  const paths:V[]=[tr(0,.13,0),tr(-.12,.69,.04),tr(.04,1.26,-.07),tr(-.14,1.71,0),tr(.11,2.01,.03)];
  for(let i=1;i<paths.length;i++)p.rod(M.bark,paths[i-1],paths[i],size*(.146-i*.023),8,.77);
  for(let j=0;j<(willow?14:21);j++){
    const ang=j*2.399+r()*.31, idx=1+j%3, start=paths[idx],len=(.58+r()*.63)*size;
    const mid:V=[start[0]+Math.cos(ang)*len*.49,start[1]+size*(.18+r()*.31),start[2]+Math.sin(ang)*len*.49];
    const end:V=[start[0]+Math.cos(ang)*len,mid[1]+size*(.20+r()*.23),start[2]+Math.sin(ang)*len];
    p.rod(M.bark,start,mid,size*.048,7,.65);p.rod(M.bark,mid,end,size*.033,6,.35);
    for(let k=0;k<(willow?6:8);k++){
      const a=ang+(r()-.5)*2.2,f=.15+r()*.87,q=interp(mid,end,f);
      const t:V=[q[0]+Math.cos(a)*size*(.13+r()*.24),q[1]+size*(.11+r()*.23),q[2]+Math.sin(a)*size*(.12+r()*.21)];
      p.rod(M.bark,q,t,size*.013,5,.29);
      if(willow){
        const h=size*(.45+r()*.71);
        p.put(card,leaf,[t[0],t[1]-h*.44,t[2]],[size*.28,h,1],[(r()-.5)*.3,r()*tau,(r()-.5)*.28]);
      }else {
        const sz=size*(.38+r()*.34);
        p.put(card,leaf,t,[sz,sz,1],[(r()-.5)*1.1,r()*tau,(r()-.5)*1.2]);
        if(k%3===0){
          const blossom=new T.Vector3(...t);
          for(let n=0;n<5;n++){
            const b=n*tau/5+j;
            p.put(blossomGeo,n%2?blush:petalCream,[blossom.x+Math.cos(b)*size*.029,blossom.y+Math.sin(b)*size*.031,blossom.z],
              [size*.027,size*.025,size*.016]);
          }
        }
      }
    }
  }
}
export function stringOfLights(p:Part,a:V,b:V,n:number) {
  let prev=a;
  for(let j=1;j<=n;j++){
    const t=j/n,q=interp(a,b,t);q[1]-=.26*Math.sin(t*Math.PI);
    p.rod(M.darkWood,prev,q,.018,5);
    if(j<n)lantern(p,q[0],q[1]-.17,q[2],.105,j%3===0);
    prev=q;
  }
}
export function boat(parent:T.Object3D,k:number) {
  const p=new Part(parent);const length=2.75,width=.94;
  const hull=(u:number,v:number,side:number):V=>{
    const a=2*u-1, taper=Math.pow(Math.max(.00001,1-Math.pow(Math.abs(a),2.25)),.64);
    return[a*length*.5,.054+v*.26+Math.pow(Math.abs(a),3)*(.23+.18*v),side*width*.5*taper*(.69+.31*v)];
  };
  for(const side of [-1,1]){
    p.put(surface(24,3,(u,v)=>hull(u,v,side),side<0),M.rosewood);
    for(const v of [.25,.83,1]){
      const pts=Array.from({length:23},(_,i)=>hull(i/22,v,side));
      p.line(v===.83?M.vermilion:M.gold,pts,v===1?.028:.014,6);
    }
  }
  p.put(surface(24,3,(u,v)=>interp(hull(u,1,-1),hull(u,1,1),v),true),M.wheelWood);
  for(const side of [-1,1])for(const xx of [-.61,0,.61]){
    p.cyl(M.vermilion,xx,.64,side*.33,.041,.62,9);
    p.cyl(M.gold,xx,.38,side*.33,.057,.044,8);
  }
  p.box(cabinWindow,-.05,.66,-.26,1.10,.44,.036);
  for(const end of [-1,1]){
    const x=end*.59;
    p.box(cabinWindow,x,.70,0,.044,.38,.57);
    for(const z of [-.22,0,.22])p.box(M.lacquer,x+end*.030,.70,z,.024,.39,.021);
    p.box(M.darkWood,x+end*.030,.77,0,.023,.022,.59);
  }
  for(let j=-3;j<=3;j++)p.box(M.lacquer,j*.15,.66,-.231,.019,.44,.029);
  // 向岸的一面开扇窗。留空中间开间，两侧灯窗在合柜尺度形成成对的亮面。
  for(const x of [-.35,.35]){
    p.box(cabinWindow,x,.68,.31,.37,.37,.026);
    p.box(M.lacquer,x,.68,.331,.025,.37,.023);
  }
  for(const side of [-1,1]){
    p.box(M.frieze,0,.955,side*.335,1.39,.13,.08);
    p.box(M.brass,0,.385,side*.39,1.43,.06,.047);
    for(const xx of [-.45,.43])lantern(p,xx,.79,side*.42,.069,k===1);
  }
  hipRoof(p,0,0,1.85,1.05,1.035,.31,true);
  for(const xx of [-1.07,1.07])p.cyl(M.brass,xx,.50,0,.031,.32,7);

  p.rod(M.timber,[.88,.79,.035],[1.46,.09,.48],.02,6);
  p.finish();return p.root;
}
const blossomGeo=new T.SphereGeometry(1,7,4);
const blush=new T.MeshStandardMaterial({color:0xf2a5ac,emissive:0x71404a,emissiveIntensity:.34,roughness:.87});
const petalCream=new T.MeshStandardMaterial({color:0xffd5b8,emissive:0x925b52,emissiveIntensity:.28,roughness:.84});
