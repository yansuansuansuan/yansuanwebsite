// Wuhan is the neutral default until optional browser location is available.
export const WUHAN = Object.freeze({id:'wuhan',name:'武汉',lat:30.59,lon:114.31,zone:'Asia/Shanghai',region:'湖北'})
const REFRESH = 15 * 60_000
const MAX_AGE = 90 * 60_000
const STORAGE = 'brook-wuhan-weather-v1'
export function forecastUrl(city) {
  const p=new URLSearchParams({latitude:city.lat,longitude:city.lon,current:'weather_code,temperature_2m,rain,showers,snowfall,snow_depth,cloud_cover',hourly:'snow_depth',daily:'sunrise,sunset',timezone:city.autoZone?'auto':city.zone,timeformat:'unixtime',forecast_days:2})
  return 'https://api.open-meteo.com/v1/forecast?'+p
}
const formatters=new Map()
function formatter(zone){
  if(!formatters.has(zone))formatters.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}))
  return formatters.get(zone)
}
const pad = n => String(n).padStart(2,'0')
const clamp = (x,min,max) => Math.max(min,Math.min(max,x))

export function cityTime(now = new Date(), city=WUHAN) {
  const p = Object.fromEntries(formatter(city.zone).formatToParts(now).map(({type,value}) => [type,value]))
  const year=+p.year, month=+p.month, day=+p.day
  return { key:p.year+'-'+p.month+'-'+p.day, month, day, minute:+p.hour*60 + +p.minute,
    hm:p.hour+':'+p.minute, year, offset:(Date.UTC(year,month-1,day,+p.hour,+p.minute)-Math.floor(now.getTime()/60_000)*60_000)/60_000, weekday:'日一二三四五六'[new Date(Date.UTC(year,month-1,day)).getUTCDay()] }
}

export const wuhanTime=now=>cityTime(now,WUHAN)

