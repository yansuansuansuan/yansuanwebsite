// Wuhan city centre only. This feature never reads the visitor's location.
const LAT = 30.59, LON = 114.31, ZONE = 'Asia/Shanghai'
const REFRESH = 15 * 60_000
const MAX_AGE = 90 * 60_000
const STORAGE = 'brook-wuhan-weather-v1'
const API = 'https://api.open-meteo.com/v1/forecast?latitude=30.59&longitude=114.31&current=weather_code,temperature_2m&daily=sunrise,sunset&timezone=Asia%2FShanghai&timeformat=unixtime&forecast_days=2'
const formatter = new Intl.DateTimeFormat('en-GB', {timeZone: ZONE, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'})
const pad = n => String(n).padStart(2,'0')
const clamp = (x,min,max) => Math.max(min,Math.min(max,x))

export function wuhanTime(now = new Date()) {
  const p = Object.fromEntries(formatter.formatToParts(now).map(({type,value}) => [type,value]))
  const year=+p.year, month=+p.month, day=+p.day
  return { key:p.year+'-'+p.month+'-'+p.day, month, day, minute:+p.hour*60 + +p.minute,
    hm:p.hour+':'+p.minute, year, weekday:'日一二三四五六'[new Date(Date.UTC(year,month-1,day)).getUTCDay()] }
}

// Approximate astronomical civil sunrise/sunset for the fixed city if the service is unavailable.
export function localSun(local) {
  const yday = (Date.UTC(local.year,local.month-1,local.day)-Date.UTC(local.year,0,0))/86_400_000
  const g=2*Math.PI/365*(yday-1), c=Math.cos, s=Math.sin, r=Math.PI/180
  const e=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g))
  const dec=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g)
  const ha=Math.acos(clamp((c(90.833*r)/(c(LAT*r)*c(dec)))-Math.tan(LAT*r)*Math.tan(dec),-1,1))/r
  const noon=720-4*LON-e+480
  return {rise:noon-4*ha,set:noon+4*ha}
}
export function phaseAt(minute,{rise,set}) {
  const dawn = minute >= rise-30 && minute < rise+30
  const sunset = minute >= set-35 && minute < set+30
  if(dawn) return 'dawn'
  if(sunset) return 'sunset'
  return minute < rise || minute >= set ? 'night' : 'day'
}
export function classify(code) {
  if(code===0) return ['clear','晴']
  if(code===1 || code===2) return ['cloud','多云']
  if(code===3) return ['cloud','阴']
  if(code===45 || code===48) return ['fog','雾']
  if([71,73,75,77,85,86].includes(code)) return ['snow','雪']
  if([95,96,99].includes(code)) return ['storm','雷雨']
  if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return ['rain','雨']
  return null
}
export function parseWeather(json, now = new Date()) {
  const current=json?.current, t=current?.time, info=classify(current?.weather_code)
  const age=now.getTime()-t*1000
  if(!Number.isFinite(t)||age>MAX_AGE||age< -20*60_000||!info) return null
  const key=wuhanTime(now).key
  if(wuhanTime(new Date(t*1000)).key!==key) return null
  const daily=json.daily
  const i=Array.isArray(daily?.sunrise) ? daily.sunrise.findIndex(x=>Number.isFinite(x)&&wuhanTime(new Date(x*1000)).key===key) : -1
  const sun=i>=0&&Number.isFinite(daily.sunset?.[i]) ? {rise:wuhanTime(new Date(daily.sunrise[i]*1000)).minute,set:wuhanTime(new Date(daily.sunset[i]*1000)).minute}:null
  return {kind:info[0],label:info[1],temperature:Number.isFinite(current.temperature_2m)?Math.round(current.temperature_2m):null,sun,t}
}
export function readSnapshot(json, key) {
  if(json?.date!==key) return null
  const map={snow:['snow','雪'],rain:['rain','雨'],storm:['storm','雷雨'],fog:['fog','雾'],cloud:['cloud','多云'],overcast:['cloud','阴'],clear:['clear','晴']}
  return typeof json.weather==='string' && Object.hasOwn(map,json.weather) ? {kind:map[json.weather][0],label:map[json.weather][1]}:null
}

export function startWuhanSync(onUpdate, {
  clock=()=>new Date(), fetcher=globalThis.fetch, page=document, storage,
  timer=setInterval, fallbackBase=new URL('../../room-data/days/',import.meta.url),
}={}) {
  if(!storage)try{storage=globalThis.localStorage}catch{}
  let livePayload, snapshot=null, requestedKey='', attempt=0, busy=false, preview=null
  try { livePayload=JSON.parse(storage.getItem(STORAGE)||'null') } catch {}
  function state() {
    const now=clock(), local=wuhanTime(now), live=parseWeather(livePayload,now)
    const recorded=snapshot?.key===local.key?snapshot.value:null
    const phase=phaseAt(local.minute,live?.sun||localSun(local))
    return {local,phase:preview||phase,preview:!!preview,night:(preview||phase)==='night',
      weather:live||recorded,source:live?'live':recorded?'snapshot':'unknown'}
  }
  const emit=()=>onUpdate(state())
  async function json(url, options) {
    const r=await fetcher(url,{...options,signal:AbortSignal.timeout(6500)})
    if(!r.ok) return null
    return r.json()
  }
  async function refresh() {
    const now=clock(), {key}=wuhanTime(now)
    if(busy || (requestedKey===key && now.getTime()-attempt < REFRESH))return
    busy=true;requestedKey=key;attempt=now.getTime()
    const snapshotTask=json(new URL(key+'.json',fallbackBase),{cache:'no-cache',credentials:'same-origin'}).then(p=>{
      if(wuhanTime(clock()).key===key){snapshot={key,value:readSnapshot(p,key)};emit()}
    }).catch(()=>{})
    const liveTask=json(API,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(p=>{
      if(parseWeather(p,clock())){livePayload=p;try{storage.setItem(STORAGE,JSON.stringify(p))}catch{};emit()}
    }).catch(()=>{})
    try {await Promise.all([snapshotTask,liveTask])} finally {busy=false}
  }
  const tick=()=>{emit();if(!page.hidden)void refresh()}
  page.addEventListener('visibilitychange',()=>{if(!page.hidden)tick()})
  timer(tick,15_000)
  tick()
  return {preview(){const s=state();preview=preview?null:(s.night?'day':'night');emit()}}
}
