import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';
const out='/tmp/room-animation-screens';await mkdir(out,{recursive:true});const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8766/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 await Promise.all([['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]].map(async ([name,viewport])=>{
 const page=await browser.newPage({viewport,reducedMotion:'no-preference'});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8766/?date=2026-12-04',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.querySelector('#scene').dataset.residentArt==='ready');
 const seenG=new Set(),seenB=new Set(),blinkG=new Set(),blinkB=new Set();let fadeG=false,fadeB=false,wing=false,flyPositions=new Set(),returnedG=false,returnedB=false;
 const until=Date.now()+42000;
 while(Date.now()<until){
  const state=await page.evaluate(()=>{
   function inspect(kind){const e=document.querySelector('.roaming-'+kind),orig=document.querySelector('#resident-'+kind),a=e.querySelector('.pose-art');return {state:e.dataset.state,phase:e.dataset.phase,visible:e.dataset.visible==='true',blink:e.dataset.blink==='true',alpha:+getComputedStyle(e).opacity,original:getComputedStyle(orig).display!=='none',frame:a.dataset.frame,animation:getComputedStyle(a).animationName,x:e.style.getPropertyValue('--x')};}
   return {g:inspect('girl'),b:inspect('bird'),chair:document.querySelector('.pose-chair').dataset.visible,atlas:getComputedStyle(document.querySelector('.pose-art')).backgroundImage};
  });
  for(const [v,seen,blinks,label] of [[state.g,seenG,blinkG,'girl'],[state.b,seenB,blinkB,'bird']]){
    assert.equal(v.visible,!v.original,'one '+label+' only');
    if(v.visible){assert(v.animation!=='none');assert(state.atlas.includes('residents-v2.webp'));if(v.blink&&v.alpha>.8)blinks.add(v.state);}
    if(v.state!=='home'&&v.alpha>.97&&!seen.has(v.state)){seen.add(v.state);await page.screenshot({path:out+'/'+name+'-pose-'+label+'-'+v.state+'.png'});}
  }
  if(state.g.alpha>.1&&state.g.alpha<.9)fadeG=true;
  if(state.b.alpha>.1&&state.b.alpha<.9)fadeB=true;
  if(state.g.state!=='home')assert.equal(state.chair,'true');
  if(state.b.state==='fly'){assert(parseFloat(state.b.x)>=69,'flight must stay in right-hand corridor');flyPositions.add(state.b.x);if(state.b.frame?.includes('flex'))wing=true;}
  if(seenG.size===3&&state.g.state==='home'&&state.g.original)returnedG=true;
  if(seenB.size===3&&state.b.state==='home'&&state.b.original)returnedB=true;
  if(returnedG&&returnedB&&blinkG.size===3&&blinkB.size===3)break;
  await page.waitForTimeout(40);
 }
 for(const s of ['stand','watch','stretch']){assert(seenG.has(s),name+' missing girl '+s);assert(blinkG.has(s),name+' missing blink '+s);}
 for(const s of ['fly','perch','preen']){assert(seenB.has(s),name+' missing bird '+s);assert(blinkB.has(s),name+' missing blink '+s);}
 assert(fadeG&&fadeB&&wing&&flyPositions.size>5&&returnedG&&returnedB);
 await page.locator('.calendar').click();await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='paused');
 const girl=page.locator('.roaming-girl');const before=await girl.getAttribute('data-phase');await page.waitForTimeout(650);assert.equal(await girl.getAttribute('data-phase'),before);
 await page.locator('#settings-button').click();await page.locator('#motion').selectOption('off');
 await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='off'&&document.querySelector('.roaming-girl').dataset.visible==='false');
 assert.equal(await page.locator('.roaming-bird').getAttribute('data-visible'),'false');
 assert.deepEqual(errors,[]);console.log(name+': all six new poses, independent blink frames, fade, moving flight, wing frames, return home, one resident and pause/off passed.');
 await page.close();
 }));
}finally{await browser?.close();server.kill();}
