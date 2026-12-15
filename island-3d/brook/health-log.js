const KEY='brook-v1:life-log:v1'
const KINDS={
  food:{label:'饮食',icon:'🍴',field:'吃了什么',hint:'例如：晚饭·番茄鸡蛋汤'},
  water:{label:'饮水',icon:'💧',field:'喝了什么（可选）',hint:'例如：白水',unit:'毫升',max:10000},
  exercise:{label:'锻炼',icon:'👟',field:'做了什么运动',hint:'例如：坡走',unit:'分钟',max:1440},
}
function today(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(({type,value})=>[type,value]))
  return p.year+'-'+p.month+'-'+p.day
}
function validDay(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v}
function shift(day,n){return new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10)}
function node(tag,text,attrs={}){
  const el=document.createElement(tag)
  if(text)el.textContent=text
  for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val)
  return el
}
function button(s,fn,cls,label){
  const el=node('button',s,{type:'button'})
  if(cls)el.className=cls
  if(label)el.setAttribute('aria-label',label)
  el.addEventListener('click',fn)
  return el
}
function read(){
  const raw=localStorage.getItem(KEY)
  if(!raw)return []
  const data=JSON.parse(raw)
  if(!Array.isArray(data))throw Error('invalid life log')
  return data.filter(x=>x&&typeof x.id==='string'&&validDay(x.date)&&Object.hasOwn(KINDS,x.kind)&&typeof x.note==='string'
    &&(x.kind==='food'||Number.isInteger(x.amount)&&x.amount>0&&x.amount<=KINDS[x.kind].max))
}
const css=`
  .brook-life{--life-ink:#523a2a;--life-out:#e5c991;--life-green:#326958;color:var(--life-ink);display:grid;gap:12px;text-align:left;min-width:0;font-size:14px}
  .brook-life :where(p,ul,fieldset,h3){margin:0}
  .brook-life .life-date,.brook-life .life-tabs,.brook-life .life-actions,.brook-life .life-row-btns,.brook-life .life-presets{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .brook-life .life-date label{flex:1 1 122px;min-width:0}
  .brook-life .life-date input{width:100%;min-width:0}
  .brook-life input{box-sizing:border-box;border:1px solid #ccb48a;border-radius:9px;padding:8px;background:#fffdf4;color:var(--life-ink);font:inherit;font-size:16px;width:100%;min-height:40px}
  .brook-life button{width:auto;min-height:40px;padding:6px 10px;border:1px solid #dec795;border-radius:10px;background:#fff5d4;color:var(--life-ink);font:inherit;font-weight:650;cursor:pointer;margin:0}
  .brook-life button[disabled]{opacity:.46;cursor:default}
  .brook-life button[aria-pressed=true],.brook-life .life-save{background:var(--life-green);border-color:var(--life-green);color:#fffdf4}
  .brook-life :is(button,input):focus-visible{outline:2px solid #276758;outline-offset:2px}
  .brook-life .life-summary{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  .brook-life .life-summary div{background:#f7e8c2;border-radius:12px;padding:9px 5px;text-align:center;font-size:12px}
  .brook-life .life-summary strong{display:block;font-size:15px;margin-top:3px}
  .brook-life form{display:grid;gap:9px;padding:12px;background:#fffae6;border:1px dashed var(--life-out);border-radius:14px}
  .brook-life .life-field{display:grid;gap:4px}
  .brook-life .life-presets button,.brook-life .life-row-btns button{font-size:12px;padding-inline:7px}
  .brook-life .life-list{list-style:none;padding:0;display:grid;gap:5px}
  .brook-life .life-list li{display:flex;gap:8px;justify-content:space-between;align-items:center;background:#fff7dd;border-radius:10px;padding:6px 8px}
  .brook-life .life-list li span{overflow-wrap:anywhere;white-space:pre-wrap}
  .brook-life .life-row-btns{flex-shrink:0}
  .brook-life [hidden]{display:none!important}
  .brook-life .life-status,.brook-life .life-privacy{font-size:12px;color:#6b5845}
  .brook-life .life-status:empty{display:none}
  .brook-life .life-status[data-error=true]{color:#9e331e;font-weight:700}
  .brook-life .life-sr{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`

