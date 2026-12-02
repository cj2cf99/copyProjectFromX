import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Part,card,hoop,rng,surface,tau,texture,type V } from './craft';
import { M } from './materials';
import { P,luminous,plaque } from './display';
import { festivalMasks } from './art';
import { lantern } from './architecture';
import { wallX,wallZ } from './plan';
import { arch,canal,waterLights,waterLightAt } from './canal';
import { person } from './people';
import { summit } from './nature';

const red=luminous(0xb63839,.23),amber=luminous(0xffb456,.44),silk=P.ivory;
function joint(parent:T.Object3D,name:string){
  const group=new T.Group();group.name=name;group.userData.moving=true;parent.add(group);return group;
}
function brocade(a:string,b:string){
  const map=texture(256,128,c=>{
    c.fillStyle=a;c.fillRect(0,0,256,128);c.strokeStyle=b;c.lineWidth=3;
    for(let j=-1;j<6;j++)for(let k=-1;k<9;k++){
      const x=(k+(j%2)*.5)*32,y=j*23;c.beginPath();c.moveTo(x-17,y);c.quadraticCurveTo(x,y+31,x+17,y);c.stroke();
      c.lineWidth=1.1;c.beginPath();c.arc(x,y,11,.28,2.86);c.stroke();c.lineWidth=3;
      c.fillStyle='#eac289';c.fillRect(x-1,y+10,2,3);
    }
  });map.wrapS=map.wrapT=T.RepeatWrapping;
  return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.61,emissive:0x5a291a,emissiveIntensity:.22});
}
const carpet=new T.MeshStandardMaterial({map:texture(512,256,c=>{
  c.fillStyle='#853e39';c.fillRect(0,0,512,256);
  for(let j=0;j<9;j++)for(let k=0;k<18;k++){const x=k*32+(j%2)*16,y=j*32;
    c.strokeStyle='#ac6250';c.lineWidth=1.6;c.beginPath();c.moveTo(x-9,y);c.quadraticCurveTo(x,y-13,x+9,y);c.quadraticCurveTo(x,y+13,x-9,y);c.stroke();}
  for(const d of [6,14,21]){c.strokeStyle=d===14?'#529387':'#dfb776';c.lineWidth=d===14?4:2;c.strokeRect(d,d,512-2*d,256-2*d);}
  for(const x of [105,256,407]){
    c.save();c.translate(x,128);for(let j=0;j<12;j++){c.rotate(Math.PI/6);c.strokeStyle='#e1b773';c.lineWidth=2.4;
      c.beginPath();c.moveTo(0,-12);c.bezierCurveTo(-15,-22,-12,-35,0,-43);c.bezierCurveTo(12,-35,15,-22,0,-12);c.stroke();}
    c.fillStyle='#c48f50';c.beginPath();c.arc(0,0,8,0,tau);c.fill();c.restore();}
}),roughness:.92,emissive:0x49201d,emissiveIntensity:.16});
function deck(p:Part,x:number,z:number,w:number,d:number,title:string,east=false){
  p.box(M.blocks,x,2.15,z,w,.63,d);p.box(M.brass,x,2.40,z,w+.03,.08,d+.03);
  p.box(M.limestone,x,2.50,z,w+.04,.16,d+.04);
  const strips=east?2:4;
  for(let j=0;j<strips;j++){
    const span=(east?d:w)-.34,offset=(j+.5)*span/strips-span/2;
    p.put(card,carpet,[x+(east?0:offset),2.593,z+(east?offset:0)],[east?w-.24:span/strips,east?span/strips:d-.25,1],[-Math.PI/2,0,0]);
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    const xx=x+a*(w/2-.18),zz=z+b*(d/2-.18);
    p.cyl(M.lacquer,xx,2.77,zz,.071,.32,8);p.ball(M.gold,[xx,2.964,zz],[.083,.089,.083]);
  }
  const line=east?d:w,n=Math.ceil(line/.65);
  for(let j=0;j<n;j++){const f=(j+.5)*line/n-line/2,xx=x+(east?w*.5+.019:f),zz=z+(east?f:d*.5+.019);
    p.box(j%2?red:P.fabric,xx,2.24,zz,east?.038:line/n-.025,.26,east?line/n-.025:.038);
    p.ball(M.gold,[xx,2.12,zz],[.045,.043,.045]);}
  plaque(p,title,x+(east?w*.5+.05:0),2.10,z+(east?0:d*.5+.06),2.9,.32,'#783c32','#ffe2a0',east?Math.PI/2:0);
}
function dragon(parent:T.Group){
  const root=joint(parent,'城墙舞龙'),q=new Part(parent);root.position.set(6.55,2.599,wallZ);
  deck(q,6.55,wallZ,17.8,3.15,'龙舞长安');q.finish();
  const fabric=brocade('#b34035','#f4c36c'),spines=49,sides=12,length=7.82;
  const body=surface(sides,spines,(u,v)=>[u,v,0]);body.computeBoundingSphere();
  const skin=new T.Mesh(body,fabric);skin.frustumCulled=false;root.add(skin);
  const crest=surface(1,spines,(u,v)=>[u,v,0]);const fin=new T.Mesh(crest,new T.MeshStandardMaterial({color:0xffba53,side:T.DoubleSide,emissive:0xa45526,emissiveIntensity:.32}));fin.frustumCulled=false;root.add(fin);
  const head=new Part(root);head.root.name='龙首';
  head.ball(red,[-.10,.01,0],[.46,.27,.31]);head.ball(M.gold,[.27,-.03,0],[.28,.12,.23]);
  for(const s of [-1,1]){
    head.put(card,festivalMasks[0],[.11,.11,s*.270],[1.42,1.41,1],[0,s<0?Math.PI:0,0]);
    head.ball(amber,[.20,.20,s*.297],[.13,.092,.067]);head.ball(P.ink,[.232,.205,s*.351],[.045,.046,.030]);
    head.line(M.brass,[[-.18,.34,s*.18],[-.36,.67,s*.22],[-.52,.83,s*.27]],.040);
    head.line(amber,[[.63,.06,s*.16],[.83,.01,s*.36],[.94,.19,s*.42]],.016);
    head.line(M.gold,[[.57,-.13,s*.16],[.46,-.39,s*.22],[.51,-.51,s*.24]],.019);
  }head.finish();
  const posts:T.Group[]=[],carriers:T.Sprite[]=[];
  for(let j=0;j<8;j++){
    const g=new Part(root);g.cyl(M.wheelWood,0,.50,0,.025,1,8);g.finish();posts.push(g.root);
    carriers.push(person(root,'drummer',0,.008,0,.87,j%5,false));
  }
  const leader=person(root,'drummer',0,0,0,.99,1,false),pearl=new Part(root);
  pearl.cyl(M.timber,0,.65,0,.032,1.30);pearl.ball(P.honey,[0,1.44,0],[.226,.226,.226]);
  for(const s of [-1,1])pearl.put(hoop(.224,.016,28),red,[0,1.44,0],[1,1,1],[.38,s*.74,.35]);pearl.finish();
  const a=6.80,r=.77,lap=4*a+tau*r;
  function course(distance:number){
    let s=((distance%lap)+lap)%lap;
    if(s<2*a)return {x:-a+s,z:r,dx:1,dz:0};s-=2*a;
    if(s<Math.PI*r){const t=Math.PI/2-s/r;return{x:a+r*Math.cos(t),z:r*Math.sin(t),dx:Math.sin(t),dz:-Math.cos(t)};}s-=Math.PI*r;
    if(s<2*a)return{x:a-s,z:-r,dx:-1,dz:0};s-=2*a;
    const t=-Math.PI/2-s/r;return{x:-a+r*Math.cos(t),z:r*Math.sin(t),dx:Math.sin(t),dz:-Math.cos(t)};
  }
  function point(s:number,t:number){const k=course(s);return {...k,y:1.55+.29*Math.sin(1.54*s-t*2.23),z:k.z+.105*Math.sin(s*1.42-t*1.19)};}
  return(t:number)=>{
    const d=11.3+t*.77,pp=body.attributes.position,ff=crest.attributes.position;
    for(let j=0;j<=spines;j++){
      const f=j/spines,k=point(d-length*f,t),radius=(.257+.026*Math.sin(f*7*Math.PI))*(1-.88*Math.pow(f,4));
      for(let i=0;i<=sides;i++){const b=i/sides*tau,side=radius*Math.cos(b);
        pp.setXYZ(j*(sides+1)+i,k.x-k.dz*side,k.y+radius*Math.sin(b),k.z+k.dx*side);}
      ff.setXYZ(j*2,k.x,k.y+radius*.88,k.z);ff.setXYZ(j*2+1,k.x-.06*k.dx,k.y+radius*(j%3===1?1.87:1.14),k.z);
    }
    pp.needsUpdate=ff.needsUpdate=true;body.computeVertexNormals();crest.computeVertexNormals();
    const h=point(d+.25,t);head.root.position.set(h.x,h.y+.035,h.z);head.root.rotation.set(0,-Math.atan2(h.dz,h.dx),.09*Math.sin(t*2.4));
    for(let i=0;i<posts.length;i++){const k=point(d-i*length/8-.08,t),pole=posts[i],carrier=carriers[i];pole.position.set(k.x,.62,k.z);pole.scale.y=k.y-.64;
      carrier.position.set(k.x-.077,.017+.032*Math.abs(Math.sin(t*4.3+i)),k.z+.07);}
    const k=point(d+1.48,t);leader.position.set(k.x,.02+.033*Math.abs(Math.sin(4*t)),k.z);pearl.root.position.set(k.x+.14*k.dx,.47+.20*Math.sin(t*2.85),k.z);pearl.root.rotation.z=.13*Math.sin(t*2.85);
  };
}
function lions(parent:T.Group){
  const root=joint(parent,'东墙双狮'),sx=wallX,sz=-4.38;root.position.set(sx,2.599,sz);
  const p=new Part(parent);deck(p,sx,sz,3.94,6.97,'双狮戏球',true);p.finish();
  const cats=[0,1].map(i=>{
    const g=joint(root,i?'金狮':'朱狮'),cloak=brocade(i?'#ce853d':'#9a3931',i?'#f7e5a0':'#efc176'),fur=i?silk:P.ivory;
    const trunk=new Part(g);trunk.put(surface(24,15,(u,v)=>{
      const a=(u-.5)*Math.PI*1.92,w=(.25+.16*Math.sin(v*Math.PI))*(1+.075*Math.cos(v*10*Math.PI));
      return [w*Math.sin(a),.60+w*.72*Math.cos(a)+.13*Math.sin(v*Math.PI),-.70+v*1.18];
    }),cloak);
    for(let k=0;k<7;k++)for(const s of [-1,1])trunk.ball(fur,[s*(.23+.10*Math.sin(k*Math.PI/7)),.48+.05*Math.cos(k*2),-.62+k*.15],[.079,.095,.09]);
    trunk.ball(fur,[0,.67,-.70],[.17,.14,.16]);trunk.finish();
    const head=new Part(g);head.ball(cloak,[0,0,0],[.37,.32,.27]);
    head.put(card,festivalMasks[1],[0,.025,.182],[1.0,1.03,1]);head.ball(fur,[0,.30,-.055],[.20,.17,.17]);head.finish();
    const feet:T.Group[]=[];for(const z of [-.48,.33])for(const s of [-1,1]){
      const f=new Part(g);f.cyl(cloak,0,.25,0,.101,.37,9,1.12);f.ball(fur,[0,.09,.046],[.12,.071,.14]);f.finish();f.root.position.set(s*.205,0,z);feet.push(f.root);}
    return{g,head:head.root,trunk:trunk.root,feet};
  });
  const lure=new Part(root);lure.ball(red,[0,0,0],[.22,.22,.22]);for(const a of [0,1,2])lure.put(hoop(.219,.019,30),M.gold,[0,0,0],[1,1,1],[a,.62*a,a*.38]);
  for(const s of [-1,1])lure.line(silk,[[.13*s,-.12,0],[.22*s,-.32,0],[.29*s,-.42,.07]],.025);lure.finish();
  const dr=new Part(root);dr.cyl(red,-1.19,.65,2.28,.38,.55);dr.cyl(P.ivory,-1.19,.939,2.28,.39,.035);
  for(const s of [-1,1])dr.rod(M.wheelWood,[-1.19+s*.24,.01,2.13],[-1.19-s*.23,.46,2.46],.046);dr.finish();person(root,'drummer',-1.37,0,2.87,.94,3,false);
  return(t:number)=>{
    cats.forEach(({g,head,trunk,feet},i)=>{
      const phase=t*2.30+i*2.53,bounce=Math.max(0,Math.sin(phase)),high=Math.pow(bounce,3),crouch=(1-Math.cos(phase))*.5;
      g.position.set(-.32+.28*Math.sin(t*.91+i*2),.32*high,(i?1:-1)*(1.20+.21*Math.cos(t*1.47+i)));
      g.rotation.y=(i?2.12:.82)+.26*Math.sin(phase*.52);
      head.position.set(.044*Math.sin(phase*2),.80-.20*crouch+.24*high,.37+.11*crouch);head.rotation.set(.23*crouch-.31*high,.20*Math.sin(phase*1.36),.16*Math.sin(phase*1.75));
      trunk.rotation.x=.17*crouch-.19*high;trunk.position.y=-.078*crouch;
      feet.forEach((f,k)=>{f.rotation.x=.22*Math.sin(phase+k*2);f.position.y=.052*Math.max(0,Math.sin(phase*1.3+k));});
    });
    lure.root.position.set(.76+.19*Math.sin(t*1.8),1.12+.31*Math.sin(t*2.3),.22*Math.cos(t*1.37));lure.root.rotation.set(t*.51,t*.83,.38);
  };
}
function lanternFair(parent:T.Group){
  const p=new Part(parent),riddleMaterials=['日月同辉','一箭穿心','一人一口','一月又一月'].map(words=>new T.MeshBasicMaterial({map:texture(90,210,c=>{
    c.fillStyle='#efc983';c.fillRect(0,0,90,210);c.strokeStyle='#a94932';c.lineWidth=3;c.strokeRect(6,6,78,198);
    c.fillStyle='#71332e';c.font='bold 32px KaiTi,SimSun,serif';c.textAlign='center';c.textBaseline='middle';
    [...words].forEach((letter,j)=>c.fillText(letter,45,34+j*(144/(words.length-1))));c.fillStyle='#ae503d';c.fillRect(64,182,10,10);
  }),side:T.FrontSide}));
  for(const [x0,x1] of [[-25.5,-17.6],[-16.7,-8.1]]){
    for(const x of [x0,x1]){p.cyl(M.lacquer,x,3.03,wallZ,.075,2.34);p.ball(M.gold,[x,4.24,wallZ],[.11,.15,.11]);}
    const top=(u:number):V=>[x0+u*(x1-x0),4.19-.45*Math.sin(u*Math.PI),wallZ];
    p.line(M.brass,Array.from({length:19},(_,j)=>top(j/18)),.023,6);
    for(let j=1;j<=7;j++){const [x,y,z]=top(j/8);lantern(p,x,y-.29,z,.21,j%3===0);
      if(j%2){p.rod(M.brass,[x,y-.49,z],[x,y-.64,z],.012);
        for(const side of [-1,1])p.put(card,riddleMaterials[(j-1)/2],[x,y-.87,z+side*.011],[.255,.51,1],[0,side<0?Math.PI:0,0]);}}
  }
  plaque(p,'上元灯谜',-20.8,2.33,wallZ+.81,2.0,.32);
  for(const [x,z] of [[-24,wallZ],[-18.3,wallZ],[-14.2,wallZ],[-10.4,wallZ],[wallX,2.1]])person(parent,'lady',x,1.91,z,.94,Math.abs(Math.round(x))%5);
  p.finish();
}
export function floatingLights(parent:T.Group){
  const root=joint(parent,'曲江水灯'),count=waterLights.length;
  const pink=luminous(0xff8b89,.56),honey=luminous(0xffca72,.74),glow=new T.MeshBasicMaterial({map:texture(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(255,181,83,.73)');g.addColorStop(.34,'rgba(237,120,77,.41)');g.addColorStop(1,'rgba(244,147,78,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
  }),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const petalAt=(u:number,v:number):V=>[(u-.5)*.245*Math.sin(Math.PI*v)**.65,.027+.152*v*v+.037*(u-.5)**2,.024+.236*v];
  pink.side=honey.side=T.DoubleSide;
  function instances(geo:T.BufferGeometry,m:T.Material,n:number){const mesh=new T.InstancedMesh(geo,m,n);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;root.add(mesh);return mesh;}
  function ring(inner:boolean,detailed:boolean){
    const petals=inner?4:8,shape=surface(detailed?6:3,detailed?9:4,petalAt);
    if(inner)shape.scale(.75,1.24,.67);
    const parts=Array.from({length:petals},(_,k)=>shape.clone().rotateY(k*tau/petals));
    const joined=mergeGeometries(parts)!;parts.forEach(p=>p.dispose());shape.dispose();
    return instances(joined,inner?honey:pink,count);
  }
  const near=[ring(false,true),ring(true,true)],far=[ring(false,false),ring(true,false)];
  const wicks=instances(new T.SphereGeometry(1,10,8),M.flame,count);
  const bases=instances(new T.CylinderGeometry(.19,.16,.039,12),M.brass,count),reflections=instances(card,glow,count);
  bases.name='水灯灯座';
  const xform=new T.Object3D(),eye=new T.Vector3();
  return(t:number,camera:T.Camera)=>{
    root.worldToLocal(camera.getWorldPosition(eye));
    const focal=innerHeight*.5*camera.projectionMatrix.elements[5];
    let nearCount=0,farCount=0;
    for(let i=0;i<count;i++){const a=i*2.399,{x,z,size:s}=waterLightAt(i,t),y=canal.level+.054+.011*Math.sin(2*t+a);
      xform.position.set(x,y,z);xform.rotation.set(0,0,0);xform.scale.set(s,1,s);xform.updateMatrix();bases.setMatrixAt(i,xform.matrix);
      xform.position.y=y+.157*s;xform.scale.set(.046*s,(.125+.011*Math.sin(t*4+a))*s,.046*s);xform.updateMatrix();wicks.setMatrixAt(i,xform.matrix);
      const detailed=focal*.25*s>12*Math.hypot(eye.x-x,eye.y-y,eye.z-z);
      const layers=detailed?near:far,index=detailed?nearCount++:farCount++;
      xform.position.set(x,y,z);xform.rotation.set(0,a+.17*Math.sin(t*.26+i),0);xform.scale.setScalar(s);
      xform.updateMatrix();layers[0].setMatrixAt(index,xform.matrix);
      xform.position.y+=.023;xform.updateMatrix();layers[1].setMatrixAt(index,xform.matrix);
      const penumbra=.56+.44*T.MathUtils.smoothstep(Math.abs(z-arch.z),1.3,5.1);
      xform.position.set(x,canal.level+.018,z+.09);xform.rotation.set(-Math.PI/2,0,.19*Math.sin(t+a));xform.scale.set(.76*s*penumbra,.97*s*penumbra,1);xform.updateMatrix();reflections.setMatrixAt(i,xform.matrix);
    }
    for(const m of near)m.count=nearCount;
    for(const m of far)m.count=farCount;
    for(const m of [...near,...far,wicks,bases,reflections]){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;}
  };
}
function fireworks(parent:T.Group){
  const g=joint(parent,'华山峰顶烟花');g.position.fromArray(summit);
  const random=rng(711),vectors:number[]=[],timings:number[]=[],colors:number[]=[],dots:number[]=[];
  const palette=[new T.Color(0xffc05d),new T.Color(0xffe0a0),new T.Color(0xf66a68),new T.Color(0xffcd9c)];
  for(let b=0;b<3;b++)for(let k=0,n=b===1?72:115;k<n;k++){
    const y=1-2*(k+.5)/n,a=k*2.39996+.12*random(),r=Math.sqrt(1-y*y),speed=(b===1?2.39:2.06)*(.73+.42*random());
    const tone=palette[b===1?2+k%2:k%2];for(let tail=0;tail<7;tail++){
      vectors.push(r*Math.cos(a)*speed,y*speed,r*Math.sin(a)*speed);timings.push(b,tail*.055,random()*.17);colors.push(tone.r,tone.g,tone.b);dots.push(tail?1.62:3.28);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vectors,3));geo.setAttribute('timing',new T.Float32BufferAttribute(timings,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('diameter',new T.Float32BufferAttribute(dots,1));
  const clock={value:0},daylight={value:0},dpr={value:1};
  const shader=new T.ShaderMaterial({uniforms:{clock,daylight,dpr},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 timing;attribute float diameter;uniform float clock,daylight,dpr;varying vec4 ink;
    void main(){float id=timing.x;float onset=id<.5?1.45:id<1.5?3.32:5.27;float age=mod(clock,11.9)-onset;float t=max(0.,age-timing.y);
    vec3 center=id<.5?vec3(-1.25,5.0,-.58):id<1.5?vec3(1.02,5.84,-1.15):vec3(-2.23,4.36,-.82);
    vec3 p=center+position*(1.-exp(-1.13*t))*1.43;p.y-=.65*t*t;
    float alpha=step(timing.y,age)*(1.-smoothstep(.85+timing.z,2.13+timing.z,t))*(1.-timing.y*2.);
    float distant=smoothstep(42.,84.,length((modelViewMatrix*vec4(p,1.)).xyz));
    ink=vec4(mix(color,color*.86+vec3(.14),daylight*.4),alpha*(1.-.58*distant));
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(diameter*dpr*50./max(3.,-mv.z),1.35,11.0)*step(.004,alpha);}`,
    fragmentShader:`varying vec4 ink;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||ink.a<.004)discard;gl_FragColor=vec4(ink.rgb,ink.a*(1.-smoothstep(.16,1.,d)));}`});
  const stars=new T.Points(geo,shader);stars.frustumCulled=false;g.add(stars);
  const spark=new T.Mesh(new T.SphereGeometry(.075,9,7),P.honey),trail=new T.Mesh(new T.CylinderGeometry(.023,.004,1,7),amber);g.add(spark,trail);
  return(t:number,day:boolean)=>{
    clock.value=t;daylight.value=day?1:0;dpr.value=Math.min(window.devicePixelRatio,1.75);
    const phase=t%11.9,bursts=[[1.45,-1.25,5,-.58],[3.32,1.02,5.84,-1.15],[5.27,-2.23,4.36,-.82]],which=bursts.find(([at])=>phase>=at-.86&&phase<at);
    spark.visible=trail.visible=Boolean(which);if(which){const [at,x,y,z]=which,f=1-(at-phase)/.86;
      spark.position.set(x*f,.22+(y-.22)*f,z*f);trail.position.copy(spark.position);trail.position.y-=.38;trail.scale.y=.75;trail.rotation.z=-Math.atan2(x,y);}
  };
}
export function festival(parent:T.Group){
  lanternFair(parent);const wave=dragon(parent),dance=lions(parent),sky=fireworks(parent);
  return(t:number,day:boolean)=>{wave(t);dance(t);sky(t,day);};
}
