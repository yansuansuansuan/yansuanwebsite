#!/usr/bin/env node
import { readFile,writeFile,mkdir,rename,realpath } from 'node:fs/promises';
import { join,dirname,resolve,relative,isAbsolute,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateIndex,validateRecord,opaque } from '../town/schema.js';
import { packRecord,newId } from '../town/crypto.js';
const read=async p=>JSON.parse(await readFile(p,'utf8'));
async function atomic(p,value){await mkdir(dirname(p),{recursive:true});const temp=p+'.'+newId()+'.tmp';await writeFile(temp,JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600});await rename(temp,p)}
export async function publishTown(file,slot,root=process.cwd()){
 if(!file)throw Error('用法：node scripts/town.mjs publish <仓库外 JSON> [旧 slot 或 -]');
 const src=await realpath(file),site=await realpath(root),rel=relative(site,src);
 if(rel!== '..'&&!rel.startsWith('..'+sep)&&!isAbsolute(rel))throw Error('明文必须存放在仓库外');
 const record=validateRecord(await read(src)),keys=await read(join(site,'journal-data/vault/key.json')),indexPath=join(site,'town-data/index.json'),index=await read(indexPath);
 validateIndex(index);if(slot==='-')slot=undefined;if(slot&&(!opaque.test(slot)||!Object.hasOwn(index.entries,slot)))throw Error('替换记录须使用原始 slot');
 slot??=newId();const envelope=await packRecord(record,keys),revision=envelope.id;
 await atomic(join(site,'town-data/entries',revision+'.json'),envelope);index.entries[slot]=revision;await atomic(indexPath,index);
 return {slot,revision,keyId:keys.keyId,files:['town-data/index.json','town-data/entries/'+revision+'.json']};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{if(process.argv[2]!=='publish')throw Error('用法：node scripts/town.mjs publish <外部记录.json> [旧 slot 或 -]');console.log(JSON.stringify(await publishTown(process.argv[3],process.argv[4])))}catch(e){console.error(e.message);process.exitCode=1}
}
