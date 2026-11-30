import * as T from 'three';
import { Part,surface,interp,rng,texture,tau,type V } from './craft';
import { backRest } from './plan';
import { M } from './materials';
import { P } from './display';
import qinUrl from './art/qin-clay.webp?inline';
import tangUrl from './art/tang-clay.webp?inline';

const gray=0xa08c73,ivory=0xd6b18b;
const grain=texture(192,192,c=>{
  const r=rng(1011);c.fillStyle='#d0c7ba';c.fillRect(0,0,192,192);
  for(let j=0;j<8300;j++){c.fillStyle=r()<.52?'rgba(68,57,48,.075)':'rgba(247,237,208,.11)';c.fillRect(r()*192,r()*192,r()*2.2+.31,r()*1.7+.32);}
});grain.wrapS=grain.wrapT=T.RepeatWrapping;
const earth=(color:number)=>new T.MeshStandardMaterial({color,map:grain,bumpMap:grain,bumpScale:.0016,roughness:.91});
const skin=earth(0xbdab94),slip=earth(0xf7d5ad),hair=earth(0x51463c),clothes=earth(0x969487),leather=earth(0x817867),ties=earth(0xc3ae8d);
const enamels=[earth(0xa99d88),earth(0xa29581),earth(0xb4a28a)];
const faceMats:T.MeshStandardMaterial[]=[];
export async function prepareClay(){
  const imgs=await Promise.all([qinUrl,tangUrl].map(async url=>{const image=new Image();image.src=url;await image.decode();return image;}));
  imgs.forEach((image,i)=>{
    const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
    const base=new T.Color(i?ivory:gray),m=new T.MeshStandardMaterial({map,roughness:.96});
    m.onBeforeCompile=shader=>{
      shader.uniforms.clayBase={value:base};
      shader.vertexShader='attribute float faceWeight;varying float faceMix;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfaceMix=faceWeight;');
      shader.fragmentShader='uniform vec3 clayBase;varying float faceMix;\n'+shader.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=mix(clayBase,texture2D(map,vMapUv).rgb,faceMix);');
    };
    m.customProgramCacheKey=()=>'ceramic-projection';faceMats[i]=m;
  });
}
type Ring=[number,number,number,number];
function section(rows:Ring[],v:number){
  let j=1;while(j<rows.length-1&&rows[j][0]<v)j++;
  const a=rows[j-1],b=rows[j],t=(v-a[0])/(b[0]-a[0]);
  return [T.MathUtils.lerp(a[1],b[1],t),T.MathUtils.lerp(a[2],b[2],t),T.MathUtils.lerp(a[3],b[3],t)];
}
function garment(p:Part,m:T.Material,rows:Ring[],lo:number,height:number,fold:number){
  const g=surface(44,22,(u,v)=>{const a=u*tau,[w,d,k]=section(rows,v),r=1+fold*Math.cos(14*a+.60*v);
    return [w*Math.sin(a)*r,lo+height*v,k+d*Math.cos(a)*r];});p.put(g,m);
}
const skull:Ring[]=[[0,.12,.24,.17],[.06,.47,.58,.14],[.18,.73,.83,.04],[.34,.87,.91,0],[.48,.96,.99,0],
  [.60,1,1,-.02],[.74,.98,.99,-.025],[.85,.90,.95,-.03],[.94,.67,.75,-.04],[1,.24,.36,-.05]];
