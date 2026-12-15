import * as T from 'three'
import { sin, cos, max, v, reset, rand, pick, group, paint, oval } from './studio.js'
import { sites, bridgeX, bridgeZ, level } from './valley.js'

export const lamps = [
  [-2.04, 2.17],
  [-7.14, 2.51],
  [8.33, 1.92],
  [-2.967, 5.28],
  [-11.4, 4.71],
].map(([x, z]) => [x, level(x, z) + 2.237, z])
for (let dx of [-2.67, 2.67]) for (let dz of [1.052, -1.052]) lamps.push([bridgeX + dx, 1.67, bridgeZ + dz])
for (let s of sites) {
  lamps.push([s.x + s.dx - 0.861, s.y + 1.98, s.z + s.front + 0.29])
  for (let i of [-1, 1]) lamps.push([s.x + 1.5 * i, s.y + 1.53, s.z + 2.39])
}
const lampshade = () => {
  let canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  let ctx = canvas.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let [x, c] of [
    [0, '#ffffdb'],
    [0.18, '#ffc85679'],
    [0.47, '#ff943525'],
    [1, '#ff602300'],
  ])
    g.addColorStop(x, c)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}
export function atmosphere(scene) {
  reset(184)
  const glow = lampshade(),
    nightlights = group(scene)
  const spriteMat = new T.SpriteMaterial({
    map: glow,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.61,
  })
  for (let [x, y, z] of lamps) {
    let s = new T.Sprite(spriteMat)
    s.position.set(x, y, z)
    nightlights.add(s)
    s.scale.setScalar(1.83)
  }
  const particles = group(scene),
    petals = []
  let fire = new T.SpriteMaterial({
    map: glow,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  for (let i = 0; i < 63; i++) {
    let m = oval(particles, 0xffbed2, 0, 0, 0, 0.03, 0.009, 0.049, 6)
    m.material = new T.MeshBasicMaterial({ color: pick([0xffb394, 0xffd6d3, 0xffc6ae]) })
    const s = new T.Sprite(fire)
    nightlights.add(s)
    petals.push({ x: rand(-12, 12), z: rand(-6, 6), y: rand(0, 7), m, s })
  }
  return (t, n, precipitation = false) => {
    nightlights.visible = !!n
    particles.visible = !n && !precipitation
    for (let { x, y, z, m, s } of petals) {
      if (n) {
        s.position.set(x + sin(t + y), 1.41 + 0.52 * cos(t + y * z), z + cos(t + x))
        s.scale.setScalar(0.07 + 0.17 * (1 + sin(2 * t + x * y)))
      } else {
        m.position.set(x + 0.32 * sin(t * 0.9 + z), 7 - ((y + t * 0.43) % 7), z + cos(t * 0.53 + x))
        m.rotation.set(x + t * 1.38, t * 1.21 + y, y + t)
      }
    }
  }
}
// Precomputed hemispherical visibility is stored separately, so mesh edits still work before rebaking.
export async function occlusion(root, name, lights) {
  const meshes = []
  root.traverse((o) => {
    if (o.isMesh && o.material === paint) meshes.push(o)
  })
  root.updateMatrixWorld(true)
  for (const m of meshes) {
    let g = m.geometry,
      a = g.attributes.position,
      colors = new Float32Array(a.count * 3),
      P = v()
    for (let i = 0; i < a.count; i++) {
      P.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)
      let f = 0
      for (const [x, y, z] of lights) {
        let d = (x - P.x) ** 2 + (z - P.z) ** 2 + (0.73 * (y - P.y)) ** 2
        if (d < 9) f += max(0, 1 / (0.85 + d) - 0.108)
      }
      colors[i * 3] = f * 1.12
      colors[i * 3 + 1] = f * 0.43
      colors[i * 3 + 2] = f * 0.091
    }
    g.setAttribute('spill', new T.BufferAttribute(colors, 3))
  }
  if (new URLSearchParams(location.search).has('bake')) return
  try {
    const data = await fetch(new URL(name + '.ao', import.meta.url))
    if (!data.ok) return
    const ao = new Uint8Array(await data.arrayBuffer())
    if (ao.length !== meshes.reduce((a, m) => a + m.geometry.attributes.color.count, 0)) {
      console.warn('Lighting data needs to be baked again', name)
      return
    }
    root.userData.occlusion = ao.length
    let j = 0
    for (const m of meshes) {
      const c = m.geometry.attributes.color
      for (let i = 0; i < c.count; i++) {
        const weight = ao[j++] / 255
        const a = name === 'village' ? 0.3 + 0.7 * weight : weight
        c.setXYZ(i, c.getX(i) * a, c.getY(i) * a, c.getZ(i) * (0.092 + 0.908 * a))
      }
      c.needsUpdate = true
    }
  } catch {
    console.warn('Using direct lighting', name)
  }
}
