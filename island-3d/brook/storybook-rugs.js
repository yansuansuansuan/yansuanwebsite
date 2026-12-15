import * as T from 'three'

const themes={
  default:['#efc9cf','#d295a3','#f8d9b1','#fff3df'],
  winter:['#e4cad6','#bc8dab','#f0b5a4','#fff1e7'],
  snow:['#dce9f0','#a3bacd','#f2b6c4','#fbf6ec'],
  rain:['#cee4e4','#9bbec6','#f4cb99','#f9f5e6'],
  spring:['#d7e8ca','#9db995','#f5bcca','#fff7e4'],
  summer:['#f3e1b1','#d6ba82','#9ac8bd','#fff4df'],
  autumn:['#f1d6b9','#ca9f82','#d699a0','#fff2dc'],
  solstice:['#f2d2c1','#dba595','#dda9b7','#fff0dd'],
  christmas:['#e7e6c8','#b0ba94','#d995a1','#fff0df'],
  birthday:['#ecd3e6','#c8a2c2','#efafb7','#fff5ec'],
  army:['#e3e4c7','#b9bc96','#dfa99e','#fbf2da']
}
const palettes={
  tea:['#f0ccba','#cda68f','#a8c3b7','#fff0dc'],
  bank:['#dce4cc','#a9ba9f','#e8c2b3','#fcf3dc'],
}
const N=512, H=390, cache=new Map()

