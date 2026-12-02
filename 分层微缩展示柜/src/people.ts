import * as T from 'three';
import { rng,texture,tau } from './craft';
import { artAt,illustratedPaper,costume } from './art';
import { drawVisitorHead,visitorCount,visitorInCostume,visitorSkin } from './visitors';

export type Role='lady'|'scholar'|'merchant'|'drummer'|'emperor'|'consort'|'opera'|'dan'|'musician'|'modern'|'commuter'|'audience'|'robe'|'warrior'|'monk';
const outfits=[['#b54c42','#f4cd92','#354e54'],['#377f78','#f4d6a0','#ae5446'],['#857297','#e9cb9d','#446667'],['#ce8063','#f4dba9','#467578'],['#617b98','#ead3a1','#a14743'],['#b09654','#f9e2af','#794344']];
const portraits=new Map<string,T.SpriteMaterial>();
function portrait(role:Role,variant:number,frame:number,look=0){
  const key=[role,variant%6,frame,look].join('/');
  const old=portraits.get(key);if(old)return old;
  const map=texture(288,412,c=>{
    const [first,second,third]=outfits[variant%6], r=rng(241+variant);
    const opera=role==='opera'||role==='dan';
    const female=['lady','consort','dan','robe'].includes(role),modern=role==='modern'||role==='commuter'||role==='audience',seated=role==='audience';
    const base=role==='emperor'?'#dd9a36':role==='consort'?'#c44943':role==='opera'?'#b74135':role==='dan'?'#418e94':role==='monk'?'#ad6641':first;
    const edge='#443633',gold='#f6cf81',skin=modern?visitorSkin(look):role==='warrior'?'#b48c70':'#ecc09b',dark='#302d32';
    c.lineCap='round';c.lineJoin='round';
    function shape(d:string,fill:string|CanvasGradient,stroke=edge,w=modern?1.65:2.8){const path=new Path2D(d);c.fillStyle=fill;c.fill(path);if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path);}}
    function line(d:string,color:string,w:number){c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d));}
    function ellipse(x:number,y:number,rx:number,ry:number,color:string,stroke=''){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
    const shoes=modern?'#d9c9ab':'#433a39';
    if(seated){c.translate(0,23);shape('M91 351 L109 350 L112 361 Q106 368 82 361Z',shoes);shape('M147 351 L164 349 L177 359 Q176 365 150 364Z',shoes);}
    if(role!=='robe'&&!seated){
      shape('M97 363 Q119 360 135 368 L135 388 Q118 395 86 389 Q81 382 97 376Z',shoes);
      shape('M148 369 Q164 360 181 369 L185 376 Q205 380 201 389 Q172 395 148 389Z',shoes);
    }
    if(modern){
      shape(seated?'M106 240 Q139 248 176 240 Q193 253 181 272 L160 285 L163 352 L145 354 L136 280 L152 263 L126 266 L112 282 L108 353 L90 353 L91 271 Q91 252 106 240Z':'M105 245 L180 244 L176 371 L148 372 L140 284 L131 373 L99 371Z',role==='commuter'?'#343e51':'#536573');
      const cloth=c.createLinearGradient(100,147,188,241);
      cloth.addColorStop(0,new T.Color(base).lerp(new T.Color(0xf3ddbc),.25).getStyle());
      cloth.addColorStop(.41,base);cloth.addColorStop(1,new T.Color(base).multiplyScalar(.60).getStyle());
      shape('M105 157 Q118 141 143 141 Q165 142 178 154 L192 246 Q157 258 98 246Z',cloth);
      line('M117 183 Q122 205 111 222 M179 197 Q166 206 172 231','#50484050',1.8);
      shape('M105 156 Q92 158 87 175 L72 226 L89 235 L116 190Z',base);
      shape('M178 153 Q191 156 197 173 L213 208 L199 218 L173 188Z',base);
      ellipse(82,231,9,11,skin);ellipse(206,214,9,10,skin);
      shape('M124 147 L142 160 L158 148 L144 183Z','#e7ddc1');
      line('M150 163 L153 239 M102 234 L121 231',third,3);
      if(seated){shape('M181 223 Q192 211 209 207 L216 221 L190 240Z','#e1c88e');line('M188 227 l18 -10','#a97e51',2);}
      else if(role==='modern'){line('M165 154 Q137 202 111 232',dark,6);shape('M86 222 Q102 216 121 223 L123 251 Q103 258 85 247Z','#b98552');}
      else{shape('M193 220 L224 219 Q229 219 229 225 L230 249 Q214 257 188 250 L188 226Z',dark);line('M199 221 Q198 207 215 212 L218 221',dark,4);}
    }else {
      if(role==='opera'){
        for(const s of [-1,1])for(let n=0;n<2;n++){
          const x=144+s*(66+n*19);line('M'+(144+s*31)+' 211 L'+x+' '+(58+n*19),gold,4);
          shape('M'+x+' '+(64+n*19)+' l'+s*26+' -12 l'+(-s*8)+' 16 l'+s*12+' 8 l'+(-s*25)+' 7Z',n?'#ddb354':'#699d93',edge,1.5);
        }
      }
      const skirt=modern?base:female?base:role==='drummer'?third:base;
      shape(female?'M115 173 Q137 158 168 173 L180 241 Q181 309 211 369 Q154 391 83 369 Q106 308 105 246Z':'M110 162 Q138 147 165 162 L178 245 L195 366 Q152 380 91 368 L106 241Z',skirt);
      for(let k=0;k<6;k++){const x=102+k*16;line('M'+(115+k*10)+' 243 Q'+(106+k*13)+' 303 '+x+' 365',k%2?second:third,k%2?1.7:2.4);}
      line('M94 359 Q145 376 191 358',gold,4);
      for(let k=0;k<10;k++){
        const y=267+(k%4)*19,x=116+(k%3)*21+r()*6;
        line('M'+x+' '+y+' q5 -6 9 -2 q2 4 -3 5 q-5 2 -6 -1',second,1.6);
      }
      if(!female&&role!=='robe'){
        shape('M114 152 Q137 139 156 146 L173 156 L169 228 Q141 239 103 227Z',base);
        line('M118 151 Q137 174 159 177 L170 157',gold,5);
      }else{
        shape('M113 153 Q131 143 145 153 Q157 143 170 155 L169 200 Q137 209 109 198Z',second);
        line('M112 170 L144 191 L170 161',base,7);
      }
      if(role==='emperor'||role==='opera'){
        ellipse(142,204,20,19,'#b67744',gold);line('M128 212 q0 -17 16 -14 q13 4 2 11 q-8 3 -8 -4 m4 -10 l5 -5 l2 6',gold,3);
      }
      shape('M105 222 Q140 230 173 220 L175 233 Q136 245 103 233Z',third);
      ellipse(141,233,6,5,gold);
      const tall=frame===1?-15:frame===2?-6:0;
      if(role==='emperor'){
        shape('M113 157 Q94 153 82 178 Q72 186 49 170 L41 183 Q60 211 84 215 Q100 213 119 185Z',base);
        shape('M51 170 Q46 166 40 162 L30 150 Q26 149 27 156 L32 167 L22 165 Q17 167 24 173 L41 183Z',skin);
        line('M47 171 L40 184',gold,5);
        shape('M168 157 Q183 157 190 182 L198 215 Q183 224 170 210 L156 178Z',base);
      }else if(opera){
        c.save();c.translate(111,160);c.rotate((tall-5)*.008);c.translate(-111,-160);
        shape('M116 157 Q93 149 76 175 L50 153 L34 166 Q52 207 79 212 Q98 208 120 181Z',base);
        shape('M52 160 Q39 151 36 130 Q23 142 30 176 Q42 189 59 186 L63 173Z','#f3e4c9');c.restore();
        c.save();c.translate(173,163);c.rotate(-tall*.010);c.translate(-173,-163);
        shape('M163 157 Q182 151 195 175 L224 151 L240 166 Q222 201 198 212 Q175 207 159 178Z',base);
        shape('M220 158 Q241 147 244 121 Q261 150 243 180 Q233 193 213 183Z','#f3e5cd');c.restore();
      }else{
        shape('M112 157 Q100 152 88 170 L68 222 Q80 238 99 232 L122 185Z',base);
        shape('M170 156 Q188 157 196 180 L210 214 Q197 235 180 227 L157 180Z',base);
        line('M73 218 L98 227 M183 223 L204 213',second,6);
        if(role!=='robe'){ellipse(94,230,8,7,skin);ellipse(190,226,8,7,skin);}
      }
      if(role==='opera'||role==='dan'){
        if(role==='opera'){
          for(const s of [-1,1]){const xx=142+s*31;ellipse(xx,173,15,10,'#754235',gold);
            for(let k=0;k<3;k++)line('M'+(xx-8+k*6)+' 172 l-2 5 l5 -2',gold,1.6);}
          shape('M125 236 Q143 242 158 235 L165 300 L143 329 L120 299Z','#365b5b',gold,3);
        }else{
          shape('M130 230 Q140 237 149 229 Q139 270 166 321 Q149 312 144 302 Q131 271 130 230Z','#cbd9c5',gold,2);
        }
        for(let k=0;k<12;k++){const x=128+k%3*11,y=252+Math.floor(k/3)*15;
          line('M'+x+' '+y+' q3 -6 6 0 q4 4 6 -1',gold,1.6);}
        for(const side of [-1,1]){line('M'+(143+side*47)+' 338 q'+side*3+' 9 '+side*6+' 16',gold,2.6);}
      }
      if(role==='consort'||role==='lady'){
        const fx=194,fy=203;
        line('M184 233 L200 177','#ad7b45',4);ellipse(fx,fy-12,18,22,'#edddbd',gold);
        line('M184 190 q12 -6 18 -19 m-12 15 l-4 -9','#8d7464',2);
        for(const [x,y] of [[195,182],[191,184],[199,177]])ellipse(x,y,3,3,'#c77979');
      }
      if(role==='drummer'||role==='musician'){
        line('M113 158 L176 235',gold,8);ellipse(143,233,37,22,'#9d3933',gold);
        for(let i=0;i<6;i++)line('M'+(113+i*10)+' 220 l5 25 l7 -23',gold,1.9);
        line('M88 225 L110 198 M187 222 L209 195','#d3a472',4);ellipse(110,197,5,5,'#b6473a');ellipse(210,194,5,5,'#b6473a');
      }
    }
    if(role==='robe'){
      line('M109 153 L144 138 L177 154 M144 139 q-1 -9 5 -11 q7 -8 -3 -11','#ad875c',4);
    }else if(modern)drawVisitorHead(c,look);
    else{
      ellipse(142,116,31,34,dark);
      if(female){ellipse(144,85,26,17,dark);ellipse(153,72,17,14,dark);ellipse(123,99,14,16,dark);}
      ellipse(114,122,5,7,skin);ellipse(170,122,5,7,skin);
      shape('M117 107 Q131 96 145 99 Q161 97 169 109 L166 130 Q161 146 145 151 Q128 148 120 134Z',opera?'#f4d7bf':skin,edge,2.5);
      if(opera){
        shape('M119 108 Q130 99 140 114 L137 124 Q125 118 121 123Z',role==='opera'?'#af3432':'#cb7971', '',0);
        shape('M167 108 Q155 98 146 114 L149 124 Q162 118 165 123Z',role==='opera'?'#af3432':'#cb7971','',0);
        if(role==='opera'){
          shape('M142 105 Q147 112 146 124 L153 134 L142 132 L134 135 L140 123Z','#392e33','');
          line('M117 110 q8 -14 18 -7 l5 8 M168 109 q-8 -13 -17 -6 l-4 7',dark,4);
          line('M118 125 q10 6 8 12 l8 -5 M166 124 q-8 7 -6 13 l-8 -6','#a03a35',2.6);
          ellipse(143,102,3.4,5,'#bd3832');
        }
        line('M119 117 Q129 112 138 119 M149 119 Q157 112 166 115',dark,3.7);
      }
      line('M121 118 Q129 113 136 117 M150 117 Q159 112 165 115',dark,2.8);
      line('M124 122 Q130 119 136 122 M150 122 Q156 118 162 120',dark,2);
      ellipse(131,122,2.1,2.6,dark);ellipse(156,121,2.1,2.6,dark);
      line('M143 123 l-2 8 l5 1','#ab785e',1.8);line('M137 138 q7 3 14 -2',female||opera?'#b64c4a':'#946354',2.3);
      if(role==='emperor'||role==='opera'||role==='merchant'){
        line('M141 134 Q135 130 127 136 M146 134 Q154 130 160 135',dark,3);
        if(role!=='merchant')shape('M131 146 Q143 151 156 144 Q155 159 143 171 Q142 162 137 159Z',dark,edge,1);
      }
      if(role==='emperor'||role==='scholar'||role==='merchant'){
        shape('M112 106 Q112 92 120 89 L119 74 Q139 62 162 74 L165 89 Q173 92 173 104Z',dark);
        if(role==='emperor'){
          shape('M117 85 L122 66 L132 74 L142 57 L150 73 L161 66 L166 86Z',gold);ellipse(141,81,5,6,'#739d8c');
          line('M113 96 L75 88 M168 96 L206 87',dark,6);
        }else line('M116 95 Q140 89 168 95',third,4);
      }else if(opera||role==='consort'){
        shape('M110 106 Q105 88 117 77 Q130 61 145 67 Q166 63 177 84 L174 107 Q144 91 110 106Z',opera?'#63796e':dark);
        for(let k=0;k<9;k++){const a=(195+k*18)*Math.PI/180,x=143+34*Math.cos(a),y=97+32*Math.sin(a);
          ellipse(x,y,5.8,6.4,gold,edge);ellipse(x,y,2.6,3,opera?'#b25745':'#73ae98');}
        for(const s of [-1,1]){ellipse(143+s*32,93,9,8,opera?'#d94b49':'#c87662',gold);
          line('M'+(143+s*33)+' 98 q'+(s*6)+' 16 '+s*5+' 30',gold,2.2);
          ellipse(143+s*38,132,3.4,6,gold);}
        if(role==='opera'){line('M123 73 Q85 42 83 17 M160 72 Q193 36 199 17','#78674d',3);ellipse(82,18,4,7,'#dbb978');ellipse(200,17,4,7,'#dbb978');}
      }else if(role==='drummer'){
        shape('M111 111 Q107 86 125 78 Q145 66 167 83 L175 101 Q148 89 112 111Z','#efe2c4');
        shape('M151 81 Q162 62 168 65 L165 79 L184 75 L171 88Z','#ede1c7');
      }else if(role==='monk'){
        ellipse(142,104,27,18,'#bc9876');for(let k=0;k<3;k++)ellipse(133+k*8,100,1.4,1.6,dark);
      }else if(role==='warrior'){
        shape('M113 111 Q110 87 125 83 Q139 75 154 80 L167 91 L172 106 Q143 92 113 111Z',dark);
        ellipse(143,78,12,13,'#705b4c',edge);
      }else if(female){
        line('M117 93 L165 79',gold,3.5);ellipse(161,77,6,5,third);ellipse(165,74,3,3,gold);
      }
    }
    c.globalCompositeOperation='source-atop';
    if(modern){
      const shade=c.createLinearGradient(75,122,201,195);shade.addColorStop(0,'#ffe2bb32');shade.addColorStop(.52,'#fff4e100');shade.addColorStop(1,'#553d3c39');
      c.fillStyle=shade;c.fillRect(0,0,288,412);
    }
    for(let i=0;i<760;i++){c.fillStyle=r()<.5?'rgba(252,235,191,.15)':'rgba(72,43,35,.10)';c.fillRect(r()*288,r()*412,1.1+r()*1.5,1);}
    c.globalCompositeOperation='destination-over';
    c.shadowColor='#f3dcb5';c.shadowBlur=2;
  });
  const mat=new T.SpriteMaterial({map,transparent:true,alphaTest:.09,depthWrite:false,color:0xfff3db,toneMapped:false});
  portraits.set(key,mat);return mat;
}
type Paper={sprite:T.Sprite, role:Role, variant:number,x:number,y:number,z:number,seed:number,action:boolean,walk?:{dx:number,dz:number,travel:number,pause:number,pace:{value:number},width:number,height:number}};
const cast:Paper[]=[];
const verticalPaper=new WeakSet<T.SpriteMaterial>();
export function standUpright(mat:T.SpriteMaterial){
  if(verticalPaper.has(mat))return;
  verticalPaper.add(mat);
  const original=mat.onBeforeCompile.bind(mat),key=mat.customProgramCacheKey();
  mat.onBeforeCompile=(shader,renderer)=>{
    original(shader,renderer);
    shader.vertexShader=shader.vertexShader.replace('mvPosition.xy += rotatedPosition;',`
      vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
      mvPosition.xyz+=mat3(viewMatrix)*(right*rotatedPosition.x+vec3(0.,rotatedPosition.y,0.));`);
  };
  mat.customProgramCacheKey=()=>key+'/upright';
}
let nextVisitor=0;
export function person(parent:T.Object3D,role:Role,x:number,y:number,z:number,height=1.04,variant=0,action=true,touring=false){
  const contemporary=role==='modern'||role==='commuter'||role==='audience';
  const look=(contemporary||touring)?nextVisitor++*5%visitorCount:0;
  const artwork=illustratedPaper(role),clothes=costume(role,variant);
  const fabric=variant%6;
  const s=new T.Sprite(artwork??(clothes&&touring?visitorInCostume(clothes,look):clothes)??portrait(role,fabric,0,look));
  s.userData.visitor=contemporary||touring;
  standUpright(s.material);
  if(artwork){s.name=role;s.userData.keyNpc=true;s.renderOrder=8;s.center.set(.5,.052);s.scale.set(height*.805,height*1.06,1);}
  else if(costume(role,variant)){s.center.set(.5,.011);s.scale.set(height*248/454,height*464/454,1);s.userData.costume=s.material.name;}
  else{s.center.set(.5,.052);s.scale.set(height*288/348,height*412/348,1);}
  s.position.set(x,y,z);parent.add(s);
  cast.push({sprite:s,role,variant,x,y,z,seed:cast.length*2.399,action});return s;
}
export function journeyVisitor(parent:T.Object3D){
  const silk=costume('lady',2)!.map!.image as HTMLCanvasElement;
  const stride={value:0};
  const outfits=[false,true].map(tang=>{
    const map=texture(248,464,c=>{
      const shape=(d:string,color:string)=>{const p=new Path2D(d);c.fillStyle=color;c.fill(p);c.strokeStyle='#4b4141';c.lineWidth=2;c.stroke(p);};
      if(tang)c.drawImage(silk,0,0,248,464);
      else{
        shape('M88 240 Q122 226 160 240 L167 435 L139 445 L122 302 L114 444 L80 443Z','#46596a');
        shape('M78 435 Q100 431 114 440 L114 455 L73 455 Q67 448 78 435Z','#eee4c8');
        shape('M137 437 L164 431 Q182 448 172 455 L138 455Z','#eee4c8');
        shape('M92 106 Q83 39 115 35 Q153 22 163 66 Q170 97 157 124 L93 127Z','#433638');
        shape('M99 111 Q123 99 149 109 L163 125 L191 211 L173 220 L151 179 L162 248 Q128 260 85 249 L92 177 L72 217 L55 212 L81 132Z','#467b76');
        shape('M111 102 L140 102 L143 121 L125 143 L108 120Z','#e3c3a2');
        shape('M109 109 L126 137 L147 108 L150 128 L129 158 L103 128Z','#efe0b9');
        shape('M65 211 Q79 208 82 216 L80 231 Q73 240 66 229Z','#d9af8e');
        shape('M172 213 Q183 207 190 216 L188 229 Q177 238 172 225Z','#d9af8e');
        c.save();c.beginPath();c.ellipse(130,77,22.5,29,0,0,Math.PI*2);c.clip();c.drawImage(silk,0,0,248,464);c.restore();
        shape('M99 68 Q98 42 125 39 Q153 36 158 69 Q147 56 136 48 Q117 61 100 72Z','#49383a');
        c.strokeStyle='#a7c3ac';c.lineWidth=2;c.beginPath();c.moveTo(122,157);c.lineTo(121,247);c.moveTo(92,210);c.lineTo(111,212);c.stroke();
      }
      c.strokeStyle='#704f36';c.lineWidth=6;c.beginPath();c.moveTo(154,122);c.lineTo(92,226);c.stroke();
      shape('M70 221 Q91 216 110 226 L105 253 Q88 260 66 249Z','#326462');
      c.strokeStyle='#edc777';c.lineWidth=2.4;c.beginPath();c.arc(90,234,5,0,Math.PI*1.65);c.stroke();
    });
    const m=new T.SpriteMaterial({map,alphaTest:.15,transparent:true,depthWrite:false,toneMapped:false});
    m.onBeforeCompile=shader=>{
      shader.uniforms.stride=stride;
      shader.fragmentShader='uniform float stride;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 q=vMapUv;
        float side=2.*smoothstep(.45,.55,q.x)-1.;
        float leg=1.-smoothstep(.075,.44,q.y);
        q.y-=max(0.,side*stride)*leg*.068;
        q.x-=stride*(leg*(.018+.027*side)-.022*smoothstep(.20,.43,q.y)*(1.-smoothstep(.70,.99,q.y)));
        diffuseColor*=texture2D(map,q);`);
    };
    m.customProgramCacheKey=()=>'visitor-footstep';
    m.name=tang?'游客唐装':'游客便装';standUpright(m);return m;
  });
  const sprite=person(parent,'lady',0,0,0,1.13,2,false);sprite.name='换装游客';
  return {sprite,outfits,stride};
}
export function stroll(parent:T.Object3D,role:Role,x:number,y:number,z:number,toX:number,toZ:number,height:number,variant:number,touring=false){
  const sprite=person(parent,role,x,y,z,height,variant,true,touring),record=cast[cast.length-1],pace={value:0};
  const mat=sprite.material.clone();sprite.material=mat;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.gait=pace;
    shader.fragmentShader='uniform float gait;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      'vec2 q=vMapUv;float hem=1.-smoothstep(.06,.40,q.y);q.x+=gait*hem*.025*sin(q.x*6.283);q.y+=gait*hem*.015*(q.x-.5);diffuseColor*=texture2D(map,q);');
  };
  mat.customProgramCacheKey=()=>'paper-walk';
  standUpright(mat);
  const dx=toX-x,dz=toZ-z;
  record.walk={dx,dz,travel:Math.hypot(dx,dz)/(.49+(variant%4)*.077),pause:.67+(variant%5)*.18,pace,width:sprite.scale.x,height:sprite.scale.y};
  sprite.name='游逛纸人';sprite.userData.route=[x,z,toX,toZ];return sprite;
}
export function animatePeople(t:number){
  artAt(t);seated.forEach((g,i)=>{g.rotation.x=.021*Math.sin(t*.91+i);});
  for(const a of cast){
    if(!a.action)continue;
    if(a.walk){
      const w=a.walk,half=w.travel+w.pause,u=(t+a.seed)%(2*half),q=Math.min(1,(u%half)/w.travel);
      const ease=q*q*(3-2*q),progress=u<half?ease:1-ease,step=Math.sin(t*7.8+a.seed)*Math.sin(Math.PI*q);
      w.pace.value=step;
      a.sprite.position.set(a.x+w.dx*progress,a.y+(a.sprite.userData.visitor?0:.033*Math.abs(step)),a.z+w.dz*progress);
      a.sprite.scale.set(w.width*(1+.026*step),w.height*(1-.010*Math.abs(step)),1);continue;
    }
    const opera=a.role==='opera'||a.role==='dan', excited=opera||a.role==='drummer';
    const v=t*(excited?2.5:.85)+a.seed;
    a.sprite.position.set(a.x+Math.sin(v*.57)*(excited?.044:.035),a.y+(a.sprite.userData.visitor?0:Math.abs(Math.sin(v))*(excited?.052:.020)),a.z);
    if(opera&&!illustratedPaper(a.role)){const phase=(Math.floor((t*2.6+a.seed+1000))%4);a.sprite.material=portrait(a.role,a.variant,phase===3?1:phase);}
  }
}

/** 全柜远景按楼层和纸样绘制普通游客。绕看时仍沿竖轴转身，近景使用各自的原纸偶。 */
export function distantPeople(levels:T.Group[]){
  const footMap=texture(128,96,c=>{
    function soft(x:number,y:number,w:number,h:number,opacity:number){
      c.save();c.translate(x,y);c.scale(w,h);
      const ink=c.createRadialGradient(0,0,0,0,0,1);ink.addColorStop(0,'rgba(45,35,31,'+opacity+')');ink.addColorStop(.56,'rgba(53,44,39,'+opacity*.65+')');ink.addColorStop(1,'rgba(53,44,39,0)');
      c.fillStyle=ink;c.fillRect(-1,-1,2,2);c.restore();
    }
    soft(64,48,60,43,.28);for(const x of [38,90])soft(x,49,30,24,.90);
  });
  const footMat=new T.MeshBasicMaterial({map:footMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const paperFeet=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const soles=levels.map(floor=>{
    const people=cast.filter(({sprite})=>{
      if(!sprite.userData.visitor)return false;
      let ancestor:T.Object3D|null=sprite.parent;while(ancestor&&ancestor!==floor)ancestor=ancestor.parent;return ancestor===floor;
    });
    const mesh=new T.InstancedMesh(paperFeet,footMat,people.length);mesh.name='游客鞋底接影';mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);floor.add(mesh);
    return {mesh,floor,people};
  });
  const shoe=new T.Object3D();
  const groups=new Map<string,{floor:T.Group,people:T.Sprite[]}>();
  for(const {sprite,walk,role} of cast){
    if(walk||sprite.userData.keyNpc||sprite.name==='换装游客'||role==='opera'||role==='dan')continue;
    let floor=sprite.parent;
    while(floor&&!levels.includes(floor as T.Group)&&!floor.userData.moving)floor=floor.parent;
    if(!floor||!levels.includes(floor as T.Group))continue;
    const key=[floor.uuid,sprite.material.uuid,sprite.center.x,sprite.center.y,sprite.renderOrder].join('/');
    let group=groups.get(key);if(!group){group={floor:floor as T.Group,people:[]};groups.set(key,group);}
    group.people.push(sprite);
  }
  const plane=new T.PlaneGeometry(1,1),inverse=new T.Matrix4(),matrix=new T.Matrix4();
  const batches=[...groups.values()].filter(({people})=>people.length>=3).map(({floor,people})=>{
    const sprite=people[0],ink=sprite.material;
    const mat=new T.MeshBasicMaterial({map:ink.map,color:ink.color,transparent:ink.transparent,alphaTest:ink.alphaTest,
      depthWrite:ink.depthWrite,depthTest:ink.depthTest,opacity:ink.opacity,toneMapped:ink.toneMapped,fog:ink.fog});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.paperCenter={value:sprite.center};
      shader.vertexShader='uniform vec2 paperCenter;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        mat4 paperWorld=modelMatrix*instanceMatrix;
        vec2 size=vec2(length(paperWorld[0].xyz),length(paperWorld[1].xyz));
        vec2 offset=(position.xy+0.5-paperCenter)*size;
        vec3 right=normalize(vec3(viewMatrix[0][0],0.0,viewMatrix[2][0]));
        vec4 mvPosition=viewMatrix*vec4(paperWorld[3].xyz+right*offset.x+vec3(0.,offset.y,0.),1.);
        gl_Position=projectionMatrix*mvPosition;`);
    };
    const mesh=new T.InstancedMesh(plane,mat,people.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.renderOrder=sprite.renderOrder;
    mesh.frustumCulled=false;mesh.visible=false;floor.add(mesh);
    return {floor,people,mesh};
  });
  let active=false;
  return (far:boolean,camera:T.Camera)=>{
    const axis=camera.matrixWorld.elements;shoe.rotation.y=Math.atan2(-axis[2],axis[0]);
    for(const {mesh,floor,people} of soles){
      mesh.visible=!far&&floor.visible;if(!mesh.visible)continue;
      inverse.copy(floor.matrixWorld).invert();
      people.forEach(({sprite},i)=>{
        shoe.position.setFromMatrixPosition(sprite.matrixWorld).applyMatrix4(inverse);shoe.position.y-=.001;
        const h=sprite.scale.y;shoe.scale.set(.46*h,1,.17*h);shoe.updateMatrix();mesh.setMatrixAt(i,shoe.matrix);
      });
      mesh.instanceMatrix.needsUpdate=true;
    }
    for(const {floor,people,mesh} of batches){
      if(far!==active){
        for(const person of people){if(far)person.layers.disable(0);else person.layers.enable(0);}
        mesh.visible=far;
      }
      if(!far||!floor.visible)continue;
      inverse.copy(floor.matrixWorld).invert();let count=0;
      for(const person of people){
        let visible:T.Object3D|null=person;
        while(visible&&visible!==floor&&visible.visible)visible=visible.parent;
        if(visible===floor){matrix.multiplyMatrices(inverse,person.matrixWorld);mesh.setMatrixAt(count++,matrix);}
      }
      mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
    }
    active=far;
  };
}
const seated:T.Group[]=[];
const seatArt=new Map<string,T.MeshBasicMaterial>();
function spectatorInk(variant:number,back:boolean){
  const key=variant+'-'+back;if(seatArt.has(key))return seatArt.get(key)!;
  const map=texture(232,300,c=>{
    const colors=['#567d78','#b66a4e','#687b98','#be9966'],coat=colors[variant%colors.length],ink='#463f3c',hair='#393638';
    function draw(d:string,k:string,line=3){const path=new Path2D(d);c.fillStyle=k;c.fill(path);c.strokeStyle=ink;c.lineWidth=line;c.stroke(path);}
    // 屈膝坐姿、压在衣领上的头发和背缝，正反面使用独立的纸样。
    draw('M54 188 Q84 175 117 192 Q154 177 171 192 L185 257 L173 270 L149 262 L129 219 L104 220 L87 266 L60 264 L48 252Z','#4f5562');
    draw('M57 252 L87 253 L84 275 Q73 288 49 279Z','#49423e');draw('M150 252 L179 249 L191 275 Q182 288 155 276Z','#49423e');
    draw('M92 105 Q78 111 66 118 L43 167 Q39 183 53 199 L70 197 L69 213 Q112 227 164 211 L163 194 L179 199 Q191 185 184 166 L164 122 L137 107Z',coat);
    draw('M91 106 Q114 120 138 105 L133 123 Q114 137 98 123Z','#e5cbb3');
    draw('M82 52 Q81 24 116 24 Q154 26 152 57 L149 82 Q142 104 121 112 Q100 109 89 90Z','#d5ac90');
    if(back){
      draw('M82 66 Q69 38 96 23 Q126 7 149 31 Q163 44 154 69 L147 93 Q133 106 116 104 Q97 105 88 89Z',hair);
      if(variant%2===0)draw('M125 93 Q148 78 156 95 Q163 108 147 119 Q130 120 125 106Z',hair);
      c.strokeStyle='#b5aaa0';c.lineWidth=2;c.beginPath();c.moveTo(90,124);c.quadraticCurveTo(112,136,144,125);c.moveTo(116,137);c.lineTo(117,207);c.stroke();
      for(let j=0;j<6;j++){c.strokeStyle='#6a5c54';c.beginPath();c.moveTo(86+j*9,34);c.quadraticCurveTo(77+j*13,61,91+j*8,87);c.stroke();}
    }else{
      draw('M81 66 Q68 32 95 21 Q132 6 154 32 Q159 44 153 62 Q139 52 130 38 Q113 57 83 66Z',hair);
      c.fillStyle=ink;c.fillRect(97,70,7,2);c.fillRect(130,69,7,2);c.fillRect(111,91,13,2);
      draw('M91 113 L114 128 L138 111 L125 147 L113 139 L101 146Z','#dfc3a6');
    }
  });
  const m=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.20,depthWrite:true,side:T.FrontSide,color:0xf3dfc2});seatArt.set(key,m);return m;
}
export function seatSpectator(parent:T.Group,x:number,z:number,stageX:number,stageZ:number,variant:number){
  const g=new T.Group();g.name='看戏观众';g.userData.moving=true;g.position.set(x,.052,z);
  g.rotation.y=Math.atan2(stageX-x,stageZ-z);parent.add(g);seated.push(g);
  for(const back of [false,true]){
    const o=new T.Mesh(new T.PlaneGeometry(.94,1.17),spectatorInk(variant,back));
    o.position.set(0,.58,back?-.018:.018);if(back)o.rotation.y=Math.PI;g.add(o);
  }
  g.userData.stage=[stageX,stageZ];return g;
}
export function paperCount(){return cast.length+seated.length;}
