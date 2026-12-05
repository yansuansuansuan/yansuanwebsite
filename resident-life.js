import { buildResidentFrames } from './resident-frame-art.js?v=3.9';
// Independently painted transparent poses. Furniture is always a separate, fixed layer.
const GIRL='assets/scene/residents-girl-v3.webp', BIRD='assets/scene/residents-v2.webp';
export const GIRL_CELLS=Object.fromEntries(['read','turn','settle','scratch','yawn','doze','read-blink','turn-blink','settle-blink','scratch-blink','scratch-move','scratch-move-blink','yawn-move','doze-move','stand','stand-blink','stand-move','stand-move-blink','watch','watch-blink','watch-move','watch-move-blink','stretch','stretch-blink','stretch-wide'].map((n,i)=>[n,[i%5,Math.floor(i/5)]]));
export const CELLS={perch:[2,1],'perch-blink':[3,1],preen:[0,2],'preen-blink':[1,2],fly:[2,2],'fly-blink':[3,2],'fly-flex':[0,3],'fly-flex-blink':[1,3],chair:[2,3]};
export const FADE=650;
const ease=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const home=ms=>({state:'home',ms});
const pose=(state,x,y,w,ms)=>({state,x,y,w,ms});
const SEAT={x:30.6,y:87.2,w:20.6};
export const WALK_LANE={x:69,y:89,w:22.6};
const WALK_PERIOD=4800;
const walkPose=ms=>pose('walk',WALK_LANE.x,WALK_LANE.y,WALK_LANE.w,ms);
const walkRest=ms=>pose('walk-rest',WALK_LANE.x,WALK_LANE.y,WALK_LANE.w,ms);
const isLane=p=>p.state==='walk'||p.state==='walk-rest';
const connected=(a,b)=>a&&b&&isLane(a)&&isLane(b)&&a.x===b.x&&a.y===b.y&&a.w===b.w;
export function girlPlan(random=Math.random,night=false){
 const long=night?1.4:1;
 const stand=pose('stand',43,84,24.7,(19000+random()*6000)*long);
 const watch=pose('watch',random()<.5?53:56,74,23.2,(26000+random()*10000)*long);
 const stretch=pose('stretch',46,83,24.8,9200+random()*1800);
 const before=home((47000+random()*16000)*long);
 const standing=random()<.5?[stand,watch,stretch]:[watch,stand,stretch];
 const after=home((51000+random()*19000)*long);
 // One short walk per room visit, with a pause on the same clear floor lane.
 // At night she usually makes only one round instead of two.
 const rounds=night?1:(random()<.65?1:2);
 return [before,...standing,walkRest(1700),walkPose(rounds*WALK_PERIOD),walkRest(2400),after];
}
export function birdPlan(random=Math.random,night=false){
 const x=random()<.5?65:68, long=night?1.45:1;
 const fly=(from,to,ms)=>({state:'fly',x:from.x,y:from.y,w:10.3,toX:to.x,toY:to.y,ms});
 return [home((33000+random()*18000)*long),fly({x:69,y:60},{x:74,y:37},3100),pose('perch',x,55,6.4,18000+random()*10000),pose('preen',x,55,6.4,8500+random()*3000),fly({x:72,y:37},{x:69,y:60},3000),home((41000+random()*18000)*long)];
}
export function createActor(plan){return {plan,index:0,phase:'hold',elapsed:0,age:0,done:false,forceBlink:0,manual:null,manualAge:0};}
export function currentState(a){return a.plan[a.index].state;}
export function stepActor(a,dt){
 let left=Math.max(0,dt);
 if(a.manual){a.manualAge+=left;if(a.manualAge>=a.manual.ms){a.manual=null;a.manualAge=0;}}
 while(left>0&&!a.done){
  const p=a.plan[a.index],limit=a.phase==='hold'?p.ms:FADE,part=Math.min(left,limit-a.elapsed);
  a.elapsed+=part;a.age+=part;left-=part;a.forceBlink=Math.max(0,a.forceBlink-part);
  if(a.elapsed>=limit){a.elapsed=0;
   if(a.phase==='hold'){if(a.index===a.plan.length-1){a.done=true;break;}
    if(connected(p,a.plan[a.index+1])){a.index++;a.age=0;a.phase='hold';}
    else a.phase='out';
   }
   else if(a.phase==='out'){a.index++;a.age=0;a.phase='in';}else a.phase='hold';
  }
 }
 return a;
}
const clips={
 page:{ms:1650,frames:[[0,'read'],[220,'turn'],[850,'settle'],[1250,'read']]},
 scratch:{ms:3100,frames:[[0,'read'],[180,'scratch'],[700,'scratch-stable'],[1220,'scratch'],[1710,'scratch-stable'],[2240,'scratch'],[2580,'read']]},
 yawn:{ms:3200,frames:[[0,'read'],[300,'yawn'],[950,'yawn-stable'],[1950,'yawn'],[2650,'read']]},
 doze:{ms:5500,frames:[[0,'read'],[350,'doze'],[1800,'doze-move'],[3100,'doze'],[4500,'doze-move'],[5100,'read']]}
};
const at=(seq,t)=>{let result=seq[0][1];for(const [s,f] of seq){if(s>t)break;result=f;}return result;};
export function girlFrame(a,blink){
 const state=currentState(a),age=a.age, t=a.phase==='hold'?a.elapsed:age;
 let frame='read',action='reading';
 if(state==='home'){
  const schedule=[[6500,'page'],[18000,'scratch'],[30000,'yawn'],[39500,'page'],[51000,'doze']];
  let clip=null,offset=0;
  if(a.manual&&clips[a.manual.action]){clip=a.manual.action;offset=a.manualAge;}
  else if(a.phase==='hold'){for(const [start,n] of schedule){if(t>=start&&t<start+clips[n].ms){clip=n;offset=t-start;break;}}}
  if(clip){frame=at(clips[clip].frames,offset);action=clip;}
 }else if(state==='stand'||state==='watch'){
  // Separate quiet holds from deliberate gestures. No rapid swapping between near-identical poses.
  const cycle=t%18600,standing=state==='stand';
  frame=standing?'stand':'watch';action=standing?'standing-idle':'window-idle';
  if(a.phase==='hold'){
   if(cycle>=1700&&cycle<4500){frame=standing?'stand-move':'watch-move';action='shift-weight';}
   else if(cycle>=6500&&cycle<9300){frame=standing?'watch':'stand';action='glance';}
   else if(cycle>=12500&&cycle<15000){frame=standing?'stand-move':'watch-move';action='nod';}
  }
 }else if(state==='walk'){
  const local=a.phase==='hold'?a.elapsed:0,q=(local%WALK_PERIOD)/WALK_PERIOD,dir=q<.5?'right':'left';
  action='walk';frame='walk-'+dir+'-'+Math.floor((local%800)/100)+(blink?'-blink':'');
 }else if(state==='walk-rest'){
  action='walk-rest';frame='walk-rest'+(blink?'-blink':'');
 }else{
  action='stretch';frame=at([[0,'stretch'],[1900,'stretch-wide'],[5000,'stretch'],[7600,'stretch-wide']],age);
 }
 const standing=state==='stand'||state==='watch';
 if((standing||frame==='stretch')&&blink&&GIRL_CELLS[frame+'-blink'])frame+='-repaired';
 else if(!standing&&state!=='walk'&&action!=='scratch'&&action!=='yawn'&&blink&&GIRL_CELLS[frame+'-blink'])frame+='-blink';
 return {frame,action,eyeFrame:null};
}
export function viewActor(a,kind='bird'){
 const p=a.plan[a.index];
 const alpha=a.phase==='out'?1-ease(Math.min(1,a.elapsed/FADE)):a.phase==='in'?ease(Math.min(1,a.elapsed/FADE)):1;
 const t=p.state==='fly'?(a.phase==='out'?1:a.phase==='in'?0:ease(Math.min(1,a.elapsed/p.ms))):0;
 const x=p.toX===undefined?p.x:lerp(p.x,p.toX,t),y=p.toY===undefined?p.y:lerp(p.y,p.toY,t)-Math.sin(t*Math.PI)*6;
 const blink=a.forceBlink>0||((a.age+480)%4300>=4020&&(a.age+480)%4300<4230);
 if(kind==='girl'){
  const g=girlFrame(a,blink);
  const q=(a.elapsed%WALK_PERIOD)/WALK_PERIOD,dx=p.state==='walk'&&a.phase==='hold'?8*(1-Math.abs(2*q-1)):0;
  return {...(p.state==='home'?SEAT:{x:x+dx,y,w:p.w}),state:p.state,alpha,phase:a.phase,blink,...g};
 }
 let base=p.state,action=p.state;
 if(base==='fly'&&Math.floor(a.age/185)%2===1)base='fly-flex';
 // At the perch the bird occasionally bends down or raises its head, as well as blinking.
 if(p.state==='perch'&&a.age%9800>7200){base='preen';action='groom';}
 if(p.state==='preen'&&a.age%3200<600){base='perch';action='lift-head';}
 const frame=base==='home'?'home':base+(blink?'-blink':'');
 return {state:p.state,alpha,x,y,w:p.w,frame,blink,phase:a.phase,action};
}
function sprite(scene,cls,interactive=false){
 const el=document.createElement(interactive?'button':'div');if(interactive){el.type='button';el.setAttribute('aria-label',cls.includes('girl')?'和房间里的女孩互动':'逗逗玄凤鹦鹉');}
 else el.setAttribute('aria-hidden','true');
 el.className='pose-actor '+cls;const shadow=document.createElement('span');shadow.className='pose-shadow';shadow.setAttribute('aria-hidden','true');
 const art=document.createElement('span');art.className='pose-art';art.setAttribute('aria-hidden','true');el.append(shadow,art);scene.append(el);return {el,art};
}
function setFrame(art,frame,kind='bird'){
 const cells=kind==='girl'?GIRL_CELLS:CELLS,cell=cells[frame],n=kind==='girl'?4:3;if(!cell||art.dataset.frame===frame)return;
 art.dataset.frame=frame;art.style.setProperty('--cell-x',(cell[0]*100/n)+'%');art.style.setProperty('--cell-y',(cell[1]*100/n)+'%');
}