/** Mount a daily log into the existing game dialog body. No requests or server storage. */
export function mountHealthLog(body,{date,category='food'}={}){
  const todayDate=today()
  let day=validDay(date)&&date<=todayDate?date:todayDate,
    kind=Object.hasOwn(KINDS,category)?category:'food',editing=null,undo=null
  const root=node('section',null,{class:'brook-life','aria-label':'每日生活记录'})
  const style=node('style',css)
  const bar=node('div',null,{class:'life-date'})
  const dateWrap=node('label')
  dateWrap.append(node('span','要查看的日期',{class:'life-sr'}))
  const dateInput=node('input',null,{type:'date',max:todayDate})
  dateWrap.append(dateInput)
  const prev=button('‹',()=>goto(shift(day,-1)),null,'前一天')
  const next=button('›',()=>goto(shift(day,1)),null,'后一天')
  const backToday=button('今天',()=>goto(todayDate))
  bar.append(prev,dateWrap,next,backToday)
  dateInput.addEventListener('change',()=>{if(validDay(dateInput.value))goto(dateInput.value);else dateInput.value=day})

  const summary=node('div',null,{class:'life-summary','aria-label':'当天小计','aria-live':'polite'})
  const status=node('p',null,{class:'life-status',role:'status'})
  const tabs=node('div',null,{class:'life-tabs',role:'group','aria-label':'添加哪类记录'})
  const categories=Object.keys(KINDS).map(k=>{
    const entry=KINDS[k]
    const b=button(entry.icon+' '+entry.label,()=>{editing=null;kind=k;formUpdate(true);info('');note.focus()})
    tabs.append(b)
    return [k,b]
  })
  const form=node('form')
  const noteLabel=node('span')
  const note=node('input',null,{type:'text',maxlength:'240',autocomplete:'off'})
  const noteWrap=node('label',null,{class:'life-field'})
  noteWrap.append(noteLabel,note)
  const amountLabel=node('span')
  const amount=node('input',null,{type:'number',inputmode:'numeric',min:'1',step:'1'})
  const amountWrap=node('label',null,{class:'life-field'})
  amountWrap.append(amountLabel,amount)
  const presets=node('div',null,{class:'life-presets'})
  for(const n of [150,250,500])presets.append(button(n+' mL',()=>{amount.value=String(n);amount.focus()}))
  const save=node('button','添加',{type:'submit',class:'life-save'})
  const cancel=button('取消修改',()=>{editing=null;formUpdate(true);info('')})
  const actions=node('div',null,{class:'life-actions'})
  actions.append(save,cancel)
  form.append(tabs,noteWrap,amountWrap,presets,actions)
  form.addEventListener('submit',e=>{
    e.preventDefault()
    const memo=note.value.trim(), n=Number(amount.value)
    if(kind!=='water'&&!memo){info('先填一下内容。',true);note.focus();return}
    if(kind!=='food'&&(!Number.isInteger(n)||n<=0||n>KINDS[kind].max)){info('请填写有效的'+KINDS[kind].unit+'数。',true);amount.focus();return}
    const old=editing
    const row={id:old||globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),date:day,kind,note:memo,amount:kind==='food'?0:n}
    if(change(rows=>old?rows.map(r=>r.id===old?row:r):[...rows,row])){
      undo=null;editing=null;formUpdate(true);render();info(old?'已保存修改。':'已记下。');note.focus()
    }
  })
  const entries=node('section',null,{'aria-label':'当天记录'})
  const title=node('h3','当天记录')
  const list=node('ul',null,{class:'life-list'})
  const empty=node('p','这一天还没记。',{class:'life-privacy'})
  const restore=button('撤销删除',()=>{
    if(undo&&change(rows=>[...rows.slice(0,undo.index),undo.entry,...rows.slice(undo.index)])){
      undo=null;render();info('已恢复记录。')
    }
  })
  entries.append(title,list,empty,restore)
  const privacy=node('p','只保存在当前浏览器，不会上传或跨设备同步。',{class:'life-privacy'})
  root.append(style,bar,summary,form,status,entries,privacy)
  body.append(root)
  function info(s,err=false){status.textContent=s;status.dataset.error=String(err)}
  function load(){try{return read()}catch{return null}}
  function change(fn){
    const rows=load()
    if(!rows){info('读不到此浏览器的记录，未覆盖原数据。',true);return false}
    try{localStorage.setItem(KEY,JSON.stringify(fn(rows)));return true}
    catch{info('没能存下，请检查浏览器的存储权限或空间。',true);return false}
  }
  function goto(d){
    if(!validDay(d)||d>todayDate){dateInput.value=day;return}
    day=d;editing=null;undo=null;info('');formUpdate(true);render()
  }
  function formUpdate(reset){
    const def=KINDS[kind]
    for(const [key,b] of categories)b.setAttribute('aria-pressed',String(kind===key))
    noteLabel.textContent=def.field;note.placeholder=def.hint;note.required=kind!=='water'
    amountWrap.hidden=!def.unit;amount.required=Boolean(def.unit)
    if(def.unit){amount.max=String(def.max);amountLabel.textContent='数量（'+def.unit+'）'}
    presets.hidden=kind!=='water'
    save.textContent=editing?'保存修改':'记下来';cancel.hidden=!editing
    if(reset){note.value='';amount.value=''}
  }
  function render(){
    dateInput.value=day;next.disabled=backToday.disabled=day===todayDate
    restore.hidden=!undo
    const rows=load()
    if(!rows)info('浏览器里的生活记录暂时读不到。',true)
    const data=(rows||[]).filter(r=>r.date===day)
    summary.replaceChildren(...Object.entries({
      '饮食':data.filter(r=>r.kind==='food').length+' 条',
      '饮水':data.filter(r=>r.kind==='water').reduce((n,r)=>n+r.amount,0)+' mL',
      '锻炼':data.filter(r=>r.kind==='exercise').reduce((n,r)=>n+r.amount,0)+' 分钟',
    }).map(([label,val])=>{const item=node('div',label);item.append(node('strong',val));return item}))
    empty.hidden=Boolean(data.length)
    list.replaceChildren(...data.map(r=>{
      const row=node('li')
      const content=(r.note?r.note+(r.kind==='food'?'':' · '):'')+(r.kind==='food'?'':r.amount+(r.kind==='water'?' mL':' 分钟'))
      row.append(node('span',KINDS[r.kind].icon+' '+content))
      const controls=node('div',null,{class:'life-row-btns'})
      const edit=button('修改',()=>{
        editing=r.id;kind=r.kind;formUpdate(false);note.value=r.note;amount.value=r.kind==='food'?'':String(r.amount)
        info('正在修改这条记录。');note.focus()
      },null,'修改 '+content)
      const remove=button('删除',()=>{
        if(change(values=>{undo={index:values.findIndex(v=>v.id===r.id),entry:r};return values.filter(v=>v.id!==r.id)})){
          if(editing===r.id){editing=null;formUpdate(true)}
          render();info('已删除，可撤销。');restore.focus()
        }else{undo=null;restore.hidden=true}
      },null,'删除 '+content)
      controls.append(edit,remove);row.append(controls)
      return row
    }))
  }
  formUpdate(true);render()
  return ()=>root.remove()
}
