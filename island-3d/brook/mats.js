import * as T from 'three'
const W=512,H=300
const C='#fff0dd',B='#62484f',R='#bd5e71',P='#efa0ac',G='#6c997d',TAN='#e1ae85'
const cache=new Map()
function ink(ctx,make,{fill,stroke,width=1}={}){
  ctx.beginPath();make()
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
  if(fill){ctx.fillStyle=fill;ctx.fill()}
}
function art(theme){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const svg=(s,f,st,w)=>{const p=new Path2D(s);if(st){ctx.strokeStyle=st;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}if(f){ctx.fillStyle=f;ctx.fill(p)}}
 const outline=(s,f,edge=C)=>svg(s,f,edge,22)
 const E=(x,y,rx,ry,f)=>ink(ctx,()=>ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2),{fill:f})
 const L=(s,f,w=5)=>svg(s,null,f,w)
 const star=(x,y,r,fill=C)=>ink(ctx,()=>{for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,k=i%2?r*.46:r;const px=x+Math.cos(a)*k,py=y+Math.sin(a)*k;if(!i)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.closePath()},{fill})
 function specks(points,col=C){for(const [x,y,r=4] of points)E(x,y,r,r,col)}
 const flower=(x,y,r,hue,center)=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;E(x+Math.cos(a)*r*.48,y+Math.sin(a)*r*.47,r*.37,r*.40,hue)}E(x,y,r*.27,r*.27,center)}
 const snow=(x,y,r)=>{for(let i=0;i<3;i++){const a=i*Math.PI/3,dx=r*Math.cos(a),dy=r*Math.sin(a);L('M'+(x-dx)+' '+(y-dy)+'L'+(x+dx)+' '+(y+dy),C,3)}}
 if(theme==='winter')theme='snow'
 if(theme==='snow'||theme==='default'){
   const winter=theme==='snow'
   outline('M48 169Q25 141 42 120L72 110Q76 92 93 79Q118 61 152 78Q171 81 189 105Q212 115 262 115L370 112Q417 115 438 93Q450 81 448 61Q451 38 468 46Q493 56 480 102Q473 126 455 137Q461 171 444 198L449 230Q439 245 411 239L394 217L218 218Q195 247 169 237L163 211Q137 216 121 206Q83 215 61 199Q44 193 48 169Z',TAN)
   svg('M184 112Q227 119 263 119L360 116Q397 117 414 112Q437 147 423 194Q397 218 364 213L221 217Q197 216 173 207Q161 176 184 112Z',winter?'#91bbb6':'#edae99')
   svg('M145 104Q191 99 205 132L190 178Q229 191 235 220L220 234L208 224L201 235L186 221Q172 199 163 183Q154 174 141 174Z',winter?R:'#e4b281')
   L('M183 187l18 16m-10-24l19 16m-7-23l12 11',C,4)
   svg('M141 83Q167 84 173 111Q175 143 142 169Q127 179 109 162Q96 151 106 123Q120 95 141 83Z',B)
   svg('M49 129Q66 122 95 134Q103 153 81 174Q57 183 49 165Q40 145 49 129Z','#f5cda7')
   E(60,137,13,8,B);E(93,121,7,9,B);E(95,119,2,2,C);E(87,151,9,4,P)
   L('M63 152q4 10 17 8',B,4)
   if(winter){snow(264,162,15);snow(348,164,17);specks([[295,141],[319,188],[375,135],[231,190]],'#e0b281')}
   else{flower(265,161,19,'#f3c98a',R);flower(346,167,19,'#f0b9ad',C);specks([[233,181],[300,147],[379,178]],C)}
   L('M395 126q16 21 17 54m-29-53q16 24 16 64','#e3c38b',4)
 }else if(theme==='solstice'){
   outline('M59 126Q65 97 103 91Q135 73 173 112Q184 59 225 58Q269 55 282 107Q299 73 338 83Q395 76 450 123Q451 130 447 146Q437 192 386 222Q297 271 180 245Q87 231 59 184Q49 157 59 126Z','#ab5347')
   svg('M58 143Q96 153 125 166Q182 187 256 188Q337 190 392 166Q416 154 449 143Q440 192 390 220Q314 257 246 252Q117 245 81 211Q60 191 58 143Z',R)
   L('M79 183q31 14 60 20m233-4q31-12 58-26',C,5)
   for(const [x,y,r] of [[119,150,.74],[245,133,1],[360,148,.83]]){
     ctx.save();ctx.translate(x,y);ctx.scale(r,r)
     svg('M-54 15Q-64-11-41-29Q-15-39-8-62Q0-76 10-61Q21-41 44-27Q69-5 51 21Q25 39-7 35Q-42 35-54 15Z','#f7d8a7',C,7)
     L('M-35-21q10-10 10-19m9 14q13-13 11-23m14 10q7-13 4-20m14 28l8-12','#b79064',4)
     E(-16,2,4,5,B);E(15,2,4,5,B);E(-24,10,5,3,P);E(24,10,5,3,P)
     L('M-6 7q7 8 14 0',B,3)
     ctx.restore()
   }
   for(const [x,y] of [[119,214],[169,227],[228,235],[285,234],[347,222],[392,209]])E(x,y,4,4,C)
 }else if(theme==='rain'){
   outline('M58 140Q39 105 69 82Q89 66 129 75Q149 47 184 48Q214 49 234 67Q257 41 297 50Q332 50 355 76Q395 59 431 86Q457 105 446 139Q460 159 447 180Q427 209 395 204Q403 236 370 247Q347 255 323 223Q291 242 259 218Q225 246 196 221Q162 237 146 213Q133 228 111 219Q91 213 95 195Q69 193 58 176Q48 160 58 140Z','#728c9a')
   svg('M96 155Q82 126 108 110Q117 105 132 111Q145 81 171 78Q201 72 223 102Q251 73 280 79Q308 84 324 109Q369 95 394 123Q421 159 388 182Q354 197 304 179Q272 197 231 176Q194 197 161 181Q109 191 96 155Z','#e2eadc',C,7)
   E(193,132,10,12,B);E(308,132,10,12,B);E(163,148,11,5,P);E(334,148,11,5,P)
   L('M229 144q20 20 42 0',B,6)
   for(const [x,y] of [[110,185],[154,218],[215,205],[280,226],[343,210],[399,184]])svg('M'+x+' '+(y-9)+'q13 13 3 19q-10 4-10-4Z','#bbd7e0')
   star(371,106,13,'#f5c771')
 }else if(theme==='christmas'){
   outline('M82 128L184 52Q256 17 326 53L431 122Q451 137 441 154L416 160L417 238Q412 255 387 257L116 257Q93 249 94 234L95 159L70 154Q62 142 82 128Z','#ca947d')
   svg('M106 134L196 65Q252 31 314 65L408 133L401 240L113 240Z','#bc806f')
   svg('M75 134Q101 113 128 99L195 56Q254 25 321 58L425 127Q440 149 421 149Q400 150 381 132L306 81Q257 53 208 81L114 140Q92 157 75 151Q68 145 75 134Z',C)
   L('M122 139v94h272v-94',C,5)
   svg('M226 242V186Q228 160 254 161Q284 161 284 190V242Z',R,C,7)
   E(272,209,4,4,C)
   svg('M141 160h60v48h-60zM311 160h60v48h-60z','#ebae62',C,7)
   L('M170 161v45m33-22h-62m199-23v45m31-22h-61',C,4)
   E(255,112,21,21,G);E(255,112,11,11,'#b47850');specks([[240,104],[259,94],[272,113],[253,128]],'#ec706b')
   specks([[169,91],[198,74],[226,62],[256,59],[286,65],[317,81],[348,102],[375,123]],'#de6d60')
   star(192,225,11);star(325,224,11)
 }else if(theme==='birthday'){
   outline('M42 106Q41 75 80 65Q144 49 207 115Q225 108 253 112Q278 108 304 119Q373 50 430 64Q469 66 471 110Q474 147 439 161Q407 178 359 168Q384 190 438 225L406 259L369 248L318 211Q278 181 268 179L246 179Q223 176 204 199Q177 224 143 249L93 260L73 220Q125 199 153 169Q117 174 82 157Q47 142 42 106Z','#e38eab')
   L('M218 131Q146 70 92 85Q54 101 90 128Q139 157 210 151m89-20Q367 73 428 84Q460 99 425 128Q380 157 302 151',C,7)
   svg('M222 118Q251 111 287 120Q308 137 291 161Q257 170 224 160Q203 143 222 118Z',R,C,7)
   L('M208 167q-46 45-105 69m199-70q53 49 108 69',C,7)
   for(const [x,y] of [[112,104],[365,107],[169,120],[406,104],[151,201],[363,209]])star(x,y,10)
 }else if(theme==='spring'||theme==='qingming'){
   outline('M44 202Q38 171 73 158Q59 130 87 111Q59 83 98 66Q126 55 150 73Q172 38 216 55Q238 38 260 62Q291 40 324 67Q358 45 384 76Q418 62 442 91Q459 108 442 137Q469 147 467 174Q480 198 450 211Q404 250 281 248Q185 260 88 236Q55 226 44 202Z','#6e942f')
   const positions=[[102,115,31,'#f4b2bb'],[165,92,29,'#f5ddb3'],[224,121,39,'#f1a076'],[288,99,31,'#fac9cf'],[360,112,40,'#f1d6a6'],[411,161,32,'#e78593'],[303,182,42,'#f3b2b5'],[153,180,33,'#fac284'],[222,197,30,'#eea2bf']]
   for(const [x,y,r,c] of positions)flower(x,y,r,c,'#dc794e')
   L('M72 191q108 32 173 29m38 2q82-15 156-34','#afc675',7)
   specks([[79,166],[433,129],[267,152],[325,142],[189,145],[393,125],[68,205]],'#e7e8a2')
 }else if(theme==='summer'){
   outline('M47 102Q50 66 92 63L420 63Q461 64 464 103Q459 164 414 202Q351 260 257 264Q168 260 103 215Q50 177 47 102Z','#81b285')
   svg('M61 102Q63 77 96 77L415 77Q450 80 450 103Q445 155 405 193Q349 247 256 249Q167 247 111 200Q65 162 61 102Z','#b9c874')
   svg('M75 102Q82 93 100 93H408Q431 93 436 102Q431 144 393 178Q342 229 256 233Q172 230 125 188Q82 155 75 102Z','#f991a5')
   for(const [x,y,w] of [[116,115,-.5],[181,143,.6],[226,113,.2],[283,151,-.3],[346,119,-.5],[390,117,.7],[218,189,-.6],[315,184,.5],[145,155,.5],[322,135,0]]){ctx.save();ctx.translate(x,y);ctx.rotate(w);svg('M0-9Q11 0 2 7Q-10 10-5 1Z',B);ctx.restore()}
 }else if(theme==='autumn'||theme==='midautumn'){
   outline('M54 164Q35 126 58 101Q73 85 101 90Q102 51 146 63Q185 63 194 99Q217 80 236 99Q261 122 244 146Q275 120 302 116Q311 85 339 85Q364 83 379 107Q417 99 437 128Q451 149 437 166Q468 175 463 199Q461 218 434 225Q401 235 368 214Q348 236 323 230Q289 229 278 209Q242 224 223 203Q181 248 127 240Q78 235 54 195Q45 179 54 164Z','#c39878')
   svg('M72 131Q96 95 137 123Q173 86 209 111Q221 129 210 158Q201 202 172 222Q145 241 127 219Q86 213 72 181Q58 154 72 131Z',R)
   svg('M138 123Q118 92 137 73Q150 67 169 80Q170 112 148 126Z',G)
   L('M149 133q-5-24 14-46',B,8)
   E(110,166,6,8,B);E(155,171,6,8,B);L('M123 181q9 12 17 0',B,5)
   svg('M263 173Q284 163 313 163Q305 122 336 119Q360 115 374 143Q398 127 424 145Q444 164 425 178Q411 186 388 183Q411 195 396 208Q372 215 343 192Q321 211 294 201Q277 191 289 181Q265 184 254 180Z','#d49852')
   L('M284 170q63 3 119 10m-86-10l-17-17m36 21l-4-39m23 40l17-20m-28 18l-17 20',C,4)
 }else{
   outline('M72 144Q47 131 55 97Q61 58 102 49Q138 38 165 63Q208 44 256 54Q309 45 349 65Q369 45 407 48Q450 53 464 89Q477 130 447 151Q455 224 396 246Q318 272 255 253Q172 270 99 236Q56 218 72 144Z','#b5794c')
   E(109,103,34,30,'#e5af70');E(407,103,34,30,'#e5af70')
   svg('M113 141Q135 100 257 99Q388 104 404 155Q420 213 362 225Q261 251 153 226Q99 219 107 169Z','#d6ab77')
   E(198,155,12,13,B);E(315,155,12,13,B);E(255,187,43,34,C);E(255,178,12,8,B)
   L('M254 183v12q-10 8-18 0m19 0q8 7 19 0',B,5)
   E(157,181,16,8,P);E(355,181,16,8,P)
   if(theme==='army')star(256,123,23,'#9f473f')
   else flower(256,118,19,'#e59188',R)
 }
 // Short irregular fibres across the colored cutout. Fixed seed keeps patterns stable.
 const pix=ctx.getImageData(0,0,W,H);const d=pix.data
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const o=(y*W+x)*4
   if(!d[o+3])continue
   let h=Math.imul(x*373+y*619,2654435761)
   h=(h^(h>>>13))>>>0
   const fold=(h&31)-15
   const n=fold*.22 + 1.3*Math.sin((x+y*.76)*1.73)
   d[o]+=n;d[o+1]+=n*.87;d[o+2]+=n*.75
 }
 ctx.putImageData(pix,0,0)
 return {canvas,pixels:pix}
}

