import test from 'node:test';import assert from 'node:assert/strict';import {girlPlan,birdPlan,createActor,stepActor,viewActor,GIRL_CELLS,CELLS,FADE} from '../resident-life.js';
test('slow girl cycle retains seat for 47 seconds, all independent gestures play and all moves fade',()=>{
 const p=girlPlan(()=>.4),a=createActor(p),states=new Set(),frames=new Set(),actions=new Set();let prev=viewActor(a,'girl');
 assert(p[0].ms>=47000);assert(p.filter(x=>x.state==='watch')[0].ms>=26000);
 for(let i=0;i<14000&&!a.done;i++){stepActor(a,20);const v=viewActor(a,'girl');states.add(v.state);frames.add(v.frame);actions.add(v.action);assert(GIRL_CELLS[v.frame]);assert(v.alpha>=0&&v.alpha<=1);assert(v.w>=20&&v.w<=25);if(v.state!==prev.state){assert(v.alpha<.01);assert(prev.alpha<.01);}prev=v;}
 assert(a.done);for(const n of ['home','stand','watch','stretch'])assert(states.has(n));for(const n of ['page','scratch','yawn','doze'])assert(actions.has(n),n);for(const n of ['turn','settle','scratch-move','yawn-move','doze-move','stand-move','watch-move','stretch-wide','read-blink'])assert(frames.has(n),n);
});
test('bird actions use independent poses and flight moves through bounded corridor',()=>{const p=birdPlan(()=>.7),a=createActor(p),frames=new Set(),positions=new Set(),states=new Set();assert(p[0].ms>=33000);for(let i=0;i<12000&&!a.done;i++){stepActor(a,20);const v=viewActor(a);states.add(v.state);frames.add(v.frame);if(v.state!=='home')assert(CELLS[v.frame]);if(v.state==='fly'){assert(v.x>=69&&v.x<=74);positions.add(v.x);}}assert(a.done);assert(positions.size>50);for(const n of ['fly-flex','perch','preen'])assert(frames.has(n));});

test('standing eye blinks preserve the base pose, and both standing modes perform distinct gestures',()=>{
 for(const state of ['stand','watch']){
  const a=createActor([{state,x:43,y:84,w:24.7,ms:22000}]),actions=new Set();
  for(let i=0;i<22000;i+=20){
   stepActor(a,20);a.forceBlink=0;const base=viewActor(a,'girl');a.forceBlink=220;const closed=viewActor(a,'girl');actions.add(base.action);
   assert.equal(closed.frame,base.frame);assert(!closed.frame.endsWith('-blink'));assert.equal(closed.eyeFrame,base.frame+'-blink');assert(GIRL_CELLS[closed.eyeFrame]);
  }
  for(const action of ['shift-weight','glance','nod'])assert(actions.has(action),action);
 }
});

test('standing walk has a bounded out-and-back path, not a stationary sprite',()=>{
 for(const state of ['stand','watch']){
  const a=createActor([{state,x:43,y:84,w:24.7,ms:22000}]),xs=[],faces=new Set();
  for(let i=0;i<22000;i+=20){stepActor(a,20);const v=viewActor(a,'girl');if(v.action==='walk'){xs.push(v.x);faces.add(v.frame);}}
  assert(xs.length>100);assert(Math.max(...xs)-Math.min(...xs)>3.5);assert(faces.has('stand')&&faces.has('watch'));
 }
});
