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
  tau,
  v,
  clamp,
  mix,
  smooth,
  col,
  blend,
  rand,
  pick,
  group,
  worldTime,
  dusk,
  obj,
  oval,
  grid,
  pack,
} from './studio.js'

export const sites = [
  { id: 'home', name: '盐酸的家', x: 0, z: -2.25, y: 0.68, dx: -0.48, front: 2.66 },
  { id: 'tea', name: '临水茶馆', x: 10, z: -1.25, y: 0.39, dx: 0, front: 2.03 },
  { id: 'bank', name: '小镇银行', x: -9.6, z: -0.35, y: 0.54, dx: 0, front: 2.18 },
]
export const river = (z) => 4.94 + 0.78 * cos(z * 0.77) + 0.24 * sin(z * 1.2)
export const span = (z) => 1.54 + 0.1 * cos(z * 1.37) + 0.42 * smooth(4, 9, abs(z))
export const bridgeZ = 3.5,
  bridgeX = river(bridgeZ),
  sea = 0
const edge = (x, z) =>
  10.8 -
  hypot((x + 0.25) * 0.647, z + 0.5) +
  0.44 * sin(x * 1.07 + z * 0.48) +
  0.45 * cos(z * 0.95 - x * 0.41)
export const bank = (x, z) => min(edge(x, z), abs(x - river(z)) - span(z))
const hill = (x, z, c, d, w, h) => Math.exp(-(((x - c) / w) ** 2 + ((z - d) / h) ** 2))
export function level(x, z) {
  const b = bank(x, z)
  let y = 0.46 + 0.14 * sin(0.75 * x + 0.4 * z) + 0.11 * cos(z * 1.1) + 0.07 * sin(1.7 * x - 0.8 * z)
  y +=
    2.2 * hill(x, z, -5, -7.6, 4.4, 2.6) +
    1.6 * hill(x, z, 10, -6, 4, 2.7) +
    1.1 * hill(x, z, -7, 7, 3, 2.4)
  for (let s of sites) y = mix(y, s.y, 1 - smooth(0.1, 1.85, max(abs(x - s.x) - 2.8, abs(z - s.z) - 2.6)))
  y = mix(y, 0.44, smooth(2.25, 0.92, abs(z - bridgeZ)) * smooth(5, 2.6, abs(x - bridgeX)))
  const tidal = smooth(1.5, 0.25, edge(x, z))
  return mix(-0.37, y, smooth(-0.76, 0.94 + tidal * 0.5, b))
}
export const onBridge = (x, z) => abs(z - bridgeZ) < 0.91 && abs(x - bridgeX) < 2.89
export const deck = (x) => 0.485 + 0.39 * (1 - ((x - bridgeX) / 2.88) ** 2)
export function ground(x, z) {
  if (onBridge(x, z)) return deck(x)
  let h = level(x, z)
  for (const s of sites) {
    const d = z - s.z - s.front
    if (abs(x - s.x - s.dx) < 0.87 && d > -0.3 && d < 0.88) h = max(h, s.y + 0.31 * clamp(1 - d / 0.88))
  }
  return h
}
const roads = [
  [
    [-12, 3.84],
    [-10, 3.45],
    [-6, 3.75],
    [-3.5, 3.25],
    [-1, 3.06],
    [1.2, 3.47],
    [3.8, 3.5],
    [6, 3.5],
    [8.4, 3.17],
    [10.9, 2.92],
    [13.2, 3.63],
  ],
  [
    [-0.48, 0.58],
    [-0.47, 1.5],
    [-0.64, 2.6],
    [-0.5, 3.15],
  ],
  [
    [10, 0.65],
    [9.97, 2],
    [9.6, 3.07],
  ],
  [
    [-9.6, 1.52],
    [-9.6, 2.65],
    [-9.32, 3.47],
  ],
  [
    [-2.9, 3.25],
    [-1.9, 4.42],
    [-2.1, 6.15],
    [-0.72, 7.23],
    [0.68, 7.26],
  ],
].map((a) => new T.CatmullRomCurve3(a.map(([x, z]) => v(x, 0, z))))
const samples = roads.flatMap((r, i) =>
  r.getSpacedPoints(Math.ceil(r.getLength() * 6)).map((p) => [p.x, p.z, [0.85, 0.76, 0.73, 0.74, 0.56][i]]),
)
export function path(x, z) {
  let d = 5
  for (let j = 0; j < samples.length; j++) {
    const a = samples[j],
      dx = x - a[0],
      dz = z - a[1]
    if (abs(dx) > d + 1 || abs(dz) > d + 1) continue
    d = min(d, sqrt(dx * dx + dz * dz) - a[2])
  }
  return d
}
export const blocks = []
export const block = (x, z, w, d = w) => blocks.push({ x, z, w, d })
export function clear(x, z, items = blocks, r = 0.21) {
  return !items.some((i) => abs(x - i.x) < i.w / 2 + r && abs(z - i.z) < i.d / 2 + r)
}
export const walkable = (x, z) =>
  (onBridge(x, z) || (bank(x, z) > 0.33 && !(abs(z - bridgeZ) < 1.22 && abs(x - bridgeX) < 2.86))) &&
  clear(x, z)
