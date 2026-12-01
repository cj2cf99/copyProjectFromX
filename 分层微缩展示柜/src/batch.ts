import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const fineRoofs:T.Group[]=[];
const roofCenter=new T.Vector3();
const roundedBatches:{mesh:T.InstancedMesh,full:T.BufferGeometry,coarse:T.BufferGeometry,radius:number}[]=[];
const coarseCopies=new Map<T.BufferGeometry,T.BufferGeometry>();
function coarseGeometry(g:T.BufferGeometry){
  let coarse=coarseCopies.get(g);if(coarse)return coarse;
  if(g instanceof T.SphereGeometry){
    coarse=new T.OctahedronGeometry(g.parameters.radius,0);
  }else if(g instanceof T.CylinderGeometry&&g.parameters.radialSegments>=7){
    const p=g.parameters;coarse=new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,5,p.heightSegments,p.openEnded);
  }
  if(coarse)coarseCopies.set(g,coarse);return coarse;
}
export function updateFineDetails(camera:T.PerspectiveCamera,height:number){
  const focal=height/(2*Math.tan(T.MathUtils.degToRad(camera.fov*.5)));
  for(const roof of fineRoofs){
    roofCenter.copy(roof.userData.center).applyMatrix4(roof.matrixWorld);
    const pixels=focal*.039/Math.max(1,camera.position.distanceTo(roofCenter));
    roof.visible=pixels>(roof.visible ? .92 : 1.08);
  }
  for(const b of roundedBatches){
    const bounds=b.mesh.boundingSphere!;
    roofCenter.copy(bounds.center).applyMatrix4(b.mesh.matrixWorld);
    const distance=Math.max(1,camera.position.distanceTo(roofCenter)-bounds.radius);
    const pixels=focal*b.radius/distance;
    b.mesh.geometry=pixels<(b.mesh.geometry===b.coarse?2.55:2.05)?b.coarse:b.full;
  }
}

/** 在同一层内合并固定展件。列车、纸人和反射面保留各自的活动坐标。 */
export function batchFixed(root:T.Group){
  root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),mat=new T.Matrix4();
  const staticGroups=new Map<string,{m:T.Material,g:T.BufferGeometry[]}>();
  const copies=new Map<string,{m:T.Material,g:T.BufferGeometry,matrices:T.Matrix4[]}>();
  const remove:T.Mesh[]=[];
  function collect(node:T.Object3D){
    if(node instanceof T.Group&&node.userData.roofDetail){fineRoofs.push(node);return;}
    if(node.userData.moving||node.userData.keepSeparate||node.type==='Reflector'||(node as {isReflector?:boolean}).isReflector)return;
    if(node instanceof T.Mesh&&!Array.isArray(node.material)&&!(node.material instanceof T.ShaderMaterial)){
      const matrix=new T.Matrix4().multiplyMatrices(inv,node.matrixWorld),m=node.material as T.Material;
      if(node instanceof T.InstancedMesh){
        const id=node.geometry.uuid+m.uuid;
        if(!copies.has(id))copies.set(id,{m,g:node.geometry,matrices:[]});
        const arr=copies.get(id)!.matrices;
        for(let i=0;i<node.count;i++){node.getMatrixAt(i,mat);arr.push(mat.clone().premultiply(matrix));}
      }else{
        const g=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();g.applyMatrix4(matrix);
        const id=m.uuid+Object.keys(g.attributes).sort().join('/');
        if(!staticGroups.has(id))staticGroups.set(id,{m,g:[]});staticGroups.get(id)!.g.push(g);
      }
      remove.push(node);
    }
    for(const child of node.children)collect(child);
  }
  collect(root);for(const n of remove)n.removeFromParent();
  for(const {m,g} of staticGroups.values()){
    if(g.length===1){root.add(new T.Mesh(g[0],m));continue;}
    const joined=mergeGeometries(g);if(joined)root.add(new T.Mesh(joined,m));else for(const piece of g)root.add(new T.Mesh(piece,m));
    if(joined)for(const piece of g)piece.dispose();
  }
  for(const {m,g,matrices} of copies.values()){
    const regions=new Map<string,T.Matrix4[]>();
    for(const matrix of matrices){
      const e=matrix.elements,key=matrices.length>=320?Math.floor(e[12]/15)+'/'+Math.floor(e[14]/15):'all';
      const region=regions.get(key);if(region)region.push(matrix);else regions.set(key,[matrix]);
    }
    for(const region of regions.values()){
      const o=new T.InstancedMesh(g,m,region.length);region.forEach((mx,i)=>o.setMatrixAt(i,mx));o.computeBoundingSphere();root.add(o);
      const coarse=region.length>=12?coarseGeometry(g):undefined;
      if(coarse){
        let radius=0;
        for(const mx of region){
          const e=mx.elements;
          const cross=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]));
          radius=Math.max(radius,cross,g instanceof T.SphereGeometry?Math.hypot(e[4],e[5],e[6]):0);
        }
        roundedBatches.push({mesh:o,full:g,coarse,radius});
      }
    }
  }
}
