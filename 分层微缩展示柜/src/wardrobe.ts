import * as T from 'three';
import { Part,card,texture } from './craft';
import { M } from './materials';
import { P,plaque } from './display';
import { costume } from './art';
import { person } from './people';
import { lantern } from './architecture';

function cloth(tang:boolean,woman:boolean){
  const map=texture(300,450,c=>{
    const ink='#513b38',gold='#dec08a',color=tang?(woman?'#b85144':'#2d6965'):(woman?'#883f43':'#354955');
    const shape=(d:string,fill:string,stroke=ink,w=3)=>{const q=new Path2D(d);c.fillStyle=fill;c.fill(q);c.strokeStyle=stroke;c.lineWidth=w;c.stroke(q);};
    const line=(d:string,col:string,w:number)=>{c.beginPath();c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(d));};
    const outline=tang&&woman?'M113 37 L87 53 L25 108 L49 156 L95 121 L100 150 Q89 255 41 405 Q152 438 259 405 Q213 257 198 148 L203 118 L249 154 L277 106 L210 50 L185 36 Q147 77 113 37Z':
      'M119 34 L82 52 L17 115 L45 180 L94 151 L96 196 L65 408 Q150 429 238 404 L202 185 L206 149 L257 178 L286 111 L217 50 L178 34 Q151 71 119 34Z';
    shape(outline,color);c.save();c.clip(new Path2D(outline));
    const gradient=c.createLinearGradient(21,0,280,0);gradient.addColorStop(0,'#211d343b');gradient.addColorStop(.43,'#ffe6b126');gradient.addColorStop(.61,'#160d2524');gradient.addColorStop(1,'#edd7a534');c.fillStyle=gradient;c.fillRect(0,0,300,450);
    const designs=woman?19:9;
    for(let j=0;j<designs;j++)for(let k=0;k<(woman?10:6);k++){
      const x=(k+(j%2)*.5)*(woman?33:52),y=66+j*(woman?19:38);c.save();c.translate(x,y);c.strokeStyle=gold;c.lineWidth=1.25;c.globalAlpha=.60;
      for(let a=0;a<4;a++){c.rotate(Math.PI/2);c.beginPath();c.ellipse(0,-3,1.65,3,.38,0,Math.PI*2);c.stroke();}c.restore();
    }
    if(tang&&woman){
      shape('M91 120 Q148 139 207 119 L211 144 Q150 165 89 143Z','#edb474');
      shape('M58 124 Q37 191 75 213 Q157 239 222 166 L250 136 Q214 200 167 225 Q64 269 47 198 Q42 159 47 133Z','#b6ccad',gold,3);
      for(let k=0;k<14;k++){const x=95+k*8;line('M'+x+' 148 Q'+(x+(k-6)*1.2)+' 278 '+(x+(k-6)*7.0)+' 415',k%2?'#ebae7c':'#8a3944',2.3);}
    }else if(tang){shape('M117 33 Q149 65 181 32 L182 44 Q150 78 116 45Z','#a4ac82',gold,2);}
    else{
      shape('M114 31 Q137 60 158 76 L144 89 L98 49Z','#d6bb99',gold,2);
      shape('M177 31 L188 44 Q158 93 96 145 L91 129 Q148 75 177 31Z','#d6bb99',gold,2);
      if(woman){shape('M205 209 Q168 271 78 327 L68 349 Q164 304 212 238Z','#c79c6c',gold,2);line('M203 229 Q154 296 73 341',ink,2);}
    }
    if(!tang||!woman){shape('M89 168 Q150 180 205 167 L205 183 Q150 197 88 182Z','#694338',gold,2);
      if(tang)for(let i=0;i<9;i++)shape('M'+(97+i*12)+' 171 h7 v10 h-7Z',gold,gold,1);
      line('M88 394 Q144 410 241 388',gold,5);}
    for(const k of [0,1,2,3,4])line('M'+(103+k*18)+' 209 Q'+(99+k*22)+' 306 '+(77+k*34)+' 403','#f7d5a947',2);
    c.restore();
  });
  return new T.MeshStandardMaterial({map,transparent:true,alphaTest:.27,side:T.DoubleSide,roughness:.89,emissive:0xffe1af,emissiveMap:map,emissiveIntensity:.30});
}
export function wardrobe(p:Part,parent:T.Group,brocade:T.Material){
  const x=8.78,z=4.96;
  p.box(M.rosewood,x,1.36,z-1.22,5.55,2.69,.15);p.put(card,brocade,[x,1.41,z-1.13],[5.33,2.51,1]);
  plaque(p,'长安衣局',x,2.55,z-1.02,1.68,.37,'#3c5953');
  for(const s of [-1,1]){
    const cx=x+s*1.53,bar=z+.04;
    for(const end of [-1,1]){const xx=cx+end*1.00;p.cyl(M.brass,xx,1.03,bar,.037,2.05,10);p.box(M.rosewood,xx,.072,bar,.24,.14,.62);}
    p.rod(M.gold,[cx-1.08,2.05,bar],[cx+1.08,2.05,bar],.042);
    plaque(p,s<0?'汉衣 · 交领':'唐衣 · 齐胸与圆领',cx,2.19,bar-.48,1.93,.29,s<0?'#65433e':'#37534e');
    for(let j=0;j<2;j++){
      const xx=cx+(j-.5)*.94;for(const end of [-1,1])p.rod(M.timber,[xx,1.997,bar],[xx+.37*end,1.81,bar],.025);
      const g=new Part(parent);g.root.name=(s<0?'汉':'唐')+(j===0?'女衣':'男衣');
      g.put(card,cloth(s>0,j===0),[xx,1.135,bar+.028],[1.06,1.86,1]);g.finish();
    }
  }
  p.box(M.gold,x,1.0,z-.72,.88,1.78,.12);p.box(P.glass,x,1.01,z-.64,.77,1.64,.064);
  const reflection=new T.MeshBasicMaterial({map:costume('lady',2)!.map,transparent:true,alphaTest:.19,color:0xae9e7e,depthWrite:false});
  p.put(card,reflection,[x,1.026,z-.592],[.68,1.42,1]);
  const tableX=x+2.23;p.box(M.timber,tableX,.54,z+1.05,.80,.08,.50);for(const s of [-1,1])p.box(M.darkWood,tableX+s*.29,.27,z+1.05,.085,.54,.38);
  for(let k=0;k<4;k++){p.rod(M.brass,[tableX-.26+k*.12,.596,z+.90],[tableX-.15+k*.12,.602,z+1.19],.012);p.ball(k%2?M.gold:P.jade,[tableX-.15+k*.12,.62,z+1.19],[.040,.032,.034]);}
  for(const s of [-1,1])lantern(p,x+s*2.48,2.22,z-.82,.132,true);
  person(parent,'modern',x-.62,.039,z+1.15,1.01,1);
  person(parent,'lady',x+.51,.039,z+1.37,1.10,2,false);
}
