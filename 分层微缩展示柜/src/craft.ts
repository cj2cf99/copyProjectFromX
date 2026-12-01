import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type V = [number, number, number];
export const tau = Math.PI * 2;
export const Y = new T.Vector3(0, 1, 0);
export const cube = new T.BoxGeometry(1, 1, 1);
export const card = new T.PlaneGeometry(1, 1);
export const orb = new T.SphereGeometry(1, 12, 8);
const cylinders = new Map<string, T.CylinderGeometry>();
const hoops = new Map<string, T.TorusGeometry>();
const obj = new T.Object3D();
const delta = new T.Vector3();
export function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function cylinder(n = 12, top = 1) {
  const key = n + '/' + top;
  if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(top, 1, 1, n));
  return cylinders.get(key)!;
}
export function hoop(radius: number, tube: number, n = 56) {
  const key = [radius, tube, n].join('/');
  if (!hoops.has(key)) hoops.set(key, new T.TorusGeometry(radius, tube, 6, n));
  return hoops.get(key)!;
}

type Copies = Map<T.BufferGeometry, T.Matrix4[]>;
/** 同一构件内的重复零件使用实例，其余按材质合批，活动部件各保留一个局部坐标系。 */
export class Part {
  readonly root = new T.Group();
  private copies = new Map<T.Material, Copies>();
  constructor(parent?: T.Object3D) { parent?.add(this.root); }
  private stamp(g: T.BufferGeometry, m: T.Material) {
    let batch = this.copies.get(m);
    if (!batch) this.copies.set(m, batch = new Map());
    let set = batch.get(g);
    if (!set) batch.set(g, set = []);
    obj.updateMatrix();
    set.push(obj.matrix.clone());
  }
  put(g: T.BufferGeometry, m: T.Material, p: V = [0,0,0], s: V = [1,1,1], r: V = [0,0,0]) {
    obj.position.fromArray(p); obj.scale.fromArray(s); obj.rotation.set(...r);
    this.stamp(g, m);
  }
  box(m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, ry = 0) {
    this.put(cube, m, [x,y,z], [w,h,d], [0,ry,0]);
  }
  cyl(m: T.Material, x: number, y: number, z: number, radius: number, height: number, n = 12, top = 1) {
    this.put(cylinder(n,top), m, [x,y,z], [radius,height,radius]);
  }
  ball(m: T.Material, p: V, s: V) { this.put(orb, m, p, s); }
  rod(m: T.Material, a: V, b: V, radius: number, n = 8, top = 1) {
    delta.set(b[0]-a[0], b[1]-a[1], b[2]-a[2]);
    const len = delta.length();
    if (len < 0.0001) return;
    obj.position.set((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2);
    obj.scale.set(radius, len, radius);
    obj.quaternion.setFromUnitVectors(Y, delta.multiplyScalar(1/len));
    this.stamp(cylinder(n,top), m);
  }
  line(m: T.Material, pts: V[], radius: number, n = 7) {
    for (let i=1;i<pts.length;i++) this.rod(m, pts[i-1], pts[i], radius, n);
  }
  finish() {
    for (const [mat, copies] of this.copies) {
      const pieces: T.BufferGeometry[] = [];
      for (const [geo, matrices] of copies) {
        if (matrices.length >= 16) {
          const mesh = new T.InstancedMesh(geo, mat, matrices.length);
          matrices.forEach((m,i) => mesh.setMatrixAt(i,m));
          mesh.computeBoundingSphere();
          this.root.add(mesh);
        } else {
          for (const matrix of matrices) {
            const item = geo.index ? geo.toNonIndexed() : geo.clone();
            item.applyMatrix4(matrix);
            pieces.push(item);
          }
        }
      }
      if (pieces.length) {
        const merged = mergeGeometries(pieces)!;
        this.root.add(new T.Mesh(merged, mat));
        pieces.forEach(g => g.dispose());
      }
    }
    this.copies.clear();
    return this.root;
  }
}

export function surface(nu: number, nv: number, at: (u: number, v: number)=>V, flip = false) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j=0;j<=nv;j++) for (let i=0;i<=nu;i++) {
    pos.push(...at(i/nu,j/nv));
    uv.push(i/nu,j/nv);
  }
  for (let j=0;j<nv;j++) for(let i=0;i<nu;i++) {
    const a=j*(nu+1)+i, b=a+1, c=a+nu+1, d=c+1;
    if (flip) idx.push(a,c,b,b,c,d); else idx.push(a,b,c,b,d,c);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
export function ringPoints(x: number,z: number,r: number,n: number, angle = Math.PI/8): V[] {
  return Array.from({length:n},(_,i)=>[x+r*Math.cos(angle+i*tau/n),0,z+r*Math.sin(angle+i*tau/n)]);
}
export function lerp(a: number,b: number,t: number) { return a+(b-a)*t; }
export function interp(a: V,b: V,t: number): V { return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]; }
export function chamfer(w: number,d: number,h: number,cut=.28,holes:{x:number,z:number,rx:number,rz:number}[]=[]) {
  const x=w/2,z=d/2;
  const xy=[[-x+cut,-z],[x-cut,-z],[x,-z+cut],[x,z-cut],[x-cut,z],[-x+cut,z],[-x,z-cut],[-x,-z+cut]];
  const shape=new T.Shape(xy.map(([a,b])=>new T.Vector2(a,b)));
  for(const hole of holes){
    const {x:cx,z:cz,rx,rz}=hole,slot=new T.Path();
    slot.moveTo(cx-rx,-cz-rz);slot.lineTo(cx-rx,-cz+rz);slot.lineTo(cx+rx,-cz+rz);slot.lineTo(cx+rx,-cz-rz);slot.closePath();shape.holes.push(slot);
  }
  const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:1});
  return g.rotateX(-Math.PI/2).translate(0,-h/2,0);
}
export function texture(w: number,h: number,paint:(c: CanvasRenderingContext2D)=>void) {
  const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h;
  const c=canvas.getContext('2d')!;
  paint(c);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

