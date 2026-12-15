import { snowPatch, snowCap, snowLevel, lanternSnow } from './snow.js?v=lived1'
import * as T from 'three'
import {
  sin,
  cos,
  PI,
  abs,
  hypot,
  tau,
  v,
  clamp,
  smooth,
  col,
  tint,
  blend,
  rand,
  pick,
  group,
  worldTime,
  obj,
  box,
  oval,
  lathe,
  pipe,
  line,
  grid,
  extrude,
  pack,
  brass,
  cream,
  oak,
  cocoa,
  ink,
  blooms,
} from './studio.js'
import { GLTFLoader } from '../vendor/GLTFLoader.js'
import treeA from '../assets/tree1.js'
import treeB from '../assets/tree3.js'
import hedge from '../assets/bush.js'
import { level, bank, river, span, bridgeX, bridgeZ, deck, block, path, sites } from './valley.js'
import { flower, light, pot, cup, petal } from './joinery.js'

// Season groups stay outside the geometry merges so replay can restore the original scene.
function season(node, mode) {
  node.userData.floraSeason = mode
  node.visible = mode === 'warm'
  return node
}
export function setWinterFlora(root, winter) {
  if (root.userData.winterFlora === winter) return
  root.userData.winterFlora = winter
  root.traverse((node) => {
    if (node.userData.floraSeason) node.visible = node.userData.floraSeason === (winter ? 'cold' : 'warm')
    if (node.userData.floraGrass) node.userData.floraGrass.value = winter ? 1 : 0
  })
}

