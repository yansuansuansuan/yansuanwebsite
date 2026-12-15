
import {WUHAN,cityTime,localSun,phaseAt,solarLook,parseWeather,readSnapshot} from './wuhan-weather.js?v=known1'

const pad=n=>String(n).padStart(2,'0')
const dayPattern=/^\d{4}-\d{2}-\d{2}$/
const NAME=/^(\d{4}-\d{2}-\d{2})\.json$/
const forecast='https://api.open-meteo.com/v1/forecast'
const archive='https://archive-api.open-meteo.com/v1/archive'
const historyBase=new URL('../../',import.meta.url)

export function resolveMoment(date,time,city,now=new Date()){
  if(!dayPattern.test(date)||date<'1940-01-01'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return null
  const guess=new Date(date+'T'+time+':00Z')
  if(!Number.isFinite(+guess)||guess.toISOString().slice(0,10)!==date)return null
  const wanted=guess.getTime()-cityTime(guess,city).offset*60_000
  const matches=[-120,-90,-60,-30,0,30,60,90,120].map(min=>new Date(wanted+min*60_000)).filter(t=>{
    const local=cityTime(t,city)
    return local.key===date&&local.hm===time&&t<=now
  })
  return matches[0]||null
}
export function historicalWeather(json,target,city){
  const hourly=json?.hourly
  const i=Array.isArray(hourly?.time)?hourly.time.findLastIndex(t=>Number.isFinite(t)&&t*1000<=+target&&+target-t*1000<3_600_000):-1
  if(i<0)return null
  return parseWeather({current:{time:hourly.time[i],weather_code:hourly.weather_code?.[i],temperature_2m:hourly.temperature_2m?.[i],cloud_cover:hourly.cloud_cover?.[i],snow_depth:hourly.snow_depth?.[i]},daily:json.daily},target,city)
}
export function chooseMoment(index,city,now=new Date(),rand=Math.random){
  const current=cityTime(now,city)
  const entries=Array.isArray(index?.entries)?index.entries:[]
  const dates=[...new Set(entries.map(x=>typeof x==='string'?x.match(NAME)?.[1]:null).filter(x=>x&&x<=current.key))]
  for(let n=0;n<20&&dates.length;n++){
    const date=dates[Math.floor(rand()*dates.length)]
    const minute=Math.floor(rand()*(date===current.key?current.minute+1:1440))
    const time=pad(Math.floor(minute/60))+':'+pad(minute%60)
    if(resolveMoment(date,time,city,now))return {date,time}
  }
  return null
}
function weatherEndpoint(host,city,day,daily=true){
  return host+'?'+new URLSearchParams({latitude:city.lat,longitude:city.lon,timezone:city.zone,
    timeformat:'unixtime',start_date:day,end_date:day,hourly:'temperature_2m,weather_code,snow_depth,cloud_cover',...(daily?{daily:'sunrise,sunset'}:{})})
}
export function createTimeMailbox({update,clear,fetcher=globalThis.fetch,clock=()=>new Date(),base=historyBase,moments,knownPlace}){
  let session=null,request=0
  const cache=new Map()
  async function read(url,external=false){
    const r=await fetcher(url,{cache:'no-cache',signal:AbortSignal.timeout(6200),
      credentials:external?'omit':'same-origin',referrerPolicy:'no-referrer'})
    return r.ok?r.json():null
  }
  function show(weather,source){
    if(!session)return
    const {city,target,date,time}=session
    const local=cityTime(target,city),sun=weather?.sun||localSun(local,city),phase=phaseAt(local.minute,sun)
    update({city,local,weather,source,phase,night:phase==='night',actualPhase:phase,preview:false,historical:true,date,time,recordedLocation:session.recordedLocation,
      look:solarLook(local,city,sun,phase)})
  }
  async function findOlder(city,day,target){
    const key=city.id+':'+day
    if(cache.has(key)){
      const value=historicalWeather(cache.get(key),target,city)
      if(value)return value
    }
    const dayAge=(Date.parse(cityTime(clock(),city).key+'T00:00:00Z')-Date.parse(day+'T00:00:00Z'))/86_400_000
    for(const host of dayAge<=14?[forecast,archive]:[archive,forecast]){
      try{
        const body=await read(weatherEndpoint(host,city,day,host===forecast),true)
        const value=historicalWeather(body,target,city)
        if(value){if(cache.size>30)cache.delete(cache.keys().next().value);cache.set(key,body);return value}
      }catch{}
    }
    return null
  }
  return {
    hasMoment:()=>!!session,
    date:()=>session?.date||null,
    now(){
      request++; session=null; clear()
    },
    async random(city){
      const data=await read(new URL('journal-data/ordinary/index.json',base)).catch(()=>null)
      return chooseMoment({entries:[...(data?.entries||[]),...(moments?.dates()||[]).map(x=>x+'.json')]},city,clock())
    },
    go(date,time,liveCity){
      const [h,m]=String(time).split(':').map(Number)
      const memory=moments?.nearest(date,h*60+m)
      const declared=knownPlace?.(date,h*60+m)
      const city=declared||memory?.city||(moments ? WUHAN:liveCity)
      const target=resolveMoment(date,time,city,clock())
      if(!target)return false
      const token=++request
      session={date,time,city,target,recordedLocation:!!(memory||declared)}
      if(memory?.weather&&memory.city.id===city.id&&Math.abs(memory.at-target.getTime())<=45*60_000){
        show(memory.weather,'history-frozen');return true
      }
      show(null,'history-loading')
      void (async()=>{
        const actual=await findOlder(city,date,target)
        if(token!==request)return
        if(actual){show(actual,'history-weather');return}
        if(city.id==='wuhan'){
          try{
            const stored=readSnapshot(await read(new URL('room-data/days/'+date+'.json',base)),date)
            if(token!==request)return
            if(stored){show(stored,'history-snapshot');return}
          }catch{}
        }
        if(token===request)show(null,'history-unknown')
      })()
      return true
    }
  }
}
