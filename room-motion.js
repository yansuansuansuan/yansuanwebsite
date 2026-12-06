// Optional room-only motion. No journal, music or calendar data is modified.
const KEY='journal-room-motion-v1';
// Lighting follows the viewer's clock, not a saved journal date.
export function resolveRoomLighting(hour,time='auto',lamp='auto'){
 const period=time==='day'||time==='night'?time:hour>=6&&hour<19?'day':'night';
 return {time:period,lamp:lamp==='on'||lamp==='off'?lamp:period==='night'?'on':'off'};
}
export function readMotionPreference(storage) {
  try { return storage.getItem(KEY)==='off'?'off':'auto'; } catch { return 'auto'; }
}
export function effectiveMotion(preference,reduced,hidden,dialog) {
  return preference==='off'||reduced?'off':hidden||dialog?'paused':'on';
}
export function mountRoomMotion(scene) {
  const preference=document.querySelector('#motion');
  const status=document.querySelector('#resident-status');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let saved='auto';
  try { saved=readMotionPreference(localStorage); } catch {}
  preference.value=saved;
  const residents=[
    {el:document.querySelector('#resident-girl'),idle:['blink','blink','read'],active:'read',reply:'女孩翻了一页书。',min:6500,max:12500},
    {el:document.querySelector('#resident-bird'),idle:['peek','peek','flutter'],active:'flutter',reply:'玄凤歪头，轻轻扑翅。',min:6800,max:13500}
  ];
  const duration={blink:360,read:1750,peek:1760,flutter:1760};
  function cancel(r){
    clearTimeout(r.next);clearTimeout(r.end);delete r.el.dataset.action;delete r.el.dataset.interactive;
  }
  function schedule(r){
    clearTimeout(r.next);
    if(scene.dataset.motion!=='on')return;
    const delay=r.min+Math.random()*(r.max-r.min)*(scene.dataset.time==='night'?1.4:1);
    r.next=setTimeout(()=>act(r,r.idle[Math.floor(Math.random()*r.idle.length)],false),delay);
  }
  function act(r,action,interactive){
    if(scene.dataset.motion!=='on')return;
    if(r.el.dataset.away==='true'){schedule(r);return;}
    cancel(r);
    // Restart CSS animation on repeated taps without replacing original artwork.
    void r.el.offsetWidth;
    r.el.dataset.action=action;
    if(interactive){r.el.dataset.interactive='true';status.textContent=r.reply;}
    r.end=setTimeout(()=>{delete r.el.dataset.action;delete r.el.dataset.interactive;schedule(r);},duration[action]);
  }
  function refresh(){
    const mode=effectiveMotion(saved,reduced.matches,document.hidden,Boolean(document.querySelector('dialog[open]')));
    if(scene.dataset.motion===mode)return;
    scene.dataset.motion=mode;
    residents.forEach(r=>{cancel(r);if(mode==='on')schedule(r);});
  }
  const dust=scene.querySelector('.sun-dust');
  for(let i=0;i<9;i++){
    const mote=document.createElement('i');
    for(const [key,value] of Object.entries({x:(24+i*7.9)+'%',y:(18+(i*13%44))+'%',size:(1.3+i%3*.65)+'px',duration:(8+i%4)+'s',delay:(-i*1.8)+'s'}))mote.style.setProperty('--'+key,value);
    dust.append(mote);
  }
  residents.forEach(r=>r.el.addEventListener('click',()=>{
    if(scene.dataset.motion==='on')act(r,r.active,true);
    else status.textContent='房间动效已关闭，可在窗景设置中开启。';
  }));
  preference.addEventListener('change',()=>{
    saved=preference.value==='off'?'off':'auto';
    try{localStorage.setItem(KEY,saved);}catch{}
    refresh();
  });
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  const observer=new MutationObserver(refresh);
  document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  refresh();
}
