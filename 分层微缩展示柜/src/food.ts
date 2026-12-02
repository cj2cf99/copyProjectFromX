import * as T from 'three';
import {Part,surface,tau,type V} from './craft';
import {material} from './display';
import photosUrl from './art/food-photographs.webp?inline';

const crust=material(0xd2a470,.93),filling=material(0x98674a,.84),bowl=material(0xe3d9c0,.38);
const dry=new T.MeshStandardMaterial({roughness:.88}),wet=new T.MeshStandardMaterial({roughness:.58});
const baked=new T.MeshStandardMaterial({color:0xe6c495,roughness:.95});
const dressedNoodles=new T.MeshStandardMaterial({color:0xc69d7c,roughness:.54});
export async function prepareFoodPhotos(){
  const source=new Image();source.src=photosUrl;await source.decode();
  const map=new T.Texture(source);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.needsUpdate=true;
  for(const m of [dry,wet,baked,dressedNoodles])m.map=map;
}
function mapped(geo:T.BufferGeometry,tile:number,planar=false){
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const u=planar?.5+.5*pos.getX(i):uv.getX(i),v=planar?.5-.5*pos.getZ(i):uv.getY(i);
    uv.setXY(i,(tile%4+.007+.986*u)/4,(1-Math.floor(tile/4)+.007+.986*v)/2);
  }
  return geo;
}
function dome(tile:number,loaf:boolean){
  return mapped(surface(48,12,(u,v)=>{
    const a=tau*u,r=v*(1+(loaf?.016:.008)*Math.sin(3*a)*v);
    const rise=loaf?Math.sqrt(Math.max(0,1-r*r)):.16+1.8*v*(1-v)+.11*Math.sin(a*4+v*7)*v;
    return [r*Math.cos(a),rise,r*Math.sin(a)];}),tile,true);
}
const flat=[dome(4,true),dome(5,true)],stew=dome(3,false);
const mouth=(a:number)=>T.MathUtils.smoothstep(Math.cos(a),-.40,.84);
const lip=(a:number)=>.103+mouth(a)*(.020+.006*Math.sin(9*a)+.004*Math.cos(17*a));
const outline=(a:number)=>1+.024*Math.sin(3*a)+.017*Math.cos(5*a+.4)+.009*Math.sin(13*a);
function bunCrown(tile:number){
  return mapped(surface(64,16,(u,v)=>{
    const a=(u-.5)*tau,r=v*outline(a);
    const height=.109+(lip(a)-.103)*v**3+.061*Math.sqrt(1-v*v);
    return [r*Math.sin(a),height,r*Math.cos(a)];
  },true),tile,true);
}
const bread=bunCrown(0),brandedBread=bunCrown(7);
// 白吉馍从前面剖开，后半圈保留连续的饼身。纹理沿切口展开。
const pocket=mapped(surface(56,8,(u,v)=>{
  const a=(u-.5)*tau,front=mouth(a),r=outline(a)*(.73+.24*Math.sin(v*1.68));
  return [r*Math.sin(a),v*(.107-front*(.048+.010*Math.sin(7*a))),r*Math.cos(a)];
}),6);
const meatSkin=surface(64,8,(u,v)=>{
  const a=(u-.5)*3.78,lift=Math.sin(Math.PI*u);
  const recess=.19*Math.exp(-(((a+.23)/.19)**2))+.12*Math.exp(-(((a-.94)/.16)**2))+.12*Math.exp(-(((a+1.19)/.14)**2));
  const r=.914+.030*Math.sin(11*a+v*1.7)*lift+.017*Math.cos(7*a)-recess*(.4+.6*Math.sin(Math.PI*v));
  const bottom=.050+.004*Math.sin(7*a),top=lip(a)-.001;
  return [r*Math.sin(a),bottom+v*(top-bottom)+.0017*Math.cos(11*a),r*Math.cos(a)];
});
const cut=mapped(meatSkin,1);
// 四处剖口露出少量实物形状的馅丝，其余部位仍贴着完整的饼皮。
const exposedPork=[0,2,3,4,5,6,7,9,11].map(j=>{
  const group=Math.floor(j/3),base=[-1.42,-.55,.40,1.39][group]+(j%3-1)*.10;
  const strand=surface(18,8,(u,v)=>{
    const bulge=Math.sin(Math.PI*u),a=base+(u-.5)*(.42+.09*(j%3)),phi=v*tau;
    const radial=.180+(.030+.007*(j%2))*bulge+.005*Math.cos(phi)*bulge;
    const y=.083+(j%3-1)*.010+.011*Math.sin(4.0*u+j)*bulge+.0047*Math.sin(phi)*bulge;
    return [radial*Math.sin(a),y,.91*radial*Math.cos(a)];
  });
  const uv=strand.attributes.uv;
  for(let k=0;k<uv.count;k++){
    const u=uv.getX(k),v=uv.getY(k),x=.22+.15*(j%4)+.045*Math.sin(2.4*u+j)+.022*Math.cos(v*tau);
    uv.setXY(k,(1+x)/4,(1+.17+.58*u+.021*Math.sin(tau*v))/2);
  }
  return strand;
});
const upperEdge=mapped(surface(56,4,(u,v)=>{
  const a=(u-.5)*tau,r=outline(a)*(.91+.09*v);
  return [r*Math.sin(a),lip(a)-.012+.018*v,r*Math.cos(a)];
}),6);
const bowlRim=new T.LatheGeometry([[.085,0],[.109,.009],[.115,.028],[.187,.067],[.244,.145],[.247,.157],
  [.239,.165],[.227,.146],[.157,.079],[.096,.054]].map(([r,h])=>new T.Vector2(r,h)),36);
