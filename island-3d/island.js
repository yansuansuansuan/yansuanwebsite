
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import furnitureURLs from './assets/furniture-v3.js';
import {house} from './models/crafted-architecture.js';
import {tree,lantern} from './models/crafted-props.js';
import {box,ell,rod,material,add} from './models/craft-forms.js';
const $=id=>document.getElementById(id), scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<650?1.25:1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;$('view').append(renderer.domElement);
const camera=new THREE.OrthographicCamera(-15,15,10,-10,.1,180);camera.position.set(24,22,30);
const ctl=new OrbitControls(camera,renderer.domElement);ctl.enableDamping=true;ctl.dampingFactor=.09;ctl.enablePan=true;ctl.minZoom=.6;ctl.maxZoom=3;ctl.minPolarAngle=.35;ctl.maxPolarAngle=1.22;ctl.target.set(0,0,0);ctl.update();
const hemi=new THREE.HemisphereLight('#f4f7e9','#829b86',1.55),sun=new THREE.DirectionalLight('#ffe0b0',2.65);sun.position.set(-17,28,14);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<650?1024:2048,innerWidth<650?1024:2048);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:75});sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;scene.add(hemi,sun);
const outside=new THREE.Group(),inside=new THREE.Group();scene.add(outside,inside);inside.visible=false;
const mat=(c,r=.85)=>material(c,r), grass=mat('#91b77a'), earth=mat('#94785d'), stone=mat('#c5b9a6'), wood=mat('#ab805e'), dark=mat('#655346'), cream=mat('#f3e6d2'), leaf=mat('#578561'), flower=mat('#d99aa4'), water=mat('#70b8ba',.28), pathMat=mat('#d7c5a6'), iron=mat('#536c66');water.metalness=.12;
let seed=7182;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const river=z=>8.4+1.2*Math.sin(z*.19), half=1.65, bridgeZ=2.6, bridgeHalf=1.05;

const terrainBounds={minX:-17,maxX:17,minZ:-12,maxZ:12};
const leftEdge=z=>-16.1+1.05*Math.sin(z*.36)+.75*Math.cos(z*.64)+Math.max(0,Math.abs(z)-9)*.4;
const rightEdge=z=>16.2+.66*Math.sin(z*.5)-Math.max(0,Math.abs(z)-9)*.38;
function paintTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.fillStyle=kind==='water'?'#92c6c4':'#dedbd0';q.fillRect(0,0,512,512);
 let seed=kind==='grass'?3881:kind==='water'?295:982;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 if(kind==='grass'){for(let i=0;i<320;i++){let x=r()*512,y=r()*512,rad=10+r()*45;const g=q.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,i%2?'#f4efdc55':'#849c7755');g.addColorStop(1,'#ffffff00');q.fillStyle=g;q.fillRect(x-rad,y-rad,2*rad,2*rad)}for(let i=0;i<6500;i++){q.fillStyle=i%3?'#a2b09430':'#ffffff40';let x=r()*512,y=r()*512;q.fillRect(x,y,1+r()*3,1+r()*4)}}
 else if(kind==='water'){for(let i=0;i<220;i++){q.strokeStyle=i%3?'#d1eeee65':'#488c9340';q.lineWidth=1+r()*2;let x=r()*512,y=r()*512,w=18+r()*75;q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+w*.3,y-3,x+w*.7,y+3,x+w,y);q.stroke()}}
 else {for(let i=0;i<4000;i++){let x=r()*512,y=r()*512;q.fillStyle=i%2?'#b9ab9140':'#ffffff50';q.fillRect(x,y,1+r()*3,1+r()*3)}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t
}
grass.map=paintTexture('grass');pathMat.map=paintTexture('path');water.map=paintTexture('water');
function worldUV(geo,scale=4){const p=geo.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(p.getX(i)/scale,p.getZ(i)/scale);geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))}

