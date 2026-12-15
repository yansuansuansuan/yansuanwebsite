import * as T from 'three'
import { grid, obj } from './studio.js'

// Only tagged outdoor surfaces get a cap. Keep their geometry separate from
// the original materials, including the baked lighting and interaction meshes.
export const snowLevel = { value: 0 }
const layers = Array.from({length:3}, (_, i) => {
  const mat = new T.MeshLambertMaterial({
    vertexColors:true, side:T.DoubleSide, color:[0xf2fbff,0xebf7ff,0xe9f5ff][i],
  })
  mat.visible = false
  return mat
})
export function surfaceSnowLevel(cover, kind, temperature) {
  const level = {dusting:1,settled:2,deep:3}[cover] || 0
  // Flakes can cling to cold roofs first, before the ground depth rounds to 1 cm.
  return level || (kind==='snow' && Number.isFinite(temperature) && temperature<=1 ? 1 : 0)
}
export function showSurfaceSnow(level) {
  snowLevel.value = level
  layers.forEach((mat,i) => { mat.visible = level>i })
}
export function snowPatch(parent, layer, u, t, point) {
  return obj(parent, grid(u,t,(a,b) => {
    const pos=point(a,b)
    const pigment=.91+.055*Math.sin(a*14+b*6)+.035*Math.cos(a*29-b*11)
    return [...pos,new T.Color().setRGB(pigment*.94,pigment*.985,pigment)]
  }),0xffffff,0,0,0,layers[layer-1])
}
export function snowCap(parent, layer, x, y, z, w, d, h) {
  return snowPatch(parent,layer,20,5,(u,t)=>{
    const a=u*2*Math.PI, r=t*(.96+.035*Math.cos(5*a)+.025*Math.sin(3*a))
    return [x+w*r*Math.cos(a),y+h*Math.sqrt(Math.max(0,1-t*t)),z+d*r*Math.sin(a)]
  })
}
export function excludeSnowFromPicking(root) {
  root.traverse(m => {
    if (m.isMesh && layers.includes(m.material)) m.raycast = () => {}
  })
}

export function lanternSnow(parent,x,y,z,scale) {
  for(let layer=1;layer<=2;layer++)snowPatch(parent,layer,24,6,(u,t)=>{
    const a=u*2*Math.PI, edge=.68+.12*Math.sin(5*a)+.06*Math.cos(9*a)
    const r=layer===1 ? .17+t*(edge-.17):edge+t*(1.16-edge)
    const angle=(a%(Math.PI/4))-Math.PI/8
    const octagon=Math.cos(Math.PI/8)/Math.cos(angle)
    const h=1.73-.75*Math.max(0,r-.34)
    return [x+scale*r*octagon*Math.sin(a), y+scale*(h+.12+.055*Math.sin(3*a)*t), z+scale*r*octagon*Math.cos(a)]
  })
}
