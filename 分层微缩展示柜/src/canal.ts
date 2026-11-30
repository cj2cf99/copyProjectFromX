import { waterWest,waterEast,halfD,waterNorth,waterSouth,gateZ } from './plan.ts';
export const canal={left:0,right:waterEast-waterWest,front:halfD,back:waterNorth,level:.52};
export const arch={x:canal.right/2,z:gateZ,half:4.54,radius:3.31,spring:.51,rise:2.40,depth:2.12};
export function bridgeDeck(u:number){return 1.10+2.31*(1-u*u);}
export function bridgeCeiling(x:number){
  const u=(x-arch.x)/arch.radius;
  return arch.spring+arch.rise*Math.sqrt(Math.max(0,1-u*u));
}
type Pose={x:number,z:number,dx:number,dz:number};
type Leg={length:number,at:(u:number)=>Pose};
const legs:Leg[]=[];
function straight(x:number,z:number,x1:number,z1:number){
  const dx=x1-x,dz=z1-z,length=Math.hypot(dx,dz);
  legs.push({length,at:u=>({x:x+dx*u,z:z+dz*u,dx:dx/length,dz:dz/length})});
}
function arc(x:number,z:number,r:number,a:number,sweep:number){
  legs.push({length:Math.abs(sweep)*r,at:u=>{
    const t=a+u*sweep,c=Math.cos(t),s=Math.sin(t),d=Math.sign(sweep);
    return {x:x+r*c,z:z+r*s,dx:-s*d,dz:c*d};
  }});
}
// 两条航道共用圆心，使直线和弯道在接点的速度与航向连续。
const east=arch.x,back=(waterNorth+waterSouth)/2,lane=.70,turn=4.3;
const front=halfD-2.1,west=-46.68,cx=east-turn,cz=back+turn;
straight(east-lane,front,east-lane,cz);
arc(cx,cz,turn-lane,0,-Math.PI/2);
straight(cx,back+lane,west,back+lane);
arc(west,back,lane,Math.PI/2,Math.PI);
straight(west,back-lane,cx,back-lane);
arc(cx,cz,turn+lane,-Math.PI/2,Math.PI/2);
straight(east+lane,cz,east+lane,front);
arc(east,front,lane,0,Math.PI);
const length=legs.reduce((n,l)=>n+l.length,0),speed=1.23;
export const boatPeriod=length/speed;
export function boatRoute(i:number,time:number):Pose{
  let d=((time*speed+length*(i*.5+.023))%length+length)%length;
  for(const leg of legs){if(d<=leg.length)return leg.at(d/leg.length);d-=leg.length;}
  return legs[0].at(0);
}


export const waterLights=[
  ...[-9.60,-7.21,-4.82,-2.43,-.04,2.35,4.74,6.45,10.67,13.06,15.45].flatMap((z,i)=>[
    {x:.63,z,back:false},{x:5.78,z:z+.31*Math.cos(i),back:false}]),
  ...Array.from({length:20},(_,i)=>({x:-4.10-i*2.03,z:waterNorth+(i%2?.21:3.16),back:true})),
];
export function waterLightAt(i:number,t:number){
  const a=i*2.399,p=waterLights[i];
  return {x:p.x+(p.back?.14:.039)*Math.sin(t*.36+a),z:p.z+(p.back?.021:.15)*Math.cos(t*.30+a),size:(p.back?.77:1)*(.93+.17*(i%3))};
}

