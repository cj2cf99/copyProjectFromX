import * as T from 'three';
import { rng, texture, tau } from './craft';

function standard(color: T.ColorRepresentation, roughness=.72, metalness=0) {
  return new T.MeshStandardMaterial({color, roughness, metalness});
}
function painted(map: T.Texture, glow=0) {
  return new T.MeshStandardMaterial({map, emissiveMap:glow ? map : null, emissive:glow ? 0xffffff : 0,
    emissiveIntensity:glow, roughness:.79, side:T.DoubleSide});
}
export const snowLevel = { value:0 };
export const snowFloor = { value:-.8 };
function snow(m: T.MeshStandardMaterial) {
  m.onBeforeCompile = shader=>{
    shader.uniforms.uSnow=snowLevel;shader.uniforms.uSnowFloor=snowFloor;
    shader.vertexShader='varying float vUp; varying vec3 vPlace;\n'+shader.vertexShader
      .replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
        vUp=dot(normalize(transformedNormal), normalize(mat3(viewMatrix)*vec3(0.,1.,0.)));
        vec4 place=vec4(position,1.);
        #ifdef USE_INSTANCING
          place=instanceMatrix*place;
        #endif
        vPlace=(modelMatrix*place).xyz;`);
    shader.fragmentShader='uniform float uSnow; uniform float uSnowFloor; varying float vUp; varying vec3 vPlace;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        if(uSnow>0.0){
        float fleck=sin(vPlace.x*19.+cos(vPlace.z*17.))*cos(vPlace.z*26.+vPlace.y*9.);
        float cover=uSnow*step(uSnowFloor,vPlace.y)*smoothstep(.12,.73,vUp+.12*fleck);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.67,.70)+.045*fleck,cover*.93);}`);
  };
  return m;
}
function grain(c: CanvasRenderingContext2D,w:number,h:number,n:number,seed:number) {
  const r=rng(seed);
  for(let i=0;i<n;i++) {
    c.fillStyle=r()>.5?'rgba(246,221,170,.09)':'rgba(30,17,16,.10)';
    c.fillRect(r()*w,r()*h,1+r()*2,1);
  }
}
const woodMap=texture(256,128,c=>{
  c.fillStyle='#ebc29e'; c.fillRect(0,0,256,128); const r=rng(14);
  for(let i=0;i<380;i++) {
    const y=r()*128, x=r()*256;
    c.strokeStyle=r()>.5?'rgba(87,39,24,.14)':'rgba(255,221,167,.21)'; c.lineWidth=.35+r()*.7;
    c.beginPath(); c.moveTo(x-80,y); c.bezierCurveTo(x-25,y-3,x+10,y+3,x+70+r()*64,y); c.stroke();
  }
});
function timber(color:number) { const m=standard(color,.72,.04);m.map=woodMap;return m; }
const stoneMap=texture(384,192,c=>{
  const r=rng(86);
  c.fillStyle='#696c67';c.fillRect(0,0,384,192);
  for(let row=-1;row<5;row++) for(let col=-1;col<5;col++){
    const x=col*96+(row%2)*48,y=row*48,light=63+r()*12;
    c.fillStyle='hsl(42 9% '+light+'%)';c.fillRect(x+1,y+1,94,46);
    c.fillStyle='rgba(255,245,210,.3)';c.fillRect(x+2,y+2,93,1.3);
    c.fillStyle='rgba(64,59,54,.23)';c.fillRect(x+2,y+45,93,1.4);
  } grain(c,384,192,4900,200);
});
const silkMap=texture(256,320,c=>{
  const g=c.createRadialGradient(129,163,6,120,155,199);
  g.addColorStop(0,'#ffd17c'); g.addColorStop(.49,'#f5a44b');g.addColorStop(1,'#9e3d23');
  c.fillStyle=g;c.fillRect(0,0,256,320);grain(c,256,320,6300,894);
  c.lineWidth=1;
  for(let x=2;x<256;x+=4) {c.strokeStyle='rgba(94,40,24,.12)';c.beginPath();c.moveTo(x,0);c.lineTo(x,320);c.stroke();}
  c.strokeStyle='#a15229';c.lineWidth=3;c.strokeRect(10,12,236,296);c.strokeRect(16,19,224,282);
  c.save();c.translate(128,156);c.strokeStyle='rgba(138,56,30,.65)';c.lineWidth=2.2;
  for(let i=0;i<8;i++){
    c.save();c.rotate(i*Math.PI/4);
    c.beginPath();c.moveTo(0,-12);c.bezierCurveTo(-32,-35,-14,-54,0,-68);c.bezierCurveTo(14,-52,32,-35,0,-12);c.stroke();
    c.beginPath();c.arc(0,-36,6,0,tau);c.stroke();c.restore();
  }
  c.beginPath();c.arc(0,0,13,0,tau);c.stroke();c.restore();
  c.strokeStyle='rgba(142,59,28,.5)';c.lineWidth=2.8;
  for(const y of [46,271]) for(let x=-3;x<300;x+=65){
    c.beginPath();c.moveTo(x-20,y+8);c.bezierCurveTo(x+4,y+8,x+8,y-17,x+27,y-9);
    c.bezierCurveTo(x+41,y-1,x+20,y+11,x+18,y+2);c.bezierCurveTo(x+18,y-6,x+27,y-5,x+27,y);c.stroke();
  }
});
const friezeMap=texture(256,54,c=>{
  c.fillStyle='#274d4e';c.fillRect(0,0,256,54);
  for(const y of [3,49]){c.fillStyle='#c68947';c.fillRect(0,y,256,2);}
  c.strokeStyle='#dfb16c';c.lineWidth=2.4;
  for(let x=-16;x<=272;x+=32){
    c.beginPath();c.moveTo(x-14,38);c.lineTo(x,13);c.lineTo(x+14,38);c.lineTo(x+2,32);
    c.lineTo(x,26);c.lineTo(x-2,32);c.closePath();c.stroke();
  }
});
const lanternMap=texture(128,128,c=>{
  const g=c.createLinearGradient(0,0,0,128);
  g.addColorStop(0,'#75171c');g.addColorStop(.18,'#c33325');g.addColorStop(.51,'#f77833');
  g.addColorStop(.8,'#c84428');g.addColorStop(1,'#7f2222');c.fillStyle=g;c.fillRect(0,0,128,128);
  for(let x=0;x<128;x+=8) {c.fillStyle='rgba(96,29,20,.27)';c.fillRect(x,0,1.4,128);}
  c.strokeStyle='rgba(255,200,104,.52)';c.lineWidth=1.8;
  for(const y of [17,104]){c.beginPath();c.moveTo(0,y);c.lineTo(128,y);c.stroke();}
});
const blossomMap=texture(128,128,c=>{
  const r=rng(919);c.lineCap='round';
  for(let i=0;i<14;i++){
    const x=12+r()*101,y=14+r()*98,rr=5.7+r()*6;
    c.strokeStyle='rgba(84,47,45,.86)';c.lineWidth=1.9;c.beginPath();c.moveTo(58,96);
    c.quadraticCurveTo(72,65,x,y);c.stroke();
    for(let j=0;j<5;j++){
      const a=j*tau/5;
      c.fillStyle=['#ffb6bf','#ffdad0','#e898a4','#ffe3cb'][i%4];
      c.beginPath();c.ellipse(x+Math.cos(a)*rr*.58,y+Math.sin(a)*rr*.58,rr*.51,rr*.39,a,0,tau);c.fill();
    }
    c.fillStyle='#ffc779';c.fillRect(x-1.6,y-1.6,3.2,3.2);
  }
});
const willowMap=texture(64,128,c=>{
  c.strokeStyle='#827447';c.lineWidth=1.3;c.beginPath();c.moveTo(28,0);c.quadraticCurveTo(46,74,28,126);c.stroke();
  for(let i=0;i<17;i++){
    const y=5+i*6.5,x=30+Math.sin(y/125*Math.PI)*7,s=i%2?1:-1;
    c.fillStyle=i%3?'#9eaf77':'#6f9377';c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+20*s,y+5,x+16*s,y+21);c.quadraticCurveTo(x+4*s,y+12,x,y);c.fill();
  }
});
function leaves(map:T.Texture) {return new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.40,roughness:1, emissiveMap:map,emissive:0x554038,emissiveIntensity:.45});}
const paving=texture(512,512,c=>{
  const r=rng(12091);
  c.fillStyle='#4f5758';c.fillRect(0,0,512,512);
  for(let j=0;j<8;j++)for(let k=-1;k<5;k++){
    const x=k*128+(j%2)*64,y=j*64,v=Math.floor(r()*18);
    c.fillStyle='rgb('+(121+v)+','+(130+v)+','+(129+v)+')';c.fillRect(x+1.6,y+1.7,125.4,60.9);
    c.fillStyle='rgba(226,221,190,.48)';c.fillRect(x+2,y+2,124,1.65);
    c.fillStyle='rgba(36,52,51,.35)';c.fillRect(x+2,y+60,125,2.2);
    if(r()<.27){
      c.strokeStyle='rgba(62,74,69,.36)';c.lineWidth=1;c.beginPath();
      c.moveTo(x+16,y+4);c.lineTo(x+27,y+13);c.lineTo(x+26,y+18);c.lineTo(x+45,y+26);c.stroke();
    }
  }
  grain(c,512,512,16000,578);
});
paving.wrapS=paving.wrapT=T.RepeatWrapping;
export const flagstones=snow(new T.MeshStandardMaterial({map:paving,roughness:.86,color:0xd9d6c3}));
export function slab(p:import('./craft').Part,x:number,y:number,z:number,w:number,d:number,m:T.Material=flagstones){
  const g=new T.PlaneGeometry(w,d);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/4.55,uv.getY(i)*d/4.55);
  p.put(g,m,[x,y,z],[1,1,1],[-Math.PI/2,0,0]);
}
export const underStone=new T.MeshStandardMaterial({map:paving,color:0x777d76,roughness:.96});
export const warmPool=new T.MeshBasicMaterial({map:texture(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,47.5);
  g.addColorStop(0,'rgba(246,170,77,.47)');g.addColorStop(.45,'rgba(237,130,41,.29)');g.addColorStop(1,'rgba(216,111,38,0)');
  c.fillStyle=g;c.fillRect(0,0,96,96);
}),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
export const pennant=painted(texture(180,232,c=>{
  c.fillStyle='#a74132';c.fillRect(0,0,180,232);
  c.strokeStyle='#e2b168';c.lineWidth=4;c.strokeRect(8,7,164,218);c.lineWidth=1.6;c.strokeRect(15,14,150,203);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffda8e';c.font='bold 104px "KaiTi","STKaiti",serif';c.fillText('酒',90,107);
  c.strokeStyle='#eab96c';c.lineWidth=2;for(const y of [39,170]){c.beginPath();c.moveTo(35,y);c.bezierCurveTo(56,y-12,62,y+11,90,y);c.bezierCurveTo(112,y-10,130,y+10,145,y);c.stroke();}
  grain(c,180,232,1200,430);
}),.15);
export const M={
  lacquer:timber(0x963f2f), vermilion:timber(0xbd4c32), timber:timber(0x805138),
  darkWood:timber(0x472d2b), rosewood:timber(0x502c2c), wheelWood:timber(0xab7545),
  gold:standard(0xdfad62,.36,.58), brass:standard(0xa97947,.45,.48), bronze:standard(0x827047,.48,.54),
  jade:standard(0x537f78,.43,.32), iron:standard(0x36444a,.59,.51),
  roof:snow(standard(0x35535b,.48,.18)), tile:snow(standard(0x48676a,.42,.24)),
  ridge:snow(standard(0x698181,.43,.25)), soffit:standard(0x423531),
  greenGlaze:snow(standard(0x255d4d,.34,.12)), greenRoll:snow(standard(0x43816a,.31,.13)),
  stone:snow(standard(0x99978b,.89)), limestone:snow(standard(0xc0b8a0,.85)),
  blocks:snow(new T.MeshStandardMaterial({map:stoneMap,color:0xa7ada2,roughness:.94})),
  vault:standard(0x595d56,.94), earth:standard(0x5a6052,.98), bark:timber(0x654338),
  silk:painted(silkMap,.39), frieze:painted(friezeMap,.075), lamp:painted(lanternMap,.68),
  crimson:new T.MeshStandardMaterial({color:0xce4938,emissive:0xa32914,emissiveIntensity:.46,roughness:.8}),
  amber:new T.MeshStandardMaterial({color:0xe29b4c,emissive:0xff8024,emissiveIntensity:.55,roughness:.62}),
  flame:new T.MeshBasicMaterial({color:0xffbf61}), celestial:new T.MeshStandardMaterial({color:0x66b9a7,emissive:0x347e74,emissiveIntensity:.68,roughness:.27,metalness:.23}),
  blossom:leaves(blossomMap), willow:leaves(willowMap),
  paper:standard(0xecc89c,.91), hair:standard(0x312728), skin:standard(0xdeab87),
  robes:[0xba5044,0x5b8980,0xd29467,0x8785a0,0xe2b99d,0x59748a].map(c=>standard(c)),
};
// 只让开灯的廊窗、檐下反光和船舱透亮，街面仍有明暗间隔。
export const towerWindow=M.silk.clone(),cabinWindow=M.silk.clone(),towerEave=M.brass.clone();
export function exhibitLights(day:boolean){
  towerWindow.emissiveIntensity=day?.14:2.65;cabinWindow.emissiveIntensity=day?.13:2.35;
  towerEave.emissive.setHex(0xffb55f);towerEave.emissiveIntensity=day?0:.77;
}
export function bannerMaterial(label:string, dark=false) {
  return painted(texture(96,320,c=>{
    c.fillStyle=dark?'#91402c':'#e1b87a';c.fillRect(0,0,96,320);
    c.strokeStyle=dark?'#e6b270':'#944b31';c.lineWidth=3;c.strokeRect(5,4,86,311);
    c.font='bold 54px "Kaiti SC","KaiTi","STKaiti","Noto Serif CJK SC",serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=dark?'#f3cd87':'#643628';
    [...label].forEach((s,i)=>c.fillText(s,48,49+i*73));grain(c,96,320,850,57);
  }),.17);
}

