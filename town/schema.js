import { assertNoSecrets } from '../journal/private-data.js';
export const categories=Object.freeze({life:'生活回忆',finance:'个人财务',learning:'学习与阅读',health:'健康记录',travel:'旅行足迹',shopping:'购物体验',ideas:'想法与对话',plans:'待办与纪念日'});
export const opaque=/^[0-9a-f]{32}$/;
const isObject=x=>x&&typeof x==='object'&&!Array.isArray(x);
const check=(v,msg)=>{if(!v)throw new Error(msg)};
const str=(v,n)=>typeof v==='string'&&v.trim()&&v.length<=n;
export function validateIndex(v){check(isObject(v)&&v.version===1&&isObject(v.entries),'档案索引格式错误');let e=Object.entries(v.entries);check(e.length<=20000&&e.every(([k,r])=>opaque.test(k)&&opaque.test(r))&&new Set(e.map(x=>x[1])).size===e.length,'档案索引无效');return e}
export function validateRecord(v){
 check(isObject(v)&&v.version===1,'记录版本无效');
 check(Object.keys(v).every(k=>['version','id','date','category','title','body','source','status','amount','tags'].includes(k)),'记录包含未知字段');
 assertNoSecrets(v);
 check(typeof v.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v.id),'记录 ID 无效');
 check(typeof v.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.date)&&!isNaN(Date.parse(v.date))&&new Date(v.date+'T00:00:00Z').toISOString().slice(0,10)===v.date,'日期无效');
 check(Object.hasOwn(categories,v.category),'类别无效');check(str(v.title,160)&&str(v.body,12000),'标题或内容无效');
 check(['dot-chat','user-note','journal-import'].includes(v.source),'来源无效');
 check(['confirmed','planned','uncertain'].includes(v.status),'状态无效');
 if(v.amount!==undefined){check(v.category==='finance'&&isObject(v.amount)&&Object.keys(v.amount).every(k=>['value','currency','kind'].includes(k))&&Number.isFinite(v.amount.value)&&v.amount.value>=0&&v.amount.value<=1e10&&['CNY','HKD','JPY','USD','EUR','GBP','OTHER'].includes(v.amount.currency)&&['expense','income','saving'].includes(v.amount.kind),'金额无效')}
 if(v.tags!==undefined)check(Array.isArray(v.tags)&&v.tags.length<=10&&v.tags.every(t=>str(t,32)),'标签无效');
 return {version:1,id:v.id,date:v.date,category:v.category,title:v.title.trim(),body:v.body.trim(),source:v.source,status:v.status,...(v.amount?{amount:v.amount}:{}),...(v.tags?{tags:v.tags}:{} )}
}