function head(p:Part,y:number,lady:boolean,h:number,turn:number){
  const part=new Part(p.root);part.root.position.set(0,y,.008);part.root.rotation.y=turn;
  const w=h*(lady?.383:.365),d=h*.39;
  const gaussian=(x:number,v:number,cx:number,cy:number,sx:number,sy:number)=>Math.exp(-Math.pow((x-cx)/sx,2)-Math.pow((v-cy)/sy,2));
  const g=surface(64,42,(u,v)=>{
    const a=(u-.5)*tau,[rx,rz,off]=section(skull,v),xn=rx*Math.sin(a),c=Math.cos(a);
    const brow=.102*(gaussian(xn,v,-.42,.63,.27,.065)+gaussian(xn,v,.42,.63,.27,.065));
    const orbit=-.095*(gaussian(xn,v,-.42,.555,.28,.06)+gaussian(xn,v,.42,.555,.28,.06));
    const nose=.28*gaussian(xn,v,0,.45,.13,.16)+.26*gaussian(xn,v,0,.397,.19,.048);
    const mouth=.090*gaussian(xn,v,0,.268,.35,.038)+.06*gaussian(xn,v,0,.128,.42,.078);
    return [w*xn,h*v,d*(off+rz*c+Math.max(0,c)**3*(nose+brow+orbit+mouth))];
  });
  const uv=g.attributes.uv,pos=g.attributes.position,weights=[];
  for(let j=0;j<pos.count;j++){
    const angle=(uv.getX(j)-.5)*tau,v=uv.getY(j),xx=pos.getX(j)/w;
    // 依据两张陶质正面图实际眼线与下颌位置做投影，只有面部使用图像，侧后面沿用陶土。
    uv.setXY(j,.495+xx*(lady?.286:.299),(lady?.046:.013)+v*(lady?.799:.868));
    weights.push(T.MathUtils.smoothstep(Math.cos(angle),.12,.57));
  }
  g.setAttribute('faceWeight',new T.Float32BufferAttribute(weights,1));part.root.add(new T.Mesh(g,faceMats[lady?1:0]));
  const scalp=lady?hair:leather;
  for(const s of [-1,1]){
    part.ball(lady?slip:skin,[s*w*.958,h*.44,-d*.02],[w*.15,h*.125,d*.22]);
    part.rod(lady?slip:skin,[s*w*.99,h*.49,d*.13],[s*w*1.04,h*.42,d*.16],.009,6);
  }
  part.put(surface(48,14,(u,v)=>{
    const a=(u-.5)*tau,c=Math.cos(a),base=.36+.43*(c+1)*.5+.065*Math.sin(a*2);
    const t=base+(1-base)*v,[rx,rz,off]=section(skull,t);
    return [1.026*w*rx*Math.sin(a),h*t+.015,d*(off+1.025*rz*c)];
  }),scalp);
  for(let k=0;k<32;k++){
    const a=k*tau/32,points:V[]=[];
    for(let j=0;j<=6;j++){const f=j/6,an=a+.30*f,base=.365+.43*(1+Math.cos(a))/2+.065*Math.sin(2*a);
      const t=base+(.996-base)*f,[rx,rz,off]=section(skull,t);
      points.push([1.036*w*rx*Math.sin(an),t*h+.019,d*(off+1.04*rz*Math.cos(an))]);}
    part.line(lady?hair:ties,points,.0038,5);
  }
  if(lady){
    part.ball(hair,[0,h*1.06,-d*.18],[w*.75,h*.22,d*.82]);part.ball(hair,[-w*.22,h*1.19,-d*.18],[w*.53,h*.17,d*.64]);
    part.rod(M.brass,[-w*1.05,h*1.16,-d*.28],[w*.84,h*.98,-d*.31],.011,7);
    for(const i of [-1,0,1])part.ball(M.gold,[-w*.99+.016*i,h*1.16+.015*(i%2),-d*.28],[.018,.019,.014]);
  }else{
    part.ball(leather,[-w*.44,h*1.017,-d*.24],[w*.48,h*.15,d*.52]);
    for(let k=0;k<5;k++)part.rod(ties,[-w*.68+k*.018,h*1.01,-d*.02],[-w*.54+k*.018,h*1.10,-d*.22],.008,6);
  }
  part.finish();
}
function limb(p:Part,m:T.Material,pts:V[],radii:number[],flat=1){
  const curve=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),steps=24,frame=curve.computeFrenetFrames(steps,false);
  const geometry=surface(16,steps,(u,v)=>{
    const j=Math.round(v*steps),k=v*(radii.length-1),i=Math.min(radii.length-2,Math.floor(k)),r=T.MathUtils.lerp(radii[i],radii[i+1],k-i);
    return curve.getPointAt(v).addScaledVector(frame.normals[j],r*Math.cos(u*tau)).addScaledVector(frame.binormals[j],r*flat*Math.sin(u*tau)).toArray() as V;
  });p.put(geometry,m);
}
function hand(p:Part,m:T.Material,wrist:V,tip:V,width:number){
  const axis=new T.Vector3(tip[0]-wrist[0],0,tip[2]-wrist[2]).normalize(),nx=-axis.z,nz=axis.x;
  const at=(u:number,side:number,dy=0):V=>{const a=interp(wrist,tip,u);return[a[0]+nx*side,a[1]+dy,a[2]+nz*side];};
  limb(p,m,[wrist,at(.24,0,.008),at(.48,0),at(.62,0,-.006)],[width*.65,width,width*.91,width*.65],.61);
  for(let j=0;j<4;j++){const f=(j-1.5)*width*.41;limb(p,m,[at(.47,f),at(.77,f*1.09,-.006),at(1-Math.abs(j-1)*.066,f*1.18,-.012)],[width*.24,width*.19,.004]);}
  limb(p,m,[at(.24,width*.56),at(.48,width*1.06,-.013),at(.62,width*1.25,-.026)],[width*.32,width*.22,.005]);
}
function guard(world:T.Object3D,x:number,z:number,yaw:number,pose:number){
  const base=new Part(world);base.root.name=['拱手侍卫俑','按剑侍卫俑','执戟侍卫俑'][pose];base.root.position.set(x,.075,z);base.root.rotation.y=yaw;base.root.scale.setScalar([1.02,1.06,.99][pose]);
  const feet:V[][]=[
    [[-.13,.15,.074],[.13,.15,.007]],
    [[-.14,.15,-.075],[.274,.15,.234]],
    [[-.29,.15,.276],[.219,.15,-.279]],
  ];
  base.box(P.granite,0,.035,.012,pose===0?.63:.88,.07,pose===2?1.07:.79);
  for(let j=0;j<2;j++){
    const side=j?1:-1,[xx,,zz]=feet[pose][j],toe=side*(pose===0?.025:.076);
    const ankle:V=[xx,.235,zz],knee:V=[xx*.90,.55,zz+(pose===2&&j===0?.15:.053)],hip:V=[side*.13,.94,-.01];
    const shoe=surface(24,15,(u,v)=>{const a=u*tau,w=.095*(.84+.16*Math.sin(v*Math.PI))*(.29+.71*Math.sin(v*Math.PI)**.29);
      return [xx+toe*v+w*Math.cos(a),.080+(.035+.056*Math.max(0,Math.sin(a)))*Math.sin(v*Math.PI)**.53,zz-.112+.356*v];});
    base.put(shoe,leather);base.box(leather,xx+.27*toe,.092,zz+.040,.149,.038,.254);
    base.ball(leather,[xx,.195,zz-.013],[.086,.109,.092]);
    limb(base,clothes,[ankle,knee,hip],[.091,.106,.132]);
    for(let k=0;k<4;k++){const at=interp(ankle,knee,.12+k*.17);base.rod(ties,at,[at[0],at[1]+.023,at[2]+.004],.097,10);}
  }
  const pelvis=new Part(base.root);pelvis.root.rotation.y=[-.018,.18,-.15][pose];
  garment(pelvis,clothes,[[0,.267,.203,.02],[.20,.278,.206,0],[.69,.207,.181,0],[1,.204,.17,0]],.60,.56,.056);pelvis.finish();
  const pivot=new T.Group();base.root.add(pivot);pivot.position.set([.018,-.046,.043][pose],.92,pose===0?.03:0);
  pivot.rotation.set([.203,-.034,.062][pose],[.025,-.21,.225][pose],[.037,-.095,.084][pose]);
  const p=new Part(pivot);p.root.position.y=-.92;
  garment(p,clothes,[[0,.207,.174,0],[.42,.254,.196,0],[.80,.292,.191,-.005],[1,.15,.136,0]],.93,.60,.016);
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)p.box(enamels[j],side*(.235+j*.032),1.466-j*.045,.002,.19,.067,.31);
    p.rod(ties,[side*.19,1.48,.105],[side*.30,1.39,.126],.014,6);
  }
  p.cyl(skin,0,1.53,.012,.095,.20,16);
  head(p,1.55,false,.357,[.04,-.27,.32][pose]);
  const armor=(a:number,v:number):V=>{const r=.224+.069*Math.sin(v*2.03);
    return [r*Math.sin(a),.89+.53*v,(.192+.030*Math.sin(v*Math.PI))*Math.cos(a)];};
  for(let row=0;row<7;row++)for(let col=0;col<16;col++){
    const v=row/7,a=col*tau/16+(row%2)*.072;
    const plate=surface(3,2,(u,f)=>{const q=armor(a+(u-.5)*.374,v+.132*f);q[1]+=(f<.1?Math.abs(u-.5)*.014:0);return q;});
    p.put(plate,enamels[(row+col+pose)%3]);
    if(col%2===0){const lo=armor(a-.069,v+.06),hi=armor(a+.060,v+.11);
      lo[0]*=1.018;lo[2]*=1.018;hi[0]*=1.018;hi[2]*=1.018;p.rod(ties,lo,hi,.009,5);}
  }
  p.line(ties,[[-.20,1.45,.12],[-.07,1.35,.202],[.15,1.48,.13]],.026,8);
  const arms:V[][]=pose===0?[[[-.26,1.38,0],[-.32,1.12,.12],[-.023,1.23,.33]],[[.26,1.38,0],[.36,1.12,.13],[.054,1.24,.342]]]:
    pose===1?[[[-.26,1.39,0],[-.31,1.11,.06],[-.21,.99,.22]],[[.26,1.38,0],[.34,1.05,.04],[.25,.96,.18]]]:
    [[[-.26,1.38,0],[-.33,1.11,.07],[-.31,1.08,.22]],[[.26,1.38,0],[.35,1.20,.09],[.43,1.39,.15]]];
  for(const [a,b,c] of arms){
    p.ball(clothes,a,[.125,.129,.124]);p.rod(clothes,a,b,.098,10,.9);p.ball(clothes,b,[.092,.103,.10]);
    p.rod(clothes,b,c,.100,10,.80);const end=interp(b,c,1.19);hand(p,skin,c,end,.073);
    for(let k=0;k<2;k++){const cuff=interp(b,c,.78+k*.14),next=interp(b,c,.83+k*.14);p.rod(ties,cuff,next,.084,10);}
  }
  if(pose===1){p.rod(leather,[.25,.23,.12],[.25,1.09,.17],.038,8);p.box(P.copper,.25,1.054,.18,.16,.036,.074);}
  if(pose===2){
    p.rod(M.timber,[.44,.08,.17],[.44,2.20,.17],.023,7);
    p.rod(P.copper,[.44,2.14,.17],[.44,2.43,.17],.048,5,.08);
    p.rod(P.copper,[.44,2.16,.17],[.22,2.22,.17],.037,5,.12);
  }
  p.finish();base.finish();
}
export function figures(world:T.Object3D){
  guard(world,-2.77,-.48,.70,0);guard(world,2.78,-.47,-.81,1);guard(world,-1.48,-1.91,.46,2);
  const p=new Part(world);p.root.name='沐浴女妃俑';
  // 臀部落在石榻上，身体向后倚。外肩、肘、腕逐级降低，掌心松搭石枕。
  const wrap=earth(0xb58072),chairZ=-.54,hipsY=-.704;
  p.ball(wrap,[.01,hipsY,chairZ],[.308,.115,.244]);
  const upper=new Part(p.root);upper.root.position.set(.012,hipsY,chairZ-.06);upper.root.rotation.set(-.352,-.175,.104);
  garment(upper,slip,[[0,.218,.196,.02],[.20,.283,.190,.027],[.44,.227,.165,.006],[.70,.278,.19,0],[.855,.314,.153,-.002],[1,.104,.10,0]],.025,.769,.003);
  const top=(a:number)=>.53+.076*Math.sin(a+.09);
  upper.put(surface(50,14,(u,v)=>{const a=(u-.5)*tau,y=.030+(top(a)-.030)*v;
    const [w,d,o]=section([[0,.226,.204,.024],[.30,.294,.195,.022],[.63,.240,.175,.010],[1,.286,.20,0]],v);
    return [(w+.006*Math.sin(a*9+v))*Math.sin(a),y,o+d*Math.cos(a)];}),wrap);
  upper.ball(slip,[0,.761,.004],[.094,.114,.090]);
  upper.rod(slip,[0,.732,-.012],[.008,.850,.014],.082,18,.90);
  head(upper,.805,true,.394,.33);upper.finish();
  for(const [side,knee,ankle,foot] of [
    [-1,[-.254,-.505,.235],[-.175,-1.039,.398],[-.084,-1.149,.536]],
    [1,[.191,-.625,-.087],[.102,-1.076,.145],[.138,-1.191,.301]],
  ] as [number,V,V,V][]){
    const hip:V=[side*.148,hipsY+.038,chairZ+.044],thigh=interp(hip,knee,.52);
    limb(p,wrap,[hip,thigh,interp(hip,knee,.83)],[.139,.141,.119],.98);
    limb(p,slip,[interp(hip,knee,.73),knee,interp(knee,ankle,.28),interp(knee,ankle,.66),ankle,foot],[.116,.112,.099,.082,.052,.035]);
  }
  p.put(surface(26,19,(u,v)=>{const xx=(u-.5)*.54,w=Math.sin(u*Math.PI),z=chairZ+v*.61;
    return[xx,-.63+.10*w+.069*v+.017*Math.sin(u*22+v*3)-.034*(1-w),z];},true),wrap);
  const shoulders:V[]=[[-.294,-.137,-.835],[.251,-.073,-.789]];
  for(let i=0;i<2;i++){const s=i?1:-1,a=shoulders[i],ex=s*(i?.58:.49),wx=s*(i?.724:.79),hx=s*(i?.798:1.002);
    const elbow=backRest(ex),wrist=backRest(wx),fingers=backRest(hx);
    const b:V=[ex,elbow.y+.076,elbow.z+(i?.025:.088)],c:V=[wx,wrist.y+.039,wrist.z+(i?.140:.065)],d:V=[hx,fingers.y+(i?-.024:.025),fingers.z+(i?.183:.082)];
    p.ball(slip,a,[.096,.086,.093]);limb(p,slip,[a,interp(a,b,.45),b,interp(b,c,.36),c],[.094,.087,.077,.078,.045]);
    hand(p,slip,c,d,.048);
  }
  p.finish();
}
