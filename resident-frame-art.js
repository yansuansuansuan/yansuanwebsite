// Build cached, independent face and eye textures; runtime displays both layers.
const W=384,H=576;
const canvas=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function cell(atlas,cells,name){
 const c=canvas(),[x,y]=cells[name];c.getContext('2d').drawImage(atlas,x*W,y*H,W,H,0,0,W,H);return c;
}
// Independent face and eye artwork. Coordinates refer to the OPEN 384×576
// source cells, not the inconsistent old closed-eye illustrations.
// Each polygon encloses the iris, sclera and lash, with room for a soft seam.
// eye: [polygon, cheek sample x/y, closed lash control points]
export const EYE_LAYOUT={
 stand:[
  [[[175,163],[185,156],[203,154],[216,159],[222,168],[221,184],[213,192],[193,194],[181,187],[176,177]],201,204,[[181,177],[197,188,216,174]]],
  [[[234,158],[242,150],[255,150],[264,156],[267,169],[263,181],[255,186],[243,183],[235,174]],252,194,[[239,174],[252,184,263,168]]]
 ],
 'stand-move':[
  [[[177,160],[187,153],[205,152],[218,157],[224,166],[223,182],[215,190],[195,192],[183,185],[178,175]],203,202,[[183,175],[199,186,218,172]]],
  [[[235,156],[243,148],[257,148],[266,154],[268,167],[264,179],[256,184],[244,181],[236,172]],254,192,[[240,172],[253,182,264,166]]]
 ],
 watch:[
  [[[148,137],[155,134],[163,138],[166,148],[164,159],[157,163],[151,158],[147,149]],161,175,[[150,150],[155,160,163,151]]],
  [[[177,143],[187,136],[201,137],[211,144],[214,155],[209,166],[198,172],[184,169],[177,160]],195,179,[[181,155],[194,168,209,156]]]
 ],
 'watch-move':[
  [[[148,137],[155,134],[163,138],[166,148],[164,159],[157,163],[151,158],[147,149]],161,175,[[150,150],[155,160,163,151]]],
  [[[174,145],[184,138],[198,139],[208,146],[211,157],[206,168],[195,174],[181,171],[174,162]],192,181,[[178,157],[191,170,206,158]]]
 ],
 stretch:[
  [[[194,154],[204,147],[219,147],[231,154],[234,167],[230,179],[218,185],[205,182],[196,174]],219,194,[[199,168],[214,182,230,165]]],
  [[[244,145],[253,139],[263,141],[272,149],[274,161],[269,172],[259,176],[249,171],[243,160]],260,186,[[248,160],[259,172,270,156]]]
 ],
 read:[
  [[[130,231],[136,221],[148,218],[161,219],[173,224],[180,232],[178,244],[169,252],[156,255],[143,251],[135,243]],158,263,[[137,237],[155,253,176,234]]],
  [[[196,222],[201,213],[213,209],[225,210],[237,215],[244,224],[240,236],[231,244],[218,246],[205,240],[199,231]],220,255,[[202,229],[220,244,239,222]]]
 ],
 turn:[
  [[[128,231],[134,221],[146,218],[159,219],[172,224],[178,233],[175,245],[167,252],[152,255],[140,250],[132,243]],152,263,[[134,237],[153,252,174,234]]],
  [[[192,222],[198,213],[210,209],[223,209],[235,215],[242,224],[238,236],[229,244],[215,246],[203,240],[196,231]],215,255,[[198,229],[217,244,237,222]]]
 ],
 settle:[
  [[[128,231],[134,221],[146,218],[159,219],[172,224],[178,233],[175,245],[167,252],[152,255],[140,250],[132,243]],152,263,[[134,237],[153,252,174,234]]],
  [[[192,222],[198,213],[210,209],[223,209],[235,215],[242,224],[238,236],[229,244],[215,246],[203,240],[196,231]],215,255,[[198,229],[217,244,237,222]]]
 ],
 scratch:[
  [[[142,197],[149,188],[161,184],[175,184],[186,191],[191,202],[187,211],[177,220],[164,222],[152,218],[143,210]],169,232,[[148,205],[166,221,187,195]]],
  [[[209,179],[215,167],[227,163],[240,164],[250,172],[254,183],[251,195],[242,202],[229,204],[217,198],[210,188]],232,213,[[215,187],[233,204,250,175]]]
 ],
 'scratch-move':[
  [[[141,198],[148,188],[161,184],[175,184],[186,191],[191,203],[187,213],[177,221],[163,224],[151,219],[142,211]],167,234,[[147,207],[166,222,187,197]]],
  [[[208,179],[214,167],[226,163],[240,164],[251,172],[255,183],[251,195],[241,203],[228,205],[216,198],[209,188]],231,214,[[214,187],[232,205,251,175]]]
 ],
};
// Pixel-traced visible eye contours. No bangs, brows, cheek or face edge.
export const EYE_CONTOURS={
 "stand": [
  [
   [
    169,
    178
   ],
   [
    175,
    172
   ],
   [
    183,
    165
   ],
   [
    191,
    160
   ],
   [
    201,
    157
   ],
   [
    210,
    158
   ],
   [
    216,
    162
   ],
   [
    218,
    172
   ],
   [
    217,
    183
   ],
   [
    213,
    189
   ],
   [
    204,
    191
   ],
   [
    194,
    190
   ],
   [
    185,
    186
   ],
   [
    179,
    183
   ],
   [
    173,
    181
   ]
  ],
  [
   [
    236,
    164
   ],
   [
    238,
    158
   ],
   [
    244,
    153
   ],
   [
    253,
    152
   ],
   [
    260,
    153
   ],
   [
    266,
    158
   ],
   [
    267,
    166
   ],
   [
    265,
    177
   ],
   [
    260,
    184
   ],
   [
    252,
    187
   ],
   [
    245,
    184
   ],
   [
    239,
    178
   ],
   [
    237,
    171
   ]
  ]
 ],
 "stand-move": [
  [
   [
    170,
    176
   ],
   [
    177,
    170
   ],
   [
    184,
    163
   ],
   [
    193,
    158
   ],
   [
    202,
    155
   ],
   [
    211,
    156
   ],
   [
    218,
    161
   ],
   [
    220,
    170
   ],
   [
    219,
    181
   ],
   [
    215,
    187
   ],
   [
    206,
    190
   ],
   [
    196,
    188
   ],
   [
    188,
    184
   ],
   [
    181,
    180
   ],
   [
    174,
    179
   ]
  ],
  [
   [
    236,
    163
   ],
   [
    239,
    157
   ],
   [
    245,
    151
   ],
   [
    254,
    150
   ],
   [
    262,
    152
   ],
   [
    267,
    157
   ],
   [
    268,
    166
   ],
   [
    266,
    175
   ],
   [
    261,
    182
   ],
   [
    254,
    185
   ],
   [
    246,
    182
   ],
   [
    241,
    177
   ],
   [
    238,
    169
   ]
  ]
 ],
 "watch": [
  [
   [
    146,
    138
   ],
   [
    150,
    134
   ],
   [
    156,
    135
   ],
   [
    161,
    140
   ],
   [
    164,
    147
   ],
   [
    163,
    156
   ],
   [
    160,
    162
   ],
   [
    154,
    164
   ],
   [
    149,
    161
   ],
   [
    146,
    155
   ],
   [
    145,
    147
   ]
  ],
  [
   [
    177,
    143
   ],
   [
    181,
    138
   ],
   [
    187,
    136
   ],
   [
    195,
    137
   ],
   [
    204,
    141
   ],
   [
    212,
    147
   ],
   [
    216,
    152
   ],
   [
    213,
    157
   ],
   [
    207,
    163
   ],
   [
    200,
    169
   ],
   [
    192,
    169
   ],
   [
    184,
    165
   ],
   [
    178,
    157
   ]
  ]
 ],
 "watch-move": [
  [
   [
    146,
    140
   ],
   [
    150,
    136
   ],
   [
    156,
    137
   ],
   [
    161,
    142
   ],
   [
    164,
    149
   ],
   [
    163,
    158
   ],
   [
    160,
    164
   ],
   [
    154,
    166
   ],
   [
    149,
    163
   ],
   [
    146,
    157
   ],
   [
    145,
    149
   ]
  ],
  [
   [
    174,
    145
   ],
   [
    179,
    139
   ],
   [
    185,
    138
   ],
   [
    194,
    140
   ],
   [
    203,
    144
   ],
   [
    211,
    150
   ],
   [
    215,
    155
   ],
   [
    211,
    161
   ],
   [
    205,
    167
   ],
   [
    198,
    171
   ],
   [
    188,
    171
   ],
   [
    181,
    167
   ],
   [
    175,
    159
   ]
  ]
 ],
 "stretch": [
  [
   [
    188,
    170
   ],
   [
    194,
    163
   ],
   [
    203,
    157
   ],
   [
    211,
    153
   ],
   [
    220,
    152
   ],
   [
    228,
    154
   ],
   [
    233,
    159
   ],
   [
    236,
    167
   ],
   [
    235,
    178
   ],
   [
    230,
    184
   ],
   [
    221,
    186
   ],
   [
    211,
    183
   ],
   [
    202,
    179
   ],
   [
    196,
    174
   ]
  ],
  [
   [
    243,
    155
   ],
   [
    246,
    148
   ],
   [
    252,
    143
   ],
   [
    260,
    143
   ],
   [
    267,
    146
   ],
   [
    272,
    152
   ],
   [
    272,
    164
   ],
   [
    269,
    172
   ],
   [
    262,
    177
   ],
   [
    254,
    175
   ],
   [
    248,
    169
   ],
   [
    245,
    162
   ]
  ]
 ],
 "read": [
  [
   [
    128,
    229
   ],
   [
    134,
    223
   ],
   [
    143,
    219
   ],
   [
    154,
    218
   ],
   [
    164,
    221
   ],
   [
    174,
    227
   ],
   [
    179,
    236
   ],
   [
    176,
    245
   ],
   [
    169,
    252
   ],
   [
    158,
    255
   ],
   [
    146,
    252
   ],
   [
    138,
    247
   ],
   [
    132,
    238
   ]
  ],
  [
   [
    192,
    221
   ],
   [
    198,
    212
   ],
   [
    207,
    208
   ],
   [
    217,
    207
   ],
   [
    229,
    209
   ],
   [
    240,
    214
   ],
   [
    246,
    220
   ],
   [
    241,
    230
   ],
   [
    234,
    239
   ],
   [
    225,
    247
   ],
   [
    214,
    246
   ],
   [
    205,
    241
   ],
   [
    198,
    233
   ]
  ]
 ],
 "turn": [
  [
   [
    127,
    229
   ],
   [
    133,
    222
   ],
   [
    142,
    219
   ],
   [
    152,
    218
   ],
   [
    162,
    221
   ],
   [
    172,
    227
   ],
   [
    176,
    236
   ],
   [
    174,
    245
   ],
   [
    166,
    252
   ],
   [
    155,
    254
   ],
   [
    144,
    252
   ],
   [
    137,
    247
   ],
   [
    131,
    239
   ]
  ],
  [
   [
    189,
    220
   ],
   [
    195,
    212
   ],
   [
    204,
    208
   ],
   [
    215,
    207
   ],
   [
    226,
    209
   ],
   [
    237,
    214
   ],
   [
    243,
    220
   ],
   [
    239,
    230
   ],
   [
    232,
    239
   ],
   [
    222,
    247
   ],
   [
    212,
    246
   ],
   [
    203,
    241
   ],
   [
    195,
    232
   ]
  ]
 ],
 "settle": [
  [
   [
    127,
    229
   ],
   [
    133,
    222
   ],
   [
    142,
    219
   ],
   [
    152,
    218
   ],
   [
    162,
    221
   ],
   [
    172,
    227
   ],
   [
    176,
    236
   ],
   [
    174,
    245
   ],
   [
    166,
    252
   ],
   [
    155,
    254
   ],
   [
    144,
    252
   ],
   [
    137,
    247
   ],
   [
    131,
    239
   ]
  ],
  [
   [
    189,
    220
   ],
   [
    195,
    212
   ],
   [
    204,
    208
   ],
   [
    215,
    207
   ],
   [
    226,
    209
   ],
   [
    237,
    214
   ],
   [
    243,
    220
   ],
   [
    239,
    230
   ],
   [
    232,
    239
   ],
   [
    222,
    247
   ],
   [
    212,
    246
   ],
   [
    203,
    241
   ],
   [
    195,
    232
   ]
  ]
 ],
 "scratch": [
  [
   [
    141,
    205
   ],
   [
    146,
    196
   ],
   [
    153,
    189
   ],
   [
    161,
    185
   ],
   [
    171,
    184
   ],
   [
    181,
    187
   ],
   [
    188,
    193
   ],
   [
    193,
    202
   ],
   [
    192,
    211
   ],
   [
    186,
    219
   ],
   [
    176,
    223
   ],
   [
    165,
    224
   ],
   [
    153,
    220
   ],
   [
    145,
    214
   ]
  ],
  [
   [
    208,
    178
   ],
   [
    212,
    170
   ],
   [
    219,
    165
   ],
   [
    228,
    163
   ],
   [
    239,
    165
   ],
   [
    248,
    171
   ],
   [
    254,
    179
   ],
   [
    253,
    190
   ],
   [
    247,
    199
   ],
   [
    237,
    205
   ],
   [
    226,
    204
   ],
   [
    217,
    198
   ],
   [
    212,
    190
   ]
  ]
 ],
 "scratch-move": [
  [
   [
    140,
    206
   ],
   [
    145,
    197
   ],
   [
    152,
    190
   ],
   [
    160,
    186
   ],
   [
    170,
    185
   ],
   [
    180,
    188
   ],
   [
    187,
    194
   ],
   [
    192,
    203
   ],
   [
    191,
    212
   ],
   [
    185,
    220
   ],
   [
    175,
    224
   ],
   [
    164,
    225
   ],
   [
    152,
    221
   ],
   [
    144,
    215
   ]
  ],
  [
   [
    207,
    179
   ],
   [
    211,
    171
   ],
   [
    218,
    166
   ],
   [
    227,
    164
   ],
   [
    238,
    166
   ],
   [
    247,
    172
   ],
   [
    253,
    180
   ],
   [
    252,
    191
   ],
   [
    246,
    200
   ],
   [
    236,
    206
   ],
   [
    225,
    205
   ],
   [
    216,
    199
   ],
   [
    211,
    191
   ]
  ]
 ]
};
function eyeMask(poly){
 const c=canvas(),g=c.getContext('2d');g.beginPath();g.moveTo(...poly[0]);for(const p of poly.slice(1))g.lineTo(...p);g.closePath();g.fill();return g.getImageData(0,0,W,H).data;
}
// Reconstruct missing skin from the immediately surrounding watercolor, rather
// than painting a single cheek-coloured disk. Dark hair/lashes are not samples.
function isSkin(src,i){
 const r=src[i],g=src[i+1],b=src[i+2];
 return src[i+3]>=248&&r>=190&&g>=142&&b>=113&&r>=g&&g>=b&&r-g<=67&&g-b<=43&&r-b<=103;
}
function boundarySamples(src,mask,poly,sx,sy){
 const minX=Math.max(0,Math.min(...poly.map(p=>p[0]))-11),maxX=Math.min(W-1,Math.max(...poly.map(p=>p[0]))+11);
 const minY=Math.max(0,Math.min(...poly.map(p=>p[1]))-11),maxY=Math.min(H-1,Math.max(...poly.map(p=>p[1]))+11);
 const samples=[];
 for(let y=minY;y<=maxY;y+=2)for(let x=minX;x<=maxX;x+=2){
  const i=(y*W+x)*4;
  if(mask[i+3]>2||!isSkin(src,i))continue;
  samples.push([x,y,src[i],src[i+1],src[i+2]]);
 }
 // Sparse profile eye: add actual cheek pixels as a second source of local tone.
 if(samples.length<24)for(let y=sy-5;y<=sy+7;y+=2)for(let x=sx-7;x<=sx+7;x+=2){
  const i=(y*W+x)*4;if(isSkin(src,i)&&mask[i+3]<3)samples.push([x,y,src[i],src[i+1],src[i+2]]);
 }
 // Reject dark eyelid/hair shadows from the skin estimator using a local
 // brightness reference, not a global hard-coded flesh colour.
 const brightness=s=>.30*s[2]+.59*s[3]+.11*s[4];
 const tones=samples.map(brightness).sort((a,b)=>a-b);
 const anchor=tones[Math.floor(tones.length*.67)]||210;
 const clean=samples.filter(s=>brightness(s)>=anchor-15&&s[2]>=220);
 return clean.length>=12?clean:samples;
}
function interpolateSkin(samples,x,y){
 // Distance-weighted boundary reconstruction: preserves cheek blush and upper
 // face brightness at their respective sides instead of imposing a flat patch.
 const rgb=[0,0,0];let total=0;
 for(const s of samples){
  const d=(x-s[0])**2+(y-s[1])**2+48,w=1/(d*Math.sqrt(d));
  total+=w;for(let k=0;k<3;k++)rgb[k]+=w*s[k+2];
 }
 return total>0?rgb.map(v=>v/total):[244,219,201];
}
function lashStroke(c,lashes){
 const [p,q]=lashes,[x0,y0]=p,[cx,cy,x1,y1]=q;
 // A tapered watercolor lash, not a uniformly thick marker stroke.
 const top=[],bottom=[];
 for(let i=0;i<=24;i++){
  const t=i/24,u=1-t,x=u*u*x0+2*u*t*cx+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y1;
  const dx=2*u*(cx-x0)+2*t*(x1-cx),dy=2*u*(cy-y0)+2*t*(y1-cy),len=Math.hypot(dx,dy)||1;
  const w=.22+1.05*Math.sin(Math.PI*t)**.72;
  top.push([x-dy/len*w,y+dx/len*w]);bottom.push([x+dy/len*w,y-dx/len*w]);
 }
 c.beginPath();c.moveTo(...top[0]);for(const p of top.slice(1))c.lineTo(...p);for(const p of bottom.reverse())c.lineTo(...p);c.closePath();c.fillStyle='#76554a';c.fill();
 // Exactly one continuous tapered line per eye; no shadow, fill patch,
 // fold line, separate lash or other marks.
}
// Only the exact traced eyes are removed from the source. All other pixels
// including the hair fringe are untouched. The same hard support is used for
// restoration and eye extraction; no expansion, dilation or broad blur.
export function buildEyeLayers(openSource,layout,name){
 const base=canvas(),b=base.getContext('2d',{willReadFrequently:true});b.drawImage(openSource,0,0);
 const im=b.getImageData(0,0,W,H),src=new Uint8ClampedArray(im.data);
 const opened=canvas(),o=opened.getContext('2d'),openPixels=o.createImageData(W,H);
 const closed=canvas(),c=closed.getContext('2d'),maskUnion=new Uint8Array(W*H);
 const tight=EYE_CONTOURS[name];if(!tight||tight.length!==layout.length)throw Error('Missing traced contour '+name);
 for(let n=0;n<layout.length;n++){
  const [,sx,sy,lashes]=layout[n],poly=tight[n],mask=eyeMask(poly);
  const samples=boundarySamples(src,mask,poly,sx,sy);
  if(samples.length<8)throw Error('Insufficient real skin samples '+name);
  for(let j=0;j<W*H;j++){
   const i=j*4;if(!mask[i+3]||src[i+3]!==255)continue;
   const x=j%W,y=Math.floor(j/W),skin=interpolateSkin(samples,x,y);
   const delta=.299*(skin[0]-src[i])+.587*(skin[1]-src[i+1])+.114*(skin[2]-src[i+2]);
   const coverage=mask[i+3]/255;
   // Reconstruct the whole eye opening, including the white sclera and
   // light iris rim, rather than only the dark pixels. Preserve the fringe
   // exactly outside the hand-traced contour. Antialias only its perimeter.
   const alpha=clamp(coverage*1.12,0,1);
   for(let k=0;k<3;k++)im.data[i+k]=Math.round(src[i+k]*(1-alpha)+skin[k]*alpha);
   maskUnion[j]=1;
   const white=src[i]>225&&src[i+1]>220&&src[i+2]>211&&Math.max(src[i],src[i+1],src[i+2])-Math.min(src[i],src[i+1],src[i+2])<38;
   // Restore only visible eye ink and eye whites, not matching complexion.
   const distance=Math.max(...skin.map((v,k)=>Math.abs(v-src[i+k])));
   if(!white&&delta<16&&distance<23)continue;
   if(!white&&isSkin(src,i)&&delta<23)continue;
   for(let k=0;k<3;k++)openPixels.data[i+k]=src[i+k];
   openPixels.data[i+3]=255;
  }
  lashStroke(c,lashes);
 }
 b.putImageData(im,0,0);o.putImageData(openPixels,0,0);
 return {base,opened,closed,mask:maskUnion};
}
function composeEyes(layers,close){
 const c=canvas(),g=c.getContext('2d');g.drawImage(layers.base,0,0);g.drawImage(close?layers.closed:layers.opened,0,0);return c;
}
function stableFace(base,alternate,box){
 const c=canvas(),g=c.getContext('2d');g.drawImage(alternate,0,0);
 const patch=canvas(),p=patch.getContext('2d');p.drawImage(base,0,0);
 const [x,y,rx,ry]=box;
 // Mask created in a separate canvas so the complete region outside it is cleared.
 const mask=canvas(),m=mask.getContext('2d');m.translate(x,y);m.scale(rx,ry);
 const grad=m.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'#000');grad.addColorStop(.82,'#000');grad.addColorStop(1,'#0000');m.fillStyle=grad;m.fillRect(-1,-1,2,2);
 p.globalCompositeOperation='destination-in';p.drawImage(mask,0,0);g.drawImage(patch,0,0);return c;
}
function path(g,points,fill,stroke,width=1.5){
 g.beginPath();g.moveTo(...points[0]);for(const a of points.slice(1)){if(a.length===2)g.lineTo(...a);else if(a.length===4)g.quadraticCurveTo(...a);else g.bezierCurveTo(...a);}g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.stroke();}
}
function line(g,points,color,width){
 g.beginPath();g.moveTo(...points[0]);for(const a of points.slice(1)){if(a.length===2)g.lineTo(...a);else if(a.length===4)g.quadraticCurveTo(...a);else g.bezierCurveTo(...a);}g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke();
}
// Independent full-frame walk study: newly drawn overlapping silhouettes,
// with a far and near leg, planted and lifted slippers; no split of old legs.
// The approved walk frames are used for a brief daily stroll.
function fabricPalette(source){
 const data=source.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,colors=[];
 for(let y=393;y<514;y+=2)for(let x=148;x<251;x+=2){
  const j=(y*W+x)*4,r=data[j],g=data[j+1],b=data[j+2];
  if(data[j+3]>248&&r>150&&r>=g&&g>=b&&r-b<90)colors.push([r,g,b]);
 }
 if(colors.length<50)throw Error('not enough original fabric');
 colors.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));
 const quant=q=>colors[Math.min(colors.length-1,Math.floor(q*colors.length))];
 const rgb=(q,delta=0)=>'rgb('+quant(q).map(v=>clamp(v+delta,0,255)).join(',')+')';
 return {edge:rgb(.06,-10),crease:rgb(.15),shade:rgb(.25),mid:rgb(.5),light:rgb(.86),highlight:rgb(.96),farShade:rgb(.23,-8),farLight:rgb(.75,-7)};
}
function walkFrame(upper,i,dir,fabric,palette,rest=false){
 const c=canvas(),g=c.getContext('2d'),phase=i*Math.PI/4,s=Math.cos(phase);
 function leg(x,stride,lift,near){
  const a=x+stride*29,y=544-lift*18,k=x+stride*12,ky=452-lift*8;
  const edge=palette.edge,shade=near?palette.shade:palette.farShade,light=near?palette.light:palette.farLight;
  const fill=g.createLinearGradient(x-32,400,x+32,490);fill.addColorStop(0,shade);fill.addColorStop(.38,light);fill.addColorStop(.72,light);fill.addColorStop(1,shade);
  path(g,[[x-29,350],[x-36,394,k-27,ky-9],[a-29,y-15,a-22,y-7],[a-17,y+1,a+16,y+1],[a+26,y-4,a+28,y-18],[k+29,ky+3,x+31,368]],fill,edge);
  // Use original painted fabric as an overlay within each newly drawn complete leg.
  // The contour and near/far occlusion come from the new shape, not a cut of the old sprite.
  g.save();g.clip();g.globalAlpha=.48;g.drawImage(fabric,166,405,28,92,x-36,370,75,Math.max(110,y-368));g.restore();
  line(g,[[x-20,366],[k-17,ky-16,a-11,y-20]],palette.crease,1.3);
  line(g,[[x+8,372],[k+5,ky,a+14,y-26]],palette.highlight,1.7);
  line(g,[[a-24,y-25],[a-6,y-13,a+21,y-19]],palette.crease,1.3);
  path(g,[[a-19,y-4],[a+18,y-3],[a+17,y+9],[a-18,y+9]],light,edge,1);
  for(let t=-12;t<=12;t+=6)line(g,[[a+t,y-2],[a+t+1,y+7]],palette.crease,.8);
  const shoe=g.createLinearGradient(a,y,a,y+27);shoe.addColorStop(0,light);shoe.addColorStop(.75,near?palette.mid:palette.farLight);shoe.addColorStop(1,shade);
  path(g,[[a-18,y+5],[a-24,y+14,a-18,y+22],[a-9,y+28,a+26,y+25],[a+35,y+23,a+32,y+16],[a+24,y+8,a+12,y+5]],shoe,edge);
  line(g,[[a-19,y+21],[a+6,y+26,a+30,y+21]],palette.crease,1.1);
 }
 leg(219,rest?0:-s,rest?0:Math.max(0,Math.sin(phase)),false);leg(174,rest?0:s,rest?0:Math.max(0,-Math.sin(phase)),true);
 // Preserve original upper body and hands, not the standing trouser legs.
 g.save();g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,400);g.lineTo(252,400);g.lineTo(251,371);g.lineTo(161,372);g.lineTo(158,400);g.lineTo(0,400);g.closePath();g.clip();g.drawImage(upper,0,0);g.restore();
 const im=g.getImageData(0,400,W,H-400);for(let j=0;j<im.data.length;j+=4){if(!im.data[j+3])continue;const n=((j*13)%17-8)*.36;for(let k=0;k<3;k++)im.data[j+k]+=n;}g.putImageData(im,0,400);
 if(dir==='left'){const m=canvas(),ctx=m.getContext('2d');ctx.translate(W,0);ctx.scale(-1,1);ctx.drawImage(c,0,0);return m;}return c;
}
// Stand and walk use a fixed no-eye body texture with two independent
// transparent eye textures. No baked closed-face sprite is used at runtime.
const png=c=>c.toDataURL('image/png');
function mirror(src){
 const c=canvas(),g=c.getContext('2d');g.translate(W,0);g.scale(-1,1);g.drawImage(src,0,0);return c;
}
export function buildResidentFrames(atlas,cells){
 const out={},eyes={};
 for(const [name,layout] of Object.entries(EYE_LAYOUT)){
  const layers=buildEyeLayers(cell(atlas,cells,name),layout,name);
  eyes[name]=layers;
  const body=png(layers.base),opened=png(layers.opened),closed=png(layers.closed);
  out[name]={base:body,eyes:opened};
  out[name+'-repaired']={base:body,eyes:closed};
  if(['read','turn','settle','scratch','scratch-move'].includes(name))out[name+'-blink']={base:body,eyes:closed};
 }
 out['scratch-stable']=png(stableFace(cell(atlas,cells,'scratch'),cell(atlas,cells,'scratch-move'),[199,207,85,66]));
 out['yawn-stable']=png(stableFace(cell(atlas,cells,'yawn'),cell(atlas,cells,'yawn-move'),[190,190,88,48]));
 const upper=cell(atlas,cells,'stand'),l=eyes.stand,palette=fabricPalette(upper);
 for(const dir of ['left','right']){
  const opened=png(dir==='left'?mirror(l.opened):l.opened);
  const closed=png(dir==='left'?mirror(l.closed):l.closed);
  for(let i=0;i<8;i++){
   const name='walk-'+dir+'-'+i,base=png(walkFrame(l.base,i,dir,upper,palette));
   out[name]={base,eyes:opened};out[name+'-blink']={base,eyes:closed};
  }
  if(dir==='right'){
   const base=png(walkFrame(l.base,0,dir,upper,palette,true));
   out['walk-rest']={base,eyes:opened};out['walk-rest-blink']={base,eyes:closed};
  }
 }
 return out;
}