export function land(root) {
  const geo = grid(268, 184, (u, t) => {
    const x = u * 37 - 18.5,
      z = 12 - 26 * t,
      h = level(x, z),
      b = bank(x, z)
    const a = sin(x * 1.38 + sin(z * 2)) + sin(z * 2.42 + cos(x * 2.9)) + 0.5 * cos(5 * z + x * 4)
    const sp = path(x, z) + 0.065 * a + rand(-0.09, 0.09)
    let c = blend(0x68ae76, 0xc5d857, clamp(0.5 + a * 0.17 + 0.12 * sin(x * 5 - z)))
    c.lerp(col(0x3a986b), 0.75 * smooth(0.88, 0.03, b))
    c.lerp(col(0xeab868), 0.6 * smooth(0.35, -0.03, sp))
    c.lerp(blend(0xe1a368, 0xffdf9c, clamp(0.56 + 0.18 * a)), smooth(0.1, -0.14, sp))
    c.lerp(col(0xfada99), smooth(0.39, 0.08, b))
    c.lerp(col(0xd5ac82), smooth(0.12, -0.14, b))
    for (const s of sites)
      c.multiplyScalar(0.58 + 0.42 * smooth(0.05, 1, max(abs(x - s.x) - 2.44, abs(z - s.z) - 1.93)))
    for (const q of blocks) {
      let dx = abs(x - q.x) - q.w * 0.5,
        dz = abs(z - q.z) - q.d * 0.5
      if (dx < 0.55 && dz < 0.55) c.multiplyScalar(0.55 + 0.45 * smooth(-0.12, 0.5, max(dx, dz)))
    }
    return [x, h, z, c.multiplyScalar(rand(0.94, 1.05))]
  })
  const m = obj(root, geo, 0xffffff)
  m.receiveShadow = true
  const stones = group(root)
  // Rounded, uneven slate setts follow the same spline and height field as the footpath.
  roads.forEach((r, j) => {
    let len = r.getLength()
    for (let k = 0.14; k < len; k += 0.35) {
      let t = k / len,
        a = r.getPointAt(t),
        n = r.getTangentAt(t)
      for (let side = -1; side <= 1; side++) {
        let off = side * rand(0.38, 0.53),
          x = a.x - n.z * off,
          z = a.z + n.x * off
        if (
          onBridge(x, z) ||
          bank(x, z) < 0.65 ||
          rand() > (side ? 0.45 : 0.68) ||
          (j > 0 && k > len - 0.7)
        )
          continue
        const w = rand(0.16, 0.28),
          d = rand(0.1, 0.17),
          c = pick([0xffddac, 0xf2cc99, 0xffe3b6, 0xeeba8c])
        const stone = oval(stones, c, x, level(x, z) + 0.002, z, w, 0.029, d, 8)
        stone.rotation.order = 'YXZ'
        stone.rotation.y = rand(-0.48, 0.48)
        stone.rotation.x = (level(x, z - 0.2) - level(x, z + 0.2)) / 0.4
        stone.rotation.z = (level(x + 0.2, z) - level(x - 0.2, z)) / 0.4
      }
    }
  })
  for (let i = 0; i < 560; i++) {
    let [x, z, w] = pick(samples),
      angle = rand(0, tau)
    x += cos(angle) * w * rand(0.45, 1.25)
    z += sin(angle) * w * rand(0.45, 1.25)
    if (onBridge(x, z) || bank(x, z) < 0.7) continue
    oval(
      stones,
      pick([0xc98857, 0xffe7b1, 0xf2b977]),
      x,
      level(x, z) + 0.015,
      z,
      rand(0.018, 0.061),
      0.013,
      0.028,
      6,
    )
  }
  pack(stones, false).name = 'gravel'
  return m
}
export function stream(root) {
  const surface = grid(206, 167, (u, t) => {
    let x = 56 * u - 28,
      z = 21 - 42 * t
    return [x, 0, z]
  })
  let pos = surface.attributes.position,
    depth = []
  for (let i = 0; i < pos.count; i++) depth.push(clamp(-bank(pos.getX(i), pos.getZ(i)), -1, 6))
  surface.setAttribute('depth', new T.Float32BufferAttribute(depth, 1))
  const material = new T.ShaderMaterial({
    uniforms: {
      clock: worldTime,
      night: dusk,
      mirror: { value: null },
      haze: { value: new T.Vector2() },
      mist: { value: new T.Color() },
      extent: { value: new T.Vector2(1, 1) },
    },
    vertexShader: `attribute float depth;
 varying float d; varying vec2 coord;
 void main(){coord=position.xz;d=depth;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float clock,night;
 uniform vec2 haze; uniform vec3 mist; uniform sampler2D mirror; uniform vec2 extent;
 varying float d; varying vec2 coord;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec2 p=coord; float t=clock;
 float farBlend=smoothstep(14.,19.8,max(abs(p.x)*.71,abs(p.y)));
 vec3 farSea=mix(vec3(.179,.539,.753),vec3(.013,.048,.16),night);
 vec3 c=farSea;
 if(farBlend<.99999){
 float a=noise(p*vec2(2.2,13.)+vec2(.36*t,-.67*t)),b=noise(p*vec2(1.4,6.)+vec2(-.2*t,-.42*t));
 float g=d+(a-.5)*.068+(b-.5)*.14+.034*sin(7.*p.x+t*1.8);
 vec3 base=mix(vec3(.39,.87,.65),vec3(.047,.64,.64),smoothstep(-.13,.68,g));
 base=mix(base,vec3(.025,.32,.53),smoothstep(.35,3.8,g+.6*b));
 base=mix(base,vec3(.132,.54,.76),smoothstep(3.,6.,g)*.61);
 vec2 uv=gl_FragCoord.xy/extent;
 vec3 refl=texture2D(mirror,vec2(uv.x,1.-uv.y)+vec2(.009*(a-.5),.024*(a+b-1.))).rgb;
 float froth=(1.-smoothstep(.012,.049,abs(g+.037)))*.83+(1.-smoothstep(.003,.019,abs(g-.115-.06*sin(2.*t))))*.34;
 float sun=smoothstep(.818,.911,a*.68+b*.38)*(.84-.71*smoothstep(1.,6.,g));
 c=base*mix(vec3(1.),vec3(.105,.15,.29),night)*(.80+.24*b+.06*a);
 c=mix(c,refl,.065+.3*smoothstep(.08,.8,d)*(1.-smoothstep(1.,4.,d)));
 c+=mix(vec3(.8,1.,.94),vec3(.18,.37,.6),night)*(sun*.61+froth*.52);
 c=mix(c,farSea,farBlend);
 }
 c=mix(c,mist,smoothstep(haze.x,haze.y,1./gl_FragCoord.w));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  })
  let water = new T.Mesh(surface, material)
  root.add(water)
  // Continue the same sea shader beyond the near-water mesh, including dawn and weather.
  const ocean = new T.PlaneGeometry(1600, 1600).rotateX(-PI / 2)
  ocean.setAttribute('depth', new T.Float32BufferAttribute([6, 6, 6, 6], 1))
  const oceanMaterial = material.clone()
  // Separate materials get the weather shader patch once each, while sharing live uniforms.
  oceanMaterial.uniforms = material.uniforms
  let beyond = new T.Mesh(ocean, oceanMaterial)
  beyond.position.y = -0.025
  root.add(beyond)
  const rt = new T.WebGLRenderTarget(432, 272),
    other = new T.PerspectiveCamera()
  material.uniforms.mirror.value = rt.texture
  let key = '',
    last = 0
  const clip = new T.Plane(v(0, 1, 0), -0.012)
  return function reflect(renderer, scene, camera, focus) {
    renderer.getDrawingBufferSize(material.uniforms.extent.value)
    material.uniforms.haze.value.set(scene.fog.near, scene.fog.far)
    material.uniforms.mist.value.copy(scene.fog.color)
    let next = [...camera.position, ...camera.quaternion, camera.aspect, camera.fov, dusk.value]
      .map((a) => Math.round(a * 1000))
      .join(',')
    if (
      key === next ||
      (last && performance.now() - last < 96 && key.split(',').at(-1) === next.split(',').at(-1))
    )
      return
    last = performance.now()
    key = next
    other.copy(camera)
    other.layers.set(0)
    other.position.y *= -1
    other.up.y = 1
    other.lookAt(focus.x, -focus.y, focus.z)
    water.visible = beyond.visible = false
    renderer.clippingPlanes = [clip]
    renderer.setRenderTarget(rt)
    renderer.render(scene, other)
    renderer.setRenderTarget(null)
    renderer.clippingPlanes = []
    water.visible = beyond.visible = true
  }
}
