import * as T from 'three';
import { Part,card,hoop,surface,type V } from './craft';
import { M,slab } from './materials';
import { hipRoof,roof,lantern } from './architecture';
import { P,rail,plaque } from './display';
import { person } from './people';

function square(radius:number):V[]{return [[-radius,0,-radius],[radius,0,-radius],[radius,0,radius],[-radius,0,radius]];}
function localPart(parent:T.Object3D,x:number,y:number,z:number,rot=0){
  const p=new Part(parent);p.root.position.set(x,y,z);p.root.rotation.y=rot;return p;
}
/** 四面相通的券洞共用角墩。拱券的内壁沿入口延伸到交叉通道。 */
export function archFace(parent:T.Object3D,x:number,y:number,z:number,rot:number,w:number,h:number,r:number,spring:number,depth:number){
  const p=localPart(parent,x,y,z,rot),front=depth/2;
  for(const s of [-1,1])p.box(M.blocks,s*(r+w/2)/2,h/2,0,w/2-r,h,depth);
  const curve=(u:number)=>spring+r*Math.sin(u*Math.PI);
  const ax=(u:number)=>r*Math.cos(u*Math.PI);
  for(const side of [-1,1])p.put(surface(36,1,(a,b)=>[ax(a),curve(a)+(h-curve(a))*b,side*front],side>0),M.blocks);
  p.put(surface(36,1,(a,b)=>[ax(a),curve(a),(b-.5)*depth],true),M.vault);
  for(let j=0;j<19;j++){
    const a=j*Math.PI/19+.007,b=(j+1)*Math.PI/19-.007;
    p.put(surface(3,1,(u,v)=>{const t=a+(b-a)*u;return[(r+.17*v)*Math.cos(t),spring+(r+.17*v)*Math.sin(t),front+.014];},true),j%3?M.limestone:M.stone);
  }
  for(const s of [-1,1])for(let j=0;j<4;j++)p.box(j%2?M.limestone:M.stone,s*(r+.09),(j+.5)*spring/4,front+.018,.18,spring/4-.017,.062);
  p.finish();
}
function hallFace(parent:T.Object3D,angle:number,half:number,y:number,wallH:number,bays:number){
  const p=localPart(parent,0,y,0,angle);const z=half-.30;
  for(let j=0;j<bays;j++){
    const cell=2*half/bays,x=-half+(j+.5)*cell;
    p.box(M.silk,x,wallH*.52,z,cell-.065,wallH*.69,.065);
    p.box(M.lacquer,x,wallH*.15,z+.038,cell-.10,wallH*.21,.047);
    for(let k=-1;k<=1;k++)p.box(M.darkWood,x+k*cell*.235,wallH*.58,z+.048,.03,wallH*.63,.035);
    for(const yy of [.33,.66,.79])p.box(M.timber,x,wallH*yy,z+.056,cell-.055,.031,.045);
    for(const s of [-1,1])p.put(card,M.gold,[x+s*cell*.16,wallH*.72,z+.066],[.074,.074,1],[0,0,Math.PI/4]);
  }
  for(let j=0;j<=bays;j++){
    const x=-half+2*half*j/bays, col=half+.06;
    p.cyl(M.vermilion,x,wallH*.50,col,.084,wallH,12);
    p.cyl(M.gold,x,.13,col,.091,.047,10);
    p.cyl(M.limestone,x,.05,col,.12,.10,10);
    p.box(M.jade,x,wallH-.13,col,.19,.13,.19);
    for(const s of [-1,1]){
      p.rod(M.jade,[x,wallH-.13,col],[x+s*.21,wallH+.04,col+.18],.055,6);
      p.box(M.frieze,x+s*.15,wallH+.04,col+.18,.26,.085,.22);
    }
  }
  p.box(M.frieze,0,wallH+.14,half+.23,2*half+.44,.18,.21);
  p.box(M.gold,0,wallH+.235,half+.23,2*half+.44,.024,.22);
  p.finish();
}
export function bellTower(world:T.Object3D){
  // 一米实物对应 0.24 展柜单位，平台外边、栏台面与宝顶是三个量尺点。
  const unit=.24, deck=1.965, horizontal=35.5*unit/6.14, vertical=8.6*unit/deck;
  const parent=new T.Group();parent.name='西安钟楼';world.add(parent);
  parent.scale.set(horizontal,vertical,horizontal);
  const p=new Part(parent),r=2.94,baseH=1.78,gate=.69,spring=.58;
  for(let s=0;s<4;s++){
    const a=s*Math.PI/2;archFace(parent,Math.sin(a)*(r-.42),0,Math.cos(a)*(r-.42),a,2*r,baseH,gate,spring,.84);
    const tunnel=localPart(parent,0,0,0,a);
    tunnel.put(surface(32,1,(u,v)=>{
      const angle=u*Math.PI,x=gate*Math.cos(angle);
      return [x,spring+gate*Math.sin(angle),Math.abs(x)+(r-.84-Math.abs(x))*v];
    },true),M.vault);
    tunnel.finish();
  }
  for(const x of [-1,1])for(const z of [-1,1])p.box(M.vault,x*1.77,.79,z*1.77,2.1,1.58,2.1);
  p.box(M.stone,0,baseH+.025,0,6.03,.15,6.03);p.box(M.limestone,0,1.91,0,6.14,.11,6.14);
  for(let j=0;j<14;j++){const h=(j+1)*(deck-.036)/14,z=1.81-j*.239;
    p.box(M.stone,-3.25,h/2,z,.61,h,.245);
    p.box(M.limestone,-3.25,h+.016,z,.64,.041,.252);
    if(j%3===0)p.cyl(M.limestone,-3.55,h+.17,z,.046,.34,8);
  }
  p.rod(M.stone,[-3.55,.46,1.80],[-3.55,2.13,-1.30],.050);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2,u:V=[Math.sin(a),0,Math.cos(a)],v:V=[Math.cos(a),0,-Math.sin(a)];
    const attach=(part:Part,q:number,y:number,d:number,w:number,h:number,dep:number,m:T.Material)=>part.box(m,v[0]*q+u[0]*d,y,v[2]*q+u[2]*d,w,h,dep,a);
    for(let k=0;k<=14;k++){
      const t=(k-7)*.41;if(j===3&&Math.abs(t+1.30)<.43)continue;
      attach(p,t,2.17,2.90,.080,.42,.08,M.limestone);
      if(k%2===0){attach(p,t,2.41,2.90,.109,.069,.109,M.limestone);}
    }
    for(const y of [2.09,2.32]){
      if(j===3){attach(p,-2.30,y,2.9,1.23,.055,.074,M.stone);attach(p,1.00,y,2.9,3.83,.055,.074,M.stone);}
      else attach(p,0,y,2.9,5.83,.055,.074,M.stone);
    }
    hallFace(parent,a,1.88,1.96,1.17,5);hallFace(parent,a,1.51,3.86,.98,5);
    for(const k of [-1,1]){const x=v[0]*k*1.45+u[0]*2.13,z=v[2]*k*1.45+u[2]*2.13;lantern(p,x,2.99,z,.145,k===1);}
  }
  roof(p,square(2.76),square(1.58),3.37,.70,.34,.19,true);
  p.box(M.lacquer,0,3.88,0,3.65,.14,3.65);
  roof(p,square(2.32),square(1.19),5.04,.70,.32,.175,true);
  p.box(M.frieze,0,5.68,0,2.53,.21,2.53);
  roof(p,square(1.98),square(.105),5.83,1.42,.36,.15,true);
  const crown=36*unit/vertical;
  p.cyl(M.brass,0,7.31,0,.28,.14,16,.83);
  p.cyl(M.gold,0,7.44,0,.21,.14,16,1.2);
  p.ball(M.gold,[0,7.66,0],[.24,.26,.24]);
  p.cyl(M.gold,0,(7.83+crown)/2,0,.15,crown-7.83,16,.055);
  plaque(p,'钟 楼',0,3.05,2.22,1.12,.34,'#203f44','#ffdc84');
  plaque(p,'晨 钟',0,1.52,2.975,.75,.25,'#4b4336','#f2d29b');
  // 西北露台的铜钟与悬梁。
  for(const x of [-2.74,-2.08])p.cyl(M.vermilion,x,2.41,-2.38,.053,.9);
  p.box(M.darkWood,-2.41,2.85,-2.38,.87,.10,.19);
  p.put(hoop(.075,.025,16),M.bronze,[-2.41,2.78,-2.38]);
  const profile=[[.225,0],[.245,.020],[.220,.054],[.182,.16],[.159,.32],[.129,.37],[.053,.40]];
  p.put(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),30),M.bronze,[-2.41,2.36,-2.38]);
  for(const [h,r] of [[.045,.230],[.17,.183],[.29,.169]])p.put(hoop(r,.009,24),M.brass,[-2.41,2.36+h,-2.38],[1,1,1],[Math.PI/2,0,0]);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;p.ball(M.brass,[-2.41+.175*Math.cos(a),2.58,-2.38+.175*Math.sin(a)],[.014,.018,.014]);}
  p.finish();
}
export function pagoda(parent:T.Object3D,x:number,z:number){
  const p=localPart(parent,x,0,z);
  const brick=M.blocks.clone();brick.color.setHex(0xdfaa78);brick.emissive.setHex(0x5b402b);brick.emissiveIntensity=.23;
  p.box(M.limestone,0,.10,0,3.4,.20,3.4);
  for(let k=0;k<3;k++)p.box(k%2?M.stone:M.limestone,0,.22+k*.12,0,3.15-k*.22,.14,3.15-k*.22);
  let y=.53;
  for(let i=0;i<7;i++){
    const r=1.17-i*.105,h=i===0?1.20:.70-i*.023, rt=r-.072;
    p.put(surface(4,1,(u,v)=>{const pts=square(1);const t=u*4,idx=Math.min(3,Math.floor(t)),a=pts[idx],b=pts[(idx+1)%4],f=t-idx,k=r+(rt-r)*v;
      return[(a[0]+(b[0]-a[0])*f)*k,y+v*h,(a[2]+(b[2]-a[2])*f)*k];},true),brick);
    for(let s=0;s<4;s++){
      const a=s*Math.PI/2,dx=Math.sin(a),dz=Math.cos(a);
      const hh=h*.57,ww=r*.31;
      if(i<3){
        for(let k=0;k<7;k++){
          const th=k*Math.PI/6,along=(ww*.55+.015)*Math.cos(th),yy=y+hh*.96+ww*.55*Math.sin(th);
          p.box(brick,dx*(r+.003)+Math.cos(a)*along,yy,dz*(r+.003)-Math.sin(a)*along,.056,.058,.046,a);
        }
      }
      p.box(P.ink,dx*(r-.013),y+hh*.52,dz*(r-.013),ww,hh,.037,a);
      p.ball(P.ink,[dx*(r-.020),y+hh*.96,dz*(r-.020)],[s%2?.031:ww*.50,ww*.48,s%2?ww*.50:.031]);
      for(const side of [-1,1])p.box(brick,dx*(r-.02)+Math.cos(a)*side*r*.71,y+h*.48,dz*(r-.02)-Math.sin(a)*side*r*.71,.087,h*.92,.075,a);
    }
    for(let b=0;b<3;b++)p.box(b===1?M.brass:brick,0,y+h+.045+b*.064,0,2*(rt+.05+b*.085),.075,2*(rt+.05+b*.085));
    y+=h+.22;
  }
  p.cyl(M.gold,0,y+.23,0,.17,.48,12,.18);p.ball(M.gold,[0,y+.48,0],[.072,.10,.072]);
  // 铜铸玄奘与锡杖，位于塔前入口。
  p.box(M.stone,0,.135,2.38,.90,.27,.76);
  const bronze= P.copper;p.cyl(bronze,0,.58,2.38,.235,.62,10,.68);p.ball(bronze,[0,.99,2.38],[.15,.20,.14]);
  p.cyl(M.gold,0,1.16,2.38,.16,.10,7,.73);
  for(let i=-1;i<=1;i++)p.cyl(M.gold,i*.088,1.24-Math.abs(i)*.032,2.38,.047,.14,5,.15);
  p.rod(bronze,[-.12,.81,2.42],[-.28,.76,2.52],.055);p.rod(M.brass,[-.30,.29,2.52],[-.30,1.40,2.52],.024);
  p.put(hoop(.087,.014,20),M.gold,[-.30,1.43,2.52]);
  for(const s of [-1,1]){
    p.ball(bronze,[s*.14,.99,2.395],[.029,.052,.024]);p.rod(M.bronze,[s*.036,1.025,2.501],[s*.09,1.02,2.48],.009);
    p.put(hoop(.032,.009,14),M.gold,[-.30+s*.066,1.39,2.52]);
    for(let j=0;j<3;j++)p.line(M.bronze,[[s*(.065+j*.027),.83,2.48],[s*(.091+j*.029),.64,2.53],[s*(.12+j*.028),.39,2.55]],.010);
  }
  p.ball(bronze,[0,.982,2.513],[.026,.040,.029]);p.line(M.brass,[[-.105,.84,2.47],[-.021,.73,2.533],[.15,.63,2.49]],.021);
  for(const s of [-1,1]){
    p.ball(M.darkWood,[s*.055,1.004,2.507],[.023,.009,.009]);
    p.line(M.brass,[[s*.13,.85,2.42],[s*.18,.72,2.49],[s*.081,.65,2.54]],.040,8);
    p.ball(bronze,[s*.074,.65,2.55],[.039,.033,.025]);
  }
  p.put(new T.LatheGeometry([[.199,0],[.226,.025],[.197,.149],[.146,.37],[.148,.445]].map(([r,h])=>new T.Vector2(r,h)),18),bronze,[0,.28,2.38],[1,1,.78]);
  p.box(M.rosewood,.123,.695,2.545,.127,.156,.041,-.16);p.box(M.paper,.123,.695,2.572,.11,.127,.013,-.16);
  for(let k=0;k<4;k++)p.rod(M.bronze,[.079,.742-k*.028,2.583],[.155,.742-k*.028,2.583],.004,5);
  p.ball(bronze,[.088,.65,2.581],[.044,.033,.024]);
  for(const s of [-1,1])p.line(M.bronze,[[s*.115,1.088,2.464],[s*.151,1.014,2.44],[s*.130,.92,2.469]],.013,7);
  p.ball(bronze,[0,.937,2.483],[.081,.041,.056]);
  for(const side of [-1,1]){
    p.line(M.bronze,[[side*.020,1.023,2.512],[side*.058,1.040,2.505],[side*.095,1.014,2.485]],.010);
    p.rod(M.brass,[side*.058,.979,2.492],[side*.080,.967,2.480],.005,5);
  }
  p.rod(M.darkWood,[-.027,.94,2.507],[.027,.94,2.507],.008,6);
  plaque(p,'玄奘',0,.145,2.78,.50,.18);p.finish();
}
import { wallX,gateZ } from './plan';
export { liftX,liftZ } from './plan';
export function gate(world:T.Object3D){
  const parent=new T.Group(),cx=9.85,cz=2.04,liftX=12.38;
  parent.position.set(wallX-cz,0,gateZ+cx);parent.rotation.y=Math.PI/2;world.add(parent);
  const p=new Part(parent);
  for(const s of [-1,1])archFace(parent,cx,0,cz+s*.63,s>0?0:Math.PI,3.6,2.03,.69,.62,.60);
  for(const s of [-1,1])p.box(M.blocks,cx+s*1.32,1.0,cz,.94,2.0,1.60);
  p.box(M.limestone,cx,2.11,cz,3.77,.21,2.02);
  p.box(M.blocks,7.67,.94,cz,1.12,1.88,1.80);
  // 电梯藏在东侧敌台，沿街留一樘门，东向剖开可见轿厢。
  p.box(M.blocks,liftX,1.02,cz-.96,2.48,2.04,.24);
  p.box(M.blocks,liftX-1.11,1.02,cz,.23,2.04,1.91);
  for(const x of [liftX-.87,liftX+.87])p.box(M.blocks,x,.98,cz+.91,.48,1.96,.22);
  p.box(M.blocks,liftX,1.89,cz+.91,2.23,.32,.23);
  p.box(M.limestone,liftX,2.12,cz,2.53,.20,2.13);
  for(let i=0;i<17;i++){const x=7.22+i*.39;
    for(const s of [-1,1]){if(x>8.1&&x<10.4&&s===1)continue;p.box(M.blocks,x,2.36,cz+s*.91,.255,.42,.2);}
  }
  for(const x of [8.67,9.84,11.01])for(const z of [cz-.61,cz+.61]){p.cyl(M.vermilion,x,2.85,z,.081,1.34);p.box(M.frieze,x,3.44,z,.21,.16,.20);}
  p.box(M.frieze,cx,3.51,cz,2.62,.20,1.38);hipRoof(p,cx,cz,3.47,2.05,3.62,.77);
  plaque(p,'长 安',cx,1.76,cz+.96,.85,.26);
  // 观礼台挑出檐柱，正面敞开；栏杆收在两端，抛钱的手和两张脸留出净空。
  p.box(M.blocks,9.78,1.96,cz+1.39,3.32,.35,1.33);
  p.box(M.limestone,9.78,2.17,cz+1.42,3.45,.13,1.47);
  p.box(M.brass,9.78,2.105,cz+2.14,3.43,.041,.062);
  for(const x of [8.13,11.43])rail(p,[x,2.22,cz+.80],[x,2.22,cz+2.10],3,.36);
  person(parent,'emperor',9.08,2.24,cz+1.92,1.44,0);person(parent,'consort',10.60,2.24,cz+1.74,1.39,1);
  // 覆顶走廊从墙门直接接上水街东岸。
  for(const x of [11.78,12.98])for(const z of [3.12,4.03,4.89]){
    p.cyl(M.vermilion,x,.79,z,.058,1.58);p.cyl(M.stone,x,.08,z,.096,.16,8);
  }
  p.box(M.stone,liftX,.04,4,1.53,.09,2.20);hipRoof(p,liftX,4,1.75,2.53,1.57,.38,true);
  p.box(M.blocks,13.50,-.10,4.89,2.39,.27,.65);
  for(const x of [11.79,12.97,13.92])p.box(M.blocks,x,-.36,4.89,.27,.70,.32);
  rail(p,[12.43,.035,5.17],[14.30,.035,5.17],7,.31);
  plaque(p,'登 城',liftX,1.38,5.18,.66,.21);p.finish();
}
export function palace(parent:T.Object3D){
  const p=new Part(parent),x=5.65,z=-5.78;
  for(let i=0;i<3;i++)p.box(i===1?M.stone:M.limestone,x,.10+i*.14,z,5.68-i*.27,.16,3.35-i*.17);
  for(let i=0;i<4;i++)p.box(M.limestone,x,.05+i*.082,z+2.06-i*.14,1.37,.105,.33);
  p.box(M.lacquer,x,1.01,z-.16,4.02,1.24,1.60);
  for(let i=-2;i<=2;i++){
    p.box(M.silk,x+i*.68,1.21,z+.667,.56,.74,.042);
    for(let j=-1;j<=1;j++)p.box(M.darkWood,x+i*.68+j*.15,1.20,z+.70,.031,.76,.04);
  }
  for(let j=0;j<7;j++)for(const s of [-1,1]){
    const dx=x-2.10+j*.7;
    p.cyl(M.vermilion,dx,1.18,z+s*1.08,.082,1.55);
    p.cyl(M.limestone,dx,.48,z+s*1.08,.13,.13);
    p.box(M.frieze,dx,1.88,z+s*1.08,.29,.16,.25);
    if(j%2===1&&s===1)lantern(p,dx,1.63,z+1.20,.13,true);
  }
  p.box(M.frieze,x,2.01,z,4.65,.23,2.41);
  hipRoof(p,x,z,5.64,3.21,2.15,.95);
  for(const side of [-1,1]){
    for(let k=0;k<3;k++)p.put(new T.ConeGeometry(.048+.018*k,.17+.034*k,7),M.jade,[x+side*(1.68+k*.21),3.12-.11*k,z],[1,1,1],[0,0,-side*.40]);
    p.line(M.brass,[[x+side*1.57,3.10,z],[x+side*1.76,3.16,z],[x+side*1.87,3.27,z]],.035);
    p.box(M.limestone,x+side*.81,.24,z+1.85,.123,.37,.63);
  }
  plaque(p,'大明宫',x,2.04,z+1.27,1.06,.28);
  for(const s of [-1,1])rail(p,[x+s*.88,.43,z+1.43],[x+s*2.43,.43,z+1.43],4,.37);
  slab(p,x,.007,z+2.62,2.13,1.03);p.finish();
}
