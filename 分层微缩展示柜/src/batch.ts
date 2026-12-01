import * as T from 'three';
import { indexedPiece,joinPieces,distantShapes } from './craft';

const fineRoofs:T.Group[]=[];
const roofCenter=new T.Vector3();
const fixedCurves:{mesh:T.Mesh,full:T.BufferGeometry,low:T.BufferGeometry,error:number}[]=[];
const lastEye=new T.Vector3(Infinity,Infinity,Infinity),lastLevels:number[]=[];
let lastFocal=-1;
const roundedBatches:{mesh:T.InstancedMesh,full:T.BufferGeometry,medium?:T.BufferGeometry,coarse:T.BufferGeometry,radius:number}[]=[];
const coarseCopies=new Map<T.BufferGeometry,T.BufferGeometry>();
const paintGroups=new Map<string,T.MeshStandardMaterial>();
const vertexPaint=new WeakMap<T.Material,T.MeshStandardMaterial|null>();
const paintMetadata=new Set(['metadata','uuid','name','color','userData']);
function commonPaint(material:T.Material){
  if(vertexPaint.has(material))return vertexPaint.get(material);
  let shared:T.MeshStandardMaterial|null=null;
  if(material instanceof T.MeshStandardMaterial&&material.type==='MeshStandardMaterial'&&!material.transparent&&
    !material.vertexColors&&!material.clippingPlanes&&material.onBeforeCompile===T.Material.prototype.onBeforeCompile&&
    !Object.values(material).some(v=>v?.isTexture)){
    // 只有底色移动到顶点。粗糙度、金属度、发光、剔面和其余着色参数都参与分组。
    const key=JSON.stringify(material.toJSON(),(name,value)=>paintMetadata.has(name)?undefined:value);
    shared=paintGroups.get(key)??null;
    if(!shared){
      shared=material.clone();shared.color.setRGB(1,1,1);shared.vertexColors=true;paintGroups.set(key,shared);
    }
  }
  vertexPaint.set(material,shared);return shared;
}
function coarseGeometry(g:T.BufferGeometry){
  let coarse=coarseCopies.get(g);if(coarse)return coarse;
  if(g instanceof T.SphereGeometry){
    coarse=new T.OctahedronGeometry(g.parameters.radius,0);
  }else if(g instanceof T.CylinderGeometry&&g.parameters.radialSegments>=7){
    const p=g.parameters;coarse=new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,5,p.heightSegments,p.openEnded);
  }
  if(coarse)coarseCopies.set(g,coarse);return coarse;
}
export function updateFineDetails(camera:T.PerspectiveCamera,height:number,levels:number[]){
  const focal=height/(2*Math.tan(T.MathUtils.degToRad(camera.fov*.5)));
  if(camera.position.distanceToSquared(lastEye)<.0004&&Math.abs(lastFocal-focal)<.1&&levels.every((y,i)=>y===lastLevels[i]))return;
  lastEye.copy(camera.position);lastFocal=focal;for(let i=0;i<levels.length;i++)lastLevels[i]=levels[i];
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
    if(pixels<(b.mesh.geometry===b.coarse?2.55:2.05))b.mesh.geometry=b.coarse;
    else if(b.medium&&pixels<(b.mesh.geometry===b.medium?9:7.5))b.mesh.geometry=b.medium;
    else b.mesh.geometry=b.full;
  }
  for(const b of fixedCurves){
    const bounds=b.full.boundingSphere!;
    roofCenter.copy(bounds.center).applyMatrix4(b.mesh.matrixWorld);
    const distance=Math.max(1,camera.position.distanceTo(roofCenter)-bounds.radius);
    const errorPixels=focal*b.error/distance;
    b.mesh.geometry=errorPixels<(b.mesh.geometry===b.low?1.1:.9)?b.low:b.full;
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
        const g=indexedPiece(node.geometry,matrix);
        const paint=!g.hasAttribute('color')&&commonPaint(m);
        if(paint){
          const tint=(m as T.MeshStandardMaterial).color;
          const colorize=(part:T.BufferGeometry)=>{
            const count=part.getAttribute('position').count,colors=new Float32Array(count*3);
            for(let i=0;i<count;i++)tint.toArray(colors,i*3);
            part.setAttribute('color',new T.BufferAttribute(colors,3));
          };
          colorize(g);const distant=distantShapes.get(g);if(distant)colorize(distant.geometry);
        }
        const material=paint||m,id=material.uuid+Object.keys(g.attributes).sort().join('/');
        if(!staticGroups.has(id))staticGroups.set(id,{m:material,g:[]});staticGroups.get(id)!.g.push(g);
      }
      remove.push(node);
    }
    for(const child of node.children)collect(child);
  }
  collect(root);for(const n of remove)n.removeFromParent();
  function trim(group:T.Group){
    for(const node of [...group.children]){
      if(!(node instanceof T.Group)||node.userData.moving||node.userData.keepSeparate||node.userData.roofDetail)continue;
      trim(node);
      if(!node.children.length&&!node.name&&!Object.keys(node.userData).length)node.removeFromParent();
      else{node.updateMatrix();node.matrixAutoUpdate=false;}
    }
  }
  trim(root);
  for(const {m,g} of staticGroups.values()){
    const full=joinPieces(g),mesh=new T.Mesh(full,m),d=distantShapes.get(full);
    mesh.matrixAutoUpdate=false;root.add(mesh);
    if(d){full.computeBoundingSphere();fixedCurves.push({mesh,full,low:d.geometry,error:d.error});}
  }
  for(const {m,g,matrices} of copies.values()){
    const regions=new Map<string,T.Matrix4[]>();
    for(const matrix of matrices){
      const e=matrix.elements,key=matrices.length>=320?Math.floor(e[12]/15)+'/'+Math.floor(e[14]/15):'all';
      const region=regions.get(key);if(region)region.push(matrix);else regions.set(key,[matrix]);
    }
    for(const region of regions.values()){
      const o=new T.InstancedMesh(g,m,region.length);region.forEach((mx,i)=>o.setMatrixAt(i,mx));o.computeBoundingSphere();o.matrixAutoUpdate=false;root.add(o);
      const coarse=region.length>=12?coarseGeometry(g):undefined;
      if(coarse){
        let radius=0;
        for(const mx of region){
          const e=mx.elements;
          const cross=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]));
          radius=Math.max(radius,cross,g instanceof T.SphereGeometry?Math.hypot(e[4],e[5],e[6]):0);
        }
        roundedBatches.push({mesh:o,full:g,medium:distantShapes.get(g)?.geometry,coarse,radius});
      }
    }
  }
}
