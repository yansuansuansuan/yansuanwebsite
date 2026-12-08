import * as T from './vendor/three.module.min.js';
import { openCollection, closeCollection, collectionOpen } from './collections.js?v=1';
const $=id=>document.getElementById(id), canvas=$('world'), game=$('game');
const scene=new T.Scene();let renderer;try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})}catch(error){$('loading').innerHTML='<h2>这个设备暂时无法开启 3D 小岛</h2><p>请尝试开启浏览器硬件加速，或使用原来的水彩手帐屋。</p><a class="pill" href="../">返回水彩手帐屋 ↗</a>';throw error}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const camera=new T.OrthographicCamera(-18,18,18,-18,.1,150);
const hemi=new T.HemisphereLight(0xfff3de,0x92aeb2,2.1);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff2d7,2.5);sun.position.set(-14,28,11);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:.5,far:85});sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;sun.shadow.radius=3;scene.add(sun);
const island=new T.Group(),inside=new T.Group(),bankRoom=new T.Group(),libraryRoom=new T.Group();scene.add(island,inside,bankRoom,libraryRoom);inside.visible=bankRoom.visible=libraryRoom.visible=false;
const C={grass:0x9abe85,grass2:0x89b681,path:0xf1d8af,cream:0xffefd9,roof:0xc98e97,wood:0xb58e70,deep:0x557c62,white:0xfff5e8,pink:0xe7b2c2,leaf:0x75a778,leaf2:0xa1c38c,blue:0x9ac7ce,stone:0xe7ceb0};
const mats=new Map();function mat(color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.77}));return mats.get(color)}
function mesh(g,geo,col,x=0,y=0,z=0,shadow=true){let m=new T.Mesh(geo,mat(col));m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;g.add(m);return m}
function box(g,w,h,d,col,x,y,z){return mesh(g,new T.BoxGeometry(w,h,d),col,x,y,z)}
const spheres=new Map();function ball(g,r,col,x,y,z,sx=1,sy=1,sz=1){if(!spheres.has(r))spheres.set(r,new T.SphereGeometry(r,24,16));let m=mesh(g,spheres.get(r),col,x,y,z);m.scale.set(sx,sy,sz);return m}
function cylinder(g,r1,r2,h,col,x,y,z,n=16){return mesh(g,new T.CylinderGeometry(r1,r2,h,n),col,x,y,z)}
function group(g,x=0,y=0,z=0){let m=new T.Group();m.position.set(x,y,z);g.add(m);return m}
function roundedShape(w,d,r){const s=new T.Shape(),x=-w/2,z=-d/2;s.moveTo(x+r,z);s.lineTo(x+w-r,z);s.quadraticCurveTo(x+w,z,x+w,z+r);s.lineTo(x+w,z+d-r);s.quadraticCurveTo(x+w,z+d,x+w-r,z+d);s.lineTo(x+r,z+d);s.quadraticCurveTo(x,z+d,x,z+d-r);s.lineTo(x,z+r);s.quadraticCurveTo(x,z,x+r,z);return s}
function slab(g,w,d,r,h,col,x,y,z){const geo=new T.ExtrudeGeometry(roundedShape(w,d,r),{depth:h,bevelEnabled:true,bevelThickness:.065,bevelSize:.065,bevelSegments:3,curveSegments:10});geo.rotateX(-Math.PI/2);return mesh(g,geo,col,x,y-h,z)}
let seed=472;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const worldObjects=[],roomObjects=[],bankObjects=[],libraryObjects=[],worldBlocks=[],roomBlocks=[],bankBlocks=[],libraryBlocks=[];
function block(a,x,z,w,d){const b={x,z,w,d};a.push(b);return b}
function mark(g,list,id,title,icon,desc,action,anchor,range=2.8){const item={id,title,icon,desc,action,g,anchor:new T.Vector3(...anchor),range};g.userData.item=item;list.push(item);return item}
const sea=mesh(island,new T.PlaneGeometry(180,180),0x87c6ce,0,-1.72,0,false);sea.rotation.x=-Math.PI/2;
slab(island,40.2,33.6,4.6,1.38,0xd3b99a,0,-.12,0);
const lawn=slab(island,40,33.4,4.5,.36,C.grass,0,.03,0);
const textureCanvas=document.createElement('canvas');textureCanvas.width=textureCanvas.height=256;const tc=textureCanvas.getContext('2d');tc.fillStyle='#e6edda';tc.fillRect(0,0,256,256);
let texSeed=171;for(let i=0;i<1500;i++){texSeed=(Math.imul(texSeed,1664525)+1013904223)>>>0;let x=texSeed%256;texSeed=(Math.imul(texSeed,1664525)+1013904223)>>>0;let y=texSeed%256;tc.fillStyle=i%3===0?'#ffffff45':'#a2b58a35';tc.fillRect(x,y,1+(i%3),1)}
const lawnTex=new T.CanvasTexture(textureCanvas);lawnTex.wrapS=lawnTex.wrapT=T.RepeatWrapping;lawnTex.repeat.set(.30,.30);lawnTex.colorSpace=T.SRGBColorSpace;lawn.material=mat(C.grass).clone();lawn.material.map=lawnTex;
const rim=slab(island,40.5,33.9,4.6,.18,0xf0dbb8,0,-.64,0);const ripples=[];for(let i=0;i<20;i++){let a=i*2.399,rad=23+(i%4)*2.4;let m=mesh(island,new T.PlaneGeometry(.75+(i%3)*.45,.055),0xf2faf4,Math.cos(a)*rad,-1.70,Math.sin(a)*rad,false);m.rotation.x=-Math.PI/2;m.material=new T.MeshBasicMaterial({color:0xe9f4eb,transparent:true,opacity:.28,depthWrite:false});ripples.push(m)}
// Street paving is instanced rather than hundreds of individual objects.
function paving(x,z,w,d,base=0xe4cbb0,step=.73){
 slab(island,w,d,.34,.065,base,x,.12,z);
 let nx=Math.floor(w/step),nz=Math.floor(d/step),geo=new T.BoxGeometry(step-.035,.027,step-.035),m=new T.InstancedMesh(geo,mat(0xffffff),nx*nz),o=new T.Object3D(),col=new T.Color(),colors=[0xf0d9bd,0xe6cbb0,0xedd1b6,0xf4e0c8];let n=0;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){o.position.set(x+(i-(nx-1)/2)*step,.147,z+(j-(nz-1)/2)*step);o.rotation.y=(rnd()-.5)*.018;o.updateMatrix();m.setMatrixAt(n,o.matrix);col.setHex(colors[Math.floor(rnd()*colors.length)]);m.setColorAt(n++,col)}
 m.receiveShadow=true;island.add(m)
}

// Curved paths follow garden edges instead of covering the whole lawn in paving.
function gardenPath(points,width=1.55){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z))),segments=Math.max(12,Math.ceil(curve.getLength()/.28)),left=[],right=[];
 for(let i=0;i<=segments;i++){let t=i/segments,p=curve.getPointAt(t),v=curve.getTangentAt(t);left.push([p.x-v.z*width/2,p.z+v.x*width/2]);right.push([p.x+v.z*width/2,p.z-v.x*width/2])}
 const shape=new T.Shape();[...left,...right.reverse()].forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();let geo=new T.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelThickness:.018,bevelSize:.025,bevelSegments:1});geo.rotateX(-Math.PI/2);mesh(island,geo,0xe1c9b3,0,.075,0);
 const count=Math.floor(curve.getLength()/.51),tile=new T.BoxGeometry(width-.19,.027,.43),m=new T.InstancedMesh(tile,mat(0xffffff),count),o=new T.Object3D(),color=new T.Color();
 for(let i=0;i<count;i++){let t=(i+.5)/count,p=curve.getPointAt(t),v=curve.getTangentAt(t);o.position.set(p.x,.144,p.z);o.rotation.set(0,Math.atan2(v.x,v.z),0);o.updateMatrix();m.setMatrixAt(i,o.matrix);color.setHex([0xf0dfc9,0xe7d1ba,0xeed8c3,0xf2dfce][i%4]);m.setColorAt(i,color)}m.receiveShadow=true;island.add(m);
}
gardenPath([[0,10.0],[0,7.3],[0,4.0]],1.75);
gardenPath([[-.5,-3.1],[-.65,-4.9],[-1.1,-5.65]],1.75);
gardenPath([[-3.05,-.7],[-4.6,-1.2],[-5.35,-1.65]],1.65);
gardenPath([[3.05,-.65],[4.55,-1.15],[5.0,-1.9]],1.75);
// Circular court: a small architectural focus, with a planted island around its fountain.
const court=group(island,0,0,.40);cylinder(court,3.75,3.82,.085,0xd5bda8,0,.09,0,64);cylinder(court,3.58,3.58,.045,0xead4c0,0,.15,0,64);
for(let r of [2.01,2.81,3.48]){let n=Math.ceil(r*2*Math.PI/.58),geo=new T.BoxGeometry(.49,.027,.48),m=new T.InstancedMesh(geo,mat(0xffffff),n),o=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){let a=i*2*Math.PI/n;o.position.set(Math.sin(a)*r,.19,Math.cos(a)*r);o.rotation.set(0,a,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);c.setHex([0xf0dbc6,0xe4cbb6,0xe8d1be][i%3]);m.setColorAt(i,c)}m.receiveShadow=true;court.add(m)}
cylinder(court,1.75,1.80,.13,0xc4b49c,0,.22,0,48);cylinder(court,1.62,1.62,.05,0x88a977,0,.28,0,48);

function treeArt(g,kind=0){
 const trunk=mesh(g,new T.LatheGeometry([new T.Vector2(.30,0),new T.Vector2(.24,.22),new T.Vector2(.16,.85),new T.Vector2(.19,1.54)],10),0xa47f61);trunk.castShadow=true;
 const leaf=kind===1?[0xd7a2bd,0xe4b6ca,0xf2cad6]:kind===2?[0xb0bd79,0xc7cf8e,0x9cac70]:[0x6da779,0x8bbd85,0xa4ca94];
 ball(g,1.04,leaf[0],0,1.89,0,1.10,.97,1.05);
 for(let i=0;i<7;i++){let a=i*2.399;ball(g,.57,leaf[(i+1)%3],Math.cos(a)*.60,1.95+.23*Math.sin(i*2),Math.sin(a)*.55,1.10,.85,1)}
 ball(g,.68,leaf[2],-.12,2.53,.05,1.08,.75,1);
 if(kind===1){for(let i=0;i<8;i++){let a=i*2.399;ball(g,.092,0xffeadf,Math.cos(a)*.78,2.02+(i%3)*.25,Math.sin(a)*.75,1,.68,1)}}
 if(kind===2){for(let i=0;i<5;i++){let a=i*2.399;ball(g,.13,0xe7ad86,Math.cos(a)*.76,1.85+(i%2)*.35,Math.sin(a)*.74)}}
}
let treeCount=0;function tree(x,z,size=1){const g=group(island,x,0,z);g.scale.setScalar(size);treeArt(g,treeCount++%4===0?1:treeCount%3===0?2:0);block(worldBlocks,x,z,.72*size,.72*size);return g}
[[-5.7,-10.6,1.32],[3.1,-10.9,1.27],[-10.6,-8.9,1.42],[10.2,-8.6,1.4],[-11.7,-1.0,1.2],[11.5,-.4,1.17],[-7.7,4.5,1.15],[7.9,4.2,1.19],[-12.6,5.6,1.3],[12.7,5.7,1.32],[-15.5,-11.1,1.46],[15.7,-10.9,1.45],[-15.6,1.1,1.35],[15.5,1.0,1.34],[-12.8,11.5,1.30],[13.5,11.4,1.3]].forEach(a=>tree(...a));
function bush(x,z,s=1){const g=group(island,x,0,z);g.scale.setScalar(s);ball(g,.42,0x83b17b,0,.35,0,1.3,.8,1);ball(g,.31,0x9bc88c,.3,.31,.1);ball(g,.06,0xeec28a,-.2,.59,.16);return g}
for(const a of [[-9.9,-7.4],[9.3,-7.3],[-4.1,-8.3],[2.6,-8.2],[-6.3,3.9],[6.5,3.7],[-9.2,6.5],[9.2,6.4],[-13.6,-5.5],[13.6,-5.5]])bush(...a);
function flower(g,x,z,col,s=1){const f=group(g,x,.05,z);f.scale.setScalar(s);cylinder(f,.025,.032,.28,C.deep,0,.14,0,6);ball(f,.085,0x79ae72,-.065,.11,0,1,.35,.65);for(let k=0;k<5;k++){let a=k*Math.PI*2/5;ball(f,.068,col,Math.cos(a)*.085,.29,Math.sin(a)*.085,1,.5,1)}ball(f,.048,0xf4cd68,0,.32,0,1,.65,1)}
for(let i=0;i<32;i++){let side=i<16?-1:1,j=i%16;let x=side*(4.5+(j%4)*.28),z=3.7+Math.floor(j/4)*.36;flower(island,x,z,[0xf3c0ce,0xd4c5e8,0xffe8bc,0xf2b4c7][j%4],.85+(j%3)*.1)}
const streetLights=[];function lamp(g,x,z){const p=group(g,x,0,z);cylinder(p,.18,.27,.14,0x788b78,0,.08,0,12);cylinder(p,.052,.09,1.67,0x788b78,0,.94,0,10);cylinder(p,.12,.08,.10,0xd7b88c,0,1.38,0,10);
 const glow=mesh(p,new T.CylinderGeometry(.16,.21,.32,6),0xffe9af,0,1.87,0);glow.material=mat(0xffe9af).clone();glow.material.emissive.setHex(0xffc978);glow.material.emissiveIntensity=.22;streetLights.push(glow);
 for(let k=0;k<6;k++){let a=k*Math.PI/3;cylinder(p,.018,.018,.34,0x788b78,Math.cos(a)*.175,1.87,Math.sin(a)*.175,5)}
 cylinder(p,.07,.26,.18,0x788b78,0,2.12,0,6);ball(p,.055,0xd7b88c,0,2.24,0);cylinder(p,.21,.14,.08,0x788b78,0,1.68,0,6);return p}
[[-1.58,6.35],[1.58,6.35],[-3.25,-3.4],[3.25,-3.4],[-4.25,2.8],[4.25,2.8]].forEach(a=>lamp(island,...a));
function bench(g,x,z,rot=0){const p=group(g,x,0,z);p.rotation.y=rot;
 for(let side of [-1,1]){let xx=side*.76;for(let zz of [-.23,.23]){const leg=cylinder(p,.065,.095,.47,0x8a9b84,xx,.25,zz,10);leg.rotation.z=side*.10}box(p,.10,.8,.13,0x8a9b84,xx,.67,-.30);const arm=slab(p,.19,.77,.095,.09,0xd5ac7d,xx,.79,-.02);cylinder(p,.055,.055,.24,0x8a9b84,xx,.64,.23,10)}
 slab(p,1.89,.69,.13,.13,0xdab285,0,.55,0);
 for(let i=0;i<3;i++)box(p,1.72,.016,.012,0xb89570,0,.556,-.17+i*.17);
 for(let i=0;i<3;i++){let sl=box(p,1.83,.11,.095,0xe5c69c,0,.72+i*.14,-.30);sl.rotation.x=-.11}
 return p}
