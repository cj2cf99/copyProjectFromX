// 以下函数以字符串形式送入离线验收页面，在作品实际使用的 WebGL 上读回像素。
export function clipProbe({T,renderer,groups}){
  const previous=renderer.getRenderTarget(),clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
  const size=112,target=new T.WebGLRenderTarget(size,size),scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,10),buf=new Uint8Array(size*size*4),result=[];
  renderer.setClearColor(0,0);renderer.setRenderTarget(target);
  try{
    for(let j=0;j<3;j++){
      const vertical=j===2,r=vertical?18.9:29.4,source=groups[2].getObjectByName('列车'+(j+1)),train=source.clone();
      train.visible=true;scene.add(train);
      const havePlanes=[];train.traverse(o=>{if(o.isMesh)havePlanes.push(o.material.clippingPlanes?.length===4&&o.material.clipShadows);});
      for(const side of [-1,1]){
        const x=vertical?1.43:side*r,z=vertical?side*r:source.position.z;
        train.position.set(x,0,z);camera.position.set(x,4.8,z);camera.up.set(vertical?1:0,0,vertical?0:-1);camera.lookAt(x,0,z);
        renderer.render(scene,camera);renderer.readRenderTargetPixels(target,0,0,size,size,buf);
        let inside=0,outside=0;
        for(let y=0;y<size;y++)for(let i=0;i<size;i++){
          if(buf[(y*size+i)*4+3]<100)continue;
          if((i+.5-size/2)*side>0)outside++;else inside++;
        }
        result.push({route:j+1,side,insidePixels:inside,outsidePixels:outside,allMaterialsClipped:havePlanes.length>0&&havePlanes.every(Boolean)});
      }
      scene.remove(train);
    }
  }finally{renderer.setRenderTarget(previous);renderer.setClearColor(clear,alpha);target.dispose();}
  return result;
}
export function npcProbe({T,renderer,scene,groups,camera},roles,crop=[.24,.91,.76,.60]){
  const target=new T.WebGLRenderTarget(64,64),prior=renderer.getRenderTarget(),color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
  const water=[];scene.traverse(o=>{if(o.isReflector){water.push([o,o.visible]);o.visible=false;}});
  const view=camera.clone(),out=[],w=innerWidth,h=innerHeight,core=new T.Scene();
  const dx=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion),dy=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion);
  const read=(world)=>{const data=new Uint8Array(64*64*4);renderer.render(world,view);renderer.readRenderTargetPixels(target,0,0,64,64,data);return data;};
  renderer.setClearColor(0,0);renderer.setRenderTarget(target);
  try{
    for(const role of roles){
      const sprite=scene.getObjectByName(role),scale=sprite.getWorldScale(new T.Vector3()),origin=sprite.getWorldPosition(new T.Vector3());
      const point=(u,v)=>origin.clone().addScaledVector(dx,(u-sprite.center.x)*scale.x).addScaledVector(dy,(v-sprite.center.y)*scale.y).project(camera);
      const a=point(crop[0],crop[1]),b=point(crop[2],crop[3]),sx=(a.x+1)*w/2,sy=(1-a.y)*h/2,sw=(b.x-a.x)*w/2,sh=(a.y-b.y)*h/2;
      view.setViewOffset(w,h,sx,sy,sw,sh);const withNpc=read(scene);
      sprite.visible=false;let withoutNpc;
      try{withoutNpc=read(scene);}finally{sprite.visible=true;}
      const isolated=sprite.clone();sprite.matrixWorld.decompose(isolated.position,isolated.quaternion,isolated.scale);core.add(isolated);
      const single=read(core);core.remove(isolated);
      let mask=0,uncovered=0;
      for(let j=0;j<single.length;j+=4){if(single[j+3]<145)continue;mask++;
        if(Math.max(...[0,1,2].map(k=>Math.abs(withNpc[j+k]-withoutNpc[j+k])))>6)uncovered++;}
      out.push({role,headPixels:mask,visibleFraction:mask?+(uncovered/mask).toFixed(3):0});
    }
  }finally{
    for(const [obj,vis] of water)obj.visible=vis;renderer.setRenderTarget(prior);renderer.setClearColor(color,alpha);target.dispose();
  }
  return out;
}
export function museumProbe({T,groups}){
  const museum=groups[1],ray=new T.Raycaster(new T.Vector3(-9.86,museum.position.y+1.8,11.55),new T.Vector3(0,-1,0));
  const meshes=[];museum.traverse(o=>{if(o.isMesh)meshes.push(o);});
  const found=ray.intersectObjects(meshes,false);
  const surface=found.map(h=>+(h.point.y-museum.position.y).toFixed(3));
  const seats=[];museum.traverse(g=>{if(g.name!=='看戏观众')return;
    const [x,z]=g.userData.stage,a=Math.atan2(x-g.position.x,z-g.position.z);
    seats.push(+Math.cos(g.rotation.y-a).toFixed(4));});
  return{surface:surface.slice(0,12),seats,cast:['沐浴女妃俑','拱手侍卫俑','按剑侍卫俑','执戟侍卫俑'].map(n=>!!museum.getObjectByName(n))};
}

export function festivalProbe({T,groups}){
  const head=groups[0].getObjectByName('龙首'),lion=groups[0].getObjectByName('金狮'),lights=groups[0].getObjectByName('曲江水灯');
  const ray=new T.Vector3(),women=new Set(),men=new Set(),routes=[0,0,0],walk=[],costumes=[],garments=[];
  for(const [i,g] of groups.entries())g.traverse(o=>{
    if(o.userData.route){routes[i]++;if(!walk[i])walk[i]={name:o.name,p:o.position.toArray(),route:o.userData.route};}
    if(i===0&&o.userData.costume){costumes.push(o.userData.costume);(o.userData.costume.includes('女')?women:men).add(o.userData.costume[0]);}
    if(['汉女衣','汉男衣','唐女衣','唐男衣'].includes(o.name))garments.push(o.name);
  });
  const sky=groups[0].getObjectByName('华山峰顶烟花'),effect=sky.children.find(o=>o.isPoints);
  const floats=lights.getObjectByName('水灯灯座')??lights.children.find(o=>o.isInstancedMesh&&o.count<100);
  const m=new T.Matrix4();floats.getMatrixAt(0,m);
  return{head:head.getWorldPosition(ray).toArray(),lion:lion.position.toArray(),walk,routes,women:[...women].sort(),men:[...men].sort(),clothes:costumes.length,garments,
    fireworks:{origin:sky.position.toArray(),clock:effect.material.uniforms.clock.value,points:effect.geometry.attributes.position.count},
    lights:floats.count,firstLight:new T.Vector3().setFromMatrixPosition(m).toArray(),
    paint:groups[1].getObjectByName('蘸色勾线').rotation.z,print:groups[1].getObjectByName('掀纸套印').rotation.x,paper:groups[1].getObjectByName('团花剪样').rotation.y};
}
export function atlasProbe(){
  const nodes=[...document.querySelectorAll('.atlasPin')],boxes=nodes.filter(n=>!n.hidden).map(n=>n.getBoundingClientRect());
  let overlaps=0;boxes.forEach((a,i)=>{for(const b of boxes.slice(i+1))if(a.left<b.right-.5&&a.right>b.left+.5&&a.top<b.bottom-.5&&a.bottom>b.top+.5)overlaps++;});
  return{nodes:nodes.length,visible:boxes.length,unique:new Set(nodes.map(n=>n.dataset.spot)).size,overlaps,
    contained:boxes.every(b=>b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight)};
}
