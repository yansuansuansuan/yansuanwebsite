import * as T from 'three'
// HKO Gregorian-Lunar conversion tables, China/Hong Kong civil-date convention.
// https://www.weather.gov.hk/en/gts/time/conversion.htm
const TERM_DAYS={
  2026:[5,20,4,18,5,20,5,20,5,21,5,21,7,23,7,23,7,23,8,23,7,22,7,22],
  2027:[5,20,4,19,6,21,5,20,6,21,6,21,7,23,8,23,8,23,8,23,7,22,7,22]
}
const TERM_NAMES='小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至'.split(' ')
export function civilTerm(key){
  const [y,m,d]=String(key).split('-').map(Number), dates=TERM_DAYS[y]
  const i=(m-1)*2
  if(!dates)return null
  return d===dates[i]?TERM_NAMES[i]:d===dates[i+1]?TERM_NAMES[i+1]:null
}
export function homeTheme(theme,weather={}){
  const month=+String(theme.key).slice(5,7)||12
  const season=month>=3&&month<=5?'spring':month>=6&&month<=8?'summer':month>=9&&month<=11?'autumn':'winter'
  const kind=weather?.kind||'', temp=weather?.temperature, phase=weather?.phase||''
  const rainy=['rain','storm'].includes(kind), snowy=kind==='snow'||['settled','deep'].includes(weather?.cover)||weather?.depth>=1
  const term=civilTerm(theme.key)
  const termPattern=term==='冬至'?'solstice':term==='雨水'||term==='谷雨'?'rain':
    ['小雪','大雪','小寒','大寒'].includes(term)?'snow':term?(TERM_NAMES.indexOf(term)>=20||TERM_NAMES.indexOf(term)<2?'winter':
      TERM_NAMES.indexOf(term)>=14?'autumn':TERM_NAMES.indexOf(term)>=8?'summer':'spring'):null
  const style=theme.birthday?'birthday':theme.army?'army':term==='冬至'?'solstice':theme.christmas?'christmas':
    snowy?'snow':rainy?'rain':termPattern||season
  const chilly=snowy||Number.isFinite(temp)&&temp<11||(!Number.isFinite(temp)&&season==='winter')
  const hot=Number.isFinite(temp)?temp>=22:season==='summer'
  const afterDark=['night','dusk','sunset','evening','predawn'].includes(phase)
  return {style,term,season,drink:style==='solstice'?'warm':chilly||afterDark&&!hot?'cocoa':hot?'iced':'warm'}
}
const palettes={
  spring:['#679881','#d7e5bc','#f9e4a3','#d7808b','#f6eccb'],
  summer:['#77a8aa','#c9e3d0','#ffe2a0','#f0a263','#fff3d4'],
  autumn:['#ae7553','#e1bc84','#f6d899','#8e624e','#f7ead2'],
  winter:['#a56e80','#efd4c8','#f2b0b6','#8f4d5b','#f7e1c5'],
  snow:['#66868d','#c5dbe1','#dde6ef','#b26879','#fbefe0'],
  christmas:['#52775c','#b75c61','#e2907a','#9c543d','#f7e1bc'],
  birthday:['#995d84','#e4b4c7','#efcc91','#a75776','#fce9cd'],
  army:['#737d54','#c5c698','#e1bc7c','#a57156','#f5e1bc'],
  rain:['#637f97','#b0cbd3','#f3c68e','#9b6c87','#e6ece4'],
  solstice:['#925c62','#e0a681','#f4c88b','#a75e47','#faead4'],
}
const textures=new Map()
function dot(ctx,x,y,r,color){ctx.beginPath();ctx.fillStyle=color;ctx.arc(x,y,r,0,7);ctx.fill()}
function flower(ctx,x,y,r,c,center){
  for(let i=0;i<5;i++){let a=i*Math.PI*.4;dot(ctx,x+Math.cos(a)*r*.53,y+Math.sin(a)*r*.53,r*.45,c)}
  dot(ctx,x,y,r*.27,center)
}
function motif(ctx,x,y,r,p,style){
  ctx.save();ctx.translate(x,y)
  if(style==='snow'||style==='winter'||style==='rain'){
    ctx.strokeStyle=p[4];ctx.lineWidth=Math.max(1,r*.09);ctx.lineCap='round'
    for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r);ctx.moveTo(-r*.21,-r*.63);ctx.lineTo(0,-r*.79);ctx.lineTo(r*.21,-r*.63);ctx.stroke()}
  } else if(style==='christmas'||style==='autumn'||style==='army'){
    ctx.fillStyle=p[4];ctx.beginPath();for(let i=0;i<10;i++){let a=Math.PI/5*i-Math.PI/2,d=i%2?r*.45:r;ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d)}ctx.closePath();ctx.fill()
    dot(ctx,0,0,r*.14,p[2])
  } else if(style==='solstice'){
    ctx.fillStyle=p[4];ctx.beginPath();ctx.moveTo(-r*.75,r*.32);ctx.quadraticCurveTo(-r*.68,-r*.72,0,-r*.56);ctx.quadraticCurveTo(r*.7,-r*.55,r*.75,r*.32);ctx.quadraticCurveTo(0,r*.76,-r*.75,r*.32);ctx.fill()
    ctx.strokeStyle=p[3];ctx.lineWidth=r*.095;ctx.beginPath();ctx.moveTo(-r*.47,r*.05);ctx.quadraticCurveTo(0,-r*.24,r*.47,r*.05);ctx.stroke()
  }else if(style==='birthday'){
    ctx.fillStyle=p[4];ctx.beginPath();ctx.moveTo(0,-.31*r);ctx.bezierCurveTo(-r,-r,-r,.22*r,0,.73*r);ctx.bezierCurveTo(r,.22*r,r,-r,0,-.31*r);ctx.fill()
  }else flower(ctx,0,0,r,p[4],style==='summer'?p[3]:p[2])
  ctx.restore()
}
function texture(style,type){
  const cache=style+':'+type;if(textures.has(cache))return textures.get(cache)
  const p=palettes[style]||palettes.winter, canvas=document.createElement('canvas')
  const n=512;canvas.width=canvas.height=n
  const ctx=canvas.getContext('2d')
  if(type==='rug'){
    const x=n/2
    dot(ctx,x,x,254,p[3]);dot(ctx,x,x,248,p[4]);dot(ctx,x,x,239,p[0]);dot(ctx,x,x,217,p[1]);dot(ctx,x,x,211,p[0]);dot(ctx,x,x,165,p[3]);dot(ctx,x,x,159,p[0])
    motif(ctx,x,x,84,p,style)
    for(let j=0;j<18;j++){const a=j*Math.PI/9;motif(ctx,x+193*Math.sin(a),x+193*Math.cos(a),11,p,style);dot(ctx,x+230*Math.sin(a),x+230*Math.cos(a),3,p[2])}
    ctx.save();ctx.beginPath();ctx.arc(x,x,253,0,7);ctx.clip()
  }else{
    ctx.fillStyle=p[1];ctx.fillRect(0,0,n,n)
    for(let j=0;j<6;j++)for(let i=0;i<7;i++){
      const w=n/7,h=n/6
      ctx.globalAlpha=(i+j)%2?.66:.31;ctx.fillStyle=(i+j)%3?p[0]:p[3];ctx.fillRect(i*w,j*h,w+.4,h+.5)
      ctx.globalAlpha=1;ctx.strokeStyle=p[4];ctx.setLineDash([3,3]);ctx.lineWidth=1.2;ctx.strokeRect(i*w+2,j*h+2,w-3,h-3);ctx.setLineDash([])
      if((i+j)%2===0)motif(ctx,(i+.5)*w,(j+.5)*h,13,p,style)
    }
    for(let x of [7,n-10]){ctx.fillStyle=p[3];ctx.fillRect(x,0,5,n);ctx.fillStyle=p[4];ctx.fillRect(x+6,0,2,n)}
    ctx.save()
  }
  // A restrained irregular thread grain, baked once per palette.
  let rng=12517;const rand=()=>((rng=Math.imul(1664525,rng)+1013904223|0)>>>0)/4294967296
  for(let j=0;j<12600;j++){ctx.globalAlpha=.035+rand()*.085;ctx.fillStyle=j%3?'#fff7de':'#3d2f2d';ctx.fillRect(rand()*n,rand()*n,1+rand()*4,1+rand()*2)}
  ctx.restore();ctx.globalAlpha=1
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  textures.set(cache,t);return t
}
export function makeCloth(mesh,type,style='winter'){
  const material=new T.MeshStandardMaterial({map:texture(style,type),transparent:type==='rug',alphaTest:type==='rug'?.36:0,
    roughness:.94,side:T.DoubleSide});
  mesh.material=material
  let last=style
  return next=>{if(next===last)return;last=next;material.map=texture(next,type);material.needsUpdate=true}
}
export function makeRug(parent,x,z,r){
  const mesh=new T.Mesh(new T.PlaneGeometry(2*r,2*r))
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.037,z);parent.add(mesh)
  return {mesh,setTheme:makeCloth(mesh,'rug')}
}
export function pillowColor(theme){return (palettes[theme]||palettes.winter)[3]}