let b=bench(island,-4.2,3.15,.0);block(worldBlocks,-4.2,3.15,1.85,.65);mark(b,worldObjects,'bench','休息长椅','☕','走累了，就在广场坐一会儿。','坐一会儿',[0,1.25,0]);const bench2=bench(island,4.2,3.15,0);block(worldBlocks,4.2,3.15,1.85,.65);mark(bench2,worldObjects,'bench2','广场长椅','☕','坐下看看小岛。','坐一会儿',[0,1.25,0]);
function windowBox(g,x,y,z,w=1){box(g,w+.14,.94,.13,0xe4c296,x,y,z);box(g,w,.78,.15,0xa9d7df,x,y,z+.06);box(g,.07,.82,.18,C.cream,x,y,z+.1);box(g,w,.07,.18,C.cream,x,y,z+.11);box(g,w+.24,.12,.29,C.wood,x,y-.49,z+.13);for(let i=0;i<3;i++)ball(g,.12,[C.pink,0xf1c66f,C.leaf2][i],x+(i-1)*w*.27,y-.35,z+.25)}
// Storybook village art kit: low segment curves, shared materials and reusable pieces.
// A swept roof with a gentle upturned eave, rather than a triangular prism.
// A fresh village kit: rounded cream plaster, scalloped roofs, arched joinery,
// porch columns and modular colors. All geometry is built locally.
function roofProfile(u,h){return h*Math.cos(u*Math.PI/2)**1.18+.09*u**8}
function roof(g,w,d,y,h,col){
 const p=group(g,0,y,0),sh=new T.Shape();sh.moveTo(-w/2,0);
 for(let i=0;i<=20;i++){let x=-w/2+w*i/20;sh.lineTo(x,roofProfile(Math.abs(x)/(w/2),h))}
 sh.lineTo(w/2,0);sh.closePath();
 p.userData.surface=mesh(p,new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:1,curveSegments:8}),col,0,0,-d/2);return p
}
function archShape(w,h){let p=new T.Shape(),r=w/2,cy=h-r;p.moveTo(-r,0);p.lineTo(r,0);p.lineTo(r,cy);p.absarc(0,cy,r,0,Math.PI,false);p.lineTo(-r,0);return p}
function archPanel(g,w,h,depth,col,x,y,z){return mesh(g,new T.ExtrudeGeometry(archShape(w,h),{depth,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2,curveSegments:10}),col,x,y,z)}
function archedWindow(g,x,y,z,w,h){archPanel(g,w+.23,h+.20,.09,0xc3a082,x,y-.09,z);const pane=archPanel(g,w,h,.06,0x9fc9d1,x,y,z+.105);pane.material=mat(0x9fc9d1).clone();pane.material.emissive.setHex(0xf5c47f);pane.material.emissiveIntensity=.09;windowGlows.push(pane);box(g,.055,h-.02,.08,0xffefd8,x,y+h/2,z+.20);box(g,w,.055,.08,0xffefd8,x,y+h*.48,z+.20);slab(g,w+.30,.30,.09,.12,0xdbb994,x,y-.05,z+.20);return pane}
function hydrangea(g,x,y,z,scale=1,pink=true){const p=group(g,x,y,z);p.scale.setScalar(scale);ball(p,.25,0x81a675,0,.14,0,1.4,.8,1);for(let k=0;k<5;k++){let a=k*2.4;ball(p,.13,pink?[0xe7aeca,0xf0c6d4,0xceb4dc][k%3]:[0xffebc9,0xfff3dc,0xeed0a5][k%3],Math.cos(a)*.18,.30+(k%2)*.06,Math.sin(a)*.16,1.04,.85,1)}return p}
function flowerBox(g,x,y,z,w){slab(g,w+.13,.42,.08,.25,0xc29b75,x,y,z);for(let i=0;i<Math.ceil(w/.34);i++)hydrangea(g,x-w/2+.18+i*.31,y-.02,z,.70,i%3!==0)}
function lantern(g,x,y,z){cylinder(g,.09,.20,.15,0xb48e63,x,y+.20,z,8);let glow=box(g,.24,.32,.24,0xffde9b,x,y-.02,z);glow.material=mat(0xffde9b).clone();glow.material.emissive.setHex(0xffc268);glow.material.emissiveIntensity=.40;windowGlows.push(glow);for(let dx of [-.13,.13])for(let dz of [-.13,.13])box(g,.028,.34,.028,0xa5825b,x+dx,y-.02,z+dz);cylinder(g,.19,.12,.09,0xa5825b,x,y-.22,z,8)}
const windowGlows=[];
function scallops(g,w,d,h,col){
 const tileMat=mat(col).clone();tileMat.color.multiplyScalar(.94);
 const columns=Math.ceil(d/.49),rows=8,shape=new T.Shape();shape.moveTo(-.5,-.22);shape.lineTo(.5,-.22);shape.lineTo(.5,.10);shape.quadraticCurveTo(.5,.31,0,.31);shape.quadraticCurveTo(-.5,.31,-.5,.10);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:.105,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:2,curveSegments:6});geo.rotateX(-Math.PI/2);
 const inst=new T.InstancedMesh(geo,tileMat,2*rows*(columns+1)),o=new T.Object3D(),c=new T.Color();let n=0;
 for(let side of [-1,1])for(let row=0;row<rows;row++){let u=(row+.50)/rows,xx=side*u*w/2,yy=roofProfile(u,h),slope=(roofProfile(Math.min(1,u+.018),h)-roofProfile(Math.max(0,u-.018),h))/(.036*w/2);
 for(let j=0;j<=columns;j++){let z=-d/2+j*d/columns+(row%2?.12:0);if(z>d/2+.08)continue;o.position.set(xx,yy+.027,z);o.rotation.set(0,0,Math.atan(slope*side));o.scale.set(w/(2*rows)*1.10,1,.91);o.updateMatrix();inst.setMatrixAt(n,o.matrix);c.setScalar(.94+.08*((row*7+j*11)%5)/4);inst.setColorAt(n++,c)}}
 inst.count=n;inst.castShadow=true;inst.receiveShadow=true;g.add(inst);return tileMat
}
function cottage(x,z,w,d,col,rc,story=false){
 const g=group(island,x,0,z),front=d/2,rw=w+.77,rd=d+.72,h=1.83;
 slab(g,w+.54,d+.60,.33,.30,0xd8bea0,0,.27,0);
 g.userData.wall=slab(g,w,d,.18,2.65,col,0,2.91,0);g.userData.wall.material=mat(col).clone();
 const gable=roof(g,w,d,2.80,1.49,col);gable.userData.surface.material=g.userData.wall.material;
 const rg=roof(g,rw,rd,2.97,h,rc);rg.userData.surface.material=mat(rc).clone();g.userData.roof=rg;g.userData.roofSurface=rg.userData.surface;g.userData.dim=[w,d];g.userData.roofTrim=[];
 const tileMat=scallops(rg,rw,rd,h,rc);g.userData.roofTile=tileMat;
 for(let side of [-1,1]){let pts=[];for(let i=0;i<=16;i++){let xx=-rw/2+rw*i/16;pts.push(new T.Vector3(xx,roofProfile(Math.abs(xx)/(rw/2),h)-.04,side*(rd/2+.08)))}mesh(rg,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.083,6,false),0xe4c7a4)}
 const ridge=cylinder(rg,.115,.115,rd+.1,rc,0,h+.055,0,10);ridge.rotation.x=Math.PI/2;ridge.material=tileMat;
 const chimney=group(g,w*.30,0,-d*.22);box(chimney,.59,1.45,.64,0xd2b79d,0,3.88,0);for(let i=0;i<4;i++)box(chimney,.61,.025,.66,0xb99b81,0,3.37+i*.32,0);slab(chimney,.79,.81,.10,.17,0xead4b7,0,4.65,0);
 archPanel(g,1.52,2.17,.13,0xd8b18c,0,.29,front+.025);
 const door=archPanel(g,1.23,1.97,.11,story?0xb49bc9:0xc18d76,0,.36,front+.18);g.userData.door=door;
 for(let i=-2;i<=2;i++)box(g,.019,1.23,.024,story?0x9f87b3:0xaa7b64,i*.19,.99,front+.32);
 archPanel(g,.65,.72,.035,0xaccbd0,0,1.30,front+.32);box(g,.035,.69,.04,0xf8e4c9,0,1.64,front+.37);box(g,.59,.035,.04,0xf8e4c9,0,1.59,front+.37);ball(g,.075,0xf1cd80,.39,1.13,front+.39);
 for(let side of [-1,1]){let xx=side*w*.30;archedWindow(g,xx,1.27,front+.035,.89,.96);flowerBox(g,xx,1.18,front+.32,1.02);const wall=group(g,side*(w/2+.05),0,0);wall.rotation.y=side*Math.PI/2;archedWindow(wall,0,1.25,.01,1.10,1.10)}
 for(let i=0;i<8;i++)slab(g,w/8-.045,.15,.04,.20,0xdcc2a7,-w*.438+i*w*.125,.49,front+.04);
 slab(g,2.40,1.10,.23,.17,0xe4c9aa,0,.19,front+.62);slab(g,2.03,.86,.17,.12,0xf0d8b9,0,.31,front+.40);
 if(story){
  const dorm=group(g,-.70,0,front-.40);slab(dorm,1.35,1.16,.14,1.05,0xf8e3cf,0,3.96,0);const dr=roof(dorm,1.65,1.42,3.99,.56,rc);dr.userData.surface.material=rg.userData.surface.material;scallops(dr,1.65,1.42,.56,rc);archedWindow(dorm,0,3.19,.62,.71,.78);flowerBox(dorm,0,3.16,.81,.9);
  // Heart-shaped door ornament and timber framing.
  const heart=new T.Shape();heart.moveTo(0,-.15);heart.bezierCurveTo(-.42,.11,-.18,.34,0,.15);heart.bezierCurveTo(.18,.34,.42,.11,0,-.15);let wreath=mesh(g,new T.ExtrudeGeometry(heart,{depth:.055,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2}),0xb6c79b,0,1.14,front+.41);
  for(let i=0;i<5;i++)hydrangea(g,-.34+i*.17,.30,front+.93,.37,i%2===0);
  const mailbox=group(g,-w*.47,0,front+1.16);cylinder(mailbox,.065,.085,.91,0xba9370,0,.46,0,10);slab(mailbox,.67,.42,.13,.43,0xb88faa,0,1.27,0);archPanel(mailbox,.46,.35,.035,0xffe9d4,0,.84,.24);box(mailbox,.27,.035,.035,0x806670,0,1.09,.29);
  const canopy=roof(g,2.53,1.14,2.56,.47,rc);canopy.position.z=front+.52;canopy.userData.surface.material=rg.userData.surface.material;
  for(let side of [-1,1]){let xx=side*1.07;cylinder(g,.07,.12,2.27,0xc8a281,xx,1.42,front+.86,10);slab(g,.29,.30,.07,.12,0xe4c3a0,xx,.38,front+.86);box(g,.21,.13,.23,0xe4c3a0,xx,2.49,front+.86);for(let i=0;i<3;i++){let a=i*.8;hydrangea(g,xx+side*.12,.48+i*.41,front+.90+Math.sin(a)*.1,.43,true)}}
  lantern(g,.82,2.19,front+.69)
 }else{
  const portico=group(g,0,2.56,front+.38);slab(portico,2.14,.92,.22,.15,0xc1ac83,0,0,0);let rooflet=roof(portico,2.28,1.02,.03,.42,0x7ca9a0);
  for(let side of [-1,1]){let xx=side*1.01;cylinder(g,.075,.11,2.0,0xe0c4a2,xx,1.42,front+.64,12);slab(g,.24,.25,.08,.12,0xc5ac8f,xx,.42,front+.64)}
  archedWindow(g,0,3.15,front+.08,.86,.78);
  lantern(g,-.98,2.08,front+.29)
 }
 for(let side of [-1,1]){let xx=side*w*.44;cylinder(g,.26,.18,.36,0xc79c82,xx,.23,front+.45,12);hydrangea(g,xx,.37,front+.45,1.02,story)}
 g.userData.block=block(worldBlocks,x,z,w+.22,d+.22);return g
}
const house=cottage(-1.1,-9.15,5.2,4.4,0xffe8d6,0xb398ce,true);
mark(house,worldObjects,'house','手帐小屋','🏡','自己的小小世界。','进屋',[0,5.05,0],4.8);
function signBoard(g,x,z,w,h,col){let p=group(g,x,0,z);for(let xx of [-w*.36,w*.36])cylinder(p,.085,.105,1.7,0xb99472,xx,.88,0,8);slab(p,w,.24,.11,h,0xc6a17c,0,1.80,0);slab(p,w-.22,.12,.055,h-.20,col,0,1.70,.145);return p}
const sign=signBoard(island,-2.0,7.65,1.64,.80,0xffe6b9);for(let i=0;i<3;i++)box(sign,.98-i*.16,.052,.034,0xb99a70,0,1.47-i*.15,.245);
for(let side of [-1,1])hydrangea(sign,side*.62,.05,.09,.58,side===1);
mark(sign,worldObjects,'sign','小岛路牌','✦','欢迎来到小岛。','查看',[0,1.98,0]);
const fountain=group(island,0,.16,.40);cylinder(fountain,1.23,1.37,.24,0xe3c3a1,0,.15,0,32);cylinder(fountain,1.08,1.08,.09,0x98c9d0,0,.29,0,32);cylinder(fountain,.45,.65,.55,C.cream,0,.52,0);cylinder(fountain,.7,.45,.15,0xe9cda6,0,.86,0,24);cylinder(fountain,.12,.18,.38,0xc4a57e,0,1.12,0);const starShape=new T.Shape();for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,r=i%2?.18:.38;let xx=Math.cos(a)*r,yy=Math.sin(a)*r;if(i===0)starShape.moveTo(xx,yy);else starShape.lineTo(xx,yy)}starShape.closePath();const fountainStar=mesh(fountain,new T.ExtrudeGeometry(starShape,{depth:.13,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2}),0xf6d18b,0,1.60,-.05);for(let k=0;k<12;k++){let a=k*Math.PI/6;ball(fountain,.12,0xe4c9a6,Math.cos(a)*1.22,.24,Math.sin(a)*1.22,1,.5,1)}
const drops=[];for(let i=0;i<15;i++){let d=ball(fountain,.047,0xd9f1ef,0,1.3,0);drops.push(d)}block(worldBlocks,0,.40,2.65,2.65);mark(fountain,worldObjects,'fountain','星星喷泉','✧','许一个小愿望，让水面带走今天的烦恼。','许个愿',[0,1.75,0]);
// The former planting area becomes a real archive destination.
const archiveHouse=cottage(-7.85,-4.2,5.15,3.7,0xf5e6cf,0x9b9abe,false);archiveHouse.rotation.y=Math.PI/4;archiveHouse.userData.block.w=6.45;archiveHouse.userData.block.d=6.45;
const archiveSign=group(archiveHouse,0,2.37,2.15);
box(archiveSign,1.52,.36,.10,0x667f73,0,0,.05);
for(let i=0;i<3;i++){let spine=box(archiveSign,.16,.25,.075,[0xe6c9a5,0xe3b7c1,0xc8d5a9][i],(i-1)*.22,0,.12);spine.rotation.z=i===0?.12:0}
mark(archiveHouse,worldObjects,'archive','生活档案馆','📚','真实生活的收藏，不是打卡任务。','进入档案馆',[0,4.9,0],4);

