import * as T from 'three'
import {group,oval,box,lathe,line,pipe,pack,cream} from './studio.js'
const localSnow='brook-v1:snow-building'
const ymd=/^\d{4}-\d{2}-\d{2}$/
const kinds=new Set(['milk-tea','birthday','bear','cocoa','snowfriend','guest'])
const initialPublic=Object.freeze({'2026-12-15':['milk-tea']})
function getStorage(){try{return globalThis.localStorage}catch{return null}}
function snowStore(storage){
  try { const d=JSON.parse(storage?.getItem(localSnow)||'{}');return d&&Object.getPrototypeOf(d)===Object.prototype?d:{} }catch{return {}}
}
export function dailyDecor({storage=getStorage(),fetcher=globalThis.fetch,onUpdate=()=>{}, clock=()=>Date.now()}={}){
  let publicDays=initialPublic,privateDays={},privateNotes={}, day=''
  const steps=snowStore(storage)
  function filter(data){
    if(!data||Object.getPrototypeOf(data)!==Object.prototype)return {}
    return Object.fromEntries(Object.entries(data).filter(([d,a])=>ymd.test(d)&&Array.isArray(a))
      .slice(-500).map(([d,a])=>[d,[...new Set(a.filter(k=>kinds.has(k)))]]))
  }
  function theme(){return {
    key:day,milkTea:events().includes('milk-tea'),birthday:events().includes('birthday'),snowFriend:events().includes('snowfriend'),guest:events().includes('guest'),
    christmas:day.slice(5)>='12-20'&&day.slice(5)<='12-26', army:day.slice(5)==='08-01'
  }}
  function events(){return [...new Set([...(publicDays[day]||[]),...(privateDays[day]||[])])]}
  function setDate(next){if(!ymd.test(next)||next===day)return;day=next;onUpdate(theme())}
  function snowStep(){return Number.isInteger(steps[day])?Math.min(3,Math.max(0,steps[day])):0}
  function addSnow(){
    if(!day||snowStep()>=3)return snowStep()
    const step=snowStep()+1
    steps[day]=step
    try{storage?.setItem(localSnow,JSON.stringify(Object.fromEntries(Object.entries(steps).sort().slice(-500))))}catch{}
    return step
  }
  let last=0
  async function refresh(){
    const now=clock()
    if(now-last<90_000)return
    last=now
    try{
      const url=new URL('daily-memories.json',import.meta.url)
      url.searchParams.set('v',String(Math.floor(now/300_000)))
      const r=await fetcher(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(6000)})
      if(!r.ok)return
      const d=await r.json()
      if(d?.v===1){publicDays={...initialPublic,...filter(d.days)};onUpdate(theme())}
    }catch{}
  }
  return {setDate,theme,snowStep,addSnow,refresh,
    privateDays(d,notes={}){
      privateDays=filter(d)
      privateNotes=Object.fromEntries(Object.entries(notes&&typeof notes==='object'?notes:{})
        .filter(([date,entries])=>ymd.test(date)&&entries&&typeof entries==='object')
        .slice(-500).map(([date,entries])=>[date,Object.fromEntries(Object.entries(entries)
          .filter(([kind,entry])=>kinds.has(kind)&&typeof entry==='string').map(([kind,entry])=>[kind,entry.trim().slice(0,170)]))]))
      onUpdate(theme())
    },
    note:kind=>kinds.has(kind)?privateNotes[day]?.[kind]||'':'',
  }
}
export function snowBuilder(out,x,z){
  const work=group(out,x,0,z), target=new T.Mesh(new T.BoxGeometry(1.25,1.8,1.20),new T.MeshBasicMaterial())
  target.visible=false;target.position.set(0,.58,0);work.add(target)
  const seed=group(work), base=group(work), head=group(work), details=group(work)
  oval(seed,0xe6f4ff,.26,.083,.14,.27,.138,.228,18)
  oval(seed,0xf2fbff,-.13,.072,.20,.22,.105,.173,18)
  oval(seed,0xeaf4fb,-.20,.07,-.194,.252,.095,.19,18)
  oval(base,0xf3faff,0,.443,0,.495,.455,.455,25)
  oval(base,0xfbfaff,0,.951,0,.352,.34,.329,23)
  oval(head,0xf4faff,0,1.397,.021,.287,.306,.266,23)
  for(const i of [-1,1]){
    oval(details,0x41342d,i*.092,1.467,.268,.025,.025,.022,12)
    oval(details,0xf69d9a,i*.148,1.395,.241,.031,.021,.013,11)
    line(details,0x845a41,[[i*.282,.997,0],[i*.49,1.062,.028],[i*.656,1.243,.071]],.026,12,7)
    line(details,0x845a41,[[i*.52,1.112,.041],[i*.682,1.136,.205]],.015,8,6)
  }
  pipe(details,0xee883e,[0,1.402,.239],[.016,1.389,.435],.055,.007,12)
  for(let i=0;i<5;i++){const a=(i-2)*.13;oval(details,0x514544,a*.55,1.346+Math.abs(i-2)*.010,.273-Math.abs(i-2)*.014,.013,.013,.012,10)}
  for(const [y,d] of [[1.016,.334],[.884,.326],[.74,.301]])oval(details,0x415761,0,y,d,.036,.038,.023,12)
  lathe(details,0xb94150,0,1.125,.008,[[.261,0],[.285,.026],[.274,.1],[.25,.114]],24)
  box(details,0xdd6474,-.145,1.018,.225,.137,.286,.057,.024).rotation.z=-.32
  box(details,cream,-.178,.902,.244,.128,.035,.062,.006).rotation.z=-.32
  lathe(details,0x42616c,0,1.609,.022,[[0,0],[.299,.017],[.307,.048],[.213,.078],[.191,.288],[.077,.329],[0,.329]],24)
  lathe(details,0xacccba,0,1.661,.021,[[.216,0],[.209,.07]],24)
  for(const o of [seed,base,head,details])pack(o,false)
  let bounce=0, shown=0
  return {model:work,target,key:'snow-build',name:'堆雪人',door:{x:x+.7,z:z+.65},alternate:[{x:x+.94,z},{x,z:z+.98}],
    show(on,n){
      work.visible=on
      shown=n
      seed.visible=n===0;base.visible=n>0;head.visible=n>=2;details.visible=n>=3
      this.name=['滚个雪球','给雪人放上脑袋','给雪人戴帽子','拍拍雪人'][n]
    },
    bounce(){bounce=1},
    update(dt,y){
      work.position.y=y
      bounce=Math.max(0,bounce-dt*2.8)
      const p=shown===3?details:shown===2?head:shown===1?base:seed
      p.position.y=.12*bounce*Math.sin((1-bounce)*3.14)
    },
    stepCount:()=>shown,
  }
}
