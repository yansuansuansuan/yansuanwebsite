import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='/tmp/room-animation-screens';await mkdir(out,{recursive:true});
const server=spawn('python3',['-m','http.server','8767','--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8767/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  const page=await browser.newPage({viewport,timezoneId:'Asia/Shanghai',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.clock.setFixedTime(new Date('2026-12-06T12:00:00+08:00'));
  await page.goto('http://127.0.0.1:8767/?date=2026-12-05',{waitUntil:'networkidle'});
  const scene=page.locator('#scene'),lamp=page.locator('.lamp');
  await page.waitForFunction(()=>document.querySelector('#room-date-description').textContent.includes('房间快照'));
  await page.waitForFunction(()=>document.querySelector('#scene').dataset.residentArt==='ready');
  const state=async()=>scene.evaluate(e=>({time:e.dataset.time,lamp:e.dataset.lamp,shade:+getComputedStyle(e.querySelector('.light')).opacity,glow:+getComputedStyle(e.querySelector('.lamp-glow')).opacity}));
  assert.deepEqual(await state(),{time:'day',lamp:'off',shade:0,glow:0});
  assert.equal(await page.locator('#time').inputValue(),'auto');
  await scene.screenshot({path:out+'/lighting-'+name+'-day.png'});
  await lamp.click();await page.waitForFunction(()=>document.querySelector('#scene').dataset.lamp==='on');
  assert.equal((await state()).shade,0);
  await lamp.click();
  await page.clock.setFixedTime(new Date('2026-12-06T21:00:00+08:00'));
  // Opening the existing calendar also refreshes lighting without waiting 30s.
  await page.locator('.calendar').click();await page.locator('#calendar-dialog .close').click();
  await page.waitForFunction(()=>document.querySelector('#scene').dataset.time==='night');
  await page.waitForTimeout(650);
  assert.deepEqual(await state(),{time:'night',lamp:'on',shade:.76,glow:1});
  await scene.screenshot({path:out+'/lighting-'+name+'-night-on.png'});
  await lamp.click();await page.waitForTimeout(650);
  assert.deepEqual(await state(),{time:'night',lamp:'off',shade:.76,glow:0});
  await scene.screenshot({path:out+'/lighting-'+name+'-night-off.png'});
  await page.locator('.calendar').click();await page.locator('#settings-button').click();await page.locator('#time').selectOption('day');await page.locator('#settings .close').click();
  await page.waitForTimeout(650);assert.equal((await state()).time,'day');assert.equal((await state()).shade,0);
  await page.locator('.calendar').click();await page.locator('#settings-button').click();await page.locator('#time').selectOption('auto');await page.locator('#settings .close').click();
  await page.waitForTimeout(650);assert.equal((await state()).time,'night');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Day, night and lamp control verified on desktop and mobile, including historical night snapshots.');
}finally{await browser?.close();server.kill();}
