import * as T from 'three';
import { Part,surface,interp,rng,texture,tau,type V } from './craft';
import { backRest } from './plan';
import { M } from './materials';
import { P } from './display';
import soldierUrl from './art/qin-head-photo.webp?inline';
import middleUrl from './art/qin-guard-photo.webp?inline';
import officerUrl from './art/qin-general-photo.webp?inline';
import armorUrl from './art/qin-armor-photo.webp?inline';
import upperUrl from './art/qin-upper-photo.webp?inline';
import breastUrl from './art/qin-breastplate-photo.webp?inline';
import tangUrl from './art/tang-clay.webp?inline';

const gray=0xa08c73,ivory=0xd6b18b;
const grain=texture(192,192,c=>{
  const r=rng(1011);c.fillStyle='#d0c7ba';c.fillRect(0,0,192,192);
  for(let j=0;j<8300;j++){c.fillStyle=r()<.52?'rgba(68,57,48,.075)':'rgba(247,237,208,.11)';c.fillRect(r()*192,r()*192,r()*2.2+.31,r()*1.7+.32);}
});grain.wrapS=grain.wrapT=T.RepeatWrapping;
const earth=(color:number)=>new T.MeshStandardMaterial({color,map:grain,bumpMap:grain,bumpScale:.0016,roughness:.91});
const skin=earth(0xbdab94),slip=earth(0xf7d5ad),hair=earth(0x51463c),clothes=earth(0x969487),leather=earth(0x817867),ties=earth(0xc3ae8d);
const grooves=earth(0x74695a);
const firedEdge=earth(0xc4b49b);
const faceMats:T.MeshStandardMaterial[]=[];
const armorPhoto=new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide}),upperPhoto=armorPhoto.clone(),breastPhoto=armorPhoto.clone();
const shoulderEdge=upperPhoto.clone();shoulderEdge.color.setHex(0xd0bd9f);
export async function prepareClay(){
  const imgs=await Promise.all([soldierUrl,tangUrl,middleUrl,officerUrl,armorUrl,upperUrl,breastUrl].map(async url=>{const image=new Image();image.src=url;await image.decode();return image;}));
  imgs.forEach((image,i)=>{
    let source:HTMLImageElement|HTMLCanvasElement=image;
    if(i>=4){
      const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
      const ink=c.getContext('2d')!;ink.drawImage(image,0,0);
      ink.fillStyle='rgba(157,139,116,.28)';ink.fillRect(0,0,c.width,c.height);source=c;
    }
    const map=new T.Texture(source);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
    if(i===6){breastPhoto.map=map;return;}
    if(i===5){upperPhoto.name='秦俑领口与披膊';upperPhoto.map=map;shoulderEdge.map=map;return;}
    if(i===4){armorPhoto.name='跪射俑身甲实拍';armorPhoto.map=map;armorPhoto.bumpMap=map;armorPhoto.bumpScale=.0014;return;}
    const base=new T.Color(i===1?ivory:gray),m=new T.MeshStandardMaterial({map,roughness:.96});
    m.onBeforeCompile=shader=>{
      shader.uniforms.clayBase={value:base};
      shader.vertexShader='attribute float faceWeight;varying float faceMix;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfaceMix=faceWeight;');
      shader.fragmentShader='uniform vec3 clayBase;varying float faceMix;\n'+shader.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=mix(clayBase,texture2D(map,vMapUv).rgb,faceMix);');
    };
    m.name=['弓手俑实拍','女妃陶质画稿','护卫俑实拍','将军俑实拍'][i];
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
function head(p:Part,y:number,lady:boolean,h:number,turn:number,pose=0){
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
    uv.setXY(j,lady?.495+xx*.286:.5+xx*.49,lady?.046+v*.799:.012+.976*v);
    weights.push(T.MathUtils.smoothstep(Math.cos(angle),lady?.12:.24,lady?.57:.67));
  }
  g.setAttribute('faceWeight',new T.Float32BufferAttribute(weights,1));part.root.add(new T.Mesh(g,faceMats[lady?1:[0,2,3][pose]]));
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
  const hairCount=lady?32:16;
  for(let k=0;k<hairCount;k++){
    const a=k*tau/hairCount,points:V[]=[];
    for(let j=0;j<=6;j++){const f=j/6,an=a+.30*f,base=.365+.43*(1+Math.cos(a))/2+.065*Math.sin(2*a);
      const t=base+(.996-base)*f,[rx,rz,off]=section(skull,t);
      points.push([1.036*w*rx*Math.sin(an),t*h+.019,d*(off+1.04*rz*Math.cos(an))]);}
    part.line(lady?hair:grooves,points,lady?.0038:.0021,5);
  }
  if(lady){
    part.ball(hair,[0,h*1.06,-d*.18],[w*.75,h*.22,d*.82]);part.ball(hair,[-w*.22,h*1.19,-d*.18],[w*.53,h*.17,d*.64]);
    part.rod(M.brass,[-w*1.05,h*1.16,-d*.28],[w*.84,h*.98,-d*.31],.011,7);
    for(const i of [-1,0,1])part.ball(M.gold,[-w*.99+.016*i,h*1.16+.015*(i%2),-d*.28],[.018,.019,.014]);
  }else if(pose===1||pose===2){
    const peak=pose===2?.166:.100;
    const cap=surface(32,8,(u,v)=>{const a=u*tau,rr=1+.12*v;
      return [w*.93*rr*Math.sin(a),h*.79+peak*v+.026*Math.cos(a*2),d*.82*rr*Math.cos(a)];});
    part.put(cap,leather);part.ball(leather,[0,h*.79+peak,-.005],[w*1.02,.032,d*.91]);
    for(const s of [-1,1])part.line(ties,[[s*w*.85,h*.90,0],[s*w*.96,h*.62,.037],[s*w*.78,h*.34,.054]],.005,6);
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
    // 披膊从颈侧向上臂弯曲，边缘翻下形成厚度，肩峰下留实心衬层。
    const shell=(u:number,v:number):V=>{
      const a=(v-.5)*Math.PI*1.05,lip=.007*Math.cos(u*Math.PI*6);
      const drop=pose===1?.15:pose===2&&side>0?.06:.105;
      return [side*(.148+(.193+.012*pose)*u),1.493-drop*u*u-.079*(1-Math.cos(a))-.027*u**4+lip,.158*Math.sin(a)];
    };
    const plate=surface(16,18,shell,side>0),uv=plate.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,.51+.477*uv.getY(k),.98-.96*uv.getX(k));
    p.put(plate,upperPhoto);
    // 从披膊外缘回接到上臂，衬层留在甲片内面。
    p.put(surface(22,8,(u,v)=>{
      const outer=shell(1,u);
      return [T.MathUtils.lerp(outer[0]-side*.014,side*.265,v),
        T.MathUtils.lerp(outer[1]-.066,1.302,v),outer[2]*(.96-.25*v)];
    },side>0),firedEdge);
    for(const edge of [0,1]){
      const rim=surface(24,8,(u,v)=>{
        const q=shell(u,edge);q[1]-=(.035+.031*u)*v;
        q[2]+=(edge?1:-1)*(.007*Math.sin(Math.PI*v)-.007*v);q[0]-=side*.014*u*v;
        return q;
      },side*(edge?1:-1)>0);
      const uv=rim.attributes.uv;
      for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,.51+.477*edge+(edge?-1:1)*.089*v,.98-.96*u);}
      p.put(rim,shoulderEdge);
    }
    const end=surface(28,10,(u,v)=>{
      const q=shell(1,u);q[1]-=.066*v;q[0]+=side*(.010*Math.sin(Math.PI*v)-.014*v);q[2]*=1-.044*v;return q;
    },side<0),endUv=end.attributes.uv;
    for(let i=0;i<endUv.count;i++){const u=endUv.getX(i),v=endUv.getY(i);endUv.setXY(i,.51+.477*u,.020+.120*v);}
    p.put(end,shoulderEdge);
  }
  p.put(new T.LatheGeometry([[.105,0],[.089,.023],[.074,.13],[.068,.17]].map(([r,h])=>new T.Vector2(r,h)),24),skin,[0,1.45,.018],[1,1,.85]);
  head(p,1.55,false,.357,[.04,-.27,.32][pose],pose);
  // 前片把同一件俑从衣领到腰排的实拍连续投到胸廓，圆周侧后接跪射俑甲片实拍。
  const rows:Ring[]=[[0,.243,.204,0],[.39,.273,.221,0],[.69,.291,.219,0],[.77,.283,.211,0],[.91,.194,.162,0],[1,.103,.104,.014]];
  function armor(a:number,v:number):V{
    const [w,d,offset]=section(rows,v);
    const ridge=.0038*Math.cos(Math.PI*2*(v*5.7+.075*Math.cos(a*3)))*Math.min(1,8*v);
    return [(w+ridge)*Math.sin(a),.885+.664*v,(d+ridge)*Math.cos(a)+offset];
  }
  const arc=Math.PI*.47;
  const front=surface(46,36,(u,v)=>armor((u-.5)*arc*2,v)),uv=front.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,.5+.49*Math.sin((uv.getX(i)-.5)*2*arc)/Math.sin(arc));
  p.put(front,pose===2?armorPhoto:breastPhoto);
  if(pose===1){
    const sash=surface(24,2,(u,v)=>{const a=-.96+1.80*u,pt=armor(a,.83-.43*u+.065*v);pt[2]+=.009;return pt;},true);
    p.put(sash,leather);
  }
  p.put(surface(44,32,(u,v)=>armor(arc+u*(tau-2*arc),v)),armorPhoto);
  const collar=new T.LatheGeometry([[.120,0],[.134,.023],[.113,.067],[.075,.072],[.075,.044]].map(([r,h])=>new T.Vector2(r,h)),32);
  const collarUV=collar.attributes.uv,collarPos=collar.attributes.position;
  for(let j=0;j<collarUV.count;j++)collarUV.setXY(j,.25+collarPos.getX(j)*1.68,.025+.95*collarPos.getY(j)/.072);
  p.put(collar,upperPhoto,[0,1.49,.014],[1,1,.84],[.12,0,-.056]);
  const arms:V[][]=pose===0?[[[-.26,1.38,0],[-.32,1.12,.12],[-.023,1.23,.33]],[[.26,1.38,0],[.36,1.12,.13],[.054,1.24,.342]]]:
    pose===1?[[[-.26,1.39,0],[-.31,1.11,.06],[-.21,.99,.22]],[[.26,1.38,0],[.34,1.05,.04],[.25,.96,.18]]]:
    [[[-.26,1.38,0],[-.33,1.11,.07],[-.31,1.08,.22]],[[.26,1.38,0],[.35,1.20,.09],[.43,1.39,.15]]];
  for(const [a,b,c] of arms){
    const upperArm=interp(a,b,.32);
    p.ball(clothes,upperArm,[.066,.062,.069]);p.rod(clothes,upperArm,b,.069,12,1.32);p.ball(clothes,b,[.092,.103,.10]);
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
