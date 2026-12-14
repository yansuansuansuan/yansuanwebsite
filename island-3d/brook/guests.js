import * as T from 'three'
import { sin, cos, PI, group, oval, pack } from './studio.js'
import { river } from './valley.js'

// Each bird follows the leader's trail with its own time offset.
function waterfowl(root, young) {
  const g = group(root),
    white = young ? 0xffce4b : 0xfff3ce
  oval(g, white, 0, 0.134, 0, 0.217, 0.174, 0.324, 18)
  oval(g, white, 0, 0.368, 0.189, 0.156, 0.172, 0.163, 16)
  oval(g, 0xff8a21, 0, 0.327, 0.353, 0.099, 0.044, 0.113, 12)
  oval(g, white, 0, 0.206, -0.263, 0.117, 0.058, 0.123).rotation.x = 0.5
  for (let d of [-1, 1]) {
    oval(g, 0x493037, d * 0.1, 0.394, 0.316, 0.026, 0.031, 0.017)
    oval(g, 0xffffff, d * 0.098, 0.405, 0.332, 0.008, 0.008, 0.008)
    oval(g, young ? 0xf6a031 : 0xf7d6ad, d * 0.186, 0.174, -0.047, 0.064, 0.093, 0.199, 14).rotation.x =
      0.22
  }
  pack(g, false)
  if (young) g.scale.setScalar(0.62)
  const circles = []
  for (let i = 0; i < 2; i++) {
    let m = new T.Mesh(
      new T.RingGeometry(0.296, 0.316, 32),
      new T.MeshBasicMaterial({ color: 0xfffbd5, transparent: true, depthWrite: false }),
    )
    m.rotation.x = -PI / 2
    g.add(m)
    circles.push(m)
  }
  return { g, circles }
}
export function brookLife(root) {
  const birds = [0, 1, 2].map((i) => waterfowl(root, !!i))
  const track = (t) => {
    const z = 0.46 + 1.31 * cos(t)
    return [river(z) + 0.62 * sin(t), z]
  }
  return (t) => {
    birds.forEach(({ g, circles }, i) => {
      let a = t * 0.376 - 0.65 * i + 0.726
      let [x, z] = track(a),
        [nx, nz] = track(a + 0.045)
      g.position.set(x, sin(t * 3 + i) * 0.012, z)
      g.rotation.y = Math.atan2(nx - x, nz - z)
      for (let [j, m] of circles.entries()) {
        const f = (t * 0.69 + i * 0.3 + j * 0.5) % 1
        m.position.set(0, 0.026 - g.position.y, -f * 0.312)
        m.material.opacity = 0.53 * (1 - f)
        m.scale.set(1 + 0.63 * f, 1.24 + f, 1)
      }
    })
  }
}
