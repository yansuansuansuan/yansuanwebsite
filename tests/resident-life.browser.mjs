import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';
const out='/tmp/room-animation-screens';await mkdir(out,{recursive:true});const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8766/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 await Promise.all([['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]].map(async ([name,viewport])=>{
 const page=await browser.newPage({viewport,reducedMotion:'no-preference'}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8766/?date=2026-12-04&resident-review=1',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.querySelector('#scene').dataset.residentArt==='ready');assert.equal(await page.locator('#scene').getAttribute('data-frame-art'),'ready');
 const chair=page.locator('.pose-chair'),girl=page.locator('.roaming-girl'),art=girl.locator('.pose-art'),bird=page.locator('.roaming-bird');
 const fixed=await chair.boundingBox();assert(fixed);
 const checkChair=async()=>{assert.deepEqual(await chair.boundingBox(),fixed);assert.equal(await chair.evaluate(e=>+getComputedStyle(e).opacity),1);assert.equal(await page.locator('#resident-girl').evaluate(e=>getComputedStyle(e).display),'none');};
 await checkChair();await page.screenshot({path:out+'/'+name+'-v3-reading.png'});
 for(const [action,frame] of [['page','turn'],['scratch','scratch'],['yawn','yawn'],['doze','doze-move']]){
  await page.locator('[data-review="'+action+'"]').click();
  await page.waitForFunction(f=>document.querySelector('.roaming-girl .pose-art').dataset.frame===f,frame,{timeout:8000});
  assert.equal(await girl.getAttribute('data-state'),'home');await checkChair();await page.screenshot({path:out+'/'+name+'-v3-'+action+'.png'});
 }
 for(const [action,frame] of [['stand','stand-move'],['watch','watch-move'],['stretch','stretch-wide']]){
  await page.locator('[data-review="'+action+'"]').click();
  await page.waitForFunction(f=>document.querySelector('.roaming-girl .pose-art').dataset.frame===f,frame,{timeout:10000});
  await checkChair();assert(parseFloat(await girl.evaluate(e=>e.style.getPropertyValue('--w')))>23);await page.screenshot({path:out+'/'+name+'-v31-'+action+'.png'});
  if(action!=='stretch'){
   assert.equal(await girl.getAttribute('data-action'),'shift-weight');
   assert.equal(await art.evaluate(e=>getComputedStyle(e).animationName),'standing-shift');
   assert.equal(await girl.locator('.pose-eyelids,.step-leg,.step-torso').count(),0);
   await page.locator('[data-review="blink"]').click();
   await page.waitForFunction(()=>document.querySelector('.roaming-girl .pose-art').dataset.frame.endsWith('-repaired'));
   assert((await art.evaluate(e=>e.style.backgroundImage)).startsWith('url("data:image/png'));
   await page.screenshot({path:out+'/'+name+'-v35-'+action+'-blink.png'});
   const x=await girl.evaluate(e=>e.style.getPropertyValue('--x'));
   await page.waitForFunction(()=>document.querySelector('.roaming-girl').dataset.action==='glance',null,{timeout:10000});
   assert.equal(await girl.evaluate(e=>e.style.getPropertyValue('--x')),x);
   await page.waitForFunction(()=>document.querySelector('.roaming-girl').dataset.action==='nod',null,{timeout:10000});
   assert.equal(await girl.evaluate(e=>e.style.getPropertyValue('--x')),x);
   await page.screenshot({path:out+'/'+name+'-v33-'+action+'.png'});
  }
 }
 await page.locator('[data-review="walk"]').click();await page.waitForFunction(()=>document.querySelector('.roaming-girl').dataset.state==='walk'&&+getComputedStyle(document.querySelector('.roaming-girl')).opacity>.99);
 assert((await art.evaluate(e=>e.style.backgroundImage)).startsWith('url("data:image/png'));
 assert.equal(await art.evaluate(e=>getComputedStyle(e).animationName),'walk-breath');
 assert.equal(await girl.evaluate(e=>getComputedStyle(e).zIndex),'6');
 assert.equal(await girl.evaluate(e=>e.style.getPropertyValue('--y')),'89.000%');
 await page.locator('[data-review="zoom"]').click();
 assert.equal(await page.locator('.resident-inspect').isVisible(),true);
 await page.locator('[data-review="blink"]').click();
 await page.waitForFunction(()=>document.querySelector('.roaming-girl .pose-art').dataset.frame.endsWith('-blink'));
 await page.screenshot({path:out+'/'+name+'-v35-walk-blink.png'});
 await page.waitForFunction(()=>!document.querySelector('.roaming-girl .pose-art').dataset.frame.endsWith('-blink'));
 await page.screenshot({path:out+'/'+name+'-v35-walk.png'});
 await page.locator('[data-review="zoom"]').click();
 await page.locator('[data-review="walk-rest"]').click();
 await page.waitForFunction(()=>document.querySelector('.roaming-girl').dataset.state==='walk-rest'&&+getComputedStyle(document.querySelector('.roaming-girl')).opacity>.99);
 assert((await art.getAttribute('data-frame')).startsWith('walk-rest'));
 assert.equal(await art.evaluate(e=>getComputedStyle(e).animationName),'walk-breath');
 await page.locator('[data-review="blink"]').click();
 await page.waitForFunction(()=>document.querySelector('.roaming-girl .pose-art').dataset.frame==='walk-rest-blink');
 await page.screenshot({path:out+'/'+name+'-v36-walk-rest.png'});
 await page.locator('[data-review="home"]').click();await page.waitForFunction(()=>document.querySelector('.roaming-girl').dataset.state==='home'&&+getComputedStyle(document.querySelector('.roaming-girl')).opacity>.99);
 for(const action of ['perch','preen','fly']){
  await page.locator('[data-review="'+action+'"]').click();await page.waitForFunction(s=>document.querySelector('.roaming-bird').dataset.state===s&&+getComputedStyle(document.querySelector('.roaming-bird')).opacity>.95,action);
  assert.equal(await page.locator('#resident-bird').evaluate(e=>getComputedStyle(e).display),'none');await page.screenshot({path:out+'/'+name+'-v3-bird-'+action+'.png'});
 }
 await page.locator('[data-review="auto"]').click();await page.waitForTimeout(700);await page.locator('.calendar').click();await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='paused');
 const before=await art.getAttribute('data-frame');await page.waitForTimeout(650);assert.equal(await art.getAttribute('data-frame'),before);
 await page.locator('#settings-button').click();await page.locator('#motion').selectOption('off');await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='off');
 assert.equal(await girl.getAttribute('data-visible'),'true');await checkChair();assert.equal(await art.evaluate(e=>getComputedStyle(e).animationName),'none');assert.deepEqual(errors,[]);
 console.log(name+': 4 seated gestures, 3 standing poses, 3 bird poses, fixed chair, no duplicate, pause and reduced motion passed');await page.close();
 }));
 const auto=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'});
 await auto.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(t=>cb(t*10));});
 await auto.goto('http://127.0.0.1:8766/?date=2026-12-04',{waitUntil:'networkidle'});
 await auto.waitForFunction(()=>document.querySelector('#scene').dataset.frameArt==='ready');
 await auto.waitForFunction(()=>document.querySelector('.roaming-girl').dataset.state==='walk'&&+getComputedStyle(document.querySelector('.roaming-girl')).opacity>.99,null,{timeout:65000});
 assert((await auto.locator('.roaming-girl .pose-art').getAttribute('data-frame')).startsWith('walk-'));
 await auto.screenshot({path:out+'/desktop-v36-auto-walk.png'});
 await auto.waitForFunction(()=>document.querySelector('.roaming-girl').dataset.state==='walk-rest'&&+getComputedStyle(document.querySelector('.roaming-girl')).opacity>.99,null,{timeout:12000});
 await auto.screenshot({path:out+'/desktop-v36-auto-rest.png'});await auto.close();
}finally{await browser?.close();server.kill();}
