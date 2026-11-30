import assert from 'node:assert/strict';
import {arch,boatRoute,boatPeriod,bridgeCeiling,canal,waterLights,waterLightAt} from '../src/canal.ts';
import {halfW,waterWest,waterSouth} from '../src/plan.ts';

export function checkPassage(){
  const left=-halfW-waterWest,right=canal.right,front=canal.front,north=canal.back;
  const edges=[[left,north],[right,north],[right,front],[0,front],[0,waterSouth],[left,waterSouth]];
  function clearance(x,z){
    let d=Infinity;
    for(let i=0;i<edges.length;i++){
      const [a,b]=edges[i],[c,e]=edges[(i+1)%edges.length],dx=c-a,dz=e-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz));
    }
    return x>=left&&x<=right&&z>=north&&z<=front&&(x>=0||z<=waterSouth)?d:-d;
  }
  let bank=Infinity,headroom=Infinity,lampGap=Infinity,hullGap=Infinity;
  const samples=3200,passages=[0,0],range=[[Infinity,-Infinity],[Infinity,-Infinity]];
  // 每条船检查外板、屋檐、脊饰和伸出船舷的桨；凹转角用岸线六段的实际距离。
  for(let step=0;step<samples;step++){
    const t=boatPeriod*step/samples,boats=[boatRoute(0,t),boatRoute(1,t)];
    const [b,c]=boats,axes=[[b.dx,b.dz],[-b.dz,b.dx],[c.dx,c.dz],[-c.dz,c.dx]];
    const projection=(p,x,z)=>1.46*Math.abs(x*p.dx+z*p.dz)+.59*Math.abs(-x*p.dz+z*p.dx);
    const separating=Math.max(...axes.map(([x,z])=>Math.abs(x*(b.x-c.x)+z*(b.z-c.z))-projection(b,x,z)-projection(c,x,z)));
    hullGap=Math.min(hullGap,separating);
    boats.forEach((p,i)=>{
      range[i][0]=Math.min(range[i][0],p.x);range[i][1]=Math.max(range[i][1],p.z);
      const sample=(a,b,y)=>{
        const x=p.x+p.dx*a-p.dz*b,z=p.z+p.dz*a+p.dx*b;
        bank=Math.min(bank,clearance(x,z));
        if(Math.abs(z-arch.z)<=arch.depth/2+.03){headroom=Math.min(headroom,bridgeCeiling(x)-y);passages[i]++;}
      };
      for(let k=0;k<=24;k++){const u=k/12-1,w=.47*(1-Math.abs(u)**2.25)**.64;
        for(const s of [-1,1]){sample(u*1.375,w*s,canal.level+.79);sample(u*1, s*.59,canal.level+1.365);sample(u*.66,s*.08,canal.level+1.47);}}
      sample(1.46,.48,canal.level+.15);
      waterLights.forEach((_,j)=>{
        const v=waterLightAt(j,t),x=v.x-p.x,z=v.z-p.z;
        const along=Math.abs(x*p.dx+z*p.dz),cross=Math.abs(-x*p.dz+z*p.dx);
        const separation=Math.hypot(Math.max(0,along-1.46),Math.max(0,cross-.48))-.265*v.size;
        lampGap=Math.min(lampGap,separation);
      });
    });
  }
  assert.ok(bank>0&&headroom>0&&lampGap>0&&hullGap>0,'画舫余量 '+[bank,headroom,lampGap,hullGap]);
  for(let i=0;i<2;i++){
    assert.ok(range[i][0]<-47&&range[i][1]>17&&passages[i]>0);
    const a=boatRoute(i,0),b=boatRoute(i,boatPeriod);
    for(const key of ['x','z','dx','dz'])assert.ok(Math.abs(a[key]-b[key])<1e-7);
  }
  const round=n=>+n.toFixed(3);
  return{samplesPerBoat:samples,periodSeconds:round(boatPeriod),minBankClearance:round(bank),minArchClearance:round(headroom),minBoatSeparation:round(hullGap),minLampGap:round(lampGap),waterLights:waterLights.length,westWorldX:range.map(v=>round(v[0]+waterWest)),southZ:range.map(v=>round(v[1]))};
}
