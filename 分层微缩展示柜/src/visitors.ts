import * as T from 'three';
import { texture } from './craft';

// 肤色、发质、脸型独立于展区、职业和所穿衣装。
const looks=[
  {skin:'#ad7557',hair:'#352a2a',style:'waves',width:25,jaw:18},
  {skin:'#774c38',hair:'#282329',style:'coils',width:27,jaw:19},
  {skin:'#eac19f',hair:'#322c30',style:'bob',width:24,jaw:15},
  {skin:'#ca946d',hair:'#5b3c32',style:'tie',width:26,jaw:15},
  {skin:'#efc9b5',hair:'#9a6750',style:'waves',width:23,jaw:17},
  {skin:'#996a4e',hair:'#726c66',style:'crop',width:26,jaw:20},
  {skin:'#b78363',hair:'#29272a',style:'braids',width:25,jaw:16},
  {skin:'#e0ab86',hair:'#524139',style:'part',width:26,jaw:18}
];
export const visitorCount=looks.length;
export const visitorSkin=(i:number)=>looks[i].skin;
function mix(a:string,b:string,n:number){
  return '#'+[1,3,5].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-n)+parseInt(b.slice(k,k+2),16)*n).toString(16).padStart(2,'0')).join('');
}
export function drawVisitorHead(c:CanvasRenderingContext2D,i:number){
  const {skin,hair,style,width:w,jaw}=looks[i],line=mix(skin,'#452e35',.60),glint=mix(hair,'#d9b696',.35);
  const path=(d:string,color:string|CanvasGradient,edge='',weight=1.4)=>{
    const p=new Path2D(d);c.fillStyle=color;c.fill(p);
    if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke(p);}
  };
  const oval=(x:number,y:number,rx:number,ry:number,color:string)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  };
  const stroke=(d:string,color:string,w:number)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d));};
  c.save();c.translate(143,117);
  if(style==='bob'||style==='braids'||style==='waves'){
    path('M-26 -17 Q-34 -43 1 -42 Q34 -41 31 -10 L34 28 Q21 33 14 22 L-16 22 Q-32 33 -34 24Z',hair);
  }else if(style==='tie')oval(22,-34,14,12,hair);
  oval(0,-8,w+3,30,hair);
  const shade=c.createLinearGradient(-22,-14,22,22);
  shade.addColorStop(0,mix(skin,'#fff2d0',.23));shade.addColorStop(.52,skin);shade.addColorStop(1,mix(skin,'#5d3a38',.26));
  path('M-10 16 L-11 33 Q0 43 12 32 L10 16Z',shade);
  for(const s of [-1,1])oval(s*(w-1),4,5,6.3,skin);
  path('M-'+w+' -12 Q-22 -30 0 -29 Q23 -30 '+w+' -11 L'+(w-2)+' 8 Q'+jaw+' 24 4 30 Q-4 32 -'+jaw+' 20 Q-'+w+' 9 -'+w+' -12Z',shade,line,1.05);
  if(style==='coils'){
    for(let n=0;n<=12;n++){const a=Math.PI+n*Math.PI/12;oval((w+1)*Math.cos(a),-13+20*Math.sin(a),6+(n%3)*.7,7.4,hair);}
    for(let n=0;n<8;n++)oval(-21+n*6,-23+5*Math.sin(n*1.6),5,5.2,hair);
  }else if(style==='crop'){
    path('M-27 -4 Q-28 -33 -4 -35 Q19 -38 26 -16 L24 -7 Q13 -22 -1 -20 Q-15 -18 -27 -4Z',hair);
    for(let n=0;n<7;n++)stroke('M'+(-16+n*5)+' -24 l4 -3',glint,1.4);
  }else{
    path(style==='part'?'M-27 -6 Q-26 -38 1 -36 Q20 -35 27 -15 L26 -4 Q11 -16 4 -27 Q-5 -12 -27 -6Z':
      'M-28 0 Q-30 -33 -6 -37 Q20 -42 29 -12 L23 6 Q21 -12 9 -22 Q-5 -11 -20 -12Z',hair);
    if(style==='waves')for(const s of [-1,1])stroke('M'+s*23+' -16 q'+s*10+' 9 '+s*3+' 17 t'+s*3+' 15',glint,2.1);
    if(style==='braids')for(const s of [-1,1])for(let n=0;n<5;n++)oval(s*(24+n*.70),1+n*5.8,4.1,5.2,n%2?hair:glint);
  }
  const span=w*.45;
  for(const s of [-1,1]){
    const x=s*span;
    stroke('M'+(x-6)+' -4 q5 -3 11 0',hair,2.15);
    stroke('M'+(x-5)+' .8 q4 -2.2 10 -.2',line,1.4);
    oval(x+.4,1.4,1.7,2.25,'#342c30');
  }
  stroke('M.6 3 q-2 5 -2.3 8 q2.2 1.8 4.9 .3',line,1.45);
  stroke('M-6 18 q6 3.2 12 -.7',line,1.8);
  c.restore();
}

