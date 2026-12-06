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
export const EYE_CONTOURS={"stand":[[[174,176],[178,169],[185,164],[194,160],[202,158],[210,159],[216,163],[218,170],[218,180],[215,188],[209,192],[199,193],[189,189],[182,185],[177,181]],[[238,166],[242,159],[249,154],[256,152],[263,154],[267,158],[267,167],[265,177],[260,184],[252,186],[245,182],[241,176]]],"stand-move":[[[176,174],[181,167],[188,162],[197,157],[205,156],[214,157],[220,162],[222,169],[221,180],[216,187],[207,190],[197,190],[188,186],[182,181]],[[241,164],[245,157],[252,151],[260,150],[266,152],[269,157],[270,165],[268,175],[263,182],[254,185],[247,181],[243,174]]],"watch":[[[151,136],[157,134],[162,138],[165,145],[165,154],[162,161],[159,164],[154,163],[151,156],[150,148],[150,141]],[[180,143],[186,137],[193,137],[202,140],[211,146],[217,151],[218,158],[211,164],[203,168],[194,169],[186,167],[181,159],[179,150]]],"watch-move":[[[149,138],[155,136],[160,140],[163,147],[163,155],[160,163],[156,165],[152,163],[149,156],[148,149],[148,142]],[[176,145],[183,139],[190,139],[199,142],[207,147],[215,154],[215,160],[208,166],[200,170],[191,171],[183,168],[177,161],[175,152]]],"stretch":[[[185,173],[190,165],[198,158],[207,152],[215,151],[223,152],[229,157],[231,165],[231,175],[225,182],[216,186],[207,185],[199,181],[193,177],[188,175]],[[244,153],[249,146],[255,140],[263,140],[270,144],[272,150],[271,160],[267,170],[260,174],[252,173],[246,167],[243,159]]],"read":[[[133,230],[139,226],[147,222],[156,221],[166,224],[172,231],[176,239],[174,246],[167,252],[158,253],[148,251],[140,245],[137,238],[133,235]],[[201,222],[208,215],[217,211],[226,210],[235,211],[245,215],[247,218],[242,225],[238,232],[233,238],[224,243],[215,243],[207,239],[202,232]]],"turn":[[[128,231],[135,226],[143,222],[152,221],[161,223],[168,229],[172,237],[171,245],[165,251],[154,253],[145,251],[137,244],[133,237]],[[196,222],[202,215],[211,211],[220,210],[229,211],[239,214],[242,217],[237,224],[233,232],[228,238],[219,243],[210,242],[202,238],[197,231]]],"settle":[[[127,231],[134,226],[141,222],[150,221],[159,224],[166,230],[170,238],[168,246],[163,252],[154,253],[144,251],[136,244],[132,237]],[[194,222],[200,215],[209,211],[219,210],[229,211],[238,214],[240,218],[235,225],[231,232],[225,239],[216,243],[207,242],[200,238],[195,231]]],"scratch":[[[143,210],[145,201],[149,193],[156,187],[165,182],[173,183],[182,189],[187,196],[188,205],[186,212],[178,219],[168,220],[159,219],[152,216],[148,213]],[[211,181],[216,172],[223,164],[232,162],[240,163],[248,168],[253,176],[253,186],[248,193],[241,198],[232,198],[223,195],[216,189]]],"scratch-move":[[[142,211],[144,202],[148,194],[155,188],[164,183],[172,184],[181,190],[186,197],[187,206],[185,213],[177,220],[167,221],[158,220],[151,217],[147,214]],[[210,182],[215,173],[222,165],[231,163],[239,164],[247,169],[252,177],[252,187],[247,194],[240,199],[231,199],[222,196],[215,190]]]};
export function eyeMask(poly){
 const c=canvas(),g=c.getContext('2d');g.filter='blur(.65px)';g.beginPath();g.moveTo(...poly[0]);for(const p of poly.slice(1))g.lineTo(...p);g.closePath();g.fill();return g.getImageData(0,0,W,H).data;
}
function skinWeight(src,i){
 if(src[i+3]<235)return 0;
 const [r,g,b]=src.subarray(i,i+3);
 return clamp((r-198)/30,0,1)*clamp((g-145)/35,0,1)*clamp((b-112)/32,0,1)*clamp((105-r+b)/25,0,1);
}
function localSamples(src,mask,poly){
 const x0=Math.max(0,Math.min(...poly.map(p=>p[0]))-14),x1=Math.min(W-1,Math.max(...poly.map(p=>p[0]))+14),y0=Math.max(0,Math.min(...poly.map(p=>p[1]))-14),y1=Math.min(H-1,Math.max(...poly.map(p=>p[1]))+14);
 const samples=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const i=(y*W+x)*4,r=src[i],g=src[i+1],b=src[i+2];
  if(mask[i+3]||src[i+3]<248||r<=205||g<=155||b<=125||r-g>=65||g-b>=45||r-b>=105)continue;
  samples.push([x,y,r,g,b,.299*r+.587*g+.114*b]);
 }
 samples.sort((a,b)=>a[5]-b[5]);return samples.slice(Math.floor(samples.length*.35));
}
function localSkin(samples,x,y){
 const rgb=[0,0,0];let total=0;
 for(const s of samples){const d=(x-s[0])**2+(y-s[1])**2+10,w=d**-1.3;total+=w;for(let k=0;k<3;k++)rgb[k]+=w*s[k+2];}
 if(total===0)throw Error('No skin reference');return rgb.map(v=>v/total);
}
function lashStroke(c,lashes){
 const [p,q]=lashes,[x0,y0]=p,[cx,cy,x1,y1]=q,top=[],bottom=[];
 for(let i=0;i<=24;i++){
  const t=i/24,u=1-t,x=u*u*x0+2*u*t*cx+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y1;
  const dx=2*u*(cx-x0)+2*t*(x1-cx),dy=2*u*(cy-y0)+2*t*(y1-cy),len=Math.hypot(dx,dy)||1,w=.22+1.05*Math.sin(Math.PI*t)**.72;
  top.push([x-dy/len*w,y+dx/len*w]);bottom.push([x+dy/len*w,y-dx/len*w]);
 }
 c.beginPath();c.moveTo(...top[0]);for(const p of top.slice(1))c.lineTo(...p);for(const p of bottom.reverse())c.lineTo(...p);c.closePath();c.fillStyle='#76554a';c.fill();
}
// Reconstruct the cheek gradient on one permanent face. A normalized Gaussian
// excludes all dark hair from its samples and never modifies it outside the mask.
function softenSkin(im,src,mask,changed){
 let x0=W,y0=H,x1=0,y1=0;
 for(let j=0;j<W*H;j++)if(mask[j]){const x=j%W,y=Math.floor(j/W);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 const pad=24,reach=17,R=18,sigma=6;
 x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(W-1,x1+pad);y1=Math.min(H-1,y1+pad);
 const w=x1-x0+1,h=y1-y0+1,n=w*h,dist=new Float32Array(n),weight=new Float32Array(n),a=new Float32Array(n*4),tmp=new Float32Array(n*4),out=new Float32Array(n*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=y*w+x,i=((y+y0)*W+x+x0)*4,k=j*4;dist[j]=mask[i/4]?0:1e4;
  const v=mask[i/4]>100&&src[i+3]>=235?1:skinWeight(im.data,i);weight[j]=v;
  for(let c=0;c<3;c++)a[k+c]=im.data[i+c]*v;a[k+3]=v;
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=y*w+x;if(x)dist[j]=Math.min(dist[j],dist[j-1]+1);if(y){dist[j]=Math.min(dist[j],dist[j-w]+1);if(x)dist[j]=Math.min(dist[j],dist[j-w-1]+1.414);if(x<w-1)dist[j]=Math.min(dist[j],dist[j-w+1]+1.414);}}
 for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const j=y*w+x;if(x<w-1)dist[j]=Math.min(dist[j],dist[j+1]+1);if(y<h-1){dist[j]=Math.min(dist[j],dist[j+w]+1);if(x)dist[j]=Math.min(dist[j],dist[j+w-1]+1.414);if(x<w-1)dist[j]=Math.min(dist[j],dist[j+w+1]+1.414);}}
 const kernel=Array.from({length:2*R+1},(_,i)=>Math.exp(-((i-R)**2)/(2*sigma*sigma)));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4;for(let d=-R;d<=R;d++){const k=(y*w+clamp(x+d,0,w-1))*4,t=kernel[d+R];for(let c=0;c<4;c++)tmp[j+c]+=a[k+c]*t;}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4;for(let d=-R;d<=R;d++){const k=(clamp(y+d,0,h-1)*w+x)*4,t=kernel[d+R];for(let c=0;c<4;c++)out[j+c]+=tmp[k+c]*t;}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=y*w+x,i=((y+y0)*W+x+x0)*4,k=j*4;if(dist[j]>=reach||!weight[j]||out[k+3]<.001)continue;
  const t=clamp(1-dist[j]/reach,0,1),v=t*t*(3-2*t)*weight[j];
  if(v<.005)continue;
  // Outside the eye contours ONLY genuine complexion may be edited.
  if(!mask[i/4]&&skinWeight(src,i)<.98)continue;
  for(let c=0;c<3;c++)im.data[i+c]=Math.round(im.data[i+c]*(1-v)+(out[k+c]/out[k+3])*v);
  changed[i/4]=1;
 }
}
export function buildEyeLayers(openSource,layout,name){
 const base=canvas(),b=base.getContext('2d',{willReadFrequently:true});b.drawImage(openSource,0,0);
 const im=b.getImageData(0,0,W,H),src=new Uint8ClampedArray(im.data),opened=canvas(),o=opened.getContext('2d'),openPixels=o.createImageData(W,H),closed=canvas(),c=closed.getContext('2d');
 const mask=new Uint8Array(W*H),changed=new Uint8Array(W*H),tight=EYE_CONTOURS[name];
 if(!tight||tight.length!==layout.length)throw Error('Missing traced contour '+name);
 for(let n=0;n<layout.length;n++){
  const poly=tight[n],m=eyeMask(poly),samples=localSamples(src,m,poly);
  if(samples.length<8)throw Error('Insufficient local skin samples '+name);
  for(let j=0;j<W*H;j++){
   const i=j*4;if(!m[i+3]||src[i+3]<235)continue;
   const a=clamp(m[i+3]/216,0,1),x=j%W,y=Math.floor(j/W),skin=localSkin(samples,x,y);
   for(let k=0;k<3;k++)im.data[i+k]=Math.round(src[i+k]*(1-a)+skin[k]*a);
   mask[j]=Math.max(mask[j],m[i+3]);changed[j]=1;
  }
  lashStroke(c,layout[n][3]);
 }
 softenSkin(im,src,mask,changed);
 for(let j=0;j<W*H;j++){
  if(mask[j]<12)continue;const i=j*4;
  const d=.299*(im.data[i]-src[i])+.587*(im.data[i+1]-src[i+1])+.114*(im.data[i+2]-src[i+2]);
  const white=src[i]>225&&src[i+1]>220&&src[i+2]>211&&Math.max(src[i],src[i+1],src[i+2])-Math.min(src[i],src[i+1],src[i+2])<35;
  if(!white&&d<=15)continue;
  const alpha=white||d>=30?1:clamp((d-15)/15,0,1);
  if(alpha<.05)continue;
  for(let k=0;k<3;k++)openPixels.data[i+k]=Math.round(clamp((src[i+k]-im.data[i+k]*(1-alpha))/alpha,0,255));
  openPixels.data[i+3]=Math.round(alpha*255);
 }
 // Account for ink pixels as part of the affected support; not skin.
 const ink=c.getImageData(0,0,W,H).data;for(let j=0;j<W*H;j++)if(ink[j*4+3])changed[j]=1;
 b.putImageData(im,0,0);o.putImageData(openPixels,0,0);
 return {base,opened,closed,mask:changed,eyeSupport:mask};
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
