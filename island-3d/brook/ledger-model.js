// Dot is the source of truth; all monetary values are integer minor units.
export const types=['expense','income','refund','transfer'];
const currency=/^[A-Z]{3}$/, date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const text=(s,n)=>typeof s==='string'&&s.length<=n, money=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e10;
export const labels={expense:'支出',income:'收入',refund:'退款',transfer:'转账'};
export function validateLedger(d){
 const ok=(v,msg)=>{if(!v)throw Error(msg||'账本格式无效')};
 ok(d?.version===1&&typeof d.updatedAt==='string'&&Number.isFinite(Date.parse(d.updatedAt))&&Array.isArray(d.entries)&&d.entries.length<=50000,'账本版本或更新时间无效');
 const ids=new Set();
 for(const e of d.entries){ok(text(e.id,100)&&e.id.length&&!ids.has(e.id)&&date(e.date)&&types.includes(e.type)&&['CNY','USD','HKD','JPY','KRW','EUR','GBP'].includes(e.currency)&&money(e.amount)&&e.amount>0&&text(e.category,60)&&text(e.note,300)&&['personal','company','excluded'].includes(e.scope)&&(!e.saving||['fixed','reserve','fixed-out','reserve-out'].includes(e.saving)&&e.type==='transfer'&&e.scope==='personal'&&e.currency==='CNY'),'存在无效或重复账单');ids.add(e.id)}
 ok(d.budgets&&typeof d.budgets==='object'&&!Array.isArray(d.budgets));for(const [m,b] of Object.entries(d.budgets)){ok(/^\d{4}-(0[1-9]|1[0-2])$/.test(m)&&b&&['living','fixed','reserve'].every(k=>money(b[k])),'预算格式无效')}
 ok(d.coverage===undefined||text(d.coverage,300),'记录范围无效');return d;
}
export function totals(entries,prefix){
 const groups=Object.create(null),cat=Object.create(null);let fixed=0,reserve=0,days=new Set();
 for(const e of entries){if(e.scope!=='personal'||!e.date.startsWith(prefix))continue;days.add(e.date);const t=groups[e.currency]??(groups[e.currency]={income:0,expense:0,refund:0});if(e.type==='transfer'){if(e.currency==='CNY'){if(e.saving==='fixed')fixed+=e.amount;if(e.saving==='fixed-out')fixed-=e.amount;if(e.saving==='reserve')reserve+=e.amount;if(e.saving==='reserve-out')reserve-=e.amount}continue}
 t[e.type]+=e.amount;if(e.currency==='CNY'&&(e.type==='expense'||e.type==='refund'))cat[e.category]=(cat[e.category]||0)+(e.type==='expense'?e.amount:-e.amount)}
 return {groups,cat,fixed,reserve,days:days.size};
}
export function formatMoney(n,c='CNY'){return new Intl.NumberFormat('zh-CN',{style:'currency',currency:c}).format(n/(c==='JPY'||c==='KRW'?1:100))}
