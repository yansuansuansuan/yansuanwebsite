// Node 22+; source stays outside repository. Never commit plaintext ledger.
import {readFile,writeFile,mkdir,rename,realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,relative,isAbsolute} from 'node:path';
import {importRecipient,seal,newId,encodeJson} from '../journal/vault-crypto.js';
import {validateLedger} from '../island-3d/brook/ledger-model.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=resolve(root,'ledger-data/snapshot.json');
const arg=process.argv[2];
if(!arg)throw Error('Usage: node scripts/ledger.mjs /outside-repo/ledger.json');
const source=await realpath(arg),rel=relative(await realpath(root),source);
if(!rel.startsWith('..')&&!isAbsolute(rel))throw Error('Plaintext ledger must be outside repository');
let config;try{config=JSON.parse(await readFile(resolve(root,'ledger-data/key.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;config=JSON.parse(await readFile(resolve(root,'journal-data/vault/key.json'),'utf8'))}
const data=validateLedger(JSON.parse(await readFile(source,'utf8')));
const recipient=await importRecipient(config);
const ciphertext=await seal(encodeJson(data),recipient,config.keyId,'entry',newId());
await mkdir(resolve(root,'ledger-data'),{recursive:true});
await writeFile(output+'.tmp',JSON.stringify(ciphertext)+'\n',{mode:0o600});
await rename(output+'.tmp',output);
console.log('Encrypted ledger-data/snapshot.json generated. Commit only this ciphertext.');
