import test from 'node:test';import assert from 'node:assert/strict';import {girlPlan,birdPlan,createActor,stepActor,viewActor,CELLS,FADE} from '../resident-life.js';
for(const [plan,expected] of [[girlPlan(()=>.2),['stand','watch','stretch']],[birdPlan(()=>.7),['fly','perch','preen']]]){
 test('every pose fades, blinks and has an atlas cell; autonomous cycle returns home',()=>{
  const a=createActor(plan),states=new Set(),blinks=new Set(),phases=new Set(),frames=new Set();let prev=viewActor(a),fadeChanges=0;
  for(let i=0;i<3000&&!a.done;i++){
   stepActor(a,20);const v=viewActor(a);states.add(v.state);phases.add(v.phase);if(v.blink)blinks.add(v.state);frames.add(v.frame);
   assert(v.alpha>=0&&v.alpha<=1);
   if(v.state!=='home'){assert(CELLS[v.frame]);assert(v.x>=30&&v.x<=75);assert(v.y>=30&&v.y<=90);if(v.state==='fly')assert(v.x>=69&&v.x<=74);}
   if(v.state!==prev.state){assert(v.alpha<.04);assert(prev.alpha<.04);fadeChanges++;}
   prev=v;
  }
  assert(a.done);assert.equal(viewActor(a).state,'home');assert(fadeChanges>=4);for(const state of expected){assert(states.has(state),state);assert(blinks.has(state),state+' must blink');}assert(phases.has('out')&&phases.has('in'));
  if(expected.includes('fly'))assert(frames.has('fly-flex')&&frames.has('fly-flex-blink'));
 });
}