// Distinct bank architecture: a two-storey limestone corner building, blue
// mansard roof, clock medallion and gold lettering. It is not a reused cottage.
function facadeText(g,label,x,y,z,w,h,ink='#fff5dc',bg='#728c83'){
 const cn=document.createElement('canvas');cn.width=512;cn.height=128;const ctx=cn.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.strokeStyle='#e8d8af';ctx.lineWidth=6;ctx.strokeRect(12,12,488,104);ctx.fillStyle=ink;ctx.font='bold 57px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,65,472);
 const tex=new T.CanvasTexture(cn);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);g.add(m);return m
}
function bankModel(x,z){
 const g=group(island,x,0,z),w=5.6,d=3.7,front=d/2;g.userData.dim=[w,d];
 slab(g,w+.6,d+.6,.25,.30,0xd4bda1,0,.27,0);slab(g,w,d,.17,3.35,0xf1e1c7,0,3.6,0);
 for(let y of [.56,2.10,3.55])slab(g,w+.16,d+.15,.10,.14,0xd2b995,0,y,0);
 const roofBase=roof(g,w+.65,d+.67,3.72,1.42,0x8296bd);scallops(roofBase,w+.65,d+.67,1.42,0x8296bd);
 const tower=group(g,0,0,-.30);slab(tower,1.30,1.30,.15,.86,0xeee0c7,0,5.42,0);let capRoof=roof(tower,1.62,1.62,5.45,.55,0x8296bd);scallops(capRoof,1.62,1.62,.55,0x8296bd);
 archedWindow(tower,0,4.75,.69,.55,.55);ball(tower,.095,0xd8b46f,0,6.08,0);
 for(let side of [-1,1])for(let y of [.86,1.24,1.62,2.42,2.8,3.18])slab(g,.42,.22,.07,.15,0xdac4a6,side*2.62,y,front+.045);
 for(let side of [-1,1]){let xx=side*1.9;archedWindow(g,xx,.75,front+.04,.82,1.05);archedWindow(g,xx,2.48,front+.04,.77,.89);let wall=group(g,side*(w/2+.06),0,0);wall.rotation.y=side*Math.PI/2;archedWindow(wall,-.8,.80,.01,.74,1.06);archedWindow(wall,.83,.8,.01,.74,1.06)}
 archPanel(g,1.56,2.06,.13,0xbba281,0,.40,front+.04);archPanel(g,1.27,1.86,.11,0x789d95,0,.48,front+.18);archPanel(g,.86,.74,.05,0xb2d0cf,0,1.46,front+.32);box(g,.045,1.67,.05,0xd9c6a4,0,1.32,front+.385);for(let xx of [-.15,.15])ball(g,.047,0xf4d383,xx,1.18,front+.40);
 slab(g,3.3,1.22,.18,.20,0xdac2a4,0,.20,front+.65);slab(g,2.85,.92,.12,.15,0xf4dec0,0,.37,front+.47);
 for(let side of [-1,1]){let xx=side*1.34;cylinder(g,.145,.19,2.17,0xffedcf,xx,1.51,front+.64,16);for(let k=0;k<6;k++){let a=k*Math.PI/3;cylinder(g,.017,.017,1.82,0xd6bfa3,xx+Math.cos(a)*.15,1.51,front+.64+Math.sin(a)*.15,6)}slab(g,.38,.38,.06,.15,0xcfb392,xx,.48,front+.64);slab(g,.42,.42,.07,.17,0xe6d0b1,xx,2.58,front+.64)}
 slab(g,3.27,1.28,.10,.18,0xd5bb96,0,2.75,front+.56);let crest=group(g,0,3.00,front+.55);
 let disc=cylinder(crest,.39,.39,.10,0xd5b681,0,0,0,24);disc.rotation.x=Math.PI/2;let face=cylinder(crest,.32,.32,.05,0xffe9bc,0,0,.08,24);face.rotation.x=Math.PI/2;for(let i=0;i<8;i++){let a=i*Math.PI/4;ball(crest,.023,0xb28f66,Math.cos(a)*.25,Math.sin(a)*.25,.12)}box(crest,.035,.23,.028,0xa08060,0,.085,.14);box(crest,.18,.035,.03,0xa08060,.078,0,.14);
 facadeText(g,'小镇银行',0,2.36,front+.76,2.15,.50,'#fff2ce','#6f8b8c');
 lantern(g,-2.47,2.20,front+.29);lantern(g,2.47,2.20,front+.29);for(let side of [-1,1]){cylinder(g,.24,.18,.37,0xc9aa90,side*2.36,.24,front+.54,12);hydrangea(g,side*2.36,.39,front+.54,.85,false)}
 g.userData.block=block(worldBlocks,x,z,w+.35,d+.65);return g
}
const bank=bankModel(7.55,-4.9);bank.rotation.y=-Math.PI/4;bank.userData.block.w=6.85;bank.userData.block.d=6.85;mark(bank,worldObjects,'bank','小镇银行','▤','查看真实消费、收入与储蓄档案。','查看账本',[0,6.25,0],4.5);
facadeText(archiveHouse,'生活档案馆',0,2.68,archiveHouse.userData.dim[1]/2+.64,2.44,.49,'#fff5d8','#728c83');
// Public park and market terraces form actual places between the buildings.
function fenceLine(x,z,length,axis='x'){const g=group(island,x,0,z);if(axis==='z')g.rotation.y=Math.PI/2;for(let i=0;i<=Math.round(length/.72);i++){let xx=-length/2+i*length/Math.round(length/.72);box(g,.115,.64,.12,0xf5e8d4,xx,.36,0);ball(g,.075,0xf5e8d4,xx,.69,0)}for(let y of [.26,.51])box(g,length,.09,.10,0xf5e8d4,0,y,0)}

// Estate garden: low stone plinth, white ornamental railing, clipped hedges,
// curved flower borders and a real gateway. No additional functional buildings.
function balustrade(parent,x,z,length,rot=0,height=.78){
 const g=group(parent,x,0,z);g.rotation.y=rot;slab(g,length,.37,.12,.17,0xdac6b0,0,.20,0);slab(g,length,.28,.10,.11,0xf3e6d7,0,height,0);
 const n=Math.round(length/.45);for(let i=0;i<=n;i++){let xx=-length/2+i*length/n;let stem=mesh(g,new T.LatheGeometry([new T.Vector2(.095,.22),new T.Vector2(.055,.31),new T.Vector2(.095,.43),new T.Vector2(.045,.59),new T.Vector2(.078,height-.06)],10),0xf2e5d4,xx,0,0,false)}return g
}
function gatePillar(x,z,h=1.63){let g=group(island,x,0,z);slab(g,.61,.61,.11,.23,0xd0b99f,0,.25,0);slab(g,.39,.39,.075,h-.33,0xf4e8d7,0,h-.18,0);slab(g,.57,.57,.11,.16,0xe0c8ae,0,h,0);ball(g,.15,0xf2e0c1,0,h+.12,0,1,1.3,1);return g}
function hedgeLine(x,z,len,rot=0){let g=group(island,x,0,z);g.rotation.y=rot;let n=Math.ceil(len/.52),geo=new T.SphereGeometry(.40,12,9),m=new T.InstancedMesh(geo,mat(0xffffff),n),o=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){o.position.set(-len/2+(i+.5)*len/n,.38,0);o.scale.set(1.13,1.08+(i%3)*.045,.82);o.updateMatrix();m.setMatrixAt(i,o.matrix);c.setHex([0x7f9c6c,0x8fa779,0x9ab084][i%3]);m.setColorAt(i,c)}m.castShadow=true;m.receiveShadow=true;g.add(m)}
// Deliberately leave a wide, completely walkable entrance. Borders remain visual
// garden features, not hard collision obstacles that could trap older custom saves.
for(let side of [-1,1]){balustrade(island,side*6.35,7.8,8.25);gatePillar(side*2.05,7.8);gatePillar(side*10.65,7.8,1.32);hedgeLine(side*6.40,8.2,7.85);balustrade(island,side*11.0,1.7,11.8,Math.PI/2);hedgeLine(side*11.35,1.7,11.7,Math.PI/2)}
// Open rose arch over the gate; light geometry, no walls across the footpath.
const entryArch=group(island,0,0,7.8);for(let side of [-1,1])cylinder(entryArch,.082,.105,2.32,0xe6d8bd,side*1.90,1.31,0,12);
let pts=[];for(let i=0;i<=24;i++){let a=i*Math.PI/24;pts.push(new T.Vector3(Math.cos(a)*1.90,2.35+Math.sin(a)*.72,0))}mesh(entryArch,new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,.08,8,false),0xe6d8bd);
for(let i=0;i<19;i++){let a=Math.PI*i/18;hydrangea(entryArch,Math.cos(a)*1.88,2.21+Math.sin(a)*.72,0,.67,i%3!==0)}
// Flower borders use one instanced mesh per layer. Dense, soft silhouettes without
// thousands of individual draw calls. The border is planted around the routes, not on them.
function bloomBorder(points,width=.42){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z))),n=Math.max(7,Math.floor(curve.getLength()/.29)),geo=new T.SphereGeometry(.24,12,9),leaf=new T.InstancedMesh(geo,mat(0xffffff),n),flowers=new T.InstancedMesh(geo,mat(0xffffff),n*3),o=new T.Object3D(),c=new T.Color();
 for(let i=0;i<n;i++){let p=curve.getPointAt(i/(n-1));o.position.set(p.x,.21,p.z);o.scale.set(1.24,.64,1.08);o.updateMatrix();leaf.setMatrixAt(i,o.matrix);c.setHex(i%2?0x87a477:0x9cb287);leaf.setColorAt(i,c);
 for(let j=0;j<3;j++){let a=j*2.094+i*.81;o.position.set(p.x+Math.cos(a)*width*.38,.38+(j%2)*.075,p.z+Math.sin(a)*width*.38);o.scale.set(.55,.48,.55);o.updateMatrix();flowers.setMatrixAt(i*3+j,o.matrix);c.setHex([0xd0a4ce,0xe3b2c9,0xf0cddd,0xb4a5d6,0xf6e2ca][(i+j)%5]);flowers.setColorAt(i*3+j,c)}}
 leaf.castShadow=flowers.castShadow=true;leaf.receiveShadow=true;island.add(leaf,flowers)
}
for(let side of [-1,1]){
 bloomBorder([[side*2.2,6.8],[side*3.3,6.3],[side*5.1,5.7],[side*7.8,5.5],[side*9.2,6.5]]);
 bloomBorder([[side*4.0,-3.7],[side*3.7,-2.9],[side*3.7,-2.1]]);
 bloomBorder([[side*4.7,.1],[side*5.5,1.0],[side*6.2,2.1],[side*6.7,3.0]]);
}
let ring=[];for(let i=0;i<=32;i++){let a=i*2*Math.PI/32;ring.push([1.50*Math.cos(a),.4+1.50*Math.sin(a)])}bloomBorder(ring,.24);
const parkBench=bench(island,7.75,4.0,-.45);block(worldBlocks,7.75,4.0,1.9,.72);mark(parkBench,worldObjects,'park-bench','庭院长椅','☕','','坐下',[0,1.3,0]);
// Small paved doorstep terraces follow their building orientation. Decorative
// detail is grouped with the actual building, so edits to the house do not detach it.
function doorstep(g,w,d){let p=group(g,0,0,d/2+.64);slab(p,w,.92,.27,.11,0xe4cbb1,0,.12,0);for(let side of [-1,1]){let xx=side*w*.39;cylinder(p,.23,.17,.32,0xd1b49b,xx,.19,.16,12);hydrangea(p,xx,.32,.16,.85,true)}}
doorstep(house,3.0,4.4);doorstep(archiveHouse,2.8,3.7);doorstep(bank,3.2,3.7);
// Storybook carved façade accents, trim and creeping flowering vines.
function climbingVine(g,x,y,z,h){const pts=[];for(let i=0;i<8;i++){let t=i/7;pts.push(new T.Vector3(x+Math.sin(t*7)*.17,y+t*h,z))}mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.035,6,false),0x799c70,0,0,0,false);for(let i=0;i<10;i++){let t=i/9;hydrangea(g,x+Math.sin(t*7)*.17,y+t*h,z,.48+(i%3)*.06,i%3!==0)}}
for(let g of [house,archiveHouse,bank]){let [w,d]=g.userData.dim;climbingVine(g,-w*.43,.35,d/2+.16,2.35);climbingVine(g,w*.43,.35,d/2+.18,2.0)}
// Main residence has an upstairs balcony and an integrated bay, not another building.
const houseBalcony=group(house,.85,0,2.20);slab(houseBalcony,2.55,1.05,.23,.18,0xe5c6ae,0,2.84,.49);for(let side of [-1,1]){cylinder(houseBalcony,.08,.115,1.82,0xf2e2cc,side*1.04,1.78,.72,12);balustrade(houseBalcony,side*1.13,.43,.86,Math.PI/2,.63).position.y=2.81}
let rail=balustrade(houseBalcony,0,.94,2.46,0,.64);rail.position.y=2.81;

const floorStart=inside.children.length;const indoorFloor=slab(inside,13.6,10.4,.5,.45,0xd7b48d,0,.02,0);for(let z=-4.6;z<4.9;z+=.6)for(let x=-6.1;x<6.5;x+=3.1)box(inside,3.04,.025,.56,Math.floor((z+5)*10)%2?0xe4c3a0:0xeacdab,x,.04,z);
const floorPieces=inside.children.slice(floorStart);const roomWalls=[box(inside,13.6,4.1,.32,0xffe4cf,0,2.1,-5.08),box(inside,.32,4.1,10.3,0xf3d7c1,-6.65,2.1,0)];box(inside,13.6,.13,.34,0xc79e80,0,4.14,-5.08);box(inside,.34,.13,10.3,0xc79e80,-6.65,4.14,0);
const glass=box(inside,4.4,2.5,.13,0xb9dbe0,.7,2.55,-4.87);for(let x of [-1.5,.7,2.9])box(inside,.10,2.65,.2,C.cream,x,2.55,-4.78);for(let y of [1.3,2.55,3.8])box(inside,4.6,.1,.2,C.cream,.7,y,-4.77);for(let x of [-1.78,3.18]){for(let i=0;i<4;i++)box(inside,.17,3.22,.29, i%2?0xf0d5bc:0xffe7cd,x+i*.12-.18,2.32,-4.65)}
const rug=slab(inside,7.5,5.1,1.6,.055,0xf4e3ca,0,.12,.6);const rugEdge=slab(inside,7.17,4.77,1.49,.018,0xf9ebd7,0,.135,.6);rugEdge.material=mat(0xf9ebd7).clone();for(let i=0;i<8;i++){let a=i*Math.PI/4;ball(inside,.09,0xe1bea1,Math.cos(a)*.65,.152,.6+Math.sin(a)*.65,1,.12,1)}ball(inside,.17,0xe8c9ac,0,.155,.6,1,.07,1);
const sofa=group(inside,-3.7,0,-1.5);
for(let xx of [-1.22,1.22])for(let zz of [-.58,.58])cylinder(sofa,.10,.075,.25,0xbb956f,xx,.14,zz,10);
slab(sofa,3.12,1.64,.36,.48,0xd9b6a1,0,.61,0);
slab(sofa,3.18,.59,.24,1.05,0xe6c7b5,0,1.51,-.55);
for(let xx of [-1.39,1.39]){slab(sofa,.52,1.70,.25,.70,0xe4bfac,xx,1.02,0);ball(sofa,.22,0xf0cfbb,xx,1.02,.49,1,1,.9)}
for(let xx of [-.64,.64]){slab(sofa,1.23,1.08,.19,.22,0xf2d7c5,xx,.81,.12);slab(sofa,1.24,.35,.16,.50,0xe9c9b9,xx,1.36,-.40)}
for(let xx of [-.76,.76]){let p=box(sofa,.60,.62,.30,xx<0?0xd3b2c9:0xe6d4a3,xx,1.13,-.28);p.rotation.z=xx<0?.18:-.17;ball(sofa,.095,0xf6e9d7,xx,1.15,-.09,1,.85,.25)}
sofa.userData.block=block(roomBlocks,-3.7,-1.5,3.3,1.8);mark(sofa,roomObjects,'sofa','柔软沙发','🛋','坐一会儿。','坐下',[0,1.8,0]);
const desk=group(inside,2.6,0,-2.6);for(let x of [-1.37,1.37])for(let z of [-.63,.63])box(desk,.15,.96,.15,C.wood,x,.48,z);slab(desk,3.15,1.65,.17,.19,0xc4a07f,0,1.10,0);slab(desk,2.84,1.39,.13,.22,0xe2c3a3,0,.92,0);for(let xx of [-.86,0,.86]){slab(desk,.75,.12,.04,.20,0xf1d5b7,xx,.93,.70);ball(desk,.055,0xab8865,xx,.84,.79)}desk.userData.block=block(roomBlocks,2.6,-2.6,3.3,1.7);
const book=group(desk,-.55,1.18,.05);box(book,1.36,.10,.91,0xc68f8c,0,.03,0);for(let x of [-.33,.33]){box(book,.64,.065,.83,C.white,x,.105,0).rotation.z=x*.12;for(let i=0;i<5;i++)box(book,.42,.009,.025,0xd6b89d,x,.149,-.29+i*.12)}mark(book,roomObjects,'journal','生活手帐','📖','真实日记、照片与每日记录都保存在原来的水彩手帐屋中。不会在实验版里重复保存。','打开手帐',[0,.45,0],3.5);
const radio=group(desk,.87,1.19,-.1);slab(radio,1.07,.5,.12,.61,0xd7b28b,0,.61,0);box(radio,.44,.35,.04,0x9a7863,-.24,.35,.265);for(let i=0;i<4;i++)box(radio,.32,.025,.05,0xe7d0ac,-.24,.23+i*.08,.29);box(radio,.32,.13,.04,0x91b7b2,.26,.44,.27);for(let x of [.15,.36]){let knob=cylinder(radio,.066,.066,.04,0xf2ddba,x,.22,.3);knob.rotation.x=Math.PI/2}mark(radio,roomObjects,'radio','音乐播放器','♫','回到原来的小屋，可以继续使用已有的音乐播放器。','打开音乐屋',[0,.85,0],3.5);
const shelf=group(inside,5.4,0,-3.5);slab(shelf,1.66,.91,.12,.17,0xe4c29c,0,2.78,0);box(shelf,1.27,2.4,.10,0xeed5b9,0,1.38,-.32);for(let x of [-.65,.65])box(shelf,.12,2.65,.75,C.wood,x,1.32,0);for(let y of [.13,.95,1.76,2.65])box(shelf,1.45,.12,.8,0xc9a17d,0,y,0);for(let i=0;i<10;i++)box(shelf,.105,.35+(i%3)*.1,.4,[0xd4ac9a,0x9fb5a0,0xe7ce9a][i%3],-.52+i*.11,1.19,.05);shelf.userData.block=block(roomBlocks,5.4,-3.5,1.45,.8);mark(shelf,roomObjects,'shelf','书架','📚','收藏喜欢的故事。','看看书',[0,2.9,0]);
const roomLamp=group(inside,-5.3,0,-3.2);cylinder(roomLamp,.34,.4,.14,0xc6a274,0,.07,0);cylinder(roomLamp,.06,.07,2.15,0xb28d62,0,1.1,0);const shade=cylinder(roomLamp,.35,.69,.72,0xffe4be,0,2.39,0,24);for(let i=0;i<12;i++){let a=i*Math.PI/6;let rib=cylinder(roomLamp,.015,.015,.78,0xe2c49c,Math.cos(a)*.52,2.38,Math.sin(a)*.52,5);rib.rotation.z=Math.sin(a)*.39;rib.rotation.x=-Math.cos(a)*.39}const bulb=new T.PointLight(0xffce87,10,9,1.7);bulb.position.set(0,2.1,0);roomLamp.add(bulb);roomLamp.userData.block=block(roomBlocks,-5.3,-3.2,.9,.9);mark(roomLamp,roomObjects,'lamp','暖光落地灯','💡','点亮房间的小灯。','切换灯光',[0,3,0],3.4);
// One cockatiel, one rig, reparented between the two scenes. White body,
 // lemon crest and face, orange cheeks, long tail, independently flapping wings.