const outline='M47 153 Q45 98 102 95 Q104 56 162 62 Q178 26 231 46 Q267 25 296 48 Q361 28 375 64 Q436 60 441 101 Q480 108 479 153 Q504 197 467 225 Q491 277 437 300 Q423 344 371 328 Q348 372 294 344 Q249 369 211 342 Q152 369 132 330 Q77 335 68 289 Q19 262 43 218 Q13 178 47 153Z'
const centralRabbit='M153 221 C141 196 146 170 166 155 C153 126 151 88 163 79 C181 64 199 92 205 135 C219 132 234 131 245 133 C255 90 275 70 287 82 C302 97 286 133 277 145 C305 151 326 167 330 187 C359 187 384 199 386 222 C390 249 363 270 317 275 C272 287 217 282 187 266 C172 261 161 251 153 221Z'
function render(room,style){
  const key=room+':'+style
  if(cache.has(key))return cache.get(key)
  const p=themes[style]||themes.default
  const r=palettes[room]||p
  const c=document.createElement('canvas');c.width=N;c.height=H
  const g=c.getContext('2d')
  const line=(d,color,w)=>{g.lineJoin='round';g.lineCap='round';g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(d))}
  const fill=(d,color)=>{g.fillStyle=color;g.fill(new Path2D(d))}
  const e=(x,y,a,b,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()}
  const star=(x,y,k,col)=>{g.save();g.translate(x,y);g.scale(k,k);fill('M0 -15 Q3 -4 13 0 Q3 4 0 15 Q-3 4 -13 0 Q-3 -4 0 -15Z',col);g.restore()}
  const floret=(x,y,col)=>{for(let i=0;i<5;i++){const a=i*6.283/5;e(x+6*Math.cos(a),y+6*Math.sin(a),6,6,col)}e(x,y,4,4,'#e3b59b')}
  const twinkle=(x,y)=>{if(style==='snow'||style==='winter'||style==='rain'){g.save();g.translate(x,y);line('M-10 0H10M0-10V10M-7-7L7 7M7-7L-7 7',p[3],3);g.restore()}else if(style==='spring'||style==='summer')floret(x,y,p[3]);else star(x,y,.63,p[3])}
  g.save();g.translate(1,7);line(outline,'#9b746a',5);fill(outline,'#a77c71');g.restore()
  line(outline,r[3],16);fill(outline,r[0])
  g.save();g.translate(N*.034,H*.034);g.scale(.932,.932)
  line(outline,r[1],3);g.setLineDash([3,8]);g.translate(N*.015,H*.015);g.scale(.97,.97);line(outline,r[3],3);g.restore()
  const warmInk='#876273'
  if(room==='home'){
    line(centralRabbit,'#fff2e8',8);fill(centralRabbit,'#fff2e8')
    fill('M162 119 Q155 94 167 90 Q178 90 190 133L184 143Q171 135 162 119Z','#efc3cc')
    fill('M261 134 Q269 100 284 94 Q286 109 271 143Z','#efc3cc')
    line('M187 201 Q192 211 200 201 M227 201 Q232 210 240 201',warmInk,4)
    e(211,217,5.5,3.6,warmInk);e(172,219,8,5,'#edb8c6');e(251,220,8,5,'#edb8c6')
    const blanket='M248 162 Q300 145 327 186 Q368 183 385 215 Q402 254 356 269 Q291 292 245 272 Q255 253 252 235 Q250 221 257 213 Q274 190 248 162Z'
    line(blanket,p[1],4);fill(blanket,p[2])
    g.save();g.clip(new Path2D(blanket));for(let row=0;row<3;row++)for(let j=0;j<4;j++)star(267+j*34+(row%2)*15,177+row*36,.44,p[3]);g.restore()
    line('M249 170 Q266 190 255 211 Q246 226 252 245 Q254 262 246 271','#fff0e4',4)
    twinkle(100,181);twinkle(392,132);twinkle(413,226);twinkle(297,89)
  }else if(room==='tea'){
    const saucer='M127 244 Q153 206 255 211 Q361 206 385 245 Q403 273 358 293 Q261 322 155 292 Q113 276 127 244Z'
    fill(saucer,'#e6b9aa');line('M151 270 Q211 309 358 276','#fff1e1',7)
    const cup='M151 153 Q153 133 265 135 Q358 135 360 156 Q356 244 302 267 Q233 292 180 248 Q151 227 151 153Z'
    line('M347 171 Q399 149 398 190 Q394 224 351 224',r[2],24)
    line(cup,r[3],9);fill(cup,r[2])
    e(255,157,102,25,r[3]);e(255,159,85,17,'#be9076')
    e(220,209,5.5,7,warmInk);e(280,209,5.5,7,warmInk)
    e(205,221,10,5,'#efb1b3');e(297,221,10,5,'#efb1b3');line('M242 222Q251 235 261 222',warmInk,4)
    line('M234 85 Q217 104 231 115 M258 71 Q243 91 256 113','#fff2d9',8)
    twinkle(108,148);twinkle(383,117);twinkle(107,246);twinkle(405,269)
  }else{
    fill('M179 165 Q180 104 234 112 Q260 115 276 148 Q316 145 341 173 Q365 201 338 240 Q306 285 226 278 Q162 275 139 237 Q116 203 147 181 Q159 168 179 165Z','#fff2d1')
    e(208,152,6,7,warmInk);e(197,163,9,4,'#edaaa7')
    fill('M203 159 q-22 8-36 3 q13 20 36 12Z','#e3a583')
    line('M255 214 Q270 233 296 210','#e3c7a1',6)
    twinkle(98,158);twinkle(390,146);twinkle(406,230);twinkle(316,102);twinkle(125,279)
  }
  e(87,216,3,3,r[3]);e(408,190,4,4,r[3]);e(213,305,4,4,r[3]);e(346,312,3,3,r[3])
  // Sparse short fibers, intentionally flatter and softer than a photo of a woven rug.
  let s=45987; const rand=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296
  g.save();g.clip(new Path2D(outline))
  for(let i=0;i<6400;i++){g.globalAlpha=.035+rand()*.04;g.fillStyle=i%4?'#fffcf7':'#72525c';g.fillRect(rand()*N,rand()*H,1+rand()*3,1)}
  g.restore()
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;cache.set(key,t)
  return t
}
export function makeStoryRug(parent,x,z,room){
  const [width,depth]=room==='home'?[3.08,2.40]:room==='tea'?[2.94,2.19]:[2.78,2.08]
  const material=new T.MeshStandardMaterial({transparent:true,alphaTest:.35,side:T.DoubleSide,roughness:.97,emissive:0xffefe8,emissiveIntensity:.10})
  const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),material)
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.037,z);mesh.rotation.z=room==='home'?.04:room==='tea'?-.035:0
  mesh.name='绘本云边地毯';mesh.raycast=()=>{};mesh.receiveShadow=true;parent.add(mesh)
  let last
  function setTheme(style){
    if(last===style)return
    last=style
    material.map=render(room,style);material.emissiveMap=material.map;material.needsUpdate=true
  }
  setTheme('default')
  return {mesh,setTheme}
}
