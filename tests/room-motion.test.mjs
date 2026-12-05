import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {effectiveMotion,readMotionPreference} from '../room-motion.js';
test('motion honors user choice, reduced motion, hidden page and modal dialogs',()=>{
  assert.equal(effectiveMotion('auto',false,false,false),'on');
  assert.equal(effectiveMotion('off',false,false,false),'off');
  assert.equal(effectiveMotion('auto',true,false,false),'off');
  assert.equal(effectiveMotion('auto',false,true,false),'paused');
  assert.equal(effectiveMotion('auto',false,false,true),'paused');
  assert.equal(readMotionPreference({getItem:()=>{throw Error('blocked')}}),'auto');
  assert.equal(readMotionPreference({getItem:()=> 'off'}),'off');
});
test('original character assets remain, settings and existing four room buttons are retained',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  for(const id of ['resident-girl','resident-bird','motion','reader','music-dialog','calendar-dialog'])assert(html.includes('id="'+id+'"'));
  for(const kind of ['lamp','calendar','player','journal'])assert(html.includes('class="object '+kind+'"'));
  assert.equal((html.match(/class="girl" src="assets\/scene\/girl.webp"/g)||[]).length,1);
  assert.equal((html.match(/class="bird" src="assets\/scene\/bird.webp"/g)||[]).length,1);
});