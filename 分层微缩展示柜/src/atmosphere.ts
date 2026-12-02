import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { card, rng, tau,texture } from './craft';
import { canal } from './canal';
import { halfW,waterWest,waterNorth,waterSouth } from './plan';

export type Weather='lantern'|'day'|'snow';
const palettes={
  lantern:['#0c1124','#1b2541','#3d4559','#3b4359','#303950','#262f43','#1c2738','#101825'],
  day:['#859faf','#c4d2d5','#e2dbca','#c0c2b7','#a3b3ab','#8a9f94','#6d817c','#455c5c'],
  snow:['#253644','#495e6b','#78878a','#71818b','#5c717a','#495f67','#344b55','#1e323a'],
};
export function paintSky(canvas:HTMLCanvasElement,weather:Weather,daySnow=false){
  const fullW=canvas.clientWidth,fullH=canvas.clientHeight,d=Math.min(window.devicePixelRatio,1.5);
  canvas.width=Math.round(fullW*d);canvas.height=Math.round(fullH*d);
  const c=canvas.getContext('2d')!;c.scale(d,d);
  const w=fullW,h=fullH,colors=daySnow?['#8196ac','#b2c0ce','#d0d5d5','#a6b4bd','#94a4af','#8195a3','#708693','#536978']:palettes[weather],r=rng(288);
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,colors[0]);g.addColorStop(.45,colors[1]);g.addColorStop(.72,colors[2]);g.addColorStop(1,colors[7]);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  const light=c.createRadialGradient(w*.68,h*.41,0,w*.68,h*.42,w*.46);
  light.addColorStop(0,weather==='day'?'rgba(255,236,197,.14)':'rgba(103,145,136,.14)');light.addColorStop(1,'rgba(99,140,132,0)');
  c.fillStyle=light;c.fillRect(0,0,w,h);
  if(weather!=='day') for(let i=0;i<270;i++){
    const x=r()*w,y=r()*h*.60,rr=.27+r()*.64;
    c.fillStyle='rgba(204,215,203,'+((.11+r()*.39)*(1-y/h))+')';
    c.beginPath();c.arc(x,y,rr,0,tau);c.fill();
    if(i%41===0){c.fillRect(x-2.2,y-.33,4.4,.66);c.fillRect(x-.33,y-2.2,.66,4.4);}
  }
  const mx=w*.854,my=h*.237,mr=Math.min(w,h)*(weather==='day'?.027:.018);
  const halo=c.createRadialGradient(mx,my,mr*.8,mx,my,mr*4.8);
  halo.addColorStop(0,weather==='day'?'rgba(255,224,158,.32)':'rgba(215,205,157,.09)');halo.addColorStop(1,'rgba(210,204,171,0)');
  c.fillStyle=halo;c.fillRect(mx-mr*5,my-mr*5,mr*10,mr*10);
  c.beginPath();c.arc(mx,my,mr,0,tau);c.fillStyle=weather==='day'?'#f9df9f':weather==='snow'?'#adbbba':'#8e9995';c.fill();
  c.save();c.clip();
  for(let i=0;i<100;i++){
    c.fillStyle='rgba(76,98,98,'+(r()*.08)+')';c.beginPath();c.arc(mx+(r()-.5)*mr*2,my+(r()-.5)*mr*2,r()*mr*.16,0,tau);c.fill();
  }c.restore();
  for(let i=0;i<33;i++){
    const x=r()*w,y=(.23+r()*.38)*h,s=(.026+r()*.071)*w;
    c.save();c.translate(x,y);c.scale(s,h*(.004+r()*.009));
    const plume=c.createRadialGradient(0,0,0,0,0,1);
    plume.addColorStop(0,weather==='day'?'rgba(252,224,176,.16)':'rgba(128,155,156,.085)');
    plume.addColorStop(1,'rgba(126,148,151,0)');c.fillStyle=plume;c.fillRect(-1,-1,2,2);c.restore();
  }
  // 四重远山用不同频率的山脊叠出水墨层次。
  const ridge=(x:number,layer:number)=>{
    const u=x/w, k=layer+1;
    return h*(.55+layer*.066+.035*Math.sin(u*10.7+k*2.5)
      +.031*Math.sin(u*25.8-k*1.3)+.010*Math.sin(u*59+k)+.004*Math.sin(u*149+k*2)
      +.005*Math.sin(u*269+k*.8)+.060*Math.sin(u*Math.PI));
  };
  for(let j=0;j<4;j++){
    c.beginPath();c.moveTo(-4,h);
    for(let x=-4;x<w+5;x+=3)c.lineTo(x,ridge(x,j));
    c.lineTo(w+4,h);c.closePath();
    const mg=c.createLinearGradient(0,h*(.48+j*.06),0,h*.94);mg.addColorStop(0,colors[3+j]);mg.addColorStop(1,colors[7]);
    c.fillStyle=mg;c.fill();
    if(j===1){
      // 城垣、雉堞和远楼只是地平线上的剪影。
      c.fillStyle=colors[4];
      for(let i=0;i<40;i++){
        const x=r()*w,y=ridge(x,j)+1,sz=h*(.002+r()*.0043);
        c.fillRect(x-sz*.43,y-sz*2,sz*.86,sz*2.2);
        for(let n=0;n<(i%11===0?3:1);n++){
          const yy=y-sz*(1.6+n*.70),a=sz*(1-n*.19);
          c.beginPath();c.moveTo(x-a*1.45,yy-a*.15);c.quadraticCurveTo(x-a*.49,yy,x,yy-a*.90);
          c.quadraticCurveTo(x+a*.49,yy,x+a*1.45,yy-a*.15);c.lineTo(x+a*.64,yy+a*.28);c.lineTo(x-a*.64,yy+a*.28);c.fill();
        }
      }
    }
  }
  const mist=c.createLinearGradient(0,h*.57,0,h);mist.addColorStop(0,'rgba(32,47,48,0)');mist.addColorStop(1,weather==='day'?'rgba(34,56,53,.34)':'rgba(4,14,20,.64)');
  c.fillStyle=mist;c.fillRect(0,h*.56,w,h*.44);
}

