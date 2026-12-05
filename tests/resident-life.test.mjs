import test from 'node:test';import assert from 'node:assert/strict';import {girlHome,birdHome,girlPlan,birdPlan,createActor,stepActor,currentState} from '../resident-life.js';
for(const [home,plan,expected] of [[girlHome,girlPlan(()=>.2),['home','rise','walk','watch','stretch','sit']],[birdHome,birdPlan(()=>.8),['home','fly','perch','preen','hop']]]){
 test('autonomous plan traverses all phases, stays on safe route, and returns home: '+expected[1],()=>{
 const a=createActor(home,plan),seen=new Set();let max=0;
 for(let i=0;i<2000&&!a.done;i++){seen.add(currentState(a));stepActor(a,33);assert(a.pos.x>=28&&a.pos.x<=75);assert(a.pos.y>=30&&a.pos.y<=86);max=Math.max(max,Math.abs(a.pos.x-home.x));}
 assert(a.done);assert(max>10);for(const s of expected)assert(seen.has(s),s);
 assert(Math.abs(a.pos.x-home.x)<.001);assert(Math.abs(a.pos.y-home.y)<.001);
 });
}