function strip(parent,fnA,fnB,y,matr){const vertices=[],ind=[];for(let i=0;i<=96;i++){let z=-12+i/4;vertices.push(fnA(z),y,z,fnB(z),y,z);if(i<96){let k=i*2;ind.push(k,k+2,k+1,k+1,k+2,k+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(ind);g.computeVertexNormals();worldUV(g,5);return add(parent,g,matr)}

strip(outside,leftEdge,z=>river(z)-half,0,grass);strip(outside,z=>river(z)+half,rightEdge,0,grass);const riverMesh=strip(outside,z=>river(z)-half,z=>river(z)+half,-.09,water);
function islandWall(fn,sign){const v=[],ix=[];for(let i=0;i<=96;i++){const z=-12+i*.25,x=fn(z);v.push(x,0,z,x-sign*.22,-.85,z);if(i<96){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const m=earth.clone();m.side=THREE.DoubleSide;add(outside,g,m)}
islandWall(leftEdge,-1);islandWall(rightEdge,1);islandWall(z=>river(z)-half,1);islandWall(z=>river(z)+half,-1);
for(const z of [-12,12]){for(const [a,b] of [[leftEdge(z),river(z)-half],[river(z)+half,rightEdge(z)]])box(outside,earth,[(a+b)/2,-.42,z], [b-a,.84,.12],.03)}

const ocean=add(scene,new THREE.PlaneGeometry(200,200),mat('#b7d4d2',.7),[0,-1.09,0]);ocean.rotation.x=-Math.PI/2;
const obstacles=[],landmarks=[],lights=[],roomObstacles=[],roomActions=[],furniture=new Map();
function collider(x,z,w,d,arr=obstacles){arr.push({x,z,w,d})}
function placeModel(study,x,z,scale=1,rot=0){const g=study.subject;g.removeFromParent();g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(scale);outside.add(g);return g}
function label(parent,txt,x,y,z,w=1.9){const cn=document.createElement('canvas');cn.width=512;cn.height=128;const ctx=cn.getContext('2d');ctx.fillStyle='#355e54';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#e6ce9f';ctx.lineWidth=12;ctx.strokeRect(8,8,496,112);ctx.font='bold 56px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f8e7c5';ctx.fillText(txt,256,66);const tex=new THREE.CanvasTexture(cn);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshStandardMaterial({map:tex,roughness:.85}));m.position.set(x,y,z);parent.add(m);return m}
function building(name,kind,x,z,s,roofColor){const g=placeModel(house(kind),x,z,s);const roofBase=new THREE.Color('#345b60');g.traverse(o=>{if(o.isMesh&&o.material?.color?.equals(roofBase)){o.material=o.material.clone();o.material.color.set(roofColor)}});const bounds=new THREE.Box3().setFromObject(g);const width=bounds.max.x-bounds.min.x,depth=bounds.max.z-bounds.min.z;collider((bounds.min.x+bounds.max.x)/2,(bounds.min.z+bounds.max.z)/2,width-.14,depth-.12);label(g,name,0,1.43,(kind==='hall'?1.7:.75)+.16,1.12);landmarks.push({name,g,door:{x,z:bounds.max.z+.45},kind});return g}

const homeBuilding=building('HOME','cottage',-8.7,-5.6,1.65,'#ad7465');
const cafeBuilding=building('CAFÉ','hall',.3,-4.4,1.42,'#56877e');
// A coherent cottage palette, contrasting porch materials and a real awning with fabric folds.
function porchDetails(g,kind){
 const d=kind==='hall'?1.7:.75, brass=mat('#a78d59',.5), frame=mat('#987454'), fabric=mat(kind==='hall'?'#c7d8b5':'#e5c3a8'), pale=mat('#f7e9ce');
 for(const x of [-.57,.57]){
  box(g,frame,[x,.31,d+.48],[.055,.49,.055],.009);
  box(g,brass,[x,.06,d+.48],[.13,.10,.13],.02);
 }
 if(kind==='hall'){
  for(let i=0;i<12;i++){let x=-.61+i*.111;const b=box(g,i%2?fabric:pale,[x,1.19,d+.49],[.109,.055,.65],.012);b.rotation.x=.17;const edge=box(g,i%2?fabric:pale,[x,1.08,d+.82],[.109,.18,.045],.018)}
  rod(g,frame,[-.69,1.13,d+.81],[.69,1.13,d+.81],.025)
 }
 for(const x of [-.64,.64]){
  const a=add(g,new THREE.CylinderGeometry(.09,.068,.15,14),mat('#bb9077'),[x,.18,d+.64]);
  for(let i=0;i<5;i++){const k=i*2.399;ell(g,leaf,[x+Math.cos(k)*.055,.31+Math.sin(k)*.045,d+.64+Math.sin(k)*.055],[.065,.035,.04])}
 }
}
porchDetails(homeBuilding,'cottage');porchDetails(cafeBuilding,'hall');
function contactTexture(){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),r=q.createRadialGradient(64,64,3,64,64,62);r.addColorStop(0,'#354b3560');r.addColorStop(.5,'#354b3530');r.addColorStop(1,'#354b3500');q.fillStyle=r;q.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const contactMap=contactTexture();
function shadeGround(x,z,w,d){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));o.rotation.x=-Math.PI/2;o.position.set(x,.018,z);outside.add(o)}
shadeGround(-8.7,-5.6,7.2,6.6);shadeGround(.3,-4.4,6.1,8.1);

function path(points,width){const cv=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,.035,z)));const vs=[],ix=[];for(let i=0;i<=96;i++){let p=cv.getPoint(i/96),t=cv.getTangent(i/96),n=new THREE.Vector3(-t.z,0,t.x).normalize().multiplyScalar(width/2);for(const a of [-1,1])vs.push(p.x+n.x*a,.035,p.z+n.z*a);if(i<96){let k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));geo.setIndex(ix.map((v,i,a)=>i%3===1?a[i+1]:i%3===2?a[i-1]:v));geo.computeVertexNormals();worldUV(geo,2.3);geo.computeBoundingSphere();add(outside,geo,pathMat);for(let i=0;i<=70;i++){const p=cv.getPoint(i/70),t=cv.getTangent(i/70),n=new THREE.Vector3(-t.z,0,t.x).normalize();for(let a of [-1,1]){let b=box(outside,stone,[p.x+n.x*width*.5*a,.055,p.z+n.z*width*.5*a],[.22,.11,.31],.035);b.rotation.y=Math.atan2(t.x,t.z)}}}
path([[-15,4],[-10,1],[-5,1.4],[0,1.1],[4,2.6],[river(bridgeZ)-half-.1,bridgeZ]],2.1);
path([[-8.7,-2.7],[-8.7,-.8],[-9.2,1.1]],1.3);path([[.3,-.9],[.2,.1],[0,1.1]],1.3);path([[river(bridgeZ)+half+.1,bridgeZ],[13,2.9],[15,6],[14,10]],1.7);path([[-4,1.4],[-4.5,5],[-2,8],[3,9]],1.25);
const bx=river(bridgeZ);for(let i=0;i<18;i++){const x=bx-2.1+i*.247;box(outside,wood,[x,.13,bridgeZ],[.235,.22,2.12],.03)}for(let s of [-1,1]){for(let i=0;i<5;i++){const x=bx-2+i;box(outside,dark,[x,.55,bridgeZ+s*1.08],[.15,.9,.15],.025);box(outside,cream,[x,1.01,bridgeZ+s*1.08],[.21,.09,.21],.02)}box(outside,dark,[bx,.82,bridgeZ+s*1.08],[4.3,.12,.12]);box(outside,wood,[bx,.38,bridgeZ+s*1.08],[4.25,.09,.10])}
const treeModel=tree().subject;treeModel.removeFromParent();const oldTrees=[];for(const [x,z,s] of [[-14,-8,1.7],[-11,-10,1.6],[-5,-9,1.8],[-3,-11,1.4],[4,-9,1.7],[6,-5,1.4],[-15,1,1.7],[-13,8,1.7],[-7,10,1.8],[2,11,1.6],[5,7,1.4],[14,-9,1.6],[15,-4,1.4],[15,10,1.6],[12,8,1.35]]){const g=treeModel.clone(true);g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=rand()*6.28;outside.add(g);oldTrees.push({g,x,z,s});collider(x,z,.65,.65)}
function bed(x,z,w,d){shadeGround(x,z,w+.65,d+.55);box(outside,stone,[x,.15,z],[w,.3,d],.1);box(outside,earth,[x,.31,z],[w-.16,.035,d-.16],.06);for(let i=0;i<Math.floor(w*d*12);i++){const a=x+(rand()-.5)*(w-.24),b=z+(rand()-.5)*(d-.24),h=.17+rand()*.13;rod(outside,leaf,[a,.32,b],[a,.32+h,b],.014);ell(outside,i%3===0?cream:flower,[a,.34+h,b],[.07,.055,.07])}collider(x,z,w,d)}
bed(-10,-2.1,1.4,.65);bed(-7.2,-2.1,1.2,.65);bed(-2.5,-2,1.1,.7);bed(3,-2,1.2,.75);bed(-7,5,2.2,1);bed(4.6,5.2,1.5,.8);
function gardenFence(x,z,length,rot=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;outside.add(g);const fenceMat=mat('#b5a58b');for(let i=0;i<=Math.ceil(length/.64);i++){const px=-length/2+i*length/Math.ceil(length/.64);box(g,fenceMat,[px,.38,0],[.09,.76,.09],.013);box(g,cream,[px,.77,0],[.13,.06,.13],.014)}for(const y of [.25,.57])box(g,fenceMat,[0,y,0],[length,.09,.08],.009);collider(x,z,Math.abs(Math.cos(rot))*length+.1,Math.abs(Math.sin(rot))*length+.1)}
gardenFence(-12,-5.5,3.2,Math.PI/2);gardenFence(-10.6,-8.15,2.6);gardenFence(-6.6,-8.15,2.1);gardenFence(4.9,-3.25,2.4,Math.PI/2);
function grassTufts(){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([-.045,0,0,.045,0,0,.035,.19,.02,-.045,0,0,.035,.19,.02,-.018,.10,.012],3));geo.computeVertexNormals();const m=new THREE.MeshStandardMaterial({color:'#739a61',roughness:1,side:THREE.DoubleSide});const max=380,im=new THREE.InstancedMesh(geo,m,max),dummy=new THREE.Object3D();let k=0;const clusters=[[-13,-8,1.6],[-6.5,-9,1.4],[-12,7,1.8],[-8.5,8.5,1.4],[4.3,8,1.4],[14,-6,1.6],[14,9,1.3]];for(let i=0;i<max;i++){const [cx,cz,rad]=clusters[i%clusters.length],a=rand()*6.283,r=rad*Math.sqrt(rand()),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(z<-11.4||z>11.4||x<leftEdge(z)+.2||x>rightEdge(z)-.2||Math.abs(x-river(z))<half+.4||obstacles.some(o=>Math.abs(x-o.x)<o.w/2+.18&&Math.abs(z-o.z)<o.d/2+.18))continue;dummy.position.set(x,.01,z);dummy.rotation.set(0,rand()*6.283,0);dummy.scale.setScalar(.7+rand()*.7);dummy.updateMatrix();im.setMatrixAt(k,dummy.matrix);im.setColorAt(k,new THREE.Color().setHSL(.22+rand()*.04,.22,.75+rand()*.18));k++}im.count=k;im.instanceMatrix.needsUpdate=true;outside.add(im)}
grassTufts();

