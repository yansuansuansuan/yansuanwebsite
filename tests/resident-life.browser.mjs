import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';
const out='/tmp/room-animation-screens';await mkdir(out,{recursive:true});const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8766/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
 const page=await browser.newPage({viewport,reducedMotion:'no-preference'});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8766/?date=2026-12-04',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='on'&&document.querySelector('.roaming-girl'));
 const girl=page.locator('.roaming-girl'),bird=page.locator('.roaming-bird');
 const seenG=new Set(),seenB=new Set();let lastG,lastB,changeG=false,changeB=false;
 // No character clicks: observe their autonomous behaviour for a full cycle.
 const until=Date.now()+30000;
 while(Date.now()<until){
  const state=await page.evaluate(()=>{const g=document.querySelector('.roaming-girl'),b=document.querySelector('.roaming-bird');return {g:g.dataset.state,b:b.dataset.state,gx:g.style.getPropertyValue('--x'),bx:b.style.getPropertyValue('--x'),ga:getComputedStyle(g.querySelector('.living-leg-left')).animationName,ba:getComputedStyle(b.querySelector('.living-wing-front')).animationName,gd:getComputedStyle(document.querySelector('#resident-girl')).display,bd:getComputedStyle(document.querySelector('#resident-bird')).display,gaAway:document.querySelector('#resident-girl').dataset.away,baAway:document.querySelector('#resident-bird').dataset.away};});
  assert.equal(state.gd==='none',state.gaAway==='true','only one girl may be visible');assert.equal(state.bd==='none',state.baAway==='true','only one bird may be visible');
  if(!seenG.has(state.g)){seenG.add(state.g);if(state.g!=='home'){if(state.g==='stretch')await page.waitForTimeout(1050);else if(state.g==='walk')await page.waitForTimeout(290);await page.screenshot({path:out+'/'+name+'-life-girl-'+state.g+'.png'});}}
  if(!seenB.has(state.b)){seenB.add(state.b);if(state.b!=='home'){if(state.b==='fly')await page.waitForTimeout(420);await page.screenshot({path:out+'/'+name+'-life-bird-'+state.b+'.png'});}}
  if(state.g==='walk'){assert.equal(state.ga,'life-step');if(lastG&&lastG!==state.gx)changeG=true;lastG=state.gx;}
  if(state.b==='fly'){assert.equal(state.ba,'life-flap-front');if(lastB&&lastB!==state.bx)changeB=true;lastB=state.bx;}
  if(seenG.has('sit')&&seenB.has('preen')&&seenB.has('hop'))break;
  await page.waitForTimeout(160);
 }
 for(const s of ['rise','walk','watch','stretch','sit'])assert(seenG.has(s),name+' missing girl '+s);
 for(const s of ['fly','perch','preen','hop'])assert(seenB.has(s),name+' missing bird '+s);
 assert(changeG&&changeB,'position must move without clicks');
 await page.locator('.calendar').click();await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='paused');
 const before=await girl.evaluate(e=>e.style.getPropertyValue('--x'));await page.waitForTimeout(600);assert.equal(await girl.evaluate(e=>e.style.getPropertyValue('--x')),before);
 await page.locator('#settings-button').click();await page.locator('#motion').selectOption('off');
 await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='off');
 assert.equal(await girl.getAttribute('data-visible'),'false');assert.equal(await bird.getAttribute('data-visible'),'false');
 assert.deepEqual(errors,[]);console.log(name+' autonomous girl '+[...seenG]+'; bird '+[...seenB]+'; positions and limbs verified; modal pause and off verified.');
 await page.close();
 }
}finally{await browser?.close();server.kill();}