const bird=group(island,1.5,.08,3.6),birdBody=group(bird,0,0,0);
ball(birdBody,.32,0xfff7e2,0,.34,0,.78,.85,1.16);
const birdHead=group(birdBody,0,.59,.15);ball(birdHead,.235,0xf9df80,0,0,0,.91,1.05,.92);
for(let sign of [-1,1]){ball(birdHead,.077,0xf5ac73,sign*.184,-.045,.09,.40,1,1);ball(birdHead,.034,0x4f443d,sign*.176,.05,.113,.62,1,1);ball(birdHead,.012,0xfff8ea,sign*.19,.06,.133)}
ball(birdHead,.068,0xd6ab7c,0,-.065,.23,.92,.78,.80);
for(let i=0;i<4;i++){let c=ball(birdHead,.087,0xf5d67d,-.045+i*.03,.23+i*.025,-.04-i*.04,.36,1.80,.38);c.rotation.x=-.43-i*.10;c.rotation.z=(i-1.5)*.13}
const birdWings=[];for(let sign of [-1,1]){let wing=group(birdBody,sign*.20,.40,-.02);ball(wing,.235,0xfff9e9,sign*.09,0,-.12,.64,.44,1.36);for(let i=0;i<3;i++){let q=ball(wing,.15,0xfff5da,sign*(.14+i*.045),-.035,-.19-i*.065,.43,.32,1.43);q.rotation.y=sign*.22}birdWings.push(wing)}
for(let i=0;i<3;i++){let t=ball(birdBody,.19,0xfff2ce,(i-1)*.07,.24,-.37-i*.045,.31,.26,1.75);t.rotation.x=-.22}
const birdFeet=[];for(let sign of [-1,1]){let foot=group(birdBody,sign*.10,.11,.09);cylinder(foot,.023,.026,.13,0xd3a181,0,-.03,0,6);for(let i=-1;i<=1;i++)ball(foot,.033,0xd9ab88,i*.029,-.085,.056, .40,.40,1.75);birdFeet.push(foot)}
const petItem=mark(bird,worldObjects,'bird','玄凤鹦鹉','🐦','小鸟正在自己的世界里散步。','摸摸小鸟',[0,1.16,0]);
const exit=group(inside,0,0,4.55);slab(exit,2.15,1.0,.22,.08,0xa9bd93,0,.13,0);for(let i=0;i<5;i++)box(exit,1.7,.016,.04,0xe6e9ce,0,.19,-.3+i*.14);mark(exit,roomObjects,'exit','返回小岛','↗','屋外的树木和广场在等你。','出门',[0,.55,0],2.9);

// 2.5D cutaway shop interiors. Independent room registries keep movement,
// collisions and pet transfer separate from the original home furniture.
function shopShell(g,kind){
 const bankStyle=kind==='bank',coffeeStyle=kind==='cafe',wall=bankStyle?0xf5e9d6:coffeeStyle?0xf5ddd2:0xe2ebd8,trim=bankStyle?0xbbad91:coffeeStyle?0xd1a58d:0xa6b698;
 slab(g,13.6,10.4,.35,.42,0xc4a186,0,.025,0);
 const geo=new T.BoxGeometry(.96,.035,.46),nx=13,nz=20,tiles=new T.InstancedMesh(geo,mat(0xffffff),nx*nz),obj=new T.Object3D(),colors=bankStyle?[0xe2c7a8,0xe9d0b4,0xf0d8bc]:coffeeStyle?[0xd9b899,0xe5c4a5,0xe9cdae]:[0xdcc0a0,0xe6c9a8,0xf0d4b5];let index=0;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){obj.position.set(-5.76+i*.96,.064,-4.56+j*.48);obj.updateMatrix();tiles.setMatrixAt(index,obj.matrix);tiles.setColorAt(index++,new T.Color(colors[(i*7+j*3)%colors.length]))}tiles.receiveShadow=true;g.add(tiles);
 box(g,13.65,4.35,.32,wall,0,2.20,-5.08);box(g,.32,4.35,10.4,wall,-6.65,2.20,0);
 // Delicate wallpaper, rendered with one texture per wall rather than hundreds of meshes.
 const paper=document.createElement('canvas');paper.width=512;paper.height=256;const pc=paper.getContext('2d');
 pc.fillStyle='#'+wall.toString(16).padStart(6,'0');pc.fillRect(0,0,512,256);
 pc.strokeStyle=bankStyle?'#d5cfb977':coffeeStyle?'#d6ac9b66':'#a9c49b66';pc.lineWidth=1.5;
 for(let x=12;x<512;x+=32){pc.beginPath();pc.moveTo(x,0);pc.lineTo(x,256);pc.stroke();for(let y=16;y<256;y+=35){pc.beginPath();pc.ellipse(x+7,y,3,6,-.60,0,Math.PI*2);pc.ellipse(x-7,y+7,3,6,.60,0,Math.PI*2);pc.stroke()}}
 const pattern=new T.CanvasTexture(paper);pattern.colorSpace=T.SRGBColorSpace;pattern.wrapS=T.RepeatWrapping;pattern.repeat.set(3,1);
 const paperMat=new T.MeshStandardMaterial({map:pattern,roughness:1});const back=new T.Mesh(new T.PlaneGeometry(13.27,3.04),paperMat);back.position.set(0,2.68,-4.905);g.add(back);
 const side=new T.Mesh(new T.PlaneGeometry(10.0,3.04),paperMat);side.rotation.y=Math.PI/2;side.position.set(-6.475,2.68,0);g.add(side);
 for(let y of [.17,1.13,4.35]){box(g,13.63,.15,.37,trim,0,y,-5.06);box(g,.37,.15,10.36,trim,-6.64,y,0)}
 box(g,13.25,.96,.06,0xd6b894,0,.59,-4.88);box(g,.06,.96,10.0,0xd6b894,-6.45,.59,0);
 for(let x=-6.1;x<=6.2;x+=.78)box(g,.038,.84,.04,0xbfa07d,x,.61,-4.82);
 for(let z=-4.6;z<4.9;z+=.78)box(g,.04,.84,.038,0xbfa07d,-6.40,.61,z);
 const window=group(g,-6.42,0,-.8);window.rotation.y=Math.PI/2;
 archPanel(window,2.64,2.65,.09,0xc29a74,0,1.32,0);archPanel(window,2.38,2.40,.05,0x9bc5d2,0,1.44,.10);
 box(window,.072,2.36,.09,0xffebce,0,2.62,.20);for(let yy of [2.05,2.82])box(window,2.36,.075,.09,0xffebce,0,yy,.20);
 slab(window,2.85,.42,.11,.16,0xd9b894,0,1.40,.20);
 for(let side of [-1,1]){for(let j=0;j<4;j++)ball(window,.15,0xd5b29e,side*(1.35+j*.11),2.45,.13,.59,6.2,.72);box(window,.44,.12,.16,0xf3d9ac,side*1.48,2.05,.28)}
 const rug=slab(g,6.0,4.2,1.6,.075,bankStyle?0xb9adce:coffeeStyle?0xcc9e99:0xa7b99c,0,.15,1.95);
 slab(g,5.72,3.95,1.48,.035,bankStyle?0xd7c8e0:coffeeStyle?0xf0d4c5:0xd0ddbc,0,.18,1.95);
 for(let k=0;k<16;k++){let a=k*Math.PI/8;ball(g,.09,0xf7e8c2,Math.cos(a)*2.35,.205,1.95+Math.sin(a)*1.62,1.45,.12,.7)}
 const markRug=group(g,0,.264,1.95);
 const motif=document.createElement('canvas');motif.width=512;motif.height=360;const mc=motif.getContext('2d');mc.clearRect(0,0,512,360);
 mc.strokeStyle='#fff5df';mc.fillStyle='#fff5df';mc.lineWidth=4;mc.beginPath();mc.ellipse(256,180,223,145,0,0,Math.PI*2);mc.stroke();mc.lineWidth=2;mc.beginPath();mc.ellipse(256,180,211,133,0,0,Math.PI*2);mc.stroke();
 for(let i=0;i<20;i++){let a=i*Math.PI/10;mc.save();mc.translate(256+184*Math.cos(a),180+110*Math.sin(a));mc.rotate(a);mc.beginPath();mc.ellipse(0,0,5,12,0,0,Math.PI*2);mc.fill();mc.restore()}
 mc.font='bold 77px serif';mc.textAlign='center';mc.textBaseline='middle';mc.fillText(bankStyle?'♡':coffeeStyle?'☕':'✿',256,180);
 const mt=new T.CanvasTexture(motif);mt.colorSpace=T.SRGBColorSpace;let mm=new T.Mesh(new T.PlaneGeometry(5.58,3.80),new T.MeshBasicMaterial({map:mt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));mm.rotation.x=-Math.PI/2;mm.position.y=.010;markRug.add(mm);
 for(let xx of [-3.2,3.1]){let lamp=group(g,xx,0,-3.0);cylinder(lamp,.035,.035,.49,0xa98057,0,4.0,0,8);cylinder(lamp,.17,.53,.34,0xc8a66d,0,3.65,0,16);let glow=ball(lamp,.23,0xffe4a2,0,3.50,0,1,.5,1);glow.material=mat(0xffe4a2).clone();glow.material.emissive.setHex(0xffc369);glow.material.emissiveIntensity=.55}
 const warm=new T.PointLight(0xffd6a1,10,15,1.8);warm.position.set(0,3.7,1);g.add(warm);
 const out=group(g,0,0,4.53);slab(out,2.1,.94,.22,.075,0xb4c19e,0,.16,0);for(let i=0;i<4;i++)box(out,1.65,.015,.038,0xf2e9cc,0,.20,-.27+i*.17);return out
}
function bookProp(g,x,y,z,cover=0xb78283){let b=group(g,x,y,z);slab(b,1.38,.94,.10,.10,cover,0,.12,0);
 for(let sign of [-1,1]){let page=slab(b,.64,.83,.065,.073,0xfff0d5,sign*.33,.19,0);page.rotation.z=sign*.095;for(let j=0;j<6;j++){let line=box(b,.42-(j%3)*.035,.012,.024,0xc7aa83,sign*.33,.215,-.30+j*.115);line.rotation.z=sign*.095}}
 box(b,.065,.018,.55,0xc7837c,.06,.21,.24);return b
}
function archiveShelf(g,x,z,w=2.6){let p=group(g,x,0,z);slab(p,w+.23,1.02,.20,.20,0xba936f,0,3.31,0);slab(p,w+.30,1.06,.21,.11,0xe0bf9a,0,3.40,0);box(p,w-.24,2.97,.13,0xc3a282,0,1.60,-.34);for(let side of [-1,1]){cylinder(p,.055,.075,2.95,0xe2c19e,side*(w/2-.03),1.60,.41,12);ball(p,.10,0xd6b48d,side*(w/2-.03),3.15,.41)}
 for(let side of [-1,1])box(p,.15,3.1,.82,0xbf9876,side*(w/2-.07),1.62,0);
 for(let yy of [.25,1.06,1.83,2.60,3.08])slab(p,w,.81,.06,.11,0xd1ae89,0,yy,0);
 for(let row=0;row<3;row++){let y=[1.06,1.83,2.60][row];for(let i=0;i<Math.floor((w-.3)/.25);i++){let ht=.36+(i%3)*.10,xx=-w/2+.24+i*.25,col=[0xc18c8f,0x92a991,0xd6b278,0xa5a1c0,0x83b0b4][(row*2+i)%5];box(p,.185,ht,.49,col,xx,y+ht/2,.03);box(p,.145,.035,.02,0xf1ddac,xx,y+.12,.287);box(p,.11,.028,.022,0xf1ddac,xx,y+ht-.08,.287)}}
 for(let side of [-1,1]){slab(p,w*.43,.70,.11,.54,0xd6b48e,side*w*.245,.78,.02);slab(p,w*.35,.09,.035,.37,0xe4c7a3,side*w*.245,.70,.42);ball(p,.066,0xb28a57,side*w*.245,.52,.50)}
 let vine=group(p,w*.32,3.18,.17);cylinder(vine,.20,.15,.29,0xd8ac91,0,.15,0,10);for(let i=0;i<9;i++){let a=i*2.4;ball(vine,.14,i%2?0x8aa77a:0xa5bd8b,Math.cos(a)*.23,.36-i*.065,Math.sin(a)*.15,.9,.50,1.2)}
 return p
}
function roomPlant(g,x,z){let p=group(g,x,0,z);cylinder(p,.30,.21,.42,0xc6a7ca,0,.22,0,12);cylinder(p,.285,.285,.045,0x8e795f,0,.43,0,12);for(let i=0;i<8;i++){let a=i*2.4;const stem=ball(p,.23,i%2?0x80a67a:0x9ebd83,Math.cos(a)*.22,.62+(i%3)*.20,Math.sin(a)*.19,.64,1.55,.40);stem.rotation.z=Math.sin(a)*.60;stem.rotation.x=Math.cos(a)*.54}return p}
function comfyChair(g,x,z,rotation,col=0xd8a9ab){
 const p=group(g,x,0,z);p.rotation.y=rotation;
 for(let xx of [-.49,.49])for(let zz of [-.43,.43]){let leg=cylinder(p,.055,.095,.26,0xae8766,xx,.15,zz,12);leg.rotation.z=xx*.14}
 slab(p,1.52,1.40,.40,.37,col,0,.58,0);
 const seat=ball(p,.65,0xf0c9c5,0,.71,.08,1.03,.24,.84);ball(p,.70,col,0,1.24,-.41,1.04,.94,.37);
 for(let side of [-1,1]){ball(p,.35,col,side*.59,.99,.02,.57,.82,1.89);ball(p,.19,0xecc0bb,side*.59,1.16,.06,.77,.48,2.65)}
 for(let side of [-1,1])for(let i=0;i<2;i++)ball(p,.047,0xb4878c,side*.22,1.21+i*.27,-.132,1,.92,.40);
 const pillow=slab(p,.65,.43,.17,.24,0xf2d6a0,.07,1.24,-.05);pillow.rotation.z=.13;
 for(let i=0;i<3;i++)box(p,.027,.23,.032,0xe0b580,-.12+i*.19,1.12,.18);
 return p
}
function clerkModel(g,x,z,variant='bank'){const p=group(g,x,0,z),a=group(p,0,0,0);
 const skirt=mesh(a,new T.LatheGeometry([new T.Vector2(.29,.45),new T.Vector2(.32,.62),new T.Vector2(.23,.94),new T.Vector2(.18,1.04)],16),variant==='cafe'?0xd5a09a:variant==='library'?0xa8a3c4:0x819a92);ball(a,.22,0xffead6,0,1.06,0,1,.45,.8);
 for(let side of [-1,1]){ball(a,.10,0xffdbc4,side*.135,.30,0,.8,1.35,.8);ball(a,.145,0x796d65,side*.135,.14,.04,.82,.54,1.13)}
 ball(a,.49,variant==='library'?0x9a7654:0x6e5043,0,1.52,-.055,1.02,1.06,1.03);ball(a,.445,0xffdec5,0,1.50,.10,.96,.94,.94);
 const hairTone=variant==='library'?0x987657:0x6e5043;
 for(let side of [-1,1]){let q=ball(a,.22,hairTone,side*.35,1.53,-.05,.69,1.45,1.10);q.rotation.z=side*.12}
 for(let i=0;i<4;i++){let q=ball(a,.235,hairTone,-.27+i*.16,1.80+.025*Math.cos(i),.215,.70,.50,.86);q.rotation.z=.56-i*.24}
 if(variant==='library'){for(let i=0;i<2;i++)ball(a,.17,hairTone,.35,1.32-i*.24,-.1,.72,1.35,.8)}else{ball(a,.21,hairTone,0,1.97,-.20,1.05,.80,1)}
 const apron=slab(a,.41,.13,.065,.38,variant==='library'?0xe2d7ee:0xf9e5c8,0,.86,.17);for(let side of [-1,1])box(a,.045,.32,.05,0xffe6cf,side*.15,.95,.24);
 ball(a,.20,0x6e5043,0,1.84,-.14,1,.83,1);for(let side of [-1,1]){ball(a,.14,0x6e5043,side*.32,1.28,-.04,.66,1.47,.8);let bow=ball(a,.11,0xf1ce7f,side*.09,1.85,.02,1.1,.57,.6);bow.rotation.z=side*.38;let eye=ball(a,.066,0x493d38,side*.15,1.54,.505,.83,1.35,.39);eye.name='blink';ball(eye,.022,0xfff9ec,-.017,.022,.025,1,1,.7);ball(a,.054,0xe8a69c,side*.25,1.415,.472,1,.49,.24);ball(a,.075,0xffd6b9,side*.411,1.47,.04,.6,1,1)}
 ball(a,.044,0xeac47d,0,1.85,.055);ball(a,.022,0xd6a18c,0,1.455,.53,1,.63,.5);mesh(a,new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.042,1.388,.505),new T.Vector3(0,1.354,.527),new T.Vector3(.042,1.388,.505)),8,.009,5,false),0xa86d60);
 const hands=[];for(let side of [-1,1]){let arm=group(a,side*.25,.99,0);ball(arm,.09,0xffe8d1,0,-.12,.03,.86,1.55,.86);ball(arm,.078,0xffd8bf,0,-.27,.07);arm.rotation.z=side*.17;hands.push(arm)}
 slab(a,.24,.10,.035,.08,0xf2d08f,0,.92,.255);return {g:p,body:a,hands,eyes:a.children.filter(m=>m.name==='blink'),wave:0}
}
// The home keeps its original interactive furniture. Add a bed alcove and
// small wall decorations without taking away usable floor or existing save IDs.
function alcoveBed(g,x,z){const p=group(g,x,0,z);slab(p,2.0,2.70,.25,.36,0xc6a58b,0,.42,0);slab(p,1.87,2.54,.22,.29,0xfff0d9,0,.69,0);slab(p,2.05,.28,.13,1.12,0xc1a5b8,0,1.48,-1.28);slab(p,1.90,1.74,.27,.20,0xc5b7d9,0,.87,.32);for(let side of [-1,1])ball(p,.42,0xf7e3d7,side*.45,.80,-.85,.95,.35,.66);for(let i=0;i<5;i++)box(p,1.72,.012,.027,0xe0d4ea,0,.884,-.3+i*.31);return p}
const homeBed=alcoveBed(inside,-4.55,2.50);homeBed.rotation.y=Math.PI/2;block(roomBlocks,-4.55,2.50,2.75,2.05);
wallPrint(inside,-4.0,2.96,-4.87,1.52,1.10,'#bd9dbb');
roomPlant(inside,5.75,3.5);
const bankExit=shopShell(bankRoom,'bank');
mark(bankExit,bankObjects,'bank-exit','出门','↗','','返回街道',[0,.55,0]);
const bankShelf=archiveShelf(bankRoom,-4.55,-4.25,2.7);block(bankBlocks,-4.55,-4.25,2.9,1.0);mark(bankShelf,bankObjects,'bank-shelf','月份账册','📚','','翻阅账册',[0,3.36,0]);
const counter=group(bankRoom,.50,0,-1.3);
slab(counter,6.7,1.52,.68,1.16,0xb9a5b7,0,1.21,0);slab(counter,6.94,1.78,.72,.19,0xe6c6a2,0,1.40,0);slab(counter,6.72,1.59,.65,.12,0xc7a682,0,.22,0);
for(let i=0;i<24;i++){let xx=-2.75+i*.24;box(counter,.066,.77,.055,0xccb7cb,xx,.72,.78)}
for(let i=0;i<7;i++){let xx=-2.77+i*.92;slab(counter,.76,.10,.07,.82,0xd7c5d9,xx,1.13,.79);box(counter,.62,.035,.035,0xb99270,xx,.39,.84)}
facadeText(counter,'✦  小镇银行  ✦',0,.73,.91,1.70,.54,'#fff2d1','#8d819e');
block(bankBlocks,.50,-1.3,7.05,1.86);
const ledger=bookProp(counter,-1.72,1.41,.10);mark(ledger,bankObjects,'bank-ledger','账本','📖','','翻开账本',[0,.44,0]);
const bell=group(counter,.12,1.42,.27);cylinder(bell,.18,.20,.055,0xd0a35d,0,.03,0,16);ball(bell,.16,0xe5c471,0,.13,0,1,.73,1);ball(bell,.047,0xe4c47e,0,.26,0);mark(bell,bankObjects,'bank-bell','小铃铛','♪','','按铃',[0,.35,0]);
const pig=group(counter,2.26,1.43,.04);ball(pig,.37,0xe9a5ad,0,.38,0,1.20,.92,1.03);ball(pig,.205,0xf5bfc4,0,.34,.30,1.05,.65,.57);
for(let side of [-1,1]){ball(pig,.12,0xe9a5ad,side*.24,.66,.08,.62,1.20,.57);ball(pig,.07,0xf4c8cc,side*.24,.67,.137,.65,1.02,.32);ball(pig,.032,0x875a60,side*.14,.47,.32,.8,1,1);ball(pig,.024,0xc3838b,side*.07,.34,.411);for(let z of [-.20,.20])ball(pig,.10,0xe9a5ad,side*.21,.095,z,.8,1.0,.8)}
box(pig,.25,.025,.054,0x955b63,0,.729,-.05);mark(pig,bankObjects,'bank-pig','储蓄罐','♡','','查看储蓄',[0,.89,0]);
const terminal=group(counter,.88,1.43,-.18);slab(terminal,.72,.52,.10,.10,0xb5a79b,0,.10,0);box(terminal,.11,.36,.11,0x988b82,0,.29,0);let monitor=box(terminal,.83,.60,.12,0x8f9c95,0,.58,0);monitor.rotation.x=-.11;
const clerk=clerkModel(bankRoom,.10,-2.64);clerk.g.scale.setScalar(1.16);mark(clerk.g,bankObjects,'bank-clerk','栗栗 · 店员','✦','','打招呼',[0,2.12,0],5);
const targetBoard=group(bankRoom,3.55,0,-4.84);
slab(targetBoard,3.32,.20,.12,1.95,0xb68e6e,0,3.78,0);const boardCanvas=document.createElement('canvas');boardCanvas.width=640;boardCanvas.height=380;const bc=boardCanvas.getContext('2d');bc.fillStyle='#6c897e';bc.fillRect(0,0,640,380);bc.strokeStyle='#e5d6ad';bc.lineWidth=6;bc.strokeRect(15,15,610,350);bc.fillStyle='#fff0c9';bc.textAlign='center';bc.font='bold 53px sans-serif';bc.fillText('储蓄心愿',320,98);bc.font='72px serif';bc.fillText('♡',320,200);bc.font='28px sans-serif';bc.fillText('翻开真实储蓄记录',320,295);const boardTex=new T.CanvasTexture(boardCanvas);boardTex.colorSpace=T.SRGBColorSpace;const boardMesh=new T.Mesh(new T.PlaneGeometry(3.1,1.72),new T.MeshBasicMaterial({map:boardTex}));boardMesh.position.set(0,2.80,.18);targetBoard.add(boardMesh);
mark(targetBoard,bankObjects,'bank-goal','储蓄心愿','♡','','查看目标',[0,3.87,0]);
facadeText(bankRoom,'栗栗的银行',.05,3.55,-4.85,2.36,.58,'#fff0c9','#ab8563');
const chair=comfyChair(bankRoom,4.75,2.65,-.35);block(bankBlocks,4.75,2.65,1.55,1.52);mark(chair,bankObjects,'bank-chair','软软的椅子','☕','','坐下',[0,1.76,0]);
const coffeeTable=group(bankRoom,3.17,0,2.40);cylinder(coffeeTable,.60,.60,.14,0xe0b68e,0,.66,0,22);for(let i=0;i<3;i++){let a=i*2.094;cylinder(coffeeTable,.065,.085,.57,0xb4906c,Math.cos(a)*.34,.30,Math.sin(a)*.34,8)}
const vase=group(coffeeTable,0,.72,0);cylinder(vase,.16,.12,.27,0xd2b4cb,0,.14,0,12);hydrangea(vase,0,.19,0,.65,true);
block(bankBlocks,3.17,2.4,1.15,1.15);
roomPlant(bankRoom,-5.52,3.25);roomPlant(bankRoom,5.68,-3.62);
const sideCabinet=group(bankRoom,-5.25,0,1.45);slab(sideCabinet,1.24,.78,.12,.80,0xd1ae88,0,.85,0);hydrangea(sideCabinet,0,.88,0,1.0,true);
block(bankBlocks,-5.25,1.45,1.3,.85);
// A smaller reading room, with an actual archive shelf and open book.
const libraryExit=shopShell(libraryRoom,'library');mark(libraryExit,libraryObjects,'library-exit','出门','↗','','返回街道',[0,.55,0]);
for(let i=0;i<3;i++){let x=-4.2+i*3.4,p=archiveShelf(libraryRoom,x,-4.12,2.75);block(libraryBlocks,x,-4.12,2.9,1.0);mark(p,libraryObjects,'library-shelf-'+i,['日记书架','生活档案','待办信件'][i],'📚','','翻阅',[0,3.4,0])}
const libraryDesk=group(libraryRoom,0,0,-.75);slab(libraryDesk,3.1,1.4,.20,.18,0xd8b38d,0,1.02,0);for(let x of [-1.20,1.20])for(let z of [-.48,.48])cylinder(libraryDesk,.075,.095,.87,0xbd9571,x,.46,z,8);block(libraryBlocks,0,-.75,3.2,1.5);
const libraryBook=bookProp(libraryDesk,0,1.03,0,0xa0ad92);mark(libraryBook,libraryObjects,'library-book','打开日记','📖','','翻开日记',[0,.5,0]);
const libraryClerk=clerkModel(libraryRoom,3.70,-.80,'library');mark(libraryClerk.g,libraryObjects,'library-clerk','米粒 · 管理员','✦','','打招呼',[0,2.15,0]);
const libChair=comfyChair(libraryRoom,-4.5,1.95,.25,0xb9b1ce);block(libraryBlocks,-4.5,1.95,1.55,1.52);mark(libChair,libraryObjects,'library-chair','阅读椅','☕','','坐下',[0,1.76,0]);
roomPlant(libraryRoom,5.5,3.0);roomPlant(libraryRoom,-5.5,-2.5);

