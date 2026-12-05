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
function eyeMask(poly){
 const c=canvas(),g=c.getContext('2d');
 g.filter='blur(1.2px)';g.beginPath();g.moveTo(...poly[0]);for(const p of poly.slice(1))g.lineTo(...p);g.closePath();g.fill();return g.getImageData(0,0,W,H).data;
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
// Seam smoothing is applied to the actual clean face, never to the eye
// artwork. Use skin-weighted convolution so hair, nose and mouth stay sharp.
// The broader smooth falloff carries cheek blush across the old eye boundary.
function blendSkinSeams(im,src,maskUnion){
 const pad=34,reach=16,sigma=5.5,radius=17;
 let x0=W,y0=H,x1=0,y1=0;
 for(let j=0;j<W*H;j++)if(maskUnion[j]){
  const x=j%W,y=Math.floor(j/W);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
 }
 x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(W-1,x1+pad);y1=Math.min(H-1,y1+pad);
 const w=x1-x0+1,h=y1-y0+1,n=w*h;
 const dist=new Float32Array(n),a=new Float32Array(n*4),tmp=new Float32Array(n*4),out=new Float32Array(n*4);
 const weights=new Float32Array(n);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=y*w+x,i=((y+y0)*W+x+x0)*4,k=j*4;
  dist[j]=maskUnion[i/4]?0:1e4;
  const [r,g,b,alpha]=im.data.subarray(i,i+4);
  const skin=alpha===255?clamp((r-200)/30,0,1)*clamp((g-142)/35,0,1)*clamp((b-113)/32,0,1)*clamp((105-(r-b))/25,0,1):0;
  weights[j]=skin;
  a[k]=r*skin;a[k+1]=g*skin;a[k+2]=b*skin;a[k+3]=skin;
 }
 // Chamfer transform gives a continuous feather distance from the union of
 // the original eye masks. Never smooth any distant face/body feature.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=y*w+x;
  if(x)dist[j]=Math.min(dist[j],dist[j-1]+1);
  if(y){dist[j]=Math.min(dist[j],dist[j-w]+1);if(x)dist[j]=Math.min(dist[j],dist[j-w-1]+1.414);if(x<w-1)dist[j]=Math.min(dist[j],dist[j-w+1]+1.414);}
 }
 for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
  const j=y*w+x;
  if(x<w-1)dist[j]=Math.min(dist[j],dist[j+1]+1);
  if(y<h-1){dist[j]=Math.min(dist[j],dist[j+w]+1);if(x)dist[j]=Math.min(dist[j],dist[j+w-1]+1.414);if(x<w-1)dist[j]=Math.min(dist[j],dist[j+w+1]+1.414);}
 }
 const kernel=Array.from({length:radius*2+1},(_,i)=>Math.exp(-((i-radius)**2)/(2*sigma*sigma)));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=(y*w+x)*4;
  for(let d=-radius;d<=radius;d++){const k=(y*w+clamp(x+d,0,w-1))*4,s=kernel[d+radius];for(let c=0;c<4;c++)tmp[j+c]+=a[k+c]*s;}
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=(y*w+x)*4;
  for(let d=-radius;d<=radius;d++){const k=(clamp(y+d,0,h-1)*w+x)*4,s=kernel[d+radius];for(let c=0;c<4;c++)out[j+c]+=tmp[k+c]*s;}
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=y*w+x,i=((y+y0)*W+x+x0)*4,k=j*4;
  if(dist[j]>=reach||weights[j]===0||out[k+3]<.001)continue;
  const t=clamp(1-dist[j]/reach,0,1),blend=t*t*(3-2*t)*weights[j];
  if(blend<.003)continue;
  const grain=(((x*17+y*29)%13)-6)*.12;
  for(let c=0;c<3;c++)im.data[i+c]=Math.round(im.data[i+c]*(1-blend)+(out[k+c]/out[k+3]+grain)*blend);
  // Skin is permanent: never copy the restored cheek into the eye layer.
  maskUnion[i/4]=1;
 }
}

