import {mapRect} from './map-index.js';
const mix = (a, b, t) => a + (b - a) * t;
const clamp = x => Math.max(0, Math.min(1, x));
function smooth(a, b, x) {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
}
function noise(key) {
  let n = Math.imul(key ^ 0x5bd1e995, 0x27d4eb2d);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}
function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}
function paperPattern(g) {
  const tile = surface(128, 128), ink = tile.getContext('2d',{willReadFrequently:true});
  for (let i = 0; i < 1700; i++) {
    ink.fillStyle = i % 4 ? '#f5e7bd20' : '#1e374b21';
    ink.fillRect(noise(3*i)*128, noise(3*i+1)*128, .5+noise(3*i+2)*2, .55);
  }
  return g.createPattern(tile, 'repeat');
}
// 制图时已经存下海岸的透明度，解开连续值即可在地图坐标中判断水域。
function waterMap(buffer) {
  const data=new DataView(buffer),width=data.getUint16(0,true),height=data.getUint16(2,true);
  const alpha=new Uint8Array(width*height);
  let index=0;
  for(let offset=4;offset<data.byteLength;offset+=3){
    const end=index+data.getUint16(offset,true);
    alpha.fill(data.getUint8(offset+2),index,end);index=end;
  }
  return (x,y)=>{
    const col=Math.floor((x-mapRect[0])*width/mapRect[2]),row=Math.floor((y-mapRect[1])*height/mapRect[3]);
    if(col<0||col>=width||row<0||row>=height)return 0;
    return 1-alpha[row*width+col]/255;
  };
}

