import {chairArt,girlArt,birdArt} from './resident-art.js?v=1.2';
// Foot coordinates use the room's 16:9 logical canvas. Routes stay between the
// chair and the window ledge; existing foreground buttons keep their own layers.
export const girlHome={x:31,y:87.5,w:19.4};
export const birdHome={x:47.5,y:68,w:9.2};
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const move=(state,ms,to,face,arc=0)=>({state,ms,to,face,arc});
const hold=(state,ms,face)=>({state,ms,face});
export function girlPlan(random=Math.random,night=false){
 const target=random()<.5?{x:49,y:68,w:16.6}:{x:55,y:66,w:16.2};
 return [hold('home',night?6200:3600),hold('rise',750,1),move('walk',2100,{x:37,y:78,w:18},1),move('walk',2900,target,1),hold('watch',4200+random()*1700,1),hold('stretch',2800,1),hold('watch',2200,-1),move('walk',2900,{x:37,y:78,w:18},-1),move('walk',2100,girlHome,-1),hold('sit',750,1),hold('home',8500)];
}
export function birdPlan(random=Math.random,night=false){
 const ledge=random()<.5?{x:62,y:49.5,w:8.4}:{x:66,y:49.5,w:8.2};
 const hop={x:ledge.x-3.4,y:49.5,w:ledge.w};
 return [hold('home',night?5000:2300),move('fly',2100,ledge,-1,13),hold('perch',3100,-1),hold('preen',2800,-1),move('hop',1560,hop,1),hold('perch',2100,1),move('fly',2350,birdHome,1,9),hold('home',7500)];
}
export function createActor(home,plan){return {home,plan,index:0,elapsed:0,pos:{...home},from:{...home},facing:1,done:false};}
export function stepActor(actor,dt){
 let remaining=Math.max(0,dt);
 while(remaining>0&&!actor.done){
  const phase=actor.plan[actor.index],part=Math.min(remaining,phase.ms-actor.elapsed);
  actor.elapsed+=part;remaining-=part;
  if(phase.face)actor.facing=phase.face;
  if(phase.to){
   const raw=Math.min(1,actor.elapsed/phase.ms),t=phase.state==='walk'?raw:smooth(raw);
   actor.pos={x:lerp(actor.from.x,phase.to.x,t),y:lerp(actor.from.y,phase.to.y,t)-(phase.arc||0)*Math.sin(raw*Math.PI),w:lerp(actor.from.w,phase.to.w,t)};
  }
  if(actor.elapsed>=phase.ms){
   actor.from={...actor.pos};actor.index++;actor.elapsed=0;
   if(actor.index>=actor.plan.length){actor.done=true;actor.index=actor.plan.length-1;break;}
  }
 }
 return actor;
}
export function currentState(a){return a.plan[a.index].state;}
function addArt(scene,cls,art,shadow=true){
 const el=document.createElement('div');el.className=cls;el.setAttribute('aria-hidden','true');
 el.innerHTML=(shadow?'<span class="roaming-shadow"></span>':'')+art;
 scene.append(el);return el;
}
export function mountResidentLife(scene){
 const seat=addArt(scene,'resident-seat',chairArt,false);
 const girl=addArt(scene,'roaming-resident roaming-girl',girlArt);
 const bird=addArt(scene,'roaming-resident roaming-bird',birdArt);
 const originalGirl=scene.querySelector('#resident-girl'),originalBird=scene.querySelector('#resident-bird');
 const makeGirl=()=>createActor(girlHome,girlPlan(Math.random,scene.dataset.time==='night'));
 const makeBird=()=>createActor(birdHome,birdPlan(Math.random,scene.dataset.time==='night'));
 let g=makeGirl(),b=makeBird(),last=null,frame=null;
 function paint(actor,element,original){
  const state=currentState(actor),away=state!=='home';
  if(element.dataset.state!==state)element.dataset.state=state;
  element.dataset.visible=String(away);
  original.dataset.away=String(away);
  element.style.setProperty('--x',actor.pos.x.toFixed(3)+'%');
  element.style.setProperty('--y',actor.pos.y.toFixed(3)+'%');
  element.style.setProperty('--w',actor.pos.w.toFixed(3)+'%');
  element.style.setProperty('--facing',actor.facing);
  return away;
 }
 function render(){seat.dataset.visible=String(paint(g,girl,originalGirl));paint(b,bird,originalBird);}
 function tick(now){
  frame=null;
  if(scene.dataset.motion!=='on'){last=null;return;}
  const dt=last===null?0:Math.min(now-last,100);last=now;
  stepActor(g,dt);stepActor(b,dt);
  if(g.done)g=makeGirl();if(b.done)b=makeBird();
  render();frame=requestAnimationFrame(tick);
 }
 function sync(){
  if(scene.dataset.motion==='off'){
   if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;
   g=makeGirl();b=makeBird();render();
  }else if(scene.dataset.motion==='on'){
   if(frame===null)frame=requestAnimationFrame(tick);
  }else{
   if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;
  }
 }
 new MutationObserver(sync).observe(scene,{attributes:true,attributeFilter:['data-motion']});
 render();sync();
}
