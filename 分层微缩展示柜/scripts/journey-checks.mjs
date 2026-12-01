import assert from 'node:assert/strict';
import {liftJourney,journeyPeriod,landingFeet,heights,fitting} from '../src/journey.ts';
import {liftX,liftZ} from '../src/plan.ts';

export function checkJourney(){
  let previous, maxStep=0, doorwayCrossings=0, changes=0;
  const position=v=>[v.x,(heights[v.from]+landingFeet[v.from])*(1-v.mix)+(heights[v.to]+landingFeet[v.to])*v.mix,v.z];
  for(let k=0;k<=journeyPeriod*40;k++){
    const v=liftJourney(k/40),p=position(v);
    if(v.mix>0&&v.mix<1){assert.equal(v.open,0);assert.ok(Math.hypot(v.x-liftX,v.z-liftZ)<1e-6);}
    if(previous){
      const [x,y,z]=position(previous);
      maxStep=Math.max(maxStep,Math.hypot(x-p[0],y-p[1],z-p[2]));
      if((v.x-liftX-.70)*(previous.x-liftX-.70)<=0&&Math.abs(v.z-liftZ)<.1){
        assert.equal(v.open,1);doorwayCrossings++;
      }
      if(v.ancient!==previous.ancient){
        assert.deepEqual([v.x,v.z],fitting);assert.equal(v.floor,1);changes++;
      }
    }
    previous=v;
  }
  assert.ok(maxStep<.08);assert.equal(doorwayCrossings,8);assert.equal(changes,2);
  assert.deepEqual(liftJourney(0),liftJourney(journeyPeriod));
  return {periodSeconds:journeyPeriod,samples:journeyPeriod*40+1,doorwayCrossings,costumeChanges:changes,maxStep:+maxStep.toFixed(4)};
}
