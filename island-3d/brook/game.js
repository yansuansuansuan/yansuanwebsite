import {snowPal} from './snow-pal.js?v=1'
import { dailyDecor, snowBuilder } from './memories.js?v=dec15fix1'
import {makeSeasonProp} from './season-props.js?v=cloth1'
import {createMat} from './mats.js?v=storybook1'
import {homeTheme} from './textiles.js?v=cloth1'
import { createSnowTerrain } from './snow-terrain.js?v=1'
import { weatherMoments } from './lived-weather.js?v=known1'
import { knownPlaces } from './known-place.js?v=2'
import { surfaceSnowLevel, showSurfaceSnow, excludeSnowFromPicking } from './snow.js?v=lived1'
import { brookLife } from './guests.js'
import { pocket, notify, $ } from './pocket.js?v=bookcover1'
import { startWuhanSync, PHASE_LABELS, cityTime, WUHAN } from './wuhan-weather.js?v=known1'
import { createTimeMailbox } from './time-mail.js?v=known1'
import { horizon } from './sky.js?v=lived1'
import { route, visible } from './walk.js'
import { walkable, onBridge, deck } from './valley.js'
import { room } from './rooms.js?v=storyface1'
import * as T from 'three'
import {
  sin,
  cos,
  PI,
  sqrt,
  abs,
  hypot,
  max,
  min,
  v,
  clamp,
  mix,
  reset,
  group,
  worldTime,
  dusk,
  paint,
  glass,
} from './studio.js'
import { sites, land, ground, stream, level, bank, path } from './valley.js'
import { nursery, plant, wild, crossing, yard, setWinterFlora } from './garden.js?v=flora2'
import { build } from './cottages.js?v=flora2'
import { atmosphere, lamps, occlusion } from './ambience.js?v=wuhan-live1'
import { resident } from './visitor.js?v=chibiface2'

sites.find(s=>s.id==='tea').name='晴湾生活咖啡馆'
const query = new URLSearchParams(location.search),
  review = query.has('review')
const renderer = new T.WebGLRenderer({
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: review,
})
const scene = new T.Scene(),
  out = group(scene),
  indoors = group(scene)
document.body.prepend(renderer.domElement)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
const sun = new T.DirectionalLight(0xffeed5, 2.11),
  hemi = new T.HemisphereLight(0xe6f3ff, 0xffc3b0, 1.81)
sun.position.set(-9, 17, 9)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 16, bottom: -16, near: 0.25, far: 52 })
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.028
sun.shadow.bias = -0.00023
scene.add(hemi, sun, sun.target)
scene.fog = new T.Fog(0xffecd8, 15, 40)
scene.background = null
const camera = new T.PerspectiveCamera(35, innerWidth / innerHeight, 0.12, 120)
const visitor = resident(scene)
visitor.root.scale.setScalar(1.038)
visitor.root.traverse((o) => (o.castShadow = false))
const pos = { x: -0.47, z: 2.26 }
let trees = [],
  focus = v(),
  yaw,
  pitch,
  distance,
  active = null
const library = await nursery()
reset(210)
for (let s of sites) build(out, s)
reset(158)
trees = plant(out, library)
reset(109)
crossing(out)
const timePost={id:'time-mail',key:'time-mail',name:'时光邮箱',model:yard(out),door:{x:0.42,z:2.57}}
const benchAngle=2, benchX=.71, benchZ=5.94
const seatProxy=new T.Mesh(new T.BoxGeometry(1.84,1.15,.48),new T.MeshBasicMaterial())
seatProxy.visible=false
seatProxy.position.set(benchX,level(benchX,benchZ)+.43,benchZ)
seatProxy.rotation.y=benchAngle
out.add(seatProxy)
const bench={id:'bench',key:'bench',name:'在长椅坐下',model:seatProxy,
  door:{x:benchX+sin(benchAngle)*.96,z:benchZ+cos(benchAngle)*.96}}
const snowman=snowBuilder(out,-2.56,2.36)
const outsideTargets=[...sites,timePost,bench,snowman]
const landingSite=sites.find(s=>s.id==='home')
const landing=group(out,landingSite.door.x,0,landingSite.door.z-.43)
const welcomeMat=createMat(landing,1.66,.89,'default')
const littleSnow=snowPal(out,1.83,5.86)
const gift=makeSeasonProp(out,'christmas',2.81,0,.45,1)
const party=makeSeasonProp(out,'birthday',-2.58,0,.66,.98)
gift.rotation.y=.34;party.rotation.y=.47
function littleOutdoorProp(model,key,name,dx,dz){
  return {model,key,name,door:{x:dx,z:dz},enabled:()=>model.visible,effect:()=>{model.userData.boing=1}}
}
outsideTargets.push(littleOutdoorProp(gift,'xmas','碰一碰门口装饰',2.85,1.4),
  littleOutdoorProp(party,'party','和庆生小熊打招呼',-2.55,1.48),
  littleOutdoorProp(littleSnow,'snowfriend','看看花围巾雪人',1.73,5.11))
