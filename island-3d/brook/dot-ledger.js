import {unlockKey,unseal,decodeJson} from '../../journal/vault-crypto.js';
import {validateLedger,totals,formatMoney as money,labels} from './ledger-model.js';
import {mergeHistoricalLedger,mergeJournalExpenses,journalEntryNames} from './ledger-sources.js?v=history1';
const root=new URL('../../',import.meta.url);
async function get(path,optional=false){const r=await fetch(new URL(path,root),{cache:'no-store',credentials:'same-origin',redirect:'error'});if(optional&&r.status===404)return null;if(!r.ok)throw Error('读取失败（HTTP '+r.status+'）');return r.json()}
const mergeAdjustment=(d,a)=>{
 if(a?.version!==1||!a.start||!a.saving)return d;
 const apply=(m)=>{if(m>=a.start)d.budgets[m]={living:d.budgets[m]?.living??a.living,fixed:a.fixed,reserve:0}};
 for(const m of new Set([...Object.keys(d.budgets),monthNow(),a.start]))apply(m);
 const e=a.saving;
 const inSaving=x=>x.date===e.date&&x.type==='transfer'&&x.scope==='personal'&&x.currency===e.currency&&
   !/(转出汇丰|从汇丰转出|汇丰转出|男友|男朋友|收到)/.test(x.note)&&(x.saving==='fixed'||/汇丰|HSBC/i.test(x.category+' '+x.note));
 if(Number.isInteger(a.previousAssumedAmount)&&a.previousAssumedAmount!==e.amount)
   d.entries=d.entries.filter(x=>!(inSaving(x)&&x.amount===a.previousAssumedAmount));
 const same=d.entries.find(x=>x.id===e.id||(x.date===e.date&&x.type==='transfer'&&x.scope==='personal'&&x.currency===e.currency&&x.amount===e.amount&&(x.saving==='fixed'||/汇丰|HSBC/i.test(x.category+' '+x.note)&&!/(转出汇丰|从汇丰转出|汇丰转出)/.test(x.note))));
 if(same){if(!same.saving)same.saving='fixed'}else d.entries.push(e);
 if(Date.parse(a.updatedAt)>Date.parse(d.updatedAt))d.updatedAt=a.updatedAt;
 return validateLedger(d);
};
const mergeExpenseAdjustments=(d,a)=>{
 if(a?.version!==1||!a.grocery||!Array.isArray(a.metro)||a.metro.length!==2)return d;
 const isPersonal=e=>e.date===a.grocery.date&&e.scope==='personal'&&e.type==='expense'&&e.currency==='CNY';
 const label=e=>e.category+' '+e.note;
 const hema=e=>/盒马|河马|HEMA/i.test(label(e));
 if(a.skipEstimatedCycle===true)for(const e of d.entries)if(isPersonal(e)&&/骑行|自行车|共享单车/.test(label(e))&&/默认|预估|估计|暂记|推测/.test(label(e)))e.scope='excluded';
 const prior=d.entries.find(e=>isPersonal(e)&&hema(e)&&/取消|作废/.test(label(e)));
 if(prior)prior.scope='excluded';
 if(!d.entries.some(e=>e.id===a.grocery.id||isPersonal(e)&&e.amount===a.grocery.amount&&hema(e)))d.entries.push(a.grocery);
 const rides=d.entries.filter(e=>isPersonal(e)&&/地铁|武汉通/.test(label(e))&&!/充值|余额/.test(label(e)));
 if(!rides.some(e=>e.amount===a.metro[0].amount+a.metro[1].amount||/往返|两趟|两程|早晚|来回/.test(label(e)))&&rides.length<2){
   const seen=[rides.some(e=>/早[段班上程]|上午|上班|通勤早/.test(label(e))),
    rides.some(e=>/晚[段班上程]|下午|下班|通勤晚/.test(label(e)))];
   if(rides.length===1&&!seen[0]&&!seen[1])seen[0]=true;
   a.metro.forEach((x,i)=>{if(!seen[i]&&!d.entries.some(e=>e.id===x.id))d.entries.push(x)});
 }
 if(Date.parse(a.updatedAt)>Date.parse(d.updatedAt))d.updatedAt=a.updatedAt;
 return validateLedger(d);
};
async function readEncryptedLedger(env,key,keyId){
 const bytes=new Uint8Array(await unseal(env,key,keyId,'entry',env.id));let clear=bytes;
 try{
  if(env.compression==='gzip'){if(typeof DecompressionStream!=='function')throw Error('请更新浏览器以读取压缩账本');clear=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
  else if(env.compression!==undefined)throw Error('账本压缩格式不支持');
  return validateLedger(decodeJson(clear));
 }finally{clear.fill(0);bytes.fill(0)}
}
async function readOrdinaryExpenses(){
 const idx=await get('journal-data/ordinary/index.json');
 const names=journalEntryNames(idx),packets=[];
 for(let i=0;i<names.length;i+=6)
  packets.push(...await Promise.all(names.slice(i,i+6).map(n=>get('journal-data/ordinary/entries/'+n))));
 return packets;
}
const monthNow=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const dateToday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const receiptCSS="\n.dot-ledger .receipt-date{display:grid;grid-template-columns:max-content minmax(0,1fr);align-items:center;gap:.75rem;margin:.75rem auto;max-width:25rem}\n.dot-ledger .receipt-date input{width:100%;min-width:0;max-width:100%;margin:0}\n.dot-ledger .receipt-paper{--teeth:8px;position:relative;isolation:isolate;box-sizing:border-box;margin:1.25rem auto 1.4rem;width:min(100%,26rem);padding:1.1rem clamp(.9rem,4vw,1.8rem) 1.4rem;background:#fff6de;color:#3f2c25;box-shadow:0 4px 14px #4d281c26;font-size:.9rem;line-height:1.55;overflow-wrap:anywhere}\n.dot-ledger .receipt-paper:before,.dot-ledger .receipt-paper:after{content:\"\";position:absolute;left:0;right:0;height:var(--teeth);background:linear-gradient(135deg,transparent 50%,#fff6de 50%) 0 0/16px 8px repeat-x,linear-gradient(225deg,transparent 50%,#fff6de 50%) 0 0/16px 8px repeat-x;pointer-events:none}\n.dot-ledger .receipt-paper:before{top:calc(-1 * var(--teeth) + 1px)}\n.dot-ledger .receipt-paper:after{bottom:calc(-1 * var(--teeth) + 1px);transform:rotate(180deg)}\n.dot-ledger .receipt-head{text-align:center;color:#96392f;display:grid;gap:.18rem;padding-bottom:.78rem;letter-spacing:.045em}\n.dot-ledger .receipt-head b{font-size:1.35rem}\n.dot-ledger .receipt-rule{border-top:1px dashed #b88c76;padding-top:.6rem;padding-bottom:.55rem}\n.dot-ledger .receipt-line{display:grid;grid-template-columns:minmax(0,1fr) max-content;gap:.64rem;align-items:baseline;margin:.18rem 0}\n.dot-ledger .receipt-line > :last-child{white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right}\n.dot-ledger .receipt-totals{font-weight:750;font-size:1rem}\n.dot-ledger .receipt-stamp{display:grid;place-items:center;box-sizing:border-box;margin:.7rem auto .55rem;width:4.1rem;height:4.1rem;border:3px double #a94a3f;border-radius:50%;color:#95382e;transform:rotate(-10deg);text-align:center;font-weight:700;font-size:.72rem;line-height:1.2;white-space:pre-line}\n.dot-ledger .receipt-foot{text-align:center;font-size:.75rem}\n@media(max-width:390px){.dot-ledger .receipt-line{gap:.38rem}.dot-ledger .receipt-paper{padding-inline:1rem}.dot-ledger .receipt-date{gap:.4rem}}\n";
export function openDotLedger({open,body,panel}){
 let alive=true,data=null,busy=false,yearly=false,receiptMode=true,view='receipt',day=dateToday(),month=monthNow();
 if(document.head&&!document.querySelector('link[data-ledger-book-skin]')){const css=document.createElement('link');css.setAttribute('data-ledger-book-skin','');css.rel='stylesheet';css.href=new URL('ledger-book.css?v=paper2',import.meta.url).href;document.head.append(css)}
 panel.addEventListener('close',()=>{alive=false;data=null;body.replaceChildren()},{once:true});
 function el(tag,t,p=body){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n}
 function button(t,fn,p=body){const b=el('button',t,p);b.type='button';b.onclick=fn;return b}
 function reset(){open('盐酸的小岛 · 小票本');panel.classList.add('ledger-window');body.classList.add('dot-ledger','ledger-book')}
 function status(e){const n=body.querySelector('[role=status]')||el('small','');n.setAttribute('role','status');n.textContent=e?.name==='OperationError'?'密码不正确或加密文件损坏。':e.message||String(e)}
 function mascot(parent){const m=el('div',undefined,parent);m.className='ledger-mascot';m.setAttribute('role','img');m.setAttribute('aria-label','原创小玄凤与钱袋插画');m.innerHTML='<svg viewBox="0 0 120 101" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M51 77q-20 7-27-4" stroke="#915d56" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M34 46q-12-8-17-22 13 5 22 12-4-14 1-27 8 12 11 25" fill="#f6d77d" stroke="#945f4e" stroke-width="2" stroke-linejoin="round"/><ellipse cx="57" cy="48" rx="28" ry="31" fill="#fff4cb" stroke="#945f4e" stroke-width="2.5"/><path d="M39 66q8 20 29 13 12-5 16-21-14 15-29 7" fill="#e7d19b" stroke="#aa795d" stroke-width="2"/><circle cx="46" cy="43" r="2.5" fill="#664741"/><circle cx="67" cy="43" r="2.5" fill="#664741"/><path d="m54 45 6 0-3 6z" fill="#dda260" stroke="#945f4e" stroke-width="1.5"/><circle cx="39" cy="52" r="6" fill="#ef9e80"/><circle cx="75" cy="52" r="6" fill="#ef9e80"/><path d="M59 76q8-16 21-18l7-12 8 11q17 5 18 21 0 16-27 17T59 76Z" fill="#e8a8ac" stroke="#905b59" stroke-width="2.5"/><path d="M77 61h22M84 53l10 2" stroke="#905b59" stroke-width="2" stroke-linecap="round"/><circle cx="87" cy="78" r="10" fill="#f6cc76" stroke="#a87242" stroke-width="2"/><path d="m82 73 5 5 5-5m-5 5v6m-4-3h8" stroke="#8c583a" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="m11 51 3 5 6 1-5 3-1 6-3-5-6-1 5-3zM94 14l2 5 5 2-5 2-2 6-2-6-6-2 6-2z" fill="#e6b35f" stroke="#a97953" stroke-width="1"/></svg>';return m}
 function renderCover(){
  const cover=el('div');cover.className='ledger-cover';
  const rings=el('div',undefined,cover);rings.className='cover-rings';rings.setAttribute('aria-hidden','true');for(let i=0;i<6;i++)el('span','',rings);
  const ticket=el('span','慢慢攒 · 好好花',cover);ticket.className='cover-ticket';
  const title=el('header',undefined,cover);title.className='cover-title';el('small','BROOK  ·  RECEIPT BOOK',title);el('h3','盐酸的小岛小票本',title);el('p','每一笔小钱钱，都有自己的故事',title);
  mascot(cover);
  const form=el('form',undefined,cover);form.className='book-lock-form';
  const clasp=el('div',undefined,form);clasp.className='clasp';const label=el('p','组合锁 · 转动数字滚轮',clasp);label.className='lock-label';
  const dials=el('div',undefined,clasp);dials.className='lock-dials';dials.setAttribute('role','group');dials.setAttribute('aria-label','六位实体组合密码锁');
  let numeric=true;const wheels=[];
  const set=(input,n)=>{input.value=String((n+10)%10)};
  for(let i=0;i<6;i++){
   const dial=el('div',undefined,dials);dial.className='dial';
   const up=button('▲',()=>set(input,Number(input.value||0)+1),dial);up.setAttribute('aria-label','第'+(i+1)+'位加一');
   const input=el('input',undefined,dial);input.type='text';input.inputMode='numeric';input.maxLength=1;input.autocomplete='off';input.spellcheck=false;input.value='0';input.setAttribute('aria-label','组合锁第'+(i+1)+'位');
   const down=button('▼',()=>set(input,Number(input.value||0)-1),dial);down.setAttribute('aria-label','第'+(i+1)+'位减一');
   input.onfocus=()=>input.select?.();
   input.oninput=()=>{input.value=input.value.replace(/[^0-9]/g,'').slice(-1);if(input.value&&wheels[i+1])wheels[i+1].focus?.()};
   input.onkeydown=e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();set(input,Number(input.value||0)+(e.key==='ArrowUp'?1:-1))}else if(e.key==='ArrowLeft')wheels[i-1]?.focus();else if(e.key==='ArrowRight')wheels[i+1]?.focus()};
   input.onpaste=e=>{const digits=e.clipboardData?.getData('text')?.replace(/[^0-9]/g,'')??'';if(digits.length>1){e.preventDefault();[...digits].slice(0,6-i).forEach((v,j)=>wheels[i+j].value=v);wheels[Math.min(i+digits.length-1,5)]?.focus()}};
   wheels.push(input)
  }
  const legacy=el('label','账本原密码',clasp);legacy.className='legacy-password';legacy.hidden=true;
  const pass=el('input',undefined,legacy);pass.type='password';pass.autocomplete='current-password';
  const submit=el('button','开锁 · 翻开小票本',form);submit.type='submit';submit.className='unlock-button';
  const toggle=button('使用原账本密码',()=>{numeric=!numeric;dials.hidden=!numeric;legacy.hidden=numeric;pass.value='';toggle.textContent=numeric?'使用原账本密码':'使用数字组合锁';label.textContent=numeric?'组合锁 · 转动数字滚轮':'原账本密码';if(!numeric)pass.focus?.()},form);toggle.className='switch-password';
  const st=el('small','',cover);st.className='lock-status';st.setAttribute('role','status');
  const note=el('small','只在本机解密 · 合上账本即锁定',cover);note.className='lock-note';
  return {form,pass,submit,preparePassword:()=>numeric?wheels.map(w=>w.value||'0').join(''):pass.value,clearWheels:()=>{pass.value='';wheels.forEach(w=>w.value='0')}}
 }
 async function load(){view='receipt';receiptMode=true;yearly=false;day=dateToday();reset();el('p','正在读取 Dot 发布的账本…');try{const env=await get('ledger-data/snapshot.json',true);if(!alive)return;if(!env){reset();el('p','等待 Dot 发布第一份私人账本。');el('small','这里将显示真实收支和总结，无需重复记账。');button('重新读取',load);return}
 const cfg=await get('ledger-data/key.json',true)||await get('journal-data/vault/key.json');if(!alive)return;reset();const {form,pass,submit,preparePassword,clearWheels}=renderCover();
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;submit.disabled=true;submit.textContent='正在开锁…';const password=preparePassword();clearWheels();try{const key=await unlockKey(cfg,password),bytes=new Uint8Array(await unseal(env,key,cfg.keyId,'entry',env.id));let decoded=bytes;try{if(env.compression==='gzip'){if(typeof DecompressionStream!=='function')throw Error('请更新浏览器以读取压缩账本');decoded=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}else if(env.compression!==undefined)throw Error('账本压缩格式不支持');if(alive){const legacy=validateLedger(decodeJson(decoded));const delta=await get('ledger-data/savings-adjustment.json?v=8000-1',true);if(!alive)return;if(delta){const clear=new Uint8Array(await unseal(delta,key,cfg.keyId,'entry',delta.id));try{data=mergeAdjustment(legacy,decodeJson(clear))}finally{clear.fill(0)}}else data=legacy;const posted=await get('ledger-data/expense-adjustment.json?v=20261215-1',true);if(!alive)return;if(posted){const local=new Uint8Array(await unseal(posted,key,cfg.keyId,'entry',posted.id));try{data=mergeExpenseAdjustments(data,decodeJson(local))}finally{local.fill(0)}}
 const historical=await get('ledger-data/history-2025-12-03-to-2026-12-03.json',true);
 if(!alive)return;
 if(historical)data=mergeHistoricalLedger(data,await readEncryptedLedger(historical,key,cfg.keyId));
 if(!alive)return;
 try{const packets=await readOrdinaryExpenses();if(!alive)return;data=mergeJournalExpenses(data,packets)}
 catch(err){if(!alive)return;data.coverage=['盐酸的小岛最新日账暂时无法完整读取，请刷新重试',data.coverage].filter(Boolean).join('；').slice(0,300)}
 render()}}finally{decoded.fill(0);bytes.fill(0)}}catch(e){if(alive)status(e)}finally{busy=false;submit.disabled=false;submit.textContent='开锁 · 翻开小票本'}};
 }catch(e){if(alive){reset();status(e);button('重试',load)}}}
 function leaf(style,title,subtitle){const page=el('section');page.className='ledger-leaf '+style;el('h3',title,page).className='leaf-title';if(subtitle)el('p',subtitle,page).className='leaf-subtitle';return page}
 function dateShift(d,n){const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
 function dateNav(page,step=1){const nav=el('div',undefined,page);nav.className='leaf-nav';const prev=button('‹',()=>{day=dateShift(day,-step);render()},nav);prev.setAttribute('aria-label','前一页');
 const input=el('input',undefined,nav);input.type='date';input.value=day;input.setAttribute('aria-label','查询日期');input.max=dateToday();input.onchange=()=>{if(/^\d{4}-\d{2}-\d{2}$/.test(input.value)&&input.value<=dateToday()){day=input.value;render()}else input.value=day};
 const next=button('›',()=>{day=dateShift(day,step)>dateToday()?dateToday():dateShift(day,step);render()},nav);next.setAttribute('aria-label','后一页');next.disabled=day>=dateToday();}
 function lockAgain(){const b=button('锁上小票本',()=>{data=null;load()});b.className='ledger-lock-again'}
 function renderReceipt(){
 const css=el('style');css.textContent=receiptCSS;
 const page=leaf('','今日账单','一日一页 · 收集花销的小纸片');dateNav(page,1);
 const paper=el('article',undefined,page);paper.className='receipt-paper';paper.setAttribute('aria-label',day+' 的个人消费小票');
 const top=el('header',undefined,paper);top.className='receipt-head';el('b','盐酸的小岛 · 每日小票',top);el('span',day.replaceAll('-',' / '),top);
 const block=el('div',undefined,paper);block.className='receipt-rule';
 const rows=data.entries.filter(e=>e.date===day&&e.scope==='personal'&&(e.type==='expense'||e.type==='refund'));
 const nets=new Map();
 function line(label,amount,isTotal=false){
   const row=el('div',undefined,block);row.className='receipt-line'+(isTotal?' receipt-totals':'');el('span',label,row);el(isTotal?'strong':'span',amount,row)
 }
 if(!rows.length)el('p','这天没有已记录的个人消费。',block);
 else {
   for(const e of rows){const n=e.type==='refund'?-e.amount:e.amount;nets.set(e.currency,(nets.get(e.currency)||0)+n);line((e.type==='refund'?'退款 · ':'')+(e.note||e.category),money(n,e.currency))}
   const rule=el('div',undefined,block);rule.className='receipt-rule';
   for(const [c,n] of nets)line('本日净支出'+(nets.size>1?' · '+c:''),money(n,c),true);
 }
 const foot=el('div','仅展示已记录的个人消费和退款。',paper);foot.className='receipt-foot';mascot(page);lockAgain();
 }
  function renderWeek(){
 const d=new Date(day+'T12:00:00Z');const monday=dateShift(day,-((d.getUTCDay()+6)%7));const sunday=dateShift(monday,6);
 const page=leaf('leaf-blue','每周收支',monday+' — '+sunday);dateNav(page,7);const box=el('div',undefined,page);box.className='ruled-sheet';
 const table=el('table',undefined,box);table.className='week-grid';const h=el('thead',undefined,table),tr=el('tr',undefined,h);for(const t of ['日期','收入','净支出'])el('th',t,tr);const tb=el('tbody',undefined,table);
 let income=0,expense=0;
 for(let i=0;i<7;i++){const date=dateShift(monday,i),r=el('tr',undefined,tb),v=totals(data.entries,date).groups.CNY;el('td',['一','二','三','四','五','六','日'][i]+' '+date.slice(5),r);el('td',v?money(v.income,'CNY'):'—',r);el('td',v?money(v.expense-v.refund,'CNY'):'—',r);income+=v?.income??0;expense+=(v?.expense??0)-(v?.refund??0)}
 const total=el('tr',undefined,tb);el('th','合计',total);el('th',money(income,'CNY'),total);el('th',money(expense,'CNY'),total);mascot(page);lockAgain()
 }
 const savingsDate=e=>e.scope==='personal'&&e.type==='transfer'&&e.currency==='CNY'&&e.saving;
 function savedIn(prefix){const es=data.entries.filter(e=>savingsDate(e)&&e.date.startsWith(prefix));return {known:es.length,amount:es.reduce((n,e)=>n+(['fixed','reserve'].includes(e.saving)?e.amount:-e.amount),0)}}
 function renderSavings(){
 const page=leaf('leaf-yellow','年度存款总结','计划存款 / 实际存款');const y=el('input',undefined,page);y.type='number';y.min='1900';y.max='2100';y.value=month.slice(0,4);y.setAttribute('aria-label','存款年份');y.onchange=()=>{if(/^\d{4}$/.test(y.value)&&+y.value>=1900&&+y.value<=2100){month=y.value+'-01';render()}};
 const tiles=el('div',undefined,page);tiles.className='savings-tiles';let actual=0,target=0,known=0,planned=0;
 for(let i=1;i<=12;i++){const m=y.value+'-'+String(i).padStart(2,'0'),b=data.budgets[m],s=savedIn(m),t=el('div',undefined,tiles);t.className='savings-tile';const row=el('div',undefined,t);row.className='inner';const goal=b?(b.fixed??0)+(b.reserve??0):null;el('span',goal===null?'目标未设':money(goal,'CNY'),row);el('span',s.known?money(s.amount,'CNY'):'未记录',row);el('b',i+' 月',t);if(goal!==null){target+=goal;planned++}if(s.known){actual+=s.amount;known++}}
 el('p','全年已确认 '+(known?money(actual,'CNY'):'暂无记录')+(planned?' / 已设目标 '+money(target,'CNY'):''),page);mascot(page);lockAgain()
 }
 function renderCheck(){
 const start=dateShift(day,-29),page=leaf('leaf-green','30天存钱打卡',start+' — '+day);dateNav(page,30);const coins=el('div',undefined,page);coins.className='saving-coins';let count=0,sum=0;
 for(let i=0;i<30;i++){const date=dateShift(start,i),s=savedIn(date),c=el('div',undefined,coins);c.className='saving-coin'+(s.known&&s.amount>0?' filled':'');el('b',String(i+1),c);el('span',date.slice(5),c);c.setAttribute('title',date+(s.known?' 已确认 '+money(s.amount,'CNY'):' 未确认存款'));if(s.known&&s.amount>0)count++;if(s.known)sum+=s.amount}
 el('p','已确认存入 '+count+' 天 · 净储蓄 '+money(sum,'CNY'),page);el('p','没有实际储蓄记录的日期不自动打卡。',page).className='ledger-paynote';mascot(page);lockAgain()
 }
 function render(){if(!alive||!data)return;reset();const tabs=el('div');tabs.className='ledger-tabs';for(const [mode,t] of [['receipt','每日小票'],['week','每周收支'],['month','月度账单'],['year','年度账单'],['savings','年度存款'],['check','存钱打卡']]){const b=button(t,()=>{view=mode;yearly=mode==='year';receiptMode=mode==='receipt';render()},tabs);b.setAttribute('aria-pressed',String(mode===view))}
 if(receiptMode){renderReceipt();return}if(view==='week'){renderWeek();return}if(view==='savings'){renderSavings();return}if(view==='check'){renderCheck();return}

 const summary=leaf(yearly?'leaf-yellow':'leaf-blue',yearly?'年度账单':'月度账单','收支与预算');const l=el('label',yearly?'年份':'月份',summary),p=el('input',undefined,l);p.type=yearly?'number':'month';p.value=yearly?month.slice(0,4):month;if(yearly){p.min='1900';p.max='2100'}p.onchange=()=>{if(yearly&&/^\d{4}$/.test(p.value)&&+p.value>=1900&&+p.value<=2100){month=p.value+month.slice(4);render()}else if(!yearly&&/^\d{4}-(0[1-9]|1[0-2])$/.test(p.value)){month=p.value;render()}};
 const prefix=yearly?month.slice(0,4):month,s=totals(data.entries,prefix),stats=el('div',undefined,summary);stats.className='ledger-stats';
 if(!Object.keys(s.groups).length)el('p','本期暂无个人账单。',stats);
 for(const [c,t] of Object.entries(s.groups)){const box=el('div',undefined,stats);box.className='ledger-box';el('small',c+' 净支出',box);el('strong',money(t.expense-t.refund,c),box);el('small','收入 '+money(t.income,c)+' · 退款 '+money(t.refund,c),box);el('small','收支差额 '+money(t.income-t.expense+t.refund,c),box)}
 const b=yearly?Object.entries(data.budgets).filter(([k])=>k.startsWith(prefix)).reduce((a,[k,v])=>({living:a.living+v.living,fixed:a.fixed+v.fixed,reserve:a.reserve+v.reserve}),{living:0,fixed:0,reserve:0}):data.budgets[month];
 const sum=el('div',undefined,summary);sum.className='ledger-box';el('b',yearly?'年度总结':'月度总结',sum);el('p','已记录 '+s.days+' 天 · 公司款项及转账不计个人消费',sum);
 if(b?.living){const net=(s.groups.CNY?.expense||0)-(s.groups.CNY?.refund||0),left=b.living-net;el('p','生活费预算 '+money(b.living)+' · 剩余 '+money(left),sum);if(!yearly&&month===monthNow()){const d=new Date(),days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()-d.getDate()+1;el('small','含今日平均每日可用 '+money(Math.floor(left/days)),sum)}}
 for(const [k,t] of [['fixed','固定储蓄'],['reserve','备用金']])if(b?.[k]||s[k]){el('p',t+'净转入 '+money(s[k])+(b?.[k]?' / 目标 '+money(b[k]):''),sum);if(b?.[k]){const pr=el('progress',undefined,sum);pr.max=b[k];pr.value=Math.max(0,Math.min(b[k],s[k]))}}
 const cats=Object.entries(s.cat).sort((a,b)=>b[1]-a[1]);if(cats.length){const box=el('div',undefined,summary);box.className='ledger-box';el('b','人民币消费分类',box);const max=Math.max(1,...cats.map(x=>x[1]));for(const [k,v] of cats){const r=el('div',undefined,box);r.className='ledger-category';el('span',k,r);el('span',money(v),r);const pr=el('progress',undefined,r);pr.max=max;pr.value=Math.max(0,v)}}
 el('b','收支明细',summary);const list=el('div',undefined,summary);list.className='ledger-list';const items=data.entries.filter(x=>x.date.startsWith(prefix)).sort((a,b)=>b.date.localeCompare(a.date));if(!items.length)el('small','暂无明细',list);for(const e of items){const r=el('div',undefined,list);r.className='ledger-item';el('b',labels[e.type]+' '+money(e.amount,e.currency),r);el('small',e.date+' · '+e.category+(e.scope==='company'?' · 公司':e.scope==='excluded'?' · 不计个人统计':'')+(e.note?' · '+e.note:''),r)}
 el('small','数据时间：'+new Date(data.updatedAt).toLocaleString('zh-CN')+(data.coverage?' · '+data.coverage:''),summary);lockAgain();
 }void load();
}

