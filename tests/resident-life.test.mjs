import test from 'node:test';import assert from 'node:assert/strict';import {girlPlan,birdPlan,createActor,stepActor,viewActor,GIRL_CELLS,CELLS,FADE} from '../resident-life.js';
test('slow girl cycle retains seat for 47 seconds, all independent gestures play and all moves fade',()=>{
 const p=girlPlan(()=>.4),a=createActor(p),states=new Set(),frames=new Set(),actions=new Set();let prev=viewActor(a,'girl');
 assert(p[0].ms>=47000);assert(p.filter(x=>x.state==='watch')[0].ms>=26000);
 for(let i=0;i<14000&&!a.done;i++){stepActor(a,20);const v=viewActor(a,'girl');states.add(v.state);frames.add(v.frame);actions.add(v.action);assert(GIRL_CELLS[v.frame]||v.frame.endsWith('-repaired')||v.frame.endsWith('-stable')||v.frame.startsWith('walk-'));assert(v.alpha>=0&&v.alpha<=1);assert(v.w>=20&&v.w<=25);if(v.state!==prev.state){if([v.state,prev.state].every(s=>s==='walk'||s==='walk-rest')){assert.equal(v.alpha,1);assert.equal(prev.alpha,1);assert(Math.abs(v.x-prev.x)<.1);assert.equal(v.y,prev.y);}else{assert(v.alpha<.01);assert(prev.alpha<.01);}}prev=v;}
 assert(a.done);for(const n of ['home','stand','watch','stretch','walk','walk-rest'])assert(states.has(n));for(const n of ['page','scratch','yawn','doze'])assert(actions.has(n),n);for(const n of ['turn','settle','scratch','yawn','doze-move','stand-move','watch-move','stretch-wide','read-blink'])assert(frames.has(n),n);
});
test('bird actions use independent poses and flight moves through bounded corridor',()=>{const p=birdPlan(()=>.7),a=createActor(p),frames=new Set(),positions=new Set(),states=new Set();assert(p[0].ms>=33000);for(let i=0;i<12000&&!a.done;i++){stepActor(a,20);const v=viewActor(a);states.add(v.state);frames.add(v.frame);if(v.state!=='home')assert(CELLS[v.frame]);if(v.state==='fly'){assert(v.x>=69&&v.x<=74);positions.add(v.x);}}assert(a.done);assert(positions.size>50);for(const n of ['fly-flex','perch','preen'])assert(frames.has(n));});

test('standing gestures keep intact full-frame blinks and never slide',()=>{
 for(const state of ['stand','watch']){
  const a=createActor([{state,x:43,y:84,w:24.7,ms:40000}]),actions=new Set();
  for(let i=0;i<40000;i+=20){
   stepActor(a,20);a.forceBlink=0;const base=viewActor(a,'girl');a.forceBlink=220;const closed=viewActor(a,'girl');actions.add(base.action);
   assert.equal(base.x,43);assert.equal(base.y,84);assert.equal(closed.frame.replace('-repaired',''),base.frame.replace('-repaired',''));assert(closed.frame.endsWith('-repaired'));assert.equal(closed.eyeFrame,null);assert.notEqual(base.action,'walk');
  }
  for(const action of ['shift-weight','glance','nod'])assert(actions.has(action),action);
 }
});
test('scratch and yawn use stable face alternates, without blink switching',()=>{
 for(const [action,ms] of [['scratch',3100],['yawn',3200]]){
  const a=createActor([{state:'home',ms:10000}]);a.manual={action,ms};const frames=new Set();
  for(let i=0;i<ms-20;i+=20){stepActor(a,20);a.forceBlink=220;frames.add(viewActor(a,'girl').frame);}
  assert.deepEqual([...frames].sort(),[action,action+'-stable','read'].sort());
 }
});

test('walk study has eight independent frames in each direction and a bounded path',()=>{const a=createActor([{state:'walk',x:43,y:84,w:24.7,ms:4800}]),frames=new Set(),xs=[];for(let i=0;i<4800;i+=20){stepActor(a,20);const v=viewActor(a,'girl');frames.add(v.frame.replace(/-blink$/,''));xs.push(v.x);}assert.equal(frames.size,16);assert(Math.max(...xs)<=51);assert(Math.max(...xs)>50);});

test('walking keeps blinking without changing stride frame',()=>{for(const t of [250,2650]){const a=createActor([{state:'walk',x:69,y:89,w:22.6,ms:10000}]);stepActor(a,t);const open=viewActor(a,'girl');a.forceBlink=220;const closed=viewActor(a,'girl');assert.equal(closed.frame,open.frame+'-blink');assert.equal(open.x,closed.x);assert.equal(closed.y,89);}});

test('daily stroll has two uninterrupted rest boundaries, a safe clear lane and a short night cycle',()=>{
 for(const night of [false,true])for(const seed of [.1,.4,.9]){
  const p=girlPlan(()=>seed,night),i=p.findIndex(s=>s.state==='walk');
  assert(i>0);assert.equal(p[i-1].state,'walk-rest');assert.equal(p[i+1].state,'walk-rest');
  assert.equal(p[i].ms,night||seed<.65?4800:9600);
  const a=createActor(p.slice(i-1,i+2));let last=viewActor(a,'girl'),transitions=0,walkTicks=0;
  while(!a.done){stepActor(a,20);const v=viewActor(a,'girl');
   assert(v.x>=69&&v.x<=77);assert.equal(v.y,89);assert.equal(v.alpha,1);
   if(v.state==='walk')walkTicks++;
   if(v.state!==last.state){transitions++;assert(Math.abs(v.x-last.x)<.1);}
   last=v;
  }
  assert.equal(transitions,2);assert(walkTicks>200);
 }
});
