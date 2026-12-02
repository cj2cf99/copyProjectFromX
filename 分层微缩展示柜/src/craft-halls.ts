import * as T from 'three';
import { Part,card,surface,texture,tau } from './craft';
import { M,slab } from './materials';
import { P,material,luminous,plaque,sign,floorTiles,postLamp } from './display';
import { shadowInk } from './exhibit-art';
import { person,stroll } from './people';
import { shopWorker } from './workshops';

const glaze=material(0x84b5a0,.21,.25),kilnBrick=material(0xaa7051);
const dye=[M.crimson,P.honey,P.teal,P.ink], litSilk=luminous(0xf2c27f,.59);
const hallFloor=floorTiles('#aa8462','#9a745a','#755e51',5);
function table(p:Part,x:number,z:number,w:number,d:number,h=.72){
  p.box(M.wheelWood,x,h,z,w,.13,d);p.box(M.brass,x,h-.06,z+d*.49,w,.035,.025);
  for(const a of [-1,1])for(const b of [-1,1])p.box(M.darkWood,x+a*(w*.5-.13),h*.50,z+b*(d*.5-.09),.12,h,.12);
}
function room(parent:T.Group,x:number,z:number,title:string,accent:T.Material,w=8.1){
  const p=new Part(parent);p.root.position.set(x,0,z);
  p.box(M.darkWood,0,.085,0,w,.17,5.50);slab(p,0,.18,0,w-.10,5.39,hallFloor);
  p.box(accent,0,1.80,-2.40,w,3.24,.20);
  p.box(M.frieze,0,3.32,-2.24,w+.10,.25,.28);
  for(const s of [-1,1]){
    p.box(M.timber,s*(w/2-.14),1.72,-1.36,.21,3.16,2.19);
    p.box(M.gold,s*(w/2-.07),1.74,-.26,.105,3.05,.12);
    p.box(M.wheelWood,s*(w/2-.60),2.13,-2.24,.38,1.57,.14);
    for(let k=0;k<5;k++)p.box(M.brass,s*(w/2-.60),1.47+k*.27,-2.14,.33,.046,.06);
  }
  plaque(p,title,0,3.00,-2.22,3.38,.46,'#463a34','#ffdfa1');p.finish();return p.root;
}
function artMap(paint:(c:CanvasRenderingContext2D)=>void){
  const map=texture(400,400,paint);
  return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.27,transparent:true,alphaTest:.08,depthWrite:true,side:T.DoubleSide});
}
function path(c:CanvasRenderingContext2D,d:string,color:string,stroke?:string,w=4){
  const outline=new Path2D(d);c.fillStyle=color;c.fill(outline);if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(outline);}
}
function disk(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();}
function flower(c:CanvasRenderingContext2D,x:number,y:number,s:number,c1:string,c2:string){
  for(let k=0;k<8;k++){const a=k*tau/8;disk(c,x+Math.cos(a)*s*.55,y+Math.sin(a)*s*.55,s*.29,c1);}
  disk(c,x,y,s*.36,c2);
}
const tigerFace=artMap(c=>{
  path(c,'M41 174 Q10 28 105 64 L152 94 Q200 64 248 95 L300 62 Q397 31 358 175 Q391 306 279 340 Q200 406 123 340 Q11 307 41 174Z','#f9e6b2','#272e28',9);
  for(const s of [-1,1]){
    c.save();c.translate(200,0);c.scale(s,1);
    path(c,'M83 109 Q146 41 137 131 Q116 158 83 109Z','#de5341','#282d28',6);
    path(c,'M16 199 Q72 119 134 182 Q104 246 32 238Z','#2e4138');
    disk(c,80,195,28,'#fff0bd');disk(c,73,189,17,'#302e2b');disk(c,69,183,5,'#fff7d5');
    for(let j=0;j<3;j++)path(c,'M95 '+(252+j*12)+' Q132 '+(229+j*11)+' 152 '+(236+j*14)+' Q126 '+(245+j*13)+' 95 '+(252+j*12)+'Z','#c84330');
    flower(c,105,278,23,'#cd493b','#dca74e');c.restore();
  }
  path(c,'M159 245 Q200 222 241 246 L199 278Z','#40382d');
  path(c,'M158 300 Q200 313 242 299 Q212 350 181 333Z','#c74339','#34362b');
  flower(c,200,140,25,'#b84232','#4f8f77');path(c,'M186 273 L200 256 L213 273 L201 287Z','#6f927b');
});
function tiger(p:Part,x:number,y:number,z:number,s:number){
  p.ball(P.ivory,[x,y+.55*s,z],[.67*s,.57*s,.51*s]);
  for(const side of [-1,1]){
    p.ball(P.terracotta,[x+side*.38*s,y+.14*s,z+.20*s],[.25*s,.15*s,.28*s]);
    p.ball(M.crimson,[x+side*.49*s,y+.62*s,z+.04*s],[.11*s,.22*s,.20*s]);
  }
  p.ball(P.ivory,[x,y+1.01*s,z+.22*s],[.56*s,.50*s,.37*s]);
  p.put(card,tigerFace,[x,y+1.02*s,z+.57*s],[1.16*s,1.09*s,1]);
}
function shadowTheatre(root:T.Group){
  const p=new Part(root);p.box(M.lacquer,0,1.61,-.96,5.8,2.62,.28);
  p.box(litSilk,0,1.64,-.793,5.44,2.27,.034);
  for(const side of [-1,1]){p.box(M.frieze,side*2.79,1.65,-.75,.18,2.64,.13);p.box(P.fabric,side*2.55,2.35,-.73,.32,.85,.10);}
  p.box(M.gold,0,2.86,-.83,5.72,.082,.14);table(p,0,1.29,4.93,.66,.77);
  for(let j=0;j<5;j++)p.rod(M.wheelWood,[-1.73+j*.63,.86,1.06],[-1.53+j*.64,.86,1.51],.022,5);
  const figures=[-1,1].map((side,i)=>{
    const body=new Part(root);body.root.name=i?'旦角影人':'官人影人';body.root.userData.moving=true;
    const h=2.18,w=h*500/900,px=(i?-.122:.068)*w,py=(i?.551:.535)*h;
    body.put(card,shadowInk[2*i],[0,h/2,0],[w,h,1]);
    body.rod(M.darkWood,[.02,-.20,-.028],[.03,1.34,-.028],.012,6);
    const arm=new Part(body.root);arm.root.name=i?'旦角提袖':'官人提袖';arm.root.position.set(px,py,.009);
    arm.put(card,shadowInk[2*i+1],[-px,h/2-py,0],[w,h,1]);
    const handX=(i?-.537:.505)-px,handY=(i?1.18:.96)-py;
    arm.rod(M.timber,[handX,handY,-.006],[handX+side*.13,-py-.19,-.006],.010,6);
    arm.finish();body.finish();return{body:body.root,arm:arm.root,side,i};
  });
  person(root,'modern',-2.98,.19,.51,1.08,0);p.finish();
  return(t:number)=>figures.forEach(({body,arm,side,i})=>{
    const beat=t*1.68+i*Math.PI;
    body.position.set(side*(.90+.095*Math.cos(beat)),.55+.033*Math.sin(beat*2+i),-.70);
    body.rotation.z=.034*Math.sin(beat+.50);arm.rotation.z=-side*(.10+.31*Math.sin(beat));
  });
}
const bowl=new T.LatheGeometry([[.01,0],[.23,0],[.23,.06],[.19,.09],[.28,.17],[.41,.29],[.48,.42],[.47,.46],[.437,.46],[.392,.34],[.26,.20],[.13,.15],[.01,.14]].map(([x,y])=>new T.Vector2(x,y)),24);
function pottery(root:T.Group){
  const p=new Part(root);p.box(kilnBrick,-2.04,.89,-.71,2.43,1.44,1.80);
  p.ball(kilnBrick,[-2.04,1.58,-.71],[1.24,.78,.90]);p.cyl(kilnBrick,-2.16,2.31,-1.25,.19,.88,10);
  p.box(P.ink,-2.04,.60,.211,1.35,.82,.07);p.ball(P.ink,[-2.04,1.01,.22],[.676,.54,.051]);
  for(let j=0;j<=12;j++){const a=j*Math.PI/12;p.box(j%2?P.terracotta:M.stone,-2.04+.76*Math.cos(a),1.00+.62*Math.sin(a),.245,.165,.18,.14,-.03);}
  for(let j=0;j<5;j++)p.ball(j%2?M.amber:M.crimson,[-2.46+j*.21,.55,.286],[.13,.14+.05*(j%3),.055]);
  for(const x of [1.42,3.11])p.box(M.darkWood,x,1.29,-1.0,.12,2.17,.69);
  for(let j=0;j<3;j++){
    p.box(M.wheelWood,2.26,.55+j*.66,-1.00,2.04,.09,.76);
    for(let k=0;k<3;k++)p.put(bowl,glaze,[1.69+k*.58,.607+j*.66,-.93],[.52,.57,.52]);
  }
  p.cyl(M.timber,-.28,.55,.93,.39,.67,12,.75);
  const wheel=new Part(root);wheel.root.position.set(-.28,.91,.93);wheel.root.userData.moving=true;
  const petals=(relief:boolean)=>texture(512,256,c=>{
    c.fillStyle=relief?'#959595':'#dfeee4';c.fillRect(0,0,512,256);c.lineCap='round';c.lineJoin='round';
    for(let j=0;j<10;j++){
      const mid=(j+.5)*51.2;
      for(const edge of [1,0]){
        c.strokeStyle=relief?(edge?'#c0c0c0':'#595959'):(edge?'#f1f6d9':'#719783');
        c.lineWidth=edge?3.4:2.5;c.beginPath();c.moveTo(mid,157+edge);
        c.bezierCurveTo(mid-4,144+edge,mid-22,134+edge,mid-22,101+edge);
        c.bezierCurveTo(mid-6,111+edge,mid-5,126+edge,mid,136+edge);
        c.bezierCurveTo(mid+5,126+edge,mid+8,112+edge,mid+22,102+edge);
        c.bezierCurveTo(mid+20,131+edge,mid+6,147+edge,mid,157+edge);c.stroke();
      }
    }
  });
  const carved=new T.MeshStandardMaterial({color:0x87b09c,map:petals(false),bumpMap:petals(true),bumpScale:.014,roughness:.34,metalness:.12});
  wheel.cyl(M.wheelWood,0,.04,0,.59,.10,24);wheel.put(bowl,carved,[0,.10,0],[.83,1,.83]);
  wheel.finish();person(root,'modern',-1.33,.19,1.0,1.05,2);p.finish();return(t:number)=>{wheel.root.rotation.y=t*.71;};
}
function woodPrint(stage:number,cut=false){
  return artMap(c=>{
    c.fillStyle=cut?'#f4e5c0':stage===0?'#5c4035':'#ebd7aa';c.fillRect(8,8,384,384);
    const ink=cut?'#ad342b':stage===0?'#c59059':'#3f3830',red=stage>1?'#c44433':ink,green=stage>2?'#477d68':ink;
    c.strokeStyle=ink;c.lineWidth=9;c.strokeRect(26,26,348,348);
    c.save();c.translate(200,213);
    for(let k=0;k<8;k++){
      c.save();c.rotate(k*tau/8);
      path(c,'M0 -22 Q-41 -47 -23 -90 Q-14 -111 0 -123 Q26 -105 30 -76 Q36 -44 0 -22Z',red,ink,4);
      path(c,'M0 -36 Q-13 -56 -1 -91 Q12 -59 0 -36Z',cut?'#f4e5c0':'#e8bd6a');
      c.restore();
    }
    flower(c,0,0,37,green,red);c.restore();
    for(const x of [60,340])for(const y of [66,335])flower(c,x,y,28,green,red);
  });
}
function printRoom(root:T.Group,cut:boolean){
  const p=new Part(root),prints=cut?[woodPrint(2,true),woodPrint(3,true)]:[woodPrint(0),woodPrint(1),woodPrint(2),woodPrint(3)];
  prints.forEach((mat,i)=>{const x=(i-(prints.length-1)/2)*(cut?2.21:1.36);
    p.put(card,mat,[x,1.70,-2.25],[cut?1.80:1.23,cut?1.80:1.41,1]);});
  table(p,-.30,.31,4.65,1.34,.83);
  if(cut){
    for(let j=-1;j<=1;j++)p.put(card,prints[0],[j*.95,.909,.35],[.73,.73,1],[-Math.PI/2,0,j*.16]);
    for(const s of [-1,1]){p.rod(P.steel,[1.46,.93,.41],[1.22+s*.15,.93,-.08],.029,6);
      p.ball(M.crimson,[1.51+s*.09,.935,.55],[.083,.026,.103]);}
  }else{
    prints.forEach((mat,j)=>p.put(card,mat,[-1.76+j*.91,.906,.31],[.75,.78,1],[-Math.PI/2,0,0]));
    for(let j=0;j<4;j++)p.cyl(dye[j],2.14,.94,-.14+j*.25,.096,.07,12);
  }
  const sheet=new Part(root);sheet.root.name=cut?'团花剪样':'掀纸套印';sheet.root.userData.moving=true;sheet.root.position.set(.44,.915,.67);
  if(cut){
    const sample=artMap(c=>{
      c.translate(200,200);disk(c,0,0,174,'#c13832');c.globalCompositeOperation='destination-out';
      for(let k=0;k<12;k++){c.rotate(tau/12);path(c,'M0 -38 Q-30 -72 0 -110 Q32 -74 0 -38Z','#fff');
        path(c,'M0 -124 Q-21 -138 0 -159 Q20 -140 0 -124Z','#fff');disk(c,29,-111,6,'#fff');}
      disk(c,0,0,13,'#fff');
    });
    sheet.root.position.set(2.27,1.50,-.98);sheet.put(card,sample,[0,-.05,0],[1.41,1.41,1]);
    p.line(M.timber,[[1.41,.22,-1.0],[1.41,2.39,-1.0],[3.06,2.39,-1.0],[3.06,.22,-1.0]],.047);
    for(const x of [1.81,2.70])p.rod(M.brass,[x,2.38,-1],[x,2.07,-1],.013);
  }else{
    for(const side of [-1,1]){p.box(M.brass,.44+side*.50,.931,.68,.13,.044,.045);p.box(M.brass,.44+side*.55,.931,.625,.042,.044,.14);}
    p.box(M.darkWood,.44,.917,.30,.91,.053,.75);
    sheet.put(surface(8,12,(u,v)=>[(u-.5)*.88,.045*v*v,-v*.73]),prints[3]);
    sheet.root.position.y=.955;
    p.cyl(P.ink,1.10,.942,-.15,.135,.065,16);
  }
  sheet.finish();person(root,'modern',-2.42,.19,1.15,1.06,3);p.finish();
  return(t:number)=>{if(cut)sheet.root.rotation.y=.22*Math.sin(t*.78);else sheet.root.rotation.x=.10+1.14*(.5+.5*Math.sin(t*.94))**1.6;};
}
function clayRoom(root:T.Group){
  const p=new Part(root);p.box(P.teal,0,.54,-.79,4.93,.71,1.29);
  p.box(M.brass,0,.93,-.79,5.0,.09,1.36);
  tiger(p,1.48,.99,-.74,.86);
  for(const [j,m] of [P.terracotta,P.ivory].entries()){
    const x=-1.55+j*1.48,z=-.72;p.ball(m,[x,1.34,z],[.40,.36,.30]);p.ball(m,[x,1.67,z+.08],[.36,.32,.25]);
    for(const side of [-1,1]){p.put(new T.ConeGeometry(.10,.24,8),m,[x+side*.24,1.96,z+.07],[1,1,.7],[0,0,-side*.26]);
      p.ball(m,[x+side*.21,1.08,z+.16],[.15,.105,.16]);p.ball(j?P.ink:m,[x+side*.14,1.72,z+.303],[.068,.045,.027]);}
    p.ball(m,[x,1.60,z+.32],[.098,.066,.062]);
  }
  for(const [i,name] of ['泥坯','挂白','彩绘'].entries())plaque(p,name,-1.54+i*1.51,.59,-.127,.72,.23);
  table(p,-.20,1.29,3.97,.73,.69);for(let i=0;i<4;i++)p.cyl(dye[i],-.70+i*.35,.79,1.29,.12,.069,12);
  for(let i=0;i<3;i++)p.rod(M.wheelWood,[.85+i*.12,.78,1.04],[1.04+i*.12,.78,1.55],.022,6);
  const brush=new Part(root);brush.root.name='蘸色勾线';brush.root.userData.moving=true;brush.root.position.set(.39,.82,1.24);
  brush.rod(M.wheelWood,[0,.06,0],[.29,.56,-.07],.022,8);brush.rod(P.ink,[-.03,0,.01],[0,.10,0],.025,8,1.28);brush.finish();
  person(root,'modern',-2.67,.19,.67,1.04,1);p.finish();return(t:number)=>{brush.root.rotation.z=-.20+.27*Math.sin(t*1.55);brush.root.position.y=.81+.12*(.5+.5*Math.cos(t*1.55));};
}
function caveHouse(root:T.Group){
  const p=new Part(root);
  for(let j=-1;j<=1;j++){
    const x=j*2.1;p.box(P.terracotta,x,1.32,-1.20,2.12,2.24,1.34);
    p.box(P.night,x,.85,-.505,1.32,1.28,.048);p.ball(P.night,[x,1.48,-.51],[.66,.66,.046]);
    for(let k=0;k<=12;k++){const a=k*Math.PI/12;p.box(M.limestone,x+.76*Math.cos(a),1.45+.76*Math.sin(a),-.46,.17,.17,.16);}
    for(let k=-2;k<=2;k++)p.box(M.timber,x+k*.22,1.20,-.46,.042,1.33+(2-Math.abs(k))*.1,.058);
    for(let k=0;k<3;k++)p.box(M.timber,x,.78+k*.41,-.46,1.29,.045,.066);
  }
  for(let j=0;j<3;j++){const x=(j-1)*1.5;p.cyl(M.crimson,x,.67,1.04,.31,.78,14);
    for(const s of [-1,1])p.cyl(M.paper,x,.67+s*.40,1.04,.33,.049,14);
    for(let k=0;k<8;k++){const a=k*tau/8;p.rod(M.gold,[x+.31*Math.cos(a),.29,1.04+.31*Math.sin(a)],[x+.31*Math.cos(a+.53),1.04,1.04+.31*Math.sin(a+.53)],.018,5);}
  }
  person(root,'drummer',-1.94,.19,1.12,1.15,1,false);person(root,'drummer',1.91,.19,1.13,1.16,3,false);p.finish();
  const sticks=[-1,1].flatMap(side=>[-1,1].map(hand=>{
    const stick=new Part(root);stick.root.name='窑洞鼓槌'+side+'/'+hand;stick.root.userData.moving=true;stick.root.position.set(side*1.76+hand*.066,1.05,1.07+hand*.055);
    stick.rod(M.crimson,[hand*.019,.13,.112],[hand*.019,.052,.034],.043,9,.78);
    stick.ball(M.skin,[0,.023,.018],[.035,.031,.042]);
    stick.rod(M.wheelWood,[0,0,0],[-side*.23,.045,-.055+hand*.11],.020,7);
    stick.ball(M.crimson,[hand*.045,-.042,-.34],[.038,.038,.038]);stick.finish();return stick.root;
  }));
  return(t:number)=>sticks.forEach((stick,i)=>stick.rotation.z=(i<2?1:-1)*(.18+.65*Math.sin(5.8*t+i*2.23)));
}
export function craftHalls(parent:T.Group){
  const p=new Part(parent),path=floorTiles('#b7a590','#b29c84','#91816f',5);
  // 两翼与后排都接入环廊，地面的碎铜边线标出完整的游览回路。
  for(const [x,z,w,d] of [[0,-5.32,54.5,2.15],[0,16.62,54.5,2.05],[-26.48,5.65,1.7,23.8],[26.48,5.65,1.7,23.8],[0,-14.83,52.5,1.35]]){
    slab(p,x,.040,z,w,d,path);for(const side of [-1,1]){
      if(w>d)p.box(M.brass,x,.05,z+side*d*.49,w,.019,.036);else p.box(M.brass,x+side*w*.49,.05,z,.036,.019,d);}
  }
  const moveShadow=shadowTheatre(room(parent,-20.6,8.98,'华州皮影',P.teal,9.0));
  const moveWheel=pottery(room(parent,21.0,10.4,'耀州青瓷',P.teal,9.1));
  const paintTiger=clayRoom(room(parent,-20.4,-8.98,'凤翔泥塑',P.fabric));
  const liftPrint=printRoom(room(parent,-10.0,-10.65,'凤翔木版年画',P.teal),false);
  const beat=caveHouse(room(parent,.30,-10.85,'陕北窑洞 · 腰鼓',P.terracotta,8.2));
  const paperCut=printRoom(room(parent,10.7,-10.57,'陕北剪纸',P.fabric),true);
  // 汉中茶席以焙笼、茶罐、白瓷盖碗和分茶长案组成。
  const tea=room(parent,21.04,-8.92,'汉中茶席',P.teal),q=new Part(tea);
  const teaColor=material(0xa57239,.36),teaLevel=.896,teaGlaze=material(0x78a995,.45,.08);
  const serving=new Part(tea);serving.root.name='本次接茶的中盏';serving.root.userData.moving=true;
  serving.put(bowl,P.ivory,[0,0,0],[.24,.26,.24]);serving.finish();
  const brew=new T.Mesh(new T.CylinderGeometry(1,1,.002,32),teaColor);serving.root.add(brew);
  table(q,0,.26,5.21,1.34);for(let j=0;j<6;j++){
    if(j!==3){
      q.put(bowl,P.ivory,[-1.94+j*.76,.786,.50],[.24,.26,.24]);q.cyl(teaColor,-1.94+j*.76,teaLevel,.50,.101,.010,24);
    }
    q.cyl(M.wheelWood,-1.96+j*.76,.87,-.11,.16,.16,10);q.cyl(P.moss,-1.96+j*.76,.97,-.11,.135,.044,10);
  }
  for(const x of [-1.65,.0,1.65]){
    q.cyl(M.timber,x,.55,-1.15,.53,.68,14);q.cyl(M.wheelWood,x,.91,-1.15,.62,.13,20);
    for(let j=0;j<9;j++)q.rod(M.brass,[x-.37+j*.093,.986,-1.47],[x-.37+j*.093,.986,-.82],.014,5);
  }
  const pour=new Part(tea);pour.root.name='汉中分茶壶';pour.root.userData.moving=true;pour.root.position.set(.54,1.13,.463);pour.root.scale.setScalar(.70);
  pour.ball(teaGlaze,[0,.055,0],[.177,.135,.153]);pour.cyl(P.ivory,0,.177,0,.113,.026,16);
  pour.ball(teaGlaze,[0,.207,0],[.033,.025,.033]);pour.rod(teaGlaze,[-.120,.09,0],[-.256,.15,.042],.052,10,.54);
  pour.line(teaGlaze,[[.138,.117,0],[.222,.142,0],[.244,.055,0],[.145,.017,0]],.022,8);
  pour.finish();
  const teaJet=new Part(tea);teaJet.root.name='分茶茶流';teaJet.root.userData.moving=true;teaJet.cyl(teaColor,0,-.5,0,.007,1,8);teaJet.finish();
  const server=shopWorker(tea,'分茶茶人',.72,.12,.03,1.51);
  const grip=new T.Vector3();q.finish();
  const spout=new T.Vector3(),cupEdge=new T.Vector3(),smooth=T.MathUtils.smoothstep;
  function serveTea(t:number,camera:T.Camera){
    const beat=((t%8.4)+8.4)%8.4,f=(1-Math.cos(Math.min(beat*1.35,Math.PI*2)))*.5;
    pour.root.rotation.z=.14+.76*f;pour.root.position.y=1.13+.064*f;
    pour.root.updateMatrix();
    spout.set(-.256,.15,.042).applyMatrix4(pour.root.matrix);
    grip.set(.211,.106,.004).applyMatrix4(pour.root.matrix);
    // 注满后留杯展示，品一口再放回空盏。两旁的杯始终留在原位。
    const lift=smooth(beat,5.53,6.35)*(1-smooth(beat,7.12,7.91)),sip=smooth(beat,6.30,6.68)*(1-smooth(beat,6.98,7.30));
    const fill=smooth(beat,1.18,3.46)*(1-smooth(beat,6.54,7.05));
    const level=.038+.071*fill,radius=.030+.074*Math.sqrt(fill);
    serving.root.position.set(.34+.425*lift+.18*Math.sin(Math.PI*lift),.786+.486*lift,.50-.40*lift);
    serving.root.rotation.z=-.23*sip;serving.root.updateMatrix();
    brew.visible=fill>.009;brew.position.y=level;brew.scale.set(radius,1,radius);
    brew.rotation.z=.22*sip;
    cupEdge.set(-.073+.144*lift,.065,.018).applyMatrix4(serving.root.matrix);
    grip.lerp(cupEdge,smooth(beat,5.08,5.49)*(1-smooth(beat,7.92,8.35)));
    server(camera,grip);
    teaJet.root.position.copy(spout);teaJet.root.scale.y=Math.max(.01,spout.y-serving.root.position.y-level);teaJet.root.visible=f>.51;
  }
  // 侧厅串联三秦地貌沙盘和碑林拓印台，绕到展柜两侧也有独立的观看内容。
  const model=new Part(parent);model.root.position.set(-20.58,0,.39);
  model.box(M.darkWood,0,.42,0,6.64,.82,3.59);model.box(M.brass,0,.86,0,6.71,.075,3.65);
  model.box(P.teal,0,.94,0,6.51,.095,3.48);
  // 各地貌共用一张地表，沟、田和水都按同一高程贴地。
  const wei=(x:number)=>.12+.19*Math.sin(2.9*x+.2);
  const han=(x:number)=>.39+.25*Math.sin(2.55*x+.45);
  const gully=(x:number)=>-.22+.23*Math.sin(2.7*x);
  const {smoothstep,lerp}=T.MathUtils;
  const peaks=[[.91,-.71,.64],[1.43,-.31,.94],[1.85,.03,.79],[2.23,-.33,1.08],[2.78,-.81,.76],[2.58,.97,.62],[1.54,1.15,.43]];
  const branches=[[-2.94,1],[-2.53,-1],[-2.15,1],[-1.72,-1],[-1.37,1]];
  function terrain(x:number,z:number){
    const edge=.34+.66*smoothstep(1.63-Math.abs(z),0,.28);
    const trunk=gully(x);
    let bank=Math.abs(z-trunk);
    for(const [head,sign] of branches){
      const run=(z-trunk)*sign;
      if(run>0)bank=Math.min(bank,Math.hypot(x-head-.32*run-.069*Math.sin(3*run),Math.max(0,run-1.23))*.94);
    }
    const plateau=(.084+.59*Math.min(1,bank/.27)**.68)*(.86+.14*Math.cos(3.3*x+z));
    const plain=.024+.051*smoothstep(Math.abs(z-wei(x)),.09,.82)+.012*Math.cos(2*x-z);
    let crest=0;for(const [cx,cz,h] of peaks)crest=Math.max(crest,h-.84*Math.abs(x-cx)-.70*Math.abs(z-cz));
    const south=.025+smoothstep(Math.abs(z-han(x)),.072,.36)*Math.max(.052,crest+.031*Math.sin(9*x+z)*Math.sin(8*z));
    return 1.018+edge*lerp(lerp(plateau,plain,smoothstep(x+.20*Math.sin(2*z),-1.29,-.66)),south,smoothstep(x-.22*Math.cos(3*z),.36,1.03));
  }
  const relief=surface(130,78,(u,v)=>{const x=(u-.5)*6.24,z=(v-.5)*3.22;return [x,terrain(x,z),z];},true);
  const loess=new T.Color(0xb08a5e),silt=new T.Color(0xc0ad78),soil=new T.Color(0x929e68),pine=new T.Color(0x526f59);
  const colors:number[]=[],c=new T.Color(),vertices=relief.getAttribute('position');
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),z=vertices.getZ(i),y=vertices.getY(i);
    c.copy(loess).lerp(silt,.3+.45*smoothstep(y,1.04,1.63)).lerp(soil,smoothstep(x+.20*Math.sin(2*z),-1.31,-.65));
    c.lerp(pine,smoothstep(x-.24*Math.cos(2.9*z),.28,1.23)*(.83+.17*smoothstep(y,1.09,1.87)));
    c.multiplyScalar(.97+.032*Math.sin(x*13+z*6)*Math.cos(z*15-x*3));colors.push(c.r,c.g,c.b);
  }
  relief.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  model.put(relief,new T.MeshStandardMaterial({vertexColors:true,roughness:.96}));
  // 装饰沿实际三角面插值。沟底较窄，直接再采理想高程会埋到两顶点之间。
  function groundAt(x:number,z:number){
    const u=(x/6.24+.5)*130,v=(z/3.22+.5)*78;
    const i=Math.max(0,Math.min(129,Math.floor(u))),j=Math.max(0,Math.min(77,Math.floor(v)));
    const a=j*131+i,du=u-i,dv=v-j;
    if(du+dv<=1)return vertices.getY(a)*(1-du-dv)+vertices.getY(a+1)*du+vertices.getY(a+131)*dv;
    return vertices.getY(a+132)*(du+dv-1)+vertices.getY(a+1)*(1-dv)+vertices.getY(a+131)*(1-du);
  }
  const crops=[material(0xa9ab72),material(0x90975f),material(0xb7a66a),material(0x82976b)];
  for(const side of [-1,1])for(let k=0;k<8;k++){
    const start=-1.0+k*.217+.025*Math.sin(k*2+side),width=.177+.033*Math.sin(k*.9);
    const reach=.45+.65*Math.sin(Math.PI*(k+.7)/8.5);
    for(let j=0;j<2;j++)model.put(surface(12,13,(u,v)=>{
      const bank=.13+(j*.48+.43*v)*reach;
      const x=start+u*width+side*bank*(.12+.08*Math.sin(k*.7))+.023*Math.sin(v*2.2+k);
      const z=wei(x)+side*bank;
      return [x,groundAt(x,z)+.011,z];
    },side>0),crops[(k*3+j+(side>0?1:0))%4]);
  }
  const current=material(0x5b8e88,.68),runoff=material(0x85948a,.92);
  function channel(x0:number,x1:number,course:(x:number)=>number,halfWidth:number,m:T.Material){
    model.put(surface(180,4,(u,v)=>{
      const taper=.26+.74*Math.min(smoothstep(u,0,.08),smoothstep(1-u,0,.08));
      const x=lerp(x0,x1,u),z=course(x)+(v-.5)*2*halfWidth*taper*(.86+.20*Math.sin(u*12));
      return [x,groundAt(x,z)+.012,z];
    },true),m);
  }
  channel(-1.09,.95,wei,.043,current);channel(.71,3.09,han,.035,current);
  channel(-3.10,-1.14,gully,.018,runoff);
  for(const [head,sign] of branches){
    model.put(surface(88,2,(u,v)=>{
      const x=head+.32*u+.069*Math.sin(3*u)+(v-.5)*.019*(1-.6*u),z=gully(x)+sign*u;
      return [x,groundAt(x,z)+.012,z];
    },sign<0),runoff);
  }
  for(const [xx,zz,label,y] of [[-2.38,-.89,'陕北',1.87],[-.18,-1.12,'关中',1.43],[2.11,-1.07,'陕南',1.84]] as [number,number,string,number][]){
    model.cyl(M.brass,xx,y-.23,zz,.018,.48,6);plaque(model,label,xx,y,zz,.53,.18);}
  plaque(model,'三秦山川',0,.57,1.83,1.78,.34);model.finish();
  for(let j=-1;j<=1;j++){
    const xx=21+j*1.54;p.box(M.limestone,xx,.29,.41,1.23,.54,.98);
    p.box(P.night,xx,1.41,.30,.91,1.92,.36);p.ball(P.night,[xx,2.34,.30],[.456,.22,.178]);
    const ink=sign(['長安','碑林','古刻'][j+1],'#314247','#c3c1aa',.52);
    p.put(card,ink,[xx,1.57,.497],[.59,1.20,1]);
  }
  table(p,21.0,2.04,4.53,1.0);for(let j=-1;j<=1;j++){
    const page=j<0?P.ivory:sign(j===0?'長':'長 安',j===0?'#827d72':'#3e4140','#eee3c8',.87);
    if(j===1)p.put(surface(12,12,(u,v)=>[21.0+j*.88+(u-.5)*.67,.798+.131*Math.max(0,u+v-1.12)**2,2.02+(v-.5)*.76],true),page);
    else p.put(card,page,[21.0+j*.88,.796,2.02],[.67,.76,1],[-Math.PI/2,0,0]);p.ball(P.ink,[21.25+j*.88,.88,2.18],[.11,.083,.093]);
  }
  for(const [xx,zz] of [[-20.6,2.94],[20.3,3.33]])person(parent,'modern',xx,.04,zz,1.0,4);
  for(const [xx,zz] of [[-16.65,3.0],[16.7,-2.34],[-6.05,-4.83],[7.0,-4.83]]){
    const badge=new Part(parent);badge.root.position.set(xx,.049,zz);
    for(let n=0;n<12;n++){const a=n*tau/12;badge.put(card,n%2?M.brass:M.jade,[.58*Math.sin(a),0,.58*Math.cos(a)],[.24,.36,1],[-Math.PI/2,0,a]);}
    badge.finish();
  }
  for(const [x,z,n] of [[-21.0,13.12,3],[19.3,14.25,3],[-20.4,-4.82,3],[-9.5,-6.35,2],[.51,-6.92,3],[10.5,-6.55,3],[20.5,-4.73,2],[-25,3.3,2],[25.7,.0,2]]){
    for(let j=0;j<n;j++){
      const v=(j+Math.floor(Math.abs(x)))%6,xx=x+j*.67,zz=z+(j%2)*.34;
      if(j===0)stroll(parent,'modern',xx,.052,zz,xx+(Math.abs(x)>24?0:1.56),zz+(Math.abs(x)>24?1.70:0),1,v);
      else person(parent,'modern',xx,.052,zz,1,v);
    }
  }
  for(const x of [-25.6,-15.2,15.3,25.6])for(const z of [-15.5,-4.78,15.26])postLamp(p,x,.04,z,1.46);
  p.finish();return(t:number,camera:T.Camera)=>{moveWheel(t);moveShadow(t);paintTiger(t);liftPrint(t);paperCut(t);beat(t);serveTea(t,camera);};
}
