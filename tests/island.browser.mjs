import {chromium} from 'playwright';
import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';
const out='/tmp/island-proof';await mkdir(out,{recursive:true});const server=spawn('python3',['-m','http.server','8768','--bind','127.0.0.1'],{stdio:'ignore'});let browser;
try{for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8768/island/')).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
const page=await browser.newPage({viewport,deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:8768/island/?test=1',{waitUntil:'networkidle'});await page.waitForSelector('#game[data-ready="true"]');await page.waitForTimeout(600);
const game=page.locator('#game');if(await game.getAttribute('data-night')==='true')await page.locator('#light').click();await page.waitForTimeout(250);await page.screenshot({path:out+'/'+name+'-island.png'});
const x=+await game.getAttribute('data-player-x'),z=+await game.getAttribute('data-player-z');await page.keyboard.down('KeyD');await page.waitForFunction(([x,z])=>Math.hypot(+document.querySelector('#game').dataset.playerX-x,+document.querySelector('#game').dataset.playerZ-z)>.2,[x,z]);await page.keyboard.up('KeyD');
const angle=await game.getAttribute('data-angle');await page.locator('#rotate-right').click();await page.waitForFunction(a=>document.querySelector('#game').dataset.angle!==a,angle);
await page.locator('#reset-camera').click();await page.waitForFunction(()=>document.querySelector('#game').dataset.angle==='0.720');const zoom=await game.getAttribute('data-zoom');await page.locator('#zoom-out').click();await page.waitForFunction(z=>document.querySelector('#game').dataset.zoom!==z,zoom);
await page.locator('#reset-camera').click();await page.waitForFunction(()=>document.querySelector('#game').dataset.zoom==='1.00');
await page.locator('[data-object="house"]').click();await page.waitForSelector('#game[data-interaction="house"]');await page.locator('#panel-action').click();await page.waitForSelector('#game[data-mode="room"]');await page.waitForFunction(()=>document.querySelector('[data-object="journal"]').style.left!=='');await page.screenshot({path:out+'/'+name+'-room.png'});
await page.locator('[data-object="bird"]').click();await page.waitForSelector('#game[data-interaction="bird"]');await page.locator('#panel-action').click();await page.waitForFunction(()=>document.querySelector('#toast').textContent==='啾！');
await page.locator('[data-object="journal"]').click();await page.waitForSelector('#game[data-interaction="journal"]');assert.equal(await page.locator('#panel-link').getAttribute('href'),'../');await page.locator('#close-panel').click();
await page.locator('#light').click();await page.waitForTimeout(300);await page.screenshot({path:out+'/'+name+'-room-night.png'});
await page.locator('[data-object="exit"]').click();await page.waitForSelector('#game[data-interaction="exit"]');await page.locator('#panel-action').click();await page.waitForSelector('#game[data-mode="island"]');
await page.locator('#build-toggle').click();await page.waitForSelector('#game[data-build="true"]');await page.locator('[data-build-id="house"]').click();await page.locator('#roof-colors button').nth(2).click();await page.locator('#roof-style').click();await page.locator('#build-done').click();
let saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('yansuan-island-v2')));assert.equal(saved.buildings.house.roof,0xb3a0c5);assert.equal(saved.buildings.house.style,1);
await page.locator('#heart-bank').click();await page.locator('#upgrade-island').click();await page.waitForFunction(()=>document.querySelector('#game').dataset.level==='2');await page.locator('#growth-close').click();
await page.reload({waitUntil:'networkidle'});await page.waitForSelector('#game[data-ready="true"]');assert.equal(await game.getAttribute('data-level'),'2');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('yansuan-island-v2')).buildings.house.style),1);
await page.locator('#build-toggle').click();await page.screenshot({path:out+'/'+name+'-builder.png'});await page.locator('#build-done').click();assert.deepEqual(errors,[]);await page.close();}
console.log('WebGL, movement, rotation, zoom, direct house click, room transition, light controls verified on desktop/mobile');
}finally{await browser?.close();server.kill()}