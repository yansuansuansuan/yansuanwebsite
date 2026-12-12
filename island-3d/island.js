
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import furnitureURLs from './assets/furniture-v3.js';
import decorURLs from './assets/decor-v4.js';
import villageURLs from './assets/village-v4.js';
import gardenURLs from './assets/garden-v4.js';
import landscapeURLs from './assets/landscape-v5.js';
import {lantern} from './models/crafted-props.js';
import {box,ell,rod,material,add} from './models/craft-forms.js';
const $=id=>document.getElementById(id), scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<650?1.25:1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;$('view').append(renderer.domElement);
const camera=new THREE.OrthographicCamera(-15,15,10,-10,.1,180);camera.position.set(24,22,30);
const ctl=new OrbitControls(camera,renderer.domElement);ctl.enableDamping=true;ctl.dampingFactor=.09;ctl.enablePan=true;ctl.minZoom=.34;ctl.maxZoom=4;ctl.minPolarAngle=.35;ctl.maxPolarAngle=1.22;ctl.target.set(0,0,0);ctl.update();
const hemi=new THREE.HemisphereLight('#f4f9ff','#9aa78e',1.95),sun=new THREE.DirectionalLight('#fff0cf',2.15);sun.position.set(-19,27,14);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<650?1024:2048,innerWidth<650?1024:2048);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:75});sun.shadow.normalBias=.023;sun.shadow.bias=-.00012;sun.shadow.radius=3;scene.add(hemi,sun);
const outside=new THREE.Group(),inside=new THREE.Group();scene.add(outside,inside);inside.visible=false;
const mat=(c,r=.85)=>material(c,r), grass=mat('#a4c98d'), earth=mat('#a99780'), stone=mat('#c5b9a6'), wood=mat('#ab805e'), dark=mat('#655346'), cream=mat('#f3e6d2'), leaf=mat('#578561'), flower=mat('#d99aa4'), water=mat('#8ac4c8',.49), pathMat=mat('#f5e4c9'), iron=mat('#536c66');water.metalness=0;
let seed=7182;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const river=z=>8.4+1.2*Math.sin(z*.19), half=1.65, bridgeZ=2.6, bridgeHalf=1.05;

const terrainBounds={minX:-17,maxX:17,minZ:-12,maxZ:12};
const leftEdge=z=>-16.1+1.05*Math.sin(z*.36)+.75*Math.cos(z*.64)+Math.max(0,Math.abs(z)-9)*.4;
const rightEdge=z=>16.2+.66*Math.sin(z*.5)-Math.max(0,Math.abs(z)-9)*.38;
function paintTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.fillStyle=kind==='water'?'#c1e2de':'#f4f0df';q.fillRect(0,0,512,512);
 let seed=kind==='grass'?3881:kind==='water'?295:982;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 if(kind==='grass'){for(let i=0;i<95;i++){let x=r()*512,y=r()*512,rad=24+r()*72;const g=q.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,i%2?'#fff8d61c':'#6c997e17');g.addColorStop(1,'#ffffff00');q.fillStyle=g;q.fillRect(x-rad,y-rad,2*rad,2*rad)}for(let i=0;i<2400;i++){q.fillStyle=i%3?'#809c7622':'#ffffff34';let x=r()*512,y=r()*512;q.fillRect(x,y,1+r()*3,1+r()*4)}}
 else if(kind==='water'){for(let i=0;i<220;i++){q.strokeStyle=i%3?'#d1eeee40':'#488c9328';q.lineWidth=1+r()*2;let x=r()*512,y=r()*512,w=18+r()*75;q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+w*.3,y-3,x+w*.7,y+3,x+w,y);q.stroke()}}
 else {
  q.fillStyle='#e6d9bf';q.fillRect(0,0,512,512);
  for(let row=-1;row<8;row++){let xx=-90+(row%2)*47;while(xx<512){const w=82+r()*24,y=row*74+4,hh=66+r()*4;q.fillStyle=['#f5ebd8','#e9dfca','#f2e7d1','#e3d7bf'][Math.floor(r()*4)];q.beginPath();q.roundRect(xx+3,y,w-5,hh,8);q.fill();q.strokeStyle='#f5eee577';q.lineWidth=2;q.stroke();xx+=w}}
  for(let i=0;i<1800;i++){q.fillStyle=i%2?'#bab4a522':'#ffffff44';q.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)}
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t
}
grass.map=paintTexture('grass');pathMat.map=paintTexture('path');water.map=paintTexture('water');
function worldUV(geo,scale=4){const p=geo.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(p.getX(i)/scale,p.getZ(i)/scale);geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))}


