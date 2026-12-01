// 展面、墙线和水线共用一套坐标。正 z 朝向展柜前沿。
export const halfW=29.4,halfD=18.9;
export const wallX=17.4,wallZ=-11.65,gateZ=8.55;
export const waterWest=19.95,waterEast=26.35,waterNorth=-16.55,waterSouth=-13.18;
export const galleryShift=6.85;
export const liftX=wallX,liftZ=gateZ-(12.38-9.85);
export const shaftHole={x:liftX,z:liftZ,rx:.70,rz:.83};
export const mountainOffset=-11;

export const bath={x:-9.64,z:4.43+galleryShift,rx:3.08,rz:2.16,floor:.075,water:-.41,bottom:-1.28};

// 汤池靠背顶面和女妃手肘共用这条弧线。
export function backRest(x:number){return {y:-.272+.032*x+.016*x*x,z:-1.18+.54*x*x};}
