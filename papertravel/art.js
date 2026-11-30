import {westernStops} from './western-stops.js';
// 旅行卡使用同一组纸张油墨。绘图坐标为 320 × 150，放大时重新以目标分辨率印制。
const ink = '#233e4b', ivory = '#fff1ce';
function path(ctx, d, fill, stroke, weight = 1) {
  const shape = new Path2D(d);
  if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(shape); }
}
function line(ctx, x, y, xx, yy, color, width = 1) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(xx, yy);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
function oval(ctx, x, y, rx, ry, fill, stroke, weight = 1) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = weight; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function box(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function paperSky(ctx, sky, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 150);
  g.addColorStop(0, sky); g.addColorStop(1, bottom); box(ctx, 0, 0, 320, 150, g);
}
function hills(c, color, y, seed) {
  c.beginPath(); c.moveTo(-2, 151);
  for (let x = -2; x <= 324; x += 2) {
    c.lineTo(x, y + Math.sin(x * .023 + seed) * 11 + Math.sin(x * .056 - seed) * 5 + Math.cos(x * .101 + seed) * 3);
  }
  c.lineTo(324, 151); c.fillStyle = color; c.fill();
}
function water(c, y, color, glint) {
  box(c, 0, y, 320, 150 - y, color);
  for (let k = 0; k < 72; k++) {
    const x = (k * 79) % 326, yy = y + (k * 17.3) % (151 - y);
    line(c, x, yy, x + 3 + k % 16, yy - .6, glint, .8);
  }
}
function pine(c, x, y, s, dark, light) {
  c.save(); c.translate(x, y); c.scale(s, s);
  path(c,'M-3 0 Q0 -15 3 -22 Q1 -32 -2 -42 L1 -43 Q7 -28 6 -21 L12 -31 L14 -30 L6 -15 L2 0Z', '#5d4a37');
  for (const [cx, cy, r] of [[-7,-29,10],[9,-32,12],[-6,-40,10],[1,-47,8]]) {
    oval(c,cx,cy,r,r*.45,dark);
    oval(c,cx-1,cy-2,r*.82,r*.36,light);
  }
  c.restore();
}
function yokohama(c) {
  paperSky(c,'#b4c5bf','#eedbb2'); oval(c,252,38,22,22,'#e6a476');
  hills(c,'#a4b2a1',109,.9);
  for (const [x, y, w, tone] of [[2,88,20,'#879c96'],[23,80,18,'#93a59d'],[41,70,19,'#829995'],[121,81,23,'#99aa9f'],[140,89,12,'#758f90'],[240,85,20,'#8ba19a']]) {
    box(c,x,y,w,115-y,tone); for(let j=x+3;j<x+w-2;j+=4)line(c,j,y+3,j,112,'#d2ccac',.8);
  }
  path(c,'M55 112 L61 39 L67 34 L68 17 L87 12 L95 18 L95 36 L102 42 L111 112Z','#657f83',ink,1);
  path(c,'M61 110 L66 42 L71 36 L72 19 L84 17 L85 38 L89 44 L93 111Z','#c9c2a5');
  for(let y=24;y<112;y+=4)line(c,70-(y-24)*.08,y,86+(y-24)*.1,y-1,'#718585',1);
  path(c,'M148 115 Q162 60 186 54 Q169 89 174 114Z',ivory,ink,1);
  for(let y=67;y<112;y+=4)line(c,182-(y-62)*.59,y,180-(y-62)*.21,y,'#919e91',.7);
  const x=229,y=73,r=35;
  for(let a=0;a<24;a++){
    const b=a*Math.PI/12;line(c,x,y,x+r*Math.cos(b),y+r*Math.sin(b),'#9d7559',.8);
    const xx=x+r*Math.cos(b),yy=y+r*Math.sin(b);box(c,xx-1.6,yy+1,3.5,2.8,a%3?'#8e4839':'#c28c55');
  }
  oval(c,x,y,r,r,null,'#a65d46',1.35);oval(c,x,y,r-3,r-3,null,'#bf8a69',.9);
  line(c,x-15,115,x,y,'#435c63',3);line(c,x+12,115,x,y,'#435c63',3);oval(c,x,y,3.4,3.4,ivory);
  path(c,'M-2 107 L8 97 L63 97 L73 106 L124 106 L132 96 L160 96 L167 108 L167 117 L-2 117Z','#9b5441',ink,.7);
  for(let j=4;j<164;j+=7)box(c,j,109,3,6,'#ddb782');
  water(c,118,'#578a92','#b5c4ad');
  path(c,'M-8 146 L50 125 L123 120 L129 122 L50 130 L-4 151Z','#544f46');
  path(c,'M-8 142 L48 123 L125 119 L129 121 L47 126 L-6 148Z','#e5cc9b');
  for(let j=0;j<7;j++){const xx=4+j*17, yy=139-j*3.1;line(c,xx,yy,xx,yy+8,'#504f47',2);}
}
function kamakura(c) {
  paperSky(c,'#ddd3ad','#f5dfba'); oval(c,67,41,22,22,'#ecb388');
  hills(c,'#a6ae85',69,1.1);hills(c,'#748b71',81,2.8);hills(c,'#536e58',96,4);
  path(c,'M108 151 L173 105 L210 105 L262 151Z','#c4b38e');
  for(let j=0;j<10;j++){let y=108+j*j*.45;line(c,173-(y-108)*1.45,y,209+(y-108)*1.2,y,'#8c8272',.85);}
  box(c,141,78,87,26,'#ac5c40');box(c,151,79,68,20,'#e3be92');
  for(let x=144;x<230;x+=12)box(c,x,78,3,26,'#92482f');
  path(c,'M124 78 Q143 74 154 64 L171 49 L186 47 Q198 65 237 72 L246 68 L241 76 Q213 85 127 84Z','#354b47',ink,1.15);
  path(c,'M134 78 Q163 74 181 54 Q202 73 231 76 Q189 73 171 78Z','#849282');
  path(c,'M125 82 Q172 86 241 76 L237 80 Q170 89 129 85Z','#d8b88a');
  box(c,164,89,29,14,'#4d4035');box(c,175,89,3,15,'#9a543f');
  path(c,'M137 106 L236 100 L239 104 L134 111Z','#805641');
  pine(c,16,124,1.0,'#3b5b48','#617b58');pine(c,272,117,1.13,'#3d594a','#72865c');pine(c,304,130,.78,'#45614d','#687e58');
  c.save();c.translate(61,119);c.scale(.94,.94);
  path(c,'M-25 14 L-20 -58 L-15 -58 L-19 14Z','#b45338', '#753c31',1);
  path(c,'M22 14 L17 -58 L23 -58 L29 14Z','#b45338', '#753c31',1);
  path(c,'M-41 -70 Q0 -58 42 -70 L40 -63 Q1 -53 -39 -63Z','#354a43');
  path(c,'M-38 -63 Q0 -54 40 -63 L38 -57 Q0 -51 -37 -57Z','#b95235', '#783e2c',.7);
  box(c,-32,-45,66,5,'#b95235');box(c,-2,-55,6,13,'#a64b34');
  c.restore();
  for(const [x,y] of [[113,132],[251,131],[130,121],[234,118]]){box(c,x,y-10,4,10,'#666951');path(c,'M'+(x-3)+' '+(y-10)+'l5 -5 5 5Z','#455b4b');}
}
function enoshima(c) {
  paperSky(c,'#c4cdbc','#ffe3ba');oval(c,255,37,23,23,'#e1a17c');
  path(c,'M3 97 L71 64 L82 49 L91 51 L107 69 L155 96Z','#899ea0');
  path(c,'M62 70 L82 49 L91 51 L104 66 L96 64 L91 61 L86 64 L81 60 L74 66Z','#f6e9c8');
  hills(c,'#a2ae96',98,2.7);water(c,96,'#578995','#cccfb4');
  path(c,'M70 116 Q92 99 104 95 L124 86 L147 64 L181 66 L206 61 L231 66 L248 79 L271 85 L297 107 L322 117 L322 123 L84 122Z','#4a6553',ink,1);
  path(c,'M93 110 L122 98 L151 77 L177 80 L204 73 L234 78 L252 92 L270 94 L292 108Z','#71845d');
  path(c,'M67 120 L98 109 L125 109 L146 98 L174 103 L194 93 L222 101 L255 94 L284 105 L309 107 L325 117 L300 125 L266 121 L230 126 L198 118 L168 121 L131 116 L105 124Z','#93886d','#635f51',.8);
  for(let i=0;i<24;i++){const x=93+i*9;const y=108+Math.sin(i*2)*5;line(c,x,y,x+8,y-2,'#c1ad88',1);}
  path(c,'M186 72 L189 40 L190 29 L194 29 L195 41 L197 73Z','#dedac0',ink,.9);
  path(c,'M187 39 L184 32 L187 26 L196 26 L199 32 L196 39Z','#bfc7b8',ink,.9);
  box(c,188,25,7,2,ink);line(c,192,25,192,15,ink,1);
  for(let y=46;y<70;y+=5)line(c,189,y,195,y+3,'#647977',.7);
  path(c,'M-5 142 Q14 119 35 117 Q24 130 48 130 Q31 138 17 140 Q37 133 60 135 L77 141 Q48 139 33 151Z','#e4e4ca');
  path(c,'M-5 147 Q15 128 31 123 Q16 135 14 143 Q35 136 48 138 L29 152Z','#1f546d');
}
const drawings = [yokohama, kamakura, enoshima];
// 新增沿线地标以各自的建筑轮廓、水岸或树形识别。坐标与原来的纸片一致。
function travelSymbol(c,k){
  if(k>=9){westernSymbol(c,westernStops[k-9].id);return;}
  if(k===3){
    path(c,'M14 39 Q42 32 73 13 Q102 33 139 36 L133 44 Q78 55 18 46Z','#425c57',ink,1.5);
    path(c,'M26 34 L73 17 L117 33 L82 28 L59 30Z','#80938a');
    box(c,24,46,12,47,'#aa4434');box(c,117,44,12,49,'#aa4434');box(c,32,49,87,6,'#ab5039');
    oval(c,77,66,17,22,'#b84936',ink,1.3);box(c,69,45,16,5,'#463d34');box(c,69,85,16,5,'#584837');
    c.fillStyle=ivory;c.font='bold 16px serif';c.fillText('雷',69,67);c.fillText('門',69,82);
    path(c,'M18 94 L134 92 L141 98 L12 100Z','#a8a38a',ink);
  }else if(k===4){
    path(c,'M8 58 L21 58 L22 48 L40 47 L45 57 L65 57 L75 45 L87 56 L108 56 L110 44 L130 45 L135 54 L143 56 L142 92 L9 94Z','#ad6249',ink,1.5);
    for(const x of [30,121]){path(c,'M'+(x-12)+' 47 Q'+(x-10)+' 35 '+x+' 29 Q'+(x+9)+' 34 '+(x+13)+' 46Z','#476266',ink);line(c,x,30,x,23,ink,1.4);}
    for(let x=18;x<=136;x+=10){box(c,x,63,4,8,ivory);box(c,x,76,4,10,'#567074');}
    path(c,'M64 91 L64 75 Q74 58 84 75 L84 91Z','#41585b',ivory,1.7);line(c,10,90,141,89,'#ebd7aa',3);
  }else if(k===5){
    oval(c,72,86,66,12,'#7caaa4',ink);path(c,'M24 86 Q44 63 65 80 Q84 74 100 88Z','#799766');
    path(c,'M42 63 L80 58 L83 78 L42 80Z','#c59964',ink);path(c,'M33 64 Q46 57 54 46 L64 43 L88 56 L96 58 L88 65Z','#4a6154',ink,1.5);
    for(const x of [48,60,73])box(c,x,65,4,11,'#f2dfb5');pine(c,112,82,.93,'#45694e','#718b58');
    path(c,'M4 89 Q21 79 43 78 L44 82 Q23 83 6 94Z','#a76c47',ink);
  }else if(k===6){
    path(c,'M39 98 Q62 78 61 63 Q51 58 44 43 L51 42 L67 56 L78 31 L87 29 L81 60 Q93 61 111 46 L113 51 L88 73 Q86 84 107 94 L90 94 L79 88 L74 98 L62 96 L65 85Z','#866348',ink,1.5);
    for(const [x,y,r] of [[37,47,19],[52,34,25],[82,25,22],[102,36,22],[115,50,20],[72,44,25]]){oval(c,x,y,r,r*.72,'#527555',ink,.9);oval(c,x-3,y-4,r*.73,r*.42,'#769367');}
    path(c,'M54 73 Q73 82 96 68',null,'#d9bb73',3);for(let j=0;j<4;j++)path(c,'M'+(63+j*8)+' 76 l-1 6 l4 -2 l-2 5',null,ivory,1.5);
  }else if(k===7){
    path(c,'M10 80 Q40 58 75 65 Q109 61 136 75 L143 91 Q85 104 12 96Z','#75a29b',ink,1.4);
    for(const [x,y] of [[25,88],[49,83],[72,77],[96,75],[117,77]]){oval(c,x,y,10,4,'#687b71',ink,.8);oval(c,x,y-2,9,3,'#c6bc99');}
    path(c,'M14 70 Q51 39 91 58 L91 64 Q49 49 16 77Z','#956e49',ink);for(const [x,y] of [[19,68],[43,56],[69,54],[89,59]])line(c,x,y,x,y+14,'#795a40',2.5);
    pine(c,118,73,.80,'#446a52','#739567');
  }else{
    path(c,'M7 91 L141 87 L145 96 L10 99Z','#71979c',ink);path(c,'M12 60 L99 54 L122 62 L122 82 L13 88Z','#d9c297',ink,1.4);
    path(c,'M6 62 L32 44 L56 53 L82 38 L110 49 L135 59 L117 65 L84 54 L55 61 L31 56Z','#506f75',ink);
    for(let x=24;x<103;x+=17)box(c,x,66,10,15,'#68837d');
    path(c,'M66 86 L137 81 L128 92 L80 95Z','#ae5943',ink);box(c,98,72,20,9,'#f3e4bc');line(c,115,73,115,51,ink,1.5);
  }
}
// 立标只印地标自身，空隙透出地图，包括摩天轮的辐条之间和鸟居的门洞。
export function printSymbol(canvas,index){
  const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);
  c.save();c.scale(canvas.width/150,canvas.height/105);c.lineCap='round';c.lineJoin='round';
  if(index===0){
    path(c,'M8 95 L14 65 L18 63 L20 31 L28 24 L36 28 L37 57 L43 62 L49 95Z','#708d91',ink,1.6);
    path(c,'M18 91 L23 66 L24 35 L28 30 L31 32 L33 89Z','#e2d4aa');
    for(let y=35;y<91;y+=5)line(c,24,y,31,y-1,'#627d81',.8);
    path(c,'M44 95 Q49 68 65 54 Q54 79 59 94Z',ivory,ink,1.4);
    const x=99,y=48,r=35;
    for(let j=0;j<24;j++){const a=j*Math.PI/12,xx=x+r*Math.cos(a),yy=y+r*Math.sin(a);line(c,x,y,xx,yy,'#9b654d',1);box(c,xx-2,yy,4,3.3,'#98523e');}
    oval(c,x,y,r,r,null,'#a35a45',2.4);oval(c,x,y,r-4,r-4,null,'#ab8563',.9);
    line(c,82,93,x,y,'#3d5359',4);line(c,115,93,x,y,'#3d5359',4);oval(c,x,y,3,3,ivory,ink);
    path(c,'M4 96 L127 93 L139 96 L131 100 L7 101Z','#84978c',ink,1);
  }else if(index===1){
    box(c,71,65,51,24,'#b55e41');box(c,77,68,40,20,'#e0bd88');
    for(let x=73;x<=121;x+=12)box(c,x,66,3,23,'#88412d');
    path(c,'M62 65 Q83 61 94 44 L100 38 Q117 57 137 59 L144 56 L138 66 Q94 73 62 68Z','#3b5750',ink,1.5);
    path(c,'M70 64 Q87 59 100 43 Q112 58 131 62 Q102 58 90 64Z','#8e9a83');
    pine(c,129,96,.54,'#49634d','#7a8964');
    path(c,'M23 94 L27 34 L34 33 L30 95Z M66 95 L61 34 L67 34 L74 95Z','#b45036','#733f31',1.6);
    path(c,'M9 22 Q48 32 85 19 L83 26 Q51 39 12 29Z','#354d49',ink,1.4);
    path(c,'M13 29 Q51 37 82 26 L81 32 Q48 42 15 35Z','#cb6a43','#81422d',1.1);
    box(c,17,47,62,5,'#a44c34');box(c,43,35,7,14,'#925034');
    path(c,'M12 96 Q39 91 53 95 L83 92 L124 89 L140 95 L133 98 L16 100Z','#a8aa82','#67755d',1);
  }else if(index===2){
    path(c,'M4 89 Q24 75 33 70 L45 60 L54 57 L65 46 L78 42 L87 37 L99 45 L109 61 L123 68 L140 85 L144 91 L128 96 L9 95Z','#52745a','#375447',1.7);
    path(c,'M21 84 L42 68 L55 66 L70 48 L78 53 L87 43 L106 62 L118 68 L132 85Z','#81936b');
    path(c,'M82 42 L84 17 L89 17 L92 44Z','#eee0b7',ink,1.2);
    path(c,'M83 17 L80 12 L82 7 L92 7 L94 12 L91 17Z','#b5c4b7',ink,1.2);
    line(c,87,7,87,2,ink,1.4);
    path(c,'M4 85 L19 84 L30 76 L45 78 L53 70 L71 75 L85 68 L100 75 L116 72 L132 81 L146 88 L138 96 L115 93 L94 98 L72 91 L48 96 L32 91 L8 97Z','#9a8b70','#5e6353',1.2);
    path(c,'M3 98 Q13 86 19 88 Q14 94 27 91 Q22 99 38 94 Q52 91 53 97 L70 99 Q44 103 25 99 L7 102Z','#e9e9d2','#729399',1);
  }
  if(index>=3) travelSymbol(c,index);
  c.restore();
  // 沿实际剪影留一圈纸白，让平放的鸟居、摩天轮也能从地图底色上辨出来。
  const edge=document.createElement('canvas');edge.width=canvas.width;edge.height=canvas.height;
  const e=edge.getContext('2d');e.drawImage(canvas,0,0);
  e.globalCompositeOperation='source-in';e.fillStyle='#f5ebcd';e.fillRect(0,0,edge.width,edge.height);
  c.save();c.globalCompositeOperation='destination-over';
  const rim=canvas.width*.012;
  for(let i=0;i<8;i++)c.drawImage(edge,rim*Math.cos(i*Math.PI/4),rim*Math.sin(i*Math.PI/4));
  c.restore();
}
export function printCard(canvas,index) {
  const c=canvas.getContext('2d');
  const width=canvas.width || 640;
  c.setTransform(width/320,0,0,canvas.height/150,0,0);
  c.lineJoin='round'; c.lineCap='round';
  if(index<3)drawings[index](c);
  else{paperSky(c,'#e8d9b5','#afc2a5');c.save();c.translate(45,-6);c.scale(1.55,1.55);travelSymbol(c,index);c.restore();}
  let seed=139+index;
  const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<1850;i++){
    const x=noise()*320,y=noise()*150;
    c.fillStyle=i%3?'rgba(251,237,200,.13)':'rgba(59,45,28,.085)';
    c.fillRect(x,y,.25+noise()*1.35,.3+noise()*.6);
  }
}
// 地图剪影、电视台标和详情均使用同一幅裁纸，不为每个镜头下载大图。
function westernSymbol(c,id){
  const paper='#efe1b9',red='#b75b43',teal='#446b75',green='#72865c',deep='#3c594c',gold='#d3a354',wood='#966c4d',stone='#ad9f80';
  const shape=(d,col,weight=1.35)=>path(c,d,col,ink,weight);
  const rect=(x,y,w,h,col)=>box(c,x,y,w,h,col);
  const dot=(x,y,rx,ry,col)=>oval(c,x,y,rx,ry,col,ink,1);
  const pen=(x,y,X,Y,col=ink,w=1.4)=>line(c,x,y,X,Y,col,w);
  function ground(col){shape('M7 93 Q25 86 46 89 L79 86 Q112 84 141 92 L130 98 L33 100Z',col);}
  function water(){shape('M6 90 Q29 82 48 86 T90 85 Q114 80 144 89 L133 96 Q92 93 65 98 Q26 101 6 94Z','#84a8a6');for(let j=0;j<5;j++)pen(19+j*23,92-j%2*3,28+j*23,91-j%2*3,'#e5e0bf',1.5);}
  function hill(x,y,w,h,col){c.save();c.translate(x,y);c.scale(w/90,h/52);shape('M0 52 Q13 36 21 34 L39 12 Q46 8 51 0 Q58 9 65 19 L79 36 L90 52Z',col);path(c,'M48 4 L55 24 L72 46 L58 37 L49 28 L38 31Z','#69806a');c.restore();}
  function tree(x,y,size=1){pine(c,x,y,size,deep,'#88976a');}
  function roof(x,y,w,h,col){shape('M'+(x-w/2)+' '+y+' Q'+(x-w*.27)+' '+(y-3)+' '+x+' '+(y-h)+' Q'+(x+w*.25)+' '+(y-3)+' '+(x+w/2)+' '+(y-2)+' L'+(x+w*.45)+' '+(y+5)+' Q'+x+' '+(y+10)+' '+(x-w*.46)+' '+(y+6)+'Z',col);}
  function windows(x,y,n,gap,col=teal){for(let j=0;j<n;j++){rect(x+j*gap,y,5,9,col);pen(x+j*gap+2,y,x+j*gap+2,y+9,paper,.6);}}
  function castle(tiers,col,tiles,flag=false){
    ground('#a9a385');shape('M22 91 L33 72 L106 69 L125 91Z',stone);
    for(let j=0;j<tiers;j++){const w=82-j*13,y=73-j*14;rect(71-w*.41,y-13,w*.82,16,col);windows(71-w*.32,y-10,Math.floor(w/14),12,col===paper?teal:paper);roof(71,y-13,w+14,11,tiles);}
    if(flag){pen(70,17,70,6);shape('M71 6 L88 10 L71 14Z',gold);}
  }
  function waterfall(n){ground(green);hill(7,20,105,70,deep);hill(46,32,89,60,green);
    shape(n===1?'M69 34 L83 30 Q79 51 86 65 L82 86 L65 86 Q75 66 70 61Z':'M61 40 L76 33 L72 54 L64 65 L67 83 L49 88 Q58 75 55 64 L64 52Z','#c6ded1');
    water();tree(27,85,.49);tree(120,89,.55);}
  function arcade(name,col){ground('#b4a387');shape('M12 88 L12 45 L32 30 L119 30 L138 45 L138 88 L122 90 L122 55 L30 55 L29 91Z',col);
    shape('M12 45 L31 27 L121 27 L138 44 L130 46 L115 37 L36 37 L21 47Z',teal);rect(41,37,67,17,paper);
    c.fillStyle=ink;c.font='bold 12px serif';c.textAlign='center';c.fillText(name,75,50);
    for(const x of [31,113]){rect(x,58,7,26,wood);dot(x+4,62,5,7,red);} }
  function garden(hump){water();hill(26,hump?28:48,hump?90:58,hump?60:39,green);tree(29,85,.55);tree(117,87,.48);shape('M54 89 Q75 69 98 86 L97 89 Q74 77 57 92Z',red);}
  function house(x,y,w,col,tiles){rect(x-w*.4,y-24,w*.8,24,col);roof(x,y-25,w,20,tiles);windows(x-w*.27,y-20,Math.max(2,Math.floor(w/14)),10);}
  function shop(col){ground(stone);rect(19,53,109,36,paper);windows(26,63,7,13);shape('M13 54 L27 36 L119 36 L137 53 L130 58 L18 59Z',col);for(let j=0;j<7;j++)rect(25+j*14,56,7,9,j%2?paper:col);}
  switch(id){
    case 'imou':water();for(let j=0;j<11;j++){const x=18+j*10,y=39+(j*13%29);pen(x,88,x+5,y,deep,1.6);pen(x+2,76,x-4,y+13,green,2);dot(x+5,y,2.4,7,'#a28251');}shape('M34 94 L76 74 L91 75 L54 96Z',wood);break;
    case 'osu':arcade('大須',red);break;
    case 'nagoya':ground(green);house(52,89,75,paper,deep);house(95,86,76,paper,'#577369');pen(39,70,39,88,red,2);dot(94,38,3,3,gold);break;
    case 'yanagase':arcade('柳ケ瀬','#74a39a');break;
    case 'ukai':water();shape('M14 74 Q53 85 107 68 L96 83 Q57 96 25 85Z',wood);pen(91,72,110,36,wood,3);shape('M102 39 Q96 30 106 23 L108 12 L113 26 L118 21 Q124 38 114 41Z','#d97639');dot(66,56,4,5,wood);pen(64,61,60,72,deep,5);for(let j=0;j<3;j++){const x=102+j*11;dot(x,83+j%2*3,6,3,ink);pen(x+3,81,x+6,74,ink,2);}break;
    case 'yoro':waterfall(1);break;
    case 'hikone':castle(3,paper,'#576b66');break;
    case 'lacollina':ground('#91a169');shape('M12 71 Q43 56 67 29 Q82 20 96 46 L139 69 L134 74Z','#81965a');rect(23,74,104,17,paper);windows(33,78,7,13);for(let j=0;j<13;j++)pen(25+j*8,67-(6-Math.abs(j-6))*3,28+j*8,63-(6-Math.abs(j-6))*3,'#bdba75',1.6);break;
    case 'otsu':water();hill(28,46,83,37,green);shape('M81 74 L98 38 L98 75Z',paper);pen(99,36,99,80);shape('M76 78 L113 77 L105 84 L83 84Z',wood);break;
    case 'kiyomizu':ground(green);for(let x=25;x<110;x+=13){pen(x,67,x,94-(x%9),wood,4);pen(x,73,x+12,85,wood,2);}pen(18,68,119,68,red,5);house(72,65,92,wood,'#59665b');tree(126,91,.48);break;
    case 'nishiki':shop(red);for(let j=0;j<6;j++)rect(30+j*15,38,8,10,[gold,teal,red][j%3]);break;
    case 'arashiyama':ground(green);for(let i=0;i<10;i++){const x=16+i*12,top=8+(i*19)%33,sway=i%2?3:-4;pen(x,88,x+sway,top,i%2?deep:green,4);for(let j=0;j<4;j++){pen(x-2,top+8+j*11,x+3,top+8+j*11,paper,.85);pen(x,top+j*9,x+(j%2?-8:9),top-4+j*9,green,1.4);}}break;
    case 'minoh':waterfall(2);dot(109,48,9,6,'#be7448');dot(117,54,7,5,'#ca8950');break;
    case 'osakacastle':castle(4,paper,'#548579',true);break;
    case 'dotonbori':water();rect(16,48,36,36,'#ad6556');rect(54,31,33,50,teal);rect(89,43,39,41,gold);windows(20,56,3,10);dot(105,59,13,8,red);for(const x of [89,120]){pen(x,55,x+(x<100?-9:10),50,red,3);pen(x,61,x+(x<100?-9:10),66,red,3);}pen(62,53,68,46,paper,2.5);pen(68,46,76,56,paper,3);dot(70,39,3,3,paper);break;
    case 'maya':ground(green);hill(9,29,105,65,deep);shape('M84 73 L128 62 L136 69 L89 80Z',wood);pen(94,77,94,90,wood,3);pen(127,70,127,86,wood,3);break;
    case 'harborland':water();rect(15,52,99,34,'#b97558');shape('M10 52 L34 33 L67 46 L82 32 L119 50Z',teal);windows(25,62,7,12);pen(125,85,125,35,wood,3);pen(125,35,104,46,wood,3);break;
    case 'himeji':castle(4,'#f3e7cf','#657071');house(113,91,42,paper,'#63716c');break;
    case 'korakuen':garden(false);break;
    case 'kurashiki':water();house(48,82,63,paper,'#536269');house(95,79,63,paper,'#536269');tree(126,87,.43);break;
    case 'kojima':ground(stone);pen(19,35,132,24,wood,2);for(let j=0;j<3;j++){const x=22+j*35,y=33-j*3;c.save();c.translate(x,y);shape('M0 0 L24 0 L23 19 L26 48 L15 48 L12 22 L9 47 L-1 45 L2 18Z',['#36576e','#637f8a','#3b617c'][j]);pen(4,6,21,6,paper,1);pen(12,7,12,17,paper,1);c.restore();}break;
    case 'onomichi':water();hill(8,26,112,61,green);shape('M49 46 L111 34 L119 39 L52 52Z',paper);pen(65,49,65,62,teal,3);pen(106,40,106,56,teal,3);break;
    case 'okonomimura':ground(stone);shape('M14 80 L37 66 L136 69 L117 88 L20 91Z',teal);dot(73,66,33,14,'#bd824b');for(let j=0;j<6;j++)pen(49+j*8,63,55+j*8,72,'#efe0a1',2);shape('M106 55 L118 58 L113 72 L100 69Z','#b6c2b7');pen(114,56,121,31,wood,4);break;
    case 'itsukushima':water();for(const x of [46,97]){pen(x,37,x-2,88,'#9c4836',8);pen(x+6,63,x+10,87,red,4);}shape('M20 27 Q74 37 126 23 L122 31 Q76 43 24 35Z',deep);pen(30,37,119,33,red,5);pen(32,53,117,51,red,5);rect(69,34,10,17,wood);break;
    case 'kintai':water();for(let i=0;i<5;i++){const x=8+i*26;shape('M'+x+' 73 q13 -35 26 0 l0 6 q-13 -29 -26 0Z','#b78756');rect(x+23,75,6,11,stone);}break;
    case 'akiyoshi':ground(green);hill(12,42,117,48,'#9d9f69');for(let i=0;i<9;i++){const x=19+i*13,y=78+(i*7%11);shape('M'+x+' '+y+'l2 -11 l5 -4 l5 12 l-2 4Z','#ded8b9',.8);}break;
    case 'karato':shop(teal);dot(78,49,17,10,'#a5b3a3');shape('M93 48 L104 40 L103 56Z','#668783');dot(68,47,2,2,ink);break;
    case 'mojiko':water();rect(25,59,97,28,paper);rect(59,36,30,48,'#cbbf94');roof(73,37,38,19,teal);roof(40,58,42,13,teal);roof(105,58,41,12,teal);windows(31,64,7,12);dot(74,45,6,6,paper);pen(74,45,74,41);break;
    case 'nakasu':ground(stone);rect(28,62,85,15,wood);for(const x of [32,106])pen(x,51,x,90,wood,4);shape('M17 50 L30 28 L112 25 L130 47 L120 53 L22 56Z',red);for(let j=0;j<5;j++)rect(30+j*17,51,13,12,'#e3be8d');dot(117,62,7,11,gold);for(let j=0;j<3;j++){rect(39+j*23,80,13,4,teal);pen(42+j*23,84,41+j*23,91,teal,2);}break;
    case 'kora':ground(green);hill(9,26,115,65,green);tree(25,86,.45);pen(87,58,86,83,red,4);pen(104,58,106,81,red,4);pen(81,58,111,55,deep,4);break;
    case 'tosu':ground(green);shape('M9 63 L40 47 L111 46 L141 60 L119 87 L39 90Z','#8faaa3');shape('M27 64 L51 56 L100 55 L123 63 L103 76 L48 78Z','#7d9a66');for(const x of [24,122]){pen(x,70,x,28,teal,2);rect(x-7,25,14,5,paper);}pen(48,77,101,75,paper,1);break;
    case 'mitarai':waterfall(2);tree(105,85,.65);break;
    case 'yoshinogari':ground(green);house(42,88,53,wood,'#ac8b5d');for(const x of [83,106])pen(x,57,x,90,wood,5);rect(78,48,33,15,wood);roof(94,48,48,24,'#a5875c');pen(77,75,111,75,wood,3);break;
    case 'kumamotojo':castle(4,'#515954','#454f51');break;
    case 'suizenji':garden(true);break;
    case 'yatsushiro':water();shape('M13 70 L132 65 L120 84 L33 90Z','#556e78');rect(36,56,80,13,paper);rect(49,44,53,13,paper);rect(72,31,13,13,red);windows(42,57,7,10);dot(24,85,6,6,'#4e5046');break;
    case 'izumi':ground(green);shape('M12 77 L119 68 L137 76 L138 87 L17 96Z',stone);house(82,76,64,paper,'#52645a');for(let j=0;j<8;j++)dot(22+j*14,74-j%3,6,5,green);rect(62,72,18,18,wood);roof(71,70,32,12,deep);break;
    case 'sakurajima':water();hill(12,22,125,65,'#8b8278');shape('M31 76 L59 51 L71 44 L80 31 L91 44 L75 52 L64 66Z','#b09a85');shape('M8 90 L25 80 L40 84 L56 75 L75 85 L99 83 L127 88 L137 95Z','#686d65');break;
    case 'tenmonkan':arcade('天文館',teal);rect(45,68,59,19,'#c19e54');windows(50,69,5,9);dot(57,89,4,4,ink);dot(92,89,4,4,ink);break;
  }
}
export function airplane(c,heading){
  c.save();c.rotate(heading);c.save();c.translate(3,8);path(c,'M-42 -4 L-6 -5 L-19 -32 L-11 -36 L10 -6 L38 -5 Q53 0 38 5 L10 6 L-12 35 L-20 32 L-7 5 L-42 4Z','#4a596654');c.restore();
  path(c,'M-43 -4 L-13 -5 L-25 -32 L-17 -35 L10 -6 L38 -5 Q55 0 38 5 L10 6 L-17 35 L-25 32 L-13 5 L-43 4 L-51 16 L-55 15 L-51 0 L-55 -14 L-51 -16Z','#eee4c6',ink,1.8);
  path(c,'M21 -4 L31 -3 L34 0 L31 3 L21 4 L25 0Z','#486e7a');path(c,'M-42 -3 L-28 -2 L-28 2 L-42 3Z','#ad553f');
  for(const sign of [-1,1])oval(c,-16,sign*23,3.8,3.8,'#b9624a');c.restore();
}
// 模型的局部正 X 指向车头或船艏。高度单独朝屏幕上方抬起，转向时车身不会倒置。
export function vehicle(c,boat,time,heading){
  const cos=Math.cos(heading),sin=Math.sin(heading);
  function deck(height,draw){
    c.save();c.transform(cos,sin,-.78*sin,.78*cos,0,-height);draw();c.restore();
  }
  c.lineCap='round';c.lineJoin='round';
  if(boat){
    const hull='M-46 -13 Q-20 -18 18 -14 Q41 -12 55 0 Q41 12 18 14 Q-20 18 -46 13 Q-51 0 -46 -13Z';
    deck(0,()=>{
      for(const side of [-1,1])for(let k=0;k<2;k++){
        const y=side*(8+6*k),drift=Math.sin(time*4+k)*2;
        path(c,'M-42 '+y+' Q-56 '+(y+side*3)+' '+(-70-k*7+drift)+' '+(y+side*7),null,'#e5edde',2-k*.6);
      }
      path(c,hull,'#954b3e',ink,1.5);
    });
    deck(4,()=>{
      path(c,hull,'#ebdcba',ink,1.6);
      path(c,'M20 -10 Q39 -8 48 0 Q39 8 20 10Z','#cfb48d','#a58d69');
      oval(c,36,0,2.3,2.3,'#5b7072');
      path(c,'M-35 -11 L14 -11 L22 -7 L22 7 L14 11 L-35 11Z','#9cb6b2',ink,1.5);
    });
    deck(10,()=>{
      path(c,'M-36 -10 L12 -10 L18 -6 L18 6 L12 10 L-36 10Z','#eee3c8',ink,1.3);
      path(c,'M11 -9 L16 -6 L16 6 L11 9Z','#3b646e');
      for(let i=0;i<5;i++)for(const side of [-1,1])box(c,-30+8*i,side<0?-10:7,5,3,'#416a75');
      path(c,'M-31 -5 L7 -5 L10 0 L7 5 L-31 5Z','#af5c48','#854a3c');
      for(const x of [-24,-11,2])line(c,x,-4,x,4,'#dbbaa0',1);
    });
    return;
  }
  const body='M-42 -16 Q-39 -20 -29 -20 L19 -20 Q34 -19 42 -12 Q48 -5 44 11 Q41 18 26 19 L-33 19 Q-43 18 -44 10Z';
  deck(0,()=>{
    oval(c,0,1,47,21,'rgba(58,49,36,.20)');
    for(const x of [-27,24])for(const y of [-21,15])path(c,'M'+x+' '+y+'h12q2 0 2 3v3h-15v-3q0 -3 1 -3Z','#2d4142');
    path(c,body,'#854335','#4e4441',1.7);
  });
  deck(5,()=>{
    path(c,body,'#c44f3e','#50473d',1.6);
    path(c,'M20 -15 Q35 -15 40 -9 L40 9 Q35 15 20 15Z','#dc6651','#af4837',1);
    for(const side of [-1,1]){
      oval(c,40,side*10,2.7,3.4,'#ffe4a4','#765b42',.8);
      box(c,-43,side*12-2,3,4,'#893627');
      line(c,-30,side*16,15,side*16,'#efd8a8',1.1);
    }
    path(c,'M-36 -13 L-29 -17 L11 -17 L24 -12 L24 12 L11 17 L-29 17 L-36 13Z','#68828a',ink,1.2);
    path(c,'M18 -13 L24 -10 L24 10 L18 13Z','#a7c0be');
  });
  deck(12,()=>{
    path(c,'M-30 -11 Q-29 -14 -23 -14 L5 -14 Q11 -14 13 -10 L13 10 Q11 14 5 14 L-24 14 Q-30 14 -30 9Z','#ebd4ad','#6f6452',1.4);
    for(const y of [-10,10])line(c,-24,y,4,y,'#695f52',1.4);
    path(c,'M-23 -7 L-4 -7 Q-2 -7 -2 -4 L-2 5 Q-2 7 -5 7 L-23 7Z','#b57f4e','#715336',1.2);
    for(const x of [-19,-7])line(c,x,-6,x,6,'#634f3a',1.8);
  });
}