const base=new T.LatheGeometry([[.01,0],[.78,.015],[.97,.14],[1,.30],[.94,.41],[.01,.43]].map(([r,h])=>new T.Vector2(r,h)),40);
// 每条宽面都有上下高差、两侧切面与弯回碗内的尾端。油花取自一条真实面带。
const noodleEdge=material(0xd6a771,.77),cucumber=material(0x769040,.86),peel=material(0x436727,.83);
const sesame=material(0xe5c487,.80),toast=material(0xbb915c,.83);
const oilPaths=[
  [[18,151],[66,143],[110,166],[172,190],[230,196],[275,186],[308,151],[324,117]],
  [[50,219],[64,181],[105,181],[155,209],[202,225],[259,217],[303,229],[340,251]],
  [[61,251],[63,284],[91,311],[132,328],[161,325],[185,307],[211,296]]
].map(points=>new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x/384,y/384,0))));
function makeNoodle(j:number){
  const tier=Math.floor(j/6),lane=(j%6-2.5)*.264,angle=[-.42,.98,-.65][tier]+.56*Math.sin(2.28*j);
  const cs=Math.cos(angle),sn=Math.sin(angle),span=Math.sqrt(.91**2-lane**2);
  function point(u:number,v:number):V{
    const run=(u*2-1)*span,bulge=Math.max(0,Math.sin(Math.PI*u)),across=lane+(.21*Math.sin(5.8*u+j*1.4)+.070*Math.sin(10.3*u+j*.9))*bulge;
    const width=(.114+.021*Math.sin(j*2.1))*(.55+.45*bulge**.55);
    const a=across+(v*2-1)*width,xx=run*cs-a*sn,zz=run*sn+a*cs;
    const lift=.011*tier*bulge+.012*bulge*Math.sin(5.8*u+j*1.13)+.004*Math.sin(Math.PI*v)*bulge;
    const crest=j===12?.37:j===14?.61:j===17?.48:0;
    const fold=crest?.031*Math.exp(-(((u-crest)/.13)**2))*(.64+.36*v):0;
    const h=.129+.062*(1-run*run-a*a)+lift+fold+.016*(v-.5)*Math.sin(7*u+j)*bulge-.022*(1-bulge)**4;
    return [.216*xx,h,.216*zz];
  }
  const mesh=surface(40,8,point,true),uv=mesh.attributes.uv;
  const sample=oilPaths[j%3],here=new T.Vector3(),along=new T.Vector3();
  for(let k=0;k<uv.count;k++){
    const u=uv.getX(k),v=uv.getY(k),at=.055+.89*u;
    sample.getPoint(at,here);sample.getTangent(at,along);
    const across=(v-.5)*(.040+.009*Math.sin(3*j));
    uv.setXY(k,(2+here.x-along.y*across)/4,(2-here.y-along.x*across)/2);
  }
  const sides=[0,1].map(side=>surface(40,3,(u,v)=>{
    const q=point(u,side);q[1]-=.007*(.3+.7*Math.sin(Math.PI*u))*v;
    return q;
  },side===1));
  return {mesh,sides,point};
}
const noodles3d=Array.from({length:18},(_,j)=>({j,...makeNoodle(j)}));
// 空隙里只露出拌过辣油的下层。面片的尾端沉进这一层。
const noodleBed=surface(56,14,(u,v)=>{
  const a=tau*u,r=.213*v,h=.129+.036*(1-v*v)+.0025*Math.cos(4*a+v*8)*v;
  return [r*Math.cos(a),h,r*Math.sin(a)];
});
const underUv=noodleBed.attributes.uv,underPos=noodleBed.attributes.position;
for(let k=0;k<underUv.count;k++)underUv.setXY(k,
  (2.52+1.74*underPos.getX(k))/4,(1.46-1.69*underPos.getZ(k))/2);
