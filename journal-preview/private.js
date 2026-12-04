import {validatePacket, siteStock, invariant} from '../journal/external-schema.js?v=0.9.7';
import {unlockKey,unseal,decodeJson} from '../journal/vault-crypto.js';
import {checkImage} from '../journal/media.js';
import {renderPage,readyPageImages} from '../journal/pages.js?v=0.9.7';

const form=document.querySelector('#proof-form'), file=document.querySelector('#bundle-file'), password=document.querySelector('#password'), submit=document.querySelector('#submit'), root=document.querySelector('#proofs'), status=document.querySelector('#status'), lock=document.querySelector('#lock'), panel=document.querySelector('#unlock');
const urls=new Map();
let observer, fontLoaded=false, unlocked=false;
function clear(){
  observer?.disconnect(); observer=null; root.replaceChildren();
  for(const url of urls.values()) URL.revokeObjectURL(url);
  urls.clear(); unlocked=false; lock.hidden=true; panel.hidden=false; password.value='';
}
async function readJson(url){
  const r=await fetch(url,{cache:'no-store',credentials:'same-origin',referrerPolicy:'no-referrer',redirect:'error'});
  if(r.status===404 && url.endsWith('private-proof-bundle.json')) throw new Error('网站尚未收到加密素材包，请选择本地下载的 JSON 文件。');
  if(!r.ok) throw new Error('读取文件失败（HTTP '+r.status+'）');
  return r.json();
}
async function loadBundle(){
  const local=file.files[0];
  if(local){invariant(local.size>0 && local.size<=48*1024*1024,'素材包过大或为空');return JSON.parse(await local.text());}
  return readJson('./private-proof-bundle.json');
}
function verify(){
  if(!unlocked)return;
  const broken=[...root.querySelectorAll('img')].filter(img=>img.dataset.assetError || !img.complete || !img.naturalWidth);
  const overflow=[...root.querySelectorAll('.element-text')].filter(el=>el.scrollHeight>el.clientHeight+2 || el.scrollWidth>el.clientWidth+2);
  status.textContent='实际购买素材：'+urls.size+' 种已解密。'+(fontLoaded?' 小赖字体已加载。':' 小赖字体未加载，使用备用字体。')+' 图片异常 '+broken.length+'，文字溢出 '+overflow.length+'。两页均为虚构样张。';
  status.dataset.result=fontLoaded&&!broken.length&&!overflow.length?'pass':'issues';
  console.info('Private proof inspection',{overflow:overflow.map(el=>el.dataset.elementId),broken:broken.map(img=>img.alt)});
}
form.addEventListener('submit',async e=>{
  e.preventDefault(); if(submit.disabled)return;
  const secret=password.value; clear(); submit.disabled=true; status.textContent='正在解密并排版…';
  try{
    const [bundle,keys]=await Promise.all([loadBundle(),readJson('../journal-data/vault/key.json')]);
    invariant(bundle.version===1 && bundle.keyId===keys.keyId && bundle.entry?.kind==='entry' && bundle.media && typeof bundle.media==='object','素材包与当前手帐密钥不匹配');
    const key=await unlockKey(keys,secret);
    const data=new Uint8Array(await unseal(bundle.entry,key,keys.keyId,'entry',bundle.entry.id));
    let packet;
    try{packet=validatePacket(decodeJson(data),'vault');}finally{data.fill(0);}
    invariant(packet.record?.fictional===true && packet.pages.length===2,'此入口仅接收双页虚构样张');
    await Promise.all(Object.entries(packet.assets).map(async ([name,asset])=>{
      const envelope=bundle.media[asset.id]; invariant(envelope,'缺少加密素材：'+name);
      const bytes=new Uint8Array(await unseal(envelope,key,keys.keyId,'asset',asset.id));
      try{checkImage(bytes,asset.mime); urls.set('@'+name,URL.createObjectURL(new Blob([bytes],{type:asset.mime})));}finally{bytes.fill(0);}
    }));
    const provider={resolveImage(src){
      if(siteStock(src))return new URL('../'+src,import.meta.url).href;
      invariant(urls.has(src),'素材引用不存在：'+src);return urls.get(src);
    }};
    packet.pages.forEach((page,i)=>root.append(renderPage({...page,id:'private-proof-'+i,type:'day',order:i,date:packet.record.date},provider)));
    fontLoaded=false;
    await Promise.all([readyPageImages(root),document.fonts.load('24px "Journal Xiaolai"','今天的手帐').then(fonts=>{fontLoaded=fonts.length>0&&fonts.every(f=>f.status==='loaded');}).catch(()=>{})]);
    await document.fonts.ready;
    unlocked=true;panel.hidden=true;lock.hidden=false;verify();observer=new ResizeObserver(verify);observer.observe(root);
  }catch(error){clear();status.textContent='无法打开样张：'+(error.name==='OperationError'?'请检查原手帐密码。':error.message||'解密失败');}
  finally{password.value='';submit.disabled=false;}
});
lock.addEventListener('click',()=>{clear();status.textContent='预览已锁定。';});
window.addEventListener('pagehide',clear);
