// Build complete, cached pose bitmaps from the original art. No eye overlays.
const W=384,H=576;
const canvas=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function cell(atlas,cells,name){
 const c=canvas(),[x,y]=cells[name];c.getContext('2d').drawImage(atlas,x*W,y*H,W,H,0,0,W,H);return c;
}
// Native atlas coordinates of old iris shading above the original closed lashes.
// Side-facing window eyes sit substantially higher than the V3.2 estimate.
export const BLINK_HEAL={
 'stand':[[197,168,17,10],[249,161,12,9]],
 'stand-move':[[202,166,17,10],[254,160,12,9]],
 'watch':[[158,141,8,7],[194,149,14,10]],
 'watch-move':[[156,142,8,7],[190,150,14,10]],
};
function heal(c,eyes){
 const g=c.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,W,H),src=new Uint8ClampedArray(im.data);
 for(const [x,y,rx,ry] of eyes){
  const region=[];
  for(let py=y-ry;py<=y+ry;py++)for(let px=x-rx;px<=x+rx;px++){
   const r=Math.hypot((px-x)/rx,(py-y)/ry),i=(py*W+px)*4;
   if(r>=1||src[i+3]<250)continue;
   const a=clamp((1-r)/.28,0,1);region.push([i,a*a*(3-2*a)]);
  }
  // Interpolate from surrounding real watercolor skin; preserve original lashes.
  const work=new Float32Array(src);
  for(let k=0;k<100;k++)for(const [i] of region)for(let ch=0;ch<3;ch++)work[i+ch]=(work[i-4+ch]+work[i+4+ch]+work[i-W*4+ch]+work[i+W*4+ch])*.25;
  for(const [i,a0] of region){
   const a=a0*clamp((src[i]-105)/65,0,1);
   for(let ch=0;ch<3;ch++)im.data[i+ch]=Math.round(src[i+ch]*(1-a)+work[i+ch]*a);
  }
 }
 g.putImageData(im,0,0);return c;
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
// Deliberately review-only pending art approval.
function walkFrame(upper,i,dir){
 const c=canvas(),g=c.getContext('2d'),phase=i*Math.PI/4,s=Math.cos(phase);
 function leg(x,stride,lift,near){
  const a=x+stride*29,y=544-lift*18,k=x+stride*12,ky=452-lift*8;
  const edge=near?'#ad907d':'#a08473',shade=near?'#d2b8a1':'#bda18e',light=near?'#f0deca':'#dfcbb6';
  const fill=g.createLinearGradient(x-32,400,x+32,490);fill.addColorStop(0,shade);fill.addColorStop(.38,light);fill.addColorStop(.72,light);fill.addColorStop(1,shade);
  path(g,[[x-29,350],[x-36,394,k-27,ky-9],[a-29,y-15,a-22,y-7],[a-17,y+1,a+16,y+1],[a+26,y-4,a+28,y-18],[k+29,ky+3,x+31,368]],fill,edge);
  line(g,[[x-20,366],[k-17,ky-16,a-11,y-20]],'#bba08b',1.7);
  line(g,[[x+8,372],[k+5,ky,a+14,y-26]],'#e7ceba',2);
  line(g,[[a-24,y-25],[a-6,y-13,a+21,y-19]],'#c0a38e',1.6);
  path(g,[[a-19,y-4],[a+18,y-3],[a+17,y+9],[a-18,y+9]],light,edge,1);
  for(let t=-12;t<=12;t+=6)line(g,[[a+t,y-2],[a+t+1,y+7]],'#c6ac98',.9);
  const shoe=g.createLinearGradient(a,y,a,y+27);shoe.addColorStop(0,light);shoe.addColorStop(.75,near?'#e9d3be':'#d4bda8');shoe.addColorStop(1,shade);
  path(g,[[a-18,y+5],[a-24,y+14,a-18,y+22],[a-9,y+28,a+26,y+25],[a+35,y+23,a+32,y+16],[a+24,y+8,a+12,y+5]],shoe,edge);
  line(g,[[a-19,y+21],[a+6,y+26,a+30,y+21]],'#b99c88',1.1);
 }
 leg(219,-s,Math.max(0,Math.sin(phase)),false);leg(174,s,Math.max(0,-Math.sin(phase)),true);
 // Preserve original upper body and hands, not the standing trouser legs.
 g.save();g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,400);g.lineTo(252,400);g.lineTo(251,371);g.lineTo(161,372);g.lineTo(158,400);g.lineTo(0,400);g.closePath();g.clip();g.drawImage(upper,0,0);g.restore();
 const im=g.getImageData(0,400,W,H-400);for(let j=0;j<im.data.length;j+=4){if(!im.data[j+3])continue;const n=((j*13)%17-8)*.36;for(let k=0;k<3;k++)im.data[j+k]+=n;}g.putImageData(im,0,400);
 if(dir==='left'){const m=canvas(),ctx=m.getContext('2d');ctx.translate(W,0);ctx.scale(-1,1);ctx.drawImage(c,0,0);return m;}return c;
}
export function buildResidentFrames(atlas,cells){
 const out={};
 for(const [name,eyes] of Object.entries(BLINK_HEAL))out[name+'-repaired']=heal(cell(atlas,cells,name+'-blink'),eyes);
 out['scratch-stable']=stableFace(cell(atlas,cells,'scratch'),cell(atlas,cells,'scratch-move'),[199,207,85,66]);
 out['yawn-stable']=stableFace(cell(atlas,cells,'yawn'),cell(atlas,cells,'yawn-move'),[190,190,88,48]);
 const upper=cell(atlas,cells,'stand');
 for(const dir of ['left','right'])for(let i=0;i<8;i++)out['walk-'+dir+'-'+i]=walkFrame(upper,i,dir);
 return Object.fromEntries(Object.entries(out).map(([n,c])=>[n,c.toDataURL('image/png')]));
}
