import * as T from 'three';
import { Part,cube } from './craft';
import { flagstones,M } from './materials';
import { floorTiles } from './display';
import { halfW,halfD,waterWest,waterEast,waterSouth,waterNorth,shaftHole } from './plan';

const lane=floorTiles('#b4a38b','#a38d78','#827866',5);
const lawn=floorTiles('#647650','#6d8058','#657551',2);
type Patch={left:number,right:number,back:number,front:number,mat:T.Material};
function patch(x:number,z:number,w:number,d:number,mat:T.Material):Patch {
  return {left:x-w/2,right:x+w/2,back:z-d/2,front:z+d/2,mat};
}
const opening=patch(shaftHole.x,shaftHole.z,2*shaftHole.rx,2*shaftHole.rz,M.vault);
const inlay=[opening,
  patch(0,0,10.7,10.2,flagstones),
  patch(.18,8.7,2.83,17.7,lane),patch(-8.85,16.99,36.7,1.67,lane),patch(-.6,-4.20,28.8,1.65,lane),
  patch(-5.8,-9.48,45.45,2.56,lawn),patch(15.51,3.47,2.20,25.50,lawn),
];
export function groundPaving(p:Part){
  // 岸壁只留立面和底面，城砖、街面和草地拼成同一张顶面。
  const sides=cube.clone(),indices=cube.index!;
  sides.setIndex(cube.groups.filter(g=>g.materialIndex!==2&&g.materialIndex!==3).flatMap(g=>Array.from(indices.array.slice(g.start,g.start+g.count))));
  sides.clearGroups();
  const unique=(edges:number[])=>[...new Set(edges)].sort((a,b)=>a-b);
  for(const [left,right,back,front] of [[-halfW,waterWest,waterSouth,halfD],[-halfW,waterEast,-halfD,waterNorth],[waterEast,halfW,-halfD,halfD]]){
    p.put(sides,M.blocks,[(left+right)/2,-.41,(back+front)/2],[right-left,.82,front-back]);
    const base={left,right,back,front,mat:flagstones};
    const inside=inlay.filter(a=>a.right>left&&a.left<right&&a.front>back&&a.back<front);
    const xs=unique([left,right,...inside.flatMap(a=>[Math.max(left,a.left),Math.min(right,a.right)])]);
    const zs=unique([back,front,...inside.flatMap(a=>[Math.max(back,a.back),Math.min(front,a.front)])]);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const x=(xs[i-1]+xs[i])/2,z=(zs[j-1]+zs[j])/2,w=xs[i]-xs[i-1],d=zs[j]-zs[j-1];
      const tile=inside.find(a=>x>a.left&&x<a.right&&z>a.back&&z<a.front)??base;
      if(tile===opening)continue;
      const geometry=new T.PlaneGeometry(w,d),uv=geometry.attributes.uv;
      for(let k=0;k<uv.count;k++)uv.setXY(k,(xs[i-1]-tile.left+uv.getX(k)*w)/4.55,(tile.front-zs[j]+uv.getY(k)*d)/4.55);
      p.put(geometry,tile.mat,[x,0,z],[1,1,1],[-Math.PI/2,0,0]);
      p.put(geometry,M.vault,[x,-.82,z],[1,1,1],[Math.PI/2,0,0]);
    }
  }
}