// The playable land keeps its existing coordinates; organic banks are built beyond that
// boundary as a continuous sand-and-grass shore, not a row of identical rocks.
const shoreDepth=x=>.72+.65*Math.sin(x*.40+1.6)+.32*Math.cos(x*.78);
function coastZ(x,z){const edge=Math.max(0,(Math.abs(z)-9)/3);return z+Math.sign(z)*edge*edge*Math.max(.08,shoreDepth(x))}
function strip(parent,fnA,fnB,y,matr){const v=[],ix=[],cols=48;for(let i=0;i<=96;i++){const z=-12+i/4;for(let j=0;j<=cols;j++){const x=THREE.MathUtils.lerp(fnA(z),fnB(z),j/cols);v.push(x,y,coastZ(x,z));if(i<96&&j<cols){const k=i*(cols+1)+j;ix.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();worldUV(g,5);return add(parent,g,matr)}
strip(outside,leftEdge,z=>river(z)-half,0,grass);strip(outside,z=>river(z)+half,rightEdge,0,grass);const riverMesh=strip(outside,z=>river(z)-half,z=>river(z)+half,-.09,water);
const sand=mat('#ead7b4'),wetSand=mat('#b8cfba'),coastFoam=new THREE.MeshBasicMaterial({color:'#ddf1e2',transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide});
function coastBand(points,normals,riverBank=false){const v=[],bands=[[],[],[]],mats=[sand,wetSand,coastFoam];for(let j=0;j<points.length;j++){const [x,z]=points[j],[nx,nz]=normals[j];const wob=.07*Math.sin(j*.51)+.045*Math.cos(j*1.17);const widths=riverBank?[0,.16,.27,.31]:[0,.38+wob,.71+wob,.76+wob];const ys=riverBank?[0,-.065,-.087,-.086]:[0,-.40,-.79,-.785];for(let i=0;i<4;i++)v.push(x+nx*widths[i],ys[i],z+nz*widths[i]);if(j<points.length-1)for(let i=0;i<3;i++){let k=j*4+i;bands[i].push(k,k+4,k+1,k+1,k+4,k+5)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(bands.flat());g.computeVertexNormals();let offset=0;for(let i=0;i<3;i++){g.addGroup(offset,bands[i].length,i);offset+=bands[i].length;}const mesh=new THREE.Mesh(g,mats);mesh.receiveShadow=true;for(const m of mats)m.side=THREE.DoubleSide;outside.add(mesh)}
for(const [fn,sign,isRiver] of [[leftEdge,-1,false],[rightEdge,1,false],[z=>river(z)-half,1,true],[z=>river(z)+half,-1,true]]){const pts=[],norm=[];for(let i=0;i<=96;i++){const z=-12+i*.25,x=fn(z);pts.push([x,coastZ(x,z)]);norm.push([sign,0])}coastBand(pts,norm,isRiver)}
for(const z of [-12,12])for(const [a,b] of [[leftEdge(z),river(z)-half],[river(z)+half,rightEdge(z)]]){const pts=[],norm=[];for(let i=0;i<=80;i++){const x=THREE.MathUtils.lerp(a,b,i/80);pts.push([x,coastZ(x,z)]);norm.push([0,Math.sign(z)])}coastBand(pts,norm,false)}
const seaTex=paintTexture('water');seaTex.repeat.set(9,9);
const ocean=add(outside,new THREE.PlaneGeometry(200,200,1,1),new THREE.MeshBasicMaterial({color:'#c0e1e2',map:seaTex}),[0,-.81,0]);ocean.rotation.x=-Math.PI/2;
// Painted depth gradient: turquoise shallows and calmer, blue-green open water.
ocean.material.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vIslandWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\nvIslandWorld=(modelMatrix*vec4(position,1.0)).xyz;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vIslandWorld;').replace('#include <color_fragment>','#include <color_fragment>\nfloat edge=max(abs(vIslandWorld.x)/17.0,abs(vIslandWorld.z)/13.0); float t=smoothstep(0.98,1.75,edge); diffuseColor.rgb*=mix(vec3(1.03,1.07,0.99),vec3(0.69,0.85,0.94),t);');};
const obstacles=[],landmarks=[],lights=[],roomObstacles=[],roomActions=[],furniture=new Map();
function collider(x,z,w,d,arr=obstacles){arr.push({x,z,w,d})}
function placeModel(study,x,z,scale=1,rot=0){const g=study.subject;g.removeFromParent();g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(scale);outside.add(g);return g}
function label(parent,txt,x,y,z,w=1.9){const cn=document.createElement('canvas');cn.width=512;cn.height=128;const ctx=cn.getContext('2d');ctx.fillStyle='#355e54';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#e6ce9f';ctx.lineWidth=12;ctx.strokeRect(8,8,496,112);ctx.font='bold 56px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f8e7c5';ctx.fillText(txt,256,66);const tex=new THREE.CanvasTexture(cn);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshStandardMaterial({map:tex,roughness:.85}));m.position.set(x,y,z);parent.add(m);return m}

const names={HOME:'盐酸的家',CAFÉ:'临水茶馆',BANK:'小镇银行',ARCHIVE:'生活档案馆',STUDIO:'换装工作室'};
const bx=river(bridgeZ),ripples=[],art=new Map(),garden=new Map(),roadLines=[];
const plazaMat=mat('#ded3bf'),bankStone=mat('#b8bbaf');
// Three distinct destinations, with generous negative space between them.
const layouts=[
 {name:'HOME',model:'House_1',x:-10.7,z:-6.0,height:4.55,w:5.2,d:4.7,yaw:0,roof:'#668f82',wall:'#f3e4cd',stretch:[1.12,.90,1]},
 {name:'CAFÉ',model:'Inn',x:3.5,z:-6.5,height:4.45,w:5.15,d:4.75,yaw:0,roof:'#b7826c',wall:'#f5e5cc',stretch:[1,.91,1]},
 {name:'BANK',model:'House_2',x:-10.1,z:7.1,height:3.95,w:4.65,d:4.1,yaw:Math.PI,roof:'#8795aa',wall:'#e5e2d5',stretch:[1.04,.83,1]}
];
function contactTexture(){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),g=q.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'#354c356a');g.addColorStop(.55,'#354c3533');g.addColorStop(1,'#354c3500');q.fillStyle=g;q.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const contactMap=contactTexture(),contactMat=new THREE.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
function shadeGround(x,z,w,d){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),contactMat);o.rotation.x=-Math.PI/2;o.position.set(x,.019,z);outside.add(o)}
function road(points,width,edge=true){
 const cv=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,.033,z)));const count=Math.max(12,Math.ceil(cv.getLength()/.22)),vs=[],ix=[];
 for(let i=0;i<=count;i++){const p=cv.getPointAt(i/count),t=cv.getTangentAt(i/count),n=new THREE.Vector3(-t.z,0,t.x).normalize().multiplyScalar(width/2);for(const k of [-1,1])vs.push(p.x+n.x*k,.033,p.z+n.z*k);if(i<count){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));geo.setIndex(ix);geo.computeVertexNormals();worldUV(geo,2.3);add(outside,geo,pathMat);roadLines.push({curve:cv,width});
 if(edge){const n=Math.ceil(cv.getLength()/.52);for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n),t=cv.getTangentAt(i/n),normal=new THREE.Vector3(-t.z,0,t.x).normalize();for(const side of [-1,1]){const x=p.x+normal.x*width*.5*side,z=p.z+normal.z*width*.5*side;const b=box(outside,i%3?stone:bankStone,[x,.043,z],[.17,.085,.42],.035);b.rotation.y=Math.atan2(t.x,t.z)}}}
}
function nearRoad(x,z,pad=.3){return roadLines.some(l=>{const pts=l.points??(l.points=l.curve.getSpacedPoints(Math.max(10,Math.ceil(l.curve.getLength()*3))));return pts.some(p=>Math.hypot(p.x-x,p.z-z)<l.width*.5+pad)})}
function flatCircle(x,z,r,m){const o=add(outside,new THREE.CircleGeometry(r,64),m,[x,.037,z]);o.rotation.x=-Math.PI/2;return o}
function modelAt(asset,x,z,h,yaw=0,solid=true,limit=null,y=0){
 if(!asset)return null;const g=fitted(asset,h);g.rotation.y=yaw;g.position.set(x,y,z);outside.add(g);
 let bb=new THREE.Box3().setFromObject(g),size=bb.getSize(new THREE.Vector3());
 if(limit){const f=Math.min(1,limit[0]/size.x,limit[1]/size.z);g.scale.multiplyScalar(f);bb=new THREE.Box3().setFromObject(g);size=bb.getSize(new THREE.Vector3())}
 const c=bb.getCenter(new THREE.Vector3());if(solid)collider(c.x,c.z,size.x*.93,size.z*.93);
 return{g,bb,size,c}
}
function signboard(name,x,z,yaw){
 const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=yaw;outside.add(group);
 rod(group,dark,[-.42,.02,0],[-.42,.95,0],.035);rod(group,dark,[.42,.02,0],[.42,.95,0],.035);
 box(group,dark,[0,.72,0],[1.16,.45,.10],.035);label(group,name,0,.72,.057,1.06);
 // Decorative sign is outside the center of the doorway; it does not block the lane.
 return group
}
function cozyPalette(group,roof,wall){
 const variants={Wood:'#8d6d55',Wood_Side:'#d8b98d',Wood_Light:'#c69c75',Stone:'#b0b4a6',Stone_Dark:'#a0a79e',Stone_Light:'#ded7c4',Plaster:wall,Beige:wall,Windows:'#a1c7d1',RoofTiles:roof,RoofTiles_Red:roof};
 group.traverse(o=>{if(!o.isMesh)return;const transform=m=>{const a=m.clone();if(variants[a.name])a.color.set(variants[a.name]);a.metalness=0;a.roughness=.79;
 if(a.name==='Windows'){a.emissive.set('#7b9eac');a.emissiveIntensity=.13;a.roughness=.37}
 // Grain in model space, so materials remain consistent across the hand-authored mesh.
 if(/RoofTiles|Plaster|Beige|Wood|Stone/.test(a.name)){const isRoof=/RoofTiles/.test(a.name),isWood=/Wood/.test(a.name);a.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCraftPos;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCraftPos=position;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCraftPos;').replace('#include <color_fragment>','#include <color_fragment>\nfloat grain=sin(vCraftPos.x*97.0+sin(vCraftPos.z*53.0))*sin(vCraftPos.y*83.0+vCraftPos.z*37.0); float broad=sin(vCraftPos.x*15.0+vCraftPos.z*11.0)*sin(vCraftPos.y*13.0); diffuseColor.rgb*=1.0+grain*'+(isRoof?'.045':isWood?'.036':'.022')+'+broad*'+(isRoof?'.075':'.025')+';');};a.customProgramCacheKey=()=>isRoof?'craft-roof-v8':isWood?'craft-wood-v8':'craft-wall-v8';}
 return a};o.material=Array.isArray(o.material)?o.material.map(transform):transform(o.material)});
}
function buildVillage(){
 const loaded=layouts.filter(d=>art.has(d.model));if(loaded.length!==layouts.length){$('hint').textContent='部分建筑未能加载，已显示可用场景';}
 for(const d of loaded){
  const a=modelAt(art.get(d.model),d.x,d.z,d.height,d.yaw,false,[d.w,d.d]);
  a.g.scale.multiply(new THREE.Vector3(...d.stretch));cozyPalette(a.g,d.roof,d.wall);a.bb=new THREE.Box3().setFromObject(a.g);a.size=a.bb.getSize(new THREE.Vector3());const center=a.bb.getCenter(new THREE.Vector3());collider(center.x,center.z,a.size.x*.95,a.size.z*.95);
  const south=d.yaw===0,door={x:d.x,z:south?a.bb.max.z+.64:a.bb.min.z-.64};landmarks.push({...d,g:a.g,door,kind:d.model});
  shadeGround(d.x,d.z,a.size.x+1.2,a.size.z+1.0);
  // Planters flank the facade, leaving the walking approach unobstructed.
  for(const side of [-1,1]){
   const x=d.x+side*Math.min(a.size.x*.33,1.65),z=south?a.bb.max.z+.12:a.bb.min.z-.12;
   if(pass(x,z,'out'))modelAt(furniture.get('pottedplant'),x,z,.50+side*.03,d.yaw,false,[.46,.46]);
  }
 }
 road([[-14.6,1.25],[-11.1,.25],[-8.2,-.6],[-5.4,-.25],[-2.2,.5],[.8,.12],[4.4,1.55],[bx-half-.1,bridgeZ]],1.62,false);
 for(const d of landmarks){const south=d.yaw===0;const p=d.door;let junctionX=d.x,junctionZ= south?(d.x>1?1.1:0):.1;road([[p.x,p.z+(south?-.72:.72)],[p.x+(d.name==='BANK'?.6:-.38),p.z+(south?.65:-.65)],[junctionX,junctionZ]],1.06,false)}
 road([[bx+half+.1,bridgeZ],[12.5,3.2],[13.6,5.0],[13.1,7.2],[13.7,8.9]],1.15,false);
 // Separate village square: the water feature is away from the travel lane.
 flatCircle(-4.7,3.1,1.84,plazaMat);road([[-5.05,.05],[-5.35,1.05],[-4.9,1.85]],.95,false);
 if(art.has('fountain-round-detail')){const f=modelAt(art.get('fountain-round-detail'),-4.7,3.1,.88,0,true,[2.0,2.0]);const pool=add(outside,new THREE.CircleGeometry(.58,40),new THREE.MeshStandardMaterial({color:'#65b9c4',roughness:.32,metalness:0}),[-4.7,.19,3.1]);pool.rotation.x=-Math.PI/2;const jet=add(outside,new THREE.CylinderGeometry(.025,.038,.48,10),new THREE.MeshBasicMaterial({color:'#d3f4ef',transparent:true,opacity:.8}),[-4.7,.59,3.1]);jet.name='fountainJet';for(let j=0;j<3;j++){const ring=add(outside,new THREE.RingGeometry(.13+j*.115,.145+j*.115,40),new THREE.MeshBasicMaterial({color:'#e1f4eb',transparent:true,opacity:.65,side:THREE.DoubleSide}),[-4.7,.197+j*.001,3.1]);ring.rotation.x=-Math.PI/2}}
 else if(art.has('Well'))modelAt(art.get('Well'),-4.7,3.1,1.45,0,true,[1.7,1.7]);
 if(art.has('Bench_1'))modelAt(art.get('Bench_1'),-6.4,4.0,.82,.65,true,[1.45,.8]);
 if(art.has('Gazebo')){flatCircle(13.45,7.45,1.7,plazaMat);const g=modelAt(art.get('Gazebo'),13.45,7.45,2.7,0,true,[2.8,2.8]);if(g)cozyPalette(g.g,'#c49bb2','#f0e0c6');shadeGround(13.45,7.45,3.1,3.1)}
 // The cafe terrace has its own paved pocket and only one seating group.
 flatCircle(5.15,-2.05,1.22,plazaMat);
 road([[3.7,-3.4],[4.35,-2.5],[5.1,-2.05]],.82,false);
 // An actual furnished outdoor tea terrace, using the same authored furniture collection.
 if(art.has('Bench_1'))modelAt(art.get('Bench_1'),5.7,-2.85,.72,-Math.PI/2,true,[1.15,.65]);
 const teaTable=modelAt(furniture.get('tableround'),5.08,-2.04,.65,0,true,[.67,.67]);
 if(teaTable){modelAt(furniture.get('chaircushion'),5.05,-1.35,.61,Math.PI,true,[.48,.49]);modelAt(furniture.get('plantsmall2'),5.08,-2.04,.20,0,false,[.20,.20],teaTable.bb.max.y);}

 // Small supported timber bridge, central walk surface and bank stones.
 for(let i=0;i<18;i++){const x=bx-2.1+i*.247;box(outside,wood,[x,.13,bridgeZ],[.235,.22,2.12],.025)}
 for(const side of [-1,1]){for(let i=0;i<5;i++){const x=bx-2+i;box(outside,dark,[x,.55,bridgeZ+side*1.08],[.15,.9,.15],.025);box(outside,cream,[x,1.01,bridgeZ+side*1.08],[.21,.09,.21],.02)}box(outside,dark,[bx,.82,bridgeZ+side*1.08],[4.3,.12,.12]);box(outside,wood,[bx,.38,bridgeZ+side*1.08],[4.25,.09,.10])}
 const rippleMat=new THREE.MeshBasicMaterial({color:'#e4f4e5',transparent:true,opacity:.42,depthWrite:false});
 for(let i=0;i<42;i++){const z=-11+rand()*22;const o=add(outside,new THREE.PlaneGeometry(.15+rand()*.5,.025),rippleMat.clone(),[river(z)+(rand()-.5)*2.7,-.075,z]);o.rotation.x=-Math.PI/2;ripples.push({o,z,phase:rand()*6.28})}
 for(let i=0;i<55;i++){const z=-11.8+i*.43;for(const side of [-1,1]){if(Math.abs(z-bridgeZ)<1.5)continue;const x=river(z)+side*(half+.07);if(i%4===0&&garden.has('Rock_3'))modelAt(garden.get('Rock_3'),x,z,.25+rand()*.1,rand()*6.28,false,[.5,.5]);else if(i%2===0)ell(outside,bankStone,[x,.01,z],[.12+rand()*.12,.1,.15+rand()*.08])}}
 function lamp(x,z){if(!pass(x,z,'out'))return;rod(outside,iron,[x,.02,z],[x,1.8,z],.055);const q=lantern().subject;q.removeFromParent();q.position.set(x,1.6,z);q.scale.setScalar(.32);outside.add(q);const l=new THREE.PointLight('#ffc879',0,5.3,2);l.position.set(x,1.85,z);outside.add(l);lights.push(l);collider(x,z,.22,.22)}
 for(const [x,z] of [[-12.5,1.5],[-7.4,-1.7],[-.65,-1.5],[3.8,2.9],[bx-2.25,bridgeZ-1.4],[bx+2.25,bridgeZ+1.4],[12.1,5.2]])lamp(x,z);
 // Group planting by location, never scatter furniture or plants across the main road.
 function clearGround(x,z,pad=.2){return pass(x,z,'out')&&!nearRoad(x,z,pad)&&Math.hypot(x+4.7,z-3.1)>2.15&&x>leftEdge(z)+pad&&x<rightEdge(z)-pad&&Math.abs(x-river(z))>half+pad}

 // A deliberately composed garden palette: round deciduous silhouettes, blossom trees,
 // green layered hedges and mixed flower borders. All vegetation uses independent authored meshes.
 const greens=['#66965c','#7eaa66','#92b972','#548f72'],blossoms=['#e2a6b5','#edc3ca','#d49cad'];
 function tint(g,palette){g.traverse(o=>{if(!o.isMesh)return;const remap=m=>{const a=m.clone(),n=a.name||'';a.metalness=0;a.roughness=.96;if(/leaf|grass/i.test(n))a.color.set(palette.leaf||'#82ae67');else if(/bark|wood/i.test(n))a.color.set('#917055');else if(/colorPurple|colorRed|colorYellow|colorWhite/i.test(n))a.color.set(palette.bloom||'#f1c8bb');else if(/dirt|rock/i.test(n))a.color.set('#b5b7a8');return a};o.material=Array.isArray(o.material)?o.material.map(remap):remap(o.material)})}

 // Retain the authored branching structure but replace angular crown surfaces with
 // individually sculpted, rounded clumps and miniature blossom geometry.
 const crownGeo=new THREE.SphereGeometry(1,20,14);
 const cp=crownGeo.attributes.position;for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i);const f=1+.045*Math.sin(x*5.3+y*4.6)*Math.cos(z*4.9-y*3.4)+.015*Math.sin(z*10+x*8);cp.setXYZ(i,x*f,y*f,z*f)}crownGeo.computeVertexNormals();crownGeo.computeBoundingSphere();
 const petalGeo=new THREE.SphereGeometry(1,6,5);
 const canopyColors=['#67966c','#7aa873','#8eb77b','#a2c489','#d5a3b4','#e8b6c1','#efc5ce','#c68fa9'];
 const canopyMats=canopyColors.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1,metalness:0}));
 const flowerMats=['#f9d7dc','#fff1e1','#e6a4bd'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.95}));
 function treeAt(x,z,h,i,pink=false){
  if(!clearGround(x,z,.55))return;
  const conifer=!pink&&i%5===0;
  const model=garden.get(conifer?'tree-pineroundb':'tree-detailed');
  const a=modelAt(model,x,z,h,rand()*6.28,false,[3.65,3.65]);if(!a)return;
  tint(a.g,{leaf:greens[i%4]});
  if(!conifer){
   a.g.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];if(ms.every(m=>/leaf/i.test(m.name||'')))o.visible=false}});
   const crown=new THREE.Group();crown.position.set(x,0,z);outside.add(crown);
   const w=h*(pink?.33:.30),base=h*.67;
   const clumps=[[-.05,0,.04,1.02],[.53,-.12,-.16,.68],[-.50,-.13,-.10,.69],[.15,.34,-.26,.70],[.05,.12,.48,.69],[-.35,.35,.23,.58],[.43,.37,.26,.54],[-.08,.58,-.06,.62],[-.43,-.25,.31,.46],[.44,-.22,.32,.46]];
   for(let j=0;j<clumps.length;j++){const [cx,cy,cz,k]=clumps[j];const c=new THREE.Mesh(crownGeo,canopyMats[pink?4+(j+i)%4:(j+i)%4]);c.position.set(cx*w,base+cy*w,cz*w);c.rotation.set(j*.7,i*.83+j*.62,.2*j);c.scale.set(w*k*(.85+rand()*.12),w*k*.78,w*k*(.81+rand()*.17));c.castShadow=c.receiveShadow=true;crown.add(c)}
   if(pink){const total=84,inst=new THREE.InstancedMesh(petalGeo,flowerMats[i%3],total),dummy=new THREE.Object3D();for(let j=0;j<total;j++){const cl=clumps[j%clumps.length],az=j*2.399,yy=.15+rand()*.85,rr=Math.sqrt(1-yy*yy),r=cl[3]*w*.79;dummy.position.set(cl[0]*w+Math.cos(az)*r*rr,base+cl[1]*w+yy*r*.82,cl[2]*w+Math.sin(az)*r*rr);dummy.scale.set(.065+rand()*.055,.045+rand()*.045,.065+rand()*.055);dummy.rotation.set(rand()*6.28,rand()*6.28,rand()*6.28);dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix)}inst.instanceMatrix.needsUpdate=true;inst.receiveShadow=true;crown.add(inst)}
  }
  shadeGround(x,z,2.8,2.4);collider(x,z,.60,.60)
 }
 const grove=[[-4.5,-7.7,3.7,1],[-2.2,-8.8,3.3,0],[-5.7,-5.4,2.9,0],[.5,7.4,3.8,1],[2.8,8.6,3.4,0],[-.4,10,3.1,0],[-14.0,-8.4,4.1,1],[-12.5,-10.5,3.5,0],[-9.0,-10.2,4.0,0],[-7.0,-10.4,3.7,1],[-1.1,-10,4.3,0],[5.45,-9.3,4.0,1],[-14.1,5.8,3.65,0],[-13.4,9.6,3.8,1],[-7.0,10,3.6,0],[-4.2,9.9,3.2,1],[4.5,10.1,3.5,0],[12.5,-8.7,4.0,1],[14.7,-6.2,4.0,0],[13.5,-1.7,3.6,0],[15.1,10.2,3.4,1],[5.4,5.5,3.3,1],[-14.0,-3.1,3.0,0],[-7.8,-6.1,2.7,0],[-1.7,-5.6,3.1,0],[12.0,-5.5,3.0,0],[15.0,2.3,3.4,0]];
 grove.forEach(([x,z,h,p],i)=>treeAt(x,z,h,i,!!p));
 // A pair of willow silhouettes defines the riverside instead of repeating round trees everywhere.
 for(const [x,z,h,yaw] of [[6.1,-9.9,3.7,.7],[11.7,-.25,3.2,1.8]]){
  if(clearGround(x,z,.42)&&garden.has('Willow_2')){const a=modelAt(garden.get('Willow_2'),x,z,h,yaw,false,[3.5,3.2]);if(a){tint(a.g,{leaf:'#88ad79'});shadeGround(x,z,2.8,2.1);collider(x,z,.56,.56)}}
 }

 // Organic planting islands with defined soil, low limestone borders and tall/low layers.
 const beds=[[-4.2,-3.7,1.28,.7],[-1.2,-6.8,1.1,.8],[.6,6.0,1.3,.75],[2.4,5.7,.95,.6],[-13.2,-4.0,1.12,.75],[-8.7,-3.5,.95,.55],[-6.6,-4.9,.82,.65],[-2.3,-4.8,.92,.65],[.7,-3.6,.95,.58],[5.8,-5.4,.80,.82],[-12.8,3.7,1.1,.67],[-8.1,3.8,.82,.70],[-6.9,7.8,1.05,.65],[-1.9,8.4,1.0,.75],[3.7,7.2,.85,.65],[4.7,4.2,.95,.8],[12.4,-4.0,1.0,.7],[14.3,.2,.85,.7],[12.0,9.0,.9,.7]];
 const soil=mat('#a1b58a'),edging=mat('#e0d6c2');
 for(let i=0;i<beds.length;i++){const [cx,cz,rx,rz]=beds[i];if(!clearGround(cx,cz,.65))continue;
  const shape=new THREE.Shape();for(let k=0;k<=48;k++){const a=k*6.283/48,x=Math.cos(a)*rx*(1+.07*Math.sin(a*3+i)),z=Math.sin(a)*rz*(1+.05*Math.cos(a*4+i));if(k===0)shape.moveTo(x,z);else shape.lineTo(x,z)}const patch=add(outside,new THREE.ShapeGeometry(shape,24),soil,[cx,.024,cz]);patch.rotation.x=-Math.PI/2;
  for(let k=0;k<5;k++){const a=k*6.283/5+i*.7,x=cx+Math.cos(a)*rx,z=cz+Math.sin(a)*rz;if(!clearGround(x,z,.12))continue;const stone=ell(outside,edging,[x,.065,z],[.15,.095,.11]);stone.rotation.y=a}
  for(let k=0;k<6;k++){const a=k*2.399+i*.7,r=.25+.4*rand(),x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;if(!clearGround(x,z,.14))continue;const p=modelAt(garden.get(k%2?'plant-bushdetailed':'plant-bushlarge'),x,z,.44+rand()*.27,rand()*6.28,false,[.85,.85]);if(p)tint(p.g,{leaf:greens[(i+k)%4]})}
  for(let k=0;k<11;k++){const a=k*2.399+i*.7,r=.55+.37*rand(),x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;if(!clearGround(x,z,.12))continue;const p=modelAt(garden.get(['flower-purplea','flower-redb','flower-yellowc'][k%3]),x,z,.25+rand()*.16,rand()*6.28,false,[.34,.34]);if(p)tint(p.g,{leaf:'#75a66a',bloom:['#f3c2cd','#e9d0a1','#d3c1e7','#f8eee1'][(i+k)%4]})}
  collider(cx,cz,rx*1.25,rz*1.15);
 }
 // The banks and waterfront are intentionally layered, not bare straight edges.
 for(let i=0;i<30;i++){const z=-10.9+i*.75+(rand()-.5)*.32;if(Math.abs(z-bridgeZ)<1.7)continue;for(const sign of [-1,1]){const x=river(z)+sign*(half+.18);if(i%3===0){const m=modelAt(garden.get('rock-smalla'),x,z,.28+rand()*.18,rand()*6.28,false,[.65,.65]);if(m)tint(m.g,{leaf:'#85ad73'})}else if(i%3===1&&clearGround(x+sign*.26,z,.08)){const m=modelAt(garden.get('plant-bushdetailed'),x+sign*.28,z,.30+rand()*.18,rand()*6.28,false,[.55,.55]);if(m)tint(m.g,{leaf:'#72a46d'})}}}
 // A pale stone shoreline softens the flat terrain rim, remaining outside playable roads.
 for(let i=0;i<15;i++){const x=-14+i*2.1+(rand()-.5)*.65;for(const z of [-11.85,11.85]){if(Math.abs(x-river(z))<half+.6||x<leftEdge(z)+.4||x>rightEdge(z)-.4)continue;for(let k=0;k<3;k++)ell(outside,bankStone,[x+(k-1)*.31,-.10,coastZ(x,z)],[.21+rand()*.19,.13+rand()*.13,.20+rand()*.14])}}
 // Use instanced artist-made grass in the meadow rather than hundreds of identical standalone meshes.
 const grassAsset=garden.get('Grass_2');if(grassAsset){
  const proto=fitted(grassAsset,.13);proto.updateMatrixWorld(true);const mats=[],places=[];for(let i=0;i<(innerWidth<650?150:300);i++){const x=-15.7+rand()*31.4,z=-11+rand()*22;if(!clearGround(x,z,.42)||Math.sin(x*.8)*Math.cos(z*.7)<.08)continue;places.push({x,z,rot:rand()*6.28,s:.65+rand()*.9})}
  proto.traverse(o=>{if(!o.isMesh)return;const base=o.matrixWorld.clone(),inst=new THREE.InstancedMesh(o.geometry,o.material,places.length),dummy=new THREE.Object3D();places.forEach((p,i)=>{dummy.position.set(p.x,.014,p.z);dummy.rotation.set(0,p.rot,0);dummy.scale.setScalar(p.s);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix.clone().multiply(base))});inst.receiveShadow=true;inst.instanceMatrix.needsUpdate=true;outside.add(inst)})
 }
 if(garden.has('Lilypad'))for(const [z,offset,h] of [[-8.7,.68,.09],[-8.35,.86,.075],[-7.95,.53,.062],[7.8,-.64,.08],[8.17,-.82,.065],[8.46,-.56,.09]])modelAt(garden.get('Lilypad'),river(z)+offset,z,h,rand()*6.28,false,[.50,.50],-.082);
 // Three garden fence runs frame the house without enclosing its approach.
 if(art.has('Fence'))for(const [x,z,yaw] of [[-13.65,-6,Math.PI/2],[-13.65,-7.3,Math.PI/2],[-11,-9.0,0],[-9.7,-9,0]])if(clearGround(x,z,.2)){const f=modelAt(art.get('Fence'),x,z,.63,yaw,true,[1.25,1.25]);if(f)cozyPalette(f.g,'#bba58c','#e8d9bd')}
}
function table(parent,x,z){add(parent,new THREE.CylinderGeometry(.44,.44,.09,24),wood,[x,.65,z]);rod(parent,dark,[x,.08,z],[x,.61,z],.065);for(const a of [-1,1]){box(parent,cream,[x+a*.72,.34,z],[.4,.09,.4]);for(const i of [-1,1])for(const j of [-1,1])rod(parent,dark,[x+a*.72+i*.14,.05,z+j*.14],[x+a*.72+i*.14,.3,z+j*.14],.024);box(parent,wood,[x+a*.92,.58,z],[.07,.45,.4])}add(parent,new THREE.CylinderGeometry(.09,.08,.12,16),cream,[x,.77,z]);}
const player=new THREE.Group(),body=new THREE.Group();player.add(body);scene.add(player);const skin=mat('#ebbd91'),hair=mat('#765445'),shirt=mat('#a69bb9'),pants=mat('#5c6a73');ell(body,shirt,[0,.5,0],[.22,.28,.14]);ell(body,hair,[0,.94,0],[.26,.28,.23]);ell(body,skin,[0,.92,.10],[.208,.22,.18]);for(const x of [-.074,.074])ell(body,iron,[x,.95,.255],[.016,.025,.012]);const legs=[],arms=[];for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(s*.1,.35,0);body.add(leg);ell(leg,pants,[0,-.13,0],[.08,.17,.08]);ell(leg,dark,[0,-.29,.04],[.09,.065,.13]);legs.push(leg);const arm=new THREE.Group();arm.position.set(s*.25,.58,0);body.add(arm);ell(arm,shirt,[0,-.1,0],[.065,.13,.065]);ell(arm,skin,[0,-.23,0],[.055,.07,.055]);arms.push(arm)}
let artReady=false,avatarMixer=null,avatarActions={},avatarState=null,avatarRoot=null,assetStatus={};
let pos={x:-5.3,z:1.3},mode='out',route=[],moving=false,night=false,follow=false,arrival=null,active=null;const keys=new Set();const radius=.24;
function pass(x,z,which=mode){if(which==='out'){if(z<-11.6||z>11.6||x<leftEdge(z)+radius||x>rightEdge(z)-radius)return false;const r=river(z);if(Math.abs(x-r)<half+radius&&Math.abs(z-bridgeZ)>bridgeHalf-radius)return false}else if(x<-3.65||x>3.65||z<-2.55||z>2.55)return false;return !(which==='out'?obstacles:roomObstacles).some(o=>Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius)}
function step(dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));for(let i=0;i<n;i++){if(pass(pos.x+dx/n,pos.z))pos.x+=dx/n;if(pass(pos.x,pos.z+dz/n))pos.z+=dz/n}}
function plan(x,z,done=null){route=[];arrival=null;const h=.35,min=mode==='out'?-17:-4,max=mode==='out'?17:4,mz=mode==='out'?-12:-3,mz2=-mz;const nx=Math.ceil((max-min)/h),nz=Math.ceil((mz2-mz)/h),N=nx*nz,coords=i=>({x:min+(i%nx+.5)*h,z:mz+(Math.floor(i/nx)+.5)*h});let start=-1,sd=1e9;const swept=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.10));for(let j=1;j<=n;j++)if(!pass(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false;return true};for(let i=0;i<N;i++){const p=coords(i),d=Math.hypot(p.x-pos.x,p.z-pos.z);if(d<sd&&pass(p.x,p.z)&&swept(pos,p)){sd=d;start=i}}if(start<0)return false;const prev=new Int32Array(N);prev.fill(-2);prev[start]=-1;const queue=[start];let best=start,bd=1e9;for(let k=0;k<queue.length;k++){const i=queue[k],p=coords(i),d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best=i}if(d<h*.7)break;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){let u=i%nx+a,v=Math.floor(i/nx)+b,j=v*nx+u;if(u<0||u>=nx||v<0||v>=nz||prev[j]!==-2)continue;let q=coords(j);if(!pass(q.x,q.z)||!swept(p,q))continue;prev[j]=i;queue.push(j)}}if(done&&bd>.8)return false;for(let i=best;i!==-1;i=prev[i])route.unshift(coords(i));arrival=done;return true}
function oldRoom(name){active=name;mode='in';outside.visible=false;inside.visible=true;inside.clear();roomActions.length=0;roomObstacles.length=0;pos={x:0,z:2};route=[];arrival=null;box(inside,wood,[0,-.1,0],[8,.2,6]);for(let i=0;i<10;i++)for(let j=0;j<8;j++){box(inside,i%2?wood:mat('#b99573'),[-3.6+j*1.03,.006,-2.75+i*.6],[1.01,.024,.585],.01)}box(inside,cream,[0,1.1,-3],[8,2.2,.2]);box(inside,cream,[-4,1.1,0],[.2,2.2,6]);for(let x of [-2,2]){box(inside,wood,[x,1.3,-2.86],[1.4,1.1,.1]);box(inside,mat('#aed4d5',.3),[x,1.3,-2.79],[1.22,.94,.06]);box(inside,cream,[x,1.3,-2.73],[.06,.94,.04]);box(inside,cream,[x,1.3,-2.73],[1.22,.06,.04])}
if(name==='HOME'){box(inside,cream,[-2,.33,-1.55],[1.55,.55,2.1]);box(inside,shirt,[-2,.67,-1.4],[1.5,.16,1.65]);box(inside,cream,[-2,.78,-2.04],[1.18,.18,.44]);collider(-2,-1.55,1.55,2.1,roomObstacles);box(inside,wood,[2,.74,-1.65],[1.6,.12,.85]);for(let x of [1.35,2.65])for(let z of [-1.95,-1.35])rod(inside,dark,[x,.05,z],[x,.68,z],.055);box(inside,cream,[2,.83,-1.55],[.48,.045,.33]);collider(2,-1.65,1.6,.85,roomObstacles);roomActions.push({name:'手帐桌',door:{x:2,z:-.85},fn:note})}else{box(inside,wood,[0,.65,-1.8],[3.7,1.3,.75]);box(inside,cream,[0,1.34,-1.8],[3.9,.11,.92]);collider(0,-1.8,3.9,.92,roomObstacles);table(inside,-2.3,.3);collider(-2.3,.3,2.1,.95,roomObstacles);table(inside,2.3,.3);collider(2.3,.3,2.1,.95,roomObstacles);roomActions.push({name:'茶馆吧台',door:{x:0,z:-.95},fn:coffee})}
roomActions.push({name:'返回小岛',door:{x:0,z:2.45},fn:exitRoom});$('place').textContent=name==='HOME'?'私人住宅':'临水茶馆';camera.position.set(9,10,12);ctl.target.set(0,0,0);camera.zoom=2.35;camera.updateProjectionMatrix();ctl.update();follow=false}
function room(name){if(furniture.size===0){oldRoom(name);return}active=name;mode='in';outside.visible=false;inside.visible=true;pos={x:0,z:2};route=[];arrival=null;furnishRoom(name);$('place').textContent=names[name]||name;roomView();}
function roomView(){camera.position.set(9,11,14);ctl.target.set(0,.64,0);camera.zoom=innerWidth<650?Math.max(.95,Math.min(1.65,innerWidth/innerHeight*2.9)):2.65;camera.updateProjectionMatrix();ctl.update();follow=false}
function exitRoom(){const b=landmarks.find(o=>o.name===active);mode='out';inside.visible=false;outside.visible=true;pos=b?{...b.door}:{x:-5.3,z:1.3};if(!pass(pos.x,pos.z))pos={x:-5.3,z:1.3};route=[];arrival=null;active=null;$('place').textContent='林间河畔';overview()}
function overview(){camera.position.set(11,29,34);ctl.target.set(-.5,.7,.15);camera.zoom=innerWidth<650?Math.max(.40,Math.min(.72,innerWidth/innerHeight*1.04)):1.10;camera.updateProjectionMatrix();ctl.update();follow=false}
function panel(title,content){$('panelTitle').textContent=title;$('panelBody').replaceChildren(content);$('panel').hidden=false;keys.clear();route=[];arrival=null}
function note(){const div=document.createElement('div'),p=document.createElement('p');p.textContent='独立实验便签，暂不改动正式手帐。';const ta=document.createElement('textarea');try{ta.value=localStorage.getItem('huaxi-3d-note-v1')||''}catch{}const b=document.createElement('button');b.textContent='保存';b.onclick=()=>{try{localStorage.setItem('huaxi-3d-note-v1',ta.value);$('panel').hidden=true}catch{p.textContent='保存失败'}};div.append(p,ta,b);panel('手帐桌',div)}
function coffee(){const div=document.createElement('div');for(const n of ['茉莉花茶','桂花乌龙','热牛奶']){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{$('panel').hidden=true;$('hint').textContent='你点了一杯'+n+'（虚拟饮品）'};div.append(b)}panel('今日饮品',div)}
function localPanel(name,title){const div=document.createElement('div');if(name==='STUDIO'){const p=document.createElement('p');p.textContent='独立实验外观：修改角色配色（仅本机保存）。';div.append(p);for(const col of ['#d5a0a6','#9ebfae','#aeb5dc','#e2c397']){const b=document.createElement('button');b.textContent='换色';b.style.background=col;b.onclick=()=>{shirt.color.set(col);if(avatarRoot){avatarRoot.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&/cloth|shirt|body/i.test(o.material.name||'')){o.material=o.material.clone();o.material.color.set(col)}})}try{localStorage.setItem('huaxi-3d-outfit',col)}catch{}};div.append(b)}}else{const p=document.createElement('p');p.textContent='本机实验记录，不会修改正式网站数据。';const t=document.createElement('textarea'),key='huaxi-3d-'+name.toLowerCase();try{t.value=localStorage.getItem(key)||''}catch{}const b=document.createElement('button');b.textContent='保存';b.onclick=()=>{try{localStorage.setItem(key,t.value);$('panel').hidden=true}catch{p.textContent='保存失败'}};div.append(p,t,b)}panel(title,div)}
function nearest(){let best=null,d=1.25;for(const o of mode==='out'?landmarks:roomActions){const a=Math.hypot(o.door.x-pos.x,o.door.z-pos.z);if(a<d){d=a;best=o}}return best}
function interact(){if(!artReady||!$('panel').hidden)return;const o=nearest();if(o){if(mode==='out')room(o.name);else o.fn()}else $('hint').textContent='请走近房门或家具再互动'}
$('close').onclick=()=>{$('panel').hidden=true};$('act').onclick=interact;$('overview').onclick=()=>{if(mode==='in'){roomView()}else overview()};$('follow').onclick=()=>{follow=!follow;$('follow').setAttribute('aria-pressed',String(follow));if(follow){ctl.target.set(pos.x,.65,pos.z);camera.position.set(pos.x+10,18,pos.z+22);camera.zoom=innerWidth<650?1.05:1.65;camera.updateProjectionMatrix();ctl.update()}};$('home').onclick=()=>{if(mode==='in')exitRoom();else{const h=landmarks.find(o=>o.name==='HOME');pos=h&&pass(h.door.x,h.door.z)?{...h.door}:{x:-5.3,z:1.3};route=[];arrival=null;overview()}};
function day(){scene.background=new THREE.Color(night?'#283d54':'#dfebeb');ocean.material.color.set(night?'#456882':'#bce0df');hemi.color.set(night?'#9ab7dc':'#fff5e7');hemi.intensity=night?.85:1.95;sun.color.set(night?'#a0bde8':'#fff0cf');sun.intensity=night?.25:2.15;lights.forEach(l=>l.intensity=night?6:0);$('night').textContent=night?'白天':'夜晚'}$('night').onclick=()=>{night=!night;day()};day();
addEventListener('keydown',e=>{if(!artReady||!$('panel').hidden)return;let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift'].includes(k)){e.preventDefault();keys.add(k);route=[];arrival=null}if(k==='e')interact()});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);route=[];arrival=null};b.onpointerup=b.onpointercancel=()=>keys.delete(k)}
const ray=new THREE.Raycaster(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);let down=null;renderer.domElement.addEventListener('pointerdown',e=>{if(artReady&&e.button===0)down={x:e.clientX,y:e.clientY}});renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){down=null;return}down=null;const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);if(mode==='out'){const hit=ray.intersectObjects(landmarks.map(o=>o.g),true)[0];if(hit){let o=landmarks.find(l=>{for(let g=hit.object;g;g=g.parent)if(g===l.g)return true;return false});if(o){plan(o.door.x,o.door.z,()=>{if(Math.hypot(o.door.x-pos.x,o.door.z-pos.z)<1.25)room(o.name)});return}}}const p=new THREE.Vector3();if(ray.ray.intersectPlane(groundPlane,p)){if(mode==='in'){const a=roomActions.find(o=>Math.hypot(o.door.x-p.x,o.door.z-p.z)<.65);if(a){plan(a.door.x,a.door.z,()=>{if(Math.hypot(a.door.x-pos.x,a.door.z-pos.z)<1.25)a.fn()});return}}plan(p.x,p.z)}});
function resize(){const a=innerWidth/innerHeight,s=innerWidth<600?12:13;camera.left=-s*a;camera.right=s*a;camera.top=s;camera.bottom=-s;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);resize();overview();let last=performance.now(),phase=0;
function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;const ox=pos.x,oz=pos.z,dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),dz=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup')),speed=keys.has('shift')?5.4:3.5;if(dx||dz){const f=new THREE.Vector3();camera.getWorldDirection(f);f.y=0;f.normalize();const right=new THREE.Vector3(-f.z,0,f.x);const v=right.multiplyScalar(dx).add(f.multiplyScalar(-dz)).normalize();step(v.x*speed*dt,v.z*speed*dt)}else if(route.length){const q=route[0],x=q.x-pos.x,z=q.z-pos.z,d=Math.hypot(x,z);if(d<.07){route.shift();if(!route.length&&arrival){const fn=arrival;arrival=null;fn()}}else{const l=Math.min(d,speed*dt);step(x/d*l,z/d*l);if(Math.hypot(pos.x-ox,pos.z-oz)<1e-5&&dt>0){route=[];arrival=null}}}
seaTex.offset.x=now*.000002;water.map.offset.y=now*.000012;water.map.offset.x=Math.sin(now*.00015)*.02;
const delta=Math.hypot(pos.x-ox,pos.z-oz);if(delta>.002){body.rotation.y=Math.atan2(pos.x-ox,pos.z-oz);phase+=delta*10}legs.forEach((o,i)=>o.rotation.x=delta>.002?Math.sin(phase+i*Math.PI)*.65:0);arms.forEach((o,i)=>o.rotation.x=delta>.002?-Math.sin(phase+i*Math.PI)*.45:0);if(avatarMixer){let role=delta>.002?(speed>4?'run':'walk'):'idle';if(role!==avatarState){avatarActions[avatarState]?.fadeOut(.18);avatarActions[role]?.reset().fadeIn(.18).play();avatarState=role}avatarMixer.update(dt)}
player.position.set(pos.x,mode==='out'&&Math.abs(pos.x-bx)<2.2&&Math.abs(pos.z-bridgeZ)<bridgeHalf?.24:.03,pos.z);ripples.forEach(({o,z,phase})=>{o.position.z=z+.25*Math.sin(now*.0007+phase);o.material.opacity=.23+.18*Math.sin(now*.0015+phase)});if(follow){const target=new THREE.Vector3(pos.x,0,pos.z),shift=target.sub(ctl.target).multiplyScalar(Math.min(1,dt*4));ctl.target.add(shift);camera.position.add(shift)}ctl.update();const n=nearest();$('act').textContent=n?n.name+' · E':'靠近后互动';$('act').disabled=!n||!artReady;const homeText=mode==='in'?'出门':'回家';if($('home').textContent!==homeText)$('home').textContent=homeText;$('follow').setAttribute('aria-pressed',String(follow));driftPetals(now,dt);if(!qaPaused)renderer.render(scene,camera);requestAnimationFrame(frame)}
let qaPaused=new URLSearchParams(location.search).has('review');
// Gentle ambient petals are instanced in a single draw call, with no collision impact.
const petalN=innerWidth<650?22:46,petalPos=new Float32Array(petalN*3),petalPh=[];
for(let i=0;i<petalN;i++){petalPos[i*3]=-14+rand()*20;petalPos[i*3+1]=.5+rand()*5;petalPos[i*3+2]=-10+rand()*20;petalPh.push(rand()*6.28)}
const petalG=new THREE.BufferGeometry();petalG.setAttribute('position',new THREE.BufferAttribute(petalPos,3));const petalC=document.createElement('canvas');petalC.width=petalC.height=32;const pc=petalC.getContext('2d');pc.fillStyle='#fff0ea';pc.beginPath();pc.ellipse(16,16,6,11,.55,0,Math.PI*2);pc.fill();const petalT=new THREE.CanvasTexture(petalC);petalT.colorSpace=THREE.SRGBColorSpace;const drift=new THREE.Points(petalG,new THREE.PointsMaterial({color:'#efbcc4',map:petalT,size:3.2,sizeAttenuation:false,transparent:true,opacity:.72,depthWrite:false,alphaTest:.06}));drift.frustumCulled=false;outside.add(drift);
function driftPetals(now,dt){drift.visible=!night&&mode==='out';if(!drift.visible)return;for(let i=0;i<petalN;i++){const k=i*3;petalPos[k]+=(.075+.045*Math.sin(now*.001+petalPh[i]))*dt;petalPos[k+1]-=(.09+.035*Math.cos(petalPh[i]))*dt;petalPos[k+2]+=.035*Math.sin(now*.0008+petalPh[i])*dt;if(petalPos[k+1]<.15)petalPos[k+1]=4.5;if(petalPos[k]>6)petalPos[k]=-14}petalG.attributes.position.needsUpdate=true}
window.__islandQA={pass,plan,capture(){qaPaused=true;renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png')},resume(){qaPaused=false},get furnitureCount(){return furniture.size},get roomActions(){return roomActions.slice()},get assetStatus(){return {...assetStatus}},get pos(){return {...pos}},get route(){return route.slice()},get mode(){return mode},landmarks,room,exitRoom,renderer};$('loading').textContent='正在加载独立3D美术模型…';requestAnimationFrame(frame);
// Actual CC0 authored geometry; assets live locally as binary data modules.
// Keep existing usable geometry until each imported asset is ready.
const loader=new GLTFLoader();
const loadModel=async name=>{try{const {default:url}=await import('./assets/'+name+'.js');const gltf=await loader.loadAsync(url);assetStatus[name]='loaded';return gltf}catch(e){assetStatus[name]='failed';console.warn('Model '+name,e);return null}};
function fitted(gltf,height){const source=gltf.scene.clone(true);source.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(source),sz=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());if(sz.y<.001)throw Error('empty model');const f=height/sz.y,holder=new THREE.Group();source.scale.multiplyScalar(f);source.position.add(new THREE.Vector3(-center.x*f,-b.min.y*f,-center.z*f));holder.add(source);source.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return holder}
function instantiate(gltf,placements){const result=[];for(const p of placements){const g=fitted(gltf,p.h);g.position.set(p.x,0,p.z);g.rotation.y=p.yaw??0;outside.add(g);result.push(g)}return result}


function batchScenery(){
 // Merge only static scenery, preserving independent landmark objects and collision records.
 const excluded=new Set([riverMesh,...landmarks.map(d=>d.g),...ripples.map(d=>d.o)]),groups=new Map();
 outside.updateMatrixWorld(true);
 function visit(o){
  if(excluded.has(o)||!o.visible)return;
  if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.visible&&o.geometry&&!Array.isArray(o.material)&&o.material&&!o.material.transparent&&!o.material.vertexColors&&!o.material.isShaderMaterial&&o.geometry.attributes.position){
   const m=o.material;
   const attrs=Object.keys(o.geometry.attributes).sort().join(',');
   const key=[m.customProgramCacheKey?.(),m.type,m.name,m.color?.getHexString(),m.map?.uuid,m.normalMap?.uuid,m.bumpMap?.uuid,m.roughnessMap?.uuid,m.metalnessMap?.uuid,m.roughness,m.metalness,m.side,m.alphaTest,m.emissive?.getHexString(),m.emissiveIntensity,m.opacity,o.castShadow,o.receiveShadow,attrs].join('|');
   if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);
  }
  for(const child of o.children)visit(child)
 }
 visit(outside);
 const inv=outside.matrixWorld.clone().invert();let reduced=0;
 for(const list of groups.values()){
  if(list.length<3)continue;
  const gs=[];
  for(const o of list){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));gs.push(g)}
  let merged=null;try{merged=mergeGeometries(gs,false)}catch(e){console.warn('static batch skipped',e)}
  gs.forEach(g=>g.dispose());if(!merged)continue;
  const mesh=new THREE.Mesh(merged,list[0].material);mesh.castShadow=list[0].castShadow;mesh.receiveShadow=list[0].receiveShadow;mesh.name='static-scenery-batch';outside.add(mesh);for(const o of list)o.visible=false;reduced+=list.length-1
 }
 return reduced;
}

