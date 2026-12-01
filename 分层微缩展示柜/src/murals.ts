import * as T from 'three';
import { texture,tau,rng } from './craft';
export const collections=['西岳山图','凤翔泥塑','秦腔脸谱','关中剪纸','碑林拓片'];
// 五幅不同题材的手工展画，和舞台布景共享关中的土红、石绿与麦色。
export function museumPanel(kind:number){
  const map=texture(640,272,c=>{
    const r=rng(328+kind),bg=['#344e56','#79503c','#293e46','#8b3d3b','#354044'][kind],ivory='#e3c590',red='#b75b43',teal='#5c9186';
    c.fillStyle=bg;c.fillRect(0,0,640,272);
    function path(d:string,fill:string,stroke='',w=2){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke(p);}}
    function oval(x:number,y:number,rx:number,ry:number,color:string,outline=''){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=color;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=2;c.stroke();}}
    c.strokeStyle=ivory;c.lineWidth=3;c.strokeRect(7,7,626,258);c.lineWidth=1;c.strokeRect(13,13,614,246);
    for(let i=0;i<5600;i++){c.fillStyle=r()<.5?'rgba(255,224,178,.09)':'rgba(31,30,31,.09)';c.fillRect(r()*640,r()*272,1+r()*2,1);}
    c.fillStyle=ivory;c.font='bold 30px KaiTi,SimSun,serif';c.textAlign='center';
    [...collections[kind]].forEach((s,i)=>c.fillText(s,62,57+i*43));
    c.strokeStyle='#c77b58';c.strokeRect(49,213,25,24);c.font='16px KaiTi,SimSun';c.fillText('秦',62,231);
    if(kind===0){
      const peaks=[[105,216,179,113,300,224],[166,221,274,72,387,231],[258,230,368,36,469,233],[374,229,468,93,574,234],[449,231,530,71,607,232]];
      for(const [x,y,xp,yp,xe,ye] of peaks){
        path('M'+x+' '+y+' l24 -28 16 -33 17 -6 L'+xp+' '+yp+' l14 9 4 23 17 3 9 28 L'+xe+' '+ye+'Z','#677b76',ivory,2);
        for(let j=0;j<14;j++){const xx=xp+(j-6)*4;
          path('M'+xx+' '+(yp+17+Math.abs(j-6)*3)+' q-6 27 -10 33 l-2 19 -8 13','','#3c5154',1.7);}
      }
      oval(505,43,14,14,'#e0b16f');
    }else if(kind===1){
      c.translate(347,147);
      path('M-90 -46 Q-118 -96 -85 -94 Q-68 -97 -46 -74 Q0 -92 46 -74 Q78 -102 96 -90 Q114 -79 87 -43 Q109 -9 86 36 Q61 75 0 76 Q-65 75 -88 35 Q-103 3 -90 -46Z','#e0b974','#422f34',6);
      for(const s of [-1,1]){c.save();c.scale(s,1);path('M25 -40 Q58 -71 84 -48 Q74 -19 43 -15Z',ivory,'#392f31',5);
        oval(52,-36,10,13,'#302c31');path('M38 -57 q20 -25 42 -13 M43 9 q23 18 36 -5','','#334846',6);
        for(let k=0;k<4;k++)oval(36+k*10,27+(k%2)*5,2.7,2.7,'#46383a');c.restore();}
      oval(0,11,18,12,red,'#473634');path('M0 24q-20 24 -39 7 m39 -7q20 23 38 6','','#533a34',5);
      path('M-25 -58 q24 -16 49 0 M-18 -47 q18 -10 35 0 M-2 -69 v38','',teal,5);
      c.translate(-347,-147);
    }else if(kind===2){
      for(const [j,xx] of [202,360,516].entries()){c.save();c.translate(xx,142);const tone=[red,teal,'#ca9558'][j];
        path('M-44 -55 Q0 -86 43 -54 Q59 -13 39 32 Q22 69 0 77 Q-28 66 -46 26 Q-55 -14 -44 -55Z','#e7cf9d','#d6a669',4);
        path('M-41 -41 Q-20 -57 -4 -23 L-12 0 Q-28 -18 -41 -5Z M41 -41Q20 -57 4 -23L12 0Q28 -18 41 -5Z',tone);
        path('M-43 -21Q-25 -38 -11 -15 M42 -22Q25 -38 10 -15','','#31353a',7);
        path('M0 -43 l8 30 -3 12 13 12 -17 -4 -16 5 10 -15Z',tone,'#483a32',2);
        path('M-32 9q9 14 16 14 M32 9q-9 15 -16 14 M-18 40q18 -9 36 0 M-6 56q6 8 13 -1','','#453638',4);c.restore();}
    }else if(kind===3){
      c.save();c.translate(358,135);
      for(let j=0;j<8;j++){c.save();c.rotate(j*tau/8);path('M0 -29 C-37 -61 -28 -97 0 -111 C29 -95 34 -62 0 -29Z',ivory);
        path('M0 -43 Q-15 -64 0 -88 Q13 -64 0 -43Z',bg);oval(0,-97,2.8,3.5,bg);c.restore();}
      oval(0,0,22,22,ivory);for(let j=0;j<6;j++)oval(12*Math.cos(j*tau/6),12*Math.sin(j*tau/6),2.6,2.6,bg);c.restore();
    }else{
      for(let k=0;k<8;k++){const col=Array.from(['长安古道','关中山水','碑林翰墨','雁塔题名','晨钟暮鼓','曲江流饮','终南积雪','灞柳风烟'][k]);
        col.forEach((s,j)=>{c.font=(31+(k+j)%3)+'px KaiTi,SimSun,serif';c.fillStyle=j%3===0?'#d1c9ae':'#aeb5a4';c.fillText(s,151+k*60,70+j*47);});}
    }
    if(kind===4){
      for(let i=0;i<450;i++){const x=94+r()*511,y=19+r()*232;c.fillStyle=i%3?'#e0d7bc36':'#171f222b';c.fillRect(x,y,1+r()*2.3,1);}
    }
  });
  return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.21,roughness:.84});
}