reset(934)
wild(out)
reset(333)
const soil = land(out),
  reflect = stream(out)
excludeSnowFromPicking(out)
await occlusion(out, 'village', lamps)
// Only large silhouettes materially contribute to water reflections.
out.traverse((m) => {
  if (m.isMesh && ['grass', 'flowers', 'gravel'].includes(m.parent.name)) m.layers.set(1)
})
camera.layers.enable(1)
const atmosphereFx = atmosphere(out),
  skyCloud = { value: 0 },
  skyWarm = { value: 0 },
  skySide = { value: 0 },
  effects = $('weather-layer')
out.traverse(m=>{
  const mat=m.material
  if(!mat?.uniforms?.mirror||!mat.uniforms.mist)return
  mat.uniforms.airCover=skyCloud
  mat.fragmentShader=mat.fragmentShader
    .replace('uniform float clock,night;','uniform float clock,night,airCover;')
    .replace('c=mix(c,mist,smoothstep', 'c=mix(c,vec3(dot(c,vec3(.23,.67,.10)))*vec3(.79,.91,1.02)*.86,airCover*.68); c=mix(c,mist,smoothstep')
})
const swim = brookLife(out),
  hills = horizon(out, skyCloud, skyWarm, skySide),
  roomCamera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 90)
const rooms = new Map(),
  keys = new Set(),
  pointers = new Map(),
  canvas = renderer.domElement,
  modal = $('panel')
const ui = pocket({
  sites,
  visitor,
  travel,
  overview,
  leave,
  act,
  stop,
  toggle: () => sync ? sync.preview() : lighting(!dusk.value),
  weatherInfo: () => ({linked:places?.linked(),known:places?.hasPlace()}),
  calendarNow: () => cityTime(new Date(),sync?.getCity()||WUHAN),
  noteDate: () => historyClock.date()||cityTime(new Date(),sync?.getCity()||WUHAN).key,
  travelTime: (date,time) => historyClock.go(date,time,sync?.getCity()||WUHAN),
  luckyTime: () => historyClock.random(sync?.getCity()||WUHAN),
  follow: followPlayer,
  perform,
  redraw:draw,
})
const compact = () => innerWidth / innerHeight < 0.89
let sync = null, liveState=null, places=null
const moments=weatherMoments()
const historyClock=createTimeMailbox({
  update:setWuhan, moments, knownPlace:(date,minute)=>places?.history(date,minute),
  clear:()=>{if(liveState)setWuhan(liveState);else $('return-now').hidden=true},
})
$('return-now').onclick=()=>historyClock.now()
let snowCanBuild=false, historicalDecor=false,decorWeather={}
const decor=dailyDecor({onUpdate:theme=>{
  gift.visible=theme.christmas;party.visible=theme.birthday;littleSnow.visible=theme.snowFriend
  if(inside)inside.setDecor(theme,decorWeather)
  const style=homeTheme(theme,decorWeather).style;welcomeMat.setTheme(style==='winter'?'snow':style)
}})
gift.visible=party.visible=littleSnow.visible=snowman.model.visible=false
let world = { phase: 'day', kind: 'unknown', strength: null, cover:'unknown', cloud:null, surfaceLevel:0, preview: false, look:null, timeKey:'' }
const meadow=out.children.find(x=>x.name==='grass')?.children.find(m=>m.isMesh)
const snowTerrain=createSnowTerrain({soil,meadow,path,bank})
const walkHeight=(x,z)=>ground(x,z)+(onBridge(x,z)?0:snowTerrain.lift(x,z))
let seated=false,rest=null,egress=null,pending=null,closeEffect=null
let locked = false,
  hovering = null,
  wide = false,
  tracking = false,
  night = false,
  manual = false,
  journey = [],
  arrival = null,
  stickX = 0,
  stickY = 0
let inside = null,
  clock = 2,
  roomAngle = 0.475,
  roomZoom = 1,
  oldTime = performance.now(),
  heading
