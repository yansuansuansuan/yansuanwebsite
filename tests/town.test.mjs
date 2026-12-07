import assert from 'node:assert/strict';
import { mkdtemp,mkdir,readFile,writeFile,rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { initializeKey,unlockKey } from '../journal/vault-crypto.js';
import { unpackRecord } from '../town/crypto.js';
import { validateRecord,validateIndex } from '../town/schema.js';
import { publishTown } from '../scripts/town.mjs';
const temp=await mkdtemp(join(tmpdir(),'town-proof-')),root=join(temp,'site'),source=join(temp,'outside.json');
try{
 const key=await initializeKey('synthetic-test-only-strong-passphrase');
 await mkdir(join(root,'journal-data/vault'),{recursive:true});await mkdir(join(root,'town-data'),{recursive:true});
 await writeFile(join(root,'journal-data/vault/key.json'),JSON.stringify(key));await writeFile(join(root,'town-data/index.json'),JSON.stringify({version:1,entries:{}}));
 const record={version:1,id:'test-example',date:'2026-01-01',category:'learning',title:'SYNTHETIC_ONLY',body:'fictional test fixture',source:'user-note',status:'confirmed'};
 await writeFile(source,JSON.stringify(record));const a=await publishTown(source,'-',root);const idx=JSON.parse(await readFile(join(root,'town-data/index.json'),'utf8'));assert.deepEqual(validateIndex(idx),[[a.slot,a.revision]]);
 const raw=await readFile(join(root,'town-data/entries',a.revision+'.json'),'utf8');assert(!raw.includes(record.title));assert(!JSON.stringify(idx).includes(record.date));
 const privateKey=await unlockKey(key,'synthetic-test-only-strong-passphrase');assert.deepEqual(await unpackRecord(JSON.parse(raw),privateKey,key,a.revision),record);
 await assert.rejects(unlockKey(key,'wrong-test-password'));assert.throws(()=>validateRecord({...record,date:'2026-02-31'}));assert.throws(()=>validateRecord({...record,amount:{kind:'expense',currency:'CNY',value:2}}));
 await writeFile(source,JSON.stringify({...record,body:'updated synthetic fixture'}));const b=await publishTown(source,a.slot,root);assert.equal(b.slot,a.slot);assert.notEqual(b.revision,a.revision);assert.equal(validateIndex(JSON.parse(await readFile(join(root,'town-data/index.json'),'utf8'))).length,1);
 const inside=join(root,'inside.json');await writeFile(inside,JSON.stringify(record));await assert.rejects(publishTown(inside,'-',root),/仓库外/);
 console.log('Town encryption roundtrip, wrong password, validation, no plaintext and slot replacement passed');
}finally{await rm(temp,{recursive:true,force:true})}
