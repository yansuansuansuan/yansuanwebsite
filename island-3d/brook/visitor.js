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
  obj,
  grid,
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
const portraitSkin=0xffeee7, lashInk=0x271321, plum=0x501b30
export const expressions=Object.freeze({blink:'眨眨眼',smile:'笑一下',surprise:'吃惊',puff:'鼓鼓脸'})
const expressionLengths={blink:1.08,smile:2.05,surprise:1.76,puff:2.12}
export function resident(parent) {
  const root = group(parent),
    hips = group(root, 0, 0.437, 0),
    head = group(hips, 0, 0.641, 0)
  const suit = group(hips),
    cloth = group(hips),
    face = group(head),
    cheeks=group(head),
    features=group(head),
    hat = group(head),
    knit = group(head),
    pink = group(head),
    eyes = group(head),
    legs = [], knees = [],
    arms = [], elbows = []
  const eyeParts=[],cheekParts=[]
  const winter = group(hips), denim = group(hips), puffer=group(hips), clothes={dress:[suit,cloth],coat:[winter],overalls:[denim],snowday:[puffer]}
  const sleeves = {dress:[],coat:[],overalls:[],snowday:[]}, trousers=[], darkLegs=[], regularShoes=[]
  root.name='小岛女孩';hips.name='角色身体'
  const berry=0xd15754, wool=0xffeac5, berryDark=0x924049, blue=0x377799, blueTrim=0xaacdd6, yellow=0xf0b75d
  lathe(winter,berry,0,-.123,0,[[0,0],[.253,.012],[.28,.043],[.267,.149],[.229,.33],[.21,.406],[.129,.472],[0,.472]],28)
  lathe(winter,wool,0,-.127,0,[[.251,0],[.277,.027],[.278,.054],[.271,.067]],28)
  oval(winter,wool,0,.39,.038,.194,.079,.158,18)
  box(winter,berryDark,0,.147,.223,.038,.376,.04,.017)
  for(let y of [.04,.161,.278]){
    const front=y<.1?.278:y<.2?.268:.24
    box(winter,wool,0,y,front,.135,.028,.026,.012)
    oval(winter,oak,.045,y,front+.018,.029,.019,.017,10)
  }
  for(let i of [-1,1]){
    const pocket=box(winter,berryDark,.145*i,.04,.223,.094,.099,.045,.021)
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
    box(denim,blueTrim,i*.152,.068,.146,.061,.069,.033,.013).rotation.y=i*.32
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
  // Real-life winter outfit, simplified into the island's proportions. No photos or logos in the model.
  const parka=0x252833, piping=0x484b56, blackPants=0x252630, snowBoot=0xc9aa82
  for(let j=0;j<6;j++){
    const bottom=-.224+j*.108
    const width=[.238,.246,.25,.251,.247,.226][j]
    obj(puffer,grid(44,8,(u,v)=>{
      const a=u*tau, pill=.92+.115*sin(PI*v)
      const lift=j===5?.053*Math.abs(cos(a))**4:0
      return [width*pill*sin(a),bottom+v*.113+lift, width*pill*.83*cos(a)-.022,
        tint(parka,.80+.50*sin(PI*v)+.13*cos(a*3+j*.45))]
    }),0xffffff)
  }
  // Closed coat: tall collar and narrow center placket over the quilted front.
  lathe(puffer,parka,0,.398,-.009,[[.187,0],[.177,.029],[.163,.098],[.144,.108]],30)
  line(puffer,0x303441,[[0,-.220,.166],[0,-.104,.183],[0,.1,.198],[0,.31,.179],[0,.414,.171],[0,.487,.149]],.017,20)
  line(puffer,0x696d78,[[0,.441,.181],[0,.492,.156]],.004,5)
  box(puffer,0x858792,.003,.471,.177,.018,.028,.011,.004)
  for(const i of [-1,1]){
    oval(puffer,0x343644,i*.173,.374,-.088,.094,.132,.118,16)
    box(puffer,piping,i*.171,.089,.136,.105,.027,.031,.012).rotation.z=i*-.32
  }
  oval(puffer,0x333641,0,.386,-.153,.203,.105,.096,18)
  const skinShape=group(head)
  oval(skinShape,portraitSkin,0,-.018,.037,.423,.339,.345,40);pack(skinShape,false)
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
    pipe(pantsBottom,blueTrim,[0,-.130,0],[0,-.103,0],.090,.094,16)
    trousers.push(pantsTop,pantsBottom)
    regularShoes.push(shin)
    const darkTop=group(leg), darkBottom=group(knee), boot=group(knee)
    oval(darkTop,blackPants,0,-.064,0,.09,.102,.088,14)
    lathe(darkBottom,blackPants,0,-.098,0,[[0,0],[.072,0],[.081,.025],[.087,.105],[.075,.154],[0,.156]],18)
    // Cropped black trousers, a visible bare ankle, then a low-cut snow boot.
    pipe(boot,skin,[0,-.145,0],[0,-.076,0],.064,.068,12)
    oval(boot,snowBoot,0,-.179,.031,.105,.073,.14,16)
    oval(boot,0x82694f,0,-.220,.032,.108,.037,.143,16)
    oval(boot,0xe9d1ad,0,-.132,.007,.074,.019,.077,14)
    box(boot,0xdbbf99,0,-.15,.091,.098,.026,.032,.012)
    darkLegs.push(darkTop,darkBottom,boot)
    oval(bareArm, skin, i*.020, -.046, 0, .058, .094, .061, 12)
    oval(bareArm, skin, i*.036, -.13, .013, .068, .079, .07, 12)
    const oldSleeve=group(arm), jacket=group(arm), cuffs=group(elbow), shirt=group(arm)
    oval(oldSleeve,cream,i*.022,-.056,0,.098,.107,.094,12)
    oval(jacket,berry,i*.022,-.052,0,.109,.108,.105,14)
    oval(cuffs,berry,i*.017,-.042,0,.092,.078,.087,14)
    pipe(cuffs,wool,[i*.024,-.101,0],[i*.020,-.078,0],.086,.091,12)
    oval(shirt,yellow,i*.021,-.045,0,.101,.089,.097,14)
    const downSleeve=group(arm), downCuff=group(elbow)
    for(let j=0;j<3;j++){
      const g=j<2?downSleeve:downCuff, y=j<2?-.017-j*.062:-.040
      oval(g,tint(parka,1+.10*(j%2)),i*.026,y,0,.106-j*.008,.066,.101-j*.006,14)
    }
    pipe(downCuff,piping,[i*.023,-.113,0],[i*.022,-.090,0],.076,.082,14)
    sleeves.snowday.push(downSleeve,downCuff)
    sleeves.dress.push(oldSleeve); sleeves.coat.push(jacket,cuffs); sleeves.overalls.push(shirt)
    for(const g of [thigh,shin,pantsTop,pantsBottom,bareArm,oldSleeve,jacket,cuffs,shirt,darkTop,darkBottom,boot,downSleeve,downCuff])pack(g,false)
    oval(suit, cream, i * 0.081, 0.363, 0.114, 0.092, 0.056, 0.048, 12)
    for (let y of [0.186, 0.257]) oval(suit, brass, 0.074 * i, y, 0.148, 0.021, 0.021, 0.017)
    pipe(suit, oak, [i * 0.176, 0.23, 0.079], [i * 0.136, 0.449, 0.018], 0.029)
    oval(face, portraitSkin, i * 0.38, -0.045, 0.045, 0.072, 0.083, 0.067, 12)
    oval(face, brass, i * 0.406, -0.116, 0.076, 0.027, 0.03, 0.03)
    const eye=group(eyes,i*.164,-.022,.340), openEye=group(eye), lids=group(eye)
    eye.rotation.y=i*.26
    oval(openEye,0xfffbf5,0,-.004,.003,.103,.118,.027,28)
    oval(openEye,plum,0,-.008,.023,.075,.092,.025,30)
    oval(openEye,0xd94664,-i*.006,-.027,.035,.064,.071,.018,24)
    oval(openEye,0xee667f,-i*.003,-.057,.047,.047,.029,.007,24)
    oval(openEye,lashInk,-i*.004,.020,.050,.051,.063,.016,26)
    oval(openEye,0xfffeff,-.025,.056,.068,.031,.031,.012,24)
    oval(openEye,0xffe8ed,.030,-.035,.056,.012,.013,.006,16)
    // The upper lid has a real tapered stroke and three swept outer lash tips.
    line(openEye,lashInk,[[-i*.093,.028,.015],[-i*.072,.083,.026],[-i*.027,.111,.026],
      [i*.035,.112,.028],[i*.081,.080,.024],[i*.105,.034,.012]],.013,20,8)
    for(let k=0;k<3;k++){
      const x=.060+k*.016,y=.101-k*.018,z=.027-k*.006
      line(openEye,lashInk,[[i*x,y,z],[i*(x+.020),y+.012,z-.003],
        [i*(x+.034),y+.025-k*.003,z-.006]],.0065-k*.001,7,6)
    }
    line(lids,lashInk,[[-i*.094,-.013,.019],[-i*.056,.018,.031],[0,.034,.043],
      [i*.051,.018,.037],[i*.10,-.009,.025],[i*.114,.003,.019]],.0105,15,7)
    pack(openEye,false);pack(lids,false);lids.visible=false;eyeParts.push({eye,openEye,lids,sign:i})
    const cheek=group(cheeks,i*.207,-.147,.317)
    cheek.rotation.y=i*.34
    const flush=group(cheek)
    oval(flush,0xf7a7b2,0,0,.010,.072,.042,.017,24)
    oval(flush,0xf7b4bf,0,-.008,.023,.055,.026,.009,20)
    for(let k=-1;k<=1;k++){
      const x=k*.020
      line(flush,0xa0465c,[[x-i*.004,.027,.023],[x+i*.001,.012,.029]],.0038,5)
    }
    pack(flush,false)
    const bulge=group(cheek)
    oval(bulge,portraitSkin,0,-.014,-.016,.086,.061,.034,24);pack(bulge,false)
    bulge.visible=false;cheekParts.push({cheek,bulge})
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
  const mouthParts={}
  for(const shapeName of ['rest','smile','surprise','puff']){
    const m=mouthParts[shapeName]=group(features,0,-.218,.323)
    if(shapeName==='rest')oval(m,0x643043,0,0,.001,.009,.011,.008,16)
    if(shapeName==='smile'){
      oval(m,0x852b49,0,.005,.004,.056,.024,.014,24)
      oval(m,0xf6839c,0,-.006,.015,.033,.009,.006,20)
      line(m,0x69233b,[[-.058,.022,.002],[-.030,.007,.017],[0,.003,.018],[.030,.007,.017],[.058,.022,.002]],.0065,14,6)
    }
    if(shapeName==='surprise'){
      oval(m,0x7c2b47,0,.004,.007,.027,.034,.013,22)
      oval(m,0xf994a3,0,-.012,.017,.014,.008,.006,16)
    }
    if(shapeName==='puff')line(m,0x8b3651,[[-.028,.006,.004],[-.014,.011,.013],
      [0,.002,.017],[.014,.011,.013],[.028,.006,.004]],.006,12,6)
    pack(m,false);m.visible=shapeName==='rest'
  }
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
  knit.rotation.z=-.095
  lathe(knit,0x749a89,0,.19,-.015,[[.405,.012],[.46,.028],[.454,.126],[.408,.232],
    [.303,.339],[.152,.394],[0,.412]],32)
  lathe(knit,0xa4c0a5,0,.19,-.015,[[.414,.014],[.466,.027],[.467,.094],[.443,.113]],32)
  for(let i=0;i<26;i++){
    const a=i*tau/26
    pipe(knit,0x92b39b,[.452*sin(a),.216,.452*cos(a)-.015],[.454*sin(a),.285,.454*cos(a)-.015],.012,.015,6)
  }
  oval(knit,wool,0,.654,-.018,.126,.115,.125,14)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    oval(knit,cream,.067*sin(a),.664,.063*cos(a)-.018,.073,.076,.071,10)
  }
  const yarn=0xf0acb2, rib=0xf7bbc1, bit=0xefd5ba
  pink.rotation.z=-.018
  lathe(pink,yarn,0,.157,-.009,[[.411,0],[.465,.014],[.459,.151],[.42,.272],[.36,.337],[.246,.367],[.12,.385],[0,.386]],38)
  lathe(pink,rib,0,.102,.008,[[.398,.002],[.459,.015],[.479,.091],[.461,.157],[.447,.168]],38)
  lathe(pink,bit,0,.354,-.009,[[.435,0],[.431,.087],[.409,.111]],36)
  for(let i=0;i<34;i++){
    const a=i*tau/34, cy=cos(a),sy=sin(a)
    pipe(pink,tint(rib,.94+(i%3)*.046),[sy*.46,.138,cy*.46+.008],[sy*.467,.248,cy*.467+.008],.013,.014,6)
    if(i%3!==0){
      const p=oval(pink,(i%3===1)?0xd96788:0x91a5c7,sy*.426,.397,cy*.426-.009,.028,.022,.008,8)
      p.rotation.y=a
    }
  }
  // Knit corners with rounded, gently outward tips, not separate animal ears.
  for(const i of [-1,1]){
    obj(pink,grid(26,14,(u,v)=>{
      const a=u*tau, taper=(1-v)**.76
      return [i*(.277+.147*v)+.153*taper*cos(a),
        .437+.195*v+.027*sin(PI*v),
        .032-.017*v+.152*taper*sin(a),
        tint(yarn,.97+.06*sin(a)+.04*v)]
    }),0xffffff)
    oval(pink,yarn,i*.404,.099,.042,.104,.192,.118,15).rotation.z=-i*.22
    line(pink,rib,[[i*.422,-.048,.143],[i*.383,-.24,.197],[i*.338,-.45,.20],[i*.286,-.635,.249]],.027,16,8)
    oval(pink,rib,i*.286,-.634,.249,.031,.047,.028,8)
  }
  const badge=box(pink,0xffe7ac,0,.228,.480,.147,.05,.016,.009);badge.rotation.z=-.04
  line(pink,0xa98b66,[[-.046,.230,.493],[-.019,.225,.494],[.018,.230,.494],[.044,.225,.493]],.004,5,5)
  const scarf=group(hips)
  lathe(scarf,0xdc9a42,0,.427,0,[[.121,0],[.194,.012],[.198,.067],[.16,.105],[.121,.103]],24)
  const scarfTail=box(scarf,0xe0a248,.14,.328,.174,.096,.219,.056,.024)
  scarfTail.rotation.z=.24
  for(let i=0;i<5;i++)pipe(scarf,wool,[.119+i*.017,.226,.177],[.115+i*.019,.199,.177],.008,.008,5)
  for (let o of [face, hat, knit, pink, scarf, suit, cloth, winter, denim, puffer]) pack(o,false)
  const mug=group(elbows[1],.012,-.182,.083)
  mug.name='手里的茶杯'
  cup(mug,0,0,0,.063)
  pack(mug,false)
  mug.visible=false
  const readingBook=group(elbows[1],-.044,-.187,.099)
  box(readingBook,0x9b624d,0,0,0,.223,.164,.035,.015)
  for(const d of [-1,1]){
    const paper=box(readingBook,0xffe8b7,d*.055,0,.023,.108,.14,.022,.009)
    paper.rotation.y=-d*.14
    for(let j=0;j<4;j++)box(readingBook,0x92745a,d*.054,-.045+j*.025,.038,.064,.006,.003,.001)
  }
  readingBook.rotation.x=.91;pack(readingBook,false);readingBook.visible=false
  const shadeGround=shade(root, 0, .028, 0, .94, .689, .67)
  const clothPaint=paint.clone()
  cloth.children[0].material=clothPaint
  let outfit='dress', hatStyle='beret', scarfOn=false, action=null, phase=0
  let faceAction=null, currentExpression='rest'
  function express(name,time){
    if(!Object.hasOwn(expressionLengths,name)||!Number.isFinite(time))return false
    faceAction={name,time};return true
  }
  function updateExpression(t,asleep=false){
    const age=faceAction?t-faceAction.time:0
    const length=faceAction?expressionLengths[faceAction.name]:0
    if(faceAction&&age>=length)faceAction=null
    const name=faceAction?.name??'rest'
    const strength=name==='rest'?0:smooth(0,.18,age)*(1-smooth(length-.28,length,age))
    const natural=t%5.73
    let blink=natural<.17?sin(PI*natural/.17)**2:0
    if(name==='blink'){
      const t1=clamp((age-.07)/.28),t2=clamp((age-.48)/.28)
      blink=Math.max(blink,sin(PI*t1)**2,sin(PI*t2)**2)
    }
    if(asleep)blink=Math.max(blink,.92)
    const smile=name==='smile'?strength:0, surprise=name==='surprise'?strength:0,puff=name==='puff'?strength:0
    const shape=(smile>.15||surprise>.15||puff>.15)?name:'rest'
    currentExpression=name
    for(const [n,m] of Object.entries(mouthParts)){
      m.visible=n===shape
      if(m.visible)m.scale.setScalar(n==='rest'?1:mix(.64,1,strength))
    }
    for(const {eye,openEye,lids,sign} of eyeParts){
      const amount=Math.max(blink,smile*.91, puff*.36)
      eye.position.y=-.022+.021*surprise
      eye.position.x=sign*(.164+.006*surprise)
      openEye.scale.set(1+.06*surprise-.045*puff,Math.max(.045,(1-amount)*(1+.24*surprise)),1)
      openEye.visible=amount<.84;lids.visible=!openEye.visible
    }
    for(const {cheek,bulge} of cheekParts){
      cheek.scale.set(1+.23*puff,1+.27*puff,1+.22*puff)
      cheek.position.y=-.147+.013*smile-.008*puff
      bulge.visible=puff>.14
    }
    skinShape.scale.set(1+.055*puff,1,1+.04*puff)
  }
  function dress(c) {clothPaint.color.set(c)}
  function wear(id) {
    if(!Object.hasOwn(clothes,id))return false
    outfit=id
    for(const name of Object.keys(clothes)){
      for(const item of [...clothes[name],...sleeves[name]])item.visible=name===id
    }
    for(const item of trousers)item.visible=id==='overalls'
    for(const item of darkLegs)item.visible=id==='snowday'
    for(const item of regularShoes)item.visible=id!=='snowday'
    return true
  }
  function headwear(id){
    if(!['beret','knit','pink','none'].includes(id))return false
    hatStyle=id;hat.visible=id==='beret';knit.visible=id==='knit';pink.visible=id==='pink';return true
  }
  function setScarf(on){scarfOn=!!on;scarf.visible=scarfOn}
  dress(0x287f80);wear('dress');headwear('beret');setScarf(false)
  const actions={wave:1.52,jump:1.0,twirl:1.57,sip:2.55,sit:Infinity,lie:Infinity,reach:.72,read:1.8}
  function play(name,time){
    if(!Object.hasOwn(actions,name))return false
    action={name,time}
    return true
  }
  function clearAction(){action=null;mug.visible=false;readingBook.visible=false;shadeGround.visible=true}
  function step(dt,dist,t,heading){
    if(dist>.00008)clearAction()
    phase += dist * 6.35
    const walking = dist > .00008, gait = walking ? sin(phase) : 0
    hips.position.y = .437+(walking?.055*abs(gait):.012*sin(t*2.4))
    hips.rotation.set(walking?.065:0,0,0)
    head.position.set(0,.641,0)
    head.rotation.set(0,0,.044*sin(t*1.6)+.045*gait)
    updateExpression(t,action?.name==='lie')
    mug.visible=false;readingBook.visible=false;shadeGround.visible=!['sit','lie'].includes(action?.name)
    legs.forEach((leg,i)=>{
      const sign=i?1:-1
      leg.rotation.set(sign*gait*(outfit==='snowday'?.51:.735),0,0)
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
      arms[1].rotation.set(-.72*b-.62*sip,-.01*b,-.05*b)
      elbows[1].rotation.set(-.24*b+.13*sip,.01*b,-.12*b-.18*sip)
      head.rotation.x=.23*sip;head.rotation.z=-.035*sip
      head.position.y-=.041*sip
      mug.rotation.x=.96*b+.65*sip
      mug.visible=age>.15&&age<2.35
    }else if(action.name==='reach'||action.name==='read'){
      arms[1].rotation.x=-1.17*b;elbows[1].rotation.x=-.34*b
      hips.rotation.x=.14*b;head.rotation.x=.15*b
      if(action.name==='read'){arms[0].rotation.x=-.78*b;elbows[0].rotation.x=-.81*b;readingBook.visible=age>.23&&age<1.56;head.rotation.x=.27*b}
    }else if(action.name==='lie'){
      hips.position.y=mix(.437,.105,b);hips.rotation.x=-PI/2*b
      head.rotation.set(.06*b,0,.06*b)
      legs.forEach((l,i)=>{l.rotation.x=-.17*b;knees[i].rotation.x=.24*b;arms[i].rotation.z=(i?.49:-.49)*b})
    }else if(action.name==='sit'){
      hips.position.y=mix(.437,.532,b)
      hips.rotation.x=-.075*b;head.rotation.z=.046*sin(age*1.35)
      legs.forEach((l,i)=>{l.rotation.x=-1.40*b;knees[i].rotation.x=1.23*b;arms[i].rotation.x=-.29*b})
    }
  }
  return {root,dress,wear,hat,headwear,setScarf,express,play,clearAction,step,get expression(){return currentExpression},get hatStyle(){return hatStyle},get scarfOn(){return scarfOn},get action(){return action?.name||null},
    get outfit(){return outfit},get pose(){return {height:hips.position.y,turn:hips.rotation.y,arm:arms[1].rotation.z,
      elbow:elbows[1].rotation.z,knee:knees[0].rotation.x,cup:mug.visible}}}
}
