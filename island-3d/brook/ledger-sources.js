import {validateLedger} from './ledger-model.js';

const DAY=/^\d{4}-\d{2}-\d{2}$/;
const isExpense=e=>e.type==='expense'||e.type==='refund';
const sameValue=(a,b)=>a.date===b.date&&a.currency===b.currency&&a.type===b.type&&a.amount===b.amount;
const addCoverage=(base,extra)=>[extra,base].filter(Boolean).join('；').slice(0,300);
const clone=d=>({...d,entries:d.entries.map(x=>({...x})),budgets:{...d.budgets}});
const later=(a,b)=>Date.parse(a)>Date.parse(b)?a:b;

export function mergeHistoricalLedger(base,history){
 validateLedger(base);validateLedger(history);
 const range=history.historyRange;
 if(range?.start!=='2025-12-03'||range?.end!=='2026-12-03'||history.entries.some(e=>e.date<range.start||e.date>range.end))throw Error('历史账单日期范围不正确');
 const out=clone(base),old=out.entries;
 const incoming=history.entries.map(e=>({...e}));
 // The original reconciled historical file is authoritative for consumption in its range.
 // The original encrypted snapshot remains unmodified, including any legacy non-consumption/savings.
 const covered=e=>e.date>=range.start&&e.date<=range.end;
 const historicalIds=new Set(incoming.map(x=>x.id));
 const retained=old.filter(e=>{
  if(historicalIds.has(e.id))return false;
  if(!covered(e))return true;
  if(isExpense(e)&&e.scope==='personal')return false;
  if(e.type==='transfer'&&e.scope==='personal'){
   const candidates=incoming.filter(x=>x.scope==='personal'&&sameValue(x,e));
   if(candidates.length===1){
    if(e.saving&&!candidates[0].saving)candidates[0].saving=e.saving;
    return false;
   }
  }
  return true;
 });
 out.entries=[...retained,...incoming];
 out.updatedAt=later(out.updatedAt,history.updatedAt);
 out.coverage=addCoverage(out.coverage,history.coverage);
 return validateLedger(out);
}

const categories=[
 ['交通',/地铁|骑车|单车|公交|打车|车费|出租|高铁|停车|武汉通/],
 ['医疗与护理',/医院|诊所|药店|挂号|检查|洗牙/],
 ['美容与日用',/洗头|头疗|美甲|理发|护肤|化妆|洗发/],
 ['购物',/裤子|衣服|羽绒服|鞋|网购|淘宝|拼多多|礼物|包裹/],
 ['买菜·家庭饮食',/山姆|盒马|小象超市|朴朴|水果店|买菜|超市/],
 ['餐饮',/午饭|午餐|晚餐|晚饭|早餐|外卖|奶茶|面|饭|鸡|蛋|牛|汉堡|咖啡|包子|饺|麻辣烫|零食|蛋糕|水果/],
 ['捐赠',/月捐|捐赠|公益捐款/]
];
const category=name=>categories.find(([,re])=>re.test(name))?.[0]??'其他日常消费';

export function mergeJournalExpenses(base,packets){
 validateLedger(base);
 const out=clone(base),recordedDates=new Set(),next=[],mismatch=[];
 // The current published ordinary journals are authoritative for everyday spend from Dec 4 onward.
 for(const p of packets){
  const r=p?.record;
  if(!r||!DAY.test(r.date)||r.date<'2026-12-04'||recordedDates.has(r.date))continue;
  const e=r.expenses;
  if(!e||e.currency!=='CNY'||!Array.isArray(e.items)||!e.items.length)continue;
  let sum=0;
  const local=[];
  for(let i=0;i<e.items.length;i++){
   const x=e.items[i];
   if(typeof x?.name!=='string'||!Number.isFinite(x.amount))throw Error('日账明细格式有误');
   const amount=Math.round(x.amount*100);
   if(!amount)continue;
   const type=amount<0||x.type==='refund'?'refund':'expense';
   sum+=type==='refund'?-Math.abs(amount):Math.abs(amount);
   const note=x.name+(x.estimated||x.approx?!/约|估/.test(x.name)?'（约）':'':'');
   local.push({id:'journal-'+r.date+'-'+i,date:r.date,type,amount:Math.abs(amount),currency:'CNY',category:category(x.name),note:note.slice(0,300),scope:'personal'});
  }
  if(!local.length)continue;
  if(Number.isFinite(e.total)&&Math.round(e.total*100)!==sum)mismatch.push(r.date);
  recordedDates.add(r.date); next.push(...local);
 }
 // A date with verified journal lines replaces same-day legacy personal spend; never lose income,
 // savings, excluded/company records or days not covered in the ordinary journal.
 const newIds=new Set(next.map(e=>e.id));
 out.entries=[...out.entries.filter(e=>!newIds.has(e.id)&&!(recordedDates.has(e.date)&&e.scope==='personal'&&isExpense(e))),...next];
 if(recordedDates.size)out.coverage=addCoverage(out.coverage,'2026-12-04起按盐酸的小岛最新日记的实际花销明细同步'+(mismatch.length?'；原日小计与明细不一致，按明细合计：'+mismatch.join('、'):''));
 return validateLedger(out);
}
export function journalEntryNames(index){
 if(index?.version!==1||!Array.isArray(index.entries))throw Error('手帐日期索引格式有误');
 // Never fetch a weekly PLOG (its figures already aggregate daily entries).
 return [...new Set(index.entries.filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}\.json$/.test(x)&&x>='2026-12-04.json'))].sort();
}
