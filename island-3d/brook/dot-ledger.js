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
 let alive=true,data=null,busy=false,yearly=false,receiptMode=false,day=dateToday(),month=monthNow();
 panel.addEventListener('close',()=>{alive=false;data=null;body.replaceChildren()},{once:true});
 function el(tag,t,p=body){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n}
 function button(t,fn,p=body){const b=el('button',t,p);b.type='button';b.onclick=fn;return b}
 function reset(){open('小镇银行 · 账本');panel.classList.add('ledger-window');body.classList.add('dot-ledger')}
 function status(e){const n=body.querySelector('[role=status]')||el('small','');n.setAttribute('role','status');n.textContent=e?.name==='OperationError'?'密码不正确或加密文件损坏。':e.message||String(e)}
 async function load(){reset();el('p','正在读取 Dot 发布的账本…');try{const env=await get('ledger-data/snapshot.json',true);if(!alive)return;if(!env){reset();el('p','等待 Dot 发布第一份私人账本。');el('small','这里将显示真实收支和总结，无需重复记账。');button('重新读取',load);return}
 const cfg=await get('ledger-data/key.json',true)||await get('journal-data/vault/key.json');if(!alive)return;reset();el('p','输入私人账本密码');const form=el('form'),lab=el('label','账本密码',form),pass=el('input',undefined,lab);pass.type='password';pass.autocomplete='current-password';pass.required=true;const submit=el('button','解锁账本',form);submit.type='submit';submit.className='primary';
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;submit.disabled=true;const password=pass.value;pass.value='';try{const key=await unlockKey(cfg,password),bytes=new Uint8Array(await unseal(env,key,cfg.keyId,'entry',env.id));let decoded=bytes;try{if(env.compression==='gzip'){if(typeof DecompressionStream!=='function')throw Error('请更新浏览器以读取压缩账本');decoded=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}else if(env.compression!==undefined)throw Error('账本压缩格式不支持');if(alive){const legacy=validateLedger(decodeJson(decoded));const delta=await get('ledger-data/savings-adjustment.json?v=8000-1',true);if(!alive)return;if(delta){const clear=new Uint8Array(await unseal(delta,key,cfg.keyId,'entry',delta.id));try{data=mergeAdjustment(legacy,decodeJson(clear))}finally{clear.fill(0)}}else data=legacy;const posted=await get('ledger-data/expense-adjustment.json?v=20261215-1',true);if(!alive)return;if(posted){const local=new Uint8Array(await unseal(posted,key,cfg.keyId,'entry',posted.id));try{data=mergeExpenseAdjustments(data,decodeJson(local))}finally{local.fill(0)}}
 const historical=await get('ledger-data/history-2025-12-03-to-2026-12-03.json',true);
 if(!alive)return;
 if(historical)data=mergeHistoricalLedger(data,await readEncryptedLedger(historical,key,cfg.keyId));
 if(!alive)return;
 try{const packets=await readOrdinaryExpenses();if(!alive)return;data=mergeJournalExpenses(data,packets)}
 catch(err){if(!alive)return;data.coverage=['晴湾最新日账暂时无法完整读取，请刷新重试',data.coverage].filter(Boolean).join('；').slice(0,300)}
 render()}}finally{decoded.fill(0);bytes.fill(0)}}catch(e){if(alive)status(e)}finally{busy=false;submit.disabled=false}};el('small','关闭账本即锁定，不在本机保存财务明文。')
 }catch(e){if(alive){reset();status(e);button('重试',load)}}}
 function renderReceipt(){
 const css=el('style');css.textContent=receiptCSS;
 const lab=el('label','日期');lab.className='receipt-date';const input=el('input',undefined,lab);input.type='date';input.value=day;input.max=dateToday();input.onchange=()=>{if(/^\d{4}-\d{2}-\d{2}$/.test(input.value)&&input.value<=dateToday()){day=input.value;render()}else input.value=day};
 const paper=el('article');paper.className='receipt-paper';paper.setAttribute('aria-label',day+' 的个人消费小票');
 const top=el('header',undefined,paper);top.className='receipt-head';el('b','晴湾 · 每日小票',top);el('span',day.replaceAll('-',' / '),top);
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
 const stamp=el('div','晴湾\n记账',paper);stamp.className='receipt-stamp';stamp.setAttribute('aria-hidden','true');
 const foot=el('div','仅展示已记录的个人消费和退款。',paper);foot.className='receipt-foot';
 }
 function render(){if(!alive||!data)return;reset();const tabs=el('div');tabs.className='ledger-tabs';for(const [mode,t] of [['month','月度'],['year','年度'],['receipt','每日小票']]){const b=button(t,()=>{yearly=mode==='year';receiptMode=mode==='receipt';render()},tabs);b.setAttribute('aria-pressed',String(mode===(receiptMode?'receipt':yearly?'year':'month')))}
 if(receiptMode){renderReceipt();return}

 const l=el('label',yearly?'年份':'月份'),p=el('input',undefined,l);p.type=yearly?'number':'month';p.value=yearly?month.slice(0,4):month;if(yearly){p.min='1900';p.max='2100'}p.onchange=()=>{if(yearly&&/^\d{4}$/.test(p.value)&&+p.value>=1900&&+p.value<=2100){month=p.value+month.slice(4);render()}else if(!yearly&&/^\d{4}-(0[1-9]|1[0-2])$/.test(p.value)){month=p.value;render()}};
 const prefix=yearly?month.slice(0,4):month,s=totals(data.entries,prefix),stats=el('div');stats.className='ledger-stats';
 if(!Object.keys(s.groups).length)el('p','本期暂无个人账单。',stats);
 for(const [c,t] of Object.entries(s.groups)){const box=el('div',undefined,stats);box.className='ledger-box';el('small',c+' 净支出',box);el('strong',money(t.expense-t.refund,c),box);el('small','收入 '+money(t.income,c)+' · 退款 '+money(t.refund,c),box);el('small','收支差额 '+money(t.income-t.expense+t.refund,c),box)}
 const b=yearly?Object.entries(data.budgets).filter(([k])=>k.startsWith(prefix)).reduce((a,[k,v])=>({living:a.living+v.living,fixed:a.fixed+v.fixed,reserve:a.reserve+v.reserve}),{living:0,fixed:0,reserve:0}):data.budgets[month];
 const sum=el('div');sum.className='ledger-box';el('b',yearly?'年度总结':'月度总结',sum);el('p','已记录 '+s.days+' 天 · 公司款项及转账不计个人消费',sum);
 if(b?.living){const net=(s.groups.CNY?.expense||0)-(s.groups.CNY?.refund||0),left=b.living-net;el('p','生活费预算 '+money(b.living)+' · 剩余 '+money(left),sum);if(!yearly&&month===monthNow()){const d=new Date(),days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()-d.getDate()+1;el('small','含今日平均每日可用 '+money(Math.floor(left/days)),sum)}}
 for(const [k,t] of [['fixed','固定储蓄'],['reserve','备用金']])if(b?.[k]||s[k]){el('p',t+'净转入 '+money(s[k])+(b?.[k]?' / 目标 '+money(b[k]):''),sum);if(b?.[k]){const pr=el('progress',undefined,sum);pr.max=b[k];pr.value=Math.max(0,Math.min(b[k],s[k]))}}
 const cats=Object.entries(s.cat).sort((a,b)=>b[1]-a[1]);if(cats.length){const box=el('div');box.className='ledger-box';el('b','人民币消费分类',box);const max=Math.max(1,...cats.map(x=>x[1]));for(const [k,v] of cats){const r=el('div',undefined,box);r.className='ledger-category';el('span',k,r);el('span',money(v),r);const pr=el('progress',undefined,r);pr.max=max;pr.value=Math.max(0,v)}}
 el('b','收支明细');const list=el('div');list.className='ledger-list';const items=data.entries.filter(x=>x.date.startsWith(prefix)).sort((a,b)=>b.date.localeCompare(a.date));if(!items.length)el('small','暂无明细',list);for(const e of items){const r=el('div',undefined,list);r.className='ledger-item';el('b',labels[e.type]+' '+money(e.amount,e.currency),r);el('small',e.date+' · '+e.category+(e.scope==='company'?' · 公司':e.scope==='excluded'?' · 不计个人统计':'')+(e.note?' · '+e.note:''),r)}
 el('small','Dot 更新时间：'+new Date(data.updatedAt).toLocaleString('zh-CN')+(data.coverage?' · '+data.coverage:''));button('锁定并刷新',()=>{data=null;load()});
 }void load();
}

