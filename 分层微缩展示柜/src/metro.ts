import * as T from 'three';
import { Part,card,texture,tau,surface } from './craft';
import { M,slab } from './materials';
import { P,plaque,material,luminous,sign,tierDeck,floorTiles } from './display';
import { routes,trainAt } from './traffic';
import { person } from './people';
import { halfW,halfD } from './plan';
import { stationHall } from './station-hall';

const carBody=material(0xd6dbd0,.40,.33),blackGlass=material(0x243e49,.21,.54), interior=luminous(0xd6bc8a,.36);
function carriage(p:Part,x:number,length:number,color:T.Material,front:boolean,tail:boolean,kind:number){
  p.box(P.charcoal,x,.37,0,length-.08,.20,.84);
  // 客室截面在车顶收圆，端部逐渐收分，保留窄而倾斜的司机窗。
  const shell=[[.44,-.438],[.44,.438],[.50,.489],[.66,.511],[1.015,.511],[1.11,.486],[1.187,.418],[1.227,.310],[1.227,-.310],[1.187,-.418],[1.11,-.486],[1.015,-.511],[.66,-.511],[.50,-.489],[.44,-.438]];
  p.put(surface(16,shell.length-1,(u,v)=>{
    const idx=Math.min(shell.length-2,Math.floor(v*(shell.length-1))),f=v*(shell.length-1)-idx;
    const y=T.MathUtils.lerp(shell[idx][0],shell[idx+1][0],f),z=T.MathUtils.lerp(shell[idx][1],shell[idx+1][1],f);
    const cap=Math.max(0,(Math.abs(u-.5)-.34)/.16)**2;
    return[x+(u-.5)*length,y-.047*cap,z*(1-.105*cap)];
  }),carBody);
  for(const side of [-1,1]){
    const xx=x+side*length*.218;
    p.box(P.steel,xx,1.243,0,length*.294,.079,.48);
    for(let j=-3;j<=3;j++)p.box(P.tile,xx+j*.037,1.286,0,.014,.008,.38);
  }
  for(const side of [-1,1]){
    const z=side*.512;
    p.box(color,x,.602,z,length-.19,.083,.027);
    p.box(P.steel,x,.542,z,length-.20,.021,.021);
    for(const ax of [-1,1])p.box(P.steel,x+ax*length*.32,.342,z*.82,.35,.042,.025);
    p.box(P.ink,x,.960,z,length-.22,.27,.025);
    const windows=kind===2?4:5;
    for(let j=0;j<windows;j++){
      const xx=x+(j-(windows-1)*.5)*(length-.33)/windows,ww=(length-.33)/windows-.034;
      p.box(j%3===1?interior:blackGlass,xx,.975,z+side*.016,ww,.235,.024);
      if(j%2===1){for(const k of [-1,1])p.box(P.steel,xx+k*ww*.50,.834,z+side*.029,.015,.53,.021);
        p.box(P.charcoal,xx,.828,z+side*.031,.020,.56,.024);
        p.box(M.brass,xx+.051,.801,z+side*.036,.036,.027,.021);}
    }
    for(const s of [-1,1])p.put(new T.CylinderGeometry(.155,.155,.065,12).rotateX(Math.PI/2),P.charcoal,[x+s*length*.32,.275,z*.76]);
  }
  for(const tip of [-1,1]){
    const xx=x+tip*length*.50;
    if((tip<0&&!tail)||(tip>0&&!front)){p.box(P.charcoal,xx,.78,0,.039,.67,.80);continue;}
    p.box(carBody,xx,.77,0,.046,.65,.858);
    p.put(surface(8,3,(u,v)=>[xx+tip*(.076-.074*v),.82+v*.296,(u-.5)*(.818-.092*v)]),blackGlass);
    p.box(blackGlass,xx+tip*.045,.973,0,.045,.240,.753);
    p.box(color,xx+tip*.038,.69,0,.05,.115,.842);
    p.box(P.honey,xx+tip*.055,1.128,0,.020,.039,.27);
    for(const s of [-1,1]){p.box(P.cream,xx+tip*.074,.745,s*.316,.027,.051,.146);p.box(P.ink,xx+tip*.037,.50,s*.26,.041,.047,.19);}
  }
}
function transitMap(){
  const tex=texture(512,256,c=>{
    c.fillStyle='#dfd8c3';c.fillRect(0,0,512,256);
    c.textAlign='left';c.fillStyle='#27454a';c.font='600 31px "Microsoft YaHei",sans-serif';c.fillText('钟楼站',23,41);
    c.font='15px Arial';c.fillText('ZHONGLOU',140,40);
    c.lineWidth=8;c.lineCap='round';
    for(const [h,color] of [[105,'#b96c4b'],[174,'#399482']] as const){
      c.strokeStyle=color;c.beginPath();c.moveTo(40,h+12);c.lineTo(118,h);c.lineTo(420,h);c.lineTo(475,h-15);c.stroke();
      for(const x of [90,159,223,284,345,406]){c.beginPath();c.arc(x,h,5.5,0,tau);c.fillStyle='#e6decd';c.fill();c.strokeStyle=color;c.lineWidth=2;c.stroke();}c.lineWidth=8;
    }
    c.strokeStyle='#6487ad';c.beginPath();c.moveTo(284,66);c.lineTo(284,222);c.stroke();
    for(const y of [105,174]){c.beginPath();c.arc(284,y,10,0,tau);c.fillStyle='#f5ddb1';c.fill();c.lineWidth=3;c.strokeStyle='#444e4d';c.stroke();}
    c.fillStyle='#24464b';c.font='bold 19px Microsoft YaHei';
    c.fillText('东行 →',390,88);c.fillText('← 西行',47,160);c.fillText('纵贯 ↓',303,217);
    c.font='15px Microsoft YaHei';c.fillText('沙盘线路演绎',24,232);
    c.fillStyle='#465858';c.font='14px Microsoft YaHei';c.fillText('交会',231,142);
  });return new T.MeshStandardMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.32});
}
function platform(p:Part,x:number,z:number,w:number,d:number){
  p.box(P.charcoal,x,.145,z,w,.29,d);
  p.box(P.chalk,x,.314,z,w+.022,.066,d+.022);
  if(w>1&&d>.50)slab(p,x,.351,z,w-.04,d-.04,floorTiles('#adb2a9','#a1aba8','#788381',5));
}
export function buildMetro(parent:T.Group){
  const p=new Part(parent);tierDeck(p,0,2);
  slab(p,0,.014,0,2*halfW-.02,2*halfD-.02,floorTiles('#536169','#596469','#3e4c54',7));
  const wallX=1.43;
  for(const [lo,hi] of [[-halfW+.12,wallX-.94],[wallX+.94,halfW-.12]]){
    const x=(lo+hi)/2,w=hi-lo;
    for(const [a,b] of [[-halfD+.12,routes[1].z-.88],[routes[1].z+.90,routes[0].z-.92],[routes[0].z+.94,halfD-.12]])platform(p,x,(a+b)/2,w,b-a);
    for(const z of [routes[1].z-.98,routes[1].z+.99,routes[0].z-1.03,routes[0].z+1.05]){
      p.box(M.amber,x,.362,z,w,.016,.082);
      for(let j=0;j<Math.floor(w/.24);j++)p.box(P.terracotta,x-w/2+.13+j*.24,.372,z,.075,.017,.057);
    }
  }
  const steel=material(0xa8b0ac,.36,.70);
  for(const route of routes){
    const track=new Part(parent);track.root.position.set(route.vertical?wallX:0,0,route.vertical?0:route.z);
    track.root.rotation.y=route.vertical?-Math.PI/2:0;const len=2*route.limit;
    for(const s of [-1,1])track.box(steel,0,.149,s*.38,len,.105,.085);
    for(let n=0;n<Math.floor(len/.48);n++)track.box(P.charcoal,-len/2+.18+n*.48,.065,0,.13,.072,1.13);
    for(const s of [-1,1]){
      const at=s*(len/2-.73);
      track.box(P.charcoal,at,.22,.77,.30,.44,.25);
      track.box(luminous(route.color),at,.49,.77,.19,.12,.19);
    }
    track.finish();
    if(!route.vertical){
      for(const s of [-1,1]){
        const x=s*(halfW-.49);
        for(const side of [-1,1])p.box(P.charcoal,x,.81,route.z+side*.84,.68,1.61,.23);
        p.box(P.charcoal,x,1.63,route.z,.76,.20,1.85);p.box(luminous(route.color),x-s*.397,1.57,route.z,.031,.055,1.76);
      }
    }
  }
  const map=transitMap();
  for(const [x,z] of [[-8.91,.02],[6.9,.20],[-4.9,-7.80],[10.60,-7.8]]){
    for(const s of [-1,1])p.box(P.steel,x+s*.54,.93,z,.055,1.19,.07);
    p.box(P.charcoal,x,1.47,z,1.52,.83,.12);p.put(card,map,[x,1.47,z+.068],[1.42,.72,1]);
  }
  for(const x of [-11.68,-5.29,6.03,10.98])for(const z of [-8.18,.64]){
    p.box(P.tile,x,1.77,z,.30,2.86,.33);p.box(P.teal,x,1.60,z,.325,.36,.35);
    p.box(P.cream,x,3.16,z,1.42,.08,.31);
  }
  const directions:T.Mesh<T.PlaneGeometry,T.MeshStandardMaterial>[]=[];
  const east=sign('东行    →','#243d46','#ffe1a6',4.5),west=sign('←    西行','#243d46','#ffe1a6',4.5);
  for(const [x,z] of [[-8.48,9.45],[8.52,-7.71]]){
    p.box(P.charcoal,x,2.90,z,5.75,.16,.29);p.box(P.cream,x,2.802,z,5.53,.04,.177);
    for(const side of [-1,1])p.rod(P.steel,[x+side*2.62,2.94,z],[x+side*2.91,3.17,z],.032,7);
    p.box(M.brass,x,2.61,z+.14,1.60,.39,.061);
    const board=new T.Mesh(new T.PlaneGeometry(1.53,.34),z>0?east:west);board.userData.moving=true;
    board.position.set(x,2.61,z+.177);parent.add(board);directions.push(board);
  }
  for(const x of [-12.80,-7.51,5.23,9.50]){
    for(let i=0;i<3;i++)p.box(P.ivory,x+i*.14,.369,5.14,.075,.009,.22);
  }
  const mapWall=sign('钟楼站  ZHONGLOU','#234845','#f6e0a7',7.5);
  for(const x of [-8.2,7.3]){
    p.box(P.tile,x,1.41,-17.88,12.14,2.45,.20);
    for(let k=-4;k<=4;k++)p.box(P.steel,x+k*1.30,1.38,-17.766,.025,2.32,.018);
    p.box(P.teal,x,1.31,-17.75,12.08,.50,.025);
    p.put(card,mapWall,[x,1.52,-17.718],[3.65,.53,1]);
    p.box(P.cream,x,2.63,-17.77,11.96,.064,.19);
  }
  for(const [x,z] of [[-8.54,6.86],[-3.43,.74],[6.89,6.92],[8.91,-6.42]]){
    for(const side of [-1,1]){
      p.box(P.steel,x+side*.83,.84,z,.052,.23,.050);p.box(P.steel,x+side*.83,.947,z,.065,.055,.32);
    }
    p.box(P.teal,x,.66,z,1.83,.12,.46);p.box(P.teal,x,.87,z-.19,1.83,.42,.09);
    for(const s of [-1,1])p.box(P.steel,x+s*.60,.50,z,.09,.31,.33);
  }
  for(let i=0;i<3;i++){
    const x=10.02+i*.76,z=6.33;
    p.box(P.ink,x,.93,z,.30,1.12,.95);p.box(P.steel,x,1.47,z,.32,.12,1.0);
    p.box(P.ink,x,1.544,z+.26,.205,.027,.253);
    p.box(i===1?M.crimson:P.jade,x,1.55,z+.28,.16,.039,.20);
    p.box(P.glass,x-.22,1.01,z,.17,.44,.043);p.box(P.glass,x+.22,1.01,z,.17,.44,.043);
    plaque(p,i===1?'×':'↓',x,1.26,z+.486,.18,.17,i===1?'#743d38':'#215c4b','#e4fada');
  }
  for(const x of [-12.37,-11.54]){
    p.box(P.teal,x,1.14,-6.02,.77,1.57,.57);p.box(P.glass,x,1.32,-5.721,.59,.69,.027);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){const xx=x+(j-1)*.15, yy=1.12+i*.20;
      p.cyl([P.jade,M.amber,P.fabric][(i+j)%3],xx,yy,-5.685,.043,.118,8);
      p.cyl(P.chalk,xx,yy+.067,-5.685,.030,.027,8);p.box(P.chalk,xx,yy,-5.645,.047,.039,.014);}
    for(let row=0;row<3;row++)p.box(P.steel,x,1.057+row*.20,-5.665,.58,.022,.067);
    p.box(P.ink,x+.26,.918,-5.685,.095,.16,.034);p.box(P.jade,x+.26,.955,-5.66,.056,.037,.015);
    p.box(P.ink,x,.70,-5.69,.41,.13,.025);
  }
  for(const [x,z,n] of [[-10.53,5.97,2],[-6.94,6.02,3],[5.14,6.30,2],[-5.82,-.87,3],[7.2,-1.23,3],[-7.64,-5.1,2],[5.19,-5.21,2],[11.32,7.68,2],[-2.14,7.49,1],[-12.24,-6.72,1]]){
    for(let i=0;i<n;i++)person(parent,i%2?'modern':'commuter',x+i*.53,.365,z+(i%2)*.33,.90,(i+Math.floor(Math.abs(x)))%6);
  }
  plaque(p,'钟 楼 站',-2.89,1.95,7.66,2.78,.46,'#204b4b','#f4e5bd');
  for(const s of [-1,1])p.box(P.steel,-2.89+s*1.27,1.11,7.61,.062,1.52,.073);
  const lights=routes.map(route=>{
    const xx=route.vertical?2.37:-.56,zz=route.vertical?-4.58:route.z-.79;
    p.cyl(P.steel,xx,.59,zz,.039,1.14,8);p.box(P.ink,xx,1.12,zz,.22,.38,.17);
    const l=new T.Mesh(new T.SphereGeometry(.072,9,6),P.jade);l.userData.moving=true;l.position.set(xx,1.14,zz+.104);parent.add(l);return l;
  });
  const clock=stationHall(parent,p);p.finish();
  // 裁切只用于车辆，四个面在世界坐标固定；拆解时只沿 y 轴平移。
  const clipPlanes=[new T.Plane(new T.Vector3(1,0,0),halfW),new T.Plane(new T.Vector3(-1,0,0),halfW),
    new T.Plane(new T.Vector3(0,0,1),halfD),new T.Plane(new T.Vector3(0,0,-1),halfD)];
  const clipped=new Map<T.Material,T.Material>();
  // 冷白顶灯下的软接触影随每节车移动，与窗带共用四个世界裁面。
  const contactShadow=new T.MeshBasicMaterial({color:0x101925,transparent:true,depthWrite:false,opacity:.51,
    alphaMap:texture(96,64,c=>{const w=96,h=64;
      const img=c.createImageData(w,h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const dist=Math.min((x+.5)/9,(w-x-.5)/9,(y+.5)/12,(h-y-.5)/12),k=(y*w+x)*4;
        img.data[k]=img.data[k+1]=img.data[k+2]=Math.round(255*T.MathUtils.smoothstep(dist,0,1));img.data[k+3]=255;
      }c.putImageData(img,0,0);
    })});
  const trains=routes.map((route,index)=>{
    const c=new Part(parent),color=luminous(route.color,.19);
    for(let j=0;j<route.count;j++){
      const cx=(j-(route.count-1)/2)*(route.car+.125);
      carriage(c,cx,route.car,color,j===route.count-1,j===0,index);
      c.put(card,contactShadow,[cx,.207,0],[route.car+.08,1.18,1],[-Math.PI/2,0,0]);
      if(j>0)c.box(P.charcoal,cx-route.car*.5-.062,.77,0,.13,.47,.73);
    }
    c.finish();c.root.userData.moving=true;c.root.name='列车'+(index+1);
    c.root.traverse(o=>{if(o instanceof T.Mesh){const m=o.material as T.Material;
      if(!clipped.has(m)){const copy=m.clone();copy.clippingPlanes=clipPlanes;copy.clipShadows=true;clipped.set(m,copy);}
      o.material=clipped.get(m)!;o.userData.trainBody=true;
    }});return c.root;
  });
  return(t:number)=>{clock(t);const states=routes.map((r,i)=>{
    const v=trainAt(i,t);trains[i].position.set(r.vertical?r.x:v.along,0,r.vertical?v.along:r.z);trains[i].rotation.y=r.vertical?-Math.PI/2:r.direction<0?Math.PI:0;trains[i].visible=v.visible;
    lights[i].material=v.active?P.jade:M.crimson;
    if(i<2)directions[i].material=v.direction>0?east:west;
    return v;});
    return states;
  };
}
