import {Engine} from '@babylonjs/core/Engines/engine.js';
import {Scene} from '@babylonjs/core/scene.js';
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera.js';
import {Vector3,Matrix} from '@babylonjs/core/Maths/math.vector.js';
import {Color3,Color4} from '@babylonjs/core/Maths/math.color.js';
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight.js';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial.js';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture.js';
import {CreatePlane} from '@babylonjs/core/Meshes/Builders/planeBuilder.js';
import {CreateBox} from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import {CreateCylinder} from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode.js';
import {Mesh} from '@babylonjs/core/Meshes/mesh.js';
import {VertexData} from '@babylonjs/core/Meshes/mesh.vertexData.js';

const pi=Math.PI, ink=Color3.FromHexString;
const yaw=.145;
// 纸面上的东、北沿世界 X、Z。正交镜头俯角造成的纵向缩短仅在地图上补偿。
export function createDiorama(canvas,refresh){
  let elevation=.52,forward=Math.sqrt(1-elevation**2);
  const engine=new Engine(canvas,true,{alpha:true,stencil:false,preserveDrawingBuffer:false});
  const scene=new Scene(engine);
  scene.clearColor=new Color4(0,0,0,0);
  scene.skipPointerMovePicking=true;
  const eye=new FreeCamera('随行正交镜头',new Vector3(0,150*elevation,-150*forward),scene);
  eye.setTarget(Vector3.Zero());eye.mode=1;eye.maxZ=350;
  const sun=new HemisphericLight('纸面天光',new Vector3(-.45,1,.38),scene);
  sun.intensity=1.08;sun.groundColor=ink('#9b896e');
  const vehicle=makeTransport(scene);
  const flap=new StandardMaterial('折痕背胶',scene);flap.diffuseColor=ink('#e4c997');flap.specularColor=Color3.Black();
  const cards=new Map(),prints=new Map();
  const land=CreatePlane('地形和道路',{size:1},scene);
  land.rotation.x=pi/2;land.isPickable=false;
  let ground;
  function paper(name,tex,shadow=false){
    const m=new StandardMaterial(name,scene);
    m.disableLighting=true;m.backFaceCulling=false;
    m.emissiveColor=shadow?ink('#4e3728'):Color3.White();
    m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;
    m.transparencyMode=2;
    if(shadow){m.alpha=.28;m.diffuseTexture=null;m.opacityTexture=tex;}
    return m;
  }
  // 预留画外纸边。相机在余量内移动时，整张地图纹理留在显存中。
  function groundAt(v,cx,cz,draw){
    const {w,h,scale:k}=v,pad=122;
    const ratio=Math.min(1.55,canvas.width/w,engine.getCaps().maxTextureSize/(Math.max(w,h)+pad*2));
    const width=Math.ceil((w+pad*2)*ratio),height=Math.ceil((h+pad*2)*ratio);
    if(!ground||ground.width!==width||ground.height!==height){
      land.material?.dispose();ground?.tex.dispose();
      const tex=new DynamicTexture('纸地图',{width,height},scene,false,2);
      tex.hasAlpha=true;land.material=paper('地图油墨',tex);
      ground={tex,width,height};
    }
    const {tex}=ground;
    if(ground.rev===v.tilesVersion && ground.scale===k && ground.elevation===elevation &&
      Math.abs(land.position.x-cx)*k<pad-1 && Math.abs(land.position.z-cz)*k*elevation<pad-1)return;
    const g=tex.getContext();
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,width,height);
    g.setTransform(ratio,0,0,ratio,pad*ratio,pad*ratio);draw(g,pad);
    tex.update();ground.rev=v.tilesVersion;ground.scale=k;ground.elevation=elevation;
    land.scaling.set(width/ratio/k,height/ratio/k/elevation,1);
    land.position.set(cx,0,cz);
  }
  function sheetFor(p,t,paint){
    const unique=p.mark||p.covered;
    const key=unique?p.owner:p.textureKey;
    const source=p.image||p.sheet||p.paper;
    let sheet=prints.get(key);
    if(!sheet||sheet.source!==source){
      if(sheet)release(sheet);
      const width=p.image?.width||(p.mark?360:200),height=p.image?.height||(p.mark?252:142);
      const tex=new DynamicTexture('和纸印面',{width,height},scene,true,3);tex.hasAlpha=true;
      sheet={source,tex,face:paper('彩印',tex),shadow:paper('投影',tex,true)};
      prints.set(key,sheet);
    }
    sheet.used=true;
    const frame=p.covered?t:p.mark&&!p.image&&p.lift>.7?Math.floor(t*20):null;
    if(sheet.frame!==frame||p.covered){
      const g=sheet.tex.getContext(),{width,height}=sheet.tex.getSize();
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,width,height);
      paint(g,p,t,width,height);sheet.tex.update();sheet.frame=frame;
    }
    return sheet;
  }
  function release(sheet){sheet.face.dispose();sheet.shadow.dispose();sheet.tex.dispose();}
  function newCard(p){
    const name=p.mark?.stop.id||p.owner.kind;
    const face=CreatePlane(name,{size:1},scene),shade=CreatePlane(name+'的纸影',{size:1},scene);
    face.renderingGroupId=2;shade.renderingGroupId=1;
    face.isPickable=shade.isPickable=false;
    const tab=p.mark?CreateBox('纸脚',{size:1},scene):null;
    if(tab){tab.material=flap;tab.renderingGroupId=1;tab.rotation.y=yaw;tab.isPickable=false;}
    return {face,shade,tab};
  }
  function place(p,sheet,k,ox,oy){
    let card=cards.get(p.owner);
    if(!card){card=newCard(p);cards.set(p.owner,card);}
    card.used=true;
    const {face,shade}=card;
    face.material=sheet.face;shade.material=sheet.shadow;
    face.visibility=p.covered?1:p.alpha;shade.visibility=.9*p.alpha;
    face.alphaIndex=(p.mark&&p.fold>.05?10000:0)+p.depth;
    const [left,top,w,h]=p.rect;
    const x=(p.x-ox)/k,z=(oy-p.y)/k/elevation;
    if(card.tab){
      card.tab.setEnabled(p.lift>.1);
      card.tab.position.set(x,.003,z);
      card.tab.scaling.set(w*.4/k,.85/k,6*p.lift/k);
    }
    const a=Math.cos(yaw),b=Math.sin(yaw);
    const dx=(left+w/2)/k,dy=-(top+h/2)/k;
    // 折痕是纸面局部 y=0。中心与法线一同绕底边转动，保留弹簧越过直立位置的回摆。
    const ux=b*p.ground,uz=a*p.ground;
    face.scaling.set(w/k,h/k,1);face.rotation.set(pi/2-p.fold*pi/2,yaw,0);
    face.position.set(x+dx*a+dy*ux,.002+dy*p.lift,z-dx*b+dy*uz);
    // 将同一张镂空印面的四角沿斜光投到 y=0，影子的根部不离开折线。
    const sx=ux+.38*p.lift,sz=uz-.46*p.lift;
    shade.setPreTransformMatrix(Matrix.FromValues(a*w/k,0,-b*w/k,0, sx*h/k,0,sz*h/k,0, 0,1,0,0, 0,0,0,1));
    shade.position.set(x+dx*a+dy*sx+.6/k,.001,z-dx*b+dy*sz-.8/k);
  }
  function render(v,list,t,mode,heading,drawMap,paint){
    const {w,h,scale:k,matrix:[,,,,ox,oy]}=v;
    engine.setSize(v.bufferWidth,v.bufferHeight);
    const cx=(w/2-ox)/k,cz=(oy-h/2)/k/elevation;
    eye.position.set(cx,150*elevation,cz-150*forward);
    eye.orthoLeft=-w/(2*k);eye.orthoRight=-eye.orthoLeft;eye.orthoTop=h/(2*k);eye.orthoBottom=-eye.orthoTop;
    groundAt(v,cx,cz,drawMap);
    for(const p of list)place(p,sheetFor(p,t,paint),k,ox,oy);
    for(const [owner,c] of cards){
      if(!c.used){c.face.dispose();c.shade.dispose();c.tab?.dispose();cards.delete(owner);}else c.used=false;
    }
    for(const [key,s] of prints){
      if(!s.used){release(s);prints.delete(key);}else s.used=false;
    }
    vehicle(mode,t,heading,(v.cart[0]-ox)/k,(oy-v.cart[1])/k/elevation,(w<600?.79:1)/k,elevation);
    scene.render();
    canvas.dataset.pieces=cards.size;canvas.dataset.meshes=scene.meshes.length;
    canvas.dataset.prints=prints.size;
  }
  engine.onContextRestoredObservable.add(()=>{if(ground)ground.rev=null;refresh();});
  // 新材质可在暂停、拖动时才编译，完成后需要再画一帧。
  engine.onAfterShaderCompilationObservable.add(refresh);
  return {render,yaw,get elevation(){return elevation;},get forward(){return forward;},
    tilt(amount){
      elevation=.52+.34*amount;forward=Math.sqrt(1-elevation**2);
      eye.rotation.x=Math.asin(elevation);
    }
  };
}

