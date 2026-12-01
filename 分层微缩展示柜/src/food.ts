import * as T from 'three';
import {Part,surface,tau,type V} from './craft';
import {material} from './display';
import photosUrl from './art/food-photographs.webp?inline';

const crust=material(0xd2a470,.93),filling=material(0x98674a,.84),bowl=material(0xe3d9c0,.38);
const dry=new T.MeshStandardMaterial({roughness:.88}),wet=new T.MeshStandardMaterial({roughness:.48});
export async function prepareFoodPhotos(){
  const source=new Image();source.src=photosUrl;await source.decode();
  const map=new T.Texture(source);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.needsUpdate=true;
  for(const m of [dry,wet]){m.map=map;m.emissiveMap=map;m.emissive.setHex(0x554b41);m.emissiveIntensity=.45;}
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
const bread=dome(0,true),brandedBread=dome(7,true),flat=[dome(4,true),dome(5,true)],meal=[dome(2,false),dome(3,false)];
// 白吉馍从前面剖开，后半圈保留连续的饼身。纹理沿切口展开。
const pocket=mapped(surface(56,8,(u,v)=>{
  const a=(u-.5)*tau,front=T.MathUtils.smoothstep(Math.cos(a),-.32,.80);
  const r=v<.16?.77+v*1.02:.938+.045*Math.sin((v-.16)/.84*Math.PI);
  return [r*Math.sin(a),v*(.123-.066*front),r*Math.cos(a)];
}),6);
const meatSkin=surface(64,8,(u,v)=>{
  const a=(u-.5)*3.78,lift=Math.sin(Math.PI*u),r=.948+.055*Math.sin(19*a+v)*lift+.023*Math.cos(13*a);
  return [r*Math.sin(a),.057+v*(.066*lift+.004)+.005*Math.cos(16*a),r*Math.cos(a)];
});
const screenX=meatSkin.attributes.position,cutUv=meatSkin.attributes.uv;
for(let i=0;i<cutUv.count;i++)cutUv.setX(i,T.MathUtils.clamp(.5+.52*screenX.getX(i),0,1));
const cut=mapped(meatSkin,1);
const upperEdge=mapped(surface(56,4,(u,v)=>{
  const a=(u-.5)*tau,mouth=T.MathUtils.smoothstep(Math.cos(a),-.33,.83);
  const r=(.915+.071*v)*(1+.014*Math.cos(5*a));
  return [r*Math.sin(a),.105+.012*mouth+.022*v,r*Math.cos(a)];
}),6);
const bowlRim=new T.LatheGeometry([[.085,0],[.109,.009],[.115,.028],[.187,.067],[.244,.145],[.247,.157],
  [.239,.165],[.227,.146],[.157,.079],[.096,.054]].map(([r,h])=>new T.Vector2(r,h)),36);
const base=new T.LatheGeometry([[.01,0],[.78,.015],[.97,.14],[1,.30],[.94,.41],[.01,.43]].map(([r,h])=>new T.Vector2(r,h)),40);
export function filledBun(p:Part,x:number,y:number,z:number,size=1,turn=0){
  const loaf=new Part(p.root);loaf.root.position.set(x,y,z);loaf.root.rotation.y=turn;loaf.root.scale.setScalar(size);
  const r=.212;
  loaf.put(pocket,dry,[0,0,0],[r,1,r*.90]);
  loaf.ball(filling,[0,.083,0],[r*.945,.035,r*.86]);
  loaf.put(cut,dry,[0,0,.003],[r,1,r*.90]);
  loaf.put(upperEdge,dry,[0,0,-.004],[r,1,r*.9]);
  loaf.put(turn<.1?brandedBread:bread,dry,[0,.132,-.005],[r,.051,r*.90],[-.026,0,0]);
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
      const noodles=id===1,tile=noodles?2:3;
      p.put(bowlRim,bowl,[xx,table,zz]);
      p.put(meal[noodles?0:1],wet,[xx,table+.117,zz],[.222,.057,.222],[0,ry,0]);
      // 面带、馍粒沿同一张碗面照片取样，抬起的边缘保有侧面厚度，也不会重复整碗图案。
      const patch=(at:(u:number,v:number)=>V,cols:number,rows:number)=>{
        const g=mapped(surface(cols,rows,at,true),tile,true);
        p.put(g,wet,[xx,table+.117,zz],[.222,.057,.222],[0,ry,0]);
      };
      if(noodles)for(let j=0;j<4;j++){
        patch((u,v)=>{const f=(u-.5)*1.28,side=-.51+j*.24+.16*Math.sin(tau*u+j)+(v-.5)*.12;
          return [f,.53+.27*Math.sin(Math.PI*u)+.075*Math.sin(v*Math.PI),side];},16,3);
      }else for(let j=0;j<7;j++){
        const a=j*2.4,r=.29+.39*(j%3)/2;
        patch((u,v)=>[r*Math.cos(a)+(u-.5)*.14,.45+.21*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),r*Math.sin(a)+(v-.5)*.16],3,3);
      }
    }
  }
}