const canopy = [
  [-4.82, -0.98, 6.41, 2],
  [-6.09, -3.02, 6.98, 0],
  [-3.15, -5.38, 6.37, 1],
  [0.61, -5.52, 6.16, 2],
  [2.85, -4.46, 6.5, 0],
  [-7.7, -5.08, 5.21, 2],
  [-10.76, -4.07, 6.7, 1],
  [-13, -2.12, 6.5, 0],
  [-13.53, 0.79, 5.18, 2],
  [-13.3, 4.56, 4.3, 1],
  [-11.46, 6.16, 4.66, 1],
  [-7.57, 6.83, 4.42, 2],
  [-5.72, 7.01, 6.47, 0],
  [-4.61, 5.39, 4.31, 1],
  [-9.89, -6.34, 6.93, 0],
  [-2.2, -8.92, 7.27, 0],
  [1.12, -8.19, 6.63, 1],
  [8.15, -6.42, 6.78, 0],
  [7.99, -4.42, 5.63, 2],
  [11.39, -4.34, 6.31, 1],
  [13.3, -2.01, 6.38, 0],
  [14.05, 0.7, 5.54, 2],
  [12.48, 4.93, 4.95, 0],
  [9.89, 6.29, 5.47, 1],
  [7.37, 7.56, 4.45, 2],
  [3.04, -1.91, 4.79, 2],
]
const tints = [
  [0x194e46, 0x81bd36, 0xe2f962],
  [0x10554a, 0x45a152, 0xb9e762],
  [0xad3c64, 0xff94ac, 0xffe5cc],
]
export async function nursery() {
  const loader = new GLTFLoader()
  const models = await Promise.all([treeA, treeB, hedge].map((src) => loader.loadAsync(src)))
  return models.map(({ scene }, i) => {
    let result = group(new T.Group())
    const size = new T.Box3().setFromObject(scene).max.y
    scene.traverse((o) => {
      if (!o.isMesh) return
      const leaf = o.material.name.startsWith('Leaves')
      const m = new T.MeshLambertMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        map: o.material.map,
        alphaTest: leaf ? 0.42 : 0,
      })
      if (leaf) {
        m.onBeforeCompile = (s) => {
          s.uniforms.t = worldTime
          s.uniforms.foliageSnow = snowLevel
          s.uniforms.foliageHeight = { value:size }
          s.vertexShader =
            'uniform float t; uniform float foliageHeight; varying vec3 snowPosition; varying float snowSlope;\n' +
            s.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\ntransformed.x+=.041*sin(1.2*t+position.y*2.+position.z)*sin(position.x+position.y); snowPosition=position/foliageHeight;snowSlope=abs(normal.y);',
            )
          s.fragmentShader = 'uniform float foliageSnow; varying vec3 snowPosition; varying float snowSlope;\n' + s.fragmentShader.replace(
            '#include <map_fragment>',
            'vec4 leaf=texture2D(map,vMapUv);diffuseColor*=vec4(vec3(.83+.38*leaf.g),leaf.a); float scatter=.11*sin(snowPosition.x*64.+snowPosition.y*57.)+.11*cos(snowPosition.z*58.-snowPosition.y*32.); float mask=smoothstep(.76,.94,snowPosition.y*.68+snowSlope*.31+scatter+(foliageSnow-1.)*.12); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.92,.98),mask*.91*step(1.,foliageSnow));',
          )
        }
      }
      const a = o.geometry.attributes.position,
        colors = [],
        norm = [],
        low = leaf ? (i === 0 ? 0.34 : i === 1 ? 0.62 : 0) : 0
      for (let j = 0; j < a.count; j++) {
        const x = a.getX(j),
          y = a.getY(j),
          z = a.getZ(j),
          f = clamp((y / size - low) / (1 - low))
        const weight = clamp(
          0.09 + 0.78 * f + 0.072 * sin(x * 4 + z * 2) + 0.05 * cos(y * 7 - z * 6) - 0.047 * x,
        )
        colors.push(weight)
        norm.push(
          ...v(x * 0.52, 0.54 + (f - 0.5) * 1.4, z * 0.52)
            .normalize()
            .toArray(),
        )
      }
      if (leaf) o.geometry.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
      for (let k = 0; k < 3; k++) {
        let g = o.geometry.clone(),
          rgb = []
        for (let t of colors) {
          let c = leaf
            ? blend(tints[k][0], tints[k][1], clamp(t * 1.69)).lerp(col(tints[k][2]), smooth(0.47, 0.99, t))
            : blend(0xb88566, 0xffd8a5, t)
          rgb.push(...c.toArray())
        }
        g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
        const mesh = new T.Mesh(g, m)
        mesh.scale.setScalar(1 / size)
        mesh.castShadow = true
        mesh.receiveShadow = true
        mesh.userData.kind = k
        mesh.userData.leaf = leaf
        result.add(mesh)
      }
    })
    return result
  })
}
export function plant(root, library) {
  const trees = [],
    bushes = []
  function grow(x, z, h, k, i, w) {
    const y = level(x, z),
      g = group(root, x, y - 0.069, z, rand(0, tau))
    g.scale.set(w, h, w)
    for (let m of library[i].children) {
      if (m.userData.kind === k) {
        const copy = m.clone()
        if (k === 2 && m.userData.leaf) season(copy, 'warm')
        g.add(copy)
      }
    }
    // Cherry trees enter dormancy; their trunks/branches stay exactly where they were planted.
    if (k === 2 && i !== 2) {
      const bare = season(group(g), 'cold')
      for (let j = 0; j < 6; j++) {
        const a = j * 2.39996, by = .37 + j * .057, r = i === 0 ? .24 : .16
        const tip = [sin(a) * r, by + .22 + j * .013, cos(a) * r]
        const fork = [tip[0] * .59, by + .126, tip[2] * .59]
        pipe(bare, 0x896857, [0, by, 0], tip, .013 - j * .0011, .0035, 6)
        for (const side of [-1, 1])
          pipe(bare, 0x9d7b60, fork, [tip[0] * .83 + side * cos(a) * .073, tip[1] + .047, tip[2] * .83 - side * sin(a) * .073], .0052, .0013, 5)
      }
      pack(bare)
    }
    if (i !== 2) {
      block(x, z, 0.115 * h)
      trees.push({ x, z, h, y, g, r: w * 0.32 })
    } else bushes.push(g)
  }
  canopy.forEach(([x, z, h, k], j) => {
    let tall = j % 5 === 1
    grow(x, z, h, k, tall ? 1 : 0, h * (tall ? 1.42 : 1.02))
  })
  for (let [x, z, n] of [
    [-3.5, 0.6, 5],
    [-5.2, 1.24, 4],
    [-6, -1, 3],
    [2.67, 0.16, 3],
    [-10, 5.67, 5],
    [8.7, 5.09, 4],
    [-4.17, 5.16, 4],
    [12.77, 0.21, 4],
    [-12.49, 1.1, 4],
    [-7.01, 1.34, 4],
    [1.37, 7.62, 4],
    [3.54, -3.49, 4],
    [7.82, -3.6, 4],
    [-6, -5.11, 9],
  ]) {
    for (let j = 0; j < n; j++) {
      let X = x + rand(-0.96, 0.96),
        Z = z + rand(-0.7, 0.68),
        r = rand(0.49, 1.14)
      if (bank(X, Z) > 0.4 && path(X, Z) > 0.39) grow(X, Z, r, pick([0, 0, 1]), 2, r * 1.32)
    }
  }
  return trees
}
export function crossing(p) {
  const g = group(p, bridgeX, 0, bridgeZ)
  let wood = 0xb85e37,
    dark = 0x663540
  for (let j = -11; j <= 11; j++) {
    let x = j * 0.25,
      y = deck(x + bridgeX)
    box(g, tint(0xdc8950, rand(0.77, 1.11)), x, y - 0.073, 0, 0.244, 0.146, 2.12, 0.024).rotation.z =
      -0.094 * x
    for (const d of [-1, 1]) oval(g, dark, x, y, d * 0.866, 0.03, 0.013, 0.03, 6)
  }
  for (let dir of [-1, 1]) {
    snowPatch(g,2,96,7,(u,t)=>{
      const x=(u-.5)*5.66, band=.20+.075*sin(u*25+dir)**2
      return [x,deck(x+bridgeX)+.024+.023*sin(t*PI),dir*(1.045-t*band)]
    })
    let z = dir * 1.052
    for (let i = -3; i <= 3; i++) {
      let x = i * 0.89,
        h = deck(x + bridgeX)
      box(g, dark, x, h - 0.21, z, 0.168, 2.0, 0.171, 0.018)
      box(g, cream, x, h + 0.778, z, 0.235, 0.068, 0.235, 0.02)
      lathe(
        g,
        brass,
        x,
        h + 0.81,
        z,
        [
          [0.177, 0],
          [0.13, 0.06],
          [0, 0.135],
        ],
        4,
      ).rotation.y = PI / 4
      if (abs(i) === 3) {
        light(g, x, h + 1.124, z, 0.135)
        lanternSnow(g,x,h+1.124,z,.135)
        block(x + bridgeX, z + bridgeZ, 0.22)
      }
    }
    for (let y of [-0.23, 0.28, 0.69]) {
      let points = Array.from({ length: 11 }, (_, i) => {
        let x = (i - 5) * 0.556
        return [x, deck(x + bridgeX) + y, z]
      })
      line(g, y > 0 ? wood : dark, points, y > 0 ? 0.062 : 0.143, 22)
    }
  }
  return pack(g)
}
export function yard(root) {
  const p = group(root)
  function fence(x, z, n, dx, dz) {
    for (let j = 0; j <= n; j++) {
      let X = x + dx * j,
        Z = z + dz * j,
        h = level(X, Z)
      box(p, cream, X, h + 0.37, Z, 0.127, 0.86, 0.125, 0.022)
      lathe(
        p,
        0xffebbe,
        X,
        h + 0.79,
        Z,
        [
          [0.108, 0],
          [0.106, 0.034],
          [0.019, 0.145],
        ],
        4,
      ).rotation.y = PI / 4
      snowCap(p,1,X,h+.918,Z,.055,.055,.036)
      if (j)
        for (let y of [0.22, 0.595]) {
          let bar = box(
            p,
            0xffd893,
            X - dx * 0.5,
            h + y,
            Z - dz * 0.5,
            hypot(dx, dz) + 0.015,
            0.105,
            0.078,
            0.014,
          )
          bar.rotation.y = -Math.atan2(dz, dx)
          if(y>.5){
            const snowRail=group(p,X-dx*.5,h+y+.051,Z-dz*.5,bar.rotation.y)
            snowCap(snowRail,2,0,0,0,hypot(dx,dz)*.48,.046,.033)
          }
        }
      if (j) block(X - dx * 0.5, Z - dz * 0.5, abs(dx) + 0.068, abs(dz) + 0.068)
    }
  }
  fence(-4.08, 1.94, 5, 0.485, 0)
  fence(0.845, 2.05, 3, 0.483, 0)
  fence(2.295, 2.05, 3, 0, -0.47)
  fence(-6.99, 2.12, 3, 0.5, 0)
  fence(10.97, 1.8, 4, 0.51, 0)
  function mailbox(x, z) {
    let g = group(root, x, level(x, z), z, -0.24)
    box(g, oak, 0, 0.51, 0, 0.115, 1.07, 0.127, 0.02)
    box(g, cocoa, 0, 0.993, 0, 0.49, 0.074, 0.62, 0.018)
    let s = new T.Shape()
    s.moveTo(-0.215, 0)
    s.lineTo(0.215, 0)
    s.lineTo(0.215, 0.201)
    s.absarc(0, 0.201, 0.215, 0, PI)
    s.closePath()
    extrude(g, 0xc4372e, s, 0.52, 0, 1.01, -0.26, 0.024)
    extrude(g, 0xf45940, s, 0.027, 0, 1.01, 0.273, 0.01)
    box(g, cocoa, 0, 1.242, 0.316, 0.301, 0.062, 0.03, 0.01)
    box(g, brass, 0, 1.293, 0.319, 0.33, 0.035, 0.05, 0.009)
    pipe(g, ink, [0.25, 1.13, 0], [0.25, 1.64, 0], 0.019)
    box(g, brass, 0.25, 1.594, 0.084, 0.039, 0.124, 0.202, 0.01)
    snowPatch(g,1,20,25,(u,b)=>{
      const a=(b-.5)*(1.75+.34*cos(u*19)), r=.244+.034*sin(u*PI)*sin(b*PI)
      return [r*sin(a),1.211+r*cos(a),-.27+u*.535]
    })
    block(x, z, 0.45)
    return pack(g)
  }
  const timeMailbox = mailbox(0.551, 1.951)
  for (let [x, z] of [
    [-2.04, 2.17],
    [-7.14, 2.51],
    [8.33, 1.92],
    [-2.967, 5.28],
    [-11.4, 4.71],
  ]) {
    let y = level(x, z),
      g = group(p, x, y, z)
    lathe(
      g,
      ink,
      0,
      0,
      0,
      [
        [0.198, -0.16],
        [0.185, 0.13],
        [0.129, 0.22],
        [0.108, 0.52],
        [0.075, 0.65],
        [0.052, 1.86],
        [0.154, 1.93],
        [0.145, 2.04],
      ],
      10,
    )
    for (let t of [0.56, 1.81]) pipe(g, brass, [0, t, 0], [0, t + 0.056, 0], 0.113)
    light(g, 0, 2.237, 0, 0.208)
    lanternSnow(g,0,2.237,0,.208)
    block(x, z, 0.283)
  }
  let bench = group(p, 0.71, level(0.71, 5.94), 5.94, 2)
  for (let i = -1; i <= 1; i++) {
    box(bench, oak, 0, 0.431, 0.17 * i, 1.74, 0.089, 0.152, 0.019)
    snowCap(bench,2,0,.472,.17*i,.859,.086,.045)
    box(bench, oak, 0, 0.77 + 0.16 * i, -0.234, 1.74, 0.138, 0.073, 0.019)
  }
  snowCap(bench,1,0,.999,-.234,.854,.05,.037)
  for (let d of [-1, 1])
    for (let j of [-1, 1])
      pipe(bench, ink, [0.69 * j, -0.068, d * 0.19], [0.69 * j, d === 1 ? 0.423 : 1, d * 0.19], 0.043)
  block(0.71, 5.94, 1.08, 1.6)
  const tea = group(p, 7.296, level(7.296, 1.07), 1.07)
  lathe(
    tea,
    oak,
    0,
    0,
    0,
    [
      [0.331, -0.075],
      [0.31, 0.08],
      [0.074, 0.16],
      [0.074, 0.66],
      [0.61, 0.71],
      [0.61, 0.801],
      [0, 0.801],
    ],
    24,
  )
  snowCap(tea,2,.12,.797,-.36,.36,.19,.049)
  snowCap(tea,3,-.34,.798,.20,.20,.28,.063)
  cup(tea, 0.197, 0.815, 0.288, 0.094)
  cup(tea, -0.26, 0.815, -0.15, 0.094)
  const tabletop = group(tea)
  pot(tabletop, 0, 0.818, 0, 0.098)
  const tabletopFlowers = group(tabletop), tabletopGreens = group(tabletop)
  // The first two children are the terracotta pot and its soil.
  tabletop.children.slice(2, -2).forEach((item) => tabletopFlowers.add(item))
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4
    petal(tabletopGreens, j % 2 ? 0x668565 : 0x496e56, sin(a)*.042, .985, cos(a)*.042, .058, a, -.53)
  }
  for (let z of [-0.91, 0.91])
    lathe(
      tea,
      0x387267,
      0,
      0,
      z,
      [
        [0.28, -0.23],
        [0.27, 0.05],
        [0.1, 0.1],
        [0.1, 0.43],
        [0.29, 0.45],
        [0.29, 0.536],
        [0, 0.54],
      ],
      12,
    )
  block(7.296, 1.07, 1.26, 2.36)
  // These groups follow the outdoor table, without merging into the static geometry.
  p.updateWorldMatrix(true, true)
  root.attach(tabletopFlowers)
  root.attach(tabletopGreens)
  pack(p)
  season(pack(tabletopFlowers), 'warm')
  season(pack(tabletopGreens), 'cold')
  return timeMailbox
}
export function wild(root) {
  const rocks = group(root),
    meadow = group(root),
    bouquets = group(root),
    pond = group(root),
    stubble = group(root)
  // One bent blade surface per leaf. Mottling and tufts track soil moisture and path borders.
  function blade(x, y, z, h, w, a, c, bend) {
    let lean = h * bend
    const geo = grid(1, 2, (u, t) => [
      x + (u - 0.5) * w * (1 - 0.95 * t * t) * cos(a) + t * t * lean * sin(a),
      y + h * t,
      z - (u - 0.5) * w * (1 - 0.95 * t * t) * sin(a) + t * t * lean * cos(a),
      tint(c, 0.49 + t * 0.75),
    ])
    obj(meadow, geo, 0xffffff)
  }
  for (let i = 0; i < 3300; i++) {
    let x = rand(-15, 15),
      z = rand(-9.8, 9.48),
      b = bank(x, z),
      p = path(x, z)
    if (b < 0.14 || p < 0.034 || sites.some((s) => abs(s.x - x) < 2.5 && abs(s.z - z) < 1.91)) continue
    let h = level(x, z)
    if (sin(x * 2.7 - z) * cos(z * 4) > 0.13 || b < 1 || p < 0.32) {
      let c = pick([0x85b82f, 0xc1d843, 0xc4e24e, 0x659934]),
        s = rand(0.07, 0.235)
      for (let j = 0; j < 5; j++)
        blade(
          x + rand(-0.068, 0.068),
          h - 0.036,
          z + rand(-0.068, 0.068),
          s * rand(0.65, 1.33),
          s * 0.32,
          rand(0, tau),
          c,
          rand(0.15, 0.66),
        )
    }
  }
  for (let i = 0; i < 840; i++) {
    let x = rand(-16, 16),
      z = rand(-11, 10)
    if (i < 460) {
      x = river(z) + pick([-1, 1]) * (span(z) + rand(-0.34, 0.83))
    }
    const b = bank(x, z)
    if (abs(b) > 0.68 || (abs(z - bridgeZ) < 1.12 && abs(x - bridgeX) < 3.2)) continue
    let r = rand(0.076, 0.39),
      h = level(x, z)
    if (rand() < 0.59) {
      let m = oval(rocks, pick([0x8b9180, 0xaf9b8e, 0xc6bba0, 0x8d8981]), x, h, z, r * 1.21, r * 0.76, r, 8)
      m.rotation.set(rand(0, 0.8), rand(-1, 1), rand(-0.8, 0.8))
      if (b > 0.35 && r > 0.29) block(x, z, r * 0.85)
    } else if (b > -0.35) {
      for (let j = 0; j < 9; j++)
        blade(
          x,
          h - 0.08,
          z,
          rand(0.29, 0.78),
          rand(0.045, 0.125),
          rand(0, tau),
          pick([0x709827, 0xb6c543, 0x528f40]),
          rand(0, 0.86),
        )
      if (rand() < 0.5) {
        pipe(rocks, 0x8b912e, [x, h, z], [x, h + 0.72, z], 0.019)
        oval(rocks, 0x9c5833, x, h + 0.689, z, 0.042, 0.147, 0.042)
      }
    }
  }
  for (let [x, z] of [
    [3.6, 1.03],
    [5.96, 5.33],
    [4.72, 6.69],
    [4.96, -3.53],
    [4.97, 1.43],
    [5.05, -1.71],
  ]) {
    for (let j = 0; j < 7; j++) {
      let X = x + rand(-0.38, 0.38),
        Z = z + rand(-0.42, 0.42),
        r = rand(0.086, 0.2)
      if (bank(X, Z) > -0.17) continue
      let g = new T.CircleGeometry(r, 16, 0.1, 5.97)
      g.rotateX(-PI / 2)
      obj(pond, g, pick([0x7cbe63, 0x478e64, 0xa8cc43]), X, 0.02 + j * 0.003, Z)
      if (j === 1 || j === 4) flower(pond, X, 0.069, Z, 0.127, 0xff93ae, 0.05, 8)
    }
  }
  // Perennial drifts planted by the gate, under trees and along the stream.
  const beds = [
    [-3, 2.17, 1.05, 0.19],
    [-2.82, 1.33, 0.95, 0.35],
    [1.67, 2.26, 0.86, 0.18],
    [1.66, 0.47, 0.87, 0.31],
    [2.53, 1.54, 0.198, 0.66],
    [-4.29, 0.252, 0.61, 0.66],
    [-5.36, 1.65, 0.87, 0.42],
    [-5.9, 4.94, 1, 0.31],
    [-3.78, 4.86, 1.37, 0.4],
    [1.77, 4.86, 0.55, 0.61],
    [-1.07, 5.43, 0.44, 0.74],
    [3.07, 6.95, 0.36, 0.74],
    [-7.75, 2.13, 0.75, 0.19],
    [-11.01, 2.07, 0.62, 0.4],
    [7.68, 4.65, 1.18, 0.41],
    [11.9, 2.21, 1.11, 0.26],
    [13.77, 0.15, 0.83, 0.38],
    [3.77, -0.16, 0.29, 1.4],
    [6.87, -1.29, 0.32, 0.89],
  ]
  const petals = grid(9, 1, (u, t) => [sin(tau * u) * t * 0.046, t * 0.014, cos(tau * u) * t * 0.046])
  for (let [bx, bz, w, d] of beds) {
    for (let i = 0; i < 24; i++) {
      let x = bx + rand(-w, w),
        z = bz + rand(-d, d)
      if (bank(x, z) < 0.26 || path(x, z) < 0.012) continue
      let y = level(x, z),
        h = rand(0.161, 0.445),
        r = rand(0.061, 0.122),
        c = pick(blooms)
      if (i % 5 === 0) {
        const lean = (i % 3 - 1)*.05
        pipe(stubble, 0x8c7559, [x, y-.028, z], [x+lean, y+h*.83, z+.038], .010, .004, 5)
        oval(stubble, 0x9c846b, x+lean, y+h*.83, z+.038, .023, .040, .021, 6)
      }
      pipe(bouquets, 0x497731, [x, y - 0.046, z], [x, y + h, z], 0.012, 0.009, 4)
      let a = rand(0, tau)
      for (let j = 0; j < 4; j++)
        blade(
          x,
          y - 0.03,
          z,
          h * rand(0.6, 1.21),
          0.118,
          a + j * 1.67,
          pick([0x68ab42, 0x378552, 0x9ebd34]),
          rand(0.49, 1.2),
        )
      let g = group(bouquets, x, y + h, z, rand(-0.73, 0.73))
      g.rotation.x = rand(0.35, 1.38)
      g.scale.setScalar(r / 0.086)
      for (let j = 0; j < 5; j++)
        obj(g, petals, c, sin((tau * j) / 5) * 0.054, 0, cos((tau * j) / 5) * 0.054)
      oval(g, 0xffb022, 0, 0.017, 0, 0.036, 0.027, 0.036, 6)
    }
  }
  pack(rocks)
  pack(meadow, false).name = 'grass'
  // Tint live blades without replacing their position/color buffers: snow-terrain still owns those.
  for (const bladeMesh of meadow.children) {
    const old = bladeMesh.material
    const material = bladeMesh.material = old.clone()
    const winter = bladeMesh.userData.floraGrass = { value: 0 }
    material.onBeforeCompile = function (shader, renderer) {
      old.onBeforeCompile(shader, renderer)
      shader.uniforms.dormantGrass = winter
      shader.fragmentShader = 'uniform float dormantGrass;\n' + shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
          vec3 blade = diffuseColor.rgb;
          float green = max(0., blade.g - blade.b);
          float chroma = smoothstep(.024,.19,green);
          float lightness = dot(blade,vec3(.28,.62,.1));
          diffuseColor.rgb = mix(blade, lightness*vec3(1.13,.92,.58), dormantGrass * chroma * .73);`,
      )
    }
    material.customProgramCacheKey = () => old.customProgramCacheKey() + ':dormant-grass-1'
  }
  season(pack(bouquets), 'warm').name = 'flowers'
  season(pack(pond), 'warm').name = 'water-lilies'
  season(pack(stubble), 'cold').name = 'winter-stubble' 
}
