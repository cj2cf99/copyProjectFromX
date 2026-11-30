import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** 在同一层内合并固定展件。列车、纸人和反射面保留各自的活动坐标。 */
export function batchFixed(root:T.Group){
  root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),mat=new T.Matrix4();
  const staticGroups=new Map<string,{m:T.Material,g:T.BufferGeometry[]}>();
  const copies=new Map<string,{m:T.Material,g:T.BufferGeometry,matrices:T.Matrix4[]}>();
  const remove:T.Mesh[]=[];
  function collect(node:T.Object3D){
    if(node.userData.moving||node.type==='Reflector'||(node as {isReflector?:boolean}).isReflector)return;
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
    const o=new T.InstancedMesh(g,m,matrices.length);matrices.forEach((mx,i)=>o.setMatrixAt(i,mx));o.computeBoundingSphere();root.add(o);
  }
}
