// The independent full-pose paintings use a single compressed transparent atlas.
// Coordinates are percentages of the room. No seated image is used as a walking rig.
const ATLAS='assets/scene/residents-v2.webp';
export const CELLS={stand:[0,0],'stand-blink':[1,0],watch:[2,0],'watch-blink':[3,0],stretch:[0,1],'stretch-blink':[1,1],perch:[2,1],'perch-blink':[3,1],preen:[0,2],'preen-blink':[1,2],fly:[2,2],'fly-blink':[3,2],'fly-flex':[0,3],'fly-flex-blink':[1,3],chair:[2,3]};
export const FADE=480;
const ease=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const pose=(state,x,y,w,ms)=>({state,x,y,w,ms});
const home=(ms)=>({state:'home',ms});
export function girlPlan(random=Math.random,night=false){
 const stretch=pose('stretch',48,77,18.2,3900+random()*900);
 const watch=pose('watch',random()<.5?57:53,68,17.4,5200+random()*1700);
 const stand=pose('stand',39,83,18.7,3600+random()*1000);
 const order=random()<.5?[stand,watch,stretch]:[stretch,watch,stand];
 return [home(night?8500:5600),...order,home(6500+random()*2500)];
}
export function birdPlan(random=Math.random,night=false){
 const x=random()<.5?66:68;
 const perch=pose('perch',x,55,6.4,4800+random()*1200);
 const preen=pose('preen',x,55,6.4,3600+random()*1000);
 const fly= (from,to,ms)=>({state:'fly',x:from.x,y:from.y,w:10.3,toX:to.x,toY:to.y,ms});
 return [home(night?8100:4900),fly({x:69,y:60},{x:74,y:37},3000),perch,preen,fly({x:72,y:37},{x:69,y:60},2900),home(6000+random()*2200)];
}
export function createActor(plan){return {plan,index:0,phase:'hold',elapsed:0,age:0,done:false,blink:0,forceBlink:0};}
export function currentState(a){return a.plan[a.index].state;}
export function stepActor(a,dt){
 let left=Math.max(0,dt);
 while(left>0&&!a.done){
  const p=a.plan[a.index],limit=a.phase==='hold'?p.ms:FADE,part=Math.min(left,limit-a.elapsed);
  a.elapsed+=part;a.age+=part;left-=part;
  a.forceBlink=Math.max(0,a.forceBlink-part);
  if(a.elapsed>=limit){
   a.elapsed=0;
   if(a.phase==='hold'){
    if(a.index===a.plan.length-1){a.done=true;break;}
    a.phase='out';
   }else if(a.phase==='out'){a.index++;a.age=0;a.phase='in';}
   else a.phase='hold';
  }
 }
 return a;
}
export function viewActor(a){
 const p=a.plan[a.index];
 const alpha=a.phase==='out'?1-ease(Math.min(1,a.elapsed/FADE)):a.phase==='in'?ease(Math.min(1,a.elapsed/FADE)):1;
 const t=p.state==='fly'?(a.phase==='out'?1:a.phase==='in'?0:ease(Math.min(1,a.elapsed/p.ms))):0;
 const x=p.toX===undefined?p.x:lerp(p.x,p.toX,t);
 const y=p.toY===undefined?p.y:lerp(p.y,p.toY,t)-Math.sin(t*Math.PI)*6;
 // Each pose has a real alternate eyelid image, not a transparent eyelid drawn over an iris.
 const blink=a.forceBlink>0||((a.age+430)%2850>=2610 && (a.age+430)%2850<2800);
 const flex=p.state==='fly'&&Math.floor(a.age/185)%2===1;
 const frame=p.state==='home'?'home':p.state+(flex?'-flex':'')+(blink?'-blink':'');
 return {state:p.state,alpha,x,y,w:p.w,frame,blink,phase:a.phase};
}
function sprite(scene,cls,interactive=false){
 const el=document.createElement(interactive?'button':'div');
 if(interactive){el.type='button';el.setAttribute('aria-label',cls.includes('girl')?'和房间里的女孩互动':'逗逗玄凤鹦鹉');}
 else el.setAttribute('aria-hidden','true');
 el.className='pose-actor '+cls;
 const shadow=document.createElement('span');shadow.className='pose-shadow';shadow.setAttribute('aria-hidden','true');
 const art=document.createElement('span');art.className='pose-art';art.setAttribute('aria-hidden','true');
 el.append(shadow,art);scene.append(el);return {el,art};
}
function setFrame(el,frame){
 const cell=CELLS[frame];if(!cell||el.dataset.frame===frame)return;
 el.dataset.frame=frame;el.style.setProperty('--cell-x',(cell[0]*100/3)+'%');el.style.setProperty('--cell-y',(cell[1]*100/3)+'%');
}
function paintSprite(sprite,v){
 const {el,art}=sprite,away=v.state!=='home';
 if(el.dataset.state!==v.state)el.dataset.state=v.state;
 el.dataset.phase=v.phase;el.dataset.visible=String(away);el.dataset.blink=String(v.blink);
 el.style.opacity=away?v.alpha:0;el.tabIndex=away&&v.alpha>.7?0:-1;
 if(away){
  el.style.setProperty('--x',v.x.toFixed(3)+'%');el.style.setProperty('--y',v.y.toFixed(3)+'%');el.style.setProperty('--w',v.w+'%');
  setFrame(art,v.frame);
 }
}
export async function mountResidentLife(scene){
 const originalGirl=scene.querySelector('#resident-girl'),originalBird=scene.querySelector('#resident-bird');
 // Do not hide original residents until all new transparent art has decoded.
 const image=new Image();image.src=ATLAS;
 try{await image.decode();if(image.naturalWidth!==1536||image.naturalHeight!==2304)throw Error('invalid atlas');}
 catch{scene.dataset.residentArt='fallback';return;}
 scene.dataset.residentArt='ready';
 const seat=sprite(scene,'pose-chair'),girl=sprite(scene,'roaming-girl',true),bird=sprite(scene,'roaming-bird',true);
 setFrame(seat.art,'chair');seat.el.style.setProperty('--x','30.55%');seat.el.style.setProperty('--y','88.6%');seat.el.style.setProperty('--w','22.8%');
 const makeGirl=()=>createActor(girlPlan(Math.random,scene.dataset.time==='night'));
 const makeBird=()=>createActor(birdPlan(Math.random,scene.dataset.time==='night'));
 let g=makeGirl(),b=makeBird(),last=null,frame=null;
 function paintOriginal(original,v){
  const home=v.state==='home';original.dataset.away=String(!home);
  original.style.opacity=home?v.alpha:0;
  original.tabIndex=home&&v.alpha>.7?0:-1;
 }
 function render(){
  const gv=viewActor(g),bv=viewActor(b);
  paintOriginal(originalGirl,gv);paintOriginal(originalBird,bv);
  paintSprite(girl,gv);paintSprite(bird,bv);
  const seatAlpha=gv.state==='home'?1-gv.alpha:1;
  seat.el.style.opacity=seatAlpha;seat.el.dataset.visible=String(seatAlpha>.001);
 }
 function tick(now){
  frame=null;
  if(scene.dataset.motion!=='on'){last=null;return;}
  const dt=last===null?0:Math.min(100,now-last);last=now;
  stepActor(g,dt);stepActor(b,dt);
  if(g.done)g=makeGirl();if(b.done)b=makeBird();
  render();frame=requestAnimationFrame(tick);
 }
 function sync(){
  if(scene.dataset.motion==='off'){
   if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;
   g=makeGirl();b=makeBird();render();
  }else if(scene.dataset.motion==='on'){if(frame===null)frame=requestAnimationFrame(tick);}
  else {if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;}
 }
 girl.el.addEventListener('click',()=>{if(scene.dataset.motion==='on'){g.forceBlink=220;render();}});
 bird.el.addEventListener('click',()=>{if(scene.dataset.motion==='on'){b.forceBlink=220;render();}});
 new MutationObserver(sync).observe(scene,{attributes:true,attributeFilter:['data-motion']});
 render();sync();
}