function liangpi(p:Part,x:number,y:number,z:number,turn:number){
  const contents=new Part(p.root);contents.root.position.set(x,y,z);contents.root.rotation.y=turn;
  contents.put(noodleBed,dressedNoodles);
  noodles3d.forEach(({j,mesh,sides,point})=>{
    contents.put(mesh,wet);
    for(const side of sides)contents.put(side,noodleEdge);
    if(j<12)return;
    for(let k=0;k<4;k++){
      const u=.19+((j*13+k*7)%51)/85,v=.25+((j+3*k)%7)*.08,q=point(u,v);
      q[1]+=.002;contents.put(seedShape,k===3?toast:sesame,q,[.0052,.0025,.0032],[.15,j+k,.17]);
    }
    if(j%2===0){
      const q=point(.58,.55),a=j*1.77;
      contents.put(surface(12,4,(u,v)=>{
        const r=(u-.5)*.083,s=(v-.5)*.010*(.2+.8*Math.sin(Math.PI*u));
        return [q[0]+r*Math.cos(a)-s*Math.sin(a),q[1]+.001+.007*Math.sin(Math.PI*u)+.002*v,q[2]+r*Math.sin(a)+s*Math.cos(a)];
      },true),j%4?peel:cucumber);
    }
  });
  contents.finish();
}
const seedShape=new T.SphereGeometry(1,8,5);
export function filledBun(p:Part,x:number,y:number,z:number,size=1,turn=0){
  const loaf=new Part(p.root);loaf.root.position.set(x,y,z);loaf.root.rotation.y=turn;loaf.root.scale.setScalar(size);
  const r=.212;
  if(turn>.1)loaf.root.scale.multiply(new T.Vector3(1.07,.87,.94));
  loaf.put(pocket,baked,[0,0,0],[r,1,r*.90]);
  loaf.ball(filling,[0,.083,0],[r*.814,.035,r*.738]);
  loaf.put(cut,dry,[0,0,.003],[r,1,r*.90]);
  for(const strand of exposedPork)loaf.put(strand,dry);
  loaf.put(upperEdge,baked,[0,0,0],[r,1,r*.9]);
  loaf.put(turn<.1?brandedBread:bread,baked,[0,0,0],[r,1,r*.90]);
  loaf.finish();
}
export function foodSamples(p:Part,id:number,x:number,z:number){
  for(let k=0;k<2;k++){
    const xx=x+(k===0?-.30:.30),zz=z+(k===0?.07:.18),ry=k*.87,table=1.226;
    if(id===0||id===4){
      const bun=id===0,r=bun?.212:.260;
      if(bun)filledBun(p,xx,table,zz,1,ry);
      else{
        p.put(base,crust,[xx,table,zz],[r,r*.60,r],[0,ry,0]);
        p.put(flat[k],dry,[xx,table+.063,zz],[r,.041,r],[0,ry,0]);
      }
    }else{
      const noodles=id===1;
      p.put(bowlRim,bowl,[xx,table,zz]);
      if(noodles){liangpi(p,xx,table,zz,ry);continue;}
      p.put(stew,wet,[xx,table+.117,zz],[.222,.057,.222],[0,ry,0]);
      // 馍粒沿碗面原照取样，使汤面和局部凸起的色泽衔接。
      const patch=(at:(u:number,v:number)=>V,cols:number,rows:number)=>{
        const g=mapped(surface(cols,rows,at,true),3,true);
        p.put(g,wet,[xx,table+.117,zz],[.222,.057,.222],[0,ry,0]);
      };
      for(let j=0;j<7;j++){
        const a=j*2.4,r=.29+.39*(j%3)/2;
        patch((u,v)=>[r*Math.cos(a)+(u-.5)*.14,.45+.21*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),r*Math.sin(a)+(v-.5)*.16],3,3);
      }
    }
  }
}