function paintSprite(sprite,v,kind){
 const {el,art}=sprite,visible=kind==='girl'||v.state!=='home';
 el.dataset.state=v.state;el.dataset.phase=v.phase;el.dataset.visible=String(visible);el.dataset.blink=String(v.blink);el.dataset.action=v.action;
 el.style.opacity=visible?v.alpha:0;el.tabIndex=visible&&v.alpha>.7?0:-1;
 if(visible){
  el.style.setProperty('--x',v.x.toFixed(3)+'%');el.style.setProperty('--y',v.y.toFixed(3)+'%');el.style.setProperty('--w',v.w+'%');if(kind==='girl'&&sprite.frames?.[v.frame]){
   if(art.dataset.frame!==v.frame){
    art.dataset.frame=v.frame;
    const entry=sprite.frames[v.frame];
    if(typeof entry==='string'){
     art.style.backgroundImage='url("'+entry+'")';
     art.style.backgroundSize='100% 100%';art.style.backgroundPosition='center';delete art.dataset.eyeLayers;
    }else{
     // Two genuinely independent runtime layers. The rear texture remains
     // identical between open and closed eyes; the front is transparent ink.
     art.style.backgroundImage='url("'+entry.eyes+'"),url("'+entry.base+'")';
     art.style.backgroundSize='100% 100%,100% 100%';art.style.backgroundPosition='center,center';
     art.dataset.eyeLayers='separate';
    }
   }
  }else{
   const fallback=v.frame.endsWith('-repaired')?v.frame.replace('-repaired',''):v.frame==='scratch-stable'?'scratch':v.frame==='yawn-stable'?'yawn':v.frame.startsWith('walk-')?'stand':v.frame;
   if(art.style.backgroundImage){art.style.removeProperty('background-image');art.style.removeProperty('background-size');art.style.removeProperty('background-position');delete art.dataset.frame;}
   delete art.dataset.eyeLayers;setFrame(art,fallback,kind);
  }
 }
}
function reviewPanel(onGirl,onBird,onAuto,scene,girl){
 if(!new URLSearchParams(location.search).has('resident-review'))return;
 const panel=document.createElement('aside');panel.className='resident-review';panel.setAttribute('aria-label','角色动作预览');
 const row=(label,items,fn)=>{const div=document.createElement('div'),title=document.createElement('b');title.textContent=label;div.append(title);for(const [value,name] of items){const button=document.createElement('button');button.type='button';button.dataset.review=value;button.textContent=name;button.addEventListener('click',()=>fn(value));div.append(button);}panel.append(div);};
 row('小人',[['home','读书'],['page','翻页'],['scratch','挠头'],['yawn','哈欠'],['doze','瞌睡'],['stand','站立'],['watch','看窗'],['stretch','伸懒腰'],['blink','闭眼检查'],['walk','散步'],['walk-rest','散步后休息']],onGirl);
 row('鹦鹉',[['bird-home','休息'],['fly','飞行'],['perch','停栖'],['preen','梳羽']],onBird);
 const auto=document.createElement('button');auto.type='button';auto.dataset.review='auto';auto.textContent='恢复自动活动';auto.addEventListener('click',onAuto);panel.append(auto);
 const zoom=document.createElement('button');zoom.type='button';zoom.textContent='放大全身';zoom.dataset.review='zoom';zoom.setAttribute('aria-pressed','false');
 const stage=document.createElement('aside');stage.className='resident-inspect';stage.hidden=true;
 const caption=document.createElement('span');caption.textContent='全身动作检查 · 无家具遮挡';
 const art=document.createElement('span');art.className='resident-inspect-art';stage.append(caption,art);
 const update=()=>{if(stage.hidden)return;const style=getComputedStyle(girl.art);art.style.backgroundImage=style.backgroundImage;art.style.backgroundSize=style.backgroundSize;art.style.backgroundPosition=style.backgroundPosition;art.dataset.walk=String(isLane({state:girl.el.dataset.state}));art.dataset.paused=String(scene.dataset.motion!=='on');};
 const observer=new MutationObserver(update);observer.observe(girl.art,{attributes:true,attributeFilter:['style','data-frame']});observer.observe(girl.el,{attributes:true,attributeFilter:['data-state']});observer.observe(scene,{attributes:true,attributeFilter:['data-motion']});
 zoom.addEventListener('click',()=>{stage.hidden=!stage.hidden;zoom.textContent=stage.hidden?'放大全身':'关闭放大';zoom.setAttribute('aria-pressed',String(!stage.hidden));update();});
 panel.append(zoom);document.body.append(stage,panel);
}
async function decode(url,w,h){const im=new Image();im.src=url;await im.decode();if(im.naturalWidth!==w||im.naturalHeight!==h)throw Error('invalid atlas');return im;}
export async function mountResidentLife(scene){
 const originalGirl=scene.querySelector('#resident-girl'),originalBird=scene.querySelector('#resident-bird'),status=scene.querySelector('#resident-status');
 let atlas;try{[atlas]=await Promise.all([decode(GIRL,1920,2880),decode(BIRD,1536,2304)]);}catch{scene.dataset.residentArt='fallback';return;}
 const seat=sprite(scene,'pose-chair'),girl=sprite(scene,'roaming-girl',true),bird=sprite(scene,'roaming-bird',true);
 try{girl.frames=buildResidentFrames(atlas,GIRL_CELLS);scene.dataset.frameArt='ready';}catch(e){scene.dataset.frameArt='fallback';console.warn('New character frames unavailable',e);}
 setFrame(seat.art,'chair');seat.el.style.setProperty('--x','30.55%');seat.el.style.setProperty('--y','88.6%');seat.el.style.setProperty('--w','22.8%');
 seat.el.dataset.visible='true';seat.el.style.opacity='1';seat.el.tabIndex=-1;
 const makeGirl=()=>{const p=girlPlan(Math.random,scene.dataset.time==='night');return createActor(girl.frames?p:p.filter(s=>!isLane(s)));},makeBird=()=>createActor(birdPlan(Math.random,scene.dataset.time==='night'));
 let g=makeGirl(),b=makeBird(),last=null,frame=null,overrideG=false,overrideB=false,pendingG=null,pendingB=null;
 function render(){
  const gv=viewActor(g,'girl'),bv=viewActor(b);
  originalGirl.dataset.away='true';originalGirl.tabIndex=-1;originalGirl.style.opacity=0;
  const atHome=bv.state==='home';originalBird.dataset.away=String(!atHome);originalBird.style.opacity=atHome?bv.alpha:0;originalBird.tabIndex=atHome&&bv.alpha>.7?0:-1;
  paintSprite(girl,gv,'girl');paintSprite(bird,bv,'bird');
 }
 function tick(now){
  frame=null;if(scene.dataset.motion!=='on'){last=null;return;}
  const dt=last===null?0:Math.min(100,now-last);last=now;stepActor(g,dt);stepActor(b,dt);
  if(g.done){g=overrideG?createActor(g.plan):makeGirl();if(pendingG){g.manual={action:pendingG,ms:clips[pendingG].ms};pendingG=null;}}
  if(b.done)b=overrideB?createActor(b.plan):makeBird();
  render();frame=requestAnimationFrame(tick);
 }
 function sync(){
  if(scene.dataset.motion==='off'){if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;overrideG=overrideB=false;pendingG=pendingB=null;g=makeGirl();b=makeBird();render();}
  else if(scene.dataset.motion==='on'){if(frame===null)frame=requestAnimationFrame(tick);}
  else{if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;}
 }
 function selectGirl(n){
  if(scene.dataset.motion!=='on')return;
  if(n==='blink'){if(['stand','watch','walk','walk-rest','stretch'].includes(currentState(g))){g.forceBlink=1800;render();}return;}
  const seated=n==='home'||!!clips[n],target=seated?home(900000):n==='stand'?pose('stand',43,84,24.7,900000):n==='watch'?pose('watch',55,74,23.2,900000):n==='walk'?walkPose(900000):n==='walk-rest'?walkRest(900000):pose('stretch',46,83,24.8,900000);
  if(isLane(target)&&!girl.frames)return;
  overrideG=true;pendingG=null;
  if(currentState(g)==='home'&&seated){g=createActor([target]);if(clips[n])g.manual={action:n,ms:clips[n].ms};}
  else{g.plan=[{...g.plan[g.index],ms:0},target];g.index=0;g.phase='out';g.elapsed=0;g.done=false;if(clips[n])g.manual={action:n,ms:clips[n].ms+FADE*2};}
  render();
 }
 function selectBird(n){
  if(scene.dataset.motion!=='on')return;
  const target=n==='bird-home'?home(900000):n==='fly'?{state:'fly',x:69,y:60,w:10.3,toX:74,toY:37,ms:3100}:pose(n,66,55,6.4,900000);
  overrideB=true;b.plan=[{...b.plan[b.index],ms:0},target];b.index=0;b.phase='out';b.elapsed=0;b.done=false;render();
 }
 girl.el.addEventListener('click',()=>{if(scene.dataset.motion!=='on')return;if(currentState(g)==='home'){g.manual={action:'page',ms:clips.page.ms};g.manualAge=0;}else if(['stand','watch','walk','walk-rest'].includes(currentState(g)))g.forceBlink=160;status.textContent=currentState(g)==='home'?'女孩翻了一页书。':'女孩正在房间里休息。';render();});
 bird.el.addEventListener('click',()=>{if(scene.dataset.motion==='on'){b.forceBlink=220;render();}});
 reviewPanel(selectGirl,selectBird,()=>{overrideG=overrideB=false;pendingG=pendingB=null;g=makeGirl();b=makeBird();render();},scene,girl);
 new MutationObserver(sync).observe(scene,{attributes:true,attributeFilter:['data-motion']});
 render();scene.dataset.residentArt='ready';sync();
}
