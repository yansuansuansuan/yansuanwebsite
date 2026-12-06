import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';
const out='/tmp/room-animation-screens';await mkdir(out,{recursive:true});const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8766/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const proof=await browser.newPage({viewport:{width:1550,height:1370},reducedMotion:'reduce'});
 await proof.goto('http://127.0.0.1:8766/?resident-review=1',{waitUntil:'networkidle'});
 const metrics=await proof.evaluate(async()=>{
  const {EYE_LAYOUT,EYE_CONTOURS,eyeMask,buildEyeLayers,buildResidentFrames}=await import('./resident-frame-art.js?v=4.2'),{GIRL_CELLS}=await import('./resident-life.js?v=4.2');
  const atlas=new Image();atlas.src='assets/scene/residents-girl-v3.webp';await atlas.decode();
  const board=document.createElement('div');board.style.cssText='position:fixed;inset:0;z-index:1000;background:#faf0e4;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:10px;overflow:auto;color:#573e32;font:16px sans-serif';
  const result=[];
  for(const [name,layout] of Object.entries(EYE_LAYOUT)){
   const orig=document.createElement('canvas');orig.width=384;orig.height=576;const g=orig.getContext('2d');
   const [x,y]=GIRL_CELLS[name];g.drawImage(atlas,x*384,y*576,384,576,0,0,384,576);
   const l=buildEyeLayers(orig,layout,name);
   const compose=(close)=>{const n=document.createElement('canvas');n.width=384;n.height=576;const c=n.getContext('2d');c.drawImage(l.base,0,0);c.drawImage(close?l.closed:l.opened,0,0);return n};
   const opened=compose(false),closed=compose(true);
   const a=g.getImageData(0,0,384,576).data,b=opened.getContext('2d').getImageData(0,0,384,576).data,d=closed.getContext('2d').getImageData(0,0,384,576).data;
   let changed=0,openError=0,bodyError=0,skinSwitch=0,openInk=0,hairError=0,eyeLeak=0;
   const support=document.createElement('canvas');support.width=384;support.height=576;const sg=support.getContext('2d');
   for(const poly of EYE_CONTOURS[name]){const m=eyeMask(poly),d=sg.getImageData(0,0,384,576);for(let j=3;j<d.data.length;j+=4)d.data[j]=Math.max(d.data[j],m[j]);sg.putImageData(d,0,0);}
   const supportPixels=sg.getImageData(0,0,384,576).data;
   const eyeOpen=l.opened.getContext('2d').getImageData(0,0,384,576).data;
   const face=l.base.getContext('2d').getImageData(0,0,384,576).data;
   const eyeClosed=l.closed.getContext('2d').getImageData(0,0,384,576).data;
   for(let i=0;i<a.length;i+=4){
    if(eyeOpen[i+3]>12)openInk++;
    if(!supportPixels[i+3]){if(eyeOpen[i+3])eyeLeak++;const [r,g,bl,al]=a.subarray(i,i+4);if(r<228||g<179||bl<143||r-bl>80||al<235)for(let k=0;k<4;k++)hairError=Math.max(hairError,Math.abs(a[i+k]-face[i+k]));}
    if(eyeOpen[i+3]===0&&eyeClosed[i+3]===0)for(let k=0;k<4;k++)skinSwitch=Math.max(skinSwitch,Math.abs(b[i+k]-d[i+k]));
   }
   for(let i=0;i<a.length;i+=4){if(a[i+3]<248)continue;let e=0;for(let k=0;k<4;k++){e=Math.max(e,Math.abs(a[i+k]-d[i+k]));openError=Math.max(openError,Math.abs(a[i+k]-b[i+k]));if(!l.mask[i/4])bodyError=Math.max(bodyError,Math.abs(a[i+k]-d[i+k]));}if(e>5)changed++;}
   const ink=l.closed.getContext('2d').getImageData(0,0,384,576).data;
   let inkPixels=0,skinPixels=0;
   for(let i=0;i<ink.length;i+=4){if(ink[i+3]<12)continue;inkPixels++;if(ink[i]>170&&ink[i+1]>125&&ink[i+2]>100)skinPixels++;}
   result.push({name,changed,openError,bodyError,inkPixels,skinPixels,skinSwitch,openInk,hairError,eyeLeak});
   const column=document.createElement('div');column.dataset.pose=name;column.textContent=name+' · 睁眼 / 固定脸底 / 闭眼 / 纯闭眼线 / 睁眼层';
   for(const src of [opened,l.base,closed,l.closed,l.opened]){const crop=document.createElement('canvas');crop.width=280;crop.height=220;crop.getContext('2d').drawImage(src,85,['read','turn','settle','scratch','scratch-move'].includes(name)?110:75,210,165,0,0,280,220);crop.style.cssText='display:block;width:100%;max-width:280px;border-bottom:1px solid #cfbda9';column.append(crop);}board.append(column);
  }
  const frames=buildResidentFrames(atlas,GIRL_CELLS);
  for(const key of [...Object.keys(EYE_LAYOUT),'walk-rest',...Array.from({length:8},(_,i)=>'walk-right-'+i),...Array.from({length:8},(_,i)=>'walk-left-'+i)]){
   const suffix=key.startsWith('walk-')?'-blink':'-repaired';
   if(frames[key].base!==frames[key+suffix].base)throw Error('Body changed when blinking: '+key);
   if(frames[key].eyes===frames[key+suffix].eyes)throw Error('Eye did not change: '+key);
  }
  board.id='eye-layer-proof-board';for(const col of board.children)if(['read','turn','settle','scratch','scratch-move'].includes(col.dataset.pose))col.hidden=true;document.body.append(board);return result;
 });
 console.log('eye layer pixel checks',JSON.stringify(metrics));
 await proof.screenshot({path:out+'/v42-eye-layer-proof.png'});await proof.evaluate(()=>{for(const col of document.querySelector('#eye-layer-proof-board').children)col.hidden=!col.hidden;});
 await proof.screenshot({path:out+'/v42-seated-eye-proof.png'});await proof.evaluate(async()=>{
 const {GIRL_CELLS}=await import('./resident-life.js?v=4.2'),{buildResidentFrames}=await import('./resident-frame-art.js?v=4.2');
 const atlas=new Image();atlas.src='assets/scene/residents-girl-v3.webp';await atlas.decode();
 const frames=buildResidentFrames(atlas,GIRL_CELLS);
 document.body.innerHTML='';
 const board=document.createElement('div');board.style.cssText='position:fixed;inset:0;background:#f8eddf;display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:10px;align-content:start;overflow:auto;color:#563e32;font:14px sans-serif';
 const add=(name,canvas)=>{const col=document.createElement('div');col.textContent=name;const crop=document.createElement('canvas');crop.width=280;crop.height=220;const g=crop.getContext('2d');const y=name.startsWith('walk')?75:110;g.drawImage(canvas,85,y,210,165,0,0,280,220);crop.style.width='100%';col.append(crop);board.append(col);};
 for(const name of ['read-blink','turn-blink','settle-blink','scratch-blink','scratch-move-blink','yawn','yawn-move','doze','doze-move','stretch-wide']){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=576;const g=canvas.getContext('2d');
  if(frames[name]&&typeof frames[name]==='object'){
   for(const url of [frames[name].base,frames[name].eyes]){const img=new Image();img.src=url;await img.decode();g.drawImage(img,0,0);}
  }else{const [x,y]=GIRL_CELLS[name];g.drawImage(atlas,x*384,y*576,384,576,0,0,384,576);}add(name,canvas);
 }
 for(const name of ['walk-rest-blink','walk-right-0-blink','walk-right-4-blink','walk-left-0-blink','walk-left-4-blink']){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=576;const g=canvas.getContext('2d');
  for(const url of [frames[name].base,frames[name].eyes]){const img=new Image();img.src=url;await img.decode();g.drawImage(img,0,0);}add(name,canvas);
 }
 document.body.append(board);
 });
 await proof.screenshot({path:out+'/v42-all-closed-poses.png'});await proof.close();
 for(const m of metrics){assert(m.changed>100);assert.equal(m.skinSwitch,0);assert.equal(m.hairError,0);assert.equal(m.eyeLeak,0);assert(m.openInk>75&&m.openInk<3600,JSON.stringify(m));assert(m.bodyError<=2,JSON.stringify(m));assert(m.inkPixels>20&&m.inkPixels<450);assert.equal(m.skinPixels,0);}

}finally{await browser?.close();server.kill();}