const marker = new T.Mesh(
  new T.RingGeometry(0.163, 0.189, 30),
  new T.MeshBasicMaterial({
    color: 0xfff4bc,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    side: T.DoubleSide,
  }),
)
marker.visible = false
scene.add(marker)
marker.rotation.x = -PI / 2
const daylightColor=new T.Color(0xffeed5), sunsetColor=new T.Color(0xff9868), blueNight=new T.Color(0x96c7ff)
const dawnColor=new T.Color(0xffbf92), coolSky=new T.Color(0xe6f3ff), peachSky=new T.Color(0xffdbc6)
function lighting(n) {
  night=!!n
  const look=world.look
  const day=look?.daylight ?? (n?0:1)
  const warm=look?.warmth || 0
  const cloud=clamp(max(world.cloud??0,({cloud:.42,fog:.84,rain:.72,snow:.88,storm:.96}[world.kind]||0)+(world.strength==='heavy'?.06:0)),0,.99)
  const temperedWarm=warm*(1-cloud*.86)
  const veil=active?cloud*.24:cloud
  dusk.value=1-day
  skyCloud.value=cloud
  skyWarm.value=temperedWarm
  skySide.value=look?clamp(look.x/19,-1,1):0
  if(!active){
    if(look&&!n)sun.position.set(look.x,look.y,look.z)
    else sun.position.set(-9,17,9)
  }
  sun.color.copy(blueNight).lerp(daylightColor,day).lerp(coolSky,veil*.76).lerp(world.phase==='dawn'?dawnColor:sunsetColor,temperedWarm*.88)
  sun.intensity=mix(.80,2.14,day)*(1-veil*.84)
  hemi.color.set(0x9fb8ff).lerp(coolSky,day).lerp(new T.Color(0xcdd8e4),veil*.7).lerp(peachSky,temperedWarm*.55)
  hemi.groundColor.set(n?0xbda0c9:0xffc0b5).lerp(coolSky,veil*.73)
  hemi.intensity=mix(.86,1.84,day)*(1-veil*.28)
  scene.fog.color.set(n?0x29334d:0xffefd7).lerp(new T.Color(n?0x394557:0xb3c0ca),cloud).lerp(peachSky,temperedWarm*.30)
  scene.fog.near=world.kind==='fog'?5:15
  scene.fog.far=world.kind==='fog'?24:40
  glass.emissiveIntensity=mix(1.21,.129,day)
  renderer.shadowMap.needsUpdate=true
  ui.showNight(n,world.preview)
}
// Keep snow on land, independent of whether flakes are falling. Paths and low banks retain some colour.
function setWuhan(s) {
  const kind=s.weather?.kind||'unknown', phase=s.phase, strength=s.weather?.strength||null
  const cover=s.weather?.cover||'unknown', depth=s.weather?.depth, cloud=s.weather?.cloud??null
  decorWeather={kind,cover,depth,phase,temperature:s.weather?.temperature}
  const m=Number(s.local.month), temperature=s.weather?.temperature
  const winter=kind==='snow'||['settled','deep'].includes(cover)||Number.isFinite(temperature)&&temperature<=2||
    (m<=2||m>=11)&&(!Number.isFinite(temperature)||temperature<16)
  setWinterFlora(out,winter)

  decor.setDate(s.local.key)
  const lookDecor=decor.theme()
  if(inside)inside.setDecor(lookDecor,decorWeather)
  const style=homeTheme(lookDecor,decorWeather).style;welcomeMat.setTheme(style==='winter'?'snow':style)
  historicalDecor=!!s.historical
  snowCanBuild=!s.preview&&!s.historical&&(kind==='snow'||cover==='settled'||cover==='deep'||depth>=1)
  const showSnowGame=snowCanBuild||!s.preview&&(decor.snowStep()>0||s.historical&&(kind==='snow'||cover==='settled'||cover==='deep'))
  snowman.show(showSnowGame,decor.snowStep())
  const date=$('date'), label=$('conditions'), cityButton=$('weather-city')
  const stamp=s.local.month+'月'+s.local.day+'日 '+s.local.hm+(s.preview?' · 预览':'')
  if(date.textContent!==stamp)date.textContent=stamp
  date.title=s.city.name+(s.historical?'历史时间':'当地时间')+' · 星期'+s.local.weekday+' · '+PHASE_LABELS[phase]
  $('return-now').hidden=!s.historical
  if(s.historical)$('return-now').textContent=s.date+' '+s.time+' · 返回现在'
  $('night').disabled=!!s.historical
  const snow=depth>0?' · 积雪约'+depth+'cm':''
  const recorded=['snapshot','history-snapshot'].includes(s.source), archived=s.source==='history-weather'
  const note=s.source==='history-frozen'?'（当天定格）':recorded?'（当日天气快照）':s.historical?(s.recordedLocation?'（历史天气估算）':'（地点未记录，参考武汉）'):s.located?'':'（默认）'
  const words=s.city.name+' · '+(s.weather ? s.weather.label+(s.weather.temperature==null?'':' '+s.weather.temperature+'°')+snow+note:s.source==='history-loading'?'正在查历史天气':s.historical?'无该时段天气资料':'天气暂未同步')
  if(label.textContent!==words)label.textContent=words
  cityButton.setAttribute('aria-label','地点与天气，当前 '+words)
  cityButton.title=archived?'历史天气按小时重现，不是现场观测':recorded?'武汉当日天气快照，不代表具体时刻':s.source==='live'?'地点与天气 · Open-Meteo 市区天气及积雪估算':'当前没有对应天气数据'
  document.body.dataset.wuhanWeather=kind
  document.body.dataset.wuhanPhase=phase
  document.body.dataset.wuhanSource=s.source
  document.body.dataset.precipitation=strength||'normal'
  document.body.dataset.snowCover=cover
  if(world.cover!==cover||world.depth!==depth)snowTerrain.apply(cover,depth??0)
  const surfaceLevel=surfaceSnowLevel(cover,kind,s.weather?.temperature)
  if(world.surfaceLevel!==surfaceLevel)showSurfaceSnow(surfaceLevel)
  if(world.kind!==kind||world.strength!==strength){
    effects.replaceChildren()
    if(['snow','rain','storm'].includes(kind)){
      const amount={light:18,medium:36,heavy:64}[strength]||30
      for(let i=0;i<amount;i++){
        const flake=document.createElement('i')
        flake.style.setProperty('--x',((i*23)%101)+'%')
        flake.style.setProperty('--delay',(-i*.57)+'s')
        const duration=kind==='snow'?6+i%5:.72+(i%8)*.09
        flake.style.setProperty('--duration',duration*(strength==='heavy'?.71:strength==='light'?1.24:1)+'s')
        flake.style.setProperty('--size',(1.7+i%4)+'px')
        effects.append(flake)
      }
    }
  }
  const timeKey=s.city.id+':'+s.local.key+':'+s.local.minute+':'+(s.look?.elevation?.toFixed(2)||'preview')
  if(world.phase!==phase||world.kind!==kind||world.preview!==s.preview||world.strength!==strength||world.cloud!==cloud||world.cover!==cover||world.surfaceLevel!==surfaceLevel||world.timeKey!==timeKey){
    world={phase,kind,strength,cloud,cover,depth,surfaceLevel,preview:s.preview,look:s.look,timeKey}
    lighting(s.night)
  }
}
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    min(devicePixelRatio, compact() ? 1.62 : 1.6, sqrt(2650000 / (innerWidth * innerHeight))),
  )
  renderer.setSize(innerWidth, innerHeight)
  if (wide) overview()
  else if (!active && !manual && !tracking) homeView()
}
function homeView() {
  focus.set(compact() ? -0.22 : 1.11, compact() ? 3.01 : 3.108, 0.41)
  yaw = compact() ? 0.119 : 0.193
  pitch = compact() ? 0.306 : 0.374
  distance = compact() ? max(19.7, 9.06 / camera.aspect) : 18.02
  wide = false
  tracking = false
  manual = false
  locked = false
}
function overview() {
  if (active) leave()
  stop()
  wide = true
  tracking = false
  manual = true
  focus.set(0, 1.52, 0)
  yaw = 0.101
  pitch = 0.852
  distance = max(40.5, 57 / camera.aspect)
  camera.far = max(250, distance + 100)
  camera.updateProjectionMatrix()
}
function followPlayer() {
  if (active) {
    roomAngle = 0.475
    roomZoom = 1
    return
  }
  if (tracking) {
    tracking = false
    locked = true
    return
  }
  locked = false
  tracking = true
  wide = false
  manual = true
  distance = compact() ? 14.62 : 11.76
  pitch = 0.459
  focus.set(pos.x, walkHeight(pos.x, pos.z) + 1.06, pos.z)
}
function positionCamera() {
  if (active) {
    const h = max(5.17, 5.65 / camera.aspect) / roomZoom,
      w = h * camera.aspect
    Object.assign(roomCamera, { left: -w, right: w, top: h, bottom: -h })
    roomCamera.position.set(14 * sin(roomAngle), 11.94, 14 * cos(roomAngle))
    roomCamera.lookAt(0, 1.429, 0)
    roomCamera.updateProjectionMatrix()
    scene.fog.near = 42
    scene.fog.far = 65
    return roomCamera
  }
  const nextFar = max(250, distance + 100)
  if(camera.far !== nextFar) {
    camera.far = nextFar
    camera.updateProjectionMatrix()
  }
  const d = distance * cos(pitch)
  camera.position.set(focus.x + d * sin(yaw), focus.y + distance * sin(pitch), focus.z + d * cos(yaw))
  camera.lookAt(focus)
  scene.fog.near = distance + (wide ? 6 : -0.3) - (world.kind==='fog'?4:skyCloud.value*3)
  scene.fog.far = distance + (wide ? 60 : 47) - (world.kind==='fog'?32:skyCloud.value*24)
  const dir = camera.position.clone().sub(focus).normalize()
  for (const tree of trees) {
    const p = v(tree.x, tree.y + tree.h * 0.66, tree.z).sub(focus),
      t = p.dot(dir)
    tree.g.visible =
      wide || t < 1.32 || t > distance + tree.r || p.addScaledVector(dir, -t).length() > tree.r + 1.6
  }
  for (const s of sites) {
    let occludes = false
    if (!wide) {
      for (let t = 0.25; t < distance; t += 0.3) {
        let x = mix(pos.x, camera.position.x, t / distance),
          z = mix(pos.z, camera.position.z, t / distance)
        let y = mix(walkHeight(pos.x, pos.z) + 1, camera.position.y, t / distance)
        if (y > 6.5) break
        if (abs(x - s.x) < 2.65 && abs(z - s.z) < 2.08 && y < s.y + 5.12 - abs(z - s.z) * 0.72) {
          occludes = true
          break
        }
      }
    }
    s.model.parent.visible = !occludes
  }
  hills(camera, night, wide)
  return camera
}
const pass = (x, z) => (active ? inside.pass(x, z) : walkable(x, z))
function standUp(){
  if(rest){egress={from:rest,stamp:clock};rest=null}
  seated=false
  visitor.clearAction()
}
function perform(name){
  if(name.startsWith('face:')){
    const ok=visitor.express(name.slice(5),clock)
    if(ok&&!rest&&!pending&&!journey.length){
      const cam=active?roomCamera:camera
      visitor.root.rotation.y=Math.atan2(cam.position.x-pos.x,cam.position.z-pos.z)
    }
    if(ok)draw()
    return ok
  }
  stop()
  if(name==='wave'||name==='twirl'||name==='sip'){
    const cam=active?roomCamera:camera
    visitor.root.rotation.y=Math.atan2(cam.position.x-pos.x,cam.position.z-pos.z)
  }
  const ok=visitor.play(name,clock)
  if(ok)draw()
  return ok
}
function stop() {
  standUp()
  pending=null
  journey = []
  arrival = null
  keys.clear()
  stickX = stickY = 0
  marker.visible = false
  $('stick').firstElementChild.style.transform = ''
}
function enter(site) {
  stop()
  if (!rooms.has(site.id)) rooms.set(site.id, room(site.id))
  egress=null
  inside = rooms.get(site.id)
  inside.setDecor(decor.theme(),decorWeather)
  active = site
  hovering = null
  $('action').hidden = true
  indoors.clear()
  indoors.add(inside.g)
  out.visible = false
  indoors.visible = true
  pos.x = 0.12
  pos.z = 1.98
  visitor.root.rotation.y = 0.36
  roomAngle = 0.475
  roomZoom = 1
  $('exit').hidden = true
  $('tips').hidden = true
  sun.position.set(5, 13, 7)
  lighting(night)
}
modal.addEventListener('close',()=>{closeEffect?.();closeEffect=null})
function leave() {
  if (!active) return
  stop()
  egress=null
  Object.assign(pos, active.door)
  visitor.root.rotation.y = 0.18
  active = inside = null
  out.visible = true
  indoors.visible = false
  $('exit').hidden = true
  sun.position.set(-9, 17, 9)
  lighting(night)
  yaw = 0.163
  tracking = false
  followPlayer()
  refresh()
}
function act() {
  if (hovering) active?interactTarget(hovering):activate(hovering)
}
function activate(o) {
  if(o===timePost){ui.interact(o.key);return}
  if(o===bench){
    if(seated){standUp();refresh();return}
    if(hypot(pos.x-bench.door.x,pos.z-bench.door.z)>.29)return go(bench.door,bench)
    seated=true;visitor.root.rotation.y=benchAngle;visitor.play('sit',clock);refresh();return
  }
  if(o===snowman){
    if(!snowman.model.visible)return
    visitor.root.rotation.y=Math.atan2(o.model.position.x-pos.x,o.model.position.z-pos.z)
    if(historicalDecor){visitor.play('wave',clock);return}
    if(!snowCanBuild){notify('等下雪，就可以接着堆。');return}
    visitor.play('reach',clock)
    const stage=decor.addSnow()
    snowman.show(true,stage);snowman.bounce();refresh();return
  }
  if(!active&&o.effect){if(!o.enabled?.())return
    visitor.root.rotation.y=Math.atan2(o.model.position.x-pos.x,o.model.position.z-pos.z)
    visitor.play(o.key==='party'?'wave':'reach',clock);o.effect();
    const memory=o.key==='party'?decor.note('birthday'):decor.note(o.key);if(memory)notify(memory);return
  }
  if(!active){enter(o);return}
  if(o.key==='exit'){leave();return}
  if(rest?.target===o){standUp();refresh();return}
  if(o.pose){
    egress=null
    rest={...o.pose,target:o,stamp:clock,from:{...pos,angle:visitor.root.rotation.y}}
    visitor.play(rest.kind,clock);refresh();return
  }
  const loc=o.model.position
  visitor.root.rotation.y=Math.atan2(loc.x-pos.x,loc.z-pos.z)
  visitor.play(o.gesture||'reach',clock)
  o.effect?.()
  const memory=decor.note(o.key);if(memory)notify(memory)
  if(o.screen){
    pending={time:clock+(o.gesture==='sip'?1.02:.43), target:o}
  }
}
function travel(site) {
  if (active === site) return
  if (active) leave()
  go(site.door, site)
}
function interactTarget(o){
  if(o.instant)return activate(o)
  if((rest?.target===o)||(o===bench&&seated)){activate(o);return true}
  const doors=[o.door,...(o.alternate||[])]
  if(doors.some(d=>hypot(pos.x-d.x,pos.z-d.z)<.25)){activate(o);return true}
  const choices=doors.map(d=>({d,r:route(pos,d,pass)})).filter(x=>x.r)
  choices.sort((a,b)=>a.r.length-b.r.length||hypot(pos.x-a.d.x,pos.z-a.d.z)-hypot(pos.x-b.d.x,pos.z-b.d.z))
  if(!choices.length){notify('从另一边靠近试试。');return false}
  return go(choices[0].d,o,choices[0].r)
}
function go(end, item = null, planned=null) {
  stop()
  let result = planned||route(pos, end, pass)
  if (!result) {
    notify('这里走不到，试试旁边的小路。')
    return false
  }
  journey = result
  arrival = item
  $('tips').hidden = true
  if (!active && !tracking && !wide && (!locked || item)) {
    locked = false
    tracking = true
    manual = true
    distance = min(distance, compact() ? 16 : 13.8)
  }
  if (wide) {
    wide = false
    locked = false
    tracking = true
    distance = 15.1
    pitch = 0.507
  }
  marker.visible = true
  marker.position.set(end.x, active ? 0.07 : ground(end.x, end.z) + 0.042, end.z)
  return true
}
function sceneTargets(){
  return (active?inside.actions:outsideTargets).filter(o=>o===snowman?o.model.visible:!o.enabled||o.enabled())
}
function refresh() {
  const targets=sceneTargets()
  let close = targets
    .map(a=>[a,Math.min(...[a.door,...(a.alternate||[])].map(d=>hypot(pos.x-d.x,pos.z-d.z)))])
    .sort((a, b) => a[1] - b[1])[0]
  let next = close[1] < (active ? 1.02 : 1.156) && !journey.length && !wide ? close[0] : null
  if (next !== hovering || (next===bench&&$('action').dataset.seated!==String(seated))) {
    $('action').dataset.seated=String(seated)
    hovering = next
    $('action').hidden = !next || !!active
    if (next) {
      $('action').textContent = active || next===timePost || next===bench || next===snowman || next.effect ? (next===bench&&seated?'起身':next.name) : next.id === 'home' ? '回家' : '进入' + next.name
      $('action').insertAdjacentHTML('beforeend', '<kbd>E</kbd>')
    }
  }
  const name = active
    ? active.name
    : wide
      ? '花溪全岛'
      : onBridge(pos.x, pos.z)
        ? '晴湾桥'
        : pos.x > 6
          ? '晴湾生活咖啡馆'
          : pos.x < -7
            ? '钟楼小径'
            : '花溪小岛'
  if ($('place').textContent !== name) $('place').textContent = name
  $('follow').setAttribute('aria-pressed', String(tracking && !active))
}
function advance(dt) {
  const ox = pos.x,
    oz = pos.z
  const dx =
    stickX +
    Number(keys.has('d') || keys.has('arrowright')) -
    Number(keys.has('a') || keys.has('arrowleft'))
  const dz =
    stickY + Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'))
  let left = dt * (active ? 2.11 : keys.has('shift') ? 5 : 3.14)
  if (dx || dz) {
    if(seated||rest)standUp()
    pending=null
    journey = []
    arrival = null
    marker.visible = false
    const a = active ? roomAngle : yaw,
      k = left / max(1, hypot(dx, dz))
    const x = k * (dx * cos(a) + dz * sin(a)),
      z = k * (-dx * sin(a) + dz * cos(a))
    if (visible(pos, { x: ox + x, z: oz }, pass)) pos.x += x
    if (visible(pos, { x: pos.x, z: oz + z }, pass)) pos.z += z
    if (!active && !wide && !locked) {
      tracking = true
      manual = true
    }
    $('tips').hidden = true
  } else
    while (left > 0 && journey.length) {
      let p = journey[0],
        x = p.x - pos.x,
        z = p.z - pos.z,
        d = hypot(x, z)
      if (d <= left) {
        pos.x = p.x
        pos.z = p.z
        left -= d
        journey.shift()
      } else {
        pos.x += (left * x) / d
        pos.z += (left * z) / d
        left = 0
      }
    }
  const dist = hypot(pos.x - ox, pos.z - oz)
  heading = dist > 0.0001 ? Math.atan2(pos.x - ox, pos.z - oz) : null
  visitor.step(dt, dist, clock, heading)
  if(!active){
    snowman.update(dt,walkHeight(snowman.model.position.x,snowman.model.position.z))
    for(const model of [party,gift,littleSnow]){
      let amount=model.userData.boing||0
      amount=Math.max(0,amount-dt*2)
      model.userData.boing=amount
      model.position.y=walkHeight(model.position.x,model.position.z)+Math.sin(PI*amount)*.15
      model.rotation.z=amount*.11*Math.sin((1-amount)*17)
    }
  }
  if(active){
    inside.step(dt)
    if(!arrival&&!journey.length&&dist>.001&&inside.withinExit(pos.x,pos.z)){
      leave();return
    }
    if(pending&&clock>=pending.time){
      const {target}=pending;pending=null
      closeEffect=target.after||null
      ui.interact(target.screen)
    }
  }
  if (!journey.length) {
    marker.visible = false
    if (arrival) {
      const item = arrival
      arrival = null
      activate(item)
    }
  }
  if (!active && tracking) {
    let dest = v(pos.x, walkHeight(pos.x, pos.z) + 1.07, pos.z)
    focus.lerp(dest, 1 - Math.exp(-5.68 * dt))
    if (focus.distanceToSquared(dest) < 0.0001) focus.copy(dest)
  }
  refresh()
}
function draw() {
  worldTime.value = clock
  landing.position.y=walkHeight(landing.position.x,landing.position.z)+.035
  const normalY=active?0.052:walkHeight(pos.x,pos.z)+.016
  if(rest){
    const t=clamp((clock-rest.stamp)/.34),q=t*t*(3-2*t)
    const turn=Math.atan2(sin(rest.angle-rest.from.angle),cos(rest.angle-rest.from.angle))
    visitor.root.rotation.y=rest.from.angle+turn*q
    visitor.root.position.set(mix(rest.from.x,rest.x,q),mix(normalY,rest.y,q),mix(rest.from.z,rest.z,q))
  }else if(egress&&active){
    const t=clamp((clock-egress.stamp)/.25),q=t*t*(3-2*t)
    visitor.root.position.set(mix(egress.from.x,pos.x,q),mix(egress.from.y,normalY,q),mix(egress.from.z,pos.z,q))
    if(t===1)egress=null
  }else visitor.root.position.set(seated?benchX:pos.x,seated?level(benchX,benchZ):normalY,seated?benchZ:pos.z)
  let current = positionCamera()
  marker.scale.setScalar(1 + 0.08 * sin(7 * clock))
  const precipitation=['snow','rain','storm'].includes(world.kind)
  const hideEffects=!!active||!precipitation
  if(effects.hidden!==hideEffects)effects.hidden=hideEffects
  if (!active) {
    atmosphereFx(clock, dusk.value, precipitation)
    swim(clock)
    reflect(renderer, scene, camera, focus)
  }
  renderer.render(scene, current)
}
function frame(now) {
  const dt = min(0.11, max(0.001, (now - oldTime) / 1000))
  oldTime = now
  if (document.hidden) return
  clock += dt
  if (modal.open) return
  advance(dt)
  draw()
}
function zoom(ratio) {
  if (active) roomZoom = clamp(roomZoom / ratio, 0.86, 1.56)
  else {
    manual = true
    if (wide && ratio < 1) {
      wide = false
      distance = min(35, distance)
      tracking = true
    }
    distance = clamp(distance * ratio, 5.4, max(37, 58 / camera.aspect))
  }
}
function tap(x, y) {
  const ray = new T.Raycaster(),
    ndc = new T.Vector2((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight)
  ray.setFromCamera(ndc, active ? roomCamera : camera)
  const targets=sceneTargets()
  const found = ray.intersectObjects(
    targets.filter((a) => active || a.model.parent.visible).map((a) => a.model),
    true,
  )[0]
  if (found) {
    const item = targets.find((o) => {
      for(let node=found.object;node;node=node.parent)if(node===o.model)return true
      return false
    })
    if(item===timePost)return activate(item)
    if(item)return interactTarget(item)
  }
  let p = v()
  if (active) ray.ray.intersectPlane(new T.Plane(v(0, 1, 0), 0), p)
  else {
    const hit = ray.intersectObject(soil)[0]
    if (!hit) return
    p.copy(hit.point)
    const q = v()
    if (ray.ray.intersectPlane(new T.Plane(v(0, 1, 0), -0.756), q) && onBridge(q.x, q.z)) {
      ray.ray.intersectPlane(new T.Plane(v(0, 1, 0), -deck(q.x)), q)
      p.copy(q)
    }
  }
  go({ x: p.x, z: p.z })
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0) return
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, drag: false })
  if (pointers.size > 1) for (let p of pointers.values()) p.drag = true
}
canvas.onpointermove = (e) => {
  const a = pointers.get(e.pointerId)
  if (!a) return
  const dx = e.clientX - a.x,
    dy = e.clientY - a.y
  if (hypot(e.clientX - a.sx, e.clientY - a.sy) > 5) a.drag = true
  if (pointers.size === 2) {
    let b = [...pointers.values()].find((o) => a !== o)
    zoom(hypot(a.x - b.x, a.y - b.y) / max(1, hypot(e.clientX - b.x, e.clientY - b.y)))
  } else if (a.drag) {
    manual = true
    if (active) roomAngle = clamp(roomAngle - dx * 0.006, 0.056, 1.34)
    else {
      yaw -= dx * 0.0064
      pitch = clamp(pitch + dy * 0.004, 0.17, 1.24)
    }
  }
  a.x = e.clientX
  a.y = e.clientY
}
canvas.onpointerup = (e) => {
  let p = pointers.get(e.pointerId)
  pointers.delete(e.pointerId)
  if (p && !p.drag) tap(e.clientX, e.clientY)
}
canvas.onpointercancel = (e) => pointers.delete(e.pointerId)
canvas.onwheel = (e) => {
  e.preventDefault()
  zoom(Math.exp(clamp(e.deltaY, -140, 140) * 0.00159))
}
const stick = $('stick')
function steer(e) {
  if (!stick.hasPointerCapture(e.pointerId)) return
  const r = stick.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2
  const len = max(29, hypot(x, y))
  stickX = x / len
  stickY = y / len
  stick.firstElementChild.style.transform = 'translate(' + stickX * 28 + 'px,' + stickY * 28 + 'px)'
}
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  stop()
  steer(e)
}
stick.onpointermove = steer
stick.onlostpointercapture = () => {
  stickX = stickY = 0
  stick.firstElementChild.style.transform = ''
}
addEventListener('keydown', (e) => {
  if (modal.open || e.metaKey || e.ctrlKey || e.altKey) return
  let k = e.key.toLowerCase()
  if (k === 'e' && !e.repeat) act()
  if (k === 'escape' && active) leave()
  if (['w', 's', 'a', 'd', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    e.preventDefault()
    keys.add(k)
  }
})
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
addEventListener('blur', () => {
  keys.clear()
  pointers.clear()
  stickX = stickY = 0
})
addEventListener('resize', resize)
resize()
homeView()
lighting(false)
if (!review && !query.has('bake')) {
  void decor.refresh()
  setInterval(()=>{if(!document.hidden)void decor.refresh()},300_000)
  sync=startWuhanSync(s=>{liveState=s;moments.save(s);if(!historyClock.hasMoment())setWuhan(s)},{automatic:true})
  places=knownPlaces({onDecor:(days,notes)=>decor.privateDays(days,notes),onPlace:city=>{
    if(city)sync.setRecordedPlace(city)
    else sync.clearRecordedPlace()
  }})
}
decor.setDate(cityTime(new Date(),WUHAN).key)
refresh()
if (review) {
  window.qa = {
    roomRoot: (key) => room(key).g,
    paint,
    draw,
    pos,
    out,
    soil,
    renderer,
    scene,
    sites,
    visitor,
    perform,
    bench,
    tap,
    weather:setWuhan,
    snowTerrain,
    decor,
    snowman,
    gift,
    party,
    welcomeMat,
    littleSnow,
    enter,
    leave,
    pass,
    go,
    interactTarget,
    get resting(){return rest?.kind||null},
    travel,
    advance,
    refresh,
    lighting,
    homeView,
    overview,
    resize,
    get mode() {
      return active?.id || 'outside'
    },
    get current() {
      return inside
    },
    get plan() {
      return journey
    },
    get camera() {
      return active ? roomCamera : camera
    },
    pose(x, y, z, a, b, d, n = 0) {
      focus.set(x, y, z)
      yaw = a
      pitch = b
      distance = d
      wide = d >= 35
      if (n !== +night) lighting(n)
      refresh()
      draw()
    },
    testRoutes: () =>
      (active ? inside.actions : sites).map((o) => [
        o.name,
        pass(o.door.x, o.door.z),
        route(pos, o.door, pass)?.length,
      ]),
    step(n) {
      for (let i = 0; i < n; i++) {
        clock += 1 / 60
        advance(1 / 60)
      }
    },
  }
}
if (!query.has('bake')) {
  draw()
  $('hud').hidden = false
  $('loading').hidden = true
  if (!review) renderer.setAnimationLoop(frame)
}