function wallPrint(g,x,y,z,w,h,variant){
 const cn=document.createElement('canvas');cn.width=256;cn.height=192;let ctx=cn.getContext('2d');ctx.fillStyle='#f8edda';ctx.fillRect(0,0,256,192);ctx.fillStyle='#dcc3a4';ctx.fillRect(10,10,236,172);ctx.fillStyle='#f8f0df';ctx.fillRect(18,18,220,156);
 ctx.fillStyle='#bad3ce';ctx.fillRect(25,25,206,95);ctx.fillStyle='#fff0c0';ctx.beginPath();ctx.arc(183,58,21,0,7);ctx.fill();
 for(let i=0;i<3;i++){ctx.fillStyle=['#a1b9a0','#849e85','#75977d'][i];ctx.beginPath();ctx.moveTo(25,135);ctx.quadraticCurveTo(90+i*35,42+i*19,231,135);ctx.lineTo(231,165);ctx.lineTo(25,165);ctx.fill()}
 ctx.fillStyle='#f0d9c4';ctx.fillRect(100,105,50,41);ctx.fillStyle=variant;ctx.beginPath();ctx.moveTo(93,106);ctx.lineTo(125,83);ctx.lineTo(157,106);ctx.fill();ctx.fillStyle='#8c735c';ctx.fillRect(120,125,13,21);const tex=new T.CanvasTexture(cn);tex.colorSpace=T.SRGBColorSpace;let q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));q.position.set(x,y,z);g.add(q)
}
function tinyBooks(g,x,y,z){for(let i=0;i<3;i++)slab(g,.58-i*.06,.40,.03,.095,[0x99b49f,0xd4a3a6,0xb6a6cc][i],x+.03*i,y+.10*i,z)}
wallPrint(bankRoom,-1.9,2.97,-4.86,1.30,1.02,'#a9a0c7');wallPrint(libraryRoom,5.6,2.92,-4.86,1.3,1.0,'#ca9d8c');
tinyBooks(coffeeTable,-.29,.75,.1);
for(let i=0;i<3;i++){let jar=group(counter,2.68+i*.15,1.45,-.36+i*.09);cylinder(jar,.12,.14,.33,0xe4bb85,0,.17,0,12);cylinder(jar,.13,.13,.06,0xc99768,0,.36,0,12);for(let j=0;j<2;j++)box(jar,.19,.04,.03,0xf4e0ae,0,.12+j*.10,.13)}
function animateClerks(dt){for(const c of [clerk,libraryClerk]){c.body.position.y=.018*Math.sin(elapsed*2.3);const scale=elapsed%4.8>4.62?.12:1;for(const e of c.eyes)e.scale.y=1.35*scale;if(c.wave>0){c.wave=Math.max(0,c.wave-dt);c.hands[1].rotation.x=-1.45;c.hands[1].rotation.z=-.35+.26*Math.sin(elapsed*9)}else{c.hands[1].rotation.x=0;c.hands[1].rotation.z=.17}}}

const avatar=group(scene,0,0,0),body=group(avatar,0,0,0);const skin=0xffddc4,hair=0x745443;
const shadow=mesh(avatar,new T.CircleGeometry(.43,24),0x72905e,0,.025,0,false);shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.75,1);
const torso=mesh(body,new T.LatheGeometry([new T.Vector2(.27,.52),new T.Vector2(.36,.57),new T.Vector2(.34,.78),new T.Vector2(.29,.97),new T.Vector2(.22,1.09)],16),0xeab6b5);ball(body,.16,skin,0,1.12,0,1,.6,1);
const collar=ball(body,.20,0xffefd9,0,1.055,.13,1,.30,.77);for(let yy of [.91,.80,.69])ball(body,.035,0xf6e4c5,0,yy,.32,1,1,.48);
ball(body,.51,hair,0,1.51,-.045,1.02,1.04,1.05);ball(body,.458,skin,0,1.49,.10,.96,.95,.90);
for(let sign of [-1,1]){ball(body,.09,skin,sign*.405,1.46,.065,.66,1,1);for(let i=0;i<3;i++){let l=ball(body,.17,hair,sign*(.36+i*.018),1.41-i*.14,-.075-i*.01,.68,1.48,.85);l.rotation.z=sign*.17}}
for(let i=0;i<5;i++){let xx=-.30+i*.135;let lock=ball(body,.18,hair,xx,1.76+.045*Math.cos(i),.26,.86,.72,.85);lock.rotation.z=.44-i*.19}
const bun=ball(body,.24,hair,0,1.99,-.15,1.05,.87,.98);const bow=group(body,0,1.93,-.37);for(let sign of [-1,1]){let b=ball(bow,.13,0xf2d7bd,sign*.095,0,0,1.12,.62,.52);b.rotation.z=sign*.35}ball(bow,.065,0xf6e2c9,0,0,.015);
const cap=group(body,0,1.90,.02);ball(cap,.39,0xe3c5a0,0,.06,0,1,.55,.94);ball(cap,.43,0xe9d2af,0,-.04,.04,1,.115,1.06);cap.visible=false;
let eyes=[];for(let xx of [-.148,.148]){const e=ball(body,.071,0x584238,xx,1.53,.497,.79,1.32,.43);eyes.push(e);ball(e,.024,0xfff5e6,-.018,.026,.030,1,1,.65);ball(body,.060,0xeab0a2,xx*1.67,1.405,.439,1,.47,.24)}
ball(body,.026,0xe3a28f,0,1.44,.511,1,.65,.64);const smile=mesh(body,new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.043,1.377,.487),new T.Vector3(0,1.353,.502),new T.Vector3(.043,1.377,.487)),8,.008,5,false),0xa87364);

