import { halfW,halfD } from './plan.ts';

export const routes=[
  {z:11.30,x:1.43,vertical:false,limit:halfW,direction:1,car:2.19,count:3,label:'东行',color:0xd98054},
  {z:-2.84,x:1.43,vertical:false,limit:halfW,direction:-1,car:2.19,count:3,label:'西行',color:0x63baa6},
  {z:0,x:1.43,vertical:true,limit:halfD,direction:1,car:1.63,count:2,label:'纵贯',color:0x7d9ed4},
];
export const period=33;
const duration=28.8,crossingTimes=[4,26,15];
export function trainAt(index:number,time:number){
  const r=routes[index],half=(r.count*r.car+(r.count-1)*.125)*.5+.09;
  const center=r.vertical?(routes[0].z+routes[1].z)/2:r.x;
  // 复位前后，连最后一节车厢也完全处于模型边界之外。
  const distance=r.limit+half+Math.abs(center)+.48;
  const local=((time-crossingTimes[index]+duration*.5)%period+period)%period;
  const along=center+r.direction*(2*Math.min(local,duration)/duration-1)*distance;
  const visible=along+half> -r.limit&&along-half<r.limit;
  const inJunction=r.vertical?along+half>routes[1].z-.67&&along-half<routes[0].z+.67:Math.abs(along-r.x)<half+.67;
  return{along,half,direction:r.direction,inJunction,active:inJunction,moving:local<duration,visible,limit:r.limit};
}
