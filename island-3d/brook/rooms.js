import * as T from 'three'
import { makeSeasonProp } from './season-props.js?v=cloth1'
import { createMat } from './mats.js?v=storybook1'
import { makeStoryRug } from './storybook-rugs.js?v=1'
import { makeCloth,pillowColor,homeTheme } from './textiles.js?v=cloth1'
import {
  sin,
  cos,
  PI,
  abs,
  max,
  tau,
  clamp,
  smooth,
  tint,
  blend,
  reset,
  rand,
  pick,
  group,
  glass,
  obj,
  box,
  oval,
  lathe,
  pipe,
  line,
  ring,
  grid,
  pack,
  shade,
  brass,
  cream,
  oak,
  ink,
} from './studio.js'
import { flower, books, cup, pot, roundel, casement } from './joinery.js'
import { cafeGuest } from './cafe-guest.js?v=1'
import { occlusion } from './ambience.js'

const walnut = 0x713d33,
  honey = 0xc87741,
  turquoise = 0x307b73,
  rose = 0xe76c63,
  linen = 0xfff1d5
function shell(p,base,accent,quiet=false) {
  box(p, walnut, 0, -0.244, 0, 8.51, 0.33, 6.58, 0.081)
  box(p, brass, 0, -0.158, 0, 8.55, 0.044, 6.63, 0.025)
  box(p, oak, 0, -0.084, 0, 8.62, 0.118, 6.67, 0.047)
  for (let j = 0; j < 16; j++) {
    let left = -4.1
    while (left < 4.08) {
      let w = rand(1.24, 2.54)
      if (left + w > 3.41) w = 4.1 - left
      box(
        p,
        tint(0xe39859, rand(0.82, 1.22)),
        left + w / 2,
        -0.044,
        j * 0.4 - 3,
        w - 0.009,
        0.087,
        0.393,
        0.008,
      )
      left += w
    }
  }
  for (let edge of [false, true]) {
    let g = edge ? group(p, -4.09, 0, 0, PI / 2) : group(p, 0, 0, -3.14)
    let w = edge ? 6.47 : 8.44
    box(g, base, 0, 1.66, 0, w, 3.32, 0.198)
    box(g, blend(accent, 0x684134, 0.4), 0, 0.475, 0.102, w, 0.95, 0.059)
    for (let j = 0; j < w / 0.33 - 1; j++) {
      let x = -w / 2 + 0.228 + j * 0.33
      box(g, accent, x, 0.48, 0.138, 0.319, 0.861, 0.056, 0.012)
      box(g, blend(base, cream, 0.39), x, 2.05, 0.103, 0.149, 2.4, 0.012)
      if(!quiet) for (let i = 0; i < 5; i++) {
        let m = box(g, blend(base, accent, 0.26), x, 1.224 + i * 0.43, 0.114, 0.063, 0.063, 0.009)
        m.rotation.z = 0.785
      }
    }
    for (let y of [0.09, 0.91, 1, 3.21, 3.32])
      box(
        g,
        y === 0.91 || y === 3.21 ? cream : walnut,
        0,
        y,
        0.079,
        w + 0.077,
        y === 0.91 ? 0.058 : 0.113,
        0.291,
        0.02,
      )
    for (let d of [-1, 1]) box(g, oak, (w / 2 - 0.09) * d, 1.68, 0.084, 0.165, 3.43, 0.25, 0.025)
  }
}
function windowSeat(g, x, color) {
  let p = group(g, x, 0, -3)
  casement(p, 0, 1.21, 0, 1.684, 1.729, oak, false)
  pipe(p, walnut, [-1.18, 3.08, 0.42], [1.18, 3.08, 0.42], 0.038)
  for (let d of [-1, 1]) {
    oval(p, brass, 1.18 * d, 3.08, 0.42, 0.091, 0.091, 0.091)
    let geo = grid(30, 12, (u, t) => {
      let wave = cos(u * PI * 7),
        pull = sin(t * PI) ** 2,
        f = 0.67 - 0.37 * pull
      return [
        d * (0.761 + 0.16 * pull + (u - 0.5) * f),
        1.01 + 2.05 * t + 0.035 * wave,
        0.41 + 0.085 * wave + 0.096 * cos(t * tau),
        tint(color, 1.23 + 0.21 * wave),
      ]
    })
    obj(p, geo, 0xffffff)
    oval(p, brass, d * 0.914, 2.022, 0.312, 0.191, 0.068, 0.174)
    for (let j = 0; j < 3; j++)
      ring(p, brass, d * (0.54 + 0.207 * j), 3.072, 0.406, 0.065, 0.012, 10).rotation.y = PI / 2
  }
}
function rug(p, x, z, r, col1) {
  const g = group(p, x, 0.015, z)
  for (const [i, c] of [walnut, linen, col1, cream, col1, cream, col1].entries()) {
    let radius = r * [1, 0.99, 0.971, 0.882, 0.864, 0.669, 0.646][i]
    pipe(g, c, [0, 0, 0], [0, 0.007 + i * 0.003, 0], radius, radius, 72)
  }
  for (let i = 0; i < 42; i++) {
    let a = (i * tau) / 42
    let o = oval(g, cream, r * 1.007 * sin(a), 0.008, r * 1.007 * cos(a), 0.106, 0.012, 0.097, 8)
    o.rotation.y = a
    if (i % 2 === 0)
      box(g, cream, r * 0.765 * sin(a), 0.027, r * 0.765 * cos(a), 0.132, 0.01, 0.132).rotation.y =
        a + PI / 4
    else oval(g, brass, r * 0.765 * sin(a), 0.029, r * 0.765 * cos(a), 0.034, 0.009, 0.034, 7)
  }
  for (let i = 0; i < 12; i++)
    oval(
      g,
      blend(col1, cream, 0.54),
      r * 0.288 * sin((i * PI) / 6),
      0.027,
      r * 0.288 * cos((i * PI) / 6),
      0.101,
      0.008,
      r * 0.227,
    ).rotation.y = (i * PI) / 6
}
function lamp(p, x, y, z, ht) {
  lathe(
    p,
    oak,
    x,
    y,
    z,
    [
      [0.22, 0],
      [0.21, 0.037],
      [0.066, 0.086],
      [0.027, 0.165],
      [0.024, ht - 0.12],
      [0.112, ht],
    ],
    16,
  )
  const canopy = grid(48, 1, (u, t, i) => {
    let a = u * tau,
      r = (i % 2 ? 0.356 : 0.324) * (1 - t * 0.45)
    return [r * sin(a), t * 0.39, r * cos(a), tint(0xffcd85, i % 2 ? 1 : 0.78)]
  })
  obj(p, canopy, 0xffffff, x, y + ht - 0.169, z, glass)
  oval(p, brass, x, y + ht + 0.229, z, 0.054, 0.067, 0.054)
}
function painting(p, x, y, z, r, a = 0) {
  let g = group(p, x, y, z, a)
  box(g, oak, 0, 0, 0, r, r * 1.16, 0.081, 0.033)
  box(g, cream, 0, 0, 0.046, r - 0.08, r * 1.16 - 0.08, 0.025)
  box(g, 0x9ad1c8, 0, 0, 0.066, r - 0.18, r * 1.16 - 0.18, 0.022)
  oval(g, 0xffc551, 0.13 * r, 0.18 * r, 0.083, r * 0.111, r * 0.111, 0.014)
  for (let j = 0; j < 3; j++)
    oval(
      g,
      [0x53887b, 0x679958, 0x41755f][j],
      (j - 1) * r * 0.183,
      -0.239 * r + j * 0.018,
      0.091 + j * 0.02,
      0.173 * r,
      (j % 2 ? 0.156 : 0.21) * r,
      0.019,
    )
}
function bed(g) {
  box(g, oak, 0, 0.263, 0, 1.97, 0.34, 2.51, 0.075)
  // Bentwood, cane and layered linen instead of the slab headboard.
  box(g,0x976748,0,.659,-1.11,1.83,.61,.127,.054)
  const arch=(x)=>1.12+.24*Math.sqrt(Math.max(0,1-(x/.99)**2))
  const trace=Array.from({length:27},(_,i)=>{const x=-.981+1.962*i/26;return [x,arch(x),-1.102]})
  line(g,0x754b36,[[-.982,.50,-1.102],...trace,[.982,.5,-1.102]],.062,38,11)
  const cane=grid(42,7,(u,v)=>{const x=(u-.5)*1.82
    return [x,.68+(arch(x)-.74)*v,-1.052,tint(0xbd9467,.92+.16*sin(u*271)*sin(v*80))]
  })
  obj(g,cane,0xffffff)
  for(let j=0;j<18;j++){const x=-.862+j*.101;pipe(g,0xd0ad80,[x,.78,-1.037],[x,arch(x)-.069,-1.037],.014,.014,7)}
  box(g,0xf7e8d2,0,.508,0,1.925,.302,2.25,.129)
  box(g,0xcfab85,0,.358,0,2.01,.092,2.41,.042)
  for (let x of [-0.919, 0.919])
    for (let z of [-1.146, 1.146]) {
      let h = z < 0 ? 1.34 : 0.563
      lathe(
        g,
        oak,
        x,
        0,
        z,
        [
          [0.081, 0],
          [0.092, 0.087],
          [0.071, h - 0.089],
          [0.108, h - 0.063],
          [0.092, h],
          [0, h],
        ],
        10,
      )
      oval(g, brass, x, h + 0.058, z, 0.096, 0.101, 0.096)
    }
  const fabrics=[]
  for (let x of [-0.452, 0.452]) {
    const cushion=box(g,0xffefdb,x,.744,-.745,.814,.234,.56,.122)
    cushion.rotation.set(.297,0,x*.16)
    oval(g,0xf6dbc2,x*.95,.817,-.55,.327,.046,.192,18).rotation.z=-x*.125
    const pillow=box(g,rose,x,.702,-.448,.369,.273,.165,.081)
    pillow.rotation.z=x*.31
    pillow.material=new T.MeshStandardMaterial({color:pillowColor('winter'),roughness:.91})
    fabrics.push(pillow)
  }
  const quilt = grid(56, 39, (u, v) => {
    u = 1 - u
    let X = (u - 0.5) * 2.36,
      x = clamp(X, -0.94, 0.94) + sin(clamp(abs(X) - 0.94, 0, 0.22) * 7) * Math.sign(X) * 0.094
    let a = u * 7,
      b = v * 5
    let y =
      0.707 -
      1.19 * max(0, abs(X) - 0.94) +
      0.038 * abs(sin(a * PI) * sin(b * PI)) -
      0.145 * smooth(0.91, 1, v)
    return [x,y,-.282+1.47*v]
  })
  const cover=obj(g,quilt,0xffffff),set=makeCloth(cover,'quilt')
  fabrics.push(cover)
  box(g,0xf5e4cd,0,.743,-.325,1.94,.114,.29,.055)
  const folds=grid(30,9,(u,v)=>{
    const x=(u-.5)*1.96,hang=.058*smooth(.73,1,Math.abs(x)),sway=.011*sin(v*9+x*12)
    return [x,.795-hang+sway,.82+.315*v+.026*sin(x*10),tint(0x9f725f,.85+.11*sin(x*29+v*305))]
  })
  obj(g,folds,0xffffff)
  for(let i=0;i<18;i++){
    const x=(i-8.5)*.105
    line(g,0xbf977a,[[x,.789,1.115],[x+.022*sin(i*2),.766,1.172]],.008,4,4)
  }
  return {fabrics,setTheme:style=>{set(style);for(const p of fabrics)if(p!==cover)p.material.color.set(pillowColor(style))}}
}
function chair(g, c, large = false) {
  let d = large ? 1.12 : 0.656,
    h = large ? 0.548 : 0.494
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      pipe(g, walnut, [a * d * 0.386, 0.008, b * d * 0.413], [a * d * 0.32, h, b * d * 0.35], 0.048, 0.064)
  box(g, walnut, 0, h - 0.154, 0, d, 0.138, d * 0.856, 0.051)
  box(g, c, 0, h - 0.042, 0, d, 0.195, d * 0.89, 0.096)
  box(g, tint(c, 0.86), 0, h + 0.25, -d * 0.381, d, 0.693, 0.187, 0.092).rotation.x = -0.151
  if (large) {
    for (let s of [-1, 1]) box(g, c, s * 0.525, h + 0.063, 0, 0.24, 0.397, 1.03, 0.108)
    box(g, 0xffc65d, 0.169, h + 0.259, -0.154, 0.48, 0.46, 0.205, 0.095).rotation.set(-0.214, 0, 0.27)
  }
}
function desk(p, x, z, w) {
  let g = group(p, x, 0, z)
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      lathe(
        g,
        walnut,
        a * (w / 2 - 0.111),
        0,
        b * 0.318,
        [
          [0.061, 0],
          [0.077, 0.091],
          [0.051, 0.184],
          [0.054, 0.55],
          [0.084, 0.61],
          [0.08, 0.85],
        ],
        10,
      )
  box(g, oak, 0, 0.751, 0, w - 0.099, 0.245, 0.754, 0.034)
  for (let d of [-1, 1]) {
    box(g, honey, d * (w / 4 - 0.049), 0.738, 0.374, w / 2 - 0.104, 0.169, 0.064, 0.019)
    oval(g, brass, d * (w / 4 - 0.049), 0.737, 0.419, 0.058, 0.058, 0.045)
  }
  box(g, honey, 0, 0.889, 0, w, 0.126, 0.966, 0.042)
  let book = group(g, 0, 0.966, 0.054, -0.15)
  box(book, 0x752c39, 0, 0, 0, 0.714, 0.065, 0.431, 0.017)
  for (let d of [-1, 1]) {
    box(book, linen, d * 0.169, 0.04, 0, 0.329, 0.041, 0.398, 0.009)
    for (let j = 0; j < 5; j++)
      box(book, 0x9d7656, 0.17 * d, 0.065, -0.115 + 0.048 * j, rand(0.127, 0.232), 0.008, 0.01)
  }
  cup(g, 0.663, 0.967, 0.161, 0.094, turquoise)
  books(g, -0.97, 0.951, -0.226)
  g.userData.bookSpot=[0,.995,.054]
  return g
}
function shelf(g, w, closed) {
  box(g, walnut, 0, 1.164, -0.242, w, 2.33, 0.096)
  for (let d of [-1, 1]) box(g, oak, (w / 2 - 0.055) * d, 1.151, 0, 0.11, 2.3, 0.568, 0.024)
  for (let j = 0; j <= 5; j++) {
    box(g, honey, 0, 0.121 + 0.434 * j, 0, w, 0.067, 0.543, 0.018)
    if (!closed && j < 5) books(g, -w / 2 + 0.127, 0.157 + j * 0.434, 0.152, Math.floor((w - 0.29) * 10))
  }
  box(g, oak, 0, 2.39, 0, w + 0.139, 0.177, 0.71, 0.046)
  const hinges=[]
  if (closed)
    for (let j of [-1, 1]) {
      const hinge=group(g,j*w*.406,0,.29)
      hinges.push(hinge)
      let door=group(hinge,-j*w*.197,0,-.29)
      box(door, honey, 0, 1.18, 0.241, w * 0.398, 2.08, 0.118, 0.036)
      box(door, turquoise, 0, 1.18, 0.316, w * 0.343, 1.917, 0.072, 0.036)
      oval(door, brass, j * (0.113-w*.209), 1.093, 0.389, 0.061, 0.061, 0.062)
      flower(door, 0, 1.81, 0.376, 0.143, cream, PI / 2)
    }
  pot(g, -0.186, 2.489, 0.034, 0.14, false)
  return hinges
}
export function room(id) {
  reset(771)
  const g = new T.Group(),
    obstacles = [],
    actions = [],
    lamps = [], updates=[], propGroups=[], themeUpdates=[]
  const home = id === 'home',
    tea = id === 'tea',
    accent = home ? 0x5b9988 : tea ? 0x90af54 : 0x447488
  shell(g,home?0xf1dcc6:tea?0xffd895:0xa4c7bc,home?0x84927a:accent,home)
  function item(x, z, w, d, a = 0) {
    obstacles.push({x,z,w,d,a})
    return group(g, x, 0, z, a)
  }
  function action(key, name, o, x, z, opts={}) {
    const a={key,name,model:o,door:{x,z},...opts}
    actions.push(a)
    return a
  }
  function tween(m,prop,amount,base=0){
    let val=base,target=base
    updates.push(dt=>{val+=(target-val)*Math.min(1,dt*12);m[prop.axis][prop.key]=val})
    return (on)=>{target=on?amount:base}
  }
  function animatedChair(x,z,a,color,large=false,key='seat'){
    const chairModel=item(x,z,large?1.13:.63,large?1.08:.59,a)
    chair(chairModel,color,large)
    const near=large?.99:.73, sx=sin(a), sz=cos(a)
    const alt=[{x:x+sz*near,z:z-sx*near},{x:x-sz*near,z:z+sx*near},{x:x-sx*near,z:z-sz*near}]
    return action(key,large?'坐扶手椅':'坐椅子',chairModel,x+sx*near,z+sz*near,
      {alternate:alt,pose:{x:x+sx*.075,z:z+sz*.075,y:large?.11:.054,angle:a,kind:'sit'}})
  }
  function plant(x,z,r){
    const t=item(x,z,r*1.65,r*1.65)
    pot(t,0,0,0,r,false)
    let bounce=0
    updates.push(dt=>{bounce=Math.max(0,bounce-dt*2.5);t.rotation.z=bounce*.13*Math.sin((1-bounce)*23)})
    action('plant','拨一拨叶子',t,x,z+.65,{alternate:[{x:x-.7,z},{x:x+.7,z},{x,z:z-.67}],effect:()=>{bounce=1}})
  }
  function switchLamp(x,y,z,h,dx,dz,initial=false){
    const lm=group(g,x,y,z)
    lamp(lm,0,0,0,h)
    const light=new T.PointLight(0xffaf55,4.6,3.25,1.5)
    light.position.set(0,h-.08,0)
    const bulb=new T.Mesh(new T.SphereGeometry(.08,12,8),new T.MeshBasicMaterial({color:0xffcf78}))
    bulb.position.copy(light.position); lm.add(bulb)
    let on=initial
    const a=action('lamp','开关灯',lm,dx,dz,{pieces:[bulb],effect:()=>{on=!on;light.visible=bulb.visible=on}})
    light.visible=bulb.visible=on
    light.position.add(lm.position);g.add(light)
    return a
  }
  function bookEffect(a,x,y,z){
    const page=group(a.model,x,y,z)
    box(page,linen,.154,0,0,.308,.012,.37,.006)
    for(let j=0;j<5;j++)box(page,0xb68f6d,.156,.009,-.112+j*.05,.19,.006,.009)
    let time=0
    page.visible=false
    a.pieces=[...(a.pieces||[]),page]
    updates.push(dt=>{time=Math.max(0,time-dt);page.visible=time>0;page.rotation.z=-PI*(1-time/.43)})
    return ()=>{time=.43;page.visible=true}
  }
  function addProp(kind,x,y,z,scale,opts={}){
    const model=makeSeasonProp(g,kind,x,y,z,scale)
    const {when=()=>true,gesture='reach',key=kind,name=kind,angle=.3,door=null}=opts
    model.rotation.y=angle
    let kick=0,elapsed=0
    const a={key,name,model,door:door||{x,z:z+.7},gesture,
      enabled:()=>model.visible,effect:()=>{kick=1}}
    propGroups.push(model)
    themeUpdates.push(theme=>model.visible=when(theme))
    updates.push(dt=>{
      elapsed+=dt
      if(!model.visible)return
      model.userData.step?.(dt,elapsed)
      kick=Math.max(0,kick-dt*2.8)
      model.position.y=y+Math.max(0,Math.sin(kick*PI))*.09
      model.rotation.z=kick*.12*Math.sin((1-kick)*16)
    })
    if(opts.door)actions.push(a)
    return model
  }
  const entrance=group(g,.1,.016,2.48)
  const doormat=createMat(entrance,2.07,1.02,'default')
  action('exit','出门',entrance,.1,2.56,{instant:true,pieces:[doormat.mesh]})
  themeUpdates.push(t=>doormat.setTheme(t.style==='winter'?'snow':t.style))
  const withinExit=(x,z)=>Math.abs(x-.1)<.55&&z>2.39&&z<2.79

  for (let x of [-2.2, 1.71]) windowSeat(g, x, tea ? turquoise : rose)
  roundel(g, -0.267, 2.375, -2.821, 0.381, true)
  painting(g, -3.88, 2.12, -0.84, 0.85, PI / 2)
  painting(g, -3.88, 2.3, 0.213, 0.73, PI / 2)
  const string = []
  for (let i = 0; i < 17; i++) {
    let x = i * 0.468 - 3.79,
      y = 3.24 - 0.27 * abs(sin((i * PI) / 8))
    string.push([x, y, -2.401])
    oval(g, 0xffb95a, x, y - 0.075, -2.4, 0.046, 0.064, 0.046, 9).material = glass
  }
  line(g, walnut, string, 0.014, 32)
  const rug=makeStoryRug(g,.04,.627,home?'home':tea?'tea':'bank')
  propGroups.push(rug.mesh);themeUpdates.push(t=>rug.setTheme(t.style))
  if (home) {
    const bedModel=item(-2.536,-1.4,2.02,2.5),linenKit=bed(bedModel)
    themeUpdates.push(t=>linenKit.setTheme(t.style))
    addProp('bear',-1.98,.798,-1.87,.59,{angle:.44,door:{x:-1.24,z:-1.22},name:'碰碰眼镜熊',when:t=>!t.army&&!['snow','christmas','birthday','winter'].includes(t.style)})
    addProp('snow-bear',-1.98,.798,-1.87,.59,{angle:.44,door:{x:-1.24,z:-1.22},name:'碰碰围巾熊',when:t=>['snow','winter'].includes(t.style)})
    addProp('christmas-bear',-1.98,.798,-1.87,.59,{angle:.44,door:{x:-1.24,z:-1.22},name:'碰碰圣诞熊',when:t=>t.style==='christmas'})
    addProp('birthday',-1.98,.798,-1.87,.54,{angle:.44,door:{x:-1.24,z:-1.22},name:'碰碰庆生熊',when:t=>t.style==='birthday'})
    addProp('army',-1.98,.798,-1.87,.59,{angle:.44,door:{x:-1.24,z:-1.22},name:'碰碰小军装玩偶',when:t=>t.army})
    action('bed','躺到床上',bedModel,-1.23,-.96,{pose:{x:-2.53,z:-.82,y:.76,angle:0,kind:'lie'},pieces:linenKit.fabrics})
    let nightstand=item(-1.038,-2.276,.714,.725)
    box(nightstand, oak, 0, 0.34, 0, 0.706, 0.664, 0.736, 0.04)
    const drawers=[]
    for (let j = 0; j < 2; j++) {
      const drawer=group(nightstand);drawers.push(drawer)
      box(drawer,oak,0,.21+j*.30,.25,.58,.172,.40,.023)
      box(drawer,honey,0,.192+j*.302,.371,.62,.253,.072,.026)
      oval(drawer,brass,0,.205+j*.302,.421,.053,.053,.051)
    }
    const slide=drawers.map((d,i)=>tween(d,{axis:'position',key:'z'},.29+i*.11))
    let open=false
    action('drawer','打开床头柜',nightstand,-1.04,-1.60,{pieces:drawers,effect:()=>{open=!open;slide.forEach(f=>f(open))}})
    switchLamp(-1.04,.689,-2.31,.45,-.83,-1.60,true)
    // A slightly off-centre paperback and a little saucer on the nightstand.
    const openBook=group(nightstand,.152,.688,.135,.19)
    box(openBook,0xc09072,0,0,0,.283,.026,.17,.013)
    box(openBook,0xf3dfbe,0,.021,.005,.26,.027,.15,.009)
    for(let j=0;j<3;j++)box(openBook,0xb59a80,.039,.036,.039-j*.036,.135,.004,.009)
    line(g,0xc0a382,[[-3.995,2.96,-2.45],[-3.995,2.81,-2.15],[-3.995,2.87,-1.88],[-3.995,2.64,-1.50]],.024,10,8)
    for(let j=0;j<7;j++)oval(g,j%2?0x8b8c61:0xaab081,-3.917,2.9-j*.036,-2.41+j*.14,.079,.09,.155,11).rotation.x=.26*j
    lamps.push([-1.05, 1.1, -2.13])
    const writing=item(.94,-2.22,2.16,.97)
    desk(writing,0,0,2.15)
    pot(writing, 0.834, 0.959, -0.198, 0.138)
    animatedChair(.94,-1.16,PI-.10,turquoise)
    const notebook=action('note','翻开今日手帐',writing,.06,-1.36,{screen:'note'})
    notebook.effect=bookEffect(notebook,0,1.037,.054)
    let closet=item(3.35,-1.54,1.43,.77,-PI/2)
    const hinges=shelf(closet,1.392,true)
    const swing=hinges.map((h,i)=>tween(h,{axis:'rotation',key:'y'},i?1.17:-1.17))
    action('outfit','打开衣橱',closet,2.30,-1.56,{pieces:hinges,screen:'outfit',effect:()=>swing.forEach(f=>f(true)),after:()=>swing.forEach(f=>f(false))})
    let cabinet=item(-3.53,1.20,1.54,.65,PI/2)
    shelf(cabinet, 1.529, false)
    const shelfBook=group(cabinet,.33,.63,.25)
    box(shelfBook,0x995b77,0,0,0,.105,.36,.22,.016)
    box(shelfBook,linen,0,.01,.046,.085,.309,.137,.012)
    const pullBook=tween(shelfBook,{axis:'position',key:'z'},.51,.25)
    action('archive','翻阅历史手帐',cabinet,-2.61,1.26,{screen:'archive',pieces:[shelfBook],effect:()=>pullBook(true),after:()=>pullBook(false)})
    animatedChair(2.78,1.65,-1.08,0xc67d62,true)
    let teaTable=item(1.63,.67,.84,.84)
    lathe(
      teaTable,
      honey,
      0,
      0,
      0,
      [
        [0.259, 0.046],
        [0.218, 0.104],
        [0.081, 0.163],
        [0.093, 0.355],
        [0.416, 0.384],
        [0.416, 0.469],
        [0, 0.469],
      ],
      30,
    )
    addProp('cocoa',1.65,.472,.64,.71,{angle:.53,door:{x:.89,z:.78},name:'喝热可可',gesture:'sip',when:t=>t.drink==='cocoa'})
    addProp('warm',1.65,.472,.64,.71,{angle:.53,door:{x:.89,z:.78},name:'喝杯温茶',gesture:'sip',when:t=>t.drink==='warm'})
    addProp('iced',1.65,.472,.64,.72,{angle:.53,door:{x:.89,z:.78},name:'喝柑橘冰饮',gesture:'sip',when:t=>t.drink==='iced'})
    action('sip','端起茶杯',teaTable,.89,.78,{alternate:[{x:1.60,z:1.43}],gesture:'sip'})
    switchLamp(3.52,0,.48,1.54,2.84,.46)
    lamps.push([3.42,1.54,.48],[.94,1.9,-2.12])
    plant(-2.83,2.22,.31)
  } else if (tea) {
    let counter=item(-.08,-2.12,4.99,.95)
    box(counter, oak, 0, 0.521, 0, 4.96, 1.052, 0.914, 0.06)
    box(counter, honey, 0, 1.045, 0, 5.08, 0.146, 1.037, 0.054)
    for (let i = -4; i <= 4; i++) {
      box(counter, turquoise, i * 0.535, 0.556, 0.477, 0.502, 0.748, 0.055, 0.024)
      if (i % 2 === 0) cup(counter, i * 0.535, 1.126, 0.123, 0.107)
      else
        lathe(
          counter,
          pick([rose, cream, brass]),
          i * 0.535,
          1.12,
          -0.103,
          [
            [0.112, 0],
            [0.168, 0.162],
            [0.146, 0.291],
            [0.093, 0.299],
            [0.124, 0.33],
            [0, 0.339],
          ],
          16,
        )
    }
    // Brass pastry stands, glazed teapot and tiers of macarons.
    for (let j of [-1]) {
      let x = 1.381 * j
      for (let k = 0; k < 2; k++) {
        let r = 0.257 - 0.056 * k
        pipe(counter, cream, [x, 1.14 + k * 0.205, 0.266], [x, 1.171 + k * 0.205, 0.266], r * 0.94, r, 20)
        for (let i = 0; i < 4; i++) {
          let c = [0xff8674, 0xffbf4e, 0x9bc353, 0xcb805a][i],
            a = (i * PI) / 2
          for (let l = 0; l < 3; l++)
            oval(
              counter,
              l === 1 ? linen : c,
              x + sin(a) * r * 0.61,
              1.19 + k * 0.205 + l * 0.029,
              0.266 + cos(a) * r * 0.61,
              0.076,
              0.028,
              0.076,
            )
        }
      }
      pipe(counter, brass, [x, 1.117, 0.266], [x, 1.597, 0.266], 0.018)
      ring(counter, brass, x, 1.645, 0.266, 0.058, 0.014, 10)
    }
    oval(counter, cream, 0, 1.322, -0.196, 0.246, 0.197, 0.198, 16)
    oval(counter, turquoise, 0, 1.505, -0.196, 0.166, 0.038, 0.166, 14)
    oval(counter, brass, 0, 1.579, -0.196, 0.056, 0.046, 0.056)
    ring(counter, turquoise, 0.213, 1.33, -0.194, 0.137, 0.029)
    pipe(counter, cream, [-0.173, 1.276, -0.193], [-0.367, 1.524, -0.193], 0.093, 0.063, 12)
    action('log','翻开每日记录',counter,0,-1.19,{screen:'log'})
    // Three physical stations on the front edge of the counter.
    const food=group(g,-1.86,1.13,-1.79,-.13)
    box(food,0xbe675d,0,.005,0,.51,.085,.375,.027)
    box(food,linen,.009,.043,0,.47,.042,.322,.02)
    box(food,0xdb7872,0,.073,0,.505,.033,.347,.021)
    for(let j=0;j<3;j++)box(food,cream,.055,.094,-.081+j*.068,.205,.01,.017,.004)
    action('food','记饮食',food,-1.77,-1.15,{screen:'food'})
    const water=group(g,0,1.122,-1.78)
    lathe(water,0x69b7cb,0,0,0,[[.105,0],[.125,.018],[.123,.295],[.083,.344],[.061,.373]],20)
    lathe(water,0x285b7a,0,.361,0,[[.068,0],[.075,.012],[.075,.084],[0,.084]],18)
    box(water,0xaee0df,0,.214,.103,.085,.16,.046,.019)
    action('water','记喝水',water,0,-1.15,{screen:'water',gesture:'sip'})
    const gym=group(g,1.88,1.215,-1.75,.37)
    for(let i of [-1,1])box(gym,0x775989,0,0,i*.153,.20,.18,.105,.04)
    pipe(gym,0xd3a2cc,[0,0,-.16],[0,0,.16],.042,.042,12)
    action('exercise','记锻炼',gym,1.91,-1.15,{screen:'exercise'})

    for(const x of [1.91]){
      let table=item(x,.78,1.12,1.12)
      lathe(
        table,
        honey,
        0,
        0,
        0,
        [
          [0.333, 0.024],
          [0.363, 0.063],
          [0.079, 0.249],
          [0.099, 0.681],
          [0.612, 0.712],
          [0.61, 0.799],
          [0, 0.799],
        ],
        24,
      )
      pot(table, 0, 0.8, 0, 0.107)
      for(let d of [-1,1])cup(table,-.17,.80,d*.414,.087)
      const other=animatedChair(x,-.31,0,0xde896f,false,'seat-guest')
      animatedChair(x+.08,1.91,PI+.08,0xde896f)
      const person=cafeGuest(g,other.pose.x,other.pose.y,other.pose.z,other.pose.angle)
      person.visible=false;propGroups.push(person)
      other.enabled=()=>!person.visible
      const presence={key:'guest',name:'和同伴坐一会儿',model:person,door:{x:.98,z:-.28},gesture:'wave',enabled:()=>person.visible,effect:()=>{},alternate:[{x:2.82,z:-.18}]}
      actions.push(presence)
      themeUpdates.push(t=>person.visible=!!t.guest)
      action('sip','在桌边喝水',table,.96,.78,{gesture:'sip'})
    }
    addProp('milk-tea',2.08,.802,.84,.81,{angle:.5,door:{x:.96,z:.80},name:'端起奶茶',gesture:'sip',when:t=>t.milkTea})
    const shelfCafe=item(-3.43,-1.83,1.33,.60,PI/2)
    shelf(shelfCafe,1.36,false)
    action('read','在书架取一本书',shelfCafe,-2.77,-.77,{gesture:'read'})
    const hutch=item(-2.66,1.30,1.71,.63,.12)
    box(hutch,0x956145,0,.37,0,1.7,.70,.60,.043)
    box(hutch,0xbc8253,0,.758,0,1.78,.132,.70,.045)
    for(let x of [-.395,.395]){
      box(hutch,0xabb083,x,.365,.315,.68,.61,.065,.035);oval(hutch,brass,x*.36,.37,.358,.04,.04,.036,12)
    }
    books(hutch,-.63,.831,-.054,4)
    cup(hutch,.42,.825,.032,.103,0xe1bfa3)
    action('read','随手翻一本书',hutch,-2.41,2.02,{gesture:'read',alternate:[{x:-1.64,z:1.35}]})
    plant(3.39,-1.80,.37)
    lamps.push([-2, 2, -1], [2, 2, -1])
  } else {
    let deskGroup=item(.15,-2.06,2.74,.98)
    desk(deskGroup, 0, 0, 2.74)
    switchLamp(1.162,.956,-2.135,.466,1.27,-1.23)
    for (let i = 0; i < 5; i++) {
      let x = -0.89 + i * 0.178
      for (let j = 0; j <= i; j++)
        pipe(
          deskGroup,
          0xffc543,
          [x, 0.951 + j * 0.035, 0.26],
          [x, 0.982 + j * 0.035, 0.26],
          0.086,
          0.086,
          14,
        )
    }
    switchLamp(-2.768,1.967,-1.806,.51,-2.55,-.87)
    const ledger=action('bank','翻开账本',deskGroup,.37,-1.23,{screen:'bank'})
    ledger.effect=bookEffect(ledger,0,1.037,.054)
    let safe = item(-2.587, -1.862, 1.446, 1.12)
    box(safe, ink, 0, 0.977, 0, 1.55, 1.935, 1.162, 0.09)
    const hinge=group(safe,-.663,0,.58)
    const safeDoor=group(hinge,.663,0,-.58)
    box(safeDoor,turquoise,0,.977,.58,1.341,1.726,.152,.061)
    ring(safeDoor,brass,0,1,.696,.546,.041)
    ring(safeDoor,ink,0,1,.752,.331,.058)
    for (let i=0;i<3;i++)box(safeDoor,brass,0,1,.775,.061,.787,.05).rotation.z=i*PI/3
    box(safe,0x433b3e,0,.98,.584,1.19,1.64,.018,.031)
    for(let j of [0,1])box(safe,honey,j*.31-.16,.585,.627,.28,.17,.045,.018)
    const swing=tween(hinge,{axis:'rotation',key:'y'},-1.15)
    let opened=false
    action('safe','开关保险柜',safe,-2.49,-.91,{pieces:[hinge],effect:()=>{opened=!opened;swing(opened)}})
    animatedChair(2.68,1.30,-1.11,turquoise,true)
    const shelfBank=item(3.34,-1.42,1.82,.69,-PI/2)
    shelf(shelfBank,1.78,false);action('read','在书架取一本书',shelfBank,2.57,-.89,{gesture:'read'})
    plant(-2.78,1.62,.38)
    lamps.push([1.16,1.47,-2.13],[-2,1.8,-2])
  }
  // Keep interaction surfaces separate from the surrounding static set.
  const movable=actions.filter(a=>!propGroups.includes(a.model)).map(a=>{
    const pieces=a.pieces||[]
    pieces.forEach(part=>{a.model.remove(part);if(part.isGroup)pack(part,false)})
    pack(a.model,false)
    if(pieces.length)a.model.add(...pieces)
    return a.model
  })
  const separate=[...movable,...propGroups]
  separate.forEach(o=>g.remove(o))
  pack(g)
  g.add(...separate)
  for (let o of obstacles) shade(g, o.x, 0.012, o.z, o.w * 1.69 + 0.3, o.d * 1.79 + 0.29, 0.57)
  shade(g, 0, -0.451, 0, 13.1, 10.31, 0.5)
  const ready = occlusion(g, id, lamps)
  const pass=(x,z,r=.215)=>{
    if(abs(x)>3.77-r*.08||abs(z)>2.88||z< -2.71)return false
    return !obstacles.some(o=>{
      const dx=x-o.x,dz=z-o.z,c=cos(o.a),s=sin(o.a)
      const qx=max(0,abs(dx*c-dz*s)-o.w*.5),qz=max(0,abs(dx*s+dz*c)-o.d*.5)
      return qx*qx+qz*qz<r*r
    })
  }
  return {g,actions,ready,withinExit,obstacles, setDecor:(t,w)=>{const next={...t,...homeTheme(t,w)};themeUpdates.forEach(f=>f(next));g.userData.decor=next}, doormat, step:dt=>updates.forEach(f=>f(dt)), pass }
}