async function upgradeArt(){
 const loadSet=async(urls,map)=>Promise.all(Object.entries(urls).map(async([name,url])=>{try{map.set(name,await loader.loadAsync(url));assetStatus[name]='loaded'}catch(e){assetStatus[name]='failed';console.warn('Model '+name,e)}}));
 const extras=['avatar','fountain-round-detail'];
 await Promise.all([loadSet(villageURLs,art),loadSet(gardenURLs,garden),loadSet(landscapeURLs,garden),loadSet(furnitureURLs,furniture),loadSet(decorURLs,furniture),...extras.map(async n=>{const m=await loadModel(n);if(m)art.set(n,m)})]);
 buildVillage();
 const reduced=batchScenery();console.info('Static scenery draw calls reduced',reduced);
 const avatar=art.get('avatar');if(avatar){const root=avatar.scene;root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root),sz=b.getSize(new THREE.Vector3()),cc=b.getCenter(new THREE.Vector3());if(sz.y>.001){const f=1.30/sz.y;root.scale.multiplyScalar(f);root.position.add(new THREE.Vector3(-cc.x*f,-b.min.y*f,-cc.z*f));root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});body.children.forEach(o=>o.visible=false);body.add(root);avatarRoot=root;avatarMixer=new THREE.AnimationMixer(root);for(const [role,pattern] of [['idle',/^Idle$/i],['walk',/^Walking_A$/i],['run',/^Running_A$/i]]){let clip=avatar.animations.find(a=>pattern.test(a.name));if(clip)avatarActions[role]=avatarMixer.clipAction(clip)}avatarActions.idle?.play();avatarState='idle'}}
 $('place').title=Object.entries(assetStatus).map(([k,v])=>k+': '+v).join(', ');
}
function furnitureAt(name,x,z,height,yaw=0,solid=true,base=0,cap=null){
 const asset=furniture.get(name);if(!asset)return null;
 const g=fitted(asset,height);g.rotation.y=yaw;g.position.set(x,base,z);inside.add(g);
 let bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3()),cc=bb.getCenter(new THREE.Vector3());
 if(cap){const f=Math.min(1,cap[0]/sz.x,cap[1]/sz.z);g.scale.multiplyScalar(f);bb=new THREE.Box3().setFromObject(g);sz=bb.getSize(new THREE.Vector3());cc=bb.getCenter(new THREE.Vector3())}
 if(solid)collider(cc.x,cc.z,sz.x*.93,sz.z*.93,roomObstacles);return {g,bb,sz}
}
function furnishRoom(name){
 // Replace the former placeholder furnishings with a coherent furnished cutaway.
 inside.clear();roomObstacles.length=0;roomActions.length=0;
 const warm=mat('#c09b78'), pale=mat('#cfad89'), trim=mat('#a68163'), wall=mat(({HOME:'#f3eadb',CAFÉ:'#f3e7d0',BANK:'#e8eadf',ARCHIVE:'#f1e4c9',STUDIO:'#efe4e6'})[name]||'#f2e7d2'), lower=mat(({HOME:'#a8bca7',CAFÉ:'#94b2a8',BANK:'#8ca1ad',ARCHIVE:'#b6a47d',STUDIO:'#c6a2b4'})[name]||'#a8bca7'), curtain=mat(name==='STUDIO'?'#e7c5cd':'#e9d2b4');
 box(inside,trim,[0,-.14,0],[8.14,.25,6.14],.07);
 for(let i=0;i<18;i++){const z=-2.84+i/3;for(let j=0;j<5;j++){const a=-4+j*1.8-(i%2)*.9,b=Math.min(4,a+1.8),l=Math.max(-4,a);if(b-l>.04)box(inside,(i+j)%5===0?pale:warm,[(b+l)/2,.006,z],[b-l-.018,.045,.32],.009)}}
 box(inside,wall,[0,1.22,-3],[8,2.44,.20]);box(inside,wall,[-4,1.22,0],[.20,2.44,6]);box(inside,lower,[0,.45,-2.87],[8,.9,.08]);box(inside,lower,[-3.87,.45,0],[.08,.9,6]);
 for(let i=0;i<17;i++)box(inside,trim,[-3.8+i*.47,.45,-2.81],[.026,.78,.025],.006);
 for(let i=0;i<12;i++)box(inside,trim,[-3.81,.45,-2.75+i*.49],[.025,.78,.025],.006);
 box(inside,trim,[0,.91,-2.78],[8,.07,.1]);box(inside,trim,[-3.78,.91,0],[.1,.07,6]);box(inside,trim,[0,2.45,-2.99],[8.15,.09,.25]);box(inside,trim,[-4,2.45,0],[.25,.09,6]);
 for(const x of [-2.15,1.85]){
  box(inside,trim,[x,1.65,-2.85],[1.6,1.22,.12],.045);
  box(inside,mat('#a9cbd0',.35),[x,1.65,-2.77],[1.42,1.04,.05]);
  for(const xx of [-.48,0,.48])box(inside,cream,[x+xx,1.65,-2.72],[.045,1.02,.045]);
  box(inside,cream,[x,1.65,-2.72],[1.42,.045,.045]);box(inside,trim,[x,1.04,-2.73],[1.76,.12,.28]);
  rod(inside,trim,[x-.95,2.31,-2.61],[x+.95,2.31,-2.61],.035);
  for(const side of [-1,1])for(let i=0;i<5;i++)box(inside,curtain,[x+side*(.66+i*.05),1.72,-2.60+(i%2)*.025],[.07,1.10,.075],.026)
 }
 const lampLight=new THREE.PointLight('#ffe5c8',2.2,8,2);lampLight.position.set(-2,2.2,-.7);inside.add(lampLight);
 function framedArt(x,y,z,side=false,variant=0){
  const c=document.createElement('canvas');c.width=192;c.height=224;const q=c.getContext('2d');q.fillStyle='#f8eed9';q.fillRect(0,0,192,224);
  const palettes=[['#799e8e','#d59aa9','#e7bb71'],['#7d9dad','#dab592','#8a9d76'],['#a48baf','#e5b6b4','#87aa8a']];const colors=palettes[variant%3];
  q.fillStyle='#e6d8ba';q.beginPath();q.ellipse(96,192,41,9,0,0,Math.PI*2);q.fill();q.fillStyle=colors[0];q.beginPath();q.moveTo(69,151);q.quadraticCurveTo(62,187,96,195);q.quadraticCurveTo(132,187,124,151);q.closePath();q.fill();
  for(let i=0;i<5;i++){let x=51+i*23,y=57+(i%3)*13;q.strokeStyle='#7b9878';q.lineWidth=3;q.beginPath();q.moveTo(96,155);q.quadraticCurveTo(x+9,118,x,y);q.stroke();q.fillStyle=colors[i%3];for(let k=0;k<5;k++){let a=k*6.283/5;q.beginPath();q.ellipse(x+Math.cos(a)*8,y+Math.sin(a)*8,6,9,a,0,6.283);q.fill()}q.fillStyle='#e8c77b';q.beginPath();q.arc(x,y,4,0,6.283);q.fill()}
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const g=new THREE.Group();g.position.set(x,y,z);if(side)g.rotation.y=Math.PI/2;inside.add(g);
  box(g,trim,[0,0,0],[.67,.79,.065],.025);const mesh=new THREE.Mesh(new THREE.PlaneGeometry(.57,.68),new THREE.MeshStandardMaterial({map:tex,roughness:1}));mesh.position.z=.036;g.add(mesh);
 }
 framedArt(-3.78,1.65,-.65,true,name==='STUDIO'?2:0);framedArt(-3.78,1.65,.27,true,1);framedArt(-.1,1.7,-2.84,false,2);
 function rug(x,z,diameter){const asset=furniture.get('ruground');if(!asset)return;const root=asset.scene.clone(true);const b=new THREE.Box3().setFromObject(root),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),f=diameter/Math.max(sz.x,sz.z);root.scale.multiplyScalar(f);root.position.set(x-c.x*f,.041-b.min.y*f,z-c.z*f);inside.add(root)}
 function actionAnchor(name,object,preferred,fn){let [x,z]=preferred;if(!pass(x,z,'in')){let found=false;for(let d=.15;d<=1.2&&!found;d+=.15)for(const [a,b] of [[0,1],[-1,0],[1,0],[0,-1],[-1,1],[1,1]])if(pass(x+a*d,z+b*d,'in')){x+=a*d;z+=b*d;found=true;break}}roomActions.push({name,door:{x,z},fn})}
 if(name==='HOME'){
  rug(-.7,.65,2.8);
  const bed=furnitureAt('beddouble',-2.55,-1.58,.83,0,true,0,[2,2.05]);if(!bed){box(inside,cream,[-2.55,.32,-1.58],[1.55,.6,2]);collider(-2.55,-1.58,1.55,2,roomObstacles)}
  const side=furnitureAt('sidetabledrawers',-1.1,-2.1,.62,0,true,0,[.65,.65]);if(side)furnitureAt('lamproundtable',-1.1,-2.12,.35,0,false,side.bb.max.y,[.25,.25]);
  const desk=furnitureAt('desk',2.2,-2.05,.83,0,true,0,[1.65,.8]);const top=desk?.bb.max.y??.83;
  if(!desk){box(inside,wood,[2.2,.4,-2.05],[1.5,.8,.7]);collider(2.2,-2.05,1.5,.7,roomObstacles)}
  const journal=new THREE.Group();inside.add(journal);journal.position.set(2.2,top+.025,-2.04);box(journal,mat('#8b6668'),[0,0,0],[.42,.055,.31],.025);box(journal,cream,[.012,.028,0],[.37,.026,.28],.01);box(journal,mat('#bb8e61'),[-.18,.049,0],[.024,.008,.28],.002);
  furnitureAt('laptop',2.53,-2.12,.22,0,false,top,[.43,.4]);furnitureAt('plantsmall2',1.68,-2.15,.21,0,false,top,[.22,.22]);furnitureAt('chaircushion',2.2,-.98,.76,Math.PI,true,0,[.54,.57]);const shelf=furnitureAt('bookcaseopen',3.31,-.43,1.65,-Math.PI/2,true,0,[.65,1.15]);if(shelf){for(let i=0;i<3;i++)furnitureAt('books',3.27,-.47,.20,-Math.PI/2,false,.32+i*.36,[.27,.35]);}
  const sofa=furnitureAt('loungesofa',-2.58,1.0,.86,Math.PI/2,true,0,[1.0,1.85]);furnitureAt('lamproundfloor',-3.17,2.05,1.48,0,true,0,[.48,.48]);if(sofa){furnitureAt('pillowblue',-2.74,.55,.22,Math.PI/2,false,.49,[.30,.31]);furnitureAt('pillow',-2.71,1.42,.22,Math.PI/2,false,.49,[.31,.30]);}const tea=furnitureAt('tablecoffee',-1.62,1.02,.38,Math.PI/2,true,0,[.62,.65]);if(tea)furnitureAt('books',-1.63,1.01,.12,0,false,tea.bb.max.y,[.30,.3]);
  furnitureAt('pottedplant',3.28,1.72,.7,0,true,0,[.48,.48]);
  actionAnchor('手帐桌',desk,[1.25,-1.05],note);
   actionAnchor('收藏记录',sofa,[-.72,.75],()=>localPanel('ARCHIVE','私人收藏记录'));
   actionAnchor('换装',shelf,[2.15,.25],()=>localPanel('STUDIO','角色试衣间'));
 }else if(name==='CAFÉ'){
  rug(0,.45,2.25);
  const bar=furnitureAt('kitchencabinet',0,-2.02,.98,0,true,0,[1.2,.82]);const bar2=furnitureAt('kitchencabinet',-1.05,-2.02,.98,0,true,0,[1.2,.82]);const bar3=furnitureAt('kitchencabinet',1.05,-2.02,.98,0,true,0,[1.2,.82]);
  box(inside,trim,[0,1.01,-2.02],[3.28,.09,.85],.03);collider(0,-2.02,3.28,.85,roomObstacles);
  furnitureAt('kitchencoffeemachine',.72,-2.02,.52,0,false,1.06,[.6,.6]);furnitureAt('kitchensink',-1.05,-2.02,.28,0,false,1.03,[.75,.65]);furnitureAt('kitchenfridgesmall',2.67,-2.13,1.06,0,true,0,[.78,.78]);furnitureAt('kitchencabinetupper',-.1,-2.55,.58,0,false,1.7,[1.2,.45]);
  furnitureAt('bookcaseopen',-3.26,-1.9,1.6,Math.PI/2,true,0,[.65,.8]);
  for(const x of [-2.1,2.1]){const t=furnitureAt('tableround',x,.65,.76,0,true,0,[.85,.85]);for(const z of [-.22,1.53])furnitureAt('chaircushion',x,z,.74,z<.65?0:Math.PI,true,0,[.55,.55]);if(t)furnitureAt('pottedplant',x,.65,.23,0,false,t.bb.max.y,[.25,.25])}
  furnitureAt('pottedplant',3.3,-2.04,.8,0,true,0,[.48,.48]);actionAnchor('茶馆吧台',bar,[0,-1.12],coffee)
 }else{
  rug(0,.55,2.5);const desk=furnitureAt('desk',.1,-1.85,.84,0,true,0,[1.8,.85]);furnitureAt('chaircushion',.1,-.84,.76,Math.PI,true,0,[.55,.55]);for(const x of [-2.6,2.65])furnitureAt('bookcaseopen',x,-2.1,1.65,0,true,0,[1.1,.65]);furnitureAt('loungesofa',-2.85,.7,.86,Math.PI/2,true,0,[.9,1.7]);furnitureAt('pottedplant',3.28,1.65,.7,0,true,0,[.48,.48]);furnitureAt('lamproundfloor',-3.25,1.9,1.5,0,true,0,[.45,.45]);
  const top=desk?.bb.max.y??.84;furnitureAt('lamproundtable',-.56,-1.91,.34,0,false,top,[.25,.25]);furnitureAt('books',.45,-1.85,.16,0,false,top,[.32,.35]);if(name==='BANK'){furnitureAt('bookcaseclosedwide',3.14,-.65,1.58,-Math.PI/2,true,0,[.64,1.18]);furnitureAt('laptop',.02,-1.9,.25,0,false,top,[.40,.4])}else if(name==='ARCHIVE'){for(const x of [-2.6,2.65])for(let j=0;j<3;j++)furnitureAt('books',x,-2.08,.20,0,false,.32+j*.36,[.44,.28]);const t=furnitureAt('tablecoffee',-1.57,.7,.38,0,true,0,[.63,.64]);if(t)furnitureAt('books',-1.57,.7,.14,0,false,t.bb.max.y,[.28,.30])}else{furnitureAt('coatrackstanding',3.15,-.8,1.55,0,true,0,[.45,.45]);furnitureAt('bathroommirror',-3.65,-.1,1.03,Math.PI/2,false,.86,[.25,.70]);}const title=name==='BANK'?'实验账本':name==='ARCHIVE'?'私人收藏记录':'角色试衣间';actionAnchor(title,desk,[1,-.9],()=>localPanel(name,title));
 }
 roomActions.push({name:'返回小岛',door:{x:0,z:2.45},fn:exitRoom});
 if(!pass(pos.x,pos.z,'in'))pos={x:0,z:2.3};
}
upgradeArt().catch(e=>console.warn('Art upgrade',e)).finally(()=>{artReady=true;$('loading').hidden=true;keys.clear();route=[];arrival=null;const home=landmarks.find(o=>o.name==='HOME');if(home&&pass(home.door.x,home.door.z)){pos={...home.door}}else if(!pass(pos.x,pos.z)){pos={x:-5.3,z:1.3}}});
