// The same swept test is used by joystick motion, path simplification and door approaches.
export function visible(a, b, pass) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.073)
  for (let i = 1; i <= n; i++) {
    if (!pass(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false
  }
  return true
}
export function route(start, end, pass) {
  if (!pass(end.x, end.z)) return null
  if (visible(start, end, pass)) return [end]
  const h = 0.21,
    n = 181
  const key = (x, z) => Math.round(z / h) * n + Math.round(x / h)
  const open = [],
    seen = new Map()
  function add(x, z, g, parent) {
    const k = key(x, z),
      old = seen.get(k)
    if (old && old.g <= g) return
    const node = { x, z, g, parent, f: g + Math.hypot(x - end.x, z - end.z) }
    seen.set(k, node)
    let l = 0,
      r = open.length
    while (l < r) {
      let mid = (l + r) >> 1
      if (open[mid].f > node.f) l = mid + 1
      else r = mid
    }
    open.splice(l, 0, node)
  }
  add(start.x, start.z, 0, null)
  while (open.length) {
    let p = open.pop()
    if (seen.get(key(p.x, p.z)) !== p) continue
    if (Math.hypot(p.x - end.x, p.z - end.z) < 0.49 && visible(p, end, pass)) {
      let result = [end]
      while (p.parent) {
        if (!visible(p.parent, result[0], pass)) result.unshift({ x: p.x, z: p.z })
        p = p.parent
      }
      return result
    }
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        let x = p.x + i * h,
          z = p.z + j * h,
          g = p.g + h * Math.hypot(i, j)
        if (seen.get(key(x, z))?.g <= g || !pass(x, z) || !visible(p, { x, z }, pass)) continue
        add(x, z, g, p)
      }
  }
  return null
}
