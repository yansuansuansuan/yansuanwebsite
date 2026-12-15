import {
  sin,
  cos,
  abs,
  min,
  PI,
  clamp,
  mix,
  smooth,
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
import { cup, flower, petal } from './joinery.js'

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
    legs = [], knees = [],
    arms = [], elbows = []
  const winter = group(hips), denim = group(hips), clothes={dress:[suit,cloth],coat:[winter],overalls:[denim]}
  const sleeves = {dress:[],coat:[],overalls:[]}, trousers=[]
  root.name='小岛女孩';hips.name='角色身体'
  const berry=0xd15754, wool=0xffeac5, berryDark=0x924049, blue=0x377799, blueTrim=0xaacdd6, yellow=0xf0b75d
  lathe(winter,berry,0,-.123,0,[[0,0],[.253,.012],[.28,.043],[.267,.149],[.229,.33],[.21,.406],[.129,.472],[0,.472]],28)
  lathe(winter,wool,0,-.127,0,[[.251,0],[.277,.027],[.278,.054],[.271,.067]],28)
  oval(winter,wool,0,.39,.038,.194,.079,.158,18)
  box(winter,berryDark,0,.147,.223,.038,.376,.04,.017)
  for(let y of [.04,.161,.278]){
    box(winter,wool,0,y,.245,.135,.028,.027,.013)
    oval(winter,oak,.045,y,.264,.029,.019,.017,10)
  }
  for(let i of [-1,1]){
    const pocket=box(winter,berryDark,.149*i,.04,.178,.095,.102,.042,.023)
    pocket.rotation.y=i*.34; pocket.rotation.z=i*.1
  }
  oval(winter,wool,0,.355,-.14,.174,.128,.091,15)
  oval(denim,yellow,0,.221,0,.202,.23,.16,16)
  lathe(denim,blue,0,-.058,0,[[0,0],[.196,0],[.213,.034],[.211,.131],[.182,.195],[0,.195]],24)
  box(denim,blue,0,.212,.137,.269,.22,.092,.048)
  box(denim,0x468ba5,0,.19,.188,.121,.091,.024,.024)
  for(let i of [-1,1]){
    pipe(denim,blue,[i*.101,.26,.174],[i*.124,.394,.078],.032,.031,9)
    pipe(denim,blue,[i*.124,.394,.078],[i*.116,.257,-.136],.031,.035,9)
    oval(denim,brass,i*.10,.29,.19,.024,.021,.017,10)
    box(denim,blueTrim,i*.152,.068,.114,.058,.06,.033,.013).rotation.y=i*.32
  }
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
    const thigh=group(leg), knee=group(leg,0,-.142,0), shin=group(knee)
    leg.name=i<0?'左腿':'右腿';knee.name='膝盖'
    const elbow=group(arm,i*.029,-.119,0), bareArm=group(elbow)
    arm.name=i<0?'左臂':'右臂';elbow.name='手肘'
    legs.push(leg); knees.push(knee); arms.push(arm); elbows.push(elbow)
    oval(thigh, skin, 0, -0.068, 0, .078, .109, .074)
    pipe(shin, 0xffebcc, [0, -0.104, 0], [0, .002, 0], .072, .078, 12)
    oval(shin, shoe, 0, -.165, .023, .092, .097, .138, 16)
    oval(shin, coffee, 0, -.218, .023, .096, .041, .141, 16)
    oval(shin, brass, 0, -.109, .087, .031, .015, .022)
    const pantsTop=group(leg), pantsBottom=group(knee)
    oval(pantsTop,blue,0,-.057,0,.099,.118,.092,14)
    oval(pantsBottom,blue,0,-.043,0,.085,.097,.08,14)
    pipe(pantsBottom,blueTrim,[0,-.112,0],[0,-.084,0],.081,.084,14)
    trousers.push(pantsTop,pantsBottom)
    oval(bareArm, skin, i*.020, -.046, 0, .058, .094, .061, 12)
    oval(bareArm, skin, i*.036, -.13, .013, .068, .079, .07, 12)
    const oldSleeve=group(arm), jacket=group(arm), cuffs=group(elbow), shirt=group(arm)
    oval(oldSleeve,cream,i*.022,-.056,0,.098,.107,.094,12)
    oval(jacket,berry,i*.022,-.052,0,.109,.108,.105,14)
    oval(cuffs,berry,i*.017,-.042,0,.092,.078,.087,14)
    pipe(cuffs,wool,[i*.024,-.101,0],[i*.020,-.078,0],.086,.091,12)
    oval(shirt,yellow,i*.021,-.045,0,.101,.089,.097,14)
    sleeves.dress.push(oldSleeve); sleeves.coat.push(jacket,cuffs); sleeves.overalls.push(shirt)
    for(const g of [thigh,shin,pantsTop,pantsBottom,bareArm,oldSleeve,jacket,cuffs,shirt])pack(g,false)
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
  for (let o of [face, hat, eyes, suit, cloth, winter, denim]) pack(o,false)
  const mug=group(elbows[1],.012,-.182,.083)
  mug.name='手里的茶杯'
  cup(mug,0,0,0,.063)
  pack(mug,false)
  mug.visible=false
  const shadeGround=shade(root, 0, .028, 0, .94, .689, .67)
  const clothPaint=paint.clone()
  cloth.children[0].material=clothPaint
  let outfit='dress', action=null, phase=0
  function dress(c) {clothPaint.color.set(c)}
  function wear(id) {
    if(!Object.hasOwn(clothes,id))return false
    outfit=id
    for(const name of Object.keys(clothes)){
      for(const item of [...clothes[name],...sleeves[name]])item.visible=name===id
    }
    for(const item of trousers)item.visible=id==='overalls'
    return true
  }
  dress(0x287f80);wear('dress')
  const actions={wave:1.52,jump:1.0,twirl:1.57,sip:2.55,sit:Infinity}
  function play(name,time){
    if(!Object.hasOwn(actions,name))return false
    action={name,time}
    return true
  }
  function clearAction(){action=null;mug.visible=false;shadeGround.visible=true}
  function step(dt,dist,t,heading){
    if(dist>.00008)clearAction()
    phase += dist * 6.35
    const walking = dist > .00008, gait = walking ? sin(phase) : 0
    hips.position.y = .437+(walking?.055*abs(gait):.012*sin(t*2.4))
    hips.rotation.set(walking?.065:0,0,0)
    head.rotation.set(0,0,.044*sin(t*1.6)+.045*gait)
    eyes.scale.y=t%4.6<.12?.08:1
    mug.visible=false;shadeGround.visible=action?.name!=='sit'
    legs.forEach((leg,i)=>{
      const sign=i?1:-1
      leg.rotation.set(sign*gait*.735,0,0)
      knees[i].rotation.set(walking?Math.max(0,-sign*gait*.24):0,0,0)
      arms[i].rotation.set(-leg.rotation.x*.87+.05*sin(t*2.15),0,sign*.05)
      elbows[i].rotation.set(-.09,0,0)
    })
    if(heading!=null)root.rotation.y += Math.atan2(sin(heading-root.rotation.y),cos(heading-root.rotation.y))*min(1,dt*15)
    if(!action)return
    const age=t-action.time,duration=actions[action.name], f=clamp(age/duration)
    if(age>=duration){clearAction();return}
    const b=smooth(0,.24,age)*(duration===Infinity?1:1-smooth(duration-.25,duration,age))
    if(action.name==='wave'){
      arms[1].rotation.set(-.54*b,0,(2.12+.13*sin(age*17))*b)
      elbows[1].rotation.set(-.38*b,0,(.38+.31*sin(age*19))*b)
      head.rotation.z=-.15*b
    }else if(action.name==='jump'){
      hips.position.y=.437+.37*Math.max(0,sin(PI*clamp((age-.10)/.73)))-.053*sin(PI*clamp(age/.16))
      const lift=Math.max(0,sin(PI*clamp((age-.10)/.73)))
      arms[0].rotation.z=-1.02*lift;arms[1].rotation.z=1.02*lift
      legs.forEach((l,i)=>{l.rotation.x=-.28*lift*(i?1:.8);knees[i].rotation.x=.55*lift})
    }else if(action.name==='twirl'){
      hips.rotation.y=tau*smooth(0,1,f)
      hips.position.y+=.031*b
      arms[0].rotation.z=-.88*b;arms[1].rotation.z=.88*b
      head.rotation.z=.105*b
    }else if(action.name==='sip'){
      const sip=smooth(.28,.88,age)*(1-smooth(1.62,2.2,age))
      arms[1].rotation.set(-.85*b-.34*sip,-.44*b,.15*b)
      elbows[1].rotation.set(-.69*b-.68*sip,-.19*b,-.16*b)
      head.rotation.x=.15*sip;head.rotation.z=-.10*sip
      mug.rotation.x=1.36*b+.30*sip
      mug.visible=age>.15&&age<2.35
    }else if(action.name==='sit'){
      hips.position.y=mix(.437,.532,b)
      hips.rotation.x=-.075*b;head.rotation.z=.046*sin(age*1.35)
      legs.forEach((l,i)=>{l.rotation.x=-1.40*b;knees[i].rotation.x=1.23*b;arms[i].rotation.x=-.29*b})
    }
  }
  return {root,dress,wear,hat,play,clearAction,step,get action(){return action?.name||null},
    get outfit(){return outfit},get pose(){return {height:hips.position.y,turn:hips.rotation.y,arm:arms[1].rotation.z,
      elbow:elbows[1].rotation.z,knee:knees[0].rotation.x,cup:mug.visible}}}
}
