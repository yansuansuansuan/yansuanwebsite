import { snowPatch, snowCap, lanternSnow } from './snow.js?v=lived1'
import * as T from 'three'
import {
  sin,
  cos,
  PI,
  sqrt,
  abs,
  hypot,
  pow,
  max,
  min,
  tau,
  mix,
  tint,
  blend,
  rand,
  pick,
  group,
  obj,
  box,
  oval,
  lathe,
  pipe,
  line,
  ring,
  grid,
  extrude,
  pack,
  shade,
  brass,
  cream,
  cocoa,
  ink,
} from './studio.js'
import { block } from './valley.js'
import { arch, light, casement, roundel, pot, flower, petal, cup } from './joinery.js'

const tile = [0xda5335, 0xe67541, 0xc53d32, 0xc04a36, 0xee7645],
  slate = [0x2f6480, 0x47758c, 0x386289, 0x3f8291, 0x415780],
  plum = [0x834354, 0xa4575b, 0x764154, 0x964459]
const timbers = 0x874036,
  wall = 0xffedbf,
  white = 0xfff3cc
// Cross-gables use a flared section, with offset courses of overlapping fish-scale shingles.
function gable(g, w, d, h, rise, palette, plaster = wall) {
  let W = w + 0.26,
    D = d + 0.31,
    H = h + rise
  const roof = (t) => H - rise * (t + 0.1 * sin(t * PI))
  const profile = new T.Shape()
  profile.moveTo(-w, h - 0.09)
  profile.lineTo(w, h - 0.09)
  for (let i = 10; i >= -10; i--) profile.lineTo((i * w) / 10, roof(abs((i * w) / 10 / W)) - 0.119)
  profile.closePath()
  extrude(g, plaster, profile, d * 2, 0, 0, -d, 0)
  for (let side of [-1, 1]) {
    let path = Array.from({ length: 13 }, (_, i) => [((W * i) / 12) * side, roof(i / 12)])
    const pts = (z) => path.map(([x, y]) => [x, y, z])
    obj(
      g,
      grid(12, 1, (t, a) => [W * t * side, roof(t), D * (2 * a - 1)]),
      tint(palette[0], 0.48),
    )
    box(g, timbers, W * side, h - 0.052, 0, 0.16, 0.19, D * 2 + 0.12, 0.025)
    box(g, cream, (W + 0.077) * side, h - 0.02, 0, 0.031, 0.076, D * 2 + 0.1)
    const cols = Math.ceil((D * 2) / 0.395),
      rows = Math.ceil(hypot(W, rise) / 0.266)
    for (let row = 0; row < rows; row++) {
      const off = row % 2 ? 0.5 : 0
      for (let j = 0; j < cols + (off ? 1 : 0); j++) {
        let l = max(j - off, 0),
          r = min(j + 1 - off, cols),
          c = blend(pick(palette), palette[1], 0.34)
        const geo = grid(5, 2, (a, b) => {
          const lip = b === 1
          b = min(1, b * 2)
          let f = sin(a * PI),
            t = (row + b * (0.98 + 0.205 * f)) / rows
          return [
            side * W * t,
            roof(t) + 0.03 + b * (0.052 + 0.022 * f) - (lip ? 0.099 : 0),
            D * ((2 * (mix(l, r, a) + 0.007)) / cols - 1),
            tint(c, (lip ? 0.48 : 0.83 + 0.53 * b) * (0.9 + 0.17 * f) * (1.08 - (row / rows) * 0.19)),
          ]
        })
        obj(g, geo, 0xffffff)
      }
    }
    const edge = (i, a) => [0,.34,.76,1.035][i] + (i===1?.076:i===2?.089:i===3?.018:0) *
      (.68*sin(a*15+side*.7)+.32*cos(a*28))
    for(let i=0;i<3;i++) snowPatch(g,i+1,55,22,(a,b)=>{
      const t=mix(edge(i,a),edge(i+1,a),b), x=W*t
      const z=(2*a-1)*(D+.004)+.028*sin(t*12+a*3)*(2*a-1)
      const shingle=roof(t)+.106+.02*sin(z*6+t*8)**2
      const peak=H+.06+sqrt(max(0,.149**2-x*x))
      const top=x<.17?max(shingle,mix(peak,shingle,min(1,(x/.17)**3))):shingle
      const feather=.56+.4*sin(a*12+t*8)**2
      const ridgeClearance=.038*max(0,1-x/.3)**2
      return [side*x,top+.027+(.088-.034*t)*feather+ridgeClearance,z]
    })
    for (let z of [D, -D]) {
      line(g, timbers, pts(z), 0.126, 16, 9)
      line(g, cream, pts(z + Math.sign(z) * 0.103), 0.043, 16)
      let xx = side * (w - 0.15)
      pipe(g, timbers, [xx, h - 0.38, d + 0.073], [0, H - 0.19, d + 0.073], 0.078)
    }
  }
  for (let k = -D; k < D; k += 0.31)
    pipe(g, blend(palette[3], timbers, 0.36), [0, H + 0.05, k], [0, H + 0.05, k + 0.34], 0.124, 0.14, 12)
  for (let z of [-D, D]) oval(g, brass, 0, H + 0.065, z, 0.142, 0.16, 0.14)
}
function entry(g, color) {
  const h = 1.97,
    w = 1.29
  extrude(g, timbers, arch(1.57, 2.16), 0.18, 0, 0.265, 0.01, 0.047)
  extrude(g, cream, arch(1.39, 2.05), 0.14, 0, 0.3, 0.11, 0.035)
  extrude(g, tint(color, 0.61), arch(w, h), 0.1, 0, 0.3, 0.175)
  for (let j = -4; j <= 4; j++) {
    let x = j * 0.14,
      height = h - 0.655 + sqrt(0.64 ** 2 - max(0, abs(x) - 0.044) ** 2)
    box(g, tint(color, rand(0.82, 1.13)), x, 0.304 + height / 2, 0.29, 0.138, height, 0.07, 0.009)
  }
  roundel(g, 0, 1.689, 0.315, 0.288)
  for (const y of [0.5, 1.27]) {
    box(g, ink, -0.47, y, 0.356, 0.35, 0.051, 0.025)
    oval(g, brass, -0.31, y, 0.369, 0.035, 0.035, 0.027)
  }
  box(g, brass, 0, 0.85, 0.33, 0.44, 0.11, 0.049, 0.018)
  box(g, cocoa, 0, 0.85, 0.358, 0.38, 0.04, 0.017)
  oval(g, brass, 0.414, 1.05, 0.395, 0.083, 0.083, 0.085)
  for (let j = 0; j < 3; j++) {
    box(g, 0xae7651, 0, 0.048 + j * 0.097, 0.77 - j * 0.22, 1.96 - j * 0.13, 0.125, 0.48, 0.035)
    box(g, 0xffd9a1, 0, 0.1 + j * 0.097, 0.77 - j * 0.22, 2.0 - j * 0.13, 0.058, 0.51, 0.023)
  }
}
function season(parent, mode) {
  const g = group(parent)
  g.userData.floraSeason = mode
  g.visible = mode === 'warm'
  return g
}
function windowBox(p, x, y, z, w, h, trim, sill = true) {
  casement(p, x, y, z, w, h, trim, sill)
  if (!sill) return
  const window = p.children.at(-1)
  // Each of the seven original planter bunches is one leaf mesh and one flower group.
  const plants = window.children.slice(-14)
  const warm = season(window, 'warm'), cold = season(window, 'cold')
  plants.forEach((item) => warm.add(item))
  for (let j = 0; j < 7; j++) {
    const px = w * (j / 6 - .5)
    petal(cold, j % 2 ? 0x5d7960 : 0x435f52, px, .015, .38, .103, j * 2.4, -1.14)
    if (j % 2 === 0)
      pipe(cold, 0x948263, [px,-.025,.36], [px+.035,.144,.40], .009, .005, 5)
  }
}
function planter(p, x, y, z, r) {
  const detail = group(p)
  pot(detail, x, y, z, r)
  // Keep the common terracotta and soil; switch only living details.
  const stems = detail.children.slice(2)
  const warm = season(detail, 'warm'), cold = season(detail, 'cold')
  stems.forEach((item) => warm.add(item))
  for (let j = 0; j < 9; j++) {
    const a = j * 2.4, d = sqrt(j/9)*r*.68
    petal(cold, j % 2 ? 0x648263 : 0x415f4f, x+sin(a)*d, y+r*(1.83-.21*d/r), z+cos(a)*d, r*.58, a, -.65-j*.11)
  }
}
function turreting(p, x, z, y, r, height, palette, clock) {
  let g = group(p, x, 0, z)
  lathe(
    g,
    wall,
    0,
    0,
    0,
    [
      [0, 0],
      [r * 1.06, 0],
      [r, 0.52],
      [r, y],
      [0, y],
    ],
    32,
  )
  for (let i of [0.17, 0.48, 2.56, y - 0.21, y - 0.05]) {
    pipe(g, i < 1 ? 0xc68158 : timbers, [0, i - 0.07, 0], [0, i + 0.07, 0], r + 0.075, r + 0.075, 32)
    pipe(g, cream, [0, i + 0.06, 0], [0, i + 0.111, 0], r + 0.081, r + 0.081, 32)
  }
  for (let i of [-1, 0, 1, 2]) {
    let panel = group(g, 0, 0, 0, (i * PI) / 2)
    windowBox(panel, 0, 0.96, r * 0.94, 0.79, 1.23, timbers, i === 0)
    roundel(panel, 0, y - 0.98, r * 0.98, clock ? 0.47 : 0.29, clock)
  }
  const R = (t) => r * (1.3 * pow(1 - t, 1.76) + 0.054)
  let rows = 13
  for (let j = 0; j < rows; j++) {
    let n = max(5, Math.floor(17 * R(j / rows)))
    const geo = grid(n * 4, 3, (u, b) => {
      const lip = b === 0
      b = max(0, (3 * b - 1) * 0.5)
      let a = u * tau + j * 0.237,
        f = abs(sin(u * n * PI)),
        t = (j + 1 - b * (1 + 0.16 * f)) / rows
      let rad = R(t) + 0.075 * (1 - b) + 0.017 * f - (lip ? 0.118 : 0)
      return [
        sin(a) * rad,
        y + t * height,
        cos(a) * rad,
        tint(blend(palette[j % 5], palette[1], 0.46), (lip ? 0.47 : 0.8 + 0.72 * (1 - b)) * (1 + 0.09 * f)),
      ]
    })
    obj(g, geo, 0xffffff)
  }
  // Follow the curved tower tiles instead of hiding the turret in a white cone.
  for(let band=0;band<3;band++) snowPatch(g,band+1,64,22,(u,b)=>{
    const a=u*tau
    const wobble=.034*sin(7*a)+.021*cos(11*a)
    const lo=[.60+wobble,.32+wobble,.035+wobble*.42][band],
      hi=[.985,.60+wobble,.32+wobble][band]
    const t=mix(lo,hi,b), rad=R(t)+.104+.026*sin(8*a+t*9)**2
    return [sin(a)*rad,y+t*height+.028,cos(a)*rad]
  })
  const top = y + height
  lathe(
    g,
    brass,
    0,
    top - 0.1,
    0,
    [
      [0.19, 0],
      [0.085, 0.2],
      [0.046, 0.57],
      [0, 0.79],
    ],
    14,
  )
  oval(g, brass, 0, top + 0.16, 0, 0.123, 0.15, 0.123)
  let pennant = grid(8, 1, (u, t) => [
    u * 0.7,
    top + 0.27 + 0.25 * u + 0.245 * t * (1 - u),
    sin(u * 6) * 0.1,
  ])
  obj(g, pennant, 0xff5141)
}
function chimney(g, x, z, y) {
  box(g, 0xffd298, x, y - 1, z, 0.62, 2, 0.64, 0.048)
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 2; i++)
      if (rand() > 0.54)
        box(
          g,
          pick([0xd9885d, 0xca6846]),
          x + (i - 0.5) * 0.31,
          y - 0.21 * j - 0.27,
          z + 0.32,
          0.28,
          0.118,
          0.027,
          0.012,
        )
  box(g, timbers, x, y - 0.09, z, 0.77, 0.14, 0.78, 0.037)
  box(g, cream, x, y + 0.04, z, 0.81, 0.16, 0.82, 0.043)
  for (let i of [-1, 1]) snowCap(g,2,x,y+.124,z+i*.30,.36,.095,.056)
  for (let i of [-1, 1])
    lathe(
      g,
      0xa75139,
      x + 0.165 * i,
      y + 0.12,
      z,
      [
        [0.16, 0],
        [0.105, 0.25],
        [0.146, 0.29],
        [0.146, 0.36],
        [0.1, 0.36],
        [0.1, 0.23],
      ],
      12,
    )
}
function vine(p, x, y, z, n) {
  const warm = season(p, 'warm'), cold = season(p, 'cold')
  const path = []
  for (let i = 0; i < n; i++) {
    let a = x + sin(i * 0.65) * 0.13,
      b = y + i * 0.099
    path.push([a, b, z])
    petal(
      warm,
      pick([0x34774b, 0x669c43, 0x8ab348]),
      a + rand(-0.08, 0.08),
      b,
      z + 0.06,
      0.148,
      rand(-2, 2),
      rand(0.2, 1.4),
    )
    if (rand() > 0.57)
      flower(
        warm,
        a + rand(-0.12, 0.12),
        b,
        z + 0.16,
        rand(0.07, 0.118),
        pick([0xfc5062, 0xffb387, 0xffe6ae]),
        1.34,
      )
  }
  line(warm, 0x58642c, path, 0.017)
  line(cold, 0x88624d, path, .017)
  for (let j = 2; j < path.length; j += 3) {
    const [x,y,z] = path[j], d = j % 2 ? 1 : -1
    pipe(cold, 0x997761, [x,y,z], [x+.084*d,y+.092,z+.04], .009, .0035, 5)
  }
}
function awning(p, x, y, z, w, c) {
  snowPatch(p,2,32,12,(u,b)=>{
    const t=b*(.7+.17*sin(u*16)**2)
    return [x+w*(u-.5),y-.47*t*t+.031+.034*sin(u*PI)*sin(b*PI),z+.82*sin(t*1.57)]
  })
  for (let j = 0; j < 9; j++) {
    let color = j % 2 ? cream : c,
      mid = x + w * ((j + 0.5) / 9 - 0.5)
    obj(
      p,
      grid(1, 7, (u, t) => [mid + ((u - 0.5) * w) / 9, y - 0.47 * t * t, z + 0.82 * sin(t * 1.57)]),
      color,
    )
    const s = arch(w / 9, 0.27)
    extrude(p, color, s, 0.028, mid, y - 0.46, z + 0.81, 0.003).rotation.z = PI
  }
}
export function build(root, s) {
  const home = s.id === 'home',
    tea = s.id === 'tea',
    bank = s.id === 'bank'
  const all = group(root, s.x, s.y, s.z),
    g = group(all)
  const W = home ? 2.56 : 2.37,
    D = 1.86,
    H = home ? 2.94 : 2.82,
    palette = home ? tile : tea ? slate : plum,
    trim = tea ? 0x276962 : timbers
  block(s.x, s.z, 2 * W, 2 * D)
  box(g, wall, 0, (H - 0.33) / 2, 0, W * 2, H + 0.33, D * 2, 0.076)
  for (let i = 0; i < 2; i++) {
    let z = i ? D : -D
    for (let j = -5; j <= 5; j++)
      for (let k = 0; k < 3; k++) {
        let x = (j + 0.5 * (k % 2)) * W * 0.19
        if (x > W) continue
        box(
          g,
          pick([0xe8ac77, 0xf2c48b, 0xcb885d, 0xe39c69]),
          x,
          k * 0.206 - 0.027,
          z,
          W * 0.183,
          0.197,
          0.19,
          0.026,
        )
      }
    if (!i)
      for (let x of [-1.41, 0, 1.41]) {
        let rear = group(g, x, 0, z, PI)
        casement(rear, 0, 1, 0, 1, 1.35, trim, false)
      }
    for (let x of [-W, W]) {
      box(g, trim, x, 1.61, z, 0.158, 2.52, 0.186, 0.026)
      for (let j = 0; j < 5; j++)
        box(
          g,
          j % 2 ? 0xe3a978 : 0xffd6a0,
          x,
          0.18 + j * 0.26,
          z,
          j % 2 ? 0.32 : 0.245,
          0.231,
          j % 2 ? 0.245 : 0.32,
          0.026,
        )
      pipe(g, trim, [x, 2.01, z], [x * 0.73, 2.77, z], 0.071)
    }
    box(g, trim, 0, H - 0.2, z, W * 2, 0.158, 0.16, 0.02)
    box(g, trim, 0, 0.58, z, 2 * W, 0.101, 0.215, 0.015)
  }
  for (let d of [-1, 1]) {
    let side = group(g, d * W, 0, 0, (d * PI) / 2)
    for (let x of [-0.82, 0.82])
      if (!home || d > 0 || x < 0) casement(side, x, 0.98, 0, 0.95, 1.36, trim, false)
    for (let y of [0.25, 0.53, H - 0.18]) box(side, trim, 0, y, 0, D * 2, 0.125, 0.14)
    roundel(side, 0, H + 0.56, 0, 0.4)
  }
  const main = group(g, 0, 0, 0, PI / 2)
  gable(main, D, W, H, home ? 2.0 : 1.83, palette)
  if (home) {
    let porch = group(g, s.dx, 0, D + 0.38)
    box(porch, white, 0, 1.28, 0, 1.96, 2.8, 0.84, 0.036)
    gable(porch, 0.98, 0.48, 2.619, 1.31, tile)
    roundel(porch, 0, 3.04, 0.48, 0.334)
    entry(group(porch, 0, 0, 0.413), 0x298786)
    block(s.x + s.dx, s.z + D + 0.4, 1.96, 0.8)
    turreting(g, -2.12, 1.43, 4.38, 0.894, 2.19, slate, false)
    block(s.x - 2.05, s.z + 1.15, 1.84, 2.32)
    windowBox(g, 1.47, 0.97, D, 1.31, 1.49, trim)
    let dormer = group(g, 1.31, 0, 0.99)
    box(dormer, wall, 0, 3.16, 0, 1.08, 1.19, 1.19)
    gable(dormer, 0.55, 0.61, 3.73, 0.802, tile)
    casement(dormer, 0, 3.13, 0.61, 0.62, 0.745, trim, false)
    chimney(g, 1.94, -0.64, 5.51)
    vine(g, 2.26, 0.46, D + 0.16, 23)
    vine(g, 0.42, 0.4, D + 0.84, 21)
    vine(g, -1.464, 0.61, D + 0.79, 17)
    planter(g, -1.71, 0.02, 3.04, 0.246)
  } else {
    if (tea) entry(group(g, 0, 0, D), 0xb84a34)
    for (const d of [-1, 1]) {
      windowBox(g, d * 1.515, 0.92, D, 1.126, 1.44, trim)
      if (tea) awning(g, 1.515 * d, 2.58, D + 0.06, 1.5, 0xe44f41)
      else {
        for (let x of [0.862, 2.253])
          lathe(
            g,
            cream,
            x * d,
            0.338,
            D + 0.185,
            [
              [0.18, 0],
              [0.155, 0.26],
              [0.123, 0.34],
              [0.095, 2.19],
              [0.163, 2.22],
              [0.178, 2.4],
            ],
            12,
          )
      }
      pot(g, d * 1.18, 0.02, 2.55, 0.222, false)
    }
    if (bank) {
      turreting(g, 0, 1.215, 4.88, 0.996, 1.94, slate, true)
      entry(group(g, 0, 0, 2.19), 0x295369)
      block(s.x, s.z + 2.01, 1.8, 0.47)
    } else {
      awning(g, 0, 2.72, D + 0.1, 1.6, 0xe44f41)
      chimney(g, -1.71, -0.62, 5.03)
      let dorm = group(g, 0, 0, 0.95)
      box(dorm, wall, 0, 3.14, 0, 1.67, 1.46, 1.24)
      gable(dorm, 0.841, 0.65, 3.69, 0.97, palette)
      roundel(g, 0, 3.58, 1.65, 0.434)
      let sign = group(g, -2.24, 2.32, 2.53)
      pipe(sign, ink, [0, 0.39, -0.69], [0, 0.39, 0.45], 0.05)
      ring(sign, brass, 0, -0.018, 0, 0.4, 0.041)
      cup(sign, 0, -0.136, 0, 0.19, 0xff9e58)
      vine(g, 2.31, 0.13, D + 0.18, 25)
    }
  }
  const lx = s.dx - 0.861,
    lz = s.front + 0.29
  pipe(g, ink, [lx, 2.24, lz - 0.38], [lx, 2.24, lz], 0.031)
  light(g, lx, 1.986, lz, 0.138)
  lanternSnow(g,lx,1.986,lz,.138)
  s.door = { x: s.x + s.dx, z: s.z + s.front + 1.06 }
  // Move the seasonal detail beside the static cottage, retaining its local placement.
  const plants = []
  g.traverse((child) => { if (child.userData.floraSeason) plants.push(child) })
  all.updateWorldMatrix(true, true)
  for (const detail of plants) all.attach(detail)
  s.model = pack(g)
  for (const detail of plants) pack(detail)
  s.model.name = s.id
  for (let d of [-1, 1]) shade(all, d * 1.51, 0.019, D + 0.37, 2, 1.46)
  shade(all, s.dx, 0.014, s.front + 0.51, 2.9, 1.68)
  return all
}