function makeTransport(scene){
  const stock=new Map();
  function finish(mesh,parent,color,x,y,z){
    if(!stock.has(color)){
      const m=new StandardMaterial(color,scene);m.diffuseColor=ink(color);m.specularColor=Color3.Black();m.backFaceCulling=false;
      stock.set(color,m);
    }
    mesh.material=stock.get(color);mesh.position.set(x,y,z);mesh.parent=parent;
    mesh.renderingGroupId=3;mesh.isPickable=false;return mesh;
  }
  function block(parent,color,w,h,d,x,y,z){
    return finish(CreateBox('折面',{width:w,height:h,depth:d},scene),parent,color,x,y,z);
  }
  function facet(parent,color,points){
    const m=new Mesh('折纸',scene),data=new VertexData();
    data.positions=points.flat();data.indices=[0,1,2];data.normals=[];
    VertexData.ComputeNormals(data.positions,data.indices,data.normals);data.applyToMesh(m);
    return finish(m,parent,color,0,0,0);
  }
  const red='#cb442a',cream='#fff0c2',navy='#25404a',gold='#f9b638';
  const car=new TransformNode('旅车',scene),ship=new TransformNode('渡船',scene),plane=new TransformNode('纸飞机',scene);
  block(car,red,43,10,22,0,9,0);block(car,cream,44,2,22.5,0,6,0);
  block(car,navy,27,9,20,-3,18,0);block(car,cream,30,2.5,22,-3,23,0);
  block(car,red,2,10,20.5,-5,18,0);block(car,red,2,10,20.5,-16,18,0);
  block(car,'#a76133',13,4,14,-6,26,0);
  for(const x of [-10,-2])block(car,cream,1.5,4.4,14.4,x,26,0);
  for(const side of [-1,1]){
    block(car,gold,2,4,5,22,10,side*7);
    for(const x of [-14,14]){
      for(const [r,c,z] of [[5.1,navy,10.5],[2.5,cream,12.3]]){
        const wheel=CreateCylinder('车轮',{diameter:r*2,height:3,tessellation:12},scene);
        finish(wheel,car,c,x,5.1,side*z).rotation.x=pi/2;
      }
    }
  }
  block(ship,navy,43,7,21,-3,4,0);block(ship,cream,45,5,23,-3,9,0);
  block(ship,cream,26,10,16,-4,15,0);block(ship,navy,27,5,16.3,-4,16,0);
  block(ship,red,30,2,19,-4,21,0);block(ship,red,6,8,6,-11,25,0);
  const wakes=[];
  for(const side of [-1,1]){
    facet(ship,cream,[[19,12,side*11.5],[32,12,0],[19,1,side*10]]);
    facet(ship,'#f7cf85',[[19,12,side*11.5],[32,12,0],[19,12,0]]);
    const wake=block(ship,'#cae6dd',25,.5,1.7,-35,.5,side*14);
    wake.rotation.y=side*.26;wakes.push(wake);
    facet(plane,side>0?'#e8c99e':'#fff6d8',[[34,0,0],[-25,0,side*25],[-13,0,side*2]]);
    facet(plane,side>0?'#ac624b':'#c5785d',[[34,0,0],[-13,0,side*2],[-16,-10,0]]);
  }
  const shadow=CreateCylinder('车船与飞机落影',{diameter:1,height:.1,tessellation:24},scene);
  finish(shadow,null,'#392e22',0,0,0);shadow.material.alpha=.27;shadow.renderingGroupId=1;
  const modes={car,ship,plane};
  return (mode='car',t,heading,x,z,k,elevation)=>{
    const body=modes[mode]||car;
    for(const obj of Object.values(modes))obj.setEnabled(obj===body);
    const angle=Math.atan2(Math.sin(heading)/elevation,Math.cos(heading));
    body.position.set(x,k*(body===plane?36:body===ship?2+Math.sin(t*2)*1.6:0),z);
    body.scaling.setAll(k);body.rotation.y=angle;
    for(const wake of wakes)wake.scaling.x=.9+.17*Math.sin(t*4);
    shadow.scaling.set(49*k,k,(body===plane?13:26)*k);shadow.rotation.y=angle;
    shadow.position.set(x+k*(body===plane?12:3),.005,z-k*(body===plane?15:4));
  };
}
