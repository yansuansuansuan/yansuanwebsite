import {
  sin,
  cos,
  abs,
  min,
  tau,
  tint,
  group,
  paint,
  box,
  oval,
  lathe,
  pipe,
  line,
  pack,
  shade,
  brass,
  cream,
  oak,
} from './studio.js'
import { flower, petal } from './joinery.js'

const skin = 0xffc18a,
  hair = 0x653126,
  shoe = 0x733635,
  coffee = 0x38202a
export function resident(parent) {
  const root = group(parent),
    hips = group(root, 0, 0.437, 0),
    head = group(hips, 0, 0.641, 0)
  const suit = group(hips),
    cloth = group(hips),
    face = group(head),
    hat = group(head),
    eyes = group(head),
    legs = [],
    arms = []
  oval(suit, cream, 0, 0.23, 0, 0.192, 0.254, 0.151, 16)
  lathe(
    cloth,
    0xffffff,
    0,
    -0.081,
    0,
    [
      [0.04, 0],
      [0.234, 0.022],
      [0.25, 0.056],
      [0.194, 0.204],
      [0.171, 0.268],
      [0.162, 0.38],
      [0, 0.4],
    ],
    24,
  )
  for (let i = 0; i < 19; i++)
    oval(
      suit,
      cream,
      0.213 * sin((i * tau) / 19),
      -0.034,
      0.213 * cos((i * tau) / 19),
      0.039,
      0.042,
      0.039,
      8,
    )
  oval(suit, oak, 0, 0.218, -0.157, 0.196, 0.188, 0.106, 18)
  box(suit, shoe, 0, 0.216, -0.231, 0.293, 0.254, 0.116, 0.05)
  box(suit, 0xdf803f, 0, 0.267, -0.275, 0.286, 0.136, 0.053, 0.025)
  oval(suit, brass, 0, 0.221, -0.315, 0.036, 0.036, 0.016)
  oval(face, skin, 0, 0, 0.025, 0.389, 0.368, 0.361, 32)
  oval(face, hair, 0, 0.021, -0.052, 0.432, 0.429, 0.394, 32)
  for (let i of [-1, 1]) {
    const leg = group(hips, i * 0.103, -0.045, 0),
      arm = group(hips, i * 0.195, 0.329, 0)
    legs.push(leg)
    arms.push(arm)
    oval(leg, skin, 0, -0.106, 0, 0.078, 0.159, 0.074)
    pipe(leg, 0xffebcc, [0, -0.246, 0], [0, -0.14, 0], 0.072, 0.078, 12)
    oval(leg, shoe, 0, -0.307, 0.023, 0.092, 0.097, 0.138, 16)
    oval(leg, coffee, 0, -0.36, 0.023, 0.096, 0.041, 0.141, 16)
    oval(leg, brass, 0, -0.251, 0.087, 0.031, 0.015, 0.022)
    oval(arm, cream, i * 0.022, -0.056, 0, 0.098, 0.107, 0.094, 12)
    oval(arm, skin, i * 0.048, -0.166, 0, 0.06, 0.135, 0.06, 12)
    oval(arm, skin, i * 0.065, -0.249, 0.013, 0.068, 0.079, 0.07, 12)
    oval(suit, cream, i * 0.081, 0.363, 0.114, 0.092, 0.056, 0.048, 12)
    for (let y of [0.186, 0.257]) oval(suit, brass, 0.074 * i, y, 0.148, 0.021, 0.021, 0.017)
    pipe(suit, oak, [i * 0.176, 0.23, 0.079], [i * 0.136, 0.449, 0.018], 0.029)
    oval(face, skin, i * 0.38, -0.045, 0.045, 0.072, 0.083, 0.067, 12)
    oval(face, brass, i * 0.406, -0.116, 0.076, 0.027, 0.03, 0.03)
    oval(eyes, coffee, i * 0.149, -0.015, 0.354, 0.043, 0.073, 0.032, 18)
    oval(eyes, 0xffffff, i * 0.144, 0.013, 0.383, 0.014, 0.018, 0.008)
    oval(face, 0xff8375, i * 0.223, -0.092, 0.308, 0.068, 0.033, 0.022, 16).rotation.y = i * 0.62
    line(
      face,
      hair,
      [
        [i * 0.104, 0.086, 0.35],
        [i * 0.151, 0.107, 0.339],
        [i * 0.183, 0.101, 0.323],
      ],
      0.013,
      5,
    )
    for (let j = 0; j < 4; j++)
      oval(
        face,
        tint(hair, 1 + 0.045 * j),
        i * (0.344 + 0.023 * cos(j * 3)),
        0.029 - 0.115 * j,
        0.098 - 0.035 * j,
        0.099,
        0.144,
        0.101,
        12,
      ).rotation.z = -i * 0.25
    oval(face, 0xc3413f, i * 0.33, -0.359, -0.026, 0.095, 0.036, 0.081)
    oval(face, hair, i * 0.337, -0.428, -0.035, 0.071, 0.09, 0.063)
    pack(arm)
    pack(leg)
  }
  line(
    face,
    0xa63e36,
    [
      [-0.05, -0.12, 0.36],
      [0, -0.139, 0.362],
      [0.05, -0.12, 0.36],
    ],
    0.011,
    8,
  )
  for (let i = -3; i <= 3; i++) {
    oval(
      face,
      tint(hair, 1.06 + 0.055 * (i % 2)),
      i * 0.092,
      0.234 - 0.012 * abs(i),
      0.304 - 0.012 * i * i,
      0.099,
      0.158 + 0.013 * abs(i),
      0.082,
      16,
    ).rotation.z = -0.39 + 0.11 * i
  }
  hat.rotation.z = -0.142
  hat.rotation.x = -0.084
  lathe(
    hat,
    0xf9b34f,
    0,
    0.24,
    0,
    [
      [0.241, 0],
      [0.396, -0.056],
      [0.473, -0.016],
      [0.493, 0.054],
      [0.456, 0.137],
      [0.332, 0.219],
      [0.15, 0.265],
      [0, 0.277],
    ],
    36,
  )
  lathe(
    hat,
    0xb9502f,
    0,
    0.195,
    0,
    [
      [0.398, 0],
      [0.432, 0.041],
      [0.435, 0.06],
    ],
    32,
  )
  oval(hat, oak, 0, 0.516, 0, 0.049, 0.071, 0.04)
  flower(hat, 0.324, 0.325, 0.341, 0.114, cream, 1.36, 7)
  for (let i of [1, 2]) petal(hat, 0x53995b, 0.372, 0.384, 0.248, 0.113, i, -0.8)
  for (let o of [face, hat, eyes, suit, cloth]) pack(o)
  shade(root, 0, 0.028, 0, 0.94, 0.689, 0.67)
  function dress(c) {
    let m = paint.clone()
    m.color.set(c)
    cloth.children[0].material = m
  }
  dress(0x287f80)
  let phase = 0
  return {
    root,
    dress,
    hat,
    step(dt, dist, t, heading) {
      phase += dist * 6.35
      const walking = dist > 0,
        c = walking ? sin(phase) : 0
      hips.position.y = 0.437 + (walking ? 0.055 * abs(sin(phase)) : 0.012 * sin(t * 2.4))
      hips.rotation.x = walking ? 0.065 : 0
      head.rotation.z = 0.044 * sin(t * 1.6) + 0.045 * c
      eyes.scale.y = t % 4.6 < 0.12 ? 0.08 : 1
      legs.forEach((leg, i) => {
        leg.rotation.x = (i ? 1 : -1) * c * 0.735
        arms[i].rotation.x = -leg.rotation.x * 0.87 + 0.05 * sin(t * 2.15)
      })
      if (heading != null)
        root.rotation.y +=
          Math.atan2(sin(heading - root.rotation.y), cos(heading - root.rotation.y)) * min(1, dt * 15)
    },
  }
}
