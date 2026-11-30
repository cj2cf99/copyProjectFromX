// 从真实合批网格中取出城市地面。用设备自己的深度缓冲对比完整地面与没有岸壁顶盖的参考图。
export function pavingProbe({T,renderer,groups,camera}){
  const verts=[[],[],[]],palette=[0xc5c9a9,0xa2774d,0x441657],scene=new T.Scene(),original=renderer.getRenderTarget();
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),world=new T.Matrix4(),local=new T.Matrix4();
  const rootInverse=groups[0].matrixWorld.clone().invert();
  groups[0].traverse(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent||!mesh.material.map||mesh.material.isShaderMaterial)return;
    const g=mesh.geometry,pos=g.attributes.position,indices=g.index,mat=mesh.material;
    if(mat.map.wrapS!==T.RepeatWrapping && !(mat.map.image?.width===384&&mat.map.image.height===192))return;
    const count=mesh.isInstancedMesh?mesh.count:1;
    for(let k=0;k<count;k++){
      world.multiplyMatrices(rootInverse,mesh.matrixWorld);
      if(mesh.isInstancedMesh){mesh.getMatrixAt(k,local);world.multiply(local);}
      for(let i=0;i<(indices?.count??pos.count);i+=3){
        a.fromBufferAttribute(pos,indices?indices.getX(i):i).applyMatrix4(world);
        if(a.y<-.0001||a.y>.028)continue;
        b.fromBufferAttribute(pos,indices?indices.getX(i+1):i+1).applyMatrix4(world);
        c.fromBufferAttribute(pos,indices?indices.getX(i+2):i+2).applyMatrix4(world);
        if(Math.max(Math.abs(a.y-b.y),Math.abs(a.y-c.y))>.00005)continue;
        const area=(b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z);
        if(area<=1e-7)continue;
        const kind=mat.map.image?.height===192?2:mat.map.image?.width===512?0:1;
        verts[kind].push(...a.toArray(),...b.toArray(),...c.toArray());
      }
    }
  });
  const geo=verts.map((v,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    const m=new T.MeshBasicMaterial({color:palette[i],toneMapped:false});const mesh=new T.Mesh(g,m);scene.add(mesh);return mesh;});
  const sample=[[-11.27,6.14],[-5.3,2.21],[2.91,4.17],[8.22,-1.72],[9.19,-4.08],[-.2,16.84],[15.29,-9.21],[-7.16,-16.99],[27.18,2.1]];
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);scene.updateMatrixWorld();
  const covers=sample.map(([x,z])=>{ray.set(new T.Vector3(x,.09,z),down);
    return ray.intersectObjects(geo).map(h=>({kind:geo.indexOf(h.object),y:+h.point.y.toFixed(4)}));});
  const width=384,height=256,target=new T.WebGLRenderTarget(width,height),cam=camera.clone();cam.aspect=width/height;
  const pixels=()=>{renderer.render(scene,cam);const rgb=new Uint8Array(width*height*4);
    renderer.readRenderTargetPixels(target,0,0,width,height,rgb);return rgb;};
  const differences=[];
  try{
    renderer.setRenderTarget(target);
    for(const distance of [78,112,190,328])for(const yaw of [.43,.432]){
      cam.position.set(Math.sin(yaw)*.50,.87,Math.cos(yaw)*.50).normalize().multiplyScalar(distance);cam.lookAt(0,0,0);
      cam.updateProjectionMatrix();geo[2].visible=true;const full=pixels();geo[2].visible=false;const reference=pixels();
      let changed=0,covered=0;for(let k=0;k<full.length;k+=4){if(reference[k+3]>0)covered++;if(full[k]!==reference[k]||full[k+1]!==reference[k+1])changed++;}
      differences.push({distance,yaw,changed,covered});
    }
  }finally{renderer.setRenderTarget(original);target.dispose();for(const o of geo){o.geometry.dispose();o.material.dispose();}}
  return {triangles:verts.map(v=>v.length/9),covers,differences};
}
