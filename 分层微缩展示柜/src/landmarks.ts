import * as T from 'three';
import { Part,card,hoop,surface,texture,rng,type V } from './craft';
import { M,slab,towerWindow } from './materials';
import { hipRoof,roof,lantern,bracket } from './architecture';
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
    p.box(towerWindow,x,wallH*.52,z,cell-.065,wallH*.69,.065);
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
    bracket(p,x,wallH-.11,col,1.12,0);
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
  roof(p,square(2.42),square(1.28),4.83,.56,.26,.165,true);
  p.box(M.darkWood,0,5.58,0,2.66,.51,2.66);
  p.box(M.frieze,0,5.91,0,2.70,.17,2.70);
  roof(p,square(1.89),square(.105),6.05,1.20,.30,.13,true);
  const crown=36*unit/vertical;
  const finial=[[.12,7.21],[.25,7.25],[.28,7.32],[.22,7.36],[.16,7.40],[.19,7.44],[.13,7.48],[.17,7.52],[.255,7.60],[.255,7.69],[.20,7.76],[.13,7.83]];
  p.put(new T.LatheGeometry(finial.map(([r,h])=>new T.Vector2(r,h)),40),M.gold);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;
    p.line(M.brass,[[.14*Math.cos(a),7.49,.14*Math.sin(a)],[.248*Math.cos(a),7.60,.248*Math.sin(a)],[.25*Math.cos(a),7.68,.25*Math.sin(a)]],.013,6);
  }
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
  const masonry=texture(256,128,c=>{
    const random=rng(652);c.fillStyle='#b19778';c.fillRect(0,0,256,128);
    for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
      const t=Math.floor(random()*12),xx=col*64+(row%2)*32,yy=row*16;
      c.fillStyle='rgb('+(201+t)+','+(170+t)+','+(126+t)+')';c.fillRect(xx+.8,yy+1,62.9,14.3);
      c.fillStyle='rgba(238,216,174,.40)';c.fillRect(xx+1,yy+1,62,.8);
    }
  });
  masonry.wrapS=masonry.wrapT=T.RepeatWrapping;masonry.repeat.set(1.22,1.16);
  const brick=new T.MeshStandardMaterial({map:masonry,roughness:.94});
  const trim=new T.MeshStandardMaterial({color:0xc9a57b,roughness:.92});
  p.box(M.limestone,0,.10,0,3.4,.20,3.4);
  for(let k=0;k<3;k++)p.box(k%2?M.stone:M.limestone,0,.22+k*.12,0,3.15-k*.22,.14,3.15-k*.22);
  let y=.53;
  for(let i=0;i<7;i++){
    const r=1.17-i*.105,h=i===0?1.20:.70-i*.023, rt=r-.072;
    const width=r*(i===0?.226:.194),sill=i===0?.012:h*.13,spring=h*.53,depth=.19;
    const outline=new T.Shape();outline.moveTo(-r,0);outline.lineTo(r,0);outline.lineTo(r,h);outline.lineTo(-r,h);outline.closePath();
    const window=new T.Path();window.moveTo(-width,sill);window.lineTo(-width,spring);
    window.absarc(0,spring,width,Math.PI,0,true);window.lineTo(width,sill);window.closePath();outline.holes.push(window);
    const wall=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:14}),pos=wall.attributes.position;
    for(let j=0;j<pos.count;j++){
      const v=pos.getY(j)/h;
      pos.setXYZ(j,pos.getX(j)*(1-.072*v/r),pos.getY(j),pos.getZ(j)+r-depth-.072*v);
    }
    wall.computeVertexNormals();
    for(let side=0;side<4;side++){
      const face=localPart(p.root,0,y,0,side*Math.PI/2);
      face.put(wall,brick);
      // 券口贯穿墙厚。内壁退入阴影，正视也能读出两侧窗膛和下面的石槛。
      face.box(M.vault,0,spring*.63,r-.37,width*2.8,spring*1.55,.04);
      face.box(trim,0,sill+.008,r-.105,width*2.38,.044,.26);
      for(let j=0;j<11;j++){
        const a=j*Math.PI/11+.010,b=(j+1)*Math.PI/11-.010;
        face.put(surface(3,1,(u,v)=>{const t=a+(b-a)*u,rr=width+.012+.057*v,yy=spring+rr*Math.sin(t);
          return [rr*Math.cos(t)*(1-.072*yy/(h*r)),yy,r-.072*yy/h+.009+.023*v];},true),j%3?trim:brick);
      }
      for(const sign of [-1,1]){
        face.box(trim,sign*r*.78,h*.48,r-.036,.10,h*.93,.10);
        face.box(trim,sign*r*.78,h*.91,r-.032,.16,.060,.136);
      }
      face.finish();
    }
    for(const [b,extra] of [.026,.086,.165,.235].entries()){
      const w=2*(rt+extra);
      p.box(b%2?trim:brick,0,y+h+.026+b*.046,0,w,.056,w);
    }
    p.box(trim,0,y+h+.201,0,2*(rt+.19),.043,2*(rt+.19));
    y+=h+.22;
  }
  p.put(new T.LatheGeometry([[.26,0],[.25,.055],[.17,.085],[.13,.15],[.16,.19],[.105,.24],[.091,.32],[.058,.39]].map(([r,h])=>new T.Vector2(r,h)),28),trim,[0,y,0]);
  p.ball(M.brass,[0,y+.423,0],[.072,.089,.072]);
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
  p.put(surface(32,1,(u,v)=>{const a=Math.PI*u;return [cx+.69*Math.cos(a),.62+.69*Math.sin(a),cz-.36+.72*v];},true),M.vault);
  for(const side of [-1,1]){
    const xx=cx+side*.675;
    p.box(M.rosewood,xx,.69,cz+.17,.058,1.31,.94);
    for(let j=0;j<5;j++){
      p.box(M.timber,xx-side*.032,.68,cz-.24+j*.18,.028,1.28,.025);
      for(let k=0;k<3;k++)p.ball(M.bronze,[xx-side*.061,.30+k*.33,cz-.24+j*.18],[.018,.025,.025]);
    }
  }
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
  for(const xx of [8.67,9.84,11.01])for(const side of [-1,1])bracket(p,xx,3.34,cz+side*.61,.98,side>0?0:Math.PI);
  for(const xx of [8.67,11.01])for(let j=0;j<4;j++)p.box(M.timber,xx,2.72,cz-.42+j*.28,.045,.50,.045);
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
  p.box(M.rosewood,x,1.035,z-.83,4.02,1.21,.22);
  for(const side of [-1,1])p.box(M.lacquer,x+side*1.27,1.035,z-.07,1.48,1.21,1.43);
  for(let i=-2;i<=2;i++){
    if(i===0)continue;
    p.box(M.silk,x+i*.68,1.21,z+.667,.56,.74,.042);
    for(let j=-1;j<=1;j++)p.box(M.darkWood,x+i*.68+j*.15,1.20,z+.70,.031,.76,.04);
  }
  for(let j=0;j<7;j++)for(const s of [-1,1]){
    const dx=x-2.10+j*.7;
    p.cyl(M.vermilion,dx,1.18,z+s*1.08,.082,1.55);
    p.cyl(M.limestone,dx,.48,z+s*1.08,.13,.13);
    bracket(p,dx,1.81,z+s*1.08,1.18,s===1?0:Math.PI);
    if(j%2===1&&s===1)lantern(p,dx,1.63,z+1.20,.13,true);
  }
  p.box(M.frieze,x,2.01,z,4.65,.23,2.41);
  // 正中的隔扇内开，门槛、门钉和殿内屏风能从前庭同框看到。
  for(const side of [-1,1]){
    const leaf=localPart(p.root,x+side*.46,.43,z+.64,side*.91);
    leaf.box(M.lacquer,-side*.18,.62,0,.36,1.18,.075);
    for(let r=0;r<4;r++)for(let j=0;j<2;j++)leaf.ball(M.brass,[-side*(.11+j*.14),.26+r*.21,.045],[.019,.018,.014]);
    leaf.finish();
  }
  p.box(M.darkWood,x,.467,z+.67,.99,.093,.19);
  p.box(M.frieze,x,1.00,z-.68,.77,.77,.063);
  for(const s of [-1,1])p.rod(M.wheelWood,[x+s*.59,.46,z+1.59],[x+s*.59,.13,z+2.09],.045,8);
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
