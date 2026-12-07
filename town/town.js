import {categories,validateIndex} from './schema.js';
import {unlockKey,unpackRecord} from './crypto.js';
const $=id=>document.getElementById(id),dom=(tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const req=async(path)=>{let r=await fetch(new URL(path,location.href),{cache:'no-store',credentials:'same-origin',referrerPolicy:'no-referrer',redirect:'error'});if(!r.ok)throw Error('读取失败');return r.json()};
let records=[],journalDates=[],journalMode='',unlocked=false,token=0,selected='journal';
const requested=new URLSearchParams(location.search).get('section');
function render(){
 const nav=$('categories');nav.replaceChildren();for(const [id,name] of Object.entries(categories)){let count=records.filter(r=>r.category===id).length;if(!unlocked||!count)continue;let b=dom('button',name);b.dataset.category=id;b.append(dom('span',String(count),'count'));nav.append(b)}
 $('record-count').textContent=unlocked?String(records.length):'—';$('active-count').textContent=unlocked?String(new Set(records.map(r=>r.category)).size):'—';
 if(selected!=='journal'&&(!unlocked||!records.some(r=>r.category===selected)))selected='journal';
 for(const b of $('nav').querySelectorAll('button'))b.classList.toggle('active',b.dataset.category===selected);
 const content=$('content');content.replaceChildren(dom('h2',selected==='journal'?'原手帐':categories[selected]));
 if(selected==='journal'){
  if(journalMode==='plain'){let p=dom('p',journalDates.length?'以下来自原手帐的现有日记日期。打开原手帐查看正文与照片。':'暂无可读取的日记日期。','meta');content.append(p);let list=dom('div',undefined,'records');for(const date of journalDates){let e=dom('div',undefined,'entry');e.append(dom('h3',date));let a=dom('a','打开原手帐','date-link');a.href='../?date='+encodeURIComponent(date);e.append(a);list.append(e)}content.append(list)}
  else content.append(dom('p',journalMode==='vault'?'原手帐已使用独立加密模式，请在原手帐中解锁。':journalMode==='error'?'原手帐索引暂时无法读取。':'正在读取原手帐。','meta'));
  let a=dom('a','进入原手帐屋 ↗','date-link');a.href='../';content.append(a);
  if(unlocked&&records.length===0)content.append(dom('p','新档案尚无记录。Dot 写入真实内容后会在这里出现，不生成样例假数据。','meta'));
 }else{let list=dom('div',undefined,'records');for(let r of records.filter(r=>r.category===selected).sort((a,b)=>b.date.localeCompare(a.date))){let e=dom('section',undefined,'entry');e.append(dom('div',r.date+' · '+({confirmed:'已确认',planned:'计划',uncertain:'待核实'}[r.status]),'meta'),dom('h3',r.title),dom('p',r.body));if(r.amount)e.append(dom('div',({expense:'支出',income:'收入',saving:'储蓄'}[r.amount.kind])+' '+r.amount.value.toLocaleString('zh-CN')+' '+r.amount.currency,'meta'));if(r.tags?.length)e.append(dom('div',r.tags.join(' · '),'meta'));list.append(e)}content.append(list)}
}
$('nav').addEventListener('click',e=>{let b=e.target.closest('button[data-category]');if(b){selected=b.dataset.category;render()}});
async function diary(){try{let c=await req('../journal-data/config.json');journalMode=c.mode;if(c.mode==='plain'){let i=await req('../journal-data/ordinary/index.json');if(i.version!==1||!Array.isArray(i.entries))throw Error('index');journalDates=[...new Set(i.entries.filter(v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}\.json$/.test(v)).map(v=>v.slice(0,10)))].sort().reverse();$('diary-count').textContent=String(journalDates.length);$('diary-note').textContent='已存在的日记日期 · 原手帐明文模式'}else{$('diary-count').textContent='锁定';$('diary-note').textContent='在原手帐中查看'}}catch{journalMode='error';$('diary-count').textContent='—';$('diary-note').textContent='无法读取索引'}render()}
function lock(){token++;records=[];unlocked=false;selected='journal';$('password').value='';$('unlock').hidden=false;$('lock').hidden=true;$('unlock-button').disabled=false;$('vault-state').textContent='未解锁';$('status').textContent='';render()}
$('lock').onclick=lock;window.addEventListener('pagehide',lock);document.addEventListener('visibilitychange',()=>{if(document.hidden&&(unlocked||$('unlock-button').disabled))lock()});
$('unlock').onsubmit=async e=>{e.preventDefault();const mine=++token;let password=$('password').value;$('password').value='';$('unlock-button').disabled=true;$('status').textContent='正在解锁…';try{
 const config=await req('../journal-data/vault/key.json'),key=await unlockKey(config,password);password='';
 const entries=validateIndex(await req('../town-data/index.json')),out=[];let next=0;
 await Promise.all(Array.from({length:Math.min(4,entries.length)},async()=>{while(next<entries.length&&mine===token){let [,revision]=entries[next++],envelope=await req('../town-data/entries/'+revision+'.json');out.push(await unpackRecord(envelope,key,config,revision))}}));
 if(mine!==token)return;const ids=new Set();for(const r of out){if(ids.has(r.id))throw Error('duplicate');ids.add(r.id)}records=out;unlocked=true;$('unlock').hidden=true;$('lock').hidden=false;$('vault-state').textContent='当前会话已解锁';$('status').textContent=out.length?'解锁成功':'解锁成功，尚无新记录';if(Object.hasOwn(categories,requested||'')&&out.some(r=>r.category===requested))selected=requested;else if(out.length)selected=out[0].category;render()
 }catch{if(mine===token){records=[];unlocked=false;$('status').textContent='解锁或读取失败，请核对手帐密码、密钥和档案完整性。';render()}}finally{password='';if(mine===token)$('unlock-button').disabled=false}};
diary();render();
