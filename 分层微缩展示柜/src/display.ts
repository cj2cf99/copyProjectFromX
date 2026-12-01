import * as T from 'three';
import { Part,card,texture,rng,chamfer,hoop,tau,type V } from './craft';
import { M } from './materials';
import { lightAt } from './optics';

export function material(color:number, roughness=.72,metalness=0) {
  return new T.MeshStandardMaterial({color,roughness,metalness});
}
export function luminous(color:number,power=.55) {
  return new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:power,roughness:.50});
}
export const P={
  copper:material(0xbc7955,.39,.59), night:material(0x182e36),
  ivory:material(0xf2dcc0), teal:material(0x307266), red:material(0xa83a38),
  jade:luminous(0x60bda5,.44), honey:luminous(0xffc379,.62),
  chalk:material(0xc7c7bb), glass:material(0x385f68,.23,.52),
  tile:material(0x63777b), steel:material(0x929f9e,.36,.51), charcoal:material(0x303c40),
  terracotta:material(0xa78066), granite:material(0x898d88), moss:material(0x62765d),
  fabric:material(0x8b3437), ink:material(0x302d32), cream:luminous(0xffe3aa,.45),
};
const labelCache=new Map<string,T.MeshStandardMaterial>();
function printedLabel(map:T.Texture){
  return new T.MeshStandardMaterial({map,roughness:.61,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.30});
}
export function sign(text:string,bg='#294846',fg='#fbd49a',ratio=4) {
  const key=[text,bg,fg,ratio].join('/');
  if(labelCache.has(key))return labelCache.get(key)!;
  const h=144,w=Math.max(100,Math.round(h*ratio));
  const map=texture(w,h,c=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=2.1;
    c.strokeRect(6,6,w-12,h-12);c.globalAlpha=.48;c.strokeRect(10,10,w-20,h-20);c.globalAlpha=1;
    for(const x of [17,w-17])for(const y of [17,h-17]){c.beginPath();c.arc(x,y,2.6,0,tau);c.fillStyle=fg;c.fill();}
    c.fillStyle=fg;c.textBaseline='middle';c.textAlign='center';
    c.font='600 '+Math.min(h*.62,(w-45)/Math.max(1,[...text].length))+'px "KaiTi","STKaiti","SimSun",serif';
    c.fillText(text,w*.5,h*.53,w-35);
  });
  const mat=printedLabel(map);
  labelCache.set(key,mat);return mat;
}
// 牌匾用原像素排到同一张印版。字幅四边留底色，远处的缩小纹理也不会串行。
const printedCards=new WeakMap<T.Material,{face:T.PlaneGeometry,ink:T.MeshStandardMaterial}>();
let sheet:{canvas:HTMLCanvasElement,context:CanvasRenderingContext2D,ink:T.MeshStandardMaterial,x:number,y:number}|undefined;
function printedCard(label:T.MeshStandardMaterial,background:string){
  const old=printedCards.get(label);if(old)return old;
  const image=label.map!.image as HTMLCanvasElement,pad=8,w=image.width,h=image.height;
  const size=Math.max(2048,T.MathUtils.ceilPowerOfTwo(w+2*pad));
  if(sheet&&sheet.x+w+2*pad>sheet.canvas.width){sheet.x=0;sheet.y+=h+2*pad;}
  if(!sheet||w+2*pad>sheet.canvas.width||sheet.y+h+2*pad>sheet.canvas.height){
    const canvas=document.createElement('canvas');canvas.width=size;canvas.height=2048;
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    sheet={canvas,context:canvas.getContext('2d')!,ink:printedLabel(map),x:0,y:0};
  }
  const {canvas,context,ink,x,y}=sheet;
  context.fillStyle=background;context.fillRect(x,y,w+2*pad,h+2*pad);context.drawImage(image,x+pad,y+pad);
  ink.map!.needsUpdate=true;sheet.x+=w+2*pad;
  const face=card.clone(),uv=face.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+pad+uv.getX(i)*w)/canvas.width,1-(y+pad+(1-uv.getY(i))*h)/canvas.height);
  const result={face,ink};printedCards.set(label,result);return result;
}
export function plaque(p:Part,text:string,x:number,y:number,z:number,w:number,h:number,bg?:string,fg?:string,ry=0) {
  p.box(M.brass,x,y,z,w+.07,h+.055,.065,ry);
  const {face,ink}=printedCard(sign(text,bg,fg,w/h),bg??'#294846');
  p.put(face,ink,[x+.038*Math.sin(ry),y,z+.038*Math.cos(ry)],[w,h,1],[0,ry,0]);
}
import { halfW,halfD,bath,shaftHole } from './plan';
export { halfW,halfD };
const deckDepth=new T.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
export function tierDeck(p:Part,y:number,level:number) {
  const base=level===2;
  for(const [dy,w,d,h,m] of (base?[
    [-.85,29.9,19.4,.29,M.darkWood],[-.66,30.05,19.52,.095,M.brass],[-.42,29.93,19.46,.43,M.rosewood],
    [-.211,29.89,19.40,.044,M.gold],[-.12,29.57,19.14,.17,M.darkWood],
  ]:[
    [-.50,29.60,19.15,.14,M.darkWood],[-.405,29.70,19.20,.045,M.gold],[-.23,29.60,19.14,.30,M.rosewood],[-.064,29.54,19.08,.04,M.brass],
  ]) as [number,number,number,number,T.Material][]){
    const board=chamfer(w+2*halfW-29.4,d+2*halfD-18.9,h,.34,base?[]:level===1?[shaftHole,bath]:[shaftHole]);
    p.put(board,m,[0,y+dy,0]);
    if(dy===(base?-.12:-.064)){
      // 先写真实面板的深度，保留电梯与浴池开孔，遮住的下层展件可略过逐像素着色。
      const depth=new T.Mesh(board,deckDepth);depth.position.y=y+dy;depth.renderOrder=-100;
      depth.userData.keepSeparate=true;depth.userData.depthOnly=true;p.root.add(depth);
    }
  }
  for(const s of [-1,1])for(let i=0;i<18;i++){
    const x=s*(3.1+i*1.22);
    p.box(M.brass,x,y-(base?.43:.25),halfD+.13,.63,.023,.025);
    if(i%2===0)p.put(card,M.brass,[x,y-(base?.43:.25),halfD+.142],[.09,.09,1],[0,0,Math.PI/4]);
  }
}
const blockMaps=new Map<string,T.MeshStandardMaterial>();
export function floorTiles(a:string,b:string,grout:string,size=4) {
  const key=a+b+grout+size;if(blockMaps.has(key))return blockMaps.get(key)!;
  const map=texture(384,384,c=>{
    const random=rng(166);c.fillStyle=grout;c.fillRect(0,0,384,384);const cell=384/size;
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      c.fillStyle=(j+i)%4===0?b:a;c.fillRect(i*cell+1,j*cell+1,cell-2,cell-2);
      c.fillStyle='rgba(235,224,196,.14)';c.fillRect(i*cell+2,j*cell+2,cell-4,1.5);
    }
    for(let i=0;i<5500;i++){c.fillStyle=random()<.5?'rgba(18,27,29,.075)':'rgba(255,240,205,.07)';c.fillRect(random()*384,random()*384,random()*2.8+1,1.25);}
  });map.wrapS=map.wrapT=T.RepeatWrapping;
  const m=new T.MeshStandardMaterial({map,roughness:.79});blockMaps.set(key,m);return m;
}
export function postLamp(p:Part,x:number,y:number,z:number,h=1.7) {
  lightAt(p.root,[x,y+h*.94,z],1.22,.985,.82);
  p.box(M.stone,x,y+.09,z,.34,.18,.34);p.cyl(M.darkWood,x,y+h*.44,z,.060,h*.83,8);
  p.box(M.brass,x,y+h*.83,z,.32,.065,.32);p.box(M.silk,x,y+h*.94,z,.26,h*.21,.26);
  for(const a of [-1,1])for(const b of [-1,1])p.box(M.darkWood,x+a*.13,y+h*.94,z+b*.13,.021,h*.23,.021);
  p.put(new T.ConeGeometry(.28,.17,4).rotateY(Math.PI/4),M.roof,[x,y+h*1.09,z]);
}
export function roundel(p:Part,x:number,y:number,z:number,r:number,ink:T.Material=M.gold) {
  p.put(hoop(r,.022,36),ink,[x,y,z]);p.put(hoop(r*.84,.012,32),ink,[x,y,z]);
  for(let k=0;k<8;k++){const a=k*tau/8;p.rod(ink,[x+Math.cos(a)*r*.51,y+Math.sin(a)*r*.51,z],[x+Math.cos(a+.19)*r*.78,y+Math.sin(a+.19)*r*.78,z],.018);}
}
export function rail(p:Part,a:V,b:V,num:number,h=.54) {
  for(const dy of [.13,h])p.rod(M.timber,[a[0],a[1]+dy,a[2]],[b[0],b[1]+dy,b[2]],.04,7);
  for(let j=0;j<=num;j++){const f=j/num,x=a[0]+(b[0]-a[0])*f,z=a[2]+(b[2]-a[2])*f;
    p.box(M.lacquer,x,a[1]+h*.48,z,.078,h+.08,.078);p.ball(M.gold,[x,a[1]+h+.05,z],[.055,.052,.055]);}
}
