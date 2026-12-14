import * as T from 'three'
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js'

export const { sin, cos, PI, sqrt, abs, hypot, pow, max, min } = Math,
  tau = 2 * PI
export const v = (...a) => new T.Vector3(...a),
  clamp = (n, a = 0, b = 1) => max(a, min(n, b)),
  mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, x) => {
  let t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const col = (c) => new T.Color(c),
  tint = (c, d) => col(c).multiplyScalar(d),
  blend = (a, b, t) => col(a).lerp(col(b), t)
let seed
export function reset(s) {
  seed = s
}
reset(321)
export function rand(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return mix(a, b, seed / 4294967296)
}
export const pick = (a) => a[Math.floor(rand(0, a.length))]
export function group(p, x = 0, y = 0, z = 0, ry = 0) {
  const g = new T.Group()
  p.add(g)
  g.position.set(x, y, z)
  g.rotation.y = ry
  return g
}
export const worldTime = { value: 0 },
  dusk = { value: 0 },
  paint = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  glass = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: 0xffb353 })
// Uneven pigment in world space, shared by cut stone, painted boards and plaster.
paint.onBeforeCompile = (s) => {
  s.uniforms.dusk = dusk
  s.vertexShader =
    'attribute vec3 spill; varying vec3 bounce; varying vec3 wP;\n' +
    s.vertexShader.replace(
      '#include <worldpos_vertex>',
      '#include <worldpos_vertex>\nbounce=spill;wP=(modelMatrix*vec4(transformed,1.)).xyz;',
    )
  s.fragmentShader =
    `uniform float dusk; varying vec3 bounce; varying vec3 wP;
 float grain(vec3 p) {
  vec3 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 k=dot(i,vec3(1.,79.,123.))+vec4(0.,1.,79.,80.);
  vec4 h=mix(fract(sin(k)*437.25),fract(sin(k+123.)*437.25),f.z);
  return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5;
 }\n` +
    s.fragmentShader
      .replace(
        '#include <opaque_fragment>',
        'outgoingLight+=bounce*dusk*(diffuseColor.rgb+.065);\n#include <opaque_fragment>',
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=1.+.075*grain(wP*7.)+.085*grain(wP*55.);',
      )
}
glass.onBeforeCompile = (s) => {
  s.uniforms.dusk = dusk
  s.vertexShader =
    'varying vec3 pane;\n' +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\npane=(modelMatrix*vec4(transformed,1.)).xyz;',
    )
  s.fragmentShader =
    'uniform float dusk; varying vec3 pane;\n' +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
  float h=fract(.56*pane.y+.87*(pane.x+pane.z));
  float edge=(smoothstep(.61,.62,h)-smoothstep(.68,.69,h))*.16+(smoothstep(.71,.72,h)-smoothstep(.735,.74,h))*.095;
  float amp=.88+.12*sin((pane.y-.6)*3.6);
  outgoingLight=outgoingLight*amp+vec3(.7,1.,1.)*edge*(1.-dusk);
  #include <opaque_fragment>`,
    )
}
paint.defaultAttributeValues = { ...paint.defaultAttributeValues, spill: [0, 0, 0] }
const cache = new Map()
function shape(key, fn) {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key)
}
export function obj(p, g, c, x = 0, y = 0, z = 0, mat = paint) {
  const m = new T.Mesh(g, mat)
  m.position.set(x, y, z)
  m.userData.ink = col(c)
  p.add(m)
  return m
}
export function box(p, c, x, y, z, w, h, d, r = 0) {
  let g = r
    ? shape([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r))
    : shape('block', () => new T.BoxGeometry())
  const m = obj(p, g, c, x, y, z)
  if (!r) m.scale.set(w, h, d)
  return m
}
export function oval(p, c, x, y, z, w, h, d, n = 10) {
  const m = obj(
    p,
    shape('o' + n, () => new T.SphereGeometry(1, n, max(4, Math.floor(n * 0.6)))),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
export function lathe(p, c, x, y, z, path, n = 20, mat = paint) {
  const g = shape(
    'l' + n + ',' + path.flat().join(),
    () =>
      new T.LatheGeometry(
        path.map((a) => new T.Vector2(...a)),
        n,
      ),
  )
  return obj(p, g, c, x, y, z, mat)
}
export function pipe(p, c, a, b, r, s = r, n = 8) {
  const A = v(...a),
    B = v(...b),
    dir = B.clone().sub(A),
    k = s / r
  let m = obj(
    p,
    shape('c' + n + ',' + k, () => new T.CylinderGeometry(k, 1, 1, n)),
    c,
    ...A.lerp(B, 0.5).toArray(),
  )
  m.scale.set(r, dir.length(), r)
  m.quaternion.setFromUnitVectors(v(0, 1, 0), dir.normalize())
  return m
}
export function line(p, c, points, r, n = 14, rad = 7) {
  const curve = new T.CatmullRomCurve3(points.map((a) => v(...a)))
  return obj(p, new T.TubeGeometry(curve, n, r, rad, false), c)
}
export function ring(p, c, x, y, z, r, t, n = 32) {
  return obj(
    p,
    shape('r' + [r, t, n].join(), () => new T.TorusGeometry(r, t, 7, n)),
    c,
    x,
    y,
    z,
  )
}
export function grid(u, v, fn) {
  const pos = [],
    idx = [],
    rgb = [],
    uv = []
  for (let j = 0; j <= v; j++)
    for (let i = 0; i <= u; i++) {
      const [x, y, z, c] = fn(i / u, j / v, i, j)
      pos.push(x, y, z)
      uv.push(i / u, j / v)
      if (c != null) rgb.push(...col(c).toArray())
      if (i && j) {
        let a = j * (u + 1) + i
        idx.push(a - u - 2, a - u - 1, a, a - u - 2, a, a - 1)
      }
    }
  let g = new T.BufferGeometry()
  for (const [k, d, l] of [
    ['position', pos, 3],
    ['color', rgb, 3],
    ['uv', uv, 2],
  ])
    if (d.length) g.setAttribute(k, new T.Float32BufferAttribute(d, l))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function extrude(p, c, shape, depth, x, y, z, r = 0.015, mat = paint) {
  let g = new T.ExtrudeGeometry(shape, {
    depth,
    bevelSegments: 2,
    bevelSize: r,
    bevelThickness: r,
    bevelEnabled: r > 0,
    curveSegments: 12,
  })
  return obj(p, g, c, x, y, z, mat)
}
// Bake local transforms, color variations and normals into indexed streams by material.
export function pack(root, cast = true) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map(),
    temp = v(),
    rgb = col('white')
  root.traverse((m) => {
    if (!m.isMesh) return
    let b = sets.get(m.material)
    if (!b) {
      b = { p: [], n: [], c: [], ix: [] }
      sets.set(m.material, b)
    }
    let g = m.geometry,
      attr = g.attributes,
      base = b.p.length / 3,
      mt = inv.clone().multiply(m.matrixWorld),
      nm = new T.Matrix3().getNormalMatrix(mt)
    const ink = m.userData.ink || col('white')
    for (let i = 0; i < attr.position.count; i++) {
      temp.fromBufferAttribute(attr.position, i).applyMatrix4(mt)
      b.p.push(temp.x, temp.y, temp.z)
      temp.fromBufferAttribute(attr.normal, i).applyNormalMatrix(nm)
      b.n.push(temp.x, temp.y, temp.z)
      rgb.copy(ink)
      if (attr.color) rgb.multiply(col().fromBufferAttribute(attr.color, i))
      b.c.push(rgb.r, rgb.g, rgb.b)
      if (!g.index) b.ix.push(base + i)
    }
    if (g.index) for (const a of g.index.array) b.ix.push(a + base)
  })
  root.clear()
  for (const [mat, b] of sets) {
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3))
    g.setIndex(b.ix)
    let m = new T.Mesh(g, mat)
    root.add(m)
    m.castShadow = cast && mat !== glass
    m.receiveShadow = true
  }
  return root
}
export function shade(p, x, y, z, w, d, opacity = 0.48) {
  let tex = shape('contact', () => {
    let c = document.createElement('canvas')
    c.width = c.height = 96
    let ctx = c.getContext('2d'),
      g = ctx.createRadialGradient(48, 48, 1, 48, 48, 48)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.4, '#ffffffa6')
    g.addColorStop(1, '#ffffff00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 96, 96)
    return new T.CanvasTexture(c)
  })
  let s = new T.Mesh(
    shape('plane', () => new T.PlaneGeometry()),
    new T.MeshBasicMaterial({
      color: 0x382238,
      map: tex,
      depthWrite: false,
      transparent: true,
      opacity,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  )
  s.rotation.x = -PI / 2
  s.scale.set(w, d, 1)
  s.position.set(x, y, z)
  p.add(s)
  return s
}
export const brass = 0xe49b45,
  cream = 0xffe9bc,
  oak = 0x9e5738,
  cocoa = 0x603543,
  ink = 0x354051
export const blooms = [0xff7580, 0xffffde, 0xffbe3d, 0xffabc1, 0xb292f1]