// 一小段风浪从隆起到破碎。浪唇触水后，白水从接触点往前走。
export function waveletMotion(p) {
  const plunge = clamp((p - .39) / .24), wake = clamp((p - .63) / .37);
  return {
    shoulder: smooth(0, .37, p) * (1 - smooth(.43, .78, p)),
    lipLift: smooth(.07, .39, p) * (1 - plunge * plunge),
    lipX: .57 + .105 * p + .105 * plunge,
    washX: .57 + .105 * .63 + .105 + .29 * wake * (2 - wake),
    wake, wash: smooth(.63, .70, p) * (1 - smooth(.72, 1, p)),
  };
}
const wavelets = Array.from({length:251}, (_, i) => {
  const n = j => noise(i*13+j);
  return { dx:n(0), dy:n(1), length:.35+.92*n(2), rise:.035+.078*n(3),
    angle:-.22+.39*n(4), phase:n(5), period:2.4+2.8*n(6),
    froth:.19+.81*n(7), split:n(8), echo:n(9),variant:i%8 };
});
function inkWavelet(g,cell,p){
  const s=waveletMotion(p),len=64,h=5,water=1;
  const life=smooth(0,.16,p)*(1-smooth(.72,1,p)), amplitude=h*s.shoulder;
  const phase=cell.split*6.28, travel=(.5-p)*len*.31;
  const y=u=>len*.063*Math.sin(Math.PI*u)*Math.sin(phase+2.6*u);
  g.save();
  // 一道弯曲的长浪脊横向展开，沿短轴向岸推进。背坡、浪唇和落水后的泡痕分别运动。
  function ridge(from,to,offset,height){
    for(let i=0;i<=7;i++){
      const u=mix(from,to,i/7),x=(u-.5)*len,yy=y(u)+offset-height*Math.sin(Math.PI*u);
      if(i===0)g.moveTo(x,yy);else g.lineTo(x,yy);
    }
  }
  const shoulder=u=>y(u)+travel-amplitude*Math.sin(Math.PI*u);
  // 同一瓣浪唇向前卷。下降的尖端接到泡沫的起点，接水后没有第二条平移的白线。
  const roll=smooth(.22,.59,p),toe=.48+.24*roll;
  const lipY=travel+y(toe)-h*s.lipLift;
  if(life>.01){
    g.beginPath();ridge(0,1,travel,amplitude);
    g.quadraticCurveTo(len*.18,travel+h*.65,-len*.14,travel+h*.38);
    g.quadraticCurveTo(-len*.42,travel+h*.22,-len*.50,travel);
    g.fillStyle='#346c81';g.globalAlpha=life*water*(.18+.19*s.shoulder);g.fill();
    g.beginPath();ridge(.07,.87,travel+.5,amplitude*.91);g.strokeStyle='#b6d0c5';g.lineWidth=.9;g.stroke();
    const froth=smooth(.16,.36,p)*(1-smooth(.54,.68,p));
    if(froth>0){
      const root=-len*.18,tip=(toe-.5)*len;
      g.beginPath();g.moveTo(root,shoulder(.32));
      g.bezierCurveTo(-len*.03,shoulder(.48)-.9,tip-h*.45,lipY-h*.47,tip,lipY);
      g.quadraticCurveTo(tip-h*.42,lipY-.08*h,tip-h*.65,lipY+.24*h);
      g.bezierCurveTo(tip-h*.52,lipY-.35*h,-len*.04,shoulder(.46)+.65,root,shoulder(.32));
      g.globalAlpha=water*froth*(.55+.37*cell.froth);g.fillStyle='#f7f2d9';g.fill();
    }
  }
  if(p>=.59){
    const wake=clamp((p-.63)/.37),foam=smooth(.59,.665,p)*(1-smooth(.70,1,p));
    const hitU=.72,front=(.5-.63)*len*.31+y(hitU)-wake*len*.13;
    const centre=(hitU-.5)*len+len*.045*wake;
    // 三处泡痕共用落水点，向两侧分岔、变薄。碎滴带不同的寿命。
    for(let j=0;j<5;j++){
      const spread=(j-2)*(.7+len*.063*wake),breath=j%2?1:-1;
      const x=centre+spread,yy=front+breath*(.3+(j%3)*wake*.8);
      const r=(.8+cell.froth)*(1+.65*wake)*(1-.47*wake);
      g.globalAlpha=water*foam*(.81-.08*Math.abs(j-2));g.strokeStyle=j%3?'#e7edda':'#c3dbce';g.lineWidth=1.0-.55*wake;
      g.beginPath();g.moveTo(x-r,yy);g.quadraticCurveTo(x,yy-r*.8,x+r,yy+.1);g.stroke();
    }
  }
  g.restore();
}
// 只缓存普通风浪的笔触。每处水面的相位、尺度、风向和世界落点仍各自实时计算。
const windFrames=48,windSheets=[];
function windSheet(kind){
  if(windSheets[kind])return windSheets[kind];
  const sheet=typeof OffscreenCanvas==='function'?new OffscreenCanvas(960,192):surface(960,192);
  const brush=sheet.getContext('2d',{willReadFrequently:true});brush.lineCap='round';
  for(let frame=0;frame<windFrames;frame++){
    brush.save();brush.translate(frame%12*80+40,Math.floor(frame/12)*48+24);
    inkWavelet(brush,wavelets[kind],(frame+.5)/windFrames);brush.restore();
  }
  // 盖完整张再交给显示层，避免在同一帧中反复改写正在取样的纹理。
  const image=sheet.transferToImageBitmap?.()??sheet;image.windPrint=true;
  windSheets[kind]=image;return image;
}
function drawWavelet(g,v,cell,water,wx,wy,time){
  const t=time/cell.period+cell.phase,frame=Math.floor((t-Math.floor(t))*windFrames);
  const sx=frame%12*80,sy=Math.floor(frame/12)*48;
  const len=Math.min(94,Math.max(13,cell.length*v.scale*1.15)),h=Math.min(6.8,Math.max(1.8,cell.rise*v.scale*1.10));
  g.save();g.translate(...v.screen(wx,wy));g.rotate(-.32+cell.angle*.82);g.globalAlpha=water;
  g.drawImage(windSheet(cell.variant),sx,sy,80,48,-len*.625,-h*4.8,len*1.25,h*9.6);g.restore();
}
function paintWindSea(g, v, waterAt, time) {
  const dx=1.62, dy=1.16;
  const {left,right,bottom,top}=v.gridBounds;
  const minX=Math.floor(left/dx)-1,maxX=Math.ceil(right/dx)+1;
  const minY=Math.floor(bottom/dy)-1,maxY=Math.ceil(top/dy)+1;
  g.lineCap='round';
  for (let j=minY;j<=maxY;j++) for (let i=minX;i<=maxX;i++) {
    const slot=(Math.imul(i,73856093)^Math.imul(j,19349663))>>>0;
    const cell=wavelets[slot%wavelets.length];
    const x=(i+cell.dx)*dx,y=(j+cell.dy)*dy,[sx,sy]=v.screen(x,y);
    if(sx < -54 || sx>v.w+54 || sy < -24 || sy>v.h+24)continue;
    const water=waterAt(x,y);
    if (water>.06) drawWavelet(g,v,cell,water,x,y,time);
  }
}