// Astronomical fallback for the chosen city if the forecast service cannot be reached.
export function localSun(local, city=WUHAN) {
  const yday = (Date.UTC(local.year,local.month-1,local.day)-Date.UTC(local.year,0,0))/86_400_000
  const g=2*Math.PI/365*(yday-1), c=Math.cos, s=Math.sin, r=Math.PI/180
  const e=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g))
  const dec=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g)
  const ratio=c(90.833*r)/(c(city.lat*r)*c(dec))-Math.tan(city.lat*r)*Math.tan(dec)
  if(ratio>=1)return {polar:'night'}
  if(ratio<=-1)return {polar:'day'}
  const ha=Math.acos(ratio)/r, noon=720-4*city.lon-e+local.offset
  return {rise:noon-4*ha,set:noon+4*ha}
}
export function phaseAt(minute,{rise,set,polar}) {
  if(polar)return polar
  // Normalize midnight crossings without clipping phases at local midnight.
  const distance=(a,b)=>((a-b+2160)%1440)-720
  const dr=distance(minute,rise), ds=distance(minute,set)
  const afterRise=((minute-rise)%1440+1440)%1440, duration=((set-rise)%1440+1440)%1440
  const dawn = dr>=-30&&dr<30
  const sunset = ds>=-35&&ds<30
  if(dawn) return 'dawn'
  if(sunset) return 'sunset'
  if(afterRise>=duration)return 'night'
  const sinceNoon=afterRise-duration/2
  return Math.abs(sinceNoon)<=45?'noon':sinceNoon<0?'morning':'afternoon'
}
export const PHASE_LABELS={dawn:'日出',morning:'上午',noon:'正午',afternoon:'下午',sunset:'日落',night:'夜晚',day:'白天'}
export function solarLook(local, city, sun, phase){
  if(sun.polar)return sun.polar==='night'?{x:0,y:12,z:8,daylight:0,warmth:0,elevation:-10}:{x:0,y:10,z:16,daylight:.8,warmth:.16,elevation:25}
  const d=(((sun.set-sun.rise)%1440)+1440)%1440, noon=(sun.rise+d/2)%1440
  const hour=(((local.minute-noon+2160)%1440)-720)*Math.PI/720
  const yearDay=(Date.UTC(local.year,local.month-1,local.day)-Date.UTC(local.year,0,0))/86_400_000
  const decl=.409*Math.sin(2*Math.PI*(yearDay-81)/365), lat=city.lat*Math.PI/180
  const east=-Math.cos(decl)*Math.sin(hour)
  const north=Math.cos(lat)*Math.sin(decl)-Math.sin(lat)*Math.cos(decl)*Math.cos(hour)
  const up=clamp(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(hour),-1,1)
  const elevation=Math.asin(up)*180/Math.PI
  const transition=(lo,hi,v)=>{const t=clamp((v-lo)/(hi-lo),0,1);return t*t*(3-2*t)}
  const daylight=phase==='night'?0:transition(-8,21,elevation)
  const warmth=phase==='night'?0:(1-transition(2,29,elevation))*transition(-12,2,elevation)
  return {x:-east*19,y:Math.max(3.6,up*27),z:-north*19+(city.lat>=0?2:-2),daylight,warmth,elevation}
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
export function precipitationLevel(code) {
  if([65,67,75,82,86,96,99].includes(code))return 'heavy'
  if([55,57,63,73,81,95].includes(code))return 'medium'
  if([51,53,56,61,66,71,77,80,85].includes(code))return 'light'
  return null
}
export function snowCover(metres){
  if(!Number.isFinite(metres)||metres<0)return {depth:null,cover:'unknown'}
  const depth=Math.round(metres*100)
  return {depth,cover:depth>=10?'deep':depth>=3?'settled':depth>=1?'dusting':'none'}
}
export function parseWeather(json, now = new Date(), city=WUHAN) {
  const current=json?.current, t=current?.time, info=classify(current?.weather_code)
  const age=now.getTime()-t*1000
  if(!Number.isFinite(t)||age>MAX_AGE||age< -20*60_000||!info) return null
  const local=cityTime(now,city), from=t=>cityTime(new Date(t*1000),city)
  if(from(t).key!==local.key) return null
  const daily=json.daily, code=current.weather_code
  const i=Array.isArray(daily?.sunrise) ? daily.sunrise.findIndex(x=>Number.isFinite(x)&&from(x).key===local.key) : -1
  const sun=i>=0&&Number.isFinite(daily.sunset?.[i]) && daily.sunset[i]>daily.sunrise[i] ? {rise:from(daily.sunrise[i]).minute,set:from(daily.sunset[i]).minute}:null
  let depth=current.snow_depth
  if(!Number.isFinite(depth)){
    const times=json.hourly?.time
    const index=Array.isArray(times)?times.findLastIndex(i=>Number.isFinite(i)&&i<=t&&t-i<3600):-1
    depth=index>=0?json.hourly.snow_depth?.[index]:null
  }
  const strength=precipitationLevel(code), prefix={light:'小',medium:'中',heavy:'大'}[strength]
  return {kind:info[0],label:prefix&&['rain','snow'].includes(info[0])?prefix+info[1]:info[1],
    temperature:Number.isFinite(current.temperature_2m)?Math.round(current.temperature_2m):null,
    sun,t,strength,cloud:Number.isFinite(current.cloud_cover)?clamp(current.cloud_cover/100,0,1):null,...snowCover(depth)}
}
export function readSnapshot(json, key) {
  if(json?.date!==key) return null
  const map={snow:['snow','雪'],rain:['rain','雨'],storm:['storm','雷雨'],fog:['fog','雾'],cloud:['cloud','多云'],overcast:['cloud','阴'],clear:['clear','晴']}
  return typeof json.weather==='string' && Object.hasOwn(map,json.weather) ? {kind:map[json.weather][0],label:map[json.weather][1]}:null
}


const CITY_KEY='brook-weather-city-v1'
const TRIP_KEY='brook-weather-trip-v1'
const saved = [
 ['beijing','北京',39.90,116.40,'Asia/Shanghai','中国','Beijing'],
 ['shanghai','上海',31.23,121.47,'Asia/Shanghai','中国','Shanghai'],
 ['chengdu','成都',30.66,104.07,'Asia/Shanghai','四川','Chengdu'],
 ['hangzhou','杭州',30.27,120.15,'Asia/Shanghai','浙江','Hangzhou'],
 ['guangzhou','广州',23.13,113.26,'Asia/Shanghai','广东','Guangzhou'],
 ['shenzhen','深圳',22.54,114.06,'Asia/Shanghai','广东','Shenzhen'],
 ['chongqing','重庆',29.56,106.55,'Asia/Shanghai','中国','Chongqing'],
 ['xian','西安',34.27,108.95,'Asia/Shanghai','陕西','Xian'],
 ['dali','大理',25.60,100.27,'Asia/Shanghai','云南','Dali'],
 ['sanya','三亚',18.25,109.51,'Asia/Shanghai','海南','Sanya'],
 ['harbin','哈尔滨',45.75,126.64,'Asia/Shanghai','黑龙江','Harbin'],
 ['hongkong','香港',22.28,114.16,'Asia/Hong_Kong','中国','Hong Kong'],
 ['macau','澳门',22.20,113.55,'Asia/Macau','中国','Macau'],
 ['tokyo','东京',35.68,139.69,'Asia/Tokyo','日本','Tokyo 東京'],
 ['osaka','大阪',34.69,135.50,'Asia/Tokyo','日本','Osaka'],
 ['sapporo','札幌',43.06,141.35,'Asia/Tokyo','日本','Sapporo'],
 ['seoul','首尔',37.56,126.98,'Asia/Seoul','韩国','Seoul'],
 ['bangkok','曼谷',13.76,100.50,'Asia/Bangkok','泰国','Bangkok'],
 ['singapore','新加坡',1.35,103.82,'Asia/Singapore','新加坡','Singapore'],
 ['reykjavik','雷克雅未克',64.15,-21.94,'Atlantic/Reykjavik','冰岛','Reykjavik 冰岛'],
 ['london','伦敦',51.51,-0.13,'Europe/London','英国','London'],
 ['paris','巴黎',48.86,2.35,'Europe/Paris','法国','Paris'],
 ['rome','罗马',41.90,12.50,'Europe/Rome','意大利','Rome Roma'],
 ['amsterdam','阿姆斯特丹',52.37,4.90,'Europe/Amsterdam','荷兰','Amsterdam'],
 ['sydney','悉尼',-33.87,151.21,'Australia/Sydney','澳大利亚','Sydney'],
 ['newyork','纽约',40.71,-74.01,'America/New_York','美国','New York'],
 ['losangeles','洛杉矶',34.05,-118.24,'America/Los_Angeles','美国','Los Angeles']
].map(([id,name,lat,lon,zone,region,aliases])=>({id,name,lat,lon,zone,region,aliases}))
const quick=[{...WUHAN,aliases:'Wuhan'},...saved]
const clean = q => String(q||'').trim().replace(/市$/u,'').normalize('NFKD').replace(/\p{Mark}/gu,'').toLowerCase()
function normalizeCity(v){
  if(!v||typeof v.id!=='string'||!/^[-a-z0-9]{1,40}$/i.test(v.id)||typeof v.name!=='string'||!v.name.trim()||
    !Number.isFinite(v.lat)||Math.abs(v.lat)>=90||!Number.isFinite(v.lon)||Math.abs(v.lon)>180||typeof v.zone!=='string')return null
  try {formatter(v.zone)}catch{return null}
  return {id:v.id,name:v.name.trim().slice(0,48),lat:+v.lat.toFixed(2),lon:+v.lon.toFixed(2),zone:v.zone,autoZone:v.autoZone===true,region:typeof v.region==='string'?v.region.slice(0,64):''}
}
export function nearbyCity(lat,lon){
  const rad=Math.PI/180
  const distance=c=>Math.hypot(c.lat-lat,(c.lon-lon)*Math.cos(lat*rad))
  const closest=quick.reduce((a,c)=>distance(c)<distance(a)?c:a,quick[0])
  return distance(closest)<(closest.id==='wuhan'?.6:.46)?normalizeCity(closest):null
}
export function quickCities(query=''){
  const q=clean(query)
  if(!q)return quick.filter(x=>['wuhan','beijing','shanghai','chengdu','hongkong','tokyo','reykjavik'].includes(x.id)).map(normalizeCity)
  return quick.filter(x=>[x.name,x.aliases].some(s=>clean(s).includes(q))).map(normalizeCity)
}
export function readTravelLink(hash, now=Date.now()){
  const params=new URLSearchParams(String(hash).replace(/^#/,''))
  if(!params.has('weather-trip'))return null
  try{
    const data=JSON.parse(params.get('weather-trip'))
    const city=normalizeCity(data.city), until=data.until
    if(!city||!Number.isSafeInteger(until)||until<=now||until>now+45*86_400_000)return null
    return {city,until}
  }catch{return null}
}
export async function searchCities(query,fetcher=globalThis.fetch){
  const name=String(query).trim().slice(0,80)
  const local=quickCities(name)
  if(name.length<2 || local.length)return local
  const url='https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name,language:'zh',count:'8'})
  const response=await fetcher(url,{signal:AbortSignal.timeout(6000),credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw Error('city-search-unavailable')
  const data=await response.json()
  return (Array.isArray(data.results)?data.results:[]).slice(0,8).map(v=>normalizeCity({
    id:'city-'+v.id,name:v.name,lat:v.latitude,lon:v.longitude,zone:v.timezone,
    region:[v.admin1,v.country].filter((s,i,a)=>s&&a.indexOf(s)===i&&s!==v.name).join(' · ')
  })).filter(Boolean)
}
export function startWuhanSync(onUpdate, {
  clock=()=>new Date(),fetcher=globalThis.fetch,page=document,storage,
  timer=setInterval,fallbackBase=new URL('../../room-data/days/',import.meta.url),
  location=globalThis.location, history=globalThis.history, automatic=false,
}={}){
  if(!storage)try{storage=globalThis.localStorage}catch{}
  let city=WUHAN,livePayload,snapshot=null,lastKey='',attempt=0,busy=false,preview=null,generation=0,tripUntil=0,located=false
  if(!automatic)try{city=normalizeCity(JSON.parse(storage.getItem(CITY_KEY)||'null'))||WUHAN}catch{}
  const hash=location?.hash||'', trip=readTravelLink(hash,clock().getTime())
  let previousTrip
  try{previousTrip=JSON.parse(storage.getItem(TRIP_KEY)||'null')}catch{}
  if(!automatic&&trip){
    city=trip.city;tripUntil=trip.until
    try{storage.setItem(TRIP_KEY,JSON.stringify(trip))}catch{}
  }else if(!automatic&&previousTrip?.until>clock().getTime()){
    city=normalizeCity(previousTrip.city)||city
    if(city.id!=='wuhan')tripUntil=previousTrip.until
  }else if(!automatic&&previousTrip){
    city=WUHAN
    try{storage.removeItem(TRIP_KEY);storage.removeItem(CITY_KEY)}catch{}
  }
  if(new URLSearchParams(hash.replace(/^#/,'')).has('weather-trip')){
    try {const safe=new URL(location.href);safe.hash='';history.replaceState(null,'',safe.href)}catch{}
  }
  const cacheKey=()=>STORAGE+':'+city.id+':'+city.lat+','+city.lon
  function loadCache(){
    try{
      livePayload=JSON.parse(storage.getItem(cacheKey())||'null')
      if(city.autoZone&&livePayload?.timezone)city=normalizeCity({...city,zone:livePayload.timezone})||city
    }catch{livePayload=null}
  }
  loadCache()
  function state(){
    const now=clock(),local=cityTime(now,city),live=parseWeather(livePayload,now,city)
    const recorded=city.id==='wuhan'&&snapshot?.key===local.key?snapshot.value:null
    const sun=live?.sun||localSun(local,city), actualPhase=phaseAt(local.minute,sun)
    const look=solarLook(local,city,sun,actualPhase)
    return {city,located,local,actualPhase,phase:preview||actualPhase,preview:!!preview,night:(preview||actualPhase)==='night',look:preview?null:look,
      weather:live||recorded,source:live?'live':recorded?'snapshot':'unknown'}
  }
  const emit=()=>onUpdate(state())
  async function json(url,options){
    const r=await fetcher(url,{...options,signal:AbortSignal.timeout(6500)})
    return r.ok ? r.json() : null
  }
  async function refresh(){
    const now=clock(),s=state(),selected=s.city,key=s.local.key,group=selected.id+':'+key+':'+s.actualPhase
    if(busy||(lastKey===group&&now.getTime()-attempt<REFRESH))return
    const token=generation
    busy=true;lastKey=group;attempt=now.getTime()
    const snapshotTask=selected.id==='wuhan'?json(new URL(key+'.json',fallbackBase),{cache:'no-cache',credentials:'same-origin'}).then(p=>{
      if(token===generation&&cityTime(clock(),selected).key===key){snapshot={key,value:readSnapshot(p,key)};emit()}
    }).catch(()=>{}):null
    const liveTask=json(forecastUrl(selected),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(p=>{
      if(token!==generation||!p)return
      const actual=selected.autoZone?normalizeCity({...selected,zone:p.timezone||selected.zone}):selected
      if(actual&&parseWeather(p,clock(),actual)){
        city=actual;livePayload=p
        try{storage.setItem(cacheKey(),JSON.stringify(p))}catch{}
        emit()
      }
    }).catch(()=>{})
    try{await Promise.all([snapshotTask,liveTask])}finally{if(token===generation)busy=false}
  }
  const tick=()=>{
    if(tripUntil&&clock().getTime()>=tripUntil){
      generation++;city=WUHAN;preview=null;tripUntil=0;snapshot=null;lastKey='';busy=false
      try{storage.removeItem(TRIP_KEY);storage.removeItem(CITY_KEY)}catch{}
      loadCache()
    }
    emit();if(!page.hidden)void refresh()
  }
  page.addEventListener('visibilitychange',()=>{if(!page.hidden)tick()})
  timer(tick,15_000)
  tick()
  function switchCity(chosen,isLocated) {
    generation++;city=chosen;located=isLocated;preview=null;snapshot=null;lastKey='';busy=false;tripUntil=0
    loadCache();tick();return true
  }
  return {
    getCity:()=>city,
    setLocatedCity(next){
      const chosen=normalizeCity(next)
      if(!chosen)return false
      if(located&&city.id===chosen.id){emit();return true}
      return switchCity(chosen,true)
    },
    clearLocatedCity(){if(located)switchCity(WUHAN,false)},

    preview(){const s=state();preview=preview?null:(s.night?'day':'night');emit()},
    selectCity(next){
      const chosen=normalizeCity(next)
      if(!chosen)return false
      generation++;city=chosen;preview=null;snapshot=null;lastKey='';busy=false;tripUntil=0
      try{storage.removeItem(TRIP_KEY);storage.setItem(CITY_KEY,JSON.stringify(city))}catch{}
      loadCache();tick();return true
    }
  }
}
