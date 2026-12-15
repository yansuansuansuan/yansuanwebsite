import {WUHAN,nearbyCity,cityTime} from './wuhan-weather.js?v=lived1'
const key='brook-v1:weather-moments', DAY=86_400_000, SLOT=900_000
const dateRe=/^\d{4}-\d{2}-\d{2}$/
export function coarseCity(coords,zone=Intl.DateTimeFormat().resolvedOptions().timeZone){
  if(!coords || !Number.isFinite(coords.latitude)||!Number.isFinite(coords.longitude)||
    Math.abs(coords.latitude)>=90||Math.abs(coords.longitude)>180||
    (Number.isFinite(coords.accuracy)&&coords.accuracy>42000))return null
  const lat=Math.round(coords.latitude*4)/4,lon=Math.round(coords.longitude*4)/4
  const known=nearbyCity(lat,lon)
  if(known)return known
  // Only city-scale grid coordinates leave the device; never the exact reading.
  return {id:'area-'+String(Math.round((lat+90)*4))+'-'+String(Math.round((lon+180)*4)),name:'当地',
    lat,lon,zone:zone||WUHAN.zone,autoZone:true}
}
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
export function followLocalWeather(app,{device=globalThis.navigator,page=globalThis.document,clock=()=>Date.now(),onStatus=()=>{},storage}={}){
  if(!storage)try{storage=globalThis.localStorage}catch{}
  const permissionKey='brook-v1:weather-location-allowed'
  let last=-Infinity,busy=false,enabled=false,reported='fallback'
  try{enabled=storage?.getItem(permissionKey)==='yes'}catch{}
  const remember=(value)=>{try{if(value)storage?.setItem(permissionKey,'yes');else storage?.removeItem(permissionKey)}catch{}}
  const status=(s)=>{if(reported!==s){reported=s;onStatus(s)}}
  function update(manual=false){
    if(!device?.geolocation){status('unavailable');return}
    if(busy||page?.hidden||(!manual&&(!enabled||clock()-last<12*60_000)))return
    last=clock();busy=true;if(!enabled)status('locating')
    device.geolocation.getCurrentPosition(p=>{
      busy=false
      const city=coarseCity(p.coords)
      if(!city){status('unavailable');return}
      enabled=true;remember(true);app.setLocatedCity(city);status('ready')
    }, e=>{
      busy=false
      if(e.code===1){enabled=false;remember(false);app.clearLocatedCity();status('denied')}
      else status(enabled?'ready':'unavailable')
    },{enableHighAccuracy:false,maximumAge:120_000,timeout:9000})
  }
  if(device?.permissions?.query)device.permissions.query({name:'geolocation'}).then(p=>{
    const check=()=>{
      if(p.state==='granted'){enabled=true;update(true)}
      else if(p.state==='denied'){enabled=false;remember(false);app.clearLocatedCity();status('denied')}
    }
    p.addEventListener?.('change',check);check();if(p.state==='prompt'&&enabled)update()
  }).catch(()=>{if(enabled)update()})
  else if(enabled)update()
  page?.addEventListener?.('visibilitychange',()=>{if(!page.hidden)update()})
  const timer=setInterval(()=>update(),60_000);timer?.unref?.()
  return {request:()=>update(true),status:()=>reported}
}
