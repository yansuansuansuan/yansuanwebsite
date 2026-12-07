import { importRecipient,unlockKey,seal,unseal,encodeJson,decodeJson,newId } from '../journal/vault-crypto.js';
import { validateRecord } from './schema.js';
const marker='yansuan-town-record-v1';
export { unlockKey, newId };
export async function packRecord(record,config){
 const checked=validateRecord(record),recipient=await importRecipient(config),id=newId();
 return seal(encodeJson({format:marker,record:checked}),recipient,config.keyId,'entry',id)
}
export async function unpackRecord(envelope,key,config,id){
 const bytes=new Uint8Array(await unseal(envelope,key,config.keyId,'entry',id));
 try{const data=decodeJson(bytes);if(data.format!==marker)throw Error('档案类型不匹配');return validateRecord(data.record)}finally{bytes.fill(0)}
}