let legs=[],shins=[],arms=[];for(let i of [-1,1]){let l=group(body,i*.155,.53,0);ball(l,.145,0xffe8d3,0,-.12,0,.85,1.1,.95);let sh=group(l,0,-.24,0);ball(sh,.13,0xffe8d3,0,-.075,0,.8,.95,.9);ball(sh,.17,0xd7ac9e,0,-.18,.06,.86,.55,1.2);shins.push(sh);legs.push(l);let a=group(body,i*.36,.99,0);ball(a,.13,0xeab6b5,0,-.15,0,.8,1.8,.95);ball(a,.10,skin,0,-.35,0);ball(a,.105,0xffeed7,0,-.27,0,1,.35,1);a.rotation.z=i*.15;arms.push(a)}
avatar.scale.setScalar(1.13);
let mode='island',night=false,lampOn=true,angle=.36,zoom=1,center=new T.Vector3(0,0,0),goal=null,active=null,walking=false,blinkTimer=0,elapsed=0,toastTimer,flowers=0;avatar.position.set(-1.7,0,3.8);
const keys=new Set(),held=new Set(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.08);
const objectSets={island:worldObjects,room:roomObjects,bank:bankObjects,library:libraryObjects},blockSets={island:worldBlocks,room:roomBlocks,bank:bankBlocks,library:libraryBlocks},sceneSets={island,room:inside,bank:bankRoom,library:libraryRoom};const objects=()=>objectSets[mode],blocks=()=>blockSets[mode];
function valid(x,z){if(mode==='island'&&save.expanded&&x>=18.9&&x<=25.5&&Math.abs(z)<=4.35)return !worldBlocks.some(b=>Math.abs(x-b.x)<b.w/2+.25&&Math.abs(z-b.z)<b.d/2+.25);const limit=mode==='island'?[19.15,15.9]:[6.0,4.55];if(Math.abs(x)>limit[0]||Math.abs(z)>limit[1])return false;if(mode==='island'&&Math.abs(x)>15.5&&Math.abs(z)>12.2&&Math.hypot(Math.abs(x)-15.5,Math.abs(z)-12.2)>3.6)return false;return !blocks().some(b=>Math.abs(x-b.x)<b.w/2+.25&&Math.abs(z-b.z)<b.d/2+.25)}
function move(dx,dz){let p=avatar.position;if(valid(p.x+dx,p.z))p.x+=dx;if(valid(p.x,p.z+dz))p.z+=dz}
function setLight(){scene.background=new T.Color(mode==='island'?(night?0x607587:0xb7d6cf):(night?0x9c93a8:0xe6dfd4));scene.fog=new T.Fog(night?0x384c67:0xcce2de,52,105);hemi.intensity=mode==='island'?(night?1.20:1.78):(night?1.55:1.95);hemi.color.set(night?0xb5c7f9:0xfff3de);sun.intensity=mode==='island'?(night?.73:2.18):(night?1.14:1.65);sun.color.set(night?0xb6c4ee:0xfff2d7);bulb.intensity=lampOn?(night?16:4):0;for(const m of [...streetLights,...windowGlows]){m.material.emissiveIntensity=night?1.15:.13;if(windowGlows.includes(m)&&m.material.color.getHex()===0x9fc9d1)m.material.emissiveIntensity=night?.9:.08}$('light').textContent=night?'☾ 夜晚':'☀ 白天'}
night=new Date().getHours()<6||new Date().getHours()>=19;setLight();
function labels(){const el=$('labels');el.replaceChildren();for(let item of objects()){let d=document.createElement('button');d.type='button';d.className='label';d.textContent=item.icon+' '+item.title;d.dataset.object=item.id;d.onclick=()=>show(item);el.append(d);item.label=d}}
function resize(){renderer.setSize(game.clientWidth,game.clientHeight,false);let asp=game.clientWidth/game.clientHeight,half=(mode==='island'?(asp<.85?24:13.8):mode==='room'?8.7:asp<.85?13.4:8.1)/zoom;camera.left=-half*asp;camera.right=half*asp;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix()}
function cameraUpdate(){if(mode!=='island')angle=T.MathUtils.clamp(angle,.20,.65);let radius=35;camera.position.set(center.x+Math.sin(angle)*radius,center.y+(mode==='island'?29:35),center.z+Math.cos(angle)*radius);camera.lookAt(center);camera.updateMatrixWorld()}
function switchMode(next){const previous=mode;stopGesture();standUp();closeCollection();pendingAction=null;route=[];if(buildMode)endBuild();$('growth').hidden=true;$('wardrobe').hidden=true;mode=next;$('build-toggle').hidden=next==='bank'||next==='library';for(const [id,g] of Object.entries(sceneSets))g.visible=id===next;
 if(next==='island'){const origin=previous==='bank'?bank:previous==='library'?archiveHouse:house;const p=new T.Vector3(0,0,origin.userData.dim[1]/2+1.65).applyAxisAngle(new T.Vector3(0,1,0),origin.rotation.y).add(origin.position);avatar.position.copy(p);if(!valid(p.x,p.z)){const originP=p.clone();let found=false;for(let r of [.5,1,1.5,2,2.5]){for(let k=0;k<16;k++){let a=k*Math.PI/8;let x=originP.x+Math.cos(a)*r,z=originP.z+Math.sin(a)*r;if(valid(x,z)){avatar.position.set(x,0,z);found=true;break}}if(found)break}if(!found)avatar.position.set(-1.7,0,3.8)}}else avatar.position.set(0,0,3.45);
 goal=null;active=null;center.set(0,next==='island'?0:1.0,0);angle=next==='island'?.36:next==='room'?.43:.45;zoom=1;
 $('place').textContent={island:'花园庭院',room:'手帐小屋',bank:'栗栗的银行',library:'米粒的档案馆'}[next];game.dataset.mode=mode;transferBird(next);closePanel();labels();resize();cameraUpdate();setLight()
}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function closePanel(){ $('panel').hidden=true;active=null;}
function show(item){
 if(collectionOpen())closeCollection();
 if(buildMode){const id=mode==='room'?({journal:'desk',radio:'desk'}[item.id]||item.id):item.id;if(editable.has(id))selectBuild(id);else toast('这个物品不能移动');return}
 closePanel();game.dataset.interaction=item.id;activate(item)
}
function act(){if(active)activate(active)}
function activate(item){
 if(['bench','bench2','sofa','park-bench','bank-chair','library-chair'].includes(item.id)||editable.get(item.id)?.state.type==='bench'){startSit(item);return}
 stopGesture();standUp();pendingAction=null;route=[];goal=null;
 switch(item.id){
 case 'house':goToItem(item,()=>switchMode('room'),new T.Vector3(0,0,house.userData.dim[1]/2+1.65));break;
 case 'bank-exit':case 'library-exit':case 'exit':goToItem(item,()=>switchMode('island'),new T.Vector3(0,0,-.45));break;
 case 'journal':goToItem(item,()=>{location.href='../'},new T.Vector3(0,-1.18,1.0));break;
 case 'radio':goToItem(item,()=>{location.href='../'},new T.Vector3(0,-1.19,1.05));break;
 case 'lamp':lampOn=!lampOn;setLight();shade.material=mat(lampOn?0xffe4be:0xd1bdab);break;
 case 'bank':goToItem(item,()=>switchMode('bank'),new T.Vector3(0,0,bank.userData.dim[1]/2+2.35));break;
 case 'archive':goToItem(item,()=>switchMode('library'),new T.Vector3(0,0,archiveHouse.userData.dim[1]/2+2.0));break;
 case 'bank-clerk':clerk.wave=2.6;openCollection('clerk');break;
 case 'bank-bell':clerk.wave=2.6;toast('叮铃♪ 栗栗抬起头。');break;
 case 'bank-ledger':goToItem(item,()=>openCollection('ledger'),new T.Vector3(0,0,1.22));break;
 case 'bank-pig':goToItem(item,()=>openCollection('savings'),new T.Vector3(0,0,1.32));break;
 case 'bank-goal':openCollection('savings');break;
 case 'bank-shelf':openCollection('history');break;
 case 'library-clerk':libraryClerk.wave=2.6;openCollection('librarian');break;
 case 'library-book':case 'library-shelf-0':openCollection('journal');break;
 case 'library-shelf-1':openCollection('archive');break;
 case 'library-shelf-2':openCollection('plans');break;
 case 'bird':petPause=3.0;birdReaction=2.2;earn('bird',3);game.dataset.petAction='greet';break;
 case 'fountain':goToItem(item,()=>{earn('fountain',3);playGesture('wish',2.0)},new T.Vector3(0,0,1.80));break;
 case 'shelf':goToItem(item,()=>playGesture('read',4),new T.Vector3(0,0,.92));break;
 
 case 'sign':toast('点击设施直接互动 · 拖动旋转 · 滚轮缩放');break;
 default:if(editable.get(item.id)?.state.type==='bunny'){item.g.rotation.y+=.5;earn('bunny',2);playGesture('greet',1.6)}
 }
}
function goToItem(item,done,local){
 item.g.updateWorldMatrix(true,false);const original=item.g.localToWorld(local.clone());original.y=0;
 const candidates=[original.clone()];for(let r of [.40,.8,1.2,1.7,2.3,3.0])for(let i=0;i<16;i++){let a=i*Math.PI/8;candidates.push(new T.Vector3(original.x+Math.cos(a)*r,0,original.z+Math.sin(a)*r))}
 for(const p of candidates){if(!valid(p.x,p.z))continue;if(avatar.position.distanceTo(p)<.18){done();return}let path=routeTo(p);if(path){pendingAction={done};route=path;goal=route.shift();return}}
 toast('入口暂时被挡住了，请检查附近摆件。')
}

function nearest(){let best=null,d=Infinity;for(let item of objects()){let pos=item.g.getWorldPosition(new T.Vector3()),v=avatar.position.distanceTo(pos);if(v<item.range&&v<d){best=item;d=v}}return best}
$('close-panel').onclick=closePanel;$('panel-action').onclick=act;$('hint-close').onclick=()=>$('hint').hidden=true;
$('interact').onclick=()=>{if(seated){standUp();return}let n=nearest();if(n)show(n);else toast('靠近物品，或直接点击它')};
$('light').onclick=()=>{night=!night;setLight()};$('rotate-left').onclick=()=>angle-=Math.PI/4;$('rotate-right').onclick=()=>angle+=Math.PI/4;
function changeZoom(delta){zoom=T.MathUtils.clamp(zoom*delta,.65,2.2);resize()}
$('zoom-in').onclick=()=>changeZoom(1.2);$('zoom-out').onclick=()=>changeZoom(1/1.2);$('reset-camera').onclick=()=>{angle=mode==='island'?.36:mode==='room'?.43:.45;zoom=1;center.set(0,0,0);resize()};
window.addEventListener('resize',resize);window.addEventListener('keydown',e=>{if(collectionOpen()||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)){if(e.code==='Escape')closeCollection();return}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyE','Escape'].includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==='KeyE'&&!e.repeat)$('interact').click();if(e.code==='Escape'){if(buildMode)endBuild();else{$('growth').hidden=true;closePanel()}}}});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();held.clear();document.querySelectorAll('.pad .active').forEach(e=>e.classList.remove('active'))});
for(let b of document.querySelectorAll('[data-move]')){const stop=()=>{held.delete(b.dataset.move);b.classList.remove('active')};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.move);b.classList.add('active')});for(let n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,stop)}
let drag=null;canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,prev:e.clientX,moved:false}});canvas.addEventListener('pointermove',e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;if(drag.moved){angle-=(e.clientX-drag.prev)*.008;drag.prev=e.clientX}});canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('pointerup',e=>{if(!drag)return;let click=!drag.moved;drag=null;if(!click)return;let rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);if(buildMode&&placing){const p=new T.Vector3();if(ray.ray.intersectPlane(plane,p))placeAt(p.x,p.z);return}const hits=ray.intersectObjects(objects().map(i=>i.g),true);if(hits.length){let g=hits[0].object;while(g&&!g.userData.item)g=g.parent;if(g?.userData.item){show(g.userData.item);return}}let point=new T.Vector3();if(ray.ray.intersectPlane(plane,point)){if(buildMode){placeAt(point.x,point.z);return}if(valid(point.x,point.z)){stopGesture();standUp();pendingAction=null;route=[];const path=routeTo(point);if(path){route=path;goal=route.shift()}else goal=null;closePanel()}}});canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0012))},{passive:false});
const clock=new T.Clock();function frame(){const dt=Math.min(clock.getDelta(),.075);elapsed+=dt;let dx=0,dz=0;let u=(keys.has('KeyW')||keys.has('ArrowUp')||held.has('up')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')||held.has('down')?1:0),r=(keys.has('KeyD')||keys.has('ArrowRight')||held.has('right')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')||held.has('left')?1:0);if(buildMode){dx=dz=0;goal=null;}else if(u||r){stopGesture();standUp();pendingAction=null;route=[];goal=null;closePanel();dx=-Math.sin(angle)*u+Math.cos(angle)*r;dz=-Math.cos(angle)*u-Math.sin(angle)*r}else if(goal){dx=goal.x-avatar.position.x;dz=goal.z-avatar.position.z;if(Math.hypot(dx,dz)<.055){if(valid(goal.x,goal.z))avatar.position.copy(goal);goal=route.shift()||null;dx=dz=0;if(!goal&&pendingAction){const p=pendingAction;pendingAction=null;if(p.done)p.done();else finishSit(p)}}}const len=Math.hypot(dx,dz),old=avatar.position.clone();if(len>.001){const s=Math.min(4*dt,len);move(dx/len*s,dz/len*s);avatar.rotation.y=Math.atan2(dx,dz);if(goal&&avatar.position.distanceTo(old)<.001){goal=null;route=[];pendingAction=null;toast('前方有障碍，请换条路')}}walking=avatar.position.distanceTo(old)>.0001;if(seated){seated.progress=Math.min(1,seated.progress+dt/.34);const t=seated.progress*seated.progress*(3-2*seated.progress);avatar.position.lerpVectors(seated.from,seated.to,t)}const seatBlend=seated?seated.progress:0;for(let i=0;i<2;i++){legs[i].rotation.x=seated?-Math.PI/2*seatBlend:walking?Math.sin(elapsed*12+i*Math.PI)*.64:0;shins[i].rotation.x=seated?Math.PI/2*seatBlend:0;arms[i].rotation.x=seated?-.30*seatBlend:walking?-Math.sin(elapsed*12+i*Math.PI)*.38:0}body.position.y=seated?Math.sin(elapsed*2)*.006:walking?Math.abs(Math.sin(elapsed*12))*.045:Math.sin(elapsed*2)*.012;updateBird(dt);updateGesture(dt);animateClerks(dt);blinkTimer+=dt;let eyeScale=blinkTimer%4.2>4.04?.12:1;for(let e of eyes)e.scale.y=1.32*eyeScale;
for(let i=0;i<ripples.length;i++){ripples[i].material.opacity=.19+.13*Math.sin(elapsed*.7+i);ripples[i].scale.x=1+.20*Math.sin(elapsed*.55+i)}
for(let i=0;i<drops.length;i++){let t=(elapsed*.67+i*.11)%1,a=i*2.399;drops[i].position.set(Math.cos(a)*t*.91,1.23+Math.sin(t*Math.PI)*.48-t*.87,Math.sin(a)*t*.91)}
if(!buildMode&&mode==='island'&&game.clientWidth/game.clientHeight<.85){center.x+=(avatar.position.x*.78-center.x)*dt*2;center.z+=(avatar.position.z*.65-center.z)*dt*2}
cameraUpdate();for(let item of objects()){let p=item.g.localToWorld(item.anchor.clone()).project(camera);item.label.style.display=Math.abs(p.x)>1.12||Math.abs(p.y)>1.1?'none':'';item.label.style.left=(p.x*.5+.5)*game.clientWidth+'px';item.label.style.top=(-p.y*.5+.5)*game.clientHeight+'px'}
let n=nearest();$('interact').textContent=seated?'起身 ↗':n?n.action:'探索';game.dataset.drawCalls=String(renderer.info.render.calls);game.dataset.playerX=avatar.position.x.toFixed(3);game.dataset.playerZ=avatar.position.z.toFixed(3);game.dataset.angle=angle.toFixed(3);game.dataset.zoom=zoom.toFixed(2);game.dataset.night=String(night);renderer.render(scene,camera);requestAnimationFrame(frame)}