export function createMat(parent,width=1.72,depth=.66,initial='default'){
 const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshStandardMaterial({
   transparent:true,alphaTest:.38,roughness:.98,emissive:0xfff6ef,emissiveIntensity:.10,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
 }))
 mesh.rotation.x=-Math.PI/2;mesh.position.y=.025;mesh.name='织绒入户地垫'
 mesh.receiveShadow=true;parent.add(mesh)
 let current=null,theme
 const raycast=mesh.raycast.bind(mesh)
 mesh.raycast=(ray,hits)=>{
   const points=[];raycast(ray,points)
   for(const p of points){const u=p.uv?.x,v=p.uv?.y
    if(!current||u==null||v==null||current.pixels.data[(Math.min(H-1,Math.floor((1-v)*H))*W+Math.min(W-1,Math.floor(u*W)))*4+3]>90)hits.push(p)
   }
 }
 function setTheme(next){
   if(!['snow','winter','default','christmas','birthday','spring','summer','autumn','army','solstice','qingming','midautumn','rain'].includes(next))next='default'
   if(theme===next)return
   theme=next
   if(!cache.has(next)){
     const rendered=art(next),texture=new T.CanvasTexture(rendered.canvas)
     texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
     rendered.texture=texture;cache.set(next,rendered)
   }
   current=cache.get(next);mesh.material.map=current.texture;mesh.material.emissiveMap=current.texture;mesh.material.needsUpdate=true
 }
 setTheme(initial)
 return {mesh,setTheme,get theme(){return theme},get ready(){return !!current}}
}