export function makeWater(parent:T.Object3D) {
  // 两臂在同一几何体内共用一次平面反射，直角水面在墙角连续。
  const plane=new T.BufferGeometry(),verts:number[]=[],uv:number[]=[],indices:number[]=[];
  function arm(x1:number,x2:number,z1:number,z2:number){
    const i=verts.length/3;verts.push(x1,-z2,0,x2,-z2,0,x2,-z1,0,x1,-z1,0);
    indices.push(i,i+1,i+2,i,i+2,i+3);uv.push(0,0,1,0,1,1,0,1);
  }
  arm(canal.left,canal.right,canal.back,canal.front);arm(-halfW-waterWest,0,waterNorth,waterSouth);
  plane.setAttribute('position',new T.Float32BufferAttribute(verts,3));plane.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  plane.setIndex(indices);plane.computeVertexNormals();
  const water=new Reflector(plane,{
    clipBias:.003,textureWidth:640,textureHeight:448,multisample:0,
    shader:{name:'QujiangWater',uniforms:{
      tDiffuse:{value:null},textureMatrix:{value:new T.Matrix4()},color:{value:new T.Color()},
      time:{value:0},day:{value:0},boats:{value:new T.Vector4()},course:{value:new T.Vector4()},
    },vertexShader:`uniform mat4 textureMatrix;varying vec4 vMirror;varying vec2 vRiver;
      void main(){vec4 p=vec4(position,1.);vMirror=textureMatrix*p;
        vRiver=vec2(p.x,-p.y);gl_Position=projectionMatrix*modelViewMatrix*p;}`,
    fragmentShader:`uniform sampler2D tDiffuse;uniform float time,day;uniform vec4 boats,course;
      varying vec4 vMirror;varying vec2 vRiver;
      float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise2(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
        return mix(mix(grain(i),grain(i+vec2(1.,0.)),u.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.)),u.x),u.y);}
      float wake(vec2 delta,vec2 dir){
        float aft=-dot(delta,dir);float wing=abs(dot(delta,vec2(-dir.y,dir.x)));
        float envelope=exp(-abs(wing-.16-aft*.23)*7.)*smoothstep(.32,1.1,aft)*(1.-smoothstep(1.65,4.25,aft));
        float fringe=noise2(delta*vec2(3.2,4.3)+time*.37);
        return envelope*(.42+.44*sin(aft*(19.-.93*aft)-time*3.+fringe*2.1))*(1.-.57*smoothstep(1.1,3.7,aft));
      }
      void main(){vec2 p=vRiver;
        float lump=noise2(p*vec2(2.1,3.8)+vec2(time*.17,-time*.27));
        float w1=sin(p.y*9.3+p.x*.83+lump*3.3-time*1.45);
        float w2=sin(p.y*39.+p.x*4.7+sin(p.x*4.-time*.83)*1.5+lump*7.+time*1.91);
        float w3=cos(p.x*8.8+p.y*4.1-time*.88);
        float bow=wake(p-boats.xy,course.xy)+wake(p-boats.zw,course.zw);
        vec2 uv=vMirror.xy/max(vMirror.w,1e-5);
        uv+=vec2(w1*.0015+w2*.0008,(w2*.0025+w1*.005+w3*.0015)*(.8+bow));
        vec3 reflected=texture2D(tDiffuse,clamp(uv,vec2(.002),vec2(.998))).rgb;
        vec3 base=mix(vec3(.008,.051,.060),vec3(.040,.182,.182),day)+vec3(.002,.007,.008)*(w1+w3);
        float stripe=pow(max(1e-5,.50+.50*w2),10.)*smoothstep(.30,.88,lump)*(.65+.34*w3);
        float pool=exp(-pow((mod(p.y+10.78,2.39)-1.195)*1.8,2.));
        float lamps=pool*(exp(-abs(p.x-.75-.14*w1)*1.9)+.76*exp(-abs(p.x-5.66-.09*w1)*1.9));
        float nearHull=exp(-.76*min(dot(p-boats.xy,p-boats.xy),dot(p-boats.zw,p-boats.zw)));
        vec3 color=base+reflected*mix(vec3(.34,.37,.40),vec3(.71,.65,.54),max(day,lamps))*(1.-.42*nearHull*(1.-day))+
          stripe*vec3(.009,.018,.023)+vec3(.25,.12,.031)*stripe*lamps;
        float trail=exp(-abs(p.x-1.02-.20*(p.y+2.)-.18*w1)*2.65)*exp(-abs(p.y+.5)*.32);
        float red=exp(-abs(p.x-5.02+.07*p.y-.11*w1)*3.20)*(.56+.40*cos(p.y*1.1));
        float glint=pow(max(1e-5,.50+.50*w2),4.)*(.23+.73*lump);
        color+=(vec3(.26,.10,.021)*trail+vec3(.16,.038,.015)*red)*(.035+glint)*mix(1.,.37,day);
        color+=vec3(.16,.26,.22)*bow;
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}
  });
  water.rotation.x=-Math.PI/2;water.position.set(0,canal.level,0);
  parent.add(water);
  return water;
}
const paperSky=texture(96,128,c=>{
  const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#ce783e');g.addColorStop(.54,'#faa84c');g.addColorStop(.81,'#ffc570');g.addColorStop(1,'#b86931');
  c.fillStyle=g;c.fillRect(0,0,96,128);
  c.fillStyle='rgba(128,58,32,.32)';for(let j=0;j<96;j+=16)c.fillRect(j,0,1.4,128);
  c.fillRect(0,8,96,2);c.fillRect(0,118,96,2);
});
export const baseLanterns=34, extraLanterns=52;
export function skyLights(parent:T.Object3D) {
  const r=rng(83912),limit=baseLanterns+extraLanterns;
  const silk=new T.MeshBasicMaterial({map:paperSky,color:0xffe0a0,transparent:true,opacity:.96});
  const geo=new T.LatheGeometry([new T.Vector2(.45,-.67),new T.Vector2(.63,-.41),new T.Vector2(.78,.42),
    new T.Vector2(.69,.66),new T.Vector2(.16,.71)],8);
  const lamps=new T.InstancedMesh(geo,silk,limit);
  const wick=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xffc16d}),limit);
  lamps.frustumCulled=false;wick.frustumCulled=false;parent.add(lamps,wick);
  const positions=new Float32Array(limit*3),sizes=new Float32Array(limit);
  const dots=new T.BufferGeometry();
  dots.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  dots.setAttribute('size',new T.BufferAttribute(sizes,1).setUsage(T.DynamicDrawUsage));
  const glow=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{pixel:{value:850},threshold:{value:.93},strength:{value:1}},
    vertexShader:`attribute float size;uniform float pixel;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(size*pixel/max(1e-5,-v.z),1.,105.);}`,
    fragmentShader:`uniform float threshold,strength;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
      float bright=smoothstep(threshold,1.,.985);float alpha=exp(-d*d*8.)*(1.-smoothstep(.55,1.,d));
      gl_FragColor=vec4(.97,.40,.095,alpha*bright*.19*strength);}`});
  const halo=new T.Points(dots,glow);halo.frustumCulled=false;parent.add(halo);
  const seed=Array.from({length:limit},(_,i)=>{
    const depth=15+r()*35,lateral=(r()-.50)*83;
    return{x:lateral*.90-depth*.42,z:-lateral*.42-depth*.90,y:r()*21,
      size:.059+Math.pow(r(),2.23)*.276,phase:r()*tau,speed:.12+r()*.17,
      bx:(r()-.5)*8,bz:(r()-.5)*4,delay:(i-baseLanterns)/extraLanterns*2.4};
  });
  const o=new T.Object3D(),tint=new T.Color();
  function update(t:number,age:number,weather:Weather,pixel:number){
    const count=age>=0&&age<15?baseLanterns+Math.min(extraLanterns,Math.floor(age*23)+1):baseLanterns;
    lamps.count=count;wick.count=count;dots.setDrawRange(0,count);
    glow.uniforms.pixel.value=pixel;glow.uniforms.strength.value=weather==='day'?.40:1;
    for(let i=0;i<count;i++){
      const d=seed[i],extra=i>=baseLanterns,elapsed=Math.max(0,age-d.delay);
      const x=extra?22.0+d.bx+.40*Math.sin(t*.56+d.phase)+elapsed*.095:d.x+.55*Math.sin(t*.16+d.phase);
      const y=extra?1.65+elapsed*(.80+d.speed)+Math.sin(d.phase)*.26:2.7+(d.y+t*d.speed)%21;
      const z=extra?d.bz+5.7+.27*Math.cos(t*.49+d.phase):d.z+.4*Math.cos(t*.15+d.phase);
      const size=extra?(.08+d.size*.47)*Math.min(1,elapsed*2+.05)*Math.min(1,(15-age)*1.4):d.size;
      o.position.set(x,y,z);o.rotation.set(.075*Math.sin(t*.6+d.phase),d.phase+t*.085,.09*Math.cos(t*.45+d.phase));
      o.scale.set(size,size*1.22,size);o.updateMatrix();lamps.setMatrixAt(i,o.matrix);
      const f=.94+.06*Math.sin(t*4.1+d.phase)*Math.cos(t*2.2+d.phase);
      lamps.setColorAt(i,tint.setRGB(1.,(.81+.17*Math.sin(d.phase)**2)*f,(.72+.19*Math.sin(d.phase)**2)*f));
      o.position.y-=size*.48;o.scale.set(size*.31*f,size*.43*f,size*.31*f);o.updateMatrix();wick.setMatrixAt(i,o.matrix);
      positions.set([x,y,z],i*3);sizes[i]=size*6.1*f;
    }
    dots.attributes.position.needsUpdate=true;dots.attributes.size.needsUpdate=true;
    lamps.instanceMatrix.needsUpdate=true;wick.instanceMatrix.needsUpdate=true;
    if(lamps.instanceColor)lamps.instanceColor.needsUpdate=true;
    return count;
  }
  return update;
}
export function snowfall(parent:T.Object3D) {
  const r=rng(120),n=1700,pts=new Float32Array(n*3);
  for(let i=0;i<n;i++){pts[i*3]=(r()-.5)*64;pts[i*3+1]=r()*18;pts[i*3+2]=(r()-.5)*42;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pts,3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},pixel:{value:900}},
    vertexShader:`uniform float time,pixel;void main(){vec3 p=position;p.y=mod(p.y-time*(.63+.19*sin(p.x)),18.)+.12;
      p.x+=sin(time*.55+p.z)*.43;p.z+=sin(time*.34+p.x)*.24;vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;gl_PointSize=clamp(.049*pixel/max(1e-5,-v.z),1.1,4.);}`,
    fragmentShader:`void main(){float d=length(gl_PointCoord-.5)*2.;if(d>=1.)discard;
      gl_FragColor=vec4(.84,.90,.91,(1.-smoothstep(.32,1.,d))*.78);}`});
  const snow=new T.Points(g,m);snow.frustumCulled=false;parent.add(snow);return snow;
}

export function groundShadow(parent:T.Object3D) {
  const map=texture(192,160,c=>{
    const g=c.createRadialGradient(96,80,6,96,80,77);g.addColorStop(0,'rgba(0,4,8,.89)');g.addColorStop(.53,'rgba(1,8,11,.67)');g.addColorStop(1,'rgba(2,8,12,0)');
    c.fillStyle=g;c.fillRect(0,0,192,160);
  });
  const mesh=new T.Mesh(card,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));mesh.rotation.x=-Math.PI/2;
  mesh.scale.set(35,22,1);mesh.position.set(0,-4.18,0);parent.add(mesh);return mesh;
}

