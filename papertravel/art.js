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
// 每块色纸在本地坐标中有一条偏向右下的厚边，前层压住后层，开孔里露出原地图。
function cut(c, d, color, edge = '#665345') {
  const shape = new Path2D(d);
  c.save();
  c.translate(1.15, 1.9);
  c.fillStyle = edge;
  c.fill(shape, 'evenodd');
  c.restore();
  c.fillStyle = color;
  c.fill(shape, 'evenodd');
  c.strokeStyle = '#44382c69';
  c.lineWidth = .65;
  c.stroke(shape);
}
let fibres;
export function fibreSheet() {
  if (!fibres) {
    fibres = document.createElement('canvas');
    fibres.width = fibres.height = 96;
    const g = fibres.getContext('2d');
    let seed = 617;
    const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for (let i=0;i<430;i++) {
      const x=random()*96, y=random()*96, size=.4+random()*3.4;
      line(g,x,y,x+size,y+size*(random()-.6),i%3?'#fff4d938':'#392f2922',.4+random()*.75);
    }
  }
  return fibres;
}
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
    // 雷门的前后两排柱脚夹出门洞。灯笼的宽肩、金属底座和纸褶在手机上仍能分开。
    cut(c,'M13 94 L23 89 L130 89 L142 94 L134 99 L16 99Z','#c4b294');
    for(const x of [26,111]) {
      cut(c,'M'+x+' 45 h12 v47 h-12Z','#813d31');
      box(c,x+3,50,5,31,'#a5573f');
    }
    cut(c,'M15 41 L130 38 L134 51 L13 54Z','#944234');
    for(const x of [17,120]){
      cut(c,'M'+x+' 46 h12 l-1 45 h-11Z','#c44f36');
      box(c,x+2,52,2,32,'#e99b65');box(c,x-1,88,14,4,'#654f3c');
    }
    cut(c,'M4 37 Q32 34 45 22 L48 14 Q76 16 98 12 L104 22 Q119 31 144 29 L138 39 Q87 55 10 45Z','#384c49');
    path(c,'M9 37 Q45 33 51 19 Q75 21 98 17 Q114 32 134 32 Q95 44 25 41Z','#617773');
    path(c,'M8 42 Q75 54 139 35 L137 40 Q82 56 11 46Z','#d7ab71');
    cut(c,'M62 42 Q74 40 83 41 L83 47 L62 48Z','#574438');
    cut(c,'M59 48 Q49 51 49 63 Q48 79 59 84 Q70 90 84 84 Q96 78 96 62 Q97 49 84 46 Q72 44 59 48Z','#cf4b37','#793c2f');
    path(c,'M57 50 Q49 64 58 79 Q61 84 66 85 Q56 70 62 48Z','#e77b4b');
    path(c,'M87 48 Q98 65 86 82 L80 85 Q88 64 84 48Z','#9f392c');
    for(const y of [54,61,70,78])path(c,'M54 '+y+' Q73 '+(y+3)+' 92 '+(y-1),null,'#873e308a',.9);
    // 大墨笔贴合弧面，远看由纸褶与承托金圈识别灯体。
    path(c,'M62 53 Q72 50 83 52 L78 55 L68 57 L64 61 L61 60Z M66 62 Q73 58 83 61 L80 65 L75 66 L72 73 L66 77 L68 68 L62 69Z M77 70 L83 67 L82 76 L77 81 L73 81Z','#44332c');
    cut(c,'M60 84 Q72 89 84 83 L82 89 L73 93 L62 90Z','#d4aa63');
  }else if(k===4){
    // 一条低而长的红砖站舍连接两端八角鼓座和青灰圆顶。
    cut(c,'M5 91 L142 87 L146 94 L136 98 L6 98Z','#bdac92');
    cut(c,'M8 62 L52 61 L59 55 L70 47 L86 55 L92 60 L140 57 L140 90 L9 94Z','#a95842');
    for(const x of [11,107]){
      cut(c,'M'+x+' 51 l8 -10 h17 l6 9 v40 l-31 2Z','#ba6247');
      cut(c,'M'+(x-3)+' 51 q2 -6 5 -8 q1 -15 14 -21 q13 5 14 20 l5 6 l-1 4 l-35 3Z','#475e63');
      path(c,'M'+(x+4)+' 45 q2 -14 14 -19 q-7 10 -6 18Z','#8c9b96');
      line(c,x+16,24,x+16,17,'#514f46',1.6);box(c,x-1,54,33,3,'#edce9f');
      for(const u of [4,13,22]){path(c,'M'+(x+u)+' 71 v-7 q3 -6 6 -1 v8Z','#f0dbc0');box(c,x+u+1,65,3.5,6,'#4c5658');}
    }
    cut(c,'M53 61 L69 46 L87 59 L86 65 L69 53 L55 66Z','#615e56');
    path(c,'M59 90 L59 76 Q70 58 82 74 L82 90Z','#474e50','#e9cda6',3);
    for(const x of [44,52,89,97]){box(c,x,68,4,7,'#f2d8af');box(c,x,80,4,8,'#5c6261');}
    path(c,'M9 76 L58 75 M84 73 L139 71 M9 91 L139 88',null,'#e7cda4',2);
  }else if(k===5){
    // 从潮入池的缺口看见中岛，折线木桥跨过水面，桥脚之间保留透空。
    cut(c,'M4 81 Q15 69 36 67 Q48 67 55 72 Q68 76 83 69 Q106 61 124 67 L140 75 L145 84 Q132 91 111 88 Q96 91 87 97 Q67 101 51 94 Q36 87 20 92 L5 88Z','#648d86');
    path(c,'M7 80 Q29 68 44 74 Q57 85 80 76 Q99 67 111 71 M31 87 Q50 84 63 91 Q75 97 90 88 M102 83 Q116 78 133 80',null,'#b9d1bb',2.1);
    cut(c,'M43 69 Q54 61 64 63 L79 58 L97 61 L113 70 L105 75 L83 71 L58 76Z','#71865a');
    pine(c,106,62,.59,'#395e49','#82926c');
    cut(c,'M62 51 L99 48 L99 67 L62 70Z','#b98559');
    for(const x of [66,75,84]){box(c,x,53,6,12,'#e9d9ad');line(c,x+3,54,x+3,65,'#9f8865',.9);}
    cut(c,'M55 50 L66 44 L74 33 L82 30 L94 41 L106 45 L101 51 L61 55Z','#465c52');
    path(c,'M60 50 L78 35 L80 34 L71 48Z','#85907c');
    for(const [x,y] of [[12,83],[28,80],[42,84],[58,74]])line(c,x,y,x,y+8,'#69533c',2);
    cut(c,'M6 80 L27 73 L41 78 L57 66 L66 67 L43 85 L28 80 L9 87Z','#d1a875');
    path(c,'M8 78 L27 71 L41 76 L58 64',null,'#795b43',1.7);
    // 把潮闸与茶屋压在一幅园景里。开口下的水道一直通回池心。
    cut(c,'M94 88 Q108 85 117 78 L141 69 L148 76 L118 91 L104 95Z','#467f87');
    cut(c,'M107 70 L114 66 L118 69 L118 83 L110 86 L106 82Z','#818571');
    cut(c,'M132 66 L139 62 L144 65 L144 76 L136 81 L132 77Z','#848976');
    path(c,'M110 77 v-28 l28 -6 v26 M110 51 l28 -6',null,'#4f5d56',3.5);
    cut(c,'M113 53 L136 48 L136 56 L113 61Z','#9a7957');
    path(c,'M105 89 Q122 85 142 72 M115 88 l13 -5',null,'#d0e1d0',2.8);
  }else if(k===6){
    // 老樟的树冠分成三簇，反卷的板根在树脚留出可透视的小洞。
    cut(c,'M8 54 Q3 40 14 36 Q14 22 32 24 Q41 10 55 18 Q62 7 74 12 Q93 1 101 18 Q117 12 120 28 Q140 25 139 43 Q146 55 133 60 L104 54 L81 46 L62 51 L39 54 L22 60Z','#425e49');
    cut(c,'M13 42 Q19 27 33 30 Q41 16 51 23 Q64 17 65 32 Q52 33 45 44 Q29 40 17 49Z','#86a072');
    cut(c,'M78 22 Q88 12 99 20 Q113 20 116 32 Q131 30 136 42 L118 47 Q106 39 92 40Z','#70895c');
    cut(c,'M20 97 Q40 86 49 78 L58 58 L42 45 L49 42 L65 49 L67 25 L76 22 L77 51 L94 32 L102 33 L89 60 L113 48 L119 51 L91 72 Q89 88 114 96 L95 96 L79 84 L75 94 L61 97 L64 83 L50 94Z','#89623e');
    path(c,'M30 94 Q63 77 67 54 L70 36 M78 83 Q82 65 100 58 M93 91 L82 79',null,'#c09762',3);
    path(c,'M49 67 Q75 78 99 59',null,'#d6ad69',4);
    for(const [x,y] of [[56,70],[68,72],[81,70],[91,66]])cut(c,'M'+x+' '+y+' l3 1 l-1 4 l3 0 l-4 6 l-2 -2 l1 -4 l-2 -1Z',ivory);
  }else if(k===7){
    cut(c,'M5 81 Q22 68 45 66 L65 56 Q90 45 115 53 L143 62 Q122 68 104 69 Q88 72 82 84 Q62 99 30 98Z','#6b9e91');
    path(c,'M9 83 Q32 71 57 70 T100 59 M18 90 Q54 83 66 77 Q83 68 119 63',null,'#bed4b7',1.9);
    pine(c,125,59,.58,'#48674e','#839464');
    for(const [x,y,r] of [[23,91,11],[45,84,10],[65,77,9],[84,69,8],[105,62,7]]){
      cut(c,'M'+(x-r)+' '+y+' l3 -5 l'+r+' -2 l'+(r-3)+' 4 l-3 5 l-'+r+' 2Z','#b7b393','#566f65');
      line(c,x-r,y+6,x+4,y+6,'#e5e3c7',1.2);
    }
    cut(c,'M11 69 L46 48 L68 43 L72 46 L48 54 L15 77Z','#a47a50');
    for(const [x,y] of [[16,69],[34,59],[54,49]])line(c,x,y,x,y+12,'#6d5640',2.3);
  }else{
    cut(c,'M5 86 L120 77 L145 86 L142 95 L13 99Z','#749799');
    cut(c,'M11 59 L103 54 L114 60 L114 83 L12 88Z','#d9c49c');
    cut(c,'M6 60 L25 42 L48 52 L71 35 L92 46 L119 54 L114 61 L74 49 L51 60 L26 52 L11 66Z','#536d72');
    for(const x of [19,38,57,76]){box(c,x,64,13,16,'#4e6a67');box(c,x+1,62,12,5,x%2?'#ab5f43':'#768e78');}
    cut(c,'M62 85 L137 77 L127 92 L80 97Z','#ac563f');
    cut(c,'M94 69 L114 68 L121 79 L92 81Z','#ece1be');box(c,98,71,10,5,'#476b76');
    line(c,120,78,120,44,ink,2);path(c,'M89 72 L120 46 L134 75',null,'#867764',1.1);
    // 低檐前的鱼盘与右侧船舱留缝。银腹和叉尾在手机经过时仍是完整的剪影。
    cut(c,'M3 78 L42 71 L55 77 L51 90 L12 97 L3 92Z','#9a6945');
    cut(c,'M5 79 L42 73 L52 77 L48 86 L11 92Z','#e3bd83');
    for(const [x,y] of [[10,83],[23,86]]){
      path(c,'M'+x+' '+y+' q5 -8 17 -6 l6 -5 l-1 5 l4 2 l-8 1 q-9 8 -18 3Z','#6a8990','#40585c',1.2);
      path(c,'M'+(x+2)+' '+(y-1)+' q7 1 15 -4 q-5 7 -13 7Z','#e6e8cf');
      oval(c,x+4,y-2,1.2,1.2,ink);
    }
  }
}
// 路上印花只画具体的作业环境，人物与道具在同一坐标中活动。
function waysidePrint(c,kind){
  const ground=()=>cut(c,'M8 88 Q35 81 65 85 L106 82 L143 89 L132 98 L30 99Z','#a7a183');
  const shore=()=>{cut(c,'M5 83 Q30 77 55 82 T102 81 Q122 78 146 85 L138 97 L28 100Z','#7fa5a1');path(c,'M16 91 Q30 87 42 90 M83 92 Q100 88 116 90',null,'#d9e3cb',2);};
  function shop(roof,wall){
    cut(c,'M20 75 L20 47 L29 41 L107 39 L124 51 L123 78 L101 87 L38 85Z',wall);
    cut(c,'M10 52 L29 27 L105 25 L133 46 L125 53 L89 41 L32 45 L21 55Z',roof);
    for(const x of [29,55,84,114])line(c,x,52,x,80,'#775c44',3);
    path(c,'M34 50 L103 46 L103 59 Q95 63 91 57 Q85 63 78 59 Q71 65 64 60 Q53 65 50 60 L35 65Z','#526d71');
  }
  function skiff(){cut(c,'M15 76 Q42 82 98 75 L119 68 L110 81 Q70 93 30 86Z','#a98257');path(c,'M22 79 Q65 87 111 75',null,'#e3bf87',2);}
  switch(kind){
    case 'carry':
      shore();c.save();c.translate(44,7);c.scale(.72,.86);shop('#6f7162','#ccad7e');c.restore();
      cut(c,'M9 92 L88 61 L104 64 L47 99Z','#d9c394');path(c,'M11 72 q15 -3 28 0 M19 78 l19 -2',null,'#d6e1d2',2);break;
    case 'pass':
      cut(c,'M5 64 L27 42 L38 48 L57 29 L80 55 L108 32 L147 61 L143 77 L9 80Z','#83937b');
      ground();cut(c,'M10 97 Q67 76 70 64 Q78 55 108 52 Q80 64 85 70 Q74 88 46 98Z','#d9bf8d');
      path(c,'M111 79 v-29 m-8 7 h17',null,'#81674c',3.3);break;
    case 'lantern':
      ground();shop('#556d69','#c4a877');for(const x of [84,103]){line(c,x,45,x,54,ink,1);oval(c,x,60,6,8,'#d29859',ink,1);for(const dy of [-3,1,5])line(c,x-5,60+dy,x+5,60+dy,'#986e48',1);}
      cut(c,'M12 85 L32 82 L49 87 L29 92Z','#c9a77b');break;
    case 'shrimp':
      cut(c,'M12 55 L43 45 L67 20 L83 17 L94 34 L112 44 L142 54 L135 64 L22 66Z','#788b96');
      path(c,'M52 38 L68 20 L82 17 L96 38 L85 32 L80 35 L75 28 L69 34 L66 31Z','#e7e9d5');
      cut(c,'M8 70 L110 60 L144 78 L123 98 L13 97Z','#cba68b');
      for(let i=0;i<4;i++){const y=69+i*6;path(c,'M16 '+(y+5)+' L108 '+y+' l15 3 L19 '+(y+10)+'Z',i%2?'#d48676':'#bd6b5b');}
      for(let i=0;i<19;i++){const x=24+i*19%88,y=76+i*7%18;path(c,'M'+x+' '+y+' q1 3 4 0',null,'#e9a393',1.2);}break;
    case 'mochi':
      ground();shop('#63766e','#d0aa78');cut(c,'M26 76 L98 70 L133 78 L122 86 L28 89Z','#a18056');
      oval(c,97,75,14,5,'#c8a572',ink,1);for(const [x,y] of [[90,72],[98,69],[104,73]])oval(c,x,y,5,3.6,'#ddbd86','#a47e52',.8);break;
    case 'nori':
      shore();for(let j=0;j<3;j++){const x=14+j*25;cut(c,'M'+x+' 62 l62 -13 8 17 -64 15Z',j===1?'#4a705d':'#688774');for(let k=0;k<4;k++)line(c,x+k*12,63-k*2.6,x+5+k*12,75-k*2.6,'#9baf8c',1);}
      for(const [x,y] of [[14,63],[75,49],[23,81],[132,66]])line(c,x,y-9,x,y+4,'#796b51',2.4);skiff();break;
    case 'irrigate': case 'reeds': case 'weir': case 'creek':
      ground();cut(c,'M4 72 L101 58 L145 77 L105 95 L15 97Z','#a2a772');
      path(c,'M16 92 Q48 77 85 79 L125 65',null,'#689a9b',5);
      if(kind==='reeds'){for(let i=0;i<12;i++){const x=82+i*4;line(c,x,83,x-4+(i%3)*4,41+(i%4)*6,'#a38e54',2);oval(c,x-4+(i%3)*4,40+(i%4)*6,2,4,'#88734c');}}
      else if(kind==='weir'){path(c,'M23 87 Q64 79 83 73 L125 63',null,'#71979a',8);path(c,'M36 70 L71 84 L79 79 L44 65Z','#938871');path(c,'M41 75 L70 87',null,'#e8ddbf',2);}
      else if(kind==='creek'){path(c,'M18 76 L108 88 M43 68 L129 80 M60 67 L31 90 M95 62 L64 94 M125 70 L97 93',null,'#6a9899',3.3);}
      else{for(let i=0;i<4;i++)line(c,29+i*18,68-i,52+i*17,77-i,'#d9c48a',2.3);path(c,'M55 79 v-17 l14 -3 v17',null,'#836444',3);}
      break;
    case 'confluence': case 'ferry': case 'coal': case 'octopus': case 'sail':
      if(kind==='confluence'){ground();path(c,'M14 44 Q36 57 72 69 M72 37 L73 70 M131 44 Q100 53 73 69 L102 91',null,'#78a4a4',7);}
      else shore();
      skiff();
      if(kind==='sail'){for(let i=0;i<3;i++){const x=36+i*24;line(c,x,78,x,28+i*2,'#75664e',2);cut(c,'M'+(x+1)+' '+(32+i*2)+' Q'+(x+11)+' 48 '+(x+19)+' 65 L'+(x+1)+' 69Z','#eee5ca');}}
      if(kind==='coal')cut(c,'M56 77 L62 69 L66 68 L73 59 L83 64 L89 64 L99 74Z','#4c5350');
      if(kind==='octopus'){for(const x of [88,104]){oval(c,x,77,6,7,'#aa7251','#724a3c',1);oval(c,x,72,3.9,1.6,ink);}path(c,'M99 73 q1 -9 4 -8 t4 -4',null,'#a85341',2.7);}
      if(kind==='ferry'){
        for(const x of [42,68,94])line(c,x,73,x,61,'#795e43',2);
        cut(c,'M33 61 L43 52 L94 50 L105 57 L99 62Z','#ad8b56');
        for(const x of [47,84]){oval(c,x,66,2.2,2.7,'#b88965');box(c,x-2,69,5,5,'#5b7371');}
      }
      break;
    case 'pottery':
      ground();cut(c,'M13 80 Q17 54 32 43 Q58 27 82 47 L94 78Z','#a26548');
      path(c,'M27 78 Q29 52 43 57 Q50 60 52 79Z','#48453b');
      cut(c,'M71 81 L116 74 L137 81 L128 87 L75 90Z','#a2835e');
      for(const x of [88,103,118]){oval(c,x,75,6,7,'#af7050','#664a3a',1);oval(c,x,69,4.7,1.6,'#654a3a');}
      break;
    case 'camera':
      ground();cut(c,'M20 83 L26 64 L70 62 L83 78 L78 87Z','#8f998b');
      for(const [x,y,w] of [[49,63,39],[49,51,28],[50,41,18]]){box(c,x-w*.33,y-9,w*.7,11,'#e3ddbd');cut(c,'M'+(x-w*.6)+' '+(y-7)+' l'+w*.6+' -12 '+w*.65+' 11 -4 3 -'+w*.95+' 2Z','#495c56');}
      path(c,'M72 86 l58 -5 M78 93 l57 -5',null,'#726d61',2);break;
    case 'brew':
      ground();cut(c,'M23 81 L24 54 L60 35 L108 48 L115 78 L88 88Z','#e5d9b7');cut(c,'M15 56 L59 29 L113 44 L121 53 L103 50 L61 39 L26 61Z','#455954');
      cut(c,'M94 53 L91 22 L99 20 L104 54Z','#9d5a47');oval(c,82,80,12,7,'#b08a60',ink,1.2);break;
    case 'industry':
      shore();for(const [x,y,w] of [[36,55,20],[62,51,18],[86,60,25]]){box(c,x,y,w,20,'#8e9d96');oval(c,x+w/2,y,w/2,3.6,'#bbc3a7',ink,.7);}
      for(const x of [52,89,110]){box(c,x,30+x%9,4,40,'#91715b');line(c,x,39,x+4,39,'#dabe94',2);}
      path(c,'M24 67 H43 V61 H72 V70 H105',null,'#d8af68',2.7);skiff();break;
    case 'rice':
      ground();shore();cut(c,'M29 55 L75 51 L117 78 L82 93 L28 75Z','#ad9e81');
      for(let i=0;i<4;i++)line(c,37+i*7,59+i*5,77+i*8,55+i*5,'#d3c5a2',1.7);
      for(const [x,y] of [[42,62],[53,59],[91,84]]){oval(c,x,y,9,5,'#c49f65',ink,.9);line(c,x-3,y-4,x-2,y+4,'#87704a',1.4);}break;
    case 'rope':
      ground();path(c,'M12 80 Q72 73 140 78',null,'#76583e',8);path(c,'M12 79 Q72 72 140 77',null,'#c3a268',5);
      for(let i=0;i<13;i++)line(c,15+i*10,79-(i<6?i*.8:(12-i)*.8),19+i*10,75-(i<6?i*.8:(12-i)*.8),'#967448',1.8);break;
  }
}
// 印花的空隙透出地图，包括摩天轮的辐条之间和鸟居的门洞。
export function printSymbol(canvas,index){
  const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);
  c.save();c.scale(canvas.width/150,canvas.height/105);c.lineCap='round';c.lineJoin='round';
  if(typeof index==='string')waysidePrint(c,index);
  else if(index===0){
    path(c,'M8 95 L14 65 L18 63 L20 31 L28 24 L36 28 L37 57 L43 62 L49 95Z','#708d91',ink,1.6);
    path(c,'M18 91 L23 66 L24 35 L28 30 L31 32 L33 89Z','#e2d4aa');
    for(let y=35;y<91;y+=5)line(c,24,y,31,y-1,'#627d81',.8);
    path(c,'M44 95 Q49 68 65 54 Q54 79 59 94Z',ivory,ink,1.4);
    const x=99,y=48,r=35;
    for(let j=0;j<24;j++){const a=j*Math.PI/12,xx=x+r*Math.cos(a),yy=y+r*Math.sin(a);line(c,x,y,xx,yy,'#9b654d',1);box(c,xx-2,yy,4,3.3,'#98523e');}
    oval(c,x,y,r,r,null,'#a35a45',2.4);oval(c,x,y,r-4,r-4,null,'#ab8563',.9);
    line(c,82,93,x,y,'#3d5359',4);line(c,115,93,x,y,'#3d5359',4);oval(c,x,y,3,3,ivory,ink);
    cut(c,'M4 94 L125 89 L141 94 L132 99 L7 101Z','#88988c');
    // 汽车道的铁桥留三个桁架孔，横在摩天轮前的水岸。
    path(c,'M12 93 L16 84 L45 82 L54 90 L81 88 L88 92 M16 84 L26 92 L33 83 L42 91 L45 83',null,'#536b65',2.4);
  }else if(index===1){
    box(c,71,65,51,24,'#b55e41');box(c,77,68,40,20,'#e0bd88');
    for(let x=73;x<=121;x+=12)box(c,x,66,3,23,'#88412d');
    path(c,'M62 65 Q83 61 94 44 L100 38 Q117 57 137 59 L144 56 L138 66 Q94 73 62 68Z','#3b5750',ink,1.5);
    path(c,'M70 64 Q87 59 100 43 Q112 58 131 62 Q102 58 90 64Z','#8e9a83');
    cut(c,'M64 95 L81 78 L106 77 L122 92Z','#bcb29a');
    for(let j=0;j<5;j++)line(c,78-2.2*j,82+2.5*j,109+1.7*j,81+2.5*j,'#776f61',1.1);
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
    cut(c,'M3 93 L23 86 L42 87 L53 82 L76 84 L90 77 L110 80 L102 83 L81 85 L66 89 L37 91 L24 96Z','#b3a181');
    path(c,'M34 94 L50 90 L68 90 M85 90 L99 85 L118 84 M106 92 L119 88 L135 88',null,'#716553',1.8);
    path(c,'M3 98 Q13 86 19 88 Q14 94 27 91 Q22 99 38 94 Q52 91 53 97 L70 99 Q44 103 25 99 L7 102Z','#e9e9d2','#729399',1);
  }
  if(index>=3) travelSymbol(c,index);
  c.restore();
  // 同一剪影的压边与纤维只在印版生成时画一次。窄缝保持透明。
  const edge=document.createElement('canvas');edge.width=canvas.width;edge.height=canvas.height;
  const e=edge.getContext('2d');e.drawImage(canvas,0,0);
  e.globalCompositeOperation='source-in';e.fillStyle='#9d8060';e.fillRect(0,0,edge.width,edge.height);
  c.save();c.globalCompositeOperation='destination-over';
  const rim=canvas.width/150;c.drawImage(edge,1.2*rim,1.5*rim);
  e.fillStyle='#f5e9c9';e.fillRect(0,0,edge.width,edge.height);c.drawImage(edge,-.65*rim,-.8*rim);
  c.globalCompositeOperation='source-atop';c.scale(rim,rim);c.fillStyle=c.createPattern(fibreSheet(),'repeat');c.fillRect(0,0,150,105);c.restore();
}
export function printCard(canvas,index) {
  const c=canvas.getContext('2d');
  const width=canvas.width || 640;
  c.setTransform(width/320,0,0,canvas.height/150,0,0);
  c.lineJoin='round'; c.lineCap='round';
  if(index<3)drawings[index](c);
  else{
    paperSky(c,'#f1e8d4','#ddd1b3');
    const print=document.createElement('canvas');print.width=480;print.height=336;printSymbol(print,index);
    oval(c,161,132,86,5,'#83735733');
    c.drawImage(print,63,-2,196,138);
  }
  let seed=139+(typeof index==='number'?index:index.length);
  const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<1850;i++){
    const x=noise()*320,y=noise()*150;
    c.fillStyle=i%3?'rgba(251,237,200,.13)':'rgba(59,45,28,.085)';
    c.fillRect(x,y,.25+noise()*1.35,.3+noise()*.6);
  }
}
// 地图剪影、电视台标和详情均使用同一幅裁纸，不为每个镜头下载大图。
function westernSymbol(c,id){
  const paper='#efe1b9',red='#b75b43',teal='#446b75',green='#72865c',deep='#3c594c',gold='#d3a354',wood='#966c4d';
  const shape=(d,col,weight=1.35)=>path(c,d,col,ink,weight);
  const rect=(x,y,w,h,col)=>box(c,x,y,w,h,col);
  const dot=(x,y,rx,ry,col)=>oval(c,x,y,rx,ry,col,ink,1);
  const pen=(x,y,X,Y,col=ink,w=1.4)=>line(c,x,y,X,Y,col,w);
  function ground(col){shape('M7 93 Q25 86 46 89 L79 86 Q112 84 141 92 L130 98 L33 100Z',col);}
  function water(){shape('M6 90 Q29 82 48 86 T90 85 Q114 80 144 89 L133 96 Q92 93 65 98 Q26 101 6 94Z','#84a8a6');for(let j=0;j<5;j++)pen(19+j*23,92-j%2*3,28+j*23,91-j%2*3,'#e5e0bf',1.5);}
  function tree(x,y,size=1){pine(c,x,y,size,deep,'#88976a');}
  function roof(x,y,w,h,col){shape('M'+(x-w/2)+' '+y+' Q'+(x-w*.27)+' '+(y-3)+' '+x+' '+(y-h)+' Q'+(x+w*.25)+' '+(y-3)+' '+(x+w/2)+' '+(y-2)+' L'+(x+w*.45)+' '+(y+5)+' Q'+x+' '+(y+10)+' '+(x-w*.46)+' '+(y+6)+'Z',col);}
  switch(id){
    case 'imou': {
      water();
      cut(c,'M7 84 Q23 65 43 75 L62 70 L70 77 L39 87Z M87 82 L102 67 L114 72 L131 64 L143 80 L118 84Z','#879568');
      for(const [x,y] of [[18,56],[27,42],[36,62],[45,51],[102,45],[116,54],[125,37]]){
        path(c,'M'+x+' 83 q5 -18 2 -'+(84-y)+' m-2 33 q-8 -12 -8 -19',null,deep,1.7);
        oval(c,x+2,y,2.6,5.4,'#a87949');
      }
      cut(c,'M34 98 L63 78 L58 71 L90 54 L97 56 L67 72 L73 80 L51 98Z','#b18c60');
      for(const [x,y] of [[48,91],[57,84],[65,76],[71,65],[80,61]])pen(x,y,x+7,y+1,'#695742',1.1);
      for(const [x,y] of [[19,77],[31,72],[109,75]]){dot(x,y,3.2,1.7,paper);dot(x+2,y-2,1.4,2.5,paper);}
      break;
    }
    case 'osu': {
      ground('#b4a387');shape('M12 88 L12 45 L32 30 L119 30 L138 45 L138 88 L122 90 L122 55 L30 55 L29 91Z',red);
      shape('M12 45 L31 27 L121 27 L138 44 L130 46 L115 37 L36 37 L21 47Z',teal);rect(41,37,67,17,paper);
      for(const x of [47,61,75,89])path(c,'M'+x+' 40 l6 -1 l-2 8 l-5 1Z',x===61?red:gold);
      for(const x of [31,113]){rect(x,58,7,26,wood);dot(x+4,62,5,7,red);}
      cut(c,'M32 91 L35 68 L31 65 L31 54 L37 43 L42 48 L47 46 L53 42 L53 52 Q61 58 56 66 L52 69 L57 86 Q60 92 51 93Z','#eee2c2');
      cut(c,'M35 71 Q28 66 27 56 Q23 52 24 48 Q26 44 30 47 L36 61Z',paper);
      path(c,'M33 66 Q44 71 54 65',null,red,3);dot(45,72,3,3,gold);
      pen(37,57,41,56,ink,1.8);pen(47,56,51,55,ink,1.8);
      for(const [x,y,col] of [[86,63,teal],[101,69,gold]]){rect(x,y,10,14,col);pen(x+2,y+4,x+8,y+4,paper);}
      break;
    }
    case 'nagoya': {
      cut(c,'M8 88 L109 79 L143 87 L135 95 L17 99Z','#ad9672');
      cut(c,'M20 48 L101 43 L133 54 L131 82 L23 89Z','#866648');
      for(const [x,y] of [[26,50],[52,48],[84,47]]){cut(c,'M'+x+' '+y+' l22 -1 v32 l-22 2Z',x===52?'#e7c26d':'#d1a65a');}
      path(c,'M34 77 Q41 65 50 69 Q64 76 71 64 Q76 58 79 63 M38 73 L36 80 M61 71 L66 76 M32 70 Q25 64 29 59',null,'#634f36',2.6);
      for(const x of [91,96,102])pen(x,74,x-3,52,deep,1.4);
      cut(c,'M8 51 Q29 43 46 26 L95 22 L103 28 Q115 40 143 44 L138 50 L44 57Z','#484e4a');
      path(c,'M22 48 L49 29 L94 25 L101 31 L82 32 L44 47Z','#7a7661');
      cut(c,'M11 89 L112 80 L132 84 L30 94Z','#c49762');
      break;
    }
    case 'yanagase': {
      cut(c,'M9 91 L40 67 L118 64 L142 83 L127 95 L31 99Z','#b09e80');
      for(const [x,y,w] of [[72,50,44],[51,43,63],[24,36,93]]){
        path(c,'M'+x+' 85 v-'+(85-y)+' q'+w/2+' -36 '+w+' -5 v47',null,'#467d79',3.5);
      }
      cut(c,'M11 92 L11 46 Q24 22 43 21 L115 19 L136 34 L137 90 L125 89 L124 45 L115 35 L39 36 Q31 37 24 49 L23 93Z','#7aa8a1');
      path(c,'M18 48 Q37 25 52 28 L113 26',null,'#dce1ca',2);
      cut(c,'M24 54 L57 49 L69 52 L69 66 L24 89Z','#ab8863');
      cut(c,'M24 54 L51 48 L49 56 L23 65Z',red);
      cut(c,'M27 66 L42 61 L42 73 L27 81Z','#526e75');
      cut(c,'M44 60 L57 55 L56 67 L44 72Z','#d1b178');
      cut(c,'M100 52 L123 56 L124 87 L101 73Z','#a48b66');
      cut(c,'M97 49 L123 54 L126 64 L99 57Z',gold);
      path(c,'M104 63 l13 3 v11 l-13 -7Z','#496e70');
      path(c,'M52 87 L79 65 M105 84 L89 65',null,'#d8c8a0',2.3);
      for(const x of [56,67,78])cut(c,'M'+x+' 21 l10 -1 l-2 10 l-8 1Z',x===67?paper:gold);
      break;
    }
    case 'ukai': {
      water();
      cut(c,'M9 69 Q37 77 93 67 L110 60 L102 76 Q54 93 21 81Z','#875c3d');
      path(c,'M14 71 Q53 82 102 66',null,'#dfaf71',2);
      cut(c,'M46 69 L52 53 L55 49 L64 51 L68 63 L78 67 L75 71 L62 66 L57 73Z','#3d5350');
      dot(59,47,5.3,6,'#ad8460');cut(c,'M50 45 L56 39 L63 39 L66 44Z','#453e35');
      pen(88,69,108,37,wood,3);cut(c,'M98 37 L119 35 L115 47 L104 48Z','#53493e');
      cut(c,'M99 37 Q95 30 104 23 L106 12 L113 24 L119 17 Q124 31 116 38Z','#d86d3c');
      for(const [x,y] of [[106,83],[122,77],[133,86]]){
        path(c,'M71 61 Q94 70 '+x+' '+y,null,'#7c7259',1.2);
        dot(x,y,6.4,2.6,ink);path(c,'M'+(x+3)+' '+y+' q4 -3 3 -8 q1 -4 6 -3',null,ink,2.8);
      }
      break;
    }
    case 'yoro': {
      water();
      cut(c,'M7 83 L16 64 L19 35 L31 17 L44 13 L47 25 L42 47 L44 69 L33 83Z','#465e58');
      cut(c,'M43 24 L56 15 L73 8 L89 16 L91 29 L109 43 L111 57 L132 68 L141 83 L109 85 L87 72 L67 69 L58 79 L46 76Z','#656b60');
      cut(c,'M56 27 L69 18 L83 16 L83 23 L66 36 L62 50 L55 54Z M85 38 L99 44 L103 55 L92 52Z','#94a080');
      cut(c,'M42 22 Q47 17 53 20 L50 45 Q47 64 49 80 L39 86 L35 83 Q43 60 42 48Z','#f2efda');
      path(c,'M48 27 L45 56 L43 76',null,'#adcac3',2);
      cut(c,'M16 86 Q27 80 36 82 Q40 74 44 79 L47 75 L49 81 Q58 78 68 85 Q50 90 32 90Z','#d8e4d5');
      cut(c,'M70 88 l13 -11 l16 3 l4 9 l-22 5Z M108 93 l11 -10 l12 1 l8 7 l-20 4Z','#918873');
      break;
    }
    case 'hikone': {
      cut(c,'M9 92 L32 73 L103 68 L128 85 L137 93 L25 99Z','#a69a82');
      cut(c,'M31 58 L111 54 L110 77 L31 82Z','#eae2c9');
      roof(72,56,99,20,'#4b5654');
      cut(c,'M43 44 L96 39 L98 55 L42 60Z','#f1e9ce');
      roof(70,42,75,16,'#505a59');
      cut(c,'M52 24 L85 22 L86 38 L51 41Z','#eae1c6');
      roof(69,23,54,16,'#475653');
      cut(c,'M42 59 Q51 57 56 50 Q62 44 69 50 Q75 55 82 55 L78 61 Q66 62 60 56 Q53 62 42 64Z','#f2e8cc');
      for(const [x,y] of [[55,29],[73,28],[83,46],[39,65],[89,62]]){
        path(c,'M'+x+' '+(y+8)+' v-4 q0 -3 3 -4 l2 -2 l2 2 q3 0 3 4 v4Z','#465755');
      }
      for(const [x,y] of [[27,85],[45,80],[76,81],[102,75]])pen(x,y,x+11,y-1,'#736e5d',1.3);
      break;
    }
    case 'lacollina': {
      cut(c,'M6 84 L70 73 L142 82 L131 93 L41 99Z','#97a069');
      cut(c,'M5 88 L62 81 L113 75 L140 80 L111 94 L34 100Z','#81956b');
      for(const [x,y] of [[20,92],[45,93],[70,92],[95,89]])pen(x,y,x+25,y-10,'#d4bf80',2.8);
      for(const x of [26,41,57,75,91,110,126]){pen(x,64,x-1,86,'#755c43',3.4);}
      cut(c,'M8 63 Q33 54 53 33 L89 26 Q107 44 144 55 L137 66 L122 65 L115 70 L104 68 L92 74 L81 70 L66 76 L53 73 L40 78 L27 73 L17 77Z','#536d43');
      cut(c,'M7 62 Q28 55 50 34 L58 29 L91 24 Q111 44 144 54 L135 59 L126 57 L116 62 L106 60 L92 65 L80 63 L66 68 L51 65 L38 70 L25 67 L14 70Z','#91a258');
      path(c,'M19 63 Q43 50 56 34 L83 29 Q64 37 54 49Z','#b5b875');
      for(const [x,y] of [[24,62],[39,56],[61,44],[81,34],[92,45],[114,52]])path(c,'M'+x+' '+y+' l-4 -5 m5 4 l4 -8',null,'#628343',2.4);
      cut(c,'M7 86 L63 81 L92 73 L99 75 L67 86 L16 93Z','#d1b17c');
      break;
    }
    case 'otsu': {
      water();
      cut(c,'M12 72 Q28 69 44 58 L55 54 L67 55 L79 48 Q92 54 103 62 L121 65 L131 70Z','#7d957d');
      cut(c,'M4 88 L55 78 L68 80 L14 94Z M15 95 L71 82 L81 85 L30 98Z','#baa98c');
      path(c,'M44 83 Q60 79 76 80 M80 73 Q103 70 122 74',null,'#d6dfc6',1.8);
      // 用横桁、布幅和贴在船侧的半圆木唤起琵琶湖的湖上运输。
      pen(108,29,108,72,wood,2);pen(90,34,126,31,wood,2);
      cut(c,'M91 35 L124 32 Q119 47 123 57 L94 62 Q96 48 91 35Z','#e8dac0');
      for(const x of [99,109,117])path(c,'M'+x+' 35 q2 10 0 21',null,'#b6a688',1.3);
      cut(c,'M82 67 Q99 71 121 64 L134 57 L127 69 Q110 79 92 76Z','#8b6047');
      path(c,'M89 71 Q106 76 126 67',null,'#cc9f69',3);
      path(c,'M53 72 q4 -4 8 0 q3 -5 7 -4 M73 68 q3 -4 6 -1 q3 -4 6 -3',null,'#3a5557',1.6);
      break;
    }
    case 'kiyomizu': {
      cut(c,'M9 82 L26 79 L49 87 L93 89 L122 78 L141 79 L127 92 L76 100 L22 92Z','#7c8a64');
      for(const [x,foot] of [[25,84],[43,89],[61,93],[79,94],[97,90],[113,83]]){
        pen(x,60,x,foot,'#76543b',4.4);pen(x+1,65,x+14,77,'#a58154',2.1);
      }
      path(c,'M22 73 L116 66 M29 82 L105 76',null,'#846646',2);
      cut(c,'M12 58 L114 48 L133 54 L116 63 L19 69Z','#ad855c');
      cut(c,'M36 38 L97 34 L108 41 L106 53 L36 59Z','#846245');
      for(const x of [40,57,74,91]){rect(x,40,9,12,'#423f37');pen(x+2,40,x+2,52,'#d4bc8e');}
      cut(c,'M20 40 Q39 33 46 20 L91 16 Q106 29 124 31 L117 39 L35 48Z','#525953');
      path(c,'M16 57 L111 49 M20 55 L20 62 M40 54 L40 60 M75 50 L75 57 M109 46 L109 53',null,'#b07e4e',2);
      break;
    }
    case 'nishiki': {
      cut(c,'M9 91 L52 63 L98 61 L142 86 L128 96 L28 99Z','#bb9c72');
      cut(c,'M12 86 L13 45 L48 31 L53 67 L35 78 L35 90Z M104 70 L106 34 L137 46 L137 88 L120 90 L119 75Z','#9a674a');
      cut(c,'M7 47 Q25 25 54 20 L108 19 Q127 24 144 39 L137 46 L103 38 L50 40 L18 54Z','#536e6c');
      for(const [x,y,col] of [[18,41,red],[31,32,gold],[46,27,'#57958e'],[64,24,red],[81,23,gold],[98,23,'#57958e'],[115,28,red]]){
        cut(c,'M'+x+' '+y+' l11 -2 l10 10 l-12 1Z',col);
      }
      for(const [x,y] of [[19,69],[35,61],[111,61],[124,68]]){rect(x,y,10,7,paper);dot(x+4,y,4,2,x%2?red:green);}
      path(c,'M53 61 L53 48 Q72 31 95 45 L95 61',null,'#8a7c57',2.3);
      break;
    }
    case 'arashiyama': {
      cut(c,'M7 92 L51 70 L74 58 L86 57 L66 75 L95 92 L80 98Z','#bcad82');
      for(const [x,top,lean,foot] of [[15,7,8,91],[28,14,9,85],[41,5,4,80],[55,22,3,72],[97,18,-8,71],[112,4,-10,82],[129,11,-7,90],[139,21,-4,92]]){
        pen(x,foot,x+lean,top,x%2?'#506d50':'#7a935f',x<35||x>105?5.2:3.6);
        for(let y=top+10;y<foot-2;y+=14){const dx=x+lean*(foot-y)/(foot-top);pen(dx-2,y,dx+2,y-.3,'#c4c394',1.1);}
        path(c,'M'+(x+lean)+' '+(top+16)+' q8 -12 17 -12 q-5 8 -13 10 M'+(x+lean)+' '+(top+10)+' q-5 -11 -14 -12 q4 9 12 10Z','#547b56');
      }
      path(c,'M9 76 L57 65 M93 65 L140 81',null,'#997d56',2.7);
      break;
    }
    case 'minoh': {
      cut(c,'M9 85 L20 58 L36 45 L47 25 L63 23 L73 16 L93 24 L105 43 L123 50 L136 80 L124 90Z','#536e59');
      cut(c,'M10 84 L32 51 L46 45 L55 30 L61 31 L53 50 L46 64 L35 81Z','#788b65');
      cut(c,'M60 26 Q70 22 82 26 Q84 46 94 58 L108 78 Q86 86 54 81 Q64 65 64 52Z','#e7e9d7');
      path(c,'M67 31 Q71 56 62 76 M74 30 Q75 54 83 77 M80 35 Q84 59 96 75',null,'#abcac3',2.1);
      water();
      path(c,'M50 84 Q61 77 70 83 Q77 77 84 81 Q91 76 106 84',null,paper,2.3);
      path(c,'M145 31 Q128 33 111 47 M134 33 L128 22 M122 40 L110 33',null,wood,3);
      for(const [x,y,k,col] of [[111,34,.92,'#d08f44'],[130,23,1.22,'#b75339'],[112,51,1.13,'#ab4937']]){
        c.save();c.translate(x,y);c.scale(k,k);
        cut(c,'M0 6 L-11 1 L-5 0 L-11 -8 L-3 -5 L0 -16 L4 -6 L12 -11 L8 -3 L16 -3 L7 3Z',col);c.restore();
      }
      break;
    }
    case 'osakacastle': {
      cut(c,'M17 92 L32 68 L106 66 L133 91 L118 98 L30 99Z','#9a9380');
      for(const [x,y] of [[29,88],[43,79],[63,90],[89,80],[105,88]])path(c,'M'+x+' '+y+' l6 -4 l13 1 l4 6',null,'#696d61',1.3);
      for(const [x,y,w] of [[73,71,91],[72,58,76],[71,45,63],[70,31,48]]){
        rect(x-w*.39,y-9,w*.78,15,y===31?'#494a40':'#ede2bd');
        for(let j=0;j<3;j++)rect(x-w*.29+j*w*.22,y-5,w*.11,5,y===31?gold:teal);
        roof(x,y-9,w+12,y===31?12:9,'#4a7d72');
        path(c,'M'+(x-w*.42)+' '+(y-5)+' q'+(w*.42)+' 5 '+(w*.84)+' -2',null,'#e0bc6d',1.7);
      }
      cut(c,'M48 20 L58 11 L80 10 L94 18 L90 21 L78 14 L59 15Z','#4e7168');
      for(const [x,y] of [[58,13],[80,12]])cut(c,'M'+x+' '+y+' q-4 -5 -2 -9 l3 4 l3 -2 l-1 5 l3 2Z',gold);
      cut(c,'M40 66 L58 52 L76 65 L70 67 L59 58 L47 69Z',paper);
      break;
    }
    case 'dotonbori': {
      water();
      cut(c,'M11 83 L12 49 L45 46 L46 83Z','#ad6155');cut(c,'M45 81 L45 26 L85 24 L86 82Z','#486e79');cut(c,'M89 82 L89 40 L131 37 L137 78Z','#c49a61');
      dot(65,45,11.5,10,'#ba5a43');dot(67,40,3.6,4.1,paper);
      path(c,'M52 36 L57 46 L65 49 L72 47 L79 33 M65 48 L62 60 L54 65 L52 71 M62 58 L72 64 L75 74',null,paper,3.2);
      dot(110,61,12,7,red);
      for(const side of [-1,1]){const x=110+side*10;
        for(const j of [0,1,2])path(c,'M'+x+' '+(60+j*2)+' l'+side*7+' '+(j-1)*4+' l'+side*3+' 3',null,'#8e452f',2);
        path(c,'M'+x+' 59 q'+side*8+' -4 '+side*9+' -12 l'+(-side*3)+' -3 m'+(side*3)+' 3 l'+side*4+' -4',null,red,3.4);
      }
      cut(c,'M8 81 L141 76 L142 82 L10 88Z','#625f5a');
      for(const [x,col] of [[28,red],[62,paper],[107,gold]])pen(x,91,x+8,90,col,1.8);
      break;
    }
    case 'maya': {
      cut(c,'M6 81 L12 61 L28 54 L44 34 L56 36 L77 45 L93 43 L118 48 L142 52 L139 74 L103 86 L45 93Z','#62776c');
      cut(c,'M39 60 L75 49 L112 48 L144 51 L144 71 L127 81 L89 86 L53 77Z','#425f75');
      cut(c,'M30 64 L56 52 L74 49 L87 50 L101 48 L117 49 L133 47 L141 51 L118 54 L130 61 L123 65 L106 56 L98 58 L110 67 L101 71 L83 61 L72 64 L85 73 L74 77 L56 66 L37 73Z','#a99066');
      path(c,'M37 64 Q65 47 96 53 L134 50 M62 63 L76 70 M88 58 L102 67 M109 53 L123 61',null,'#f2d18b',2.8);
      for(const [x,y] of [[45,57],[53,55],[61,54],[68,50],[76,52],[84,48],[94,50],[117,47]])oval(c,x,y,2.2,1.4,'#f4ddb3');
      cut(c,'M8 87 L35 79 L61 82 L69 88 L37 96 L9 94Z','#ad9980');
      path(c,'M13 87 v-17 l33 -8 l18 6 v15 M27 67 v16 M46 63 v15',null,'#514b42',3.2);
      break;
    }
    case 'harborland': {
      water();
      cut(c,'M5 82 L114 72 L141 78 L127 89 L17 94Z','#ac947a');
      cut(c,'M13 45 L40 32 L66 48 L65 78 L14 84Z','#b96f51');
      cut(c,'M65 48 L100 30 L130 45 L130 73 L65 80Z','#a95f49');
      cut(c,'M7 47 L37 29 L45 29 L71 44 L98 26 L104 27 L137 44 L131 48 L101 34 L70 52 L40 36 L13 52Z','#545f5b');
      for(const [x,y] of [[21,56],[40,53],[76,52],[97,49],[114,47]]){path(c,'M'+x+' '+(y+18)+' v-11 q0 -10 11 -8 q5 1 5 7 v11Z','#4c5652','#ddab80',2);pen(x+7,y+1,x+7,y+15,'#af9d85',1.2);}
      for(const [x,y] of [[15,73],[33,51],[53,70],[73,76],[102,41],[111,66]])pen(x,y,x+9,y-1,'#df9d74',1.4);
      cut(c,'M22 80 v-20 q7 -16 17 -13 l8 5 v24Z','#664b3b');
      cut(c,'M24 78 v-17 q6 -11 13 -12 l-1 27Z','#9a7657');
      path(c,'M21 61 q11 -20 26 -9 M22 78 l25 -4',null,'#d5ab83',2.2);
      cut(c,'M5 88 L94 78 L128 79 L117 84 L17 96Z','#c4a178');
      for(const x of [19,36,53,70,88])pen(x,89-(x-19)*.11,x+7,93-(x-19)*.11,'#80674e',1.6);
      break;
    }
    case 'himeji': {
      cut(c,'M9 91 L20 78 L57 74 L66 79 L84 77 L92 72 L125 73 L140 87 L133 92 L29 99Z','#a59b86');
      // 四座天守之间保留三处真实底图，渡橹只接低处。
      cut(c,'M29 78 L102 67 L112 70 L111 75 L29 85Z','#dfd7bc');
      path(c,'M27 78 L102 66 L114 69',null,'#474e4d',3);
      for(const [x,y,w,h] of [[19,57,19,23],[106,47,20,27],[129,60,13,18]]) {
        cut(c,'M'+(x-w/2)+' '+y+' l'+w+' -1 v'+h+' l-'+w+' 2Z','#efe8d4');
        roof(x,y-4,w+10,9,'#48504f');
        path(c,'M'+(x-w*.56)+' '+(y+9)+' q'+w*.6+' 2 '+w*1.12+' -3 l-2 3 q-'+w*.55+' 4 -'+w+' 2Z','#434d4e');
        cut(c,'M'+(x-5)+' '+(y+2)+' l5 -6 l6 5 l-1 3Z','#f2ecda');
        pen(x-3,y+14,x-3,y+19,'#48514c',1.8);
      }
      cut(c,'M46 38 L85 35 L90 43 L90 76 L46 82Z','#f0ead5');
      for(const [x,y,w,h] of [[68,66,61,12],[67,54,55,12],[66,43,47,12],[66,32,39,12],[66,21,32,13]]){
        cut(c,'M'+(x-w*.36)+' '+(y-6)+' l'+(w*.72)+' -2 v13 l-'+(w*.72)+' 3Z','#f3edd9');
        const left=x-w*.5,top=y-5;
        path(c,'M'+left+' '+top+' q'+w*.31+' -2 '+w*.48+' -'+h+' q'+w*.25+' '+(h-2)+' '+w*.52+' '+(h-3)+' l-2 4 q-'+w*.48+' 6 -'+(w-4)+' 2Z','#414a4c','#454c49',1.1);
        path(c,'M'+(x-8)+' '+(top+1)+' l8 -7 l8 6 l-4 1 l-4 -3 l-5 4Z','#f4eedb');
      }
      cut(c,'M46 59 Q55 58 61 47 L74 57 L70 60 L61 54 L53 62Z','#e8e4d1');
      for(const [x,y] of [[61,19],[70,19],[61,32],[73,43],[50,66],[68,66],[83,64]])pen(x,y,x,y+4,'#3c494a',2.1);
      break;
    }
    case 'korakuen': {
      cut(c,'M4 83 Q23 66 54 73 Q76 76 99 64 L135 68 L144 81 Q126 95 93 91 L55 99 L17 94Z','#a5aa6f');
      cut(c,'M36 78 Q57 63 81 72 Q109 80 129 74 Q121 91 91 88 Q68 83 43 91 L21 87Z','#759f9a');
      cut(c,'M59 63 Q75 55 83 41 Q91 31 100 34 Q114 41 123 58 L129 65 Q110 73 85 70Z','#778b60');
      path(c,'M123 64 Q108 58 102 54 Q91 51 98 47 Q107 43 100 38',null,'#d8c396',2.7);
      cut(c,'M51 85 L63 78 L72 78 L78 83 L65 85Z','#a5a07b');
      // 井田的田埂把耕地分成小方格，让低丘的曲径和栽种的平地各占一侧。
      cut(c,'M5 75 L42 60 L69 65 L32 84Z','#b7ab63');
      path(c,'M17 70 L44 78 M30 65 L56 72 M15 78 L51 62 M24 81 L61 64',null,'#ecdb9a',2.5);
      path(c,'M6 78 L32 87 L68 69',null,'#618e88',2.8);
      tree(15,67,.44);path(c,'M75 76 L84 73 L95 73',null,'#e2d3a7',1.7);
      break;
    }
    case 'kurashiki': {
      water();
      cut(c,'M10 53 L41 31 L73 48 L73 77 L10 86Z','#ece4cd');
      cut(c,'M62 48 L94 28 L125 44 L123 71 L62 79Z','#e4ddc3');
      cut(c,'M4 54 L38 27 L46 27 L72 45 L93 24 L100 24 L133 43 L126 48 L96 32 L70 54 L42 35 L12 59Z','#4c5a5b');
      cut(c,'M12 70 L123 57 L122 72 L12 86Z','#52606a');
      c.save();const dado=new Path2D('M12 70 L123 57 L122 72 L12 86Z');c.clip(dado);
      for(let x=-8;x<154;x+=15){pen(x,57,x+23,83,'#e5deca',2.2);pen(x,83,x+29,54,'#e5deca',2.2);}c.restore();
      for(const [x,y] of [[28,54],[49,51],[81,47],[104,44]]){rect(x,y,9,11,'#586267');pen(x+4,y,x+4,y+11,'#d4cfb8');}
      path(c,'M130 84 Q134 65 127 44 M128 46 Q116 28 104 37 M128 46 Q138 29 145 41',null,'#796449',3.1);
      for(const [x,y] of [[103,36],[111,34],[122,36],[136,35],[143,39]])path(c,'M'+x+' '+y+' q-6 9 -3 24 q-2 -8 3 -15',null,'#82985e',2.8);
      break;
    }
    case 'kojima': {
      ground('#aa9a7d');
      path(c,'M8 32 Q66 42 141 19',null,'#77634c',2.8);
      for(const [x,y,w,h,color] of [[12,33,35,52,'#324e65'],[56,31,30,48,'#668794'],[96,24,35,59,'#355c73']]){
        c.save();c.translate(x,y);c.scale(w/34,h/54);
        cut(c,'M1 1 L31 0 L32 15 L36 50 L23 54 L16 29 L13 53 L0 50 L3 21Z',color);
        path(c,'M2 8 L31 6 M9 18 L12 46 M20 16 L27 45',null,'#90a5a0',1.8);
        path(c,'M6 10 L14 9 L13 17 L9 20 L5 17Z M21 9 L28 8 L29 15 L25 18 L21 15Z',null,'#d4aa70',1.7);
        path(c,'M1 47 L13 50 M22 51 L35 47',null,'#c3bca5',2.5);
        path(c,'M5 -3 L4 5 M27 -4 L27 4',null,'#b49b6a',2.7);c.restore();
      }
      break;
    }
    case 'onomichi': {
      water();
      cut(c,'M7 87 L15 67 L33 53 L52 45 L73 49 L94 61 L129 72 L142 80 L130 85 L74 74 L38 85Z','#728968');
      cut(c,'M55 84 Q72 76 100 76 L137 81 L122 86 L88 84 L71 89Z','#c9bb98');
      cut(c,'M48 82 Q75 72 97 73 L143 68 L141 76 L102 82 Q76 81 54 91Z','#50848b');
      for(const [x,y] of [[65,77],[76,73],[88,71],[106,67],[117,66]]){
        cut(c,'M'+x+' '+y+' l4 -4 l6 2 v4 l-10 2Z','#b78c6c');
      }
      for(const x of [56,86,117])pen(x,35,x-2,58,teal,3.2);
      cut(c,'M15 31 L118 18 L138 23 L133 30 L29 45 L12 40Z','#e3dfc7');
      path(c,'M15 30 L119 17 L136 21 M27 33 L27 39 M118 20 L118 26',null,'#677977',1.8);
      pen(31,39,31,77,'#77827c',3.2);
      const stairs='M39 40 C51 46 33 49 21 50 C5 52 9 58 29 60 C49 62 51 65 32 68 C13 71 8 74 14 78';
      path(c,stairs,null,'#4c6266',7.5);
      path(c,stairs,null,'#efe6c9',4.1);
      break;
    }
    case 'okonomimura': {
      cut(c,'M7 78 L37 60 L137 65 L141 75 L118 93 L19 95 L7 89Z','#535c5b');
      cut(c,'M13 80 L38 66 L133 69 L116 87 L24 90Z','#777c71');
      cut(c,'M35 67 L63 56 L49 52 L55 46 Q91 39 107 55 L105 69 Q89 83 50 79 Q39 77 34 71Z','#d2aa64');
      path(c,'M33 68 Q44 74 53 71 T73 72 T94 68 L104 62',null,'#8c9c63',5);
      for(const y of [65,69,73])path(c,'M36 '+y+' q8 5 14 1 t14 1 t15 0 t16 -4',null,'#edcb80',1.9);
      cut(c,'M51 44 Q84 35 101 46 Q115 52 103 61 Q89 70 58 68 Q42 70 34 65 L63 54 L48 49Z','#ad6641');
      path(c,'M58 48 q6 -3 13 -3 t17 1 M55 62 q5 -7 14 -6 t12 -1 t10 -2',null,'#e2bc83',2.5);
      path(c,'M36 66 L63 55 L49 50',null,'#ead291',2.5);
      for(const [x,y] of [[44,52],[55,46],[73,44],[86,49],[65,59],[91,56]])pen(x,y,x+3,y-1,'#72834e',2.6);
      // 切开前沿的一角，铲面托起薄饼，露出菜丝和卷面。
      // 铲子把切块举过饼沿；露出一段背景，面条才不会和整张饼粘成一层。
      pen(28,52,6,66,'#7c5540',5);
      cut(c,'M12 48 L32 35 L55 41 L37 54 L20 55Z','#bbc8c3');
      cut(c,'M17 37 L46 27 L52 31 L50 38 L32 45 L18 43Z','#d5ad69');
      path(c,'M19 40 L32 41 L48 34',null,'#688454',3.2);
      path(c,'M25 42 q0 11 4 10 q4 -1 3 -9 M37 40 q1 11 5 8 q3 -2 2 -10',null,'#f5d788',2.7);
      cut(c,'M14 34 L44 23 L53 29 L50 33 L30 40 L15 38Z','#af6947');
      path(c,'M22 34 l18 -7',null,'#efe0a3',2.1);
      cut(c,'M101 65 L108 53 L123 55 L117 68Z','#c2c6b8');pen(116,54,131,31,'#835e46',5);
      break;
    }
    case 'itsukushima': {
      water();
      // 海上鸟居的两根主柱各有前后两根撑柱，与后方的水上回廊隔水。
      for(const x of [94,106,117,129])pen(x,67,x,85,red,2.7);
      cut(c,'M85 65 L116 54 L139 57 L145 62 L110 66 L90 70Z','#526563');
      cut(c,'M86 76 L138 67 L138 73 L86 82Z','#b36549');
      for(const x of [36,83]){
        pen(x,35,x-2,86,'#ad4c37',7);pen(x-4,61,x-14,85,'#b85a3f',4.6);pen(x+3,60,x+12,81,'#b85a3f',4);
        pen(x-12,64,x+11,61,'#984d38',3);
      }
      cut(c,'M9 24 Q50 34 105 19 L113 16 L108 25 Q59 40 13 33Z','#425952');
      cut(c,'M13 32 Q58 38 106 24 L105 29 Q64 44 16 37Z','#c25c3e');
      cut(c,'M20 47 L103 38 L102 45 L21 54Z','#be5d41');
      cut(c,'M55 36 L66 34 L65 45 L56 47Z','#655c47');
      path(c,'M22 88 L39 86 M73 90 L93 85 M105 83 L121 80',null,'#e8dfc3',1.8);
      break;
    }
    case 'kintai': {
      water();
      // 五跨中的两端为有柱梁桥，中间三跨的拱肋由岸侧向脊顶叠进。
      for(const x of [27,57,87,117])cut(c,'M'+(x-4)+' 66 l8 -1 l4 17 l-5 6 l-12 -1Z','#a49780');
      for(const x of [27,57,87]){
        cut(c,'M'+x+' 69 q15 -38 30 0 v7 q-15 -27 -30 0Z','#ad8057');
        path(c,'M'+x+' 68 q15 -42 30 0',null,'#d5ad78',2);
        for(const [dx,dy] of [[5,61],[10,54],[16,52],[22,57]])pen(x+dx,dy,x+dx-2,dy+5,'#73573e',1.5);
      }
      for(const [x,dx] of [[4,23],[117,25]]){
        cut(c,'M'+x+' 67 q12 -10 '+dx+' -1 v5 q-12 -7 -'+dx+' 0Z','#b78c60');
        for(const off of [6,17])pen(x+off,67,x+off,83,wood,2.4);
      }
      path(c,'M4 61 Q16 50 27 61 Q42 24 57 61 Q72 24 87 61 Q102 24 117 61 Q130 51 142 61',null,'#806244',2.2);
      for(const x of [27,42,57,72,87,102,117]){const top=[42,72,102].includes(x)?43:60;pen(x,top,x,top+6,wood,1.6);}
      break;
    }
    case 'akiyoshi': {
      cut(c,'M4 76 Q19 65 34 63 Q54 60 72 50 Q92 40 110 49 Q128 57 145 56 L141 76 L109 87 L56 95 L10 91Z','#9fa46a');
      cut(c,'M5 86 Q28 68 54 72 Q78 80 99 66 Q119 61 143 63 L142 84 L113 91 L62 98 L12 95Z','#83905e');
      path(c,'M42 86 Q56 70 72 75 Q79 84 97 76 Q78 89 57 87Z','#687d55');
      for(const [x,y,w,h] of [[13,87,15,23],[35,75,10,13],[52,87,12,18],[79,77,9,14],[97,86,16,25],[122,72,12,18],[131,88,10,11]]){
        cut(c,'M'+x+' '+y+' l2 -'+h*.54+' l'+w*.32+' -'+h*.44+' l'+w*.36+' 3 l'+w*.17+' '+h*.42+' l4 '+h*.46+' l-'+w*.62+' 4Z','#e1ddc6');
        path(c,'M'+(x+w*.61)+' '+(y-h+5)+' l1 '+h*.42+' l4 '+h*.31,null,'#93998a',1.7);
      }
      break;
    }
    case 'karato': {
      water();
      cut(c,'M7 80 L112 66 L141 76 L127 89 L21 96Z','#ab957c');
      cut(c,'M12 54 L102 38 L136 52 L132 73 L13 87Z','#a9b6a8');
      cut(c,'M7 54 Q29 34 95 29 Q120 34 142 47 L134 54 L101 43 L16 62Z','#59797a');
      for(const x of [22,45,68,91,114]){pen(x,56,x-1,77,'#536866',2.6);}
      pen(84,41,84,50,wood,1.8);
      cut(c,'M60 56 Q66 44 84 44 Q102 44 108 58 L121 51 L118 67 L107 63 Q99 78 78 76 Q63 77 56 67 L51 65 L55 61 L51 60Z','#8a9990');
      cut(c,'M56 63 Q75 65 83 58 Q94 60 106 61 Q103 73 83 75 Q66 77 57 68Z','#eadbb7');
      dot(68,54,3,3,ink);for(const [x,y] of [[77,52],[86,49],[94,53]])dot(x,y,2.2,1.5,'#5d7068');
      path(c,'M79 63 l7 -6 l6 9Z','#af8359');
      break;
    }
    case 'mojiko': {
      water();
      cut(c,'M7 80 L119 65 L142 72 L135 84 L19 98Z','#ad9c85');
      cut(c,'M15 53 L108 41 L132 48 L131 73 L14 88Z','#ad634d');
      cut(c,'M21 53 L23 38 L44 34 L47 54 L47 82 L20 86Z M93 46 L94 30 L115 26 L122 45 L122 74 L93 78Z','#b56c51');
      cut(c,'M7 54 L28 36 L97 25 L125 41 L130 47 L112 45 L45 54 L16 60Z','#586463');
      cut(c,'M15 43 L26 27 L40 25 L51 36 L44 41Z M87 36 L99 19 L114 19 L127 29 L120 34Z','#5f6862');
      for(const [x,y] of [[24,57],[36,55],[54,55],[71,53],[97,47],[110,45]]){path(c,'M'+x+' '+(y+16)+' v-11 q3 -7 9 -3 v13Z','#445b60','#dfceb0',2);}
      path(c,'M14 80 L130 65 M21 50 L44 47 M95 42 L120 37',null,'#d6c4a4',2);
      break;
    }
    case 'nakasu': {
      cut(c,'M5 89 Q32 83 57 90 L112 80 L143 85 L135 94 L90 98 L37 97Z','#758d8a');
      path(c,'M12 92 l17 -2 M99 94 l28 -5 M109 86 l18 -3',null,'#dab276',2.5);
      for(const x of [35,108])pen(x,41,x-1,91,wood,3.4);
      cut(c,'M19 44 L36 23 L105 20 L128 34 L126 41 L103 37 L32 51Z','#a14d3b');
      for(const [x,y,h,col] of [[32,45,15,'#405962'],[53,42,14,'#516d73'],[74,39,15,'#405962'],[95,36,13,'#516d73']]){
        cut(c,'M'+x+' '+y+' l17 -2 l-1 '+h+' q-5 4 -13 2Z',col);pen(x+2,y+3,x+14,y+1,'#bd9d6c',1.3);
      }
      pen(23,43,23,49,wood,1.8);cut(c,'M15 48 Q22 43 30 48 Q35 56 31 68 Q24 76 16 69 Q10 61 15 48Z','#d97643');
      path(c,'M15 53 Q22 57 31 52 M14 64 Q22 68 32 63',null,'#f1c67e',2);
      cut(c,'M50 68 L55 58 L59 54 L66 56 L71 65 L80 68 L76 72 L64 66 L59 74Z','#64766b');
      dot(62,53,4.4,5,'#b28b66');pen(57,51,66,50,paper,2.8);
      cut(c,'M25 71 L103 60 L119 65 L104 73 L29 81Z','#c39a6a');
      for(const x of [36,102])pen(x,76,x-1,90,wood,2.6);
      cut(c,'M65 66 Q72 68 78 63 Q76 71 69 71Z M85 64 Q92 66 99 60 Q96 68 89 69Z','#e7dcc1');
      for(const x of [45,93]){cut(c,'M'+x+' 82 l12 -2 l4 3 l-14 4Z','#b4764c');pen(x+2,85,x,94,wood,2);pen(x+11,82,x+13,91,wood,2);}
      dot(92,68,4.8,5,'#544b42');cut(c,'M86 72 Q93 69 99 73 L103 82 L99 86 L94 79 L84 80 L80 77Z','#657a83');
      break;
    }
    case 'kora': {
      cut(c,'M6 51 L22 45 L40 32 L52 36 L70 23 L85 31 L103 25 L121 33 L137 29 L144 35 L141 48 L75 55Z','#8ba5a4');
      cut(c,'M6 58 Q29 44 55 45 L85 39 L108 41 L140 36 L144 43 L140 80 L111 87 L56 82 L19 91Z','#b2b38a');
      cut(c,'M23 64 L51 49 L67 48 L41 66Z M52 69 L77 53 L95 53 L73 70Z M89 73 L111 56 L136 50 L116 73Z','#beab67');
      path(c,'M144 43 Q117 42 103 50 Q95 55 81 56 Q65 57 64 62 Q64 67 44 71 L27 72',null,'#568b96',5.2);
      path(c,'M141 42 Q117 41 101 49 M77 55 Q64 57 62 61',null,'#dce0c7',1.7);
      for(const [x,y] of [[83,68],[92,66],[101,64],[110,61],[118,60]]){
        path(c,'M'+x+' '+y+' l3 -4 l5 2 v4 l-8 2Z',x%2?'#8f8170':'#aa8b72');
      }
      cut(c,'M6 87 L28 70 L48 72 L62 83 L98 89 L135 84 L138 90 L105 97 L42 98Z','#718464');
      cut(c,'M9 92 L37 80 L76 83 L59 89 L42 90 L35 96Z','#ad9e83');
      path(c,'M18 90 L43 82 L65 84 M24 93 L47 86 L61 87',null,'#e4cfaa',2);
      path(c,'M24 83 L24 68 L74 72 L74 83 M46 71 L46 79',null,'#735f48',2.8);
      break;
    }
    case 'tosu': {
      // 车站在球场西侧。人行桥从左侧站台跨轨去看台，给跨线一段留出透空。
      c.save();c.translate(27,-4);c.scale(.81,.92);
      cut(c,'M4 86 L45 61 L120 55 L145 73 L112 90 L26 97Z','#9ba386');
      cut(c,'M8 66 L38 45 L113 41 L141 58 L116 82 L34 88Z','#759695');
      cut(c,'M23 65 L45 52 L107 47 L126 59 L106 73 L43 79Z','#81a670');
      path(c,'M33 65 L49 55 L102 51 L117 60 L102 69 L48 75Z M74 53 L75 72',null,'#e4e1c0',1.4);
      cut(c,'M7 61 L35 40 L118 34 L133 43 L48 52 L20 69Z','#c6d3c0');
      cut(c,'M17 73 L43 81 L113 72 L139 56 L136 65 L118 84 L39 92 L18 86Z','#5f999f');
      for(const [x,y] of [[41,81],[62,78],[85,76]]){cut(c,'M'+x+' '+y+' l13 -1 l-1 7 l-11 2Z','#65b1be');pen(x+1,y+5,x+11,y+3,'#c27892',2.8);}
      for(const [x,y] of [[19,50],[124,35]]){pen(x,y+14,x,y-13,'#697e76',2.4);cut(c,'M'+(x-6)+' '+(y-15)+' l15 -2 l1 5 l-16 2Z',paper);}
      c.restore();
      cut(c,'M6 96 L26 53 L38 50 L19 97Z','#aa9a81');
      for(const [x,y] of [[10,88],[14,79],[18,70],[22,61]])pen(x,y,x+13,y-1,'#735f4c',2.1);
      path(c,'M8 96 L28 54 M17 97 L37 52',null,'#45595a',2.8);
      cut(c,'M4 79 L15 54 L21 55 L10 80Z','#c6baa4');
      cut(c,'M2 58 L12 39 L21 38 L14 57Z','#60767a');
      pen(8,58,6,74,wood,2.5);
      cut(c,'M3 72 L12 61 L43 64 L54 73 L48 78 L39 70 L15 68 L8 78Z','#e2c58b');
      path(c,'M9 66 L13 59 L44 62 L52 69 M18 60 v5 M34 62 v5',null,'#86654f',2.2);
      pen(14,69,14,77,wood,2.2);pen(40,70,40,77,wood,2.2);
      break;
    }
    case 'mitarai': {
      cut(c,'M7 85 L19 66 L28 61 L34 41 L50 36 L57 20 L73 23 L77 47 L64 71 L61 84Z','#526e53');
      cut(c,'M72 27 L86 23 L95 33 L109 35 L112 49 L135 59 L141 77 L125 85 L96 67 L84 45Z','#647b60');
      cut(c,'M56 57 L83 47 L92 54 L84 66 L68 68 L60 80 L42 84Z','#8c8a74');
      cut(c,'M71 29 L82 28 Q83 47 89 49 L82 56 L73 55 L66 67 L57 72 L57 82 L48 84 L50 68 L62 59 L67 51 L75 48Z','#dfebdb');
      cut(c,'M9 89 Q26 80 44 82 Q57 84 66 78 Q85 76 101 81 L125 81 L138 86 Q117 92 82 91 L47 98 L19 95Z','#709a92');
      path(c,'M40 85 q14 7 27 -1 M48 91 q18 1 30 -4 M73 33 q0 8 3 13',null,'#d0dfc9',1.9);
      cut(c,'M94 76 L109 70 L120 74 L114 80 L101 83Z','#787c6e');
      break;
    }
    case 'yoshinogari': {
      cut(c,'M5 90 Q30 73 67 76 L112 67 L142 78 L130 91 L73 96 L20 98Z','#9da06c');
      path(c,'M8 91 Q36 78 60 84 Q87 88 125 76',null,'#7b7652',4);
      for(const x of [30,48])pen(x,65,x-1,86,wood,3.6);
      cut(c,'M22 56 L51 51 L58 56 L54 70 L23 74Z','#a17a4d');
      cut(c,'M11 58 L26 40 L43 31 L65 53 L57 59 L20 64Z','#b29866');
      for(const x of [83,106,118])pen(x,47,x-2,83,'#7e603f',4);
      cut(c,'M76 46 L113 40 L126 45 L120 55 L80 61Z','#b28a5d');
      for(const x of [80,92,105,117])pen(x,41,x,52,wood,2.5);
      cut(c,'M67 41 L87 20 L99 12 L128 33 L135 35 L127 42 L82 48Z','#9b8157');
      path(c,'M83 58 L99 56 L82 87 M85 64 L94 62 M82 72 L89 70 M79 80 L85 78',null,'#c49e6d',2.5);
      for(const x of [9,17,25,33,108,116,124,132])cut(c,'M'+x+' 89 l0 -11 l2 -5 l3 3 l-1 13Z','#8b704f');
      break;
    }
    case 'kumamotojo': {
      cut(c,'M5 94 Q28 87 39 70 Q45 61 46 51 L103 47 Q103 71 128 82 L142 87 L130 93 L30 101Z','#9e9784');
      path(c,'M20 92 Q39 85 48 65 M43 93 Q56 78 59 54 M76 89 L76 73 M102 78 L97 62 M31 85 L52 84 M49 73 L67 72 M71 80 L93 77 M105 83 L122 82',null,'#766f61',1.8);
      cut(c,'M44 44 L83 40 L84 61 L44 68Z','#4b4f4c');
      for(const [x,y,w,h] of [[63,51,69,13],[63,38,55,13],[63,25,42,14]]){
        cut(c,'M'+(x-w*.35)+' '+(y-5)+' l'+(w*.70)+' -2 v14 l-'+(w*.7)+' 3Z','#504c45');
        roof(x,y-6,w,h,'#474e51');path(c,'M'+(x-w*.47)+' '+(y-2)+' q'+w*.37+' 5 '+w*.91+' -2',null,'#dfdbcb',2.1);
        for(const dx of [-7,2,10])pen(x+dx,y+1,x+dx,y+6,paper,1.6);
      }
      cut(c,'M89 52 L109 48 L116 52 L114 65 L88 70Z','#514c43');roof(101,50,40,13,'#424b4e');
      cut(c,'M87 51 L99 38 L111 48 L106 51 L100 45 L94 53Z','#dcd7c3');
      path(c,'M48 48 L58 38 L69 46 M46 61 L60 51 L72 58',null,'#e1d9bf',2.8);
      break;
    }
    case 'suizenji': {
      cut(c,'M5 79 Q25 65 54 68 L106 61 L141 68 L145 82 Q135 91 115 94 L67 101 L18 95Z','#82aca7');
      cut(c,'M30 70 Q58 66 76 27 Q80 19 85 26 Q105 54 128 62 L119 68 L62 76Z','#8e9e5f');
      path(c,'M32 69 Q56 59 78 27 Q76 47 62 66Z','#afb574');
      path(c,'M39 75 Q77 68 122 67 Q105 74 92 83 L79 96 Q65 85 39 75Z','#526e68');
      path(c,'M57 77 L78 72 L94 72 L78 92Z','#738e78');
      path(c,'M37 74 Q81 67 128 65 M61 83 l14 -1 M86 87 l13 -2 M110 79 l14 -2',null,'#d4e1ca',1.9);
      cut(c,'M6 83 L20 76 L31 76 L40 81 L28 86 L12 90Z','#a4a07a');tree(21,79,.53);
      for(const [x,y] of [[37,89],[49,86],[58,83]])dot(x,y,4.5,1.8,'#b8b39b');
      break;
    }
    case 'yatsushiro': {
      water();
      cut(c,'M67 59 L139 52 L131 68 L80 73Z','#657d83');
      cut(c,'M77 47 L124 42 L133 51 L74 59Z','#eae2c8');cut(c,'M90 40 L113 37 L119 44 L87 47Z','#d9d8c1');
      for(const x of [84,94,104,114])pen(x,49,x+4,48,teal,2);
      cut(c,'M5 88 Q23 74 62 77 L100 67 L140 75 L135 87 L81 94 L27 98Z','#91a078');
      for(const [x,y,k,wave] of [[85,83,.53,false],[46,88,.96,true]]){
        c.save();c.translate(x,y);c.scale(k,k);
        cut(c,'M-16 0 Q-17 -13 -13 -22 Q-20 -27 -17 -37 Q-14 -50 1 -50 Q18 -50 21 -38 Q23 -26 14 -21 Q21 -7 18 0Z','#373d3c');
        dot(-13,-47,6,6,'#363c3a');dot(13,-48,6,6,'#363c3a');
        oval(c,-8,-34,2.5,3.7,paper);oval(c,8,-34,2.5,3.7,paper);oval(c,1,-26,6,4.2,paper);
        oval(c,-13,-27,4.2,4,'#c75d46');oval(c,14,-28,4.2,4,'#c75d46');oval(c,1,-28,2.3,1.6,ink);
        if(wave)cut(c,'M14 -18 Q20 -20 21 -29 Q22 -35 27 -34 Q33 -30 28 -20 Q24 -9 16 -7Z','#383e3c');
        c.restore();
      }
      break;
    }
    case 'izumi': {
      cut(c,'M3 91 L59 70 L139 67 L145 78 L77 96 L18 99Z','#baa88a');
      cut(c,'M8 72 L50 64 L49 83 L8 94Z M89 64 L137 58 L138 76 L90 85Z','#8e9080');
      for(const [x,y] of [[15,80],[24,77],[34,72],[43,73],[19,86],[31,80],[96,74],[107,68],[121,67],[130,65],[115,75],[127,72]])dot(x,y,5.5,3.3,'#b5af99');
      cut(c,'M6 73 L8 61 Q16 53 27 58 Q40 48 51 53 L51 65Z M87 64 L89 52 Q97 45 109 49 Q128 40 139 46 L140 59Z','#64805b');
      for(const x of [50,83]){cut(c,'M'+x+' 42 l8 -1 l-1 39 l-7 3Z','#76583d');}
      cut(c,'M42 49 Q57 44 59 31 L80 27 Q87 39 99 40 L95 46 L49 54Z','#4b5b54');
      path(c,'M52 48 L88 41 M53 54 L87 48',null,'#a88760',2.4);
      cut(c,'M34 97 L55 82 L75 76 L86 77 L66 87 L52 97Z','#d6bd91');
      break;
    }
    case 'sakurajima': {
      // 从西侧渡口望去，北、南侧的峰群由鞍部相接，近岸步道穿过深色熔岩。
      cut(c,'M4 69 Q18 64 33 56 L44 45 L53 41 L60 30 L66 31 L72 24 L79 29 L84 38 L91 40 L98 36 L103 39 L110 35 L116 42 L122 47 L137 57 L145 64 L138 70 L99 70 L65 73 L20 76Z','#818a88');
      path(c,'M16 68 L44 53 L59 35 L69 33 L62 45 L68 43 L56 57 L43 62Z M77 30 L86 44 L95 48 L89 51 L77 40Z','#a8a397');
      path(c,'M67 39 L56 58 L32 69 M75 34 L69 56 L63 65 M105 42 L95 56 L89 64 M118 48 L126 60',null,'#646d6d',2.3);
      cut(c,'M4 80 Q29 69 62 72 L85 73 Q65 79 42 83 L17 92 L5 89Z','#77a09e');
      cut(c,'M5 94 L19 81 L35 78 L47 71 L61 72 L70 66 L81 71 L94 65 L113 66 L123 61 L140 66 L145 83 L132 91 L90 96 L57 94 L32 100Z','#515857');
      cut(c,'M17 85 L27 76 L39 75 L45 70 L59 72 L54 78 L40 80 L33 87Z M94 71 L108 64 L117 65 L126 59 L136 62 L142 70 L126 74Z','#787972');
      cut(c,'M49 98 L70 88 L101 81 L109 77 L92 76 L75 78 L67 76 L83 70 L96 69 L84 73 L102 72 L119 75 L121 80 L103 87 L80 93 L67 99Z','#d4b88b');
      path(c,'M9 94 L21 87 L28 88 M35 92 L46 84 L53 85 M122 89 L129 82 L138 81 M64 81 L70 79',null,'#929188',2.1);
      for(const [x,y] of [[76,90],[91,85],[109,81]])pen(x,y,x-1,y-6,'#645d4e',1.7);
      path(c,'M7 86 Q17 82 25 81 M10 90 L19 87',null,'#e1e5d0',2);
      break;
    }
    case 'tenmonkan': {
      cut(c,'M5 87 L72 61 L140 63 L145 80 L98 94 L22 98Z','#ad9f87');
      for(const [x,y,w] of [[67,51,49],[47,44,65],[25,37,90]]){
        path(c,'M'+x+' 78 v-'+(78-y)+' q'+w*.5+' -26 '+w+' -7 v41',null,'#718d86',3.3);
      }
      cut(c,'M12 79 L12 42 Q22 22 48 21 L115 17 L135 29 L138 63 L126 66 L124 38 L114 30 L45 34 Q31 35 25 47 L24 80Z','#708e88');
      path(c,'M20 45 Q27 28 48 28 L113 23',null,'#e1d7b9',2.2);
      path(c,'M3 91 L138 73 M14 98 L146 81',null,'#726d65',1.9);
      path(c,'M4 54 L139 38',null,'#655f54',1.4);
      path(c,'M62 62 L69 53 L78 47 L85 52 L75 62 M77 47 L84 45',null,'#4b5656',1.9);
      cut(c,'M37 63 L99 55 L108 59 L108 77 L42 87 L34 82 L34 68Z','#c3a461');
      cut(c,'M34 76 L108 66 L108 78 L42 88 L34 83Z','#56816a');
      for(const x of [39,51,63,75,87,98]){const y=66-(x-39)*.13;cut(c,'M'+x+' '+y+' l7 -1 v8 l-7 1Z','#91a7a4');}
      path(c,'M34 76 L105 66',null,'#e9cc80',1.8);dot(49,86,4,2.5,ink);dot(96,79,4,2.5,ink);
      break;
    }
  }
}
// 只有直立纸景的局部细节随活动时钟运动。
export const printMotion={
  nakasu(c,t){
    for(const [x,y,phase] of [[70,65,0],[90,63,1.7]]){
      const cycle=t*.73+phase,flow=cycle-Math.floor(cycle),lift=flow*11,sway=Math.sin(t*2.2+phase)*2.2;
      c.save();c.globalAlpha=.68*Math.sin(Math.PI*flow);
      path(c,'M'+x+' '+(y-lift)+' q-5 -4 '+sway+' -8 q3 -4 0 -6',null,'#f5e6bd',2.3);c.restore();
    }
  },
  ukai(c,t){
    const tip=2.5*Math.sin(t*7)+1.2*Math.sin(t*13);
    path(c,'M104 36 Q100 31 107 26 L'+(109+tip)+' 19 Q110 28 114 28 L116 24 Q120 32 113 37Z','#edb85e');
  }
};
export function airplane(c,heading){
  // 箭头沿实际航线，离纸的投影向桌面光源的反方向偏移。
  const outline='M54 0 L-46 -29 L-31 -1 L-43 27Z';
  c.save();c.translate(4,10);c.rotate(heading);
  path(c,outline,'rgba(59,67,64,.32)');c.restore();
  c.save();c.rotate(heading);
  path(c,outline,'#e7dbb7',ink,1.8);
  path(c,'M54 0 L-46 -29 L-19 -6Z','#f7eed7','#827762',1);
  path(c,'M54 0 L-19 -6 L-31 -1 L-22 6Z','#baa88b','#837561',1);
  path(c,'M54 0 L-22 6 L-43 27Z','#e9d8b3','#9b876b',1);
  path(c,'M-35 -21 L-19 -9 L29 -2',null,'#fef4d8',1.4);c.restore();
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
