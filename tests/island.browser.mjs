import {chromium} from 'playwright';
import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';
const out='/tmp/island-proof';await mkdir(out,{recursive:true});const server=spawn('python3',['-m','http.server','8768','--bind','127.0.0.1'],{stdio:'ignore'});let browser;
try{for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8768/island/')).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
const page=await browser.newPage({viewport,deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:8768/island/?test=1',{waitUntil:'networkidle'});await page.waitForSelector('#game[data-ready="true"]');await page.waitForTimeout(600);
const game=page.locator('#game');if(await game.getAttribute('data-night')==='true')await page.locator('#light').click();await page.waitForTimeout(250);await page.screenshot({path:out+'/'+name+'-island.png'});
const x=+await game.getAttribute('data-playerX'),z=+await game.getAttribute('data-playerZ');await page.keyboard.down('KeyD');await page.waitForTimeout(700);await page.keyboard.up('KeyD');assert(Math.hypot(+await game.getAttribute('data-playerX')-x,+await game.getAttribute('data-playerZ')-z)>.2);
const angle=await game.getAttribute('data-angle');await page.locator('#rotate-right').click();await page.waitForTimeout(150);assert.notEqual(await game.getAttribute('data-angle'),angle);
await page.locator('#reset-camera').click();await page.waitForTimeout(250);const zoom=await game.getAttribute('data-zoom');await page.locator('#zoom-out').click();await page.waitForTimeout(250);assert.notEqual(await game.getAttribute('data-zoom'),zoom);
await page.locator('#reset-camera').click();await page.waitForTimeout(250);
const pos=await page.evaluate(()=>window.islandTest.point('house'));await page.mouse.click(pos.x,pos.y);await page.waitForSelector('#game[data-interaction="house"]');await page.locator('#panel-action').click();await page.waitForSelector('#game[data-mode="room"]');await page.waitForTimeout(350);await page.screenshot({path:out+'/'+name+'-room.png'});
await page.locator('#light').click();await page.waitForTimeout(300);await page.screenshot({path:out+'/'+name+'-room-night.png'});
assert.deepEqual(errors,[]);await page.close();}
console.log('WebGL, movement, rotation, zoom, direct house click, room transition, light controls verified on desktop/mobile');
}finally{await browser?.close();server.kill()}