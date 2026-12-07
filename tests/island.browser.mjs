import {chromium} from 'playwright';
import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';
const out='/tmp/island-proof';await mkdir(out,{recursive:true});const server=spawn('python3',['-m','http.server','8768','--bind','127.0.0.1'],{stdio:'ignore'});let browser;
try{for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8768/island/')).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
const page=await browser.newPage({viewport,deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:8768/island/?test=1',{waitUntil:'networkidle'});await page.waitForSelector('#game[data-ready="true"]');await page.waitForTimeout(600);
const game=page.locator('#game');if(await game.getAttribute('data-night')==='true')await page.locator('#light').click();await page.waitForTimeout(250);await page.screenshot({path:out+'/'+name+'-island.png'});
const x=+await game.getAttribute('data-player-x'),z=+await game.getAttribute('data-player-z');await page.keyboard.down('KeyD');await page.waitForTimeout(700);await page.keyboard.up('KeyD');assert(Math.hypot(+await game.getAttribute('data-player-x')-x,+await game.getAttribute('data-player-z')-z)>.2);
const angle=await game.getAttribute('data-angle');await page.locator('#rotate-right').click();await page.waitForTimeout(150);assert.notEqual(await game.getAttribute('data-angle'),angle);
await page.locator('#reset-camera').click();await page.waitForTimeout(250);const zoom=await game.getAttribute('data-zoom');await page.locator('#zoom-out').click();await page.waitForTimeout(250);assert.notEqual(await game.getAttribute('data-zoom'),zoom);
await page.locator('#reset-camera').click();await page.waitForTimeout(250);
const pos=await page.evaluate(()=>window.islandTest.point('house'));await page.mouse.click(pos.x,pos.y);await page.waitForSelector('#game[data-interaction="house"]');await page.locator('#panel-action').click();await page.waitForSelector('#game[data-mode="room"]');await page.waitForTimeout(350);await page.screenshot({path:out+'/'+name+'-room.png'});
const bird=await page.evaluate(()=>window.islandTest.point('bird'));await page.mouse.click(bird.x,bird.y);await page.waitForSelector('#game[data-interaction="bird"]');await page.locator('#panel-action').click();await page.waitForFunction(()=>document.querySelector('#toast').textContent==='啾！');
const book=await page.evaluate(()=>window.islandTest.point('journal'));await page.mouse.click(book.x,book.y);await page.waitForSelector('#game[data-interaction="journal"]');assert.equal(await page.locator('#panel-link').getAttribute('href'),'../');await page.locator('#close-panel').click();
await page.locator('#light').click();await page.waitForTimeout(300);await page.screenshot({path:out+'/'+name+'-room-night.png'});
const exit=await page.evaluate(()=>window.islandTest.point('exit'));await page.mouse.click(exit.x,exit.y);await page.waitForSelector('#game[data-interaction="exit"]');await page.locator('#panel-action').click();await page.waitForSelector('#game[data-mode="island"]');
assert.deepEqual(errors,[]);await page.close();}
console.log('WebGL, movement, rotation, zoom, direct house click, room transition, light controls verified on desktop/mobile');
}finally{await browser?.close();server.kill()}