const periodMaterials=new Map<string,T.SpriteMaterial>();
export function visitorInCostume(original:T.SpriteMaterial,look:number){
  const key=original.name+'/'+look;
  const hit=periodMaterials.get(key);if(hit)return hit;
  const target=looks[look].skin,channels=[1,3,5].map(k=>parseInt(target.slice(k,k+2),16));
  const map=texture(248,464,c=>{
    c.drawImage(original.map!.image,0,0,248,464);
    const image=c.getImageData(0,36,248,215),px=image.data,source=new Uint8ClampedArray(px);
    const profile=looks[look],faceWidth=(profile.width-25)*.054,jawWidth=(profile.jaw-17)*.070;
    const handsAt:Record<string,number>={'秦男装':0,'汉男装':203,'唐男装':183,'宋男装':176,'明男装':196,'秦女装':221,'汉女装':205,'唐女装':211,'宋女装':183,'明女装':207};
    const handY=handsAt[original.name]??205;
    for(let y=0;y<215;y++)for(let x=40;x<207;x++){
      const k=(y*248+x)*4,yy=y+36;
      const face=1-((x-125)/33)**2-((yy-73)/48)**2;
      if(face>0){
        // 将原画眉眼、面颊的明暗随脸型一同移动，帽饰和衣领保持原位。
        const dx=x-125,mask=Math.min(1,face*2);
        const cheek=Math.exp(-(((yy-77)/16)**2)),jaw=Math.exp(-(((yy-91)/10)**2));
        const eye=Math.exp(-(((yy-65)/5)**2))*Math.exp(-(((Math.abs(dx)-9)/5)**2));
        const fx=x-mask*(dx*(faceWidth*cheek+jawWidth*jaw)+(profile.jaw-17)*.64*Math.sign(dx)*eye);
        const left=Math.floor(fx),t=fx-left,src=(y*248+left)*4;
        for(let color=0;color<3;color++)px[k+color]=source[src+color]*(1-t)+source[src+4+color]*t;
      }
      const red=px[k],green=px[k+1],blue=px[k+2];
      if(!px[k+3]||green<63||red<green+5||green<blue+3)continue;
      const hands=handY?1-((x-127)/38)**2-((yy-handY)/19)**2:0;
      const weight=Math.min(1,Math.max(0,face,hands)*4)*T.MathUtils.smoothstep(green/red,.61,.79);
      const light=(red*.36+green*.51+blue*.13)/199;
      for(let j=0;j<3;j++)px[k+j]=T.MathUtils.lerp(px[k+j],Math.min(255,channels[j]*light),weight*.96);
    }
    c.putImageData(image,0,36);
  });
  const m=original.clone();m.map=map;periodMaterials.set(key,m);return m;
}
