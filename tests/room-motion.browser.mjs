import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='/tmp/room-animation-screens';
await mkdir(out,{recursive:true});
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try{
  for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8765/')).ok)break;}catch{} await new Promise(r=>setTimeout(r,200));}
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const errors=[];
  for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
    const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:'no-preference'});
    page.on('pageerror',e=>errors.push(String(e)));
    await page.goto('http://127.0.0.1:8765/?date=2026-12-04',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='on');
    await page.waitForFunction(()=>[...document.querySelectorAll('.scene img')].filter(i=>i.src).every(i=>i.complete&&i.naturalWidth>0));
    await page.screenshot({path:out+'/'+name+'-idle.png'});
    await page.waitForFunction(()=>document.querySelector('#scene').dataset.residentArt==='ready');
    await page.locator('.roaming-girl').click({position:{x:35,y:45}});
    await page.waitForFunction(()=>document.querySelector('.roaming-girl').dataset.action==='page');
    await page.waitForTimeout(360);await page.screenshot({path:out+'/'+name+'-girl.png'});
    await page.waitForTimeout(1500);
    await page.locator('#resident-bird').click({position:{x:20,y:9}});
    await page.waitForFunction(()=>document.querySelector('#resident-bird').dataset.action==='flutter');
    await page.waitForTimeout(380);assert.equal(await page.locator('.bird-art').evaluate(e=>getComputedStyle(e).visibility),'visible');await page.screenshot({path:out+'/'+name+'-bird.png'});
    const lamp=page.locator('.lamp');const before=await lamp.getAttribute('aria-pressed');
    await lamp.click();assert.notEqual(await lamp.getAttribute('aria-pressed'),before);
    await page.locator('.calendar').click();await page.waitForFunction(()=>document.querySelector('#calendar-dialog').open);
    await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='paused');
    await page.locator('#settings-button').click();await page.locator('#motion').selectOption('off');
    await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='off');
    await page.locator('#settings .close').click();await page.reload({waitUntil:'networkidle'});
    await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='off');
    await page.locator('.calendar').click();await page.locator('#settings-button').click();
    await page.locator('#motion').selectOption('auto');await page.locator('#condition').selectOption('rain');await page.locator('#settings .close').click();
    await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='on'&&document.querySelector('#weather').dataset.weather==='rain');
    await page.screenshot({path:out+'/'+name+'-rain.png'});
    await page.locator('.player').click();await page.waitForFunction(()=>document.querySelector('#music-dialog').open);
    await page.locator('#music-dialog .close').click();
    await page.locator('.journal').click();await page.waitForFunction(()=>document.querySelector('#reader').open,null,{timeout:15000});
    assert.equal(await page.locator('#journal-access').evaluate(e=>e.open),false);
    await page.waitForTimeout(1000);await page.screenshot({path:out+'/'+name+'-journal.png'});
    await page.locator('#reader-back').click();await page.waitForFunction(()=>!document.querySelector('#reader').open);
    await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('#scene').dataset.motion==='off');
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Desktop and mobile: character taps, day/night controls, rain, stored motion setting, reduced motion, calendar/music/journal dialogs verified.');
}finally{await browser?.close();server.kill();}
