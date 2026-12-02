import * as T from 'three';
import { Part,hoop,tau,surface,texture } from './craft';
import { M } from './materials';
import { P,material } from './display';
import playersUrl from './art/shadow-players.webp?inline';
import bottleUrl from './art/bingfeng-label.webp?inline';
import castUrl from './art/workshop-cast.webp?inline';

export const shadowInk:T.MeshBasicMaterial[]=[],workshopPaper:T.SpriteMaterial[]=[],sleeveSilk:T.MeshStandardMaterial[]=[];
let print:T.MeshStandardMaterial;
function crop(im:HTMLImageElement,x:number,y:number,w:number,h:number){
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d')!.drawImage(im,x,y,w,h,0,0,w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
export async function prepareExhibitArt(){
  const [players,bottle,cast]=await Promise.all([playersUrl,bottleUrl,castUrl].map(async url=>{const im=new Image();im.src=url;await im.decode();return im;}));
  for(let j=0;j<4;j++){
    const m=new T.MeshBasicMaterial({map:crop(players,500*j,0,500,900),transparent:true,depthWrite:false,alphaTest:.045,side:T.DoubleSide,toneMapped:false});
    m.name=['陕西皮影官人','官人水袖','陕西皮影旦角','旦角水袖'][j];shadowInk.push(m);
  }
  const inkMap=crop(bottle,0,0,bottle.width,bottle.height);inkMap.wrapS=T.RepeatWrapping;
  print=new T.MeshPhysicalMaterial({map:inkMap,alphaTest:.19,roughness:.37,clearcoat:.33,clearcoatRoughness:.22,envMapIntensity:.42,color:0xe6dece});
  print.name='华阴实拍冰峰瓶标';
  for(let i=0;i<3;i++){
    workshopPaper.push(new T.SpriteMaterial({map:crop(cast,248*i,0,248,i?464:385),transparent:true,alphaTest:.16,depthWrite:true,toneMapped:false}));
    let sleeve=crop(cast,248*i+64,468,120,56);
    if(i===0){
      // 袖筒上的花枝按手臂尺度重复，接缝处沿经向延续。
      sleeve=texture(192,256,c=>{
        c.fillStyle='#a64d3c';c.fillRect(0,0,192,256);
        for(let k=0;k<256;k+=3){c.fillStyle=k%2?'#db967b40':'#693f3736';c.fillRect(0,k,192,1);}
        for(let row=-1;row<4;row++)for(let col=-1;col<3;col++){
          const x=col*96+(row%2)*48,y=row*88;c.save();c.translate(x,y);
          c.strokeStyle='#dfad78';c.lineWidth=2.5;c.beginPath();c.moveTo(-24,29);c.bezierCurveTo(-9,9,15,7,19,-22);c.stroke();
          for(let k=0;k<5;k++){const a=k*tau/5;c.fillStyle='#e9c68e';c.beginPath();c.ellipse(9+7*Math.cos(a),-5+7*Math.sin(a),6,3.6,a,0,tau);c.fill();}
          c.fillStyle='#75907a';c.beginPath();c.ellipse(-5,13,7.0,3.3,-.60,0,tau);c.fill();c.restore();
        }
      });
      sleeve.wrapS=T.RepeatWrapping;sleeve.repeat.x=2;sleeve.anisotropy=4;
    }
    sleeveSilk.push(new T.MeshStandardMaterial({map:sleeve,roughness:.90,side:T.DoubleSide,emissive:0x25190e,emissiveIntensity:.23}));
  }
}
const glass=new T.MeshPhysicalMaterial({color:0x9ab5a6,roughness:.13,metalness:.16,transparent:true,opacity:.26,depthWrite:false,clearcoat:.88});
const orange=new T.MeshPhysicalMaterial({color:0xc67c10,roughness:.19,clearcoat:.75});
const lid=material(0xd4b273,.35,.52);
const glassEdge=new T.MeshBasicMaterial({color:0xc8e6d6,transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide});
const profile=[[.050,.00],[.086,.014],[.097,.039],[.099,.071],[.094,.094],[.092,.36],[.102,.398],[.095,.457],[.091,.478],[.080,.525],[.066,.574],[.048,.625],[.038,.692],[.040,.708],[.045,.715],[.044,.734],[.037,.740]];
function turned(rows:number[][]){
  const geo=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),48);
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setY(i,pos.getY(i)/.740);
  return geo;
}
const body=turned(profile),neck=turned(profile.filter(v=>v[1]>=.478));
const meniscus=turned([[.001,.469],[.086,.472],[.090,.478],[.087,.480],[.079,.474],[.001,.472]]);
function glint(angle:number,width:number){
  return surface(20,2,(u,v)=>{
    const y=.480+.228*u,upper=profile.findIndex(row=>row[1]>y),[r0,h0]=profile[upper-1],[r1,h1]=profile[upper];
    const r=T.MathUtils.lerp(r0,r1,(y-h0)/(h1-h0))+.0008;
    const a=angle+.065*Math.sin(u*Math.PI)+(v-.5)*width*Math.pow(Math.max(0,Math.sin(Math.PI*u)),.58);
    return [Math.sin(a)*r,y,Math.cos(a)*r];
  });
}
const strokes=[glint(-.78,.115),glint(.86,.067)];
export function sodaCounter(p:Part,x:number,z:number){
  const y=1.228;
  for(const side of [-1,1])p.box(M.wheelWood,x+side*.733,y+.12,z-.17,.070,.21,.49);
  for(const zz of [-.39,.035]){p.box(M.timber,x,y+.059,z+zz,1.49,.062,.037);p.box(M.wheelWood,x,y+.178,z+zz,1.49,.066,.038);}
  for(let row=0;row<2;row++)for(let i=0;i<(row?3:4);i++){
    const xx=x+(i-(row?1:1.5))*(row?.405:.337),zz=z+(row?.37:-.16),ry=[-.18,.13,.29,-.31][i]+(row?.02:.16);
    sodaBottle(p,xx,y,zz,ry);
  }
}
export function sodaBottle(p:Part,xx:number,y:number,zz:number,ry=0){
  for(const [g,m] of [[meniscus,orange],[neck,glass],[body,print]] as const)p.put(g,m,[xx,y,zz],[1,1,1],[0,ry,0]);
  for(const g of strokes)p.put(g,glassEdge,[xx,y,zz],[1,1,1],[0,ry,0]);
  for(const h of [.704,.727])p.put(hoop(.041,.0038,28),glassEdge,[xx,y+h,zz],[1,1,1],[Math.PI/2,0,0]);
  p.put(hoop(.083,.006,32),glass,[xx,y+.036,zz],[1,1,1],[Math.PI/2,0,0]);
  p.cyl(lid,xx,y+.746,zz,.048,.018,24);p.cyl(P.ivory,xx,y+.758,zz,.043,.008,24);
  for(let j=0;j<14;j++){const a=j*tau/14;p.cyl(lid,xx+.044*Math.cos(a),y+.738,zz+.044*Math.sin(a),.006,.017,5);}
}
