import { brookLife } from './guests.js'
import { pocket, notify, $ } from './pocket.js?v=wuhan-live1'
import { startWuhanSync } from './wuhan-weather.js?v=1'
import { horizon } from './sky.js?v=wuhan-live1'
import { route, visible } from './walk.js'
import { walkable, onBridge, deck } from './valley.js'
import { room } from './rooms.js?v=dot-life3'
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
import { sites, land, ground, stream } from './valley.js'
import { nursery, plant, wild, crossing, yard } from './garden.js'
import { build } from './cottages.js'
import { atmosphere, lamps, occlusion } from './ambience.js?v=wuhan-live1'
import { resident } from './visitor.js'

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
yard(out)
reset(934)
wild(out)
reset(333)
const soil = land(out),
  reflect = stream(out)
await occlusion(out, 'village', lamps)
// Only large silhouettes materially contribute to water reflections.
out.traverse((m) => {
  if (m.isMesh && ['grass', 'flowers', 'gravel'].includes(m.parent.name)) m.layers.set(1)
})
camera.layers.enable(1)
const atmosphereFx = atmosphere(out),
  skyCloud = { value: 0 },
  effects = $('weather-layer')
const swim = brookLife(out),
  hills = horizon(out, skyCloud),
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
  follow: followPlayer,
})
const compact = () => innerWidth / innerHeight < 0.89
let sync = null,
  world = { phase: 'day', kind: 'unknown', preview: false }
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
function lighting(n) {
  night = !!n
  dusk.value = +night
  sun.color.set(n ? 0x96c7ff : 0xffeed5)
  const twilight=world.phase==='dawn'||world.phase==='sunset'
  const cloud={cloud:.45,fog:.68,rain:.56,snow:.48,storm:.75}[world.kind] || 0
  skyCloud.value=cloud
  if(!n && twilight) sun.color.set(world.phase==='dawn' ? 0xffc59e : 0xffb47f)
  sun.intensity = n ? 0.95 : (twilight ? 1.55 : 2.12)*(1-cloud*.6)
  hemi.color.set(n ? 0x9fb8ff : 0xe6f3ff)
  hemi.groundColor.set(n ? 0xbda0c9 : 0xffc0b5)
  hemi.intensity = n ? 0.86 : 1.84
  scene.fog.color.set(n ? 0x34417a : cloud ? 0xc7d2d6 : twilight ? 0xffdec7 : 0xffefd7)
  scene.fog.near = world.kind==='fog'? 5 : 15
  scene.fog.far = world.kind==='fog'? 24 : 40
  glass.emissiveIntensity = n ? 1.21 : 0.129
  renderer.shadowMap.needsUpdate = true
  ui.showNight(n, world.preview)
}
function setWuhan(s) {
  const kind=s.weather?.kind||'unknown', phase=s.phase
  const date=$('date'), label=$('conditions')
  date.textContent=s.local.month+'月'+s.local.day+'日 '+s.local.hm+(s.preview?' · 预览':'')
  date.title='武汉时间 · 星期'+s.local.weekday
  label.textContent='武汉 · '+(s.weather ? s.weather.label+(s.weather.temperature==null?'':' '+s.weather.temperature+'°')+(s.source==='snapshot'?'（快照）':''):'天气暂未同步')
  label.title=s.source==='live'?'Open-Meteo 武汉市区天气':s.source==='snapshot'?'今日天气快照，不是实况':'暂未取得武汉天气'
  document.body.dataset.wuhanWeather=kind
  document.body.dataset.wuhanPhase=phase
  document.body.dataset.wuhanSource=s.source
  if(world.kind!==kind){
    effects.replaceChildren()
    if(['snow','rain','storm'].includes(kind)){
      for(let i=0;i<30;i++){
        const flake=document.createElement('i')
        flake.style.setProperty('--x',((i*23)%101)+'%')
        flake.style.setProperty('--delay',(-i*.57)+'s')
        flake.style.setProperty('--duration',(kind==='snow'?6+i%5: .72+(i%8)*.09)+'s')
        flake.style.setProperty('--size',(1.7+i%4)+'px')
        effects.append(flake)
      }
    }
  }
  if(world.phase!==phase||world.kind!==kind||world.preview!==s.preview){
    world={phase,kind,preview:s.preview}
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
  camera.far = max(125, distance + 75)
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
  focus.set(pos.x, ground(pos.x, pos.z) + 1.06, pos.z)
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
  const d = distance * cos(pitch)
  camera.position.set(focus.x + d * sin(yaw), focus.y + distance * sin(pitch), focus.z + d * cos(yaw))
  camera.lookAt(focus)
  scene.fog.near = distance + (wide ? 6 : -0.3)
  scene.fog.far = distance + (wide ? 60 : 47)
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
        let y = mix(ground(pos.x, pos.z) + 1, camera.position.y, t / distance)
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
function stop() {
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
  inside = rooms.get(site.id)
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
  $('exit').hidden = false
  $('tips').hidden = true
  sun.position.set(5, 13, 7)
  lighting(night)
}
function leave() {
  if (!active) return
  stop()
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
  if (hovering) activate(hovering)
}
function activate(o) {
  if (active) ui.interact(o.key)
  else enter(o)
}
function travel(site) {
  if (active === site) return
  if (active) leave()
  go(site.door, site)
}
function go(end, item = null) {
  stop()
  let result = route(pos, end, pass)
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
function refresh() {
  const targets = active ? inside.actions : sites
  let close = targets
    .map((a) => [a, hypot(pos.x - a.door.x, pos.z - a.door.z)])
    .sort((a, b) => a[1] - b[1])[0]
  let next = close[1] < (active ? 1.02 : 1.156) && !journey.length && !wide ? close[0] : null
  if (next !== hovering) {
    hovering = next
    $('action').hidden = !next
    if (next) {
      $('action').textContent = active ? next.name : next.id === 'home' ? '回家' : '进入' + next.name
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
          ? '临水茶馆'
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
  if (!journey.length) {
    marker.visible = false
    if (arrival) {
      const item = arrival
      arrival = null
      activate(item)
    }
  }
  if (!active && tracking) {
    let dest = v(pos.x, ground(pos.x, pos.z) + 1.07, pos.z)
    focus.lerp(dest, 1 - Math.exp(-5.68 * dt))
    if (focus.distanceToSquared(dest) < 0.0001) focus.copy(dest)
  }
  refresh()
}
function draw() {
  worldTime.value = clock
  visitor.root.position.set(pos.x, active ? 0.052 : ground(pos.x, pos.z) + 0.016, pos.z)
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
  const targets = active ? inside.actions : sites
  const found = ray.intersectObjects(
    targets.filter((a) => active || a.model.parent.visible).map((a) => a.model),
    true,
  )[0]
  if (found) {
    const item = targets.find((o) => found.object.parent === o.model)
    if (item) return go(item.door, item)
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
if (!review && !query.has('bake')) sync=startWuhanSync(setWuhan)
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
    enter,
    leave,
    pass,
    go,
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