function bench(parent,x,z){for(let i=0;i<3;i++)box(parent,wood,[x,.48,z-.22+i*.18],[1.45,.09,.15]);for(let i=0;i<3;i++)box(parent,wood,[x,.8+i*.13,z-.3],[1.45,.11,.09]);for(const a of [-.55,.55]){box(parent,iron,[x+a,.23,z],[.09,.46,.53]);box(parent,iron,[x+a,.78,z-.28],[.08,.62,.08])}}
bench(outside,-6.7,5.9);collider(-6.7,5.9,1.55,.65);bench(outside,13,6.5);collider(13,6.5,1.55,.65);
function lamp(x,z){rod(outside,iron,[x,.08,z],[x,2.1,z],.055);const s=lantern().subject;s.removeFromParent();s.position.set(x,1.85,z);s.scale.setScalar(.36);outside.add(s);const l=new THREE.PointLight('#ffc879',0,6,2);l.position.set(x,2.05,z);outside.add(l);lights.push(l);collider(x,z,.22,.22)}
for(const [x,z] of [[-10,2.6],[-4,2.8],[3.7,3.8],[bx-2.25,bridgeZ-1.4],[bx+2.25,bridgeZ+1.4],[13,5]])lamp(x,z);
const rippleMat=new THREE.MeshBasicMaterial({color:'#d5f1e6',transparent:true,opacity:.45,depthWrite:false});const ripples=[];for(let i=0;i<25;i++){let z=-11+rand()*22;let o=add(outside,new THREE.PlaneGeometry(.18+rand()*.42,.025),rippleMat.clone(),[river(z)+(rand()-.5)*2.5,-.075,z]);o.rotation.x=-Math.PI/2;ripples.push({o,z,phase:rand()*6.28})}
for(let i=0;i<90;i++){let z=-11.8+i*.263;for(let s of [-1,1]){let x=river(z)+s*(half+.12);if(Math.abs(z-bridgeZ)<1.6)continue;const r=ell(outside,stone,[x,.03,z],[.17+rand()*.1,.12+rand()*.1,.18]);r.rotation.y=rand()*6.28}}
function table(parent,x,z){add(parent,new THREE.CylinderGeometry(.44,.44,.09,24),wood,[x,.65,z]);rod(parent,dark,[x,.08,z],[x,.61,z],.065);for(const a of [-1,1]){box(parent,cream,[x+a*.72,.34,z],[.4,.09,.4]);for(const i of [-1,1])for(const j of [-1,1])rod(parent,dark,[x+a*.72+i*.14,.05,z+j*.14],[x+a*.72+i*.14,.3,z+j*.14],.024);box(parent,wood,[x+a*.92,.58,z],[.07,.45,.4])}add(parent,new THREE.CylinderGeometry(.09,.08,.12,16),cream,[x,.77,z]);}
box(outside,stone,[3.9,.045,-.8],[3.8,.09,3.1],.18);table(outside,4,-1);collider(4,-1,2.1,.95);rod(outside,wood,[4,.1,-1],[4,2.4,-1],.035);add(outside,new THREE.ConeGeometry(1.12,.42,12),mat('#e8c2ad'),[4,2.25,-1]);
const player=new THREE.Group(),body=new THREE.Group();player.add(body);scene.add(player);const skin=mat('#ebbd91'),hair=mat('#765445'),shirt=mat('#a69bb9'),pants=mat('#5c6a73');ell(body,shirt,[0,.5,0],[.22,.28,.14]);ell(body,hair,[0,.94,0],[.26,.28,.23]);ell(body,skin,[0,.92,.10],[.208,.22,.18]);for(const x of [-.074,.074])ell(body,iron,[x,.95,.255],[.016,.025,.012]);const legs=[],arms=[];for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(s*.1,.35,0);body.add(leg);ell(leg,pants,[0,-.13,0],[.08,.17,.08]);ell(leg,dark,[0,-.29,.04],[.09,.065,.13]);legs.push(leg);const arm=new THREE.Group();arm.position.set(s*.25,.58,0);body.add(arm);ell(arm,shirt,[0,-.1,0],[.065,.13,.065]);ell(arm,skin,[0,-.23,0],[.055,.07,.055]);arms.push(arm)}
let artReady=false,avatarMixer=null,avatarActions={},avatarState=null,avatarRoot=null,assetStatus={};
let pos={x:-5.3,z:1.3},mode='out',route=[],moving=false,night=false,follow=false,arrival=null,active=null;const keys=new Set();const radius=.24;
function pass(x,z,which=mode){if(which==='out'){if(z<-11.6||z>11.6||x<leftEdge(z)+radius||x>rightEdge(z)-radius)return false;const r=river(z);if(Math.abs(x-r)<half+radius&&Math.abs(z-bridgeZ)>bridgeHalf-radius)return false}else if(x<-3.65||x>3.65||z<-2.55||z>2.55)return false;return !(which==='out'?obstacles:roomObstacles).some(o=>Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius)}
function step(dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));for(let i=0;i<n;i++){if(pass(pos.x+dx/n,pos.z))pos.x+=dx/n;if(pass(pos.x,pos.z+dz/n))pos.z+=dz/n}}
function plan(x,z,done=null){route=[];arrival=null;const h=.35,min=mode==='out'?-17:-4,max=mode==='out'?17:4,mz=mode==='out'?-12:-3,mz2=-mz;const nx=Math.ceil((max-min)/h),nz=Math.ceil((mz2-mz)/h),N=nx*nz,coords=i=>({x:min+(i%nx+.5)*h,z:mz+(Math.floor(i/nx)+.5)*h});let start=-1,sd=1e9;const swept=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.10));for(let j=1;j<=n;j++)if(!pass(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false;return true};for(let i=0;i<N;i++){const p=coords(i),d=Math.hypot(p.x-pos.x,p.z-pos.z);if(d<sd&&pass(p.x,p.z)&&swept(pos,p)){sd=d;start=i}}if(start<0)return false;const prev=new Int32Array(N);prev.fill(-2);prev[start]=-1;const queue=[start];let best=start,bd=1e9;for(let k=0;k<queue.length;k++){const i=queue[k],p=coords(i),d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best=i}if(d<h*.7)break;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){let u=i%nx+a,v=Math.floor(i/nx)+b,j=v*nx+u;if(u<0||u>=nx||v<0||v>=nz||prev[j]!==-2)continue;let q=coords(j);if(!pass(q.x,q.z)||!swept(p,q))continue;prev[j]=i;queue.push(j)}}if(done&&bd>.8)return false;for(let i=best;i!==-1;i=prev[i])route.unshift(coords(i));arrival=done;return true}
function oldRoom(name){active=name;mode='in';outside.visible=false;inside.visible=true;inside.clear();roomActions.length=0;roomObstacles.length=0;pos={x:0,z:2};route=[];arrival=null;box(inside,wood,[0,-.1,0],[8,.2,6]);for(let i=0;i<10;i++)for(let j=0;j<8;j++){box(inside,i%2?wood:mat('#b99573'),[-3.6+j*1.03,.006,-2.75+i*.6],[1.01,.024,.585],.01)}box(inside,cream,[0,1.1,-3],[8,2.2,.2]);box(inside,cream,[-4,1.1,0],[.2,2.2,6]);for(let x of [-2,2]){box(inside,wood,[x,1.3,-2.86],[1.4,1.1,.1]);box(inside,mat('#aed4d5',.3),[x,1.3,-2.79],[1.22,.94,.06]);box(inside,cream,[x,1.3,-2.73],[.06,.94,.04]);box(inside,cream,[x,1.3,-2.73],[1.22,.06,.04])}
if(name==='HOME'){box(inside,cream,[-2,.33,-1.55],[1.55,.55,2.1]);box(inside,shirt,[-2,.67,-1.4],[1.5,.16,1.65]);box(inside,cream,[-2,.78,-2.04],[1.18,.18,.44]);collider(-2,-1.55,1.55,2.1,roomObstacles);box(inside,wood,[2,.74,-1.65],[1.6,.12,.85]);for(let x of [1.35,2.65])for(let z of [-1.95,-1.35])rod(inside,dark,[x,.05,z],[x,.68,z],.055);box(inside,cream,[2,.83,-1.55],[.48,.045,.33]);collider(2,-1.65,1.6,.85,roomObstacles);roomActions.push({name:'手帐桌',door:{x:2,z:-.85},fn:note})}else{box(inside,wood,[0,.65,-1.8],[3.7,1.3,.75]);box(inside,cream,[0,1.34,-1.8],[3.9,.11,.92]);collider(0,-1.8,3.9,.92,roomObstacles);table(inside,-2.3,.3);collider(-2.3,.3,2.1,.95,roomObstacles);table(inside,2.3,.3);collider(2.3,.3,2.1,.95,roomObstacles);roomActions.push({name:'咖啡吧台',door:{x:0,z:-.95},fn:coffee})}
roomActions.push({name:'返回小岛',door:{x:0,z:2.45},fn:exitRoom});$('place').textContent=name==='HOME'?'私人住宅':'河畔咖啡馆';camera.position.set(9,10,12);ctl.target.set(0,0,0);camera.zoom=2.35;camera.updateProjectionMatrix();ctl.update();follow=false}
function room(name){if(furniture.size===0){oldRoom(name);return}active=name;mode='in';outside.visible=false;inside.visible=true;pos={x:0,z:2};route=[];arrival=null;furnishRoom(name);$('place').textContent=name==='HOME'?'私人住宅':'河畔咖啡馆';roomView();}
function roomView(){camera.position.set(9,10,12);ctl.target.set(0,.42,0);camera.zoom=innerWidth<650?1.8:2.95;camera.updateProjectionMatrix();ctl.update();follow=false}
function exitRoom(){const b=landmarks.find(o=>o.name===active);mode='out';inside.visible=false;outside.visible=true;pos=b?{...b.door}:{x:-5.3,z:1.3};if(!pass(pos.x,pos.z))pos={x:-5.3,z:1.3};route=[];arrival=null;active=null;$('place').textContent='林间河畔';overview()}
function overview(){camera.position.set(19,18,27);ctl.target.set(-3.1,0,-.3);camera.zoom=innerWidth<650?.82:1.25;camera.updateProjectionMatrix();ctl.update();follow=false}
function panel(title,content){$('panelTitle').textContent=title;$('panelBody').replaceChildren(content);$('panel').hidden=false;keys.clear();route=[];arrival=null}
function note(){const div=document.createElement('div'),p=document.createElement('p');p.textContent='独立实验便签，暂不改动正式手帐。';const ta=document.createElement('textarea');try{ta.value=localStorage.getItem('huaxi-3d-note-v1')||''}catch{}const b=document.createElement('button');b.textContent='保存';b.onclick=()=>{try{localStorage.setItem('huaxi-3d-note-v1',ta.value);$('panel').hidden=true}catch{p.textContent='保存失败'}};div.append(p,ta,b);panel('手帐桌',div)}
function coffee(){const div=document.createElement('div');for(const n of ['红茶','咖啡','热牛奶']){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{$('panel').hidden=true;$('hint').textContent='你点了一杯'+n+'（虚拟饮品）'};div.append(b)}panel('今日饮品',div)}
function nearest(){let best=null,d=1.25;for(const o of mode==='out'?landmarks:roomActions){const a=Math.hypot(o.door.x-pos.x,o.door.z-pos.z);if(a<d){d=a;best=o}}return best}
function interact(){if(!artReady)return;const o=nearest();if(o){if(mode==='out')room(o.name);else o.fn()}else $('hint').textContent='请走近房门或家具再互动'}
$('close').onclick=()=>{$('panel').hidden=true};$('act').onclick=interact;$('overview').onclick=()=>{if(mode==='in'){roomView()}else overview()};$('follow').onclick=()=>{follow=!follow};$('home').onclick=()=>{if(mode==='in')exitRoom();else{pos={x:-5.3,z:1.3};route=[];arrival=null;overview()}};
function day(){scene.background=new THREE.Color(night?'#253c51':'#d5e5dc');hemi.color.set(night?'#8aaccd':'#fff3d4');hemi.intensity=night?.65:1.55;sun.color.set(night?'#99b6e1':'#ffe1b0');sun.intensity=night?.20:2.65;lights.forEach(l=>l.intensity=night?6:0);$('night').textContent=night?'白天':'夜晚'}$('night').onclick=()=>{night=!night;day()};day();
addEventListener('keydown',e=>{if(!artReady||!$('panel').hidden)return;let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift'].includes(k)){e.preventDefault();keys.add(k);route=[];arrival=null}if(k==='e')interact()});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);route=[];arrival=null};b.onpointerup=b.onpointercancel=()=>keys.delete(k)}
const ray=new THREE.Raycaster(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);let down=null;renderer.domElement.addEventListener('pointerdown',e=>{if(artReady&&e.button===0)down={x:e.clientX,y:e.clientY}});renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){down=null;return}down=null;const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);if(mode==='out'){const hit=ray.intersectObjects(landmarks.map(o=>o.g),true)[0];if(hit){let o=landmarks.find(l=>{for(let g=hit.object;g;g=g.parent)if(g===l.g)return true;return false});if(o){plan(o.door.x,o.door.z,()=>{if(Math.hypot(o.door.x-pos.x,o.door.z-pos.z)<1.25)room(o.name)});return}}}const p=new THREE.Vector3();if(ray.ray.intersectPlane(groundPlane,p))plan(p.x,p.z)});
function resize(){const a=innerWidth/innerHeight,s=innerWidth<600?12:13;camera.left=-s*a;camera.right=s*a;camera.top=s;camera.bottom=-s;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);resize();overview();let last=performance.now(),phase=0;
function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;const ox=pos.x,oz=pos.z,dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),dz=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup')),speed=keys.has('shift')?5.4:3.5;if(dx||dz){const f=new THREE.Vector3();camera.getWorldDirection(f);f.y=0;f.normalize();const right=new THREE.Vector3(-f.z,0,f.x);const v=right.multiplyScalar(dx).add(f.multiplyScalar(-dz)).normalize();step(v.x*speed*dt,v.z*speed*dt)}else if(route.length){const q=route[0],x=q.x-pos.x,z=q.z-pos.z,d=Math.hypot(x,z);if(d<.07){route.shift();if(!route.length&&arrival){const fn=arrival;arrival=null;fn()}}else{const l=Math.min(d,speed*dt);step(x/d*l,z/d*l);if(Math.hypot(pos.x-ox,pos.z-oz)<1e-5&&dt>0){route=[];arrival=null}}}
water.map.offset.y=now*.000012;water.map.offset.x=Math.sin(now*.00015)*.02;
const delta=Math.hypot(pos.x-ox,pos.z-oz);if(delta>.002){body.rotation.y=Math.atan2(pos.x-ox,pos.z-oz);phase+=delta*10}legs.forEach((o,i)=>o.rotation.x=delta>.002?Math.sin(phase+i*Math.PI)*.65:0);arms.forEach((o,i)=>o.rotation.x=delta>.002?-Math.sin(phase+i*Math.PI)*.45:0);if(avatarMixer){let role=delta>.002?(speed>4?'run':'walk'):'idle';if(role!==avatarState){avatarActions[avatarState]?.fadeOut(.18);avatarActions[role]?.reset().fadeIn(.18).play();avatarState=role}avatarMixer.update(dt)}
player.position.set(pos.x,mode==='out'&&Math.abs(pos.x-bx)<2.2&&Math.abs(pos.z-bridgeZ)<bridgeHalf?.24:.03,pos.z);ripples.forEach(({o,z,phase})=>{o.position.z=z+.25*Math.sin(now*.0007+phase);o.material.opacity=.23+.18*Math.sin(now*.0015+phase)});if(follow){const target=new THREE.Vector3(pos.x,0,pos.z),shift=target.sub(ctl.target).multiplyScalar(Math.min(1,dt*4));ctl.target.add(shift);camera.position.add(shift)}ctl.update();const n=nearest();$('act').textContent=n?n.name+' · E':'互动 E';renderer.render(scene,camera);requestAnimationFrame(frame)}
window.__islandQA={pass,plan,get furnitureCount(){return furniture.size},get roomActions(){return roomActions.slice()},get assetStatus(){return {...assetStatus}},get pos(){return {...pos}},get route(){return route.slice()},get mode(){return mode},landmarks,room,exitRoom,renderer};$('loading').textContent='正在加载独立3D美术模型…';requestAnimationFrame(frame);
// Actual CC0 authored geometry; assets live locally as binary data modules.
// Keep existing usable geometry until each imported asset is ready.
const loader=new GLTFLoader();
const loadModel=async name=>{try{const {default:url}=await import('./assets/'+name+'.js');const gltf=await loader.loadAsync(url);assetStatus[name]='loaded';return gltf}catch(e){assetStatus[name]='failed';console.warn('Model '+name,e);return null}};
function fitted(gltf,height){const source=gltf.scene.clone(true);source.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(source),sz=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());if(sz.y<.001)throw Error('empty model');const f=height/sz.y,holder=new THREE.Group();source.scale.multiplyScalar(f);source.position.add(new THREE.Vector3(-center.x*f,-b.min.y*f,-center.z*f));holder.add(source);source.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return holder}
function instantiate(gltf,placements){const result=[];for(const p of placements){const g=fitted(gltf,p.h);g.position.set(p.x,0,p.z);g.rotation.y=p.yaw??0;outside.add(g);result.push(g)}return result}
async function upgradeArt(){
  await Promise.all(Object.entries(furnitureURLs).map(async ([name,url])=>{try{furniture.set(name,await loader.loadAsync(url));assetStatus[name]='loaded'}catch(e){assetStatus[name]='failed';console.warn('Furniture '+name,e)}}));
  const [treeA,treeB,bush,avatar,stall,fountain,seat]=await Promise.all(['tree1','tree3','bush','avatar','stall-green','fountain-round-detail','stall-bench'].map(loadModel));
  oldTrees.forEach((o,i)=>{const art=i%3===0?treeB||treeA:treeA||treeB;if(!art)return;const g=fitted(art,3.4+o.s*.85);g.position.set(o.x,0,o.z);g.rotation.y=o.g.rotation.y;outside.add(g);o.g.removeFromParent()});
  // Small garden groups are outside the paved routes and building approaches.
  if(bush){const pts=[[-12.6,-6.4],[-11.6,-7.3],[-5.4,-7],[-4.4,-7.2],[2.9,-7.5],[4.7,-6.4],[-13.4,6],[-11.3,7.3],[-8.8,8.7],[1.2,10.4],[3.4,10.1],[5.2,8.5],[12.1,-8.1],[14,-7.6],[15.5,7.8],[11.8,9.8]];for(let i=0;i<pts.length;i++){const [x,z]=pts[i];if(!pass(x,z,'out')||x<leftEdge(z)+.65||x>rightEdge(z)-.65)continue;const g=fitted(bush,.65+(i%3)*.13);g.position.set(x,0,z);g.rotation.y=i*1.91;outside.add(g);const bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3());collider(x,z,sz.x*.8,sz.z*.8)}}
  // Build a separate pocket plaza instead of placing a fountain on the main street.
  function plazaProp(model,x,z,h,yaw=0){if(!model)return null;const g=fitted(model,h);g.position.set(x,0,z);g.rotation.y=yaw;outside.add(g);const bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3()),cc=bb.getCenter(new THREE.Vector3());collider(cc.x,cc.z,sz.x*.85,sz.z*.85);return g}
  if(fountain){const pad=add(outside,new THREE.CylinderGeometry(2.15,2.15,.08,48),stone,[-1.2,.035,6.0]);plazaProp(fountain,-1.2,6.0,1.2)}
  if(stall)plazaProp(stall,-11.4,3.9,2.15,.25);
  if(seat)plazaProp(seat,1.2,6.8,.67,-.5);
  if(avatar){const root=avatar.scene;root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root),sz=b.getSize(new THREE.Vector3()),cc=b.getCenter(new THREE.Vector3());if(sz.y>.001){const f=1.22/sz.y;root.scale.multiplyScalar(f);root.position.add(new THREE.Vector3(-cc.x*f,-b.min.y*f,-cc.z*f));root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});body.children.forEach(o=>o.visible=false);body.add(root);avatarRoot=root;avatarMixer=new THREE.AnimationMixer(root);for(const [role,pattern] of [['idle',/^Idle$/i],['walk',/^Walking_A$/i],['run',/^Running_A$/i]]){let clip=avatar.animations.find(a=>pattern.test(a.name));if(clip)avatarActions[role]=avatarMixer.clipAction(clip)}avatarActions.idle?.play();avatarState='idle'}}
  if(furniture.has('pottedplant')){for(const [x,z,h] of [[-10.1,-2.8,.62],[-7.3,-2.8,.62],[-.85,-.75,.55],[1.5,-.75,.55],[3,-1.9,.5],[5,-1.8,.5]]){if(pass(x,z,'out'))plazaProp(furniture.get('pottedplant'),x,z,h)}}
  // Show an explicit load result rather than pretending failed downloads are present.
  $('place').title='独立模型：'+Object.entries(assetStatus).map(([k,v])=>k+': '+v).join(', ');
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
 const warm=mat('#bf9b78'), pale=mat('#d9ba96'), trim=mat('#9c765b'), wall=mat(name==='HOME'?'#f2e7d2':'#e4e4d1'), lower=mat(name==='HOME'?'#a8bca7':'#88a9a1'), curtain=mat('#e9d2b4');
 box(inside,trim,[0,-.14,0],[8.14,.25,6.14],.07);
 for(let i=0;i<12;i++)for(let j=0;j<8;j++){const x=-3.5+j,z=-2.75+i*.5;box(inside,(i+j)%4===0?pale:warm,[x,.006,z],[.985,.045,.485],.015)}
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
 const lampLight=new THREE.PointLight('#ffd7a0',4.2,8,2);lampLight.position.set(-2,2.2,-.7);inside.add(lampLight);
 function rug(x,z,diameter){const asset=furniture.get('ruground');if(!asset)return;const root=asset.scene.clone(true);const b=new THREE.Box3().setFromObject(root),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),f=diameter/Math.max(sz.x,sz.z);root.scale.multiplyScalar(f);root.position.set(x-c.x*f,.041-b.min.y*f,z-c.z*f);inside.add(root)}
 function actionAnchor(name,object,preferred,fn){let [x,z]=preferred;if(!pass(x,z,'in')){let found=false;for(let d=.15;d<=1.2&&!found;d+=.15)for(const [a,b] of [[0,1],[-1,0],[1,0],[0,-1],[-1,1],[1,1]])if(pass(x+a*d,z+b*d,'in')){x+=a*d;z+=b*d;found=true;break}}roomActions.push({name,door:{x,z},fn})}
 if(name==='HOME'){
  rug(-.7,.65,2.8);
  const bed=furnitureAt('beddouble',-2.55,-1.58,.83,0,true,0,[2,2.05]);if(!bed){box(inside,cream,[-2.55,.32,-1.58],[1.55,.6,2]);collider(-2.55,-1.58,1.55,2,roomObstacles)}
  furnitureAt('sidetabledrawers',-1.1,-2.1,.62,0,true,0,[.65,.65]);
  const desk=furnitureAt('desk',2.2,-2.05,.83,0,true,0,[1.65,.8]);const top=desk?.bb.max.y??.83;
  if(!desk){box(inside,wood,[2.2,.4,-2.05],[1.5,.8,.7]);collider(2.2,-2.05,1.5,.7,roomObstacles)}
  const journal=new THREE.Group();inside.add(journal);journal.position.set(2.2,top+.025,-2.04);box(journal,mat('#8b6668'),[0,0,0],[.42,.055,.31],.025);box(journal,cream,[.012,.028,0],[.37,.026,.28],.01);box(journal,mat('#bb8e61'),[-.18,.049,0],[.024,.008,.28],.002);
  furnitureAt('chaircushion',2.2,-.98,.76,Math.PI,true,0,[.54,.57]);furnitureAt('bookcaseopen',3.31,-.43,1.65,-Math.PI/2,true,0,[.65,1.15]);
  furnitureAt('loungesofa',-2.58,1.0,.86,Math.PI/2,true,0,[1.0,1.85]);furnitureAt('lamproundfloor',-3.17,2.05,1.48,0,true,0,[.48,.48]);
  furnitureAt('pottedplant',3.28,1.72,.7,0,true,0,[.48,.48]);
  actionAnchor('手帐桌',desk,[1.25,-1.05],note);
 }else{
  rug(0,.45,2.25);
  const bar=furnitureAt('kitchencabinet',0,-2.02,.98,0,true,0,[1.2,.82]);const bar2=furnitureAt('kitchencabinet',-1.05,-2.02,.98,0,true,0,[1.2,.82]);const bar3=furnitureAt('kitchencabinet',1.05,-2.02,.98,0,true,0,[1.2,.82]);
  box(inside,trim,[0,1.01,-2.02],[3.28,.09,.85],.03);collider(0,-2.02,3.28,.85,roomObstacles);
  furnitureAt('kitchencoffeemachine',.72,-2.02,.52,0,false,1.06,[.6,.6]);
  furnitureAt('bookcaseopen',-3.26,-1.9,1.6,Math.PI/2,true,0,[.65,.8]);
  for(const x of [-2.1,2.1]){const t=furnitureAt('tableround',x,.65,.76,0,true,0,[.85,.85]);for(const z of [-.22,1.53])furnitureAt('chaircushion',x,z,.74,z<.65?0:Math.PI,true,0,[.55,.55]);if(t)furnitureAt('pottedplant',x,.65,.23,0,false,t.bb.max.y,[.25,.25])}
  furnitureAt('pottedplant',3.3,-2.04,.8,0,true,0,[.48,.48]);actionAnchor('咖啡吧台',bar,[0,-1.12],coffee)
 }
 roomActions.push({name:'返回小岛',door:{x:0,z:2.45},fn:exitRoom});
 if(!pass(pos.x,pos.z,'in'))pos={x:0,z:2.3};
}
upgradeArt().catch(e=>console.warn('Art upgrade',e)).finally(()=>{artReady=true;$('loading').hidden=true;keys.clear();route=[];arrival=null;if(!pass(pos.x,pos.z)){pos={x:-5.3,z:1.3}}});