export function buildEyeLayers(openSource,layout){
 const base=canvas(),b=base.getContext('2d',{willReadFrequently:true});b.drawImage(openSource,0,0);
 const im=b.getImageData(0,0,W,H),src=new Uint8ClampedArray(im.data);
 const opened=canvas(),o=opened.getContext('2d'),openPixels=o.createImageData(W,H);
 const closed=canvas(),c=closed.getContext('2d');
 const maskUnion=new Uint8Array(W*H);
 for(const [poly,sx,sy,lashes] of layout){
  const mask=eyeMask(poly),samples=boundarySamples(src,mask,poly,sx,sy);
  if(samples.length<8)throw Error('Insufficient real skin samples for eye layer');
  // Build a continuous skin field and then blend only the subpixel seam.
  for(let i=0;i<src.length;i+=4){
   if(!mask[i+3]||src[i+3]<248)continue;
   const px=(i/4)%W,py=Math.floor(i/(4*W)),skin=interpolateSkin(samples,px,py);
   // Ensure old iris pixels cannot leak through the interior. Feather only
   // a narrow perimeter; preserve naturally textured skin at the transition.
   const opacity=clamp(mask[i+3]/205,0,1);
   // Keep matching original skin/blush in the transition, but remove the
   // eye's entire dark core. This avoids a visible skin-coloured sticker edge.
   const delta=Math.max(...skin.map((v,k)=>Math.abs(v-src[i+k])));
   const matchingSkin=isSkin(src,i)&&delta<15;
   const a=matchingSkin?opacity*clamp(delta/15,.12,1):opacity;
   const grain=(((px*17+py*29)%13)-6)*.16;
   for(let k=0;k<3;k++)im.data[i+k]=Math.round(src[i+k]*(1-a)+(skin[k]+grain)*a);
   maskUnion[i/4]=1;
  }
  lashStroke(c,lashes);
 }
 blendSkinSeams(im,src,maskUnion);
 // Extract only the dark eye artwork, its white highlights and sclera from
 // the original. The open layer NEVER contains restored skin or blush.
 // Foreground is unmatted against the permanent face, preserving antialiasing.
 const eyeSupport=new Uint8Array(W*H),dark=new Uint8Array(W*H);
 for(const [poly] of layout){
  const mask=eyeMask(poly);
  for(let j=0;j<W*H;j++){
   const i=j*4;if(mask[i+3]<30||src[i+3]<248)continue;
   eyeSupport[j]=Math.max(eyeSupport[j],mask[i+3]);
   const delta=.299*(im.data[i]-src[i])+.587*(im.data[i+1]-src[i+1])+.114*(im.data[i+2]-src[i+2]);
   if(delta>23&&(!isSkin(src,i)||delta>39))dark[j]=1;
  }
 }
 for(let j=0;j<W*H;j++){
  if(!eyeSupport[j])continue;
  const i=j*4,x=j%W,y=Math.floor(j/W);
  let near=0;
  for(let dy=-3;dy<=3&&!near;dy++)for(let dx=-3;dx<=3;dx++){
   if(x+dx>=0&&x+dx<W&&y+dy>=0&&y+dy<H&&dark[j+dy*W+dx]){near=1;break;}
  }
  if(!near)continue;
  const delta=.299*(im.data[i]-src[i])+.587*(im.data[i+1]-src[i+1])+.114*(im.data[i+2]-src[i+2]);
  const neutral=Math.max(src[i],src[i+1],src[i+2])-Math.min(src[i],src[i+1],src[i+2]);
  const white=src[i]>225&&src[i+1]>220&&src[i+2]>211&&neutral<35;
  if(isSkin(src,i)&&delta<28&&!white)continue;
  if(delta<8&&!white&&!dark[j])continue;
  const a=white||dark[j]?1:clamp((delta-8)/25,0,1);
  const alpha=a*clamp(eyeSupport[j]/160,0,1);
  if(alpha<.04)continue;
  for(let k=0;k<3;k++)openPixels.data[i+k]=Math.round(clamp((src[i+k]-im.data[i+k]*(1-alpha))/alpha,0,255));
  openPixels.data[i+3]=Math.round(alpha*255);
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
  const layers=buildEyeLayers(cell(atlas,cells,name),layout);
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
