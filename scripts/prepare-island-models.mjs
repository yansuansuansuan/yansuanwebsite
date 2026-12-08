import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const specs=JSON.parse(await readFile('island/models/sources.json','utf8'));
await mkdir('island/models',{recursive:true});
for(const item of specs){const file='island/models/'+item.name+'.glb';execFileSync('curl',['--fail','--location','--retry','2','--max-time','70','--output',file,item.url],{stdio:'inherit'});const data=await readFile(file);if(data.length<10000||data.length>15000000||data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(4)!==2||data.readUInt32LE(8)!==data.length)throw Error('Invalid GLB: '+item.name);const len=data.readUInt32LE(12);const json=JSON.parse(data.toString('utf8',20,20+len));if((json.buffers||[]).some(b=>b.uri&&!b.uri.startsWith('data:'))||(json.images||[]).some(b=>b.uri&&!b.uri.startsWith('data:')))throw Error('External resources: '+item.name);console.log(item.name,data.length,createHash('sha256').update(data).digest('hex'),json.extensionsRequired||[])}
const root='node_modules/three/examples/jsm/';await mkdir('island/vendor/utils',{recursive:true});await mkdir('island/vendor/loaders',{recursive:true});for(const file of ['loaders/GLTFLoader.js','utils/BufferGeometryUtils.js'])await copyFile(root+file,'island/vendor/'+file);
await copyFile('node_modules/three/LICENSE','island/vendor/THREE-LICENSE.txt');