// 首次在渡船抵达江之岛前蓄起。此后始终以活动时间每 60 秒发生一次。
const firstBreak=40, period=60, peak=2, release=2.40, contact=3.62, drain=5.55, end=8;
export function breakAt(time) {
  if (time < firstBreak) return null;
  const cycle=Math.floor((time-firstBreak)/period), age=time-firstBreak-cycle*period;
  return age < end ? {cycle,age} : null;
}
// 同一条水面前缘从涌起、悬卷到触水和泄流。峰值路径取自北斋印本，
// 以浪脚为固定水位、以源画像素为单位；坐标中 y=0 是浪唇的落点高度。
const swell=[
  [-198,-11],[-166,-12,-150,-23,-123,-34],[-95,-47,-57,-69,-28,-72],
  [-8,-74,14,-71,27,-62],[35,-57,43,-48,49,-42],
  [44,-42,39,-43,33,-42],[27,-39,36,-26,48,-19],[72,-6,93,-2,124,0]
];
const printCrest=[
  [-188,-129],[-166,-124,-144,-132,-124,-155],[-82,-193,-40,-224,0,-220],
  [22,-220,47,-211,58,-190],[64,-171,91,-168,101,-137],
  [82,-150,71,-121,46,-142],[8,-169,-13,-119,5,-85],[26,-34,87,-4,132,0]
];
const plunge=[
  [-164,-65],[-144,-72,-112,-94,-90,-110],[-62,-129,-18,-141,23,-135],
  [58,-128,85,-109,105,-77],[124,-53,138,-17,139,0],
  [136,0,125,-4,115,-12],[100,-28,93,-22,97,-12],[106,-4,124,0,139,0]
];
const spent=[
  [-130,-1],[-100,-3,-62,-5,-26,-8],[4,-10,32,-12,65,-13],
  [89,-14,113,-12,131,-10],[151,-7,174,-4,188,0],
  [178,0,163,-2,151,-3],[136,-4,131,-3,133,-2],[143,0,168,0,188,0]
];
export function breakerProfile(age) {
  let from=swell,to=swell,across=0,vertical=0,lift=1;
  if (age < .96) {
    lift=mix(.025,1,smooth(0,.96,age));
  } else if (age < peak) {
    from=swell; to=printCrest; across=vertical=smooth(.96,peak,age);
  } else if (age < release) {
    from=to=printCrest;
  } else if (age < contact) {
    from=printCrest; to=plunge;
    const t=(age-release)/(contact-release);
    across=t*(2-t); vertical=t*t;
  } else {
    from=plunge; to=spent; across=vertical=smooth(contact,drain,age);
  }
  const advance=7*(age-peak);
  return from.map((a,i)=>a.map((v,j)=>j%2
    ? mix(v,to[i][j],vertical)*lift
    : mix(v,to[i][j],across)+advance));
}
function endPoint(curve, i) { return curve[i].slice(-2); }
function lipAt(curve,u) {
  const i=u<.5?3:4, t=Math.min(1,2*u-(i-3)), v=1-t;
  const a=endPoint(curve,i-1), b=curve[i];
  return [0,1].map(k=>v**3*a[k]+3*v*v*t*b[k]+3*v*t*t*b[k+2]+t**3*b[k+4]);
}
function boreFront(age) {
  const u=clamp((age-contact)/(end-contact));
  return plunge[4][4]+7*(contact-peak)+196*u*(2-u);
}
// 同一场只挑一次落脚点。把卷起的上缘和落浪的前方都放在可见水域。
function anchorInBay(v, waterAt) {
  const unit=Math.min(v.h*.405,v.w*.37)/220;
  const probes=[[-160,-48],[-110,-112],[-64,-170],[0,-200],[74,-150],
    [96,-111],[-70,-25],[-20,-56],[38,33],[145,-2],[180,-80],[212,-12]];
  let best=null, bestScore=-Infinity;
  for (let j=0;j<8;j++) for (let i=0;i<12;i++) {
    const left=v.w*(.20+i*.052), top=v.h*(.38+j*.067);
    const [x,y]=v.gridAt(left,top);
    // 瓦片坐标与 scene.project 互逆。只允许相模湾北岸及湾口的实际水点。
    const angle=40*Math.PI/180,east=-Math.cos(angle)*x-Math.sin(angle)*y,north=-Math.sin(angle)*x+Math.cos(angle)*y;
    const lon=139.36+east/90.7,lat=35.42+north/111.1;
    if(lon<139.07||lon>139.59||lat<35.035||lat>35.325||waterAt(x,y)<.36)continue;
    let clear=0;
    for (const [px,py] of probes) {
      const sx=left+px*unit,sy=top+py*unit;
      if(sx>4 && sx<v.w-4 && sy>4 && sy<v.h-4) {
        const covered=v.tv && sx>=v.tv.left-4 && sx<=v.tv.right+4 && sy>=v.tv.top-4 && sy<=v.tv.bottom+4;
        clear+=covered?-1.5:waterAt(...v.gridAt(sx,sy));
      }
    }
    // 给渡船周围留出水面，近景的大浪从航线一侧升起。
    const gap=Math.hypot((left-42*unit-v.cart[0])/(160*unit+24),(top-100*unit-v.cart[1])/(98*unit+12));
    const score=clear-3.9*Math.abs(left/v.w-.69)-3.6*Math.abs(top/v.h-.72)-2*Math.max(0,1-gap);
    if(score>bestScore) { bestScore=score; best={x,y,unit:unit/v.scale}; }
  }
  return best;
}
function foamFlight(birth, x, y, vx, vy, gravity, size) {
  const duration=(-vy+Math.sqrt(vy*vy-2*gravity*y))/gravity;
  return {birth,x,y,vx,vy,gravity,duration,size};
}
const spray=[];
for (let i=0;i<82;i++) {
  const n=noise(6*i), m=noise(6*i+1);
  if(i<35) {
    const birth=1.42+1.93*n, [x,y]=endPoint(breakerProfile(birth),4);
    const fall=2*137*Math.max(0,birth-release)/(contact-release)**2;
    spray.push(foamFlight(birth,x-2-20*m,y-2-12*noise(6*i+2),
      10+40*noise(6*i+3),-16-39*m+fall*.60,183,1.0+2.1*noise(6*i+4)));
  } else {
    const birth=contact+.54*n;
    spray.push(foamFlight(birth,boreFront(birth)-3-23*m,-1,
      -19+87*noise(6*i+2),-25-68*m,211,1.2+1.9*noise(6*i+3)));
  }
}
// 破碎的水舌有头、尾两滴水。它们各自从当时的浪唇脱开，在同一水位着地。
const rivulets=Array.from({length:28},(_,i)=>{
  const u=.36+.63*noise(7*i), birth=2.46+1.33*noise(7*i+1);
  const vx=8+34*noise(7*i+2), gravity=184+80*noise(7*i+3);
  const emit=b=>{
    const [x,y]=lipAt(breakerProfile(b),u), next=lipAt(breakerProfile(b+.015),u);
    return foamFlight(b,x,y,vx,.80*(next[1]-y)/.015+8,gravity,1);
  };
  return {head:emit(birth),tail:emit(birth+.10+.15*noise(7*i+4)),width:1.6+3.6*noise(7*i+5)};
});
function airborne(d,age) {
  const t=Math.max(0,Math.min(age-d.birth,d.duration));
  return [d.x+d.vx*t,Math.min(0,d.y+d.vy*t+.5*d.gravity*t*t)];
}
function paintSpill(g,curve,age) {
  const lather=smooth(2.24,2.95,age)*(1-smooth(4.31,5.36,age));
  if(!lather) return;
  g.save();
  // 水头卷过来以后仍含着白沫。泡沫沿曲面奔向前端，到落点逐渐撕开。
  const top=[], underside=[];
  for(let i=0;i<=35;i++) {
    const u=.025+.975*i/35, [x,y]=lipAt(curve,u);
    const [x0,y0]=lipAt(curve,u-.012), dx=x-x0,dy=y-y0,len=Math.hypot(dx,dy)||1;
    const grain=.57+.24*Math.sin(24*u-5*age)+.19*Math.cos(58*u-8*age);
    const thick=lather*(1.2+16*Math.sin(Math.PI*u*.89)**.9)*grain;
    top.push([x+dy/len*thick*.22,y-dx/len*thick*.22]);
    underside.push([x-dy/len*thick,y+dx/len*thick]);
  }
  g.beginPath(); g.moveTo(...top[0]); for(const p of top) g.lineTo(...p);
  for(let i=underside.length-1;i>=0;i--) g.lineTo(...underside[i]);
  g.closePath(); g.globalAlpha=lather*.91; g.fillStyle='#e1e6d5'; g.fill();
  for(let i=0;i<21;i++){
    const u=.08+.89*((noise(4*i+8)+age*(.11+.02*noise(4*i+9)))%1);
    const [x,y]=lipAt(curve,u), p=lipAt(curve,u+.014), angle=Math.atan2(p[1]-y,p[0]-x);
    const d=2.3+6.7*noise(4*i+10);
    const depth=3+5*noise(4*i+11), nx=-Math.sin(angle),ny=Math.cos(angle);
    g.globalAlpha=lather*(.45+.40*Math.sin(Math.PI*u));
    g.beginPath(); g.ellipse(x+nx*depth,y+ny*depth,d,1.25+.16*d,angle,0,2*Math.PI);
    g.fillStyle=i%4?'#f3efdb':'#8cb0b1'; g.fill();
  }
  for(let i=0;i<rivulets.length;i++) {
    const {head,tail,width}=rivulets[i];
    if(age<=head.birth || age>=tail.birth+tail.duration) continue;
    const [x,y]=airborne(head,age), [tx,ty]=airborne(tail,age);
    const length=smooth(head.birth,tail.birth,age);
    const a=mix(x,tx,length), b=mix(y,ty,length);
    const fade=lather*length*(1-smooth(tail.birth+tail.duration-.12,tail.birth+tail.duration,age));
    const angle=Math.atan2(y-b,x-a);
    // 空气把薄薄的水舌扯碎。泡块间的空隙随下坠拉大，落水时沿水面铺开。
    for(let k=0;k<5;k++) {
      const m=noise(i*19+k), f=(k+.22+m*.58)/5;
      const xx=mix(a,x,f)+(m-.5)*width*2.1, yy=mix(b,y,f);
      const r=width*(.35+.50*m), landed=yy> -r;
      g.globalAlpha=fade*(.38+.52*m);
      g.beginPath(); g.ellipse(xx,Math.min(0,yy),r*(landed?1.8:1.25),r*(landed?.37:.83),landed?0:angle,0,2*Math.PI);
      g.fillStyle=k%3?'#eeeeda':'#a9c6c1'; g.fill();
    }
  }
  g.restore();
}
function paintSpray(g, age) {
  for (const d of spray) {
    const t=age-d.birth;
    if(t<0 || t>d.duration+.24) continue;
    const a=Math.min(t,d.duration), x=d.x+d.vx*a, y=d.y+d.vy*a+.5*d.gravity*a*a;
    const wet=t-d.duration;
    g.globalAlpha=.88*smooth(0,.075,t)*(1-smooth(0,.24,wet));
    g.beginPath();
    if(wet>0) {
      g.moveTo(x-wet*12,0); g.quadraticCurveTo(x,1.5,x+wet*19,0);
      g.lineWidth=1.2; g.strokeStyle='#f5eed7'; g.stroke();
    } else {
      const angle=Math.atan2(d.vy+d.gravity*a,d.vx);
      g.ellipse(x,y,d.size*1.22,d.size*.74,angle,0,Math.PI*2);
      g.fillStyle='#f6efda'; g.fill();
    }
  }
  g.globalAlpha=1;
}
function wallPath(g,curve) {
  const [startX,startY]=curve[0], [endX]=endPoint(curve,7);
  g.beginPath(); g.moveTo(startX-135,2);
  g.bezierCurveTo(startX-80,2,startX-(curve[1][0]-startX)*.8,startY-(curve[1][1]-startY)*.8,startX,startY);
  for(let i=1;i<curve.length;i++) g.bezierCurveTo(...curve[i]);
  g.bezierCurveTo(endX+24,3,endX+50,1,endX+69,2);
  g.bezierCurveTo(endX+8,11,startX-66,15,startX-135,2);
  g.closePath();
}
// 取当前浪背曲面上的点与法线，让泡冠和伸出的浪爪随浪唇前倾、下坠。
function crestFrame(curve,u){
  const k=clamp(u)*3.9999,i=Math.floor(k)+1,t=k-Math.floor(k),v=1-t;
  const p=endPoint(curve,i-1),b=curve[i],point=[],d=[];
  for(let j=0;j<2;j++){
    point[j]=v*v*v*p[j]+3*v*v*t*b[j]+3*v*t*t*b[j+2]+t*t*t*b[j+4];
    d[j]=3*v*v*(b[j]-p[j])+6*v*t*(b[j+2]-b[j])+3*t*t*(b[j+4]-b[j+2]);
  }
  const len=Math.hypot(...d)||1;return {x:point[0],y:point[1],tx:d[0]/len,ty:d[1]/len};
}
function paintedCrown(g,curve,age){
  const crest=-endPoint(curve,2)[1]/220;
  const strength=smooth(.24,1.25,age)*(1-smooth(3.50,4.85,age));
  if(!strength)return;
  const rim=[],inside=[];
  for(let i=0;i<=36;i++){
    const u=i/36,f=crestFrame(curve,u);
    const thick=crest*(3+45*Math.sin(Math.PI*u)**.72)*(.85+.15*Math.sin(5.5*u+age*.7));
    rim.push([f.x,f.y]);inside.push([f.x-f.ty*thick,f.y+f.tx*thick]);
  }
  g.save();g.globalAlpha=strength;g.fillStyle='#eeead2';g.beginPath();g.moveTo(...rim[0]);
  for(const xy of rim)g.lineTo(...xy);for(const xy of inside.reverse())g.lineTo(...xy);g.closePath();g.fill();
  // 内侧弯卷的泡指连续长出，沿曲面取向。实录里的墨纹只在峰顶印在这些水体上。
  for(let j=0;j<15;j++){
    const u=.23+.75*j/14,f=crestFrame(curve,u),wave=Math.sin(Math.PI*u);
    const d=crest*(3+45*wave**.72)*(.85+.15*Math.sin(5.5*u+age*.7));
    const sz=crest*(4+7*noise(61+j))*(.60+.54*wave);
    g.save();g.translate(f.x-f.ty*(d-3),f.y+f.tx*(d-3));g.rotate(Math.atan2(f.ty,f.tx));g.scale(sz,sz);
    g.beginPath();g.moveTo(-1.1,-.65);g.bezierCurveTo(-.8,.3,-.55,1.05,.13,1.2);
    g.bezierCurveTo(.72,1.28,.84,1.78,.38,2.13);g.bezierCurveTo(1.42,1.96,1.52,1.12,.81,.59);
    g.bezierCurveTo(.38,.28,.82,-.22,1.10,-.57);g.fill();g.restore();
  }
  g.restore();
}
// 用印本浪壁内部的短浪爪连接主浪肩部；边缘渐淡，露出实时生成的水纹。
const printIslands=new WeakMap();
function rippleInk(atlas){
  if(printIslands.has(atlas))return printIslands.get(atlas);
  const cv=surface(254,142),c=cv.getContext('2d');c.drawImage(atlas,91,367,288,146,0,0,254,142);
  c.globalCompositeOperation='destination-in';c.translate(127,71);c.scale(127,71);
  const fade=c.createRadialGradient(0,0,.37,0,0,1);fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
  c.fillStyle=fade;c.fillRect(-1,-1,2,2);printIslands.set(atlas,cv);return cv;
}
function paintWall(g, curve, age, atlas, paper) {
  const [rx,ry]=endPoint(curve,2), [tx,ty]=endPoint(curve,4);
  const opacity=smooth(0,.43,age)*(1-smooth(4.22,drain,age));
  if(opacity<=0) return;
  const high=-ry, ink=smooth(1.0,1.95,age)*(1-smooth(2.52,3.49,age));
  g.save(); g.globalAlpha=opacity;
  wallPath(g,curve); g.clip();
  const blue=g.createLinearGradient(0,-high,0,12);
  blue.addColorStop(0,'#163355'); blue.addColorStop(.25,'#183d64');
  blue.addColorStop(.64,'#346782'); blue.addColorStop(.89,'#548496');
  blue.addColorStop(1,'#69949d00');
  g.fillStyle=blue; g.fillRect(-405,-260,760,277);
  // 染在水里的墨带由背坡上卷，内壁的色带顺水势垂下，各自在水中收尖。
  for (let i=0;i<12;i++) {
    const n=noise(i+33), back=i<7, lane=back?i/7:(i-7)/5;
    const x0=back?curve[0][0]-105+lane*160:rx-45+lane*75, y0=back?3:-high*(.84+.10*n);
    const x1=back?rx-75+lane*67:tx-27-lane*21, y1=back?-high*(.68+.24*lane):-high*(.11+.24*n);
    const ax=back?x0+68:x0+39, ay=back?-high*.08:y0-high*.11;
    const bx=back?x1-36:x1-20, by=back?y1+high*.18:y1-high*.07, width=2+7*n;
    g.beginPath(); g.moveTo(x0,y0); g.bezierCurveTo(ax,ay,bx,by,x1,y1);
    g.bezierCurveTo(bx+3,by+width,ax+width,ay+width*.40,x0,y0);
    g.fillStyle=['#47768a','#628c98','#2b5873','#81a2a7'][i%4]; g.fill();
  }
  
  g.fillStyle=paper; g.fillRect(-350,-240,640,255);
  g.restore();
  if(atlas && ink>0){g.save();wallPath(g,curve);g.clip();g.globalAlpha=opacity*ink*.97;g.drawImage(rippleInk(atlas),rx-172,ry+65,156,87);g.restore();}
  paintedCrown(g,curve,age);
  // 三段墨纹在悬卷时按馆藏坐标严丝合缝。最外侧一段随后由下落的浪唇携带。
  g.save(); g.globalAlpha=opacity;
  g.beginPath(); g.moveTo(...endPoint(curve,1)); g.bezierCurveTo(...curve[2]);
  g.bezierCurveTo(...curve[3]); g.bezierCurveTo(...curve[4]);
  g.strokeStyle='#d7e3d6'; g.lineWidth=mix(1.1,3.7,smooth(.25,1.7,age)); g.stroke();
  if(ink>0 && atlas) {
    g.save(); g.globalAlpha=opacity*ink;
    g.translate(rx,ry); g.scale(1,high/220);
    g.drawImage(atlas,1,20,254,150,-124,-6,146,86);
    g.drawImage(atlas,275,23,218,144,-45,-5,109,72);
    g.restore();
    g.save(); g.globalAlpha=opacity*ink;
    g.translate(tx,ty); g.rotate(.32*smooth(release,contact,age));
    g.scale(1,mix(.76,1,smooth(.96,peak,age)));
    g.drawImage(atlas,546,2,188,186,-89,-60,99,98);
    g.restore();
  }
  g.restore();
  // 浪冠伸出的末梢各自弯钩，爪间直接透出海面，随浪唇一起下落。
  const fingers=smooth(1.38,1.99,age)*(1-smooth(2.65,3.55,age));
  if(fingers>0){
    g.save();g.translate(tx,ty);g.scale(fingers,fingers);g.fillStyle='#f3efd9';g.strokeStyle='#476981';g.lineWidth=.85;
    for(const [x,y,k] of [[-34,-37,.78],[-20,-27,.95],[-7,-17,1.08],[1,-5,.79],[-29,-3,.64]]){
      g.save();g.translate(x,y);g.scale(k,k);
      g.beginPath();g.moveTo(-7,-6);g.bezierCurveTo(1,-11,9,-5,11,2);g.bezierCurveTo(15,4,16,10,12,16);
      g.bezierCurveTo(12,10,8,8,6,9);g.bezierCurveTo(6,5,3,2,-1,2);g.quadraticCurveTo(1,-1,-7,-6);
      g.fill();g.stroke();g.restore();
    }
    g.restore();
  }
}
const threads=Array.from({length:39},(_,i)=>({
  along:noise(4*i+13), across:noise(4*i+14)*2-1, length:noise(4*i+15), lag:noise(4*i+16)*.64,
}));
function paintWhitewater(g, age) {
  if(age<=contact) return;
  const dt=age-contact, u=clamp(dt/(end-contact)), front=boreFront(age);
  const tail=plunge[4][4]+7*(contact-peak)-33-19*Math.sin(Math.PI*u)+47*u, span=front-tail;
  const strength=smooth(0,.22,dt)*(1-smooth(.44,1,u));
  g.save(); g.globalAlpha=.49*strength;
  g.fillStyle='#b5d0c9';
  g.beginPath(); g.moveTo(tail,2);
  g.bezierCurveTo(tail+span*.22,2,front-26,-18*(1-u),front,0);
  g.bezierCurveTo(front+2,9,tail+span*.46,13+9*u,tail,2); g.fill();
  // 撞水时空气卷进浪脚。低矮的白水向前滚，后面留下贴水的泡丝。
  const churn=smooth(0,.19,dt)*(1-smooth(.76,2.35,dt));
  if(churn>0) {
    for(let i=0;i<26;i++){
      const t=threads[i], phase=(t.along+dt*(.46+.27*t.length))%1;
      const x=front-15-36*t.lag+(t.across+.45)*16+phase*10;
      const cross=Math.sin(Math.PI*phase), radius=(2.6+5.7*t.length)*(.42+.58*cross);
      const y=1.4-cross*(4+11*t.lag)+t.across*3;
      g.globalAlpha=churn*cross*(.58+.36*t.length);
      g.fillStyle=i%4?'#e6e8d5':'#aec8c2'; g.beginPath();
      g.moveTo(x-radius*1.8,y+radius*.4);
      g.bezierCurveTo(x-radius,y-radius*.25,x-radius*.85,y-radius*1.14,x,y-radius);
      g.bezierCurveTo(x+radius*.54,y-radius*1.24,x+radius*1.22,y-radius*.2,x+radius*1.44,y+radius*.25);
      g.quadraticCurveTo(x,y+radius*.6,x-radius*1.8,y+radius*.4); g.fill();
    }
  }
  for(let i=0;i<threads.length;i++) {
    const t=threads[i], life=smooth(t.lag,t.lag+.22,dt)*(1-smooth(.54+t.length*.19,1,u));
    if(life<=0) continue;
    const x=tail+span*t.along, breadth=(7+14*u)*( .3+.7*Math.sin(t.along*Math.PI));
    const y=2+t.across*breadth, len=(3+11*t.length)*(1+1.3*u);
    g.globalAlpha=life*(.43+.48*t.length); g.lineWidth=(1.1+1.3*t.length)*(1-.42*u);
    g.strokeStyle=i%5?'#f0edd9':'#87aeb0';
    g.beginPath(); g.moveTo(x-len,y+.4);
    g.bezierCurveTo(x-len*.42,y-3.4,x+len*.16,y+2.5,x+len*.58,y); g.stroke();
    if(i%3===0) {
      g.quadraticCurveTo(x-len*.12,y-5*(1-u),x-len*.71,y-.4); g.closePath(); g.fillStyle='#e2e5d3'; g.fill();
    }
  }
  g.restore();
}
// 前景的尖峰取自原作下方的中浪，远处的斜脊承接右侧海面。两个落点和破碎时刻独立。
const swells=[
  {start:-2.1,crest:.9,release:1.93,hit:3.04,end:5.95,x:161,y:-23,h:63,w:126},
  {start:-1.12,crest:2.04,release:2.84,hit:4.30,end:7.7,x:-52,y:37,h:99,w:175}
];
export function ensembleAt(time){
  if(time<firstBreak+swells[0].start)return null;
  const cycle=Math.floor((time-firstBreak-swells[0].start)/period),age=time-firstBreak-cycle*period;
  return age<end?{cycle,age}:null;
}
export function mediumMotion(age,index){
  const a=swells[index];if(age<=a.start||age>=a.end)return null;
  const up=smooth(a.start,a.crest,age),down=smooth(a.release,a.hit+1.28,age);
  const fall=clamp((age-a.release)/(a.hit-a.release)),after=clamp((age-a.hit)/(a.end-a.hit));
  return {x:a.x+12*(age-a.crest),y:a.y,h:a.h*up*(1-down),w:a.w,
    tipX:7+37*fall,tipY:-a.h*.65*up*(1-fall*fall),wash:after,
    alpha:smooth(a.start,a.start+.65,age)*(1-smooth(a.hit+.65,a.end,age))};
}
function paintMedium(g,age,index,atlas){
  const p=mediumMotion(age,index);if(!p)return;
  const {h,w,tipX,tipY}=p;
  g.save();g.translate(p.x,p.y);g.transform(1,index?-.115:.045,0,1,0,0);g.globalAlpha=p.alpha;
  if(h>1){
    g.save();g.globalAlpha*=smooth(1,18,h);g.beginPath();g.moveTo(-w,1);g.bezierCurveTo(-w*.63,-h*.05,-w*.26,-h*.48,-8,-h*.93);
    g.quadraticCurveTo(0,-h*1.07,8,-h*.96);g.bezierCurveTo(23,-h*.86,tipX-7,tipY-3,tipX,tipY);
    // 近浪从左下斜穿主浪脚，长脊压低后伸向右侧的海面。
    g.bezierCurveTo(tipX+18,tipY*.64,w*.55,h*.10,w*(index?1.48:1.15),3);
    g.bezierCurveTo(w*.48,index?24:12,-w*.62,12,-w,1);g.closePath();g.clip();
    const tone=g.createLinearGradient(0,-h,0,12);
    tone.addColorStop(0,index?'#e9e7cd':'#c6dbd3');tone.addColorStop(.39,index?'#d9dfca':'#91b6b5');
    tone.addColorStop(.70,index?'#698c9b':'#578c9a');tone.addColorStop(1,'#68939b00');g.fillStyle=tone;g.fillRect(-w,-h-3,2.5*w,h+30);
    for(let j=0;j<10;j++){
      const u=j/9,n=noise(41+j),x0=-w*.68+j*w*.125+9*n,y0=-h*(.10+(.55+.2*n)*Math.sin(Math.PI*(.03+u*.87)));
      g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(x0+3+8*n,y0-5-6*n,x0+13+26*n,-h*.12,x0+40+27*u,5);
      g.bezierCurveTo(x0+28+14*n,5,x0+4+n*9,y0+11+11*n,x0,y0);
      g.fillStyle=['#244e70','#376785','#8aadaf','#285875'][j%4];g.fill();
    }
    g.restore();
    if(index){
      // 斜涌把近侧浪头带回同一水面，浪腹右侧始终留空。
      g.save();g.globalAlpha=p.alpha*smooth(1,60,h);
      for(let j=0;j<3;j++){
        const k=j*5;
        g.beginPath();g.moveTo(-w*.95,6+k);g.bezierCurveTo(-w*.52,-h*.04,-w*.25,-h*.45,-20,-h*(.57-.05*j));
        g.bezierCurveTo(1,-h*.18,38,20+k,108,17+k);g.bezierCurveTo(160,17+k,214,-14+k,255,-27+k);
        g.bezierCurveTo(196,-3+k,157,28+k,95,25+k);g.bezierCurveTo(33,25+k,-4,-h*.14,-22,-h*(.43-.05*j));
        g.bezierCurveTo(-w*.40,-h*.16,-w*.74,7+k,-w*.95,6+k);g.fillStyle=['#376783','#85abae','#e3e3c9'][j];g.fill();
      }
      g.restore();
    }
    g.strokeStyle=index?'#ecedda':'#d0dfd3';g.lineWidth=1.8;g.beginPath();g.moveTo(-w*.71,-h*.09);g.bezierCurveTo(-w*.36,-h*.28,-9,-h*1.03,-1,-h);g.stroke();
    if(index && h>70 && atlas){
      // 原作前景所特有的破浪纹，落在尖峰之下。印纹随浪顶平移，比例固定。
      const ink=smooth(1.45,2.01,age)*(1-smooth(2.67,3.35,age));
      if(ink>0){g.save();g.globalAlpha=p.alpha*ink;g.drawImage(atlas,787,20,218,149,-52,-h-5,111,75);g.restore();}
    }
  }
  if(p.wash>0){
    const front=42+76*p.wash*(2-p.wash);
    for(let j=0;j<9;j++){
      const x=front-j*6,y=2+Math.sin(j*3.1)*5*p.wash;
      g.beginPath();g.moveTo(x-10,y+1);g.quadraticCurveTo(x,y-3*(1-p.wash),x+9+p.wash*8,y);
      g.strokeStyle=j%3?'#e2e7d2':'#a6c4c1';g.lineWidth=1.1+1.7*(1-p.wash);g.stroke();
    }
  }
  g.restore();
}
export function makeOcean(canvas, waterMask) {
  const g=canvas.getContext('2d',{alpha:false}), grain=paperPattern(g), waterAt=waterMap(waterMask);
  let cycle=null, anchor=null, gradient=null, gradientH=0;
  return {draw(w,h,time,view,viewAhead,stage=true,foam=null) {
    g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    if(h!==gradientH) {
      gradientH=h; gradient=g.createLinearGradient(0,0,0,h);
      gradient.addColorStop(0,'#b5cdc1'); gradient.addColorStop(.46,'#83aaac'); gradient.addColorStop(1,'#45758b');
    }
    g.fillStyle=gradient; g.fillRect(0,0,w,h);
    g.fillStyle=grain; g.fillRect(0,0,w,h);
    paintWindSea(g,view,waterAt,time);
    const event=stage?ensembleAt(time):null;
    if(!event) { cycle=null; anchor=null; return; }
    if(cycle!==event.cycle) {
      cycle=event.cycle;
      anchor=anchorInBay(viewAhead(Math.max(0,peak-event.age)),waterAt);
    }
    if(!anchor) return;
    const unit=anchor.unit*view.scale;
    g.save();
    g.translate(...view.screen(anchor.x,anchor.y)); g.scale(unit,unit);
    g.lineCap='round'; g.lineJoin='round';
    const age=event.age;
    paintMedium(g,age,0,foam);
    if(age>=0){
      const curve=breakerProfile(age);
      paintWall(g,curve,age,foam,grain);
      paintSpill(g,curve,age);
      paintWhitewater(g,age);
      paintSpray(g,age);
    }
    paintMedium(g,age,1,foam);
    g.restore();
  }};
}
