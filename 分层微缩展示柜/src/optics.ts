import * as T from 'three';
import { texture,type V } from './craft';

const fixtures:{parent:T.Object3D;point:T.Vector3;size:number;power:number;hue:number}[]=[];
export function lightAt(parent:T.Object3D,position:V,radius:number,power:number,hue:number){
  parent.userData.lightAnchor=true;
  fixtures.push({parent,point:new T.Vector3(...position),size:radius,power,hue});
}
/** 只为有光源的纸灯、绢面与油盏绘制小范围散射，暗面、积雪和 HUD 不进入此通道。 */
export function fixtureGlow(scene:T.Scene){
  const n=fixtures.length,position=new Float32Array(n*3),radii=new Float32Array(n),power=new Float32Array(n),hue=new Float32Array(n);
  fixtures.forEach((f,i)=>{radii[i]=f.size;power[i]=f.power;hue[i]=f.hue;});
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('radius',new T.BufferAttribute(radii,1));geo.setAttribute('power',new T.BufferAttribute(power,1));geo.setAttribute('hue',new T.BufferAttribute(hue,1));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{pixel:{value:900},gain:{value:1},threshold:{value:.92}},
    vertexShader:`attribute float radius,power,hue;uniform float pixel;varying float vPower,vHue;
      void main(){vPower=power;vHue=hue;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(radius*pixel/max(1e-5,-v.z),1.,150.);}`,
    fragmentShader:`uniform float gain,threshold;varying float vPower,vHue;
      void main(){float d=length(gl_PointCoord-.5)*2.;if(d>=1.)discard;
        float radiant=smoothstep(threshold,1.,vPower);
        float falloff=exp(-d*d*6.)*(1.-smoothstep(.52,1.,d));
        vec3 color=mix(vec3(1.,.17,.026),vec3(1.,.51,.12),vHue);
        gl_FragColor=vec4(color,falloff*radiant*gain*.35);}`});
  const mesh=new T.Points(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=3;scene.add(mesh);
  const vector=new T.Vector3();
  return (pixel:number,gain:number)=>{
    fixtures.forEach((f,i)=>{
      let visible=true,ancestor:T.Object3D|null=f.parent;
      while(ancestor){if(!ancestor.visible){visible=false;break;}ancestor=ancestor.parent;}
      if(visible)vector.copy(f.point).applyMatrix4(f.parent.matrixWorld);else vector.set(0,-10000,0);
      vector.toArray(position,i*3);
    });
    geo.attributes.position.needsUpdate=true;mat.uniforms.pixel.value=pixel;mat.uniforms.gain.value=gain;
  };
}
export function lightEnvironment(renderer:T.WebGLRenderer,scene:T.Scene){
  // 场灯都有实际照射半径，半径外的光强为零，省去该点光源的材质反光计算。
  T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(
    'RE_Direct( directLight,','if ( directLight.visible ) RE_Direct( directLight,');
  T.ShaderChunk.lights_pars_begin=T.ShaderChunk.lights_pars_begin.replace(
    'vec3 lVector = pointLight.position - geometryPosition;',
    `vec3 lVector = pointLight.position - geometryPosition;
     if(pointLight.distance>0.0 && dot(lVector,lVector)>=pointLight.distance*pointLight.distance){
       light.direction=vec3(0.0);light.color=vec3(0.0);light.visible=false;return;
     }`);
  const tex=texture(512,256,c=>{
    const g=c.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#62798f');g.addColorStop(.39,'#91a6ac');g.addColorStop(.51,'#b49a76');g.addColorStop(.58,'#393a3b');g.addColorStop(1,'#39302b');
    c.fillStyle=g;c.fillRect(0,0,512,256);
    function soft(x:number,y:number,rx:number,ry:number,color:string){
      c.save();c.translate(x,y);c.scale(rx,ry);
      const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'rgba(180,172,151,0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    soft(120,88,52,34,'#ffdfac');soft(377,85,41,27,'#d4edfc');soft(260,134,73,14,'#d18a43');soft(29,103,14,70,'#f5d7aa');
  });
  tex.mapping=T.EquirectangularReflectionMapping;
  const gen=new T.PMREMGenerator(renderer);const target=gen.fromEquirectangular(tex);
  scene.environment=target.texture;gen.dispose();tex.dispose();
}

