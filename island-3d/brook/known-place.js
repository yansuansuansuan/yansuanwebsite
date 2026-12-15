import {WUHAN,cityTime} from './wuhan-weather.js?v=known1'
const secretName='brook-v1:place-feed-key', cacheName='brook-v1:place-feed-cipher'
const validKey=/^[A-Za-z0-9_-]{43}$/
const block=new TextEncoder().encode('brook-town-weather-v1')
const url=new URL('place-feed.json',import.meta.url)
const bytes=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
const interval = 5 * 60_000
const configOK = p => p?.version===1 && Array.isArray(p.periods) && p.periods.length<=1000 && p.periods.every(v=>
  Number.isFinite(v.from) && (v.until==null||Number.isFinite(v.until)&&v.until>v.from) &&
  /^[a-z0-9-]{1,40}$/.test(v.city?.id||'') && typeof v.city?.name==='string' &&
  Number.isFinite(v.city?.lat) && Math.abs(v.city.lat)<90 && Number.isFinite(v.city?.lon) && Math.abs(v.city.lon)<=180 &&
  typeof v.city?.zone==='string')
export async function decryptPlaceFeed(outer, key) {
  if(!outer||outer.v!==1||!validKey.test(key)||typeof outer.nonce!=='string'||typeof outer.ciphertext!=='string')return null
  const iv=bytes(outer.nonce)
  if(iv.length!==12||outer.ciphertext.length>250_000)return null
  const k=await crypto.subtle.importKey('raw',bytes(key),'AES-GCM',false,['decrypt'])
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:block},k,bytes(outer.ciphertext))
  const p=JSON.parse(new TextDecoder().decode(plain))
  return configOK(p)?p:null
}
export function placeAt(periods, at) {
  return periods.filter(x=>x.from<=at && (x.until==null||at<x.until))
    .sort((a,b)=>b.from-a.from)[0]?.city||null
}
export function placeForDate(periods,date,minute){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(minute))return null
  const t=Date.parse(date+'T00:00:00Z')+minute*60_000
  for(const {city} of [...periods].sort((a,b)=>b.from-a.from)){
    try{
      const cityT=t-cityTime(new Date(t),city).offset*60_000
      const local=cityTime(new Date(cityT),city)
      if(local.key!==date||local.minute!==minute)continue
      if(placeAt(periods,cityT)?.id===city.id)return city
    }catch{}
  }
  return null
}
export function knownPlaces({clock=()=>Date.now(),storage,page=globalThis.document,
  location=globalThis.location,history=globalThis.history,fetcher=globalThis.fetch,
  setTimer=setInterval,onPlace=()=>{},onDecor=()=>{}}={}){
  if(!storage)try{storage=globalThis.localStorage}catch{}
  let key='',periods=[],busy=false,last=-Infinity
  try{
    const hash=new URLSearchParams((location?.hash||'').slice(1))
    const supplied=hash.get('island-key')
    if(supplied!=null)try{
      const clean=new URL(location.href)
      clean.hash=''
      history.replaceState(null,'',clean.href)
    }catch{}
    if(supplied&&validKey.test(supplied)){key=supplied;storage?.setItem(secretName,key)}
    else key=storage?.getItem(secretName)||''
    storage?.removeItem('brook-v1:weather-location-allowed')
    storage?.removeItem('brook-weather-city-v1')
    storage?.removeItem('brook-weather-trip-v1')
  }catch{}
  if(!validKey.test(key))key=''
  const apply=()=>onPlace(placeAt(periods,clock()))
  async function load(outer){
    if(!key)return false
    try{const p=await decryptPlaceFeed(outer,key);if(!p)return false;periods=p.periods;apply();onDecor(p.decor||{},p.decorNotes||{});return true}catch{return false}
  }
  async function refresh(){
    if(!key||busy||page?.hidden)return
    const now=clock()
    if(now-last<75_000){apply();return}
    last=now;busy=true
    try{
      const fresh=new URL(url)
      fresh.searchParams.set('v',String(Math.floor(now/interval)))
      const r=await fetcher(fresh,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)})
      if(!r.ok)return
      const outer=await r.json()
      if(await load(outer))try{storage?.setItem(cacheName,JSON.stringify(outer))}catch{}
    }catch{}finally{busy=false}
  }
  const ready=(async()=>{
    if(key)try{await load(JSON.parse(storage?.getItem(cacheName)||'null'))}catch{}
    await refresh()
  })()
  page?.addEventListener?.('visibilitychange',()=>{if(!page.hidden){apply();void refresh()}})
  if(key)setTimer(()=>{if(!page?.hidden){apply();void refresh()}},interval)
  return {ready,refresh,linked:()=>!!key,hasPlace:()=>!!placeAt(periods,clock()),
    history:(date,minute)=>placeForDate(periods,date,minute),
    fallback:WUHAN}
}
