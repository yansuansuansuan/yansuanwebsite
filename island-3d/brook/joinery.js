import * as T from 'three'
import {
  sin,
  cos,
  PI,
  sqrt,
  tau,
  rand,
  pick,
  group,
  glass,
  box,
  oval,
  lathe,
  pipe,
  ring,
  extrude,
  brass,
  cream,
  oak,
  cocoa,
  ink,
  blooms,
} from './studio.js'

// Profiled joinery and botanical details used both inside and outside.
export function arch(w, h) {
  const s = new T.Shape(),
    r = w / 2
  s.moveTo(-r, 0)
  s.lineTo(r, 0)
  s.lineTo(r, h - r)
  s.absarc(0, h - r, r, 0, PI)
  s.closePath()
  return s
}
export function petal(p, c, x, y, z, r, dir, tilt = -0.55) {
  const m = oval(p, c, x, y, z, r * 0.45, r * 0.16, r, 7)
  m.rotation.order = 'YXZ'
  m.rotation.set(tilt, dir, 0)
  return m
}
export function flower(p, x, y, z, r, c, face = 0, n = 6) {
  let center = group(p, x, y, z)
  center.rotation.set(face, 0, 0)
  for (let j = 0; j < n; j++) {
    let a = (tau * j) / n
    petal(center, c, r * 0.52 * sin(a), 0, r * 0.52 * cos(a), r * 0.58, a, -0.28).scale.x *= 1.35
  }
  oval(center, 0xffbf35, 0, r * 0.16, 0, 0.36 * r, r * 0.32, r * 0.36, 7)
}
export function posy(p, x, y, z, r, n = 6, colors = blooms) {
  for (let i = 0; i < n; i++) {
    let a = i * 2.4,
      h = rand(0.6, 1.25) * r,
      d = sqrt(i / n) * r
    let X = x + d * sin(a),
      Z = z + d * cos(a)
    pipe(p, 0x628b43, [x, y, z], [X, y + h, Z], 0.013, 0.01, 5)
    petal(p, pick([0x56873e, 0x8eb345, 0x337452]), X, y + h * 0.65, Z, r * 0.55, a, -0.56)
    flower(p, X, y + h, Z, r * rand(0.22, 0.39), pick(colors), rand(0.12, 1.3), 5)
  }
}
export function pot(p, x, y, z, r, flowers = true) {
  lathe(
    p,
    0xc96039,
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.69, 0],
      [r * 0.94, 1.25 * r],
      [r * 1.05, 1.3 * r],
      [r * 1.05, 1.52 * r],
      [0, 1.52 * r],
    ],
    14,
  )
  pipe(p, 0x56352d, [x, y + 1.52 * r, z], [x, y + 1.54 * r, z], r * 0.84)
  if (flowers) posy(p, x, y + 1.54 * r, z, r * 1.2)
  else
    for (let i = 0; i < 16; i++) {
      const a = 2.4 * i,
        d = sqrt(i / 16),
        len = r * rand(0.72, 1.57)
      let l = petal(
        p,
        pick([0x3e8856, 0x72b345, 0x639948]),
        x + sin(a) * d * len * 0.9,
        y + r * 1.37 + len * (1.1 - d * 0.8),
        z + cos(a) * d * len * 0.9,
        len,
        a,
        -1.6 + d * 1.45,
      )
      l.scale.y *= 0.55
    }
}
export function light(p, x, y, z, r) {
  const s = group(p, x, y, z)
  s.scale.setScalar(r)
  lathe(
    s,
    ink,
    0,
    0,
    0,
    [
      [0, -1.5],
      [0.93, -1.2],
      [0.87, -0.94],
      [0, -0.94],
    ],
    8,
  )
  lathe(
    s,
    0xffda77,
    0,
    0,
    0,
    [
      [0.72, -1],
      [0.93, 0.88],
    ],
    8,
    glass,
  )
  lathe(
    s,
    ink,
    0,
    0,
    0,
    [
      [0, 0.88],
      [1.23, 0.88],
      [1.23, 1],
      [0.42, 1.68],
      [0, 1.75],
    ],
    8,
  )
  for (let i = 0.125; i < 1; i += 0.25)
    pipe(
      s,
      ink,
      [sin(tau * i) * 0.73, -1, cos(tau * i) * 0.73],
      [sin(tau * i) * 0.95, 0.9, cos(tau * i) * 0.95],
      0.088,
    )
  oval(s, brass, 0, 1.75, 0, 0.25, 0.3, 0.25)
}
export function casement(p, x, y, z, w, h, trim = oak, sill = true) {
  let g = group(p, x, y, z)
  extrude(g, cocoa, arch(w + 0.13, h + 0.13), 0.09, 0, -0.065, 0, 0.025)
  extrude(g, trim, arch(w + 0.06, h + 0.06), 0.11, 0, -0.03, 0.045, 0.018)
  extrude(g, cream, arch(w - 0.07, h - 0.07), 0.06, 0, 0.035, 0.12)
  extrude(g, 0x60b3d3, arch(w - 0.16, h - 0.16), 0.025, 0, 0.085, 0.18, 0.01, glass)
  box(g, cream, 0, h / 2, 0.23, 0.046, h - 0.11, 0.05)
  for (const t of [h - w / 2, (h - w / 2) * 0.5]) box(g, cream, 0, t, 0.23, w - 0.12, 0.045, 0.053)
  for (const dir of [-1, 1])
    pipe(g, cream, [0, h - w / 2, 0.224], [dir * w * 0.31, h - w * 0.2, 0.224], 0.017)
  box(g, cream, 0, 0.01, 0.16, w + 0.26, 0.09, 0.39, 0.028)
  if (!sill) return
  box(g, oak, 0, -0.12, 0.26, w + 0.12, 0.25, 0.35, 0.03)
  for (let j = 0; j < 2; j++)
    box(g, j ? cream : brass, 0, -0.21 + j * 0.18, 0.26, w + 0.17, 0.044, 0.41, 0.012)
  for (let j = 0; j < 7; j++) {
    let xx = w * (j / 6 - 0.5)
    petal(g, pick([0x458352, 0x719a3d]), xx, 0.03, 0.38, 0.155, rand(-1, 1), rand(-1, 1))
    flower(g, xx, rand(0.06, 0.21), 0.4, 0.105, pick([0xff5065, 0xffab96, 0xffe2a3]), 1)
  }
}
export function roundel(p, x, y, z, r, clock = false) {
  let g = group(p, x, y, z)
  pipe(g, cocoa, [0, 0, 0], [0, 0, 0.16], r * 1.25, r * 1.25, 32)
  let m = pipe(g, clock ? cream : 0x5bbed9, [0, 0, 0.16], [0, 0, 0.21], r, r, 32)
  m.material = glass
  ring(g, brass, 0, 0, 0.218, r, 0.056)
  ring(g, cream, 0, 0, 0.234, r * 0.87, 0.022)
  if (!clock)
    for (let j = 0; j < 2; j++) box(g, cream, 0, 0, 0.23, 0.046, 1.74 * r, 0.04).rotation.z = (PI / 2) * j
  else {
    for (let i = 0; i < 12; i++)
      box(
        g,
        ink,
        0.7 * r * sin((PI * i) / 6),
        0.7 * r * cos((PI * i) / 6),
        0.241,
        0.033,
        0.105,
        0.022,
      ).rotation.z = (-PI * i) / 6
    pipe(g, cocoa, [0, 0, 0.25], [0.39 * r, 0.4 * r, 0.25], 0.028)
    pipe(g, cocoa, [0, 0, 0.25], [-0.36 * r, 0.2 * r, 0.25], 0.03)
    oval(g, brass, 0, 0, 0.27, 0.05, 0.05, 0.05)
  }
}
export function books(p, x, y, z, count = 6) {
  const colors = [0x55908b, 0xe5a241, 0x9c4145, 0x718aa2, 0x517064]
  for (let j = 0; j < count; j++) {
    let h = rand(0.21, 0.32),
      w = rand(0.06, 0.11),
      c = pick(colors)
    box(p, c, x + w / 2, y + h / 2, z, w, h, 0.19, 0.009)
    for (let t of [0.05, h - 0.05]) box(p, brass, x + w / 2, y + t, z + 0.096, w * 0.86, 0.014, 0.007)
    x += w + 0.009
  }
}
export function cup(p, x, y, z, r, c = cream) {
  lathe(
    p,
    c,
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.66, 0],
      [r, 0.92 * r],
      [r, 1.24 * r],
      [0.89 * r, 1.27 * r],
      [0.82 * r, r],
      [0, r],
    ],
    16,
  )
  pipe(p, 0x703825, [x, y + r, z], [x, y + 1.04 * r, z], 0.87 * r)
  ring(p, c, x + r, y + 0.72 * r, z, 0.46 * r, 0.12 * r, 12)
  pipe(p, c, [x, y - 0.04 * r, z], [x, y + 0.04 * r, z], r * 1.48, r * 1.65, 18)
}
