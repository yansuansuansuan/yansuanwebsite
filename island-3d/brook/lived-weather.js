import {cityTime} from './wuhan-weather.js?v=known1'
const key='brook-v1:weather-moments', DAY=86_400_000, SLOT=900_000
const dateRe=/^\d{4}-\d{2}-\d{2}$/
export function weatherMoments(storage){
  if(!storage)try{storage=globalThis.localStorage}catch{}
  let all={}
  try{all=JSON.parse(storage?.getItem(key)||'{}')||{};if(Array.isArray(all)||typeof all!=='object')all={}}catch{}
  function get(date){return dateRe.test(date)?(Object.values(all[date]||{}).filter(x=>x?.city?.zone&&Number.isFinite(x.minute))).sort((a,b)=>a.at-b.at):[]}
  return {
    dates:()=>Object.keys(all).filter(k=>get(k).length).sort(),
    nearest(date,minute) {
      const rows=get(date);let closest=null
      for(const r of rows)if(!closest||Math.abs(r.minute-minute)<Math.abs(closest.minute-minute))closest=r
      return closest
    },
    save(state,now=Date.now()){
      if(!state?.located||state.preview||state.historical||state.source!=='live')return false
      const city=state.city,at=Number(state.weather?.t)*1000
      if(!Number.isFinite(at)||at>now+60_000||now-at>35*60_000||!city)return false
      const local=cityTime(new Date(at),city), day=local.key, slot=String(Math.floor(at/SLOT))
      if(Object.hasOwn(all[day]||{},slot))return false
      const {id,name,lat,lon,zone}=city, {kind,label,strength,temperature,cover,depth,cloud,sun,t}=state.weather
      ;(all[day]??={})[slot]={at,minute:local.minute,city:{id,name,lat,lon,zone},weather:{kind,label,strength,temperature,cover,depth,cloud,sun,t}}
      if(Object.keys(all).length>370){
        const days=Object.keys(all).sort()
        for(const old of days.slice(0,days.length-370))delete all[old]
      }
      try{storage?.setItem(key,JSON.stringify(all))}catch{}
      return true
    }
  }
}
