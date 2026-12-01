import {gateZ, liftX, liftZ, galleryShift} from './plan.ts';

export const heights=[0,-6.25,-12.40];
export const landingFeet=[.085,.075,.358];
export const journeyPeriod=108;
type Point=[number,number];
const car:Point=[liftX,liftZ], threshold:Point=[liftX+1.20,liftZ];
export const fitting:Point=[8.78,5.24+galleryShift];
const platform:Point[]=[[14.2,9.15],[17.45,8.62],[18.60,7.28],threshold];
const toWardrobe:Point[]=[threshold,[18.62,4.65],[15.55,4.65],[15.15,8.05],
  [14.96,12.7],[12.04,13.38],[9.68,12.95],[9.6,fitting[1]],fitting];
const toMarket:Point[]=[threshold,[19.44,liftZ],[19.44,gateZ],[16.1,gateZ],[14.55,9.15]];
const board:Point[]=[threshold,car], leave:Point[]=[car,threshold];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const ease=(n:number)=>{const u=clamp(n);return u*u*(3-2*u);};
const ramp=(t:number,start:number,end:number)=>ease((t-start)/(end-start));
function walk(points:Point[],fraction:number):Point{
  const lengths=points.slice(1).map(([x,z],i)=>Math.hypot(x-points[i][0],z-points[i][1]));
  let distance=clamp(fraction)*lengths.reduce((a,b)=>a+b,0);
  for(let i=0;i<lengths.length;i++){
    if(distance<=lengths[i]){
      const u=distance/lengths[i],a=points[i],b=points[i+1];
      return [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])];
    }
    distance-=lengths[i];
  }
  return points[points.length-1];
}
export function liftJourney(time:number){
  const phase=((time%journeyPeriod)+journeyPeriod)%journeyPeriod;
  const t=Math.min(phase,journeyPeriod-phase),returning=phase>journeyPeriod/2;
  const from=t<10.7?2:t<44?1:0,to=from===0?0:from-1;
  const mix=from===2?ramp(t,7.4,10.7):from===1?ramp(t,40,44):0;
  const open=(a:number,b:number,c:number,d:number)=>ramp(t,a,b)-ramp(t,c,d);
  const door=open(3.0,3.85,6.15,7.0)+open(10.7,11.55,13.5,14.35)
    +open(35.76,36.65,38.95,39.8)+open(44,44.85,47.0,47.85);
  let at=car,action='乘梯',walking=false;
  function travel(points:Point[],fraction:number,label:string){
    at=walk(points,fraction);walking=fraction>0&&fraction<1;action=label;
  }
  if(t<4)travel(platform,t/4,'站台步行');
  else if(t<5.85)travel(board,ramp(t,4,5.85),'站口进出');
  else if(t>=11.55&&t<13.25)travel(leave,ramp(t,11.55,13.25),'衣局梯厅');
  else if(t>=13.25&&t<24)travel(toWardrobe,(t-13.25)/10.75,'去衣局');
  else if(t>=24&&t<26){at=fitting;action='帘后换装';}
  else if(t>=26&&t<36.75)travel(toWardrobe,1-(t-26)/10.75,'回到梯厅');
  else if(t>=36.75&&t<38.65)travel(board,ramp(t,36.75,38.65),'登城进出');
  else if(t>=44.85&&t<46.65)travel(leave,ramp(t,44.85,46.65),'古廊出口');
  else if(t>=46.65)travel(toMarket,(t-46.65)/6.7,'走入灯市');
  const floor=mix>.5?to:from;
  return {from,to,mix,open:door,ancient:t>=25,floor,x:at[0],z:at[1],walking,
    returning,action:returning&&action==='去衣局'?'回到梯厅':returning&&action==='回到梯厅'?'去衣局':action,
    label:['地面','旅游层','地铁层'][floor]};
}