// Local island save: never touches diary data, and no personal data leaves this browser.
const SAVE='yansuan-island-v2', today=()=>{let d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const defaults={hearts:30,level:1,buildings:{},decor:[],flowers:[],rewards:{},lastCollect:Date.now(),nextId:1,room:{},roads:[],expanded:false,outfit:{shirt:0xeab6b5,hair:0x745443,style:0,accessory:0},memoryDates:[]};
let save;try{let v=JSON.parse(localStorage.getItem(SAVE)||'null');save=v&&typeof v==='object'?{...defaults,...v}:structuredClone(defaults)}catch{save=structuredClone(defaults)}
save.hearts=Number.isFinite(save.hearts)?Math.max(0,Math.floor(save.hearts)):30;save.level=Math.max(1,Math.min(8,Math.floor(Number(save.level)||1)));save.decor=Array.isArray(save.decor)?save.decor.slice(0,80):[];save.flowers=Array.isArray(save.flowers)?save.flowers.slice(0,60):[];save.buildings=save.buildings||{};save.rewards=save.rewards||{};
const editable=new Map(),catalog=[{id:'tree',name:'圆圆树',icon:'🌳',cost:5,level:1,w:1.5,d:1.5},{id:'flower',name:'花簇',icon:'🌷',cost:2,level:1,w:.8,d:.8},{id:'bench',name:'小长椅',icon:'🪑',cost:6,level:2,w:2,d:.8},{id:'lamp',name:'路灯',icon:'💡',cost:8,level:2,w:.7,d:.7},{id:'pond',name:'荷花池',icon:'🪷',cost:12,level:3,w:2.5,d:2.5},{id:'bunny',name:'小兔子',icon:'🐇',cost:15,level:4,w:1,d:1}];
const palette=[0xffe3b7,0xf3d7c8,0xd8e7bf,0xc4dfe4,0xe5d5eb,0xfff1d7],roofs=[0xce887b,0x85a8a0,0xb3a0c5,0xd4ab70,0x749779,0x779ab8];
let buildMode=false,selected=null,placing=null,selectionBox=null;
function persist(){try{localStorage.setItem(SAVE,JSON.stringify(save));$('save-note').textContent='已自动保存 · 本机浏览器'}catch{$('save-note').textContent='浏览器禁止存储，本次布置无法保存'}updateGrowth()}
function collectAmount(){const minutes=Math.max(0,Math.floor((Date.now()-Number(save.lastCollect||Date.now()))/60000));return Math.min(60,minutes*Math.max(1,save.level))}
function updateGrowth(){const cost=save.level*12;$('heart-count').textContent=save.hearts;$('island-level').textContent=save.level;$('growth-hearts').textContent=save.hearts;$('growth-level').textContent=save.level;$('level-progress').style.width=(save.level===8?100:Math.min(100,save.hearts/cost*100))+'%';$('growth-next').textContent=save.level===8?'已经长成一座温柔的小岛。':'下一等级需要 '+cost+' 颗心愿 · 解锁更多装饰';$('upgrade-island').disabled=save.hearts<cost||save.level===8;$('upgrade-island').textContent=save.level===8?'已达最高等级':'升级小岛 · '+cost+' ♡';const amt=collectAmount();$('collect-hearts').textContent=amt?'收集 '+amt+' 颗心愿':'收集心愿 · 正在生长';$('collect-hearts').disabled=amt===0;game.dataset.hearts=String(save.hearts);game.dataset.level=String(save.level)}
function earn(id,amount){let now=Date.now(),last=Number(save.rewards[id]||0);if(now-last<60000)return false;save.rewards[id]=now;save.hearts+=amount;persist();return true}
function daily(){if(save.rewards.day!==today()){save.rewards.day=today();save.hearts+=5;persist()}}
$('heart-bank').onclick=()=>{if(buildMode)endBuild();closePanel();$('growth').hidden=!$('growth').hidden;updateGrowth()};$('growth-close').onclick=()=>$('growth').hidden=true;
$('collect-hearts').onclick=()=>{let n=collectAmount();if(n){save.hearts+=n;save.lastCollect=Date.now();persist();toast('收集到 '+n+' 颗心愿')}};
$('upgrade-island').onclick=()=>{let n=save.level*12;if(save.level<8&&save.hearts>=n){save.hearts-=n;save.level++;persist();toast('小岛升级到 Lv.'+save.level+' ✦')}};

function buildingStyle(e){let g=e.g,s=e.state;g.userData.wall.material.color.setHex(s.wall);g.userData.roofSurface.material.color.setHex(s.roof);g.userData.roofTile.color.setHex(s.roof).multiplyScalar(.92);g.userData.roof.scale.y=s.style===1?.65:s.style===2?1.36:1;g.userData.roof.scale.x=s.style===2?1.10:1}
function transform(e){let s=e.state; e.g.position.set(s.x,0,s.z);e.g.rotation.y=s.rot*Math.PI/2;let b=e.block;if(b){b.x=s.x;b.z=s.z;b.w=(s.rot%2?e.d:e.w);b.d=(s.rot%2?e.w:e.d)}if(e.building)buildingStyle(e)}
for(const [id,g,name] of [['house',house,'手帐小屋']]){
 let initial={x:g.position.x,z:g.position.z,rot:0,wall:g.userData.wall.material.color.getHex(),roof:g.userData.roofSurface.material.color.getHex(),style:0};let old=save.buildings[id],s={...initial,...old};if(old&&((id==='house'&&((old.x===-7.5&&old.z===-6.1)||(old.x===-13.8&&old.z===-4.1)||(old.x===-10.1&&old.z===-3.0))&&Number(old.rot||0)===0)||(id==='cafe'&&old.x===7.8&&old.z===-6.7&&Number(old.rot||0)===0))){s.x=initial.x;s.z=initial.z}if(id==='house'&&s.wall===0xffe3b7)s.wall=initial.wall;if(id==='house'&&s.roof===0xce887b)s.roof=initial.roof;if(!Number.isFinite(s.x)||!Number.isFinite(s.z))s=initial;s.rot=((Number(s.rot)||0)%4+4)%4;s.style=Math.max(0,Math.min(2,Number(s.style)||0));save.buildings[id]=s;let b=g.userData.block,e={id,name,g,state:s,block:b,w:g.userData.dim[0]+.75,d:g.userData.dim[1]+.95,building:true};editable.set(id,e);transform(e)
}
function makeDecor(s){const c=catalog.find(c=>c.id===s.type);if(!c)return null;let g=group(island,s.x,0,s.z);
 switch(c.id){case 'tree':treeArt(g,0);break;case 'flower':for(let i=0;i<3;i++)hydrangea(g,Math.cos(i*2.094)*.20,.04,Math.sin(i*2.094)*.20,.68,i!==1);break;case 'bench':bench(g,0,0);break;case 'lamp':lamp(g,0,0);break;case 'pond':cylinder(g,1.24,1.28,.22,0xe3c3a1,0,.13,0,32);cylinder(g,1.12,1.12,.08,0x90c9d0,0,.25,0,32);for(let i=0;i<4;i++){let a=i*1.57;ball(g,.18,0x7eaa72,Math.cos(a)*.7,.31,Math.sin(a)*.7,1,.13,1);ball(g,.10,0xedb0c2,Math.cos(a)*.7,.38,Math.sin(a)*.7,1,.8,1)}break;case 'bunny':ball(g,.36,0xf6e7d8,0,.34,0,.90,.88,1.12);ball(g,.29,0xffeddb,0,.68,.17);for(let side of [-1,1]){let x=side*.125;let ear=ball(g,.13,0xffeddb,x,1.04,.13,.62,1.82,.65);ear.rotation.z=-side*.17;let inner=ball(g,.08,0xeab9bd,x+side*.025,1.04,.203,.58,1.75,.27);inner.rotation.z=-side*.17;ball(g,.039,0x5a463b,x,.73,.413);ball(g,.05,0xeebcaf,x*1.43,.635,.375,1,.55,.22);ball(g,.12,0xffeddb,x,.145,.28,1,.54,1.4)}ball(g,.042,0xc78d8b,0,.63,.448,1,.66,.6);ball(g,.12,0xfff5e6,0,.32,-.34);break}
 let b=block(worldBlocks,s.x,s.z,c.w,c.d),e={id:s.id,name:c.name,g,state:s,block:b,w:c.w,d:c.d,building:false,area:'island'};editable.set(s.id,e);mark(g,worldObjects,s.id,c.name,c.icon,'你亲手布置的小岛装饰。',c.id==='bench'?'坐一会儿':c.id==='bunny'?'摸摸小兔':'欣赏一下',[0,c.id==='tree'?2.4:1.35,0]);transform(e);return e}
for(const s of save.decor)if(s&&typeof s.id==='string'&&Number.isFinite(s.x)&&Number.isFinite(s.z))makeDecor(s);
function boundsOkay(x,z,w,d,ignore){const hx=w/2+.20,hz=d/2+.20;if(save.expanded&&x-hx>=19.0&&x+hx<=25.5&&Math.abs(z)+hz<=4.4)return !worldBlocks.some(b=>b!==ignore&&Math.abs(x-b.x)<hx+b.w/2&&Math.abs(z-b.z)<hz+b.d/2);if(Math.abs(x)+hx>19.0||Math.abs(z)+hz>15.6)return false;for(const dx of [-hx,hx])for(const dz of [-hz,hz])if(Math.abs(x+dx)>15.5&&Math.abs(z+dz)>12.2&&Math.hypot(Math.abs(x+dx)-15.5,Math.abs(z+dz)-12.2)>3.4)return false;
 if(worldBlocks.some(b=>b!==ignore&&Math.abs(x-b.x)<hx+b.w/2&&Math.abs(z-b.z)<hz+b.d/2))return false;
 // Preserve the core plaza, memory garden and board even if they don't block walking.
 if([{x:0,z:.4,w:7.5,d:7.5},{x:0,z:6.2,w:2.2,d:5.3},{x:0,z:-4.5,w:2.2,d:3.0}].some(b=>Math.abs(x-b.x)<hx+b.w/2&&Math.abs(z-b.z)<hz+b.d/2))return false;
 return true}
function syncSelection(){if(selectionBox){scene.remove(selectionBox);selectionBox.geometry.dispose();selectionBox.material.dispose();selectionBox=null}if(selected){selectionBox=new T.BoxHelper(selected.g,0xf5bc6b);scene.add(selectionBox)}}
function selectBuild(id){selected=editable.get(id)||null;placing=null;syncSelection();renderBuilder()}
function renderBuilder(){let list=$('build-items');list.replaceChildren();for(const [id,e] of editable){if(mode==='room'?e.area!=='room':!e.building)continue;let b=document.createElement('button');b.textContent=(mode==='room'?'◇ ':'🏡 ')+e.name;b.dataset.buildId=id;b.className=selected?.id===id?'chosen':'';b.onclick=()=>selectBuild(id);list.append(b)}for(const c of (mode==='room'?[]:catalog)){let b=document.createElement('button');b.textContent=c.icon+' '+c.name+' · '+c.cost+' ♡'+(save.level<c.level?' · Lv.'+c.level:'');b.dataset.catalog=c.id;b.disabled=save.level<c.level||save.hearts<c.cost||save.decor.length>=80;b.className=placing?.type===c.id?'chosen':'';b.onclick=()=>{selected=null;syncSelection();placing={type:c.id};renderBuilder();toast('点击岛上空地放置')};list.append(b)}
 $('room-finish').hidden=mode!=='room';$('land-tools').hidden=mode!=='island';$('expand-land').disabled=save.expanded||save.hearts<20;$('expand-land').textContent=save.expanded?'东岸已扩建':'扩建东岸 · 20 ♡';$('edit-tools').hidden=!selected;$('appearance').hidden=!selected?.building;$('remove-object').hidden=!!selected?.building||selected?.area==='room';$('selected-name').textContent=selected?selected.name:'';$('build-help').textContent=placing?.terrain?'点击地面连续铺设或擦除道路。':placing?'点击空地确认位置；有碰撞的位置不可放置。':'选择已有房屋，或用心愿兑换新的装饰。点击已放置的装饰也可编辑。';
 if(selected?.building){for(const [id,colors,key] of [['wall-colors',palette,'wall'],['roof-colors',roofs,'roof']]){let el=$(id);el.replaceChildren();colors.forEach((col,i)=>{let b=document.createElement('button');b.className='swatch'+(selected.state[key]===col?' chosen':'');b.style.background='#'+col.toString(16).padStart(6,'0');b.title=(key==='wall'?'墙面':'屋顶')+'配色 '+(i+1);b.setAttribute('aria-label',b.title);b.onclick=()=>{selected.state[key]=col;buildingStyle(selected);persist();renderBuilder()};el.append(b)})}}
}
function beginBuild(){if(mode==='bank'||mode==='library')return;stopGesture();standUp();pendingAction=null;route=[];closePanel();$('wardrobe').hidden=true;$('growth').hidden=true;goal=null;keys.clear();held.clear();buildMode=true;selected=null;placing=null;game.dataset.build='true';$('builder').hidden=false;$('build-toggle').textContent='✓ 建筑模式';$('hint').hidden=true;renderBuilder()}
function endBuild(){buildMode=false;selected=null;placing=null;syncSelection();game.dataset.build='false';$('builder').hidden=true;$('build-toggle').textContent='▧ 建筑模式';persist()}
$('build-toggle').onclick=()=>buildMode?endBuild():beginBuild();$('build-done').onclick=endBuild;
$('move-object').onclick=()=>{if(selected){placing={move:selected.id};renderBuilder();toast('点击新的位置')}};
$('rotate-object').onclick=()=>{if(!selected)return;let e=selected,r=(e.state.rot+1)%4,w=r%2?e.d:e.w,d=r%2?e.w:e.d;if(!(e.area==='room'?roomOkay(e.state.x,e.state.z,w,d,e.block):boundsOkay(e.state.x,e.state.z,w,d,e.block))){toast('附近空间不足，不能旋转');return}e.state.rot=r;transform(e);syncSelection();persist();renderBuilder()};
$('roof-style').onclick=()=>{if(selected?.building){selected.state.style=(selected.state.style+1)%3;buildingStyle(selected);syncSelection();persist();renderBuilder()}};
$('remove-object').onclick=()=>{if(!selected||selected.building||selected.area==='room')return;let e=selected;island.remove(e.g);let i=worldBlocks.indexOf(e.block);if(i>=0)worldBlocks.splice(i,1);i=worldObjects.findIndex(v=>v.id===e.id);if(i>=0)worldObjects.splice(i,1);save.decor=save.decor.filter(s=>s.id!==e.id);const c=catalog.find(c=>c.id===e.state.type);save.hearts+=c?.cost||0;editable.delete(e.id);selected=null;placing=null;syncSelection();labels();persist();renderBuilder();toast('装饰已收起，心愿已退回')};
function placeAt(x,z){if(placing?.terrain){paintRoad(x,z,placing.terrain);return}if(!placing){toast('请先选择移动或新装饰');return}x=Math.round(x*2)/2;z=Math.round(z*2)/2;if(placing.move){let e=editable.get(placing.move),r=e.state.rot;if(!(e.area==='room'?roomOkay(x,z,r%2?e.d:e.w,r%2?e.w:e.d,e.block):boundsOkay(x,z,r%2?e.d:e.w,r%2?e.w:e.d,e.block))){toast('这里放不下，换一块空地');return}e.state.x=x;e.state.z=z;transform(e);placing=null;selected=e;if(!valid(avatar.position.x,avatar.position.z))avatar.position.set(mode==='room'?0:-1.7,0,mode==='room'?3.1:3.8);syncSelection();persist();renderBuilder();toast('位置已保存')}else{let c=catalog.find(c=>c.id===placing.type);if(!c||save.hearts<c.cost||save.level<c.level||save.decor.length>=80)return;if(!boundsOkay(x,z,c.w,c.d,null)){toast('这里放不下，换一块空地');return}let s={id:'decor-'+save.nextId++,type:c.id,x,z,rot:0};save.hearts-=c.cost;save.decor.push(s);selected=makeDecor(s);placing=null;syncSelection();labels();persist();renderBuilder();toast('新装饰已放好')}}

// ACTUAL CHARACTER ACTIONS. Find a walkable route to the front of the seat,
// then use the seat's world transform and a bent knee rig.
let seated=null,pendingAction=null,route=[],birdReaction=0;
function standUp(){if(!seated)return;const p=seated.approach;avatar.position.set(p.x,0,p.z);seated=null;avatar.position.y=0;game.dataset.pose='standing';$('stand-up').hidden=true;shadow.visible=true}

function routeTo(target){
 const step=.5,origin=avatar.position.clone(),key=(x,z)=>x+','+z;
 function clear(a,b){let n=Math.max(1,Math.ceil(a.distanceTo(b)/.09));for(let i=1;i<=n;i++){let t=i/n;if(!valid(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false}return true}
 if(!valid(target.x,target.z))return null;if(clear(origin,target))return [target.clone()];
 function nodesNear(p){let sx=Math.round(p.x/step),sz=Math.round(p.z/step),out=[];for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){let x=sx+dx,z=sz+dz,v=new T.Vector3(x*step,0,z*step);if(valid(v.x,v.z)&&clear(p,v))out.push({x,z,v,d:p.distanceTo(v)})}return out.sort((a,b)=>a.d-b.d)}
 const starts=nodesNear(origin),ends=nodesNear(target);if(!starts.length||!ends.length)return null;
 const q=starts.map(({x,z})=>({x,z})),prev=new Map(starts.map(({x,z})=>[key(x,z),null])),endKeys=new Set(ends.map(({x,z})=>key(x,z)));
 for(let i=0;i<q.length&&i<9500;i++){let p=q[i],k=key(p.x,p.z);if(endKeys.has(k)){let path=[];while(k!==null){let [x,z]=k.split(',').map(Number);path.unshift(new T.Vector3(x*step,0,z*step));k=prev.get(k)}path.push(target.clone());let compact=[],from=origin;
 for(let j=0;j<path.length;){let next=j;for(let k2=j+1;k2<path.length;k2++){if(!clear(from,path[k2]))break;next=k2}compact.push(path[next]);from=path[next];j=next+1}return compact}
 const a=new T.Vector3(p.x*step,0,p.z*step);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let x=p.x+dx,z=p.z+dz,k2=key(x,z);if(prev.has(k2)||!valid(x*step,z*step)||!clear(a,new T.Vector3(x*step,0,z*step)))continue;prev.set(k2,k);q.push({x,z})}}
 return null
}

function startSit(item){stopGesture();standUp();const g=item.g,isSofa=item.id==='sofa',isChair=['bank-chair','library-chair'].includes(item.id)||item.id.startsWith('cafe-chair-'),offset=isSofa?1.45:isChair?1.28:.93;g.updateWorldMatrix(true,false);
 let approach=g.localToWorld(new T.Vector3(0,0,offset)),target=g.localToWorld(new T.Vector3(isSofa?.55:0,isSofa?.80:isChair?.77:.55,isSofa?.15:isChair?.09:0));
 if(!valid(approach.x,approach.z)){for(let d of [1.25,1.6,2]){let p=g.localToWorld(new T.Vector3(0,0,d));if(valid(p.x,p.z)){approach=p;break}}}
 if(!valid(approach.x,approach.z)){toast('座位前面被挡住了');return}
 const action={item,approach,target,angle:g.rotation.y+(editable.get(item.id)?.state.type==='bench'?g.children[0].rotation.y:0)};
 closePanel();let dist=avatar.position.distanceTo(approach);if(dist<.45){finishSit(action);return}
 let path=routeTo(approach);if(!path){toast('暂时没有通往座位的路');return}route=path;pendingAction=action;goal=route.shift();toast('正在走向座位')}
function finishSit(a){seated=a;a.from=avatar.position.clone();a.to=new T.Vector3(a.target.x,a.target.y-.53*avatar.scale.y,a.target.z);a.progress=0;avatar.rotation.y=a.angle;shadow.visible=false;game.dataset.pose='sitting';$('stand-up').hidden=false;earn('rest',2);toast('坐下来休息一会儿')}
$('stand-up').onclick=standUp;game.dataset.pose='standing';
// Interior editing preserves the original furniture and attached objects.
save.room=save.room&&typeof save.room==='object'?save.room:{};save.room.furniture=save.room.furniture||{};
const roomColors=[0xffe4cf,0xdfe7c9,0xf0d7dd,0xd8e5ec,0xf9edcc],floorColors=[0xe4c3a0,0xc7a382,0xe9d5bd,0xc1c5ad],rugColors=[0xf4e3ca,0xe5b9bb,0xb4c9a5,0xb5cddd,0xe7d1a3];
for(const m of [...roomWalls,...floorPieces,rug])m.material=m.material.clone();
function finishes(){const idx=(v,a)=>Math.abs(Math.floor(Number(v)||0))%a.length;roomWalls.forEach(m=>m.material.color.setHex(roomColors[idx(save.room.wall,roomColors)]));floorPieces.forEach((m,i)=>{m.material.color.setHex(floorColors[idx(save.room.floor,floorColors)]);if(i%2)m.material.color.multiplyScalar(.93)});rug.material.color.setHex(rugColors[idx(save.room.rug,rugColors)]);rugEdge.material.color.copy(rug.material.color).lerp(new T.Color(0xfff3df),.24)}
for(const [id,g,name,w,d] of [['sofa',sofa,'柔软沙发',3.3,1.8],['desk',desk,'手帐书桌',3.3,1.7],['shelf',shelf,'书架',1.45,.8],['lamp',roomLamp,'落地灯',.9,.9]]){
 let initial={x:g.position.x,z:g.position.z,rot:0},s={...initial,...save.room.furniture[id]};save.room.furniture[id]=s;const e={id,g,name,w,d,block:g.userData.block,state:s,building:false,area:'room'};editable.set(id,e);transform(e)}
function roomOkay(x,z,w,d,ignore){let hx=w/2+.15,hz=d/2+.15;return Math.abs(x)+hx<=6.15&&Math.abs(z)+hz<=4.7&&!roomBlocks.some(b=>b!==ignore&&Math.abs(x-b.x)<hx+b.w/2&&Math.abs(z-b.z)<hz+b.d/2)&&!(Math.abs(x)<hx+1.0&&z+hz>3.9)}
for(const [id,k,arr] of [['wallpaper','wall',roomColors],['floor-color','floor',floorColors],['rug-color','rug',rugColors]])$(id).onclick=()=>{save.room[k]=((Number(save.room[k])||0)+1)%arr.length;finishes();persist()};finishes();
// New path tiles and an actual walkable expansion of the land.
save.roads=Array.isArray(save.roads)?save.roads.slice(0,400):[];const roadMeshes=new Map();
function roadTile(x,z){const k=x+','+z;if(roadMeshes.has(k))return;const m=slab(island,.98,.98,.12,.035,0xeed3a5,x,.18,z);roadMeshes.set(k,m)}
for(const p of save.roads)if(Number.isFinite(p.x)&&Number.isFinite(p.z))roadTile(p.x,p.z);
function paintRoad(x,z,type){x=Math.round(x);z=Math.round(z);const k=x+','+z;if(type==='erase'){const m=roadMeshes.get(k);if(m){island.remove(m);m.geometry.dispose();roadMeshes.delete(k);save.roads=save.roads.filter(p=>p.x!==x||p.z!==z);persist()}return}
 if(save.roads.length>=400||!valid(x,z)||roadMeshes.has(k))return;roadTile(x,z);save.roads.push({x,z});persist()}
$('road-paint').onclick=()=>{selected=null;syncSelection();placing={terrain:'paint'};renderBuilder()};$('road-erase').onclick=()=>{selected=null;syncSelection();placing={terrain:'erase'};renderBuilder()};
function expansion(){slab(island,7.4,9.6,1.1,1.38,0xd5b78a,22,-.12,0);slab(island,7.4,9.4,1.1,.36,C.grass,22,.03,0);for(let i=0;i<8;i++)slab(island,.82,1.6,.14,.07,0xe9c999,19+i*.82,.14,0)}
if(save.expanded)expansion();$('expand-land').onclick=()=>{if(save.expanded||save.hearts<20)return;save.hearts-=20;save.expanded=true;expansion();persist();renderBuilder();toast('东岸扩建完成，可以走过去了')};
// Clothing and hair have separate materials from all scenery.
const shirtParts=[torso,...arms.map(a=>a.children[0])],hairParts=body.children.filter(m=>m.isMesh&&m.material===mat(hair));for(const m of [...shirtParts,...hairParts])m.material=m.material.clone();
const outfitColors=[0xeab6b5,0x9db9a1,0xe8c887,0xa6bed9,0xc9b4dc,0xf2e6d5],hairColors=[0x745443,0x4e3f38,0xa47b59,0xc39b76];save.outfit={...defaults.outfit,...save.outfit};
function dress(){for(const m of shirtParts)m.material.color.setHex(save.outfit.shirt);for(const m of hairParts)m.material.color.setHex(save.outfit.hair);bun.visible=save.outfit.style!==1;bow.visible=save.outfit.style!==1&&save.outfit.accessory===0;cap.visible=save.outfit.accessory===1;game.dataset.outfit=String(save.outfit.shirt)}
function wardrobe(){for(const [id,colors,k] of [['outfit-colors',outfitColors,'shirt'],['hair-colors',hairColors,'hair']]){const el=$(id);el.replaceChildren();colors.forEach((color,i)=>{let b=document.createElement('button');b.className='swatch'+(save.outfit[k]===color?' chosen':'');b.style.background='#'+color.toString(16).padStart(6,'0');b.setAttribute('aria-label',(k==='shirt'?'衣服':'头发')+'颜色 '+(i+1));b.onclick=()=>{save.outfit[k]=color;dress();persist();wardrobe()};el.append(b)})}}
$('wardrobe-toggle').onclick=()=>{if(buildMode)endBuild();closePanel();$('growth').hidden=true;$('wardrobe').hidden=!$('wardrobe').hidden;if(!$('wardrobe').hidden)wardrobe()};$('wardrobe-close').onclick=()=>$('wardrobe').hidden=true;$('hair-style').onclick=()=>{save.outfit.style=save.outfit.style===1?0:1;dress();persist()};$('accessory').onclick=()=>{save.outfit.accessory=(save.outfit.accessory+1)%3;dress();persist()};dress();
// Legacy flower records remain untouched in local saves, but are no longer rendered or rewarded.
const cup=group(arms[1],0,-.34,.11);cylinder(cup,.088,.070,.15,0xf7e5bd,0,.02,0,12);cylinder(cup,.082,.082,.018,0xc59873,0,.098,0,12);ball(cup,.065,0xe6c7a8,.086,.025,0,.35,1,.85);cup.visible=false;
const readingBook=group(arms[1],-.025,-.32,.12);for(let side of [-1,1]){let p=box(readingBook,.12,.025,.18,0xffecd4,side*.06,0,0);p.rotation.z=side*.22}readingBook.visible=false;
let gesture=null;function stopGesture(){if(!gesture)return;gesture=null;cup.visible=false;readingBook.visible=false;body.rotation.set(0,0,0);arms[1].rotation.z=.15;game.dataset.gesture='idle'}
function playGesture(kind,duration){stopGesture();gesture={kind,remaining:duration,total:duration};cup.visible=kind==='drink';readingBook.visible=kind==='read';game.dataset.gesture=kind}
function updateGesture(dt){if(!gesture)return;gesture.remaining-=dt;if(gesture.remaining<=0){stopGesture();return}let a=gesture.total-gesture.remaining;const k=gesture.kind;if(k==='drink'){arms[1].rotation.x=-1.05-.25*Math.sin(a*3);arms[1].rotation.z=-.35}else if(k==='read'){arms[1].rotation.x=-.92;arms[0].rotation.x=-.75}else if(k==='plant'){body.rotation.x=.16*Math.sin(a*3);arms[1].rotation.x=-.75}else if(k==='wish'||k==='greet'){arms[1].rotation.x=-1.8-.16*Math.sin(a*9)}else if(k==='look'){body.rotation.y=.12*Math.sin(a*1.5)}}
let petPause=0,petGoal=null,petTimer=.5,petFly=false,petFlight=0,petState='idle',petAge=0;
function petValid(x,z){const limits=mode!=='island'?[5.65,4.20]:[18.5,15.0];if(Math.abs(x)>limits[0]||Math.abs(z)>limits[1])return false;if(mode==='island'&&Math.abs(x)>15.5&&Math.abs(z)>12.2&&Math.hypot(Math.abs(x)-15.5,Math.abs(z)-12.2)>3.0)return false;return !blocks().some(b=>Math.abs(x-b.x)<b.w/2+.12&&Math.abs(z-b.z)<b.d/2+.12)}
function transferBird(next){for(const list of Object.values(objectSets)){let i=list.indexOf(petItem);if(i>=0)list.splice(i,1)}objectSets[next].push(petItem);sceneSets[next].add(bird);let p=avatar.position;bird.position.set(p.x+.70,.06,p.z-.52);if(!petValid(bird.position.x,bird.position.z))bird.position.set(next==='island'?1.5:2.2,.06,next==='island'?3.6:3.7);petGoal=null;petTimer=.35;petFly=false;petPause=0;petFlight=0;game.dataset.petArea=next}
function choosePetGoal(){let p=bird.position;for(let i=0;i<24;i++){let a=rnd()*Math.PI*2,d=.9+rnd()*2.6,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(petValid(x,z)){let clear=true;for(let t=.1;t<1;t+=.1)if(!petValid(p.x+(x-p.x)*t,p.z+(z-p.z)*t)){clear=false;break}if(!clear)continue;petGoal=new T.Vector3(x,0,z);petFly=rnd()<.48;petFlight=0;return}}petTimer=1.0}
function updateBird(dt){petAge+=dt;birdReaction=Math.max(0,birdReaction-dt);petPause=Math.max(0,petPause-dt);
 if(petPause>0){petState='greet';bird.position.y=.07+Math.abs(Math.sin(petAge*9))*.09;birdHead.rotation.z=.17*Math.sin(petAge*7);birdWings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.18*Math.sin(petAge*9))}
 else{birdHead.rotation.z=.045*Math.sin(petAge*1.7);petTimer-=dt;if(!petGoal&&petTimer<=0)choosePetGoal();
  if(petGoal){let dx=petGoal.x-bird.position.x,dz=petGoal.z-bird.position.z,d=Math.hypot(dx,dz);if(d<.09){petGoal=null;petTimer=.7+rnd()*2.2;petFly=false;petState='idle'}else{let speed=petFly?2.3:1.04,step=Math.min(speed*dt,d),nx=bird.position.x+dx/d*step,nz=bird.position.z+dz/d*step;petFlight+=dt;bird.rotation.y=Math.atan2(dx,dz);if(petValid(nx,nz)){bird.position.x=nx;bird.position.z=nz}else{petGoal=null;petTimer=.25;petFly=false}petState=petFly?'flying':'walking';}}
  let targetY=petFly&&petGoal?Math.min(mode!=='island'?1.65:2.35,.15+petFlight*2.5,Math.max(.10,bird.position.distanceTo(petGoal)*.85)):.065;
  bird.position.y+=(targetY-bird.position.y)*Math.min(1,dt*7);for(let i=0;i<2;i++){birdWings[i].rotation.z=petFly?(i?1:-1)*(.70+.52*Math.sin(petAge*19)):0;birdFeet[i].rotation.x=petState==='walking'?Math.sin(petAge*14+i*Math.PI)*.47:0}
 }
 if(!petGoal&&petPause<=0){petState='idle';birdBody.position.y=.008*Math.sin(petAge*3)}else birdBody.position.y=petState==='walking'?Math.abs(Math.sin(petAge*14))*.045:0;
 game.dataset.petArea=mode;game.dataset.petState=petState;game.dataset.petX=bird.position.x.toFixed(3);game.dataset.petZ=bird.position.z.toFixed(3);game.dataset.petY=bird.position.y.toFixed(3)
}

daily();persist();setInterval(updateGrowth,15000);

game.dataset.mode='island';game.dataset.townVersion='5.4';game.dataset.build='false';labels();resize();cameraUpdate();$('loading').hidden=true;game.dataset.ready='true';const initialRoom=new URLSearchParams(location.search).get('room');if(initialRoom==='bank'||initialRoom==='library')switchMode(initialRoom);requestAnimationFrame(frame);
// The review mode exposes projected object locations for automated browser clicks.
if(new URLSearchParams(location.search).has('test'))window.islandTest={point(id){let item=objects().find(i=>i.id===id);let p=item.g.getWorldPosition(new T.Vector3());p.y+=id==='house'?1.6:id==='journal'?.14:id==='exit'?.12:.65;p.project(camera);return {x:(p.x*.5+.5)*game.clientWidth,y:(-.5*p.y+.5)*game.clientHeight}},worldPoint(x,z){let p=new T.Vector3(x,.1,z).project(camera);return {x:(p.x*.5+.5)*game.clientWidth,y:(-.5*p.y+.5)*game.clientHeight}}};
// The main site remains accessible if WebGL is unavailable.
