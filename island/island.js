import * as T from './vendor/three.module.min.js';
const $=id=>document.getElementById(id), canvas=$('world'), game=$('game');
const scene=new T.Scene();let renderer;try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})}catch(error){$('loading').innerHTML='<h2>这个设备暂时无法开启 3D 小岛</h2><p>请尝试开启浏览器硬件加速，或使用原来的水彩手帐屋。</p><a class="pill" href="../">返回水彩手帐屋 ↗</a>';throw error}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const camera=new T.OrthographicCamera(-18,18,18,-18,.1,150);
const hemi=new T.HemisphereLight(0xfff3de,0x92aeb2,2.1);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff2d7,2.5);sun.position.set(-14,28,11);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:85});sun.shadow.bias=-.0005;sun.shadow.normalBias=.035;scene.add(sun);
const island=new T.Group(),inside=new T.Group();scene.add(island,inside);inside.visible=false;
const C={grass:0x93c87e,grass2:0x8fbf79,path:0xf5dfa9,cream:0xffefce,roof:0xce887b,wood:0xb98b62,deep:0x557a56,white:0xfff5e1,pink:0xe7a5aa,leaf:0x629d70,leaf2:0x8bbb77,blue:0x90bbc1,stone:0xe5cfaa};
const mats=new Map();function mat(color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.86}));return mats.get(color)}
function mesh(g,geo,col,x=0,y=0,z=0,shadow=true){let m=new T.Mesh(geo,mat(col));m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;g.add(m);return m}
function box(g,w,h,d,col,x,y,z){return mesh(g,new T.BoxGeometry(w,h,d),col,x,y,z)}
function ball(g,r,col,x,y,z,sx=1,sy=1,sz=1){let m=mesh(g,new T.SphereGeometry(r,16,12),col,x,y,z);m.scale.set(sx,sy,sz);return m}
function cylinder(g,r1,r2,h,col,x,y,z,n=16){return mesh(g,new T.CylinderGeometry(r1,r2,h,n),col,x,y,z)}
function group(g,x=0,y=0,z=0){let m=new T.Group();m.position.set(x,y,z);g.add(m);return m}
function roundedShape(w,d,r){const s=new T.Shape(),x=-w/2,z=-d/2;s.moveTo(x+r,z);s.lineTo(x+w-r,z);s.quadraticCurveTo(x+w,z,x+w,z+r);s.lineTo(x+w,z+d-r);s.quadraticCurveTo(x+w,z+d,x+w-r,z+d);s.lineTo(x+r,z+d);s.quadraticCurveTo(x,z+d,x,z+d-r);s.lineTo(x,z+r);s.quadraticCurveTo(x,z,x+r,z);return s}
function slab(g,w,d,r,h,col,x,y,z){const geo=new T.ExtrudeGeometry(roundedShape(w,d,r),{depth:h,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:1,curveSegments:7});geo.rotateX(-Math.PI/2);return mesh(g,geo,col,x,y-h,z)}
let seed=472;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const worldObjects=[],roomObjects=[],worldBlocks=[],roomBlocks=[];
function block(a,x,z,w,d){const b={x,z,w,d};a.push(b);return b}
function mark(g,list,id,title,icon,desc,action,anchor,range=2.8){const item={id,title,icon,desc,action,g,anchor:new T.Vector3(...anchor),range};g.userData.item=item;list.push(item);return item}
const sea=mesh(island,new T.PlaneGeometry(180,180),0x9acbd0,0,-1.72,0,false);sea.rotation.x=-Math.PI/2;
slab(island,29.2,25.4,4.5,1.38,0xd5b78a,0,-.12,0);
slab(island,29,25.2,4.4,.36,C.grass,0,.03,0);
const rim=slab(island,29.5,25.7,4.5,.18,0xf1d9a8,0,-.64,0);const ripples=[];for(let i=0;i<20;i++){let a=i*2.399,rad=16+(i%4)*2.4;let m=mesh(island,new T.PlaneGeometry(.75+(i%3)*.45,.055),0xf2faf4,Math.cos(a)*rad,-1.70,Math.sin(a)*rad,false);m.rotation.x=-Math.PI/2;m.material=new T.MeshBasicMaterial({color:0xe9f4eb,transparent:true,opacity:.28,depthWrite:false});ripples.push(m)}
slab(island,6.9,8.4,1.25,.055,0xe6cba4,0,.11,1.35);
slab(island,25,2.1,.65,.04,C.path,0,.09,1.1);
slab(island,2.35,22,.85,.04,C.path,0,.09,0);
for(let x=-3;x<=3;x+=.74)for(let z=-2.45;z<5.1;z+=.72){const p=slab(island,.64,.60,.13,.025,[0xffebc5,0xf7dfb6,0xf1d8af][Math.floor(rnd()*3)],x,.15,z);p.rotation.y=(rnd()-.5)*.025}
for(let i=0;i<33;i++){let x=(rnd()-.5)*25,z=(rnd()-.5)*20;if(Math.abs(x)<4||Math.abs(z-1)<2)continue;slab(island,.36+rnd()*.3,.23,.1,.02,0x9bc484,x,.07,z)}
function tree(x,z,size=1){const g=group(island,x,0,z);g.scale.setScalar(size);cylinder(g,.19,.29,1.48,0x9f7d58,0,.74,0,10);
 for(const [xx,zz,ang] of [[-.21,.06,.35],[.24,-.10,-.38]]){let limb=cylinder(g,.09,.14,.78,0x9f7d58,xx,1.12,zz,8);limb.rotation.z=ang}
 const shades=[0x78ae77,0x8fbd80,0x9bc78b,0x70a76e];
 ball(g,.94,shades[0],0,1.91,0,1.08,.92,1.05);
 for(let i=0;i<6;i++){let a=i*Math.PI/3;ball(g,.57,shades[i%4],Math.cos(a)*.52,1.91+.17*Math.sin(i*2),Math.sin(a)*.49,1.05,.90,1)}
 ball(g,.64,shades[2],-.10,2.45,.04,1.15,.77,1.08);block(worldBlocks,x,z,.72*size,.72*size);return g}
[[-11,-8,1.5],[-8,-10,1.05],[-3.8,-10.5,1.25],[5.3,-10,1.5],[11,-8.8,1.3],[12,4,1.18],[-12,5,1.4],[-8,9.2,1.12],[4.7,10,1.1],[10,9,1.4],[-5.4,-2.5,1]].forEach(a=>tree(...a));
function bush(x,z,s=1){const g=group(island,x,0,z);g.scale.setScalar(s);ball(g,.42,0x83b17b,0,.35,0,1.3,.8,1);ball(g,.31,0x9bc88c,.3,.31,.1);ball(g,.06,0xeec28a,-.2,.59,.16);return g}
for(const a of [[-12,-4],[11,-3],[6,-5.5],[-6,5.8],[3.6,8.8],[-3.9,-8],[9,6.6],[12,-6],[-11,9]])bush(...a);
function flower(g,x,z,col,s=1){const f=group(g,x,.05,z);f.scale.setScalar(s);cylinder(f,.025,.032,.28,C.deep,0,.14,0,6);ball(f,.085,0x79ae72,-.065,.11,0,1,.35,.65);for(let k=0;k<5;k++){let a=k*Math.PI*2/5;ball(f,.068,col,Math.cos(a)*.085,.29,Math.sin(a)*.085,1,.5,1)}ball(f,.048,0xf4cd68,0,.32,0,1,.65,1)}
for(let i=0;i<45;i++){const x=(rnd()-.5)*25,z=(rnd()-.5)*21;if(Math.abs(x)<3.9||Math.abs(z-1)<2||((x<-3&&x>-10)&&(z<-3&&z>-9)))continue;flower(island,x,z,[0xf6c866,0xf2a7ac,0xfff3d1,0xb5b1d9][Math.floor(rnd()*4)],.8+rnd()*.55)}
function lamp(g,x,z){const p=group(g,x,0,z);cylinder(p,.20,.26,.15,0x998769,0,.08,0);cylinder(p,.065,.085,1.67,0x7a755b,0,.92,0);ball(p,.24,0xffefbe,0,1.86,0,1,.94,1);cylinder(p,.18,.28,.13,0x7b795d,0,2.06,0);return p}
[[-4.4,-2.1],[4.4,-2.1],[-4.6,5],[4.6,5],[-10,1],[10,1]].forEach(a=>lamp(island,...a));
function bench(g,x,z,rot=0){const p=group(g,x,0,z);p.rotation.y=rot;
 for(let side of [-1,1]){const xx=side*.76;for(let zz of [-.23,.23]){box(p,.13,.45,.13,0x8a8270,xx,.23,zz);box(p,.19,.06,.19,0x8a8270,xx,.045,zz)}box(p,.12,.78,.12,0x8a8270,xx,.67,-.30);box(p,.13,.18,.12,0x8a8270,xx,.65,.25);slab(p,.22,.77,.10,.09,0xd3ac7f,xx,.77,-.03)}
 for(let i=0;i<4;i++)slab(p,1.82,.15,.055,.105,0xdab385,0,.55,-.255+i*.17);
 for(let i=0;i<3;i++)slab(p,1.85,.12,.05,.10,0xe5c39a,0,.72+i*.14,-.30);
 return p}
let b=bench(island,-2.2,5.05,Math.PI);block(worldBlocks,-2.2,5.05,1.85,.65);mark(b,worldObjects,'bench','休息长椅','☕','走累了，就在广场坐一会儿。','坐一会儿',[0,1.25,0]);const bench2=bench(island,2.2,5.05,Math.PI);block(worldBlocks,2.2,5.05,1.85,.65);mark(bench2,worldObjects,'bench2','广场长椅','☕','坐下看看小岛。','坐一会儿',[0,1.25,0]);
function windowBox(g,x,y,z,w=1){box(g,w+.14,.94,.13,0xe4c296,x,y,z);box(g,w,.78,.15,0xa9d7df,x,y,z+.06);box(g,.07,.82,.18,C.cream,x,y,z+.1);box(g,w,.07,.18,C.cream,x,y,z+.11);box(g,w+.24,.12,.29,C.wood,x,y-.49,z+.13);for(let i=0;i<3;i++)ball(g,.12,[C.pink,0xf1c66f,C.leaf2][i],x+(i-1)*w*.27,y-.35,z+.25)}
// Storybook village art kit: low segment curves, shared materials and reusable pieces.
// A swept roof with a gentle upturned eave, rather than a triangular prism.
function roofProfile(u,h){return h*(1-u)**1.35+.12*u**7}
function roof(g,w,d,y,h,col){
 const sh=new T.Shape();sh.moveTo(-w/2,0);
 for(let i=0;i<=16;i++){let x=-w/2+w*i/16;sh.lineTo(x,roofProfile(Math.abs(x)/(w/2),h))}
 sh.lineTo(w/2,0);sh.closePath();
 const geo=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.055,bevelSize:.055,bevelSegments:2,curveSegments:8});
 return mesh(g,geo,col,0,y,-d/2);
}
function archShape(w,h){let p=new T.Shape(),r=w/2,cy=h-r;p.moveTo(-r,0);p.lineTo(r,0);p.lineTo(r,cy);p.absarc(0,cy,r,0,Math.PI,false);p.lineTo(-r,0);return p}
function archPanel(g,w,h,depth,col,x,y,z){return mesh(g,new T.ExtrudeGeometry(archShape(w,h),{depth,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2,curveSegments:10}),col,x,y,z)}
function archedWindow(g,x,y,z,w,h){archPanel(g,w+.20,h+.17,.085,0xc8a47b,x,y-.08,z);const pane=archPanel(g,w,h,.06,0xf8dca0,x,y,z+.095);pane.material=mat(0xf8dca0).clone();pane.material.emissive.setHex(0xf5bd67);pane.material.emissiveIntensity=.18;(g.userData.glass??=[]).push(pane);box(g,.06,h-.02,.08,0xffedd2,x,y+h/2,z+.19);box(g,w,.06,.08,0xffedd2,x,y+h*.47,z+.19);box(g,w+.25,.12,.27,0xd2ae81,x,y-.09,z+.14);return pane}
function hydrangea(g,x,y,z,scale=1,pink=true){const p=group(g,x,y,z);p.scale.setScalar(scale);ball(p,.24,0x7fa16a,0,.16,0,1.5,.8,1);for(let k=0;k<5;k++){let t=k*2.4;ball(p,.11,pink?[0xe8acc2,0xeec6cf,0xd6b4db][k%3]:[0xffecc3,0xfff5da,0xeacb9e][k%3],Math.cos(t)*.19,.31+(k%2)*.055,Math.sin(t)*.15,1.1,.85,1)}return p}
function flowerBox(g,x,y,z,w){slab(g,w+.12,.40,.08,.24,0xb58d67,x,y,z);for(let i=0;i<Math.ceil(w/.34);i++)hydrangea(g,x-w/2+.18+i*.31,y-.03,z,.65,i%3!==0)}
function lantern(g,x,y,z){box(g,.09,.10,.22,0x98764f,x,y+.27,z-.07);cylinder(g,.14,.21,.12,0xa5825b,x,y+.19,z,8);let glow=box(g,.25,.32,.25,0xffdf93,x,y-.02,z);glow.material=mat(0xffdf93).clone();glow.material.emissive.setHex(0xf9b74f);glow.material.emissiveIntensity=.55;(g.userData.glass??=[]).push(glow);for(let dx of [-.135,.135])for(let dz of [-.135,.135])box(g,.026,.35,.026,0xa5825b,x+dx,y-.02,z+dz);cylinder(g,.19,.12,.09,0xa5825b,x,y-.22,z,8)}
function cottage(x,z,w,d,col,rc,story=false){
 const g=group(island,x,0,z),rw=w+.76,rd=d+.74,h=1.65,front=d/2;
 slab(g,w+.42,d+.42,.27,.25,0xd5b58c,0,.24,0);
 g.userData.wall=box(g,w,2.7,d,col,0,1.55,0);g.userData.wall.material=mat(col).clone();
 // Thick cream gable ends support a curved, separately recolorable roof.
 const gable=roof(g,w,d,2.76,1.31,col);gable.material=g.userData.wall.material;
 const rg=roof(g,rw,rd,2.97,h,rc);rg.material=mat(rc).clone();g.userData.roof=rg;g.userData.dim=[w,d];g.userData.roofTrim=[];g.userData.glass=[];
 // Broad staggered tile ribs convey shingles without thousands of meshes.
 const trimMat=mat(rc).clone();trimMat.color.multiplyScalar(.87);
 for(let row=0;row<5;row++){
  const u=(row+.55)/5,xx=u*rw/2,yy=roofProfile(u,h)+.035,du=.015,slope=(roofProfile(Math.min(1,u+du),h)-roofProfile(Math.max(0,u-du),h))/(2*du*rw/2);
  for(const side of [-1,1]){
   const rib=box(rg,.075,.09,rd+.08,rc,side*xx,yy,rd/2);rib.rotation.z=Math.atan(slope*side);rib.material=trimMat;g.userData.roofTrim.push(rib)
  }
 }
 const ridge=box(rg,.20,.15,rd+.12,rc,0,h+.035,rd/2);ridge.material=trimMat;g.userData.roofTrim.push(ridge);
 // Rounded wooden fascia follows the same roof silhouette.
 for(let side of [-1,1]){
  const pts=[];for(let i=0;i<=12;i++){let xx=-rw/2+rw*i/12;pts.push(new T.Vector3(xx,roofProfile(Math.abs(xx)/(rw/2),h)-.06,side<0?-.065:rd+.065))}
  mesh(rg,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.075,6,false),0xe3c29b);
 }
 const chimney=group(g,w*.29,0,-d*.23);box(chimney,.62,1.5,.64,0xd0b396,0,3.75,0);for(let i=0;i<4;i++)box(chimney,.65,.028,.67,0xb89b80,0,3.23+i*.31,0);slab(chimney,.78,.80,.09,.16,0xe0c5a8,0,4.55,0);
 // Original arched door, two layered windows, and a flower-filled porch.
 archPanel(g,1.30,2.07,.12,0xd2aa7d,0,.23,front+.015);
 archPanel(g,1.07,1.85,.11,story?0xb89ac9:0xc19b79,0,.29,front+.15);
 for(let i=-2;i<=2;i++)box(g,.022,1.12,.024,story?0xa58bb8:0xaa835f,i*.18,.87,front+.30);
 archPanel(g,.60,.70,.035,0xf5d8a0,0,1.19,front+.285);box(g,.035,.67,.04,0xf7e6c8,0,1.52,front+.335);box(g,.56,.035,.04,0xf7e6c8,0,1.48,front+.335);ball(g,.07,0xefcd7e,.35,1.03,front+.34);
 for(let side of [-1,1]){let xx=side*w*.30;archedWindow(g,xx,1.27,front+.025,.86,.93);flowerBox(g,xx,1.14,front+.30,.98)}
 // Side windows and stone skirting keep the model readable from all angles.
 for(const side of [-1,1]){const wall=group(g,side*(w/2+.018),0,0);wall.rotation.y=side*Math.PI/2;archedWindow(wall,0,1.22,.01,1.08,1.07);for(let i=0;i<5;i++)box(wall,.68,.22,.08,0xd7bda0,-d*.36+i*d*.18,.36,.04)}
 for(let i=0;i<6;i++)box(g,w/6-.035,.24,.085,0xd7bda0,-w*.42+i*w*.168,.37,front+.05);
 slab(g,1.88,.76,.16,.13,0xe5cbb0,0,.14,front+.46);slab(g,1.60,.57,.12,.12,0xf0d8ba,0,.26,front+.26);
 if(story){
  // An attic window on the gable, with a compact curved eyebrow.
  archedWindow(g,0,3.04,front+.04,.65,.71);
  let canopy=roof(g,2.12,.76,2.49,.42,rc);canopy.position.z=front-.04;canopy.material=rg.material;
  for(let side of [-1,1]){const px=side*.92;cylinder(g,.075,.105,2.15,0xcaa47c,px,1.36,front+.53,10);box(g,.20,.12,.20,0xe4c39a,px,.30,front+.53);box(g,.23,.13,.22,0xe4c39a,px,2.36,front+.53)}
  lantern(g,.76,2.13,front+.55);
 }else{lantern(g,-.88,1.95,front+.25)}
 for(const side of [-1,1]){let px=side*w*.43;cylinder(g,.23,.17,.34,0xc29376,px,.23,front+.40,12);hydrangea(g,px,.34,front+.4,.95,story)}
 g.userData.block=block(worldBlocks,x,z,w+.22,d+.22);return g
}
const house=cottage(-7.5,-6.1,5.2,4.4,0xffebd0,0xb6a0cf,true);
mark(house,worldObjects,'house','手帐小屋','🏡','自己的小小世界。进屋看看书桌、音乐和玄凤鹦鹉。','进入小屋',[0,5.05,0],4.8);
const cafe=cottage(7.8,-6.7,4.5,3.8,0xf4dccc,0x86afa4,false);
for(let i=0;i<7;i++)box(cafe,.60,.12,.72,i%2?0xe4b0a0:0xfff1d5,(i-3)*.60,2.47,2.13).rotation.x=.19;
mark(cafe,worldObjects,'cafe','云朵咖啡馆','☕','一杯暖饮和一个悠闲的下午。咖啡馆暂时是互动小站。','喝杯奶茶',[0,4.85,0],4);
const sign=group(island,-2.65,-.8);for(let x of [-.53,.53])box(sign,.12,1.25,.14,C.wood,x,.63,0);box(sign,1.65,.81,.13,0xbd946c,0,1.18,0);box(sign,1.49,.65,.14,0xffe8b9,0,1.18,.035);for(let i=0;i<3;i++)box(sign,1.0-i*.16,.045,.035,0xa98b66,0,1.35-i*.15,.13);mark(sign,worldObjects,'sign','小岛路牌','✦','欢迎来到盐酸的小岛。点击地面或使用方向键行走，拖动空白处旋转视角，点击设施互动。','知道啦',[0,1.8,0]);
const fountain=group(island,0,0,1.1);cylinder(fountain,1.23,1.37,.24,0xe3c3a1,0,.15,0,32);cylinder(fountain,1.08,1.08,.09,0x98c9d0,0,.29,0,32);cylinder(fountain,.45,.65,.55,C.cream,0,.52,0);cylinder(fountain,.7,.45,.15,0xe9cda6,0,.86,0,24);cylinder(fountain,.12,.18,.38,0xc4a57e,0,1.12,0);ball(fountain,.13,0xfbe8ba,0,1.34,0);
const drops=[];for(let i=0;i<15;i++){let d=ball(fountain,.047,0xd9f1ef,0,1.3,0);drops.push(d)}block(worldBlocks,0,1.1,2.4,2.4);mark(fountain,worldObjects,'fountain','星星喷泉','✧','许一个小愿望，让水面带走今天的烦恼。','许个愿',[0,1.75,0]);
const garden=group(island,7.8,0,5.4);slab(garden,5.4,3.7,.65,.13,0xc3a17f,0,.13,0);for(let x=-2;x<2.1;x+=.65)for(let z=-1.2;z<1.3;z+=.67)flower(garden,x,z,[C.pink,0xffdfa0,0xf9f2c9][Math.floor(rnd()*3)],1.1);for(let x of [-2.7,2.7])for(let z=-1.7;z<1.8;z+=.65)box(garden,.11,.55,.13,C.cream,x,.28,z);for(let x of [-2.7,2.7])for(let y of [.2,.44])box(garden,.09,.09,3.7,C.cream,x,y,0);mark(garden,worldObjects,'garden','记忆花园','🌷','让生活里值得记住的小事，变成一朵朵花。这个版本可以种下一朵新花。','种一朵花',[0,1.4,0],3.6);
const notice=group(island,3.9,0,-3.7);for(let x of [-.72,.72])box(notice,.13,1.65,.15,C.wood,x,.83,0);box(notice,1.8,1.04,.18,0xc5a581,0,1.5,0);box(notice,1.95,.22,.52,0xc98878,0,2.11,0);for(let i=0;i<3;i++){const p=box(notice,.36,.44,.04,[0xffedbf,0xe2e9ca,0xf3cbc0][i],-.52+i*.52,1.51,.12);p.rotation.z=(i-1)*.12}mark(notice,worldObjects,'notice','岛上公告板','📮','实验版 0.1：自由行走、旋转镜头、室内探索与物品互动。正式水彩手帐仍在原首页。','知道啦',[0,2.55,0]);
const pier=group(island,-.1,0,11.1);for(let i=0;i<10;i++)box(pier,2.3,.12,.28, i%2?0xc69b72:0xd1ad82,0,.05,i*.29);for(let x of [-1.15,1.15])for(let z of [0,1.4,2.7])cylinder(pier,.09,.12,.75,0xa98663,x,.25,z);mark(pier,worldObjects,'pier','湖边码头','🌊','这里是小岛的边缘，看看水面，等下一次旅行。','看风景',[0,1.15,1],3);
const floorStart=inside.children.length;const indoorFloor=slab(inside,13.6,10.4,.5,.45,0xd7b48d,0,.02,0);for(let z=-4.6;z<4.9;z+=.6)for(let x=-6.1;x<6.5;x+=3.1)box(inside,3.04,.025,.56,Math.floor((z+5)*10)%2?0xe4c3a0:0xeacdab,x,.04,z);
const floorPieces=inside.children.slice(floorStart);const roomWalls=[box(inside,13.6,4.1,.32,0xffe4cf,0,2.1,-5.08),box(inside,.32,4.1,10.3,0xf3d7c1,-6.65,2.1,0)];box(inside,13.6,.13,.34,0xc79e80,0,4.14,-5.08);box(inside,.34,.13,10.3,0xc79e80,-6.65,4.14,0);
const glass=box(inside,4.4,2.5,.13,0xb9dbe0,.7,2.55,-4.87);for(let x of [-1.5,.7,2.9])box(inside,.10,2.65,.2,C.cream,x,2.55,-4.78);for(let y of [1.3,2.55,3.8])box(inside,4.6,.1,.2,C.cream,.7,y,-4.77);for(let x of [-1.78,3.18]){for(let i=0;i<4;i++)box(inside,.17,3.22,.29, i%2?0xf0d5bc:0xffe7cd,x+i*.12-.18,2.32,-4.65)}
const rug=slab(inside,7.5,5.1,1.6,.055,0xf4e3ca,0,.12,.6);
const sofa=group(inside,-3.7,0,-1.5);slab(sofa,3.25,1.75,.35,.5,0xd8ad8d,0,.55,0);slab(sofa,3.2,.52,.2,.95,0xe7c5a6,0,1.35,-.63);for(let x of [-1.41,1.41])slab(sofa,.48,1.72,.2,.68,0xe6bf9c,x,.9,0);for(let x of [-.71,.71])slab(sofa,1.25,1.02,.17,.18,0xf1d4af,x,.74,.12);for(let x of [-.78,.78])box(sofa,.64,.62,.24,x<0?0xe8aaa5:0xf8e6b8,x,1.03,-.37).rotation.z=x<0?.18:-.16;sofa.userData.block=block(roomBlocks,-3.7,-1.5,3.3,1.8);mark(sofa,roomObjects,'sofa','柔软沙发','🛋','忙碌的一天结束后，给自己留一点发呆的时间。','休息一下',[0,1.8,0]);
const desk=group(inside,2.6,0,-2.6);for(let x of [-1.37,1.37])for(let z of [-.63,.63])box(desk,.15,.96,.15,C.wood,x,.48,z);slab(desk,3.15,1.65,.13,.17,0xb98e6a,0,1.1,0);desk.userData.block=block(roomBlocks,2.6,-2.6,3.3,1.7);
const book=group(desk,-.55,1.18,.05);box(book,1.36,.10,.91,0xc68f8c,0,.03,0);for(let x of [-.33,.33]){box(book,.64,.065,.83,C.white,x,.105,0).rotation.z=x*.12;for(let i=0;i<5;i++)box(book,.42,.009,.025,0xd6b89d,x,.149,-.29+i*.12)}mark(book,roomObjects,'journal','生活手帐','📖','真实日记、照片与每日记录都保存在原来的水彩手帐屋中。不会在实验版里重复保存。','打开手帐',[0,.45,0],3.5);
const radio=group(desk,.87,1.19,-.1);slab(radio,1.07,.5,.12,.61,0xd7b28b,0,.61,0);box(radio,.44,.35,.04,0x9a7863,-.24,.35,.265);for(let i=0;i<4;i++)box(radio,.32,.025,.05,0xe7d0ac,-.24,.23+i*.08,.29);box(radio,.32,.13,.04,0x91b7b2,.26,.44,.27);for(let x of [.15,.36]){let knob=cylinder(radio,.066,.066,.04,0xf2ddba,x,.22,.3);knob.rotation.x=Math.PI/2}mark(radio,roomObjects,'radio','音乐播放器','♫','回到原来的小屋，可以继续使用已有的音乐播放器。','打开音乐屋',[0,.85,0],3.5);
const shelf=group(inside,5.4,0,-3.5);for(let x of [-.65,.65])box(shelf,.12,2.65,.75,C.wood,x,1.32,0);for(let y of [.13,.95,1.76,2.65])box(shelf,1.45,.12,.8,0xc9a17d,0,y,0);for(let i=0;i<10;i++)box(shelf,.105,.35+(i%3)*.1,.4,[0xd4ac9a,0x9fb5a0,0xe7ce9a][i%3],-.52+i*.11,1.19,.05);shelf.userData.block=block(roomBlocks,5.4,-3.5,1.45,.8);mark(shelf,roomObjects,'shelf','书架','📚','收藏喜欢的故事。','看看书',[0,2.9,0]);
const roomLamp=group(inside,-5.3,0,-3.2);cylinder(roomLamp,.34,.4,.14,0xc6a274,0,.07,0);cylinder(roomLamp,.06,.07,2.15,0xb28d62,0,1.1,0);const shade=cylinder(roomLamp,.35,.73,.65,0xffe4b7,0,2.39,0,32);const bulb=new T.PointLight(0xffce87,10,9,1.7);bulb.position.set(0,2.1,0);roomLamp.add(bulb);roomLamp.userData.block=block(roomBlocks,-5.3,-3.2,.9,.9);mark(roomLamp,roomObjects,'lamp','暖光落地灯','💡','点亮房间的小灯。','切换灯光',[0,3,0],3.4);
const bird=group(inside,3.8,.12,1.5);ball(bird,.37,0xfff1c6,0,.34,0,1.13,.85,1.2);ball(bird,.25,0xf9df8f,-.13,.58,.17);ball(bird,.12,0xffb583,-.28,.56,.35,.7,1,.6);ball(bird,.047,0x665142,-.14,.63,.39);ball(bird,.063,0xdaa06c,-.13,.53,.43,1,.65,1);for(let i=0;i<3;i++){let f=ball(bird,.11,0xf3d278,-.17+i*.07,.84+i*.03,.12,.32,1.55,.35);f.rotation.z=.25+i*.15}ball(bird,.25,0xfffaf0,.26,.35,-.07,1.65,.55,.6);mark(bird,roomObjects,'bird','玄凤鹦鹉','🐦','黄色的小脑袋、白色的翅膀，过来打个招呼吧。','摸摸小鸟',[0,1.1,0]);
const exit=group(inside,0,0,4.55);slab(exit,2.15,1.0,.22,.08,0xa9bd93,0,.13,0);for(let i=0;i<5;i++)box(exit,1.7,.016,.04,0xe6e9ce,0,.19,-.3+i*.14);mark(exit,roomObjects,'exit','返回小岛','↗','屋外的树木和广场在等你。','出门',[0,.55,0],2.9);
const avatar=group(scene,0,0,0),body=group(avatar,0,0,0);const skin=0xffdbbd,hair=0x745443;
const shadow=mesh(avatar,new T.CircleGeometry(.43,24),0x72905e,0,.025,0,false);shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.75,1);
const torso=ball(body,.38,0xeab6b5,0,.82,0,.85,1.02,.66);ball(body,.19,0xfff0d7,0,1.08,.12,1,.32,.7);ball(body,.48,hair,0,1.51,-.03,1.07,1.05,1.02);ball(body,.435,skin,0,1.50,.115,.94,.93,.86);ball(body,.34,hair,-.18,1.75,.12,1.12,.51,.68).rotation.z=.32;ball(body,.24,hair,.26,1.72,.12,.82,.78,.72).rotation.z=-.28;for(let i=0;i<3;i++){let strand=ball(body,.12,hair,-.27+i*.13,1.77+.025*i,.35,.62,1.52,.65);strand.rotation.z=-.38+i*.20}const bun=ball(body,.23,hair,0,1.98,-.12,1,.83,1);const bow=ball(body,.13,0xffe9d9,.02,1.92,-.3,1.6,.5,.75);const cap=ball(body,.38,0xe7cda0,0,1.92,.02,1.17,.22,1.1);cap.visible=false;for(let x of [-.39,.39]){ball(body,.19,hair,x,1.33,-.045,.65,1.45,.86);ball(body,.13,hair,x,1.12,-.10,.72,1.6,.9)}let eyes=[];for(let x of [-.139,.139]){let e=ball(body,.058,0x513e36,x,1.52,.469,.82,1.32,.54);eyes.push(e);let glint=ball(e,.23,0xfff7df,-.20,.29,.86,1,1,.6);ball(body,.052,0xe8a89a,x*1.62,1.42,.423,1,.48,.25)}ball(body,.025,0xb47d73,0,1.392,.477,1.35,.5,.5);
let legs=[],shins=[],arms=[];for(let i of [-1,1]){let l=group(body,i*.155,.53,0);ball(l,.145,0xffe8d3,0,-.12,0,.85,1.1,.95);let sh=group(l,0,-.24,0);ball(sh,.13,0xffe8d3,0,-.075,0,.8,.95,.9);ball(sh,.17,0xd7ac9e,0,-.18,.06,.86,.55,1.2);shins.push(sh);legs.push(l);let a=group(body,i*.36,.99,0);ball(a,.13,0xeab6b5,0,-.15,0,.8,1.8,.95);ball(a,.10,skin,0,-.35,0);ball(a,.105,0xffeed7,0,-.27,0,1,.35,1);a.rotation.z=i*.15;arms.push(a)}
avatar.scale.setScalar(1.13);
let mode='island',night=false,lampOn=true,angle=.72,zoom=1,center=new T.Vector3(0,0,0),goal=null,active=null,walking=false,blinkTimer=0,elapsed=0,toastTimer,flowers=0;avatar.position.set(-1.7,0,3.8);
const keys=new Set(),held=new Set(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.08);
const objects=()=>mode==='island'?worldObjects:roomObjects,blocks=()=>mode==='island'?worldBlocks:roomBlocks;
function valid(x,z){if(mode==='island'&&save.expanded&&x>=12.8&&x<=19.5&&Math.abs(z)<=4.35)return !worldBlocks.some(b=>Math.abs(x-b.x)<b.w/2+.25&&Math.abs(z-b.z)<b.d/2+.25);const limit=mode==='island'?[13.65,11.7]:[6.0,4.55];if(Math.abs(x)>limit[0]||Math.abs(z)>limit[1])return false;if(mode==='island'&&Math.abs(x)>10.4&&Math.abs(z)>8.6&&Math.hypot(Math.abs(x)-10.4,Math.abs(z)-8.6)>3.2)return false;return !blocks().some(b=>Math.abs(x-b.x)<b.w/2+.25&&Math.abs(z-b.z)<b.d/2+.25)}
function move(dx,dz){let p=avatar.position;if(valid(p.x+dx,p.z))p.x+=dx;if(valid(p.x,p.z+dz))p.z+=dz}
function setLight(){scene.background=new T.Color(night?0x384c67:0xcce2de);scene.fog=new T.Fog(night?0x384c67:0xcce2de,52,105);hemi.intensity=night?.72:2.1;hemi.color.set(night?0xb5c7f9:0xfff3de);sun.intensity=night?.45:2.5;sun.color.set(night?0xb6c4ee:0xfff2d7);bulb.intensity=lampOn?(night?16:4):0;$('light').textContent=night?'☾ 夜晚':'☀ 白天'}
night=new Date().getHours()<6||new Date().getHours()>=19;setLight();
function labels(){const el=$('labels');el.replaceChildren();for(let item of objects()){let d=document.createElement('button');d.type='button';d.className='label';d.textContent=item.icon+' '+item.title;d.dataset.object=item.id;d.onclick=()=>show(item);el.append(d);item.label=d}}
function resize(){renderer.setSize(game.clientWidth,game.clientHeight,false);let asp=game.clientWidth/game.clientHeight,half=(mode==='island'?(asp<.85?22:15.8):8.7)/zoom;camera.left=-half*asp;camera.right=half*asp;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix()}
function cameraUpdate(){let radius=35;camera.position.set(center.x+Math.sin(angle)*radius,center.y+29,center.z+Math.cos(angle)*radius);camera.lookAt(center);camera.updateMatrixWorld()}
function switchMode(next){standUp();pendingAction=null;route=[];if(buildMode)endBuild();$('growth').hidden=true;$('wardrobe').hidden=true;mode=next;$('build-toggle').hidden=false;island.visible=next==='island';inside.visible=!island.visible;if(next==='island'){const p=new T.Vector3(0,0,house.userData.dim[1]/2+1.15).applyAxisAngle(new T.Vector3(0,1,0),house.rotation.y).add(house.position);avatar.position.copy(p);if(!valid(p.x,p.z))avatar.position.set(-1.7,0,3.8)}else avatar.position.set(0,0,3.1);goal=null;active=null;center.set(next==='island'?0:0,0,0);angle=next==='island'?.72:.43;zoom=1;$('place').textContent=next==='island'?'小岛广场':'手帐小屋';game.dataset.mode=mode;closePanel();labels();resize();cameraUpdate();toast(next==='island'?'回到小岛':'欢迎回家')}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function closePanel(){ $('panel').hidden=true;active=null;}
function show(item){if(buildMode){const id=mode==='room'?({journal:'desk',radio:'desk'}[item.id]||item.id):item.id;if(editable.has(id))selectBuild(id);else toast('请选择可以布置的建筑或装饰');return}active=item;goal=null;$('panel-icon').textContent=item.icon;$('panel-title').textContent=item.title;$('panel-desc').textContent=item.desc;$('panel-action').textContent=item.action;$('panel-link').hidden=item.id!=='journal'&&item.id!=='radio';$('panel-link').href='../';$('panel').hidden=false;game.dataset.interaction=item.id;}
function act(){if(!active)return;let item=active;if(item.id==='bench'||item.id==='bench2'||item.id==='sofa'||editable.get(item.id)?.state.type==='bench'){startSit(item);return}switch(active.id){case 'house':switchMode('room');break;case 'exit':switchMode('island');break;case 'journal':case 'radio':location.href='../';break;case 'lamp':lampOn=!lampOn;setLight();toast(lampOn?'小灯亮起来了':'小灯关上了');closePanel();break;case 'garden':plantMemory();closePanel();break;case 'bird':birdReaction=2.1;earn('bird',3);toast('啾！');closePanel();break;case 'fountain':earn('fountain',3);toast('愿望已收到 ✧');closePanel();break;case 'cafe':earn('cafe',2);toast('获得一杯想象中的奶茶');closePanel();break;case 'memory':toast('这些花对应你的真实房间记录');closePanel();break;case 'shelf':toast('在书架前看看故事');closePanel();break;default:if(editable.get(item.id)?.state.type==='bunny'){item.g.rotation.y+=.5;earn('bunny',2);toast('小兔子向你打招呼')}closePanel()}}
function nearest(){let best=null,d=Infinity;for(let item of objects()){let pos=item.g.getWorldPosition(new T.Vector3()),v=avatar.position.distanceTo(pos);if(v<item.range&&v<d){best=item;d=v}}return best}
$('close-panel').onclick=closePanel;$('panel-action').onclick=act;$('hint-close').onclick=()=>$('hint').hidden=true;
$('interact').onclick=()=>{if(seated){standUp();return}let n=nearest();if(n)show(n);else toast('靠近物品，或直接点击它')};
$('light').onclick=()=>{night=!night;setLight()};$('rotate-left').onclick=()=>angle-=Math.PI/4;$('rotate-right').onclick=()=>angle+=Math.PI/4;
function changeZoom(delta){zoom=T.MathUtils.clamp(zoom*delta,.65,2.2);resize()}
$('zoom-in').onclick=()=>changeZoom(1.2);$('zoom-out').onclick=()=>changeZoom(1/1.2);$('reset-camera').onclick=()=>{angle=mode==='island'?.72:.43;zoom=1;center.set(0,0,0);resize()};
window.addEventListener('resize',resize);window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyE','Escape'].includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==='KeyE'&&!e.repeat)$('interact').click();if(e.code==='Escape'){if(buildMode)endBuild();else{$('growth').hidden=true;closePanel()}}}});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();held.clear();document.querySelectorAll('.pad .active').forEach(e=>e.classList.remove('active'))});
for(let b of document.querySelectorAll('[data-move]')){const stop=()=>{held.delete(b.dataset.move);b.classList.remove('active')};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.move);b.classList.add('active')});for(let n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,stop)}
let drag=null;canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,prev:e.clientX,moved:false}});canvas.addEventListener('pointermove',e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;if(drag.moved){angle-=(e.clientX-drag.prev)*.008;drag.prev=e.clientX}});canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('pointerup',e=>{if(!drag)return;let click=!drag.moved;drag=null;if(!click)return;let rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);if(buildMode&&placing){const p=new T.Vector3();if(ray.ray.intersectPlane(plane,p))placeAt(p.x,p.z);return}const hits=ray.intersectObjects(objects().map(i=>i.g),true);if(hits.length){let g=hits[0].object;while(g&&!g.userData.item)g=g.parent;if(g?.userData.item){show(g.userData.item);return}}let point=new T.Vector3();if(ray.ray.intersectPlane(plane,point)){if(buildMode){placeAt(point.x,point.z);return}if(valid(point.x,point.z)){standUp();pendingAction=null;route=[];goal=point;closePanel()}}});canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0012))},{passive:false});
const clock=new T.Clock();function frame(){const dt=Math.min(clock.getDelta(),.075);elapsed+=dt;let dx=0,dz=0;let u=(keys.has('KeyW')||keys.has('ArrowUp')||held.has('up')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')||held.has('down')?1:0),r=(keys.has('KeyD')||keys.has('ArrowRight')||held.has('right')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')||held.has('left')?1:0);if(buildMode){dx=dz=0;goal=null;}else if(u||r){standUp();pendingAction=null;route=[];goal=null;closePanel();dx=-Math.sin(angle)*u+Math.cos(angle)*r;dz=-Math.cos(angle)*u-Math.sin(angle)*r}else if(goal){dx=goal.x-avatar.position.x;dz=goal.z-avatar.position.z;if(Math.hypot(dx,dz)<.14){goal=route.shift()||null;dx=dz=0;if(!goal&&pendingAction){const p=pendingAction;pendingAction=null;finishSit(p)}}}const len=Math.hypot(dx,dz),old=avatar.position.clone();if(len>.001){const s=Math.min(4*dt,len);move(dx/len*s,dz/len*s);avatar.rotation.y=Math.atan2(dx,dz);if(goal&&avatar.position.distanceTo(old)<.001){goal=null;route=[];pendingAction=null;toast('前方有障碍，请换条路')}}walking=avatar.position.distanceTo(old)>.0001;if(seated){seated.progress=Math.min(1,seated.progress+dt/.34);const t=seated.progress*seated.progress*(3-2*seated.progress);avatar.position.lerpVectors(seated.from,seated.to,t)}const seatBlend=seated?seated.progress:0;for(let i=0;i<2;i++){legs[i].rotation.x=seated?-Math.PI/2*seatBlend:walking?Math.sin(elapsed*12+i*Math.PI)*.64:0;shins[i].rotation.x=seated?Math.PI/2*seatBlend:0;arms[i].rotation.x=seated?-.30*seatBlend:walking?-Math.sin(elapsed*12+i*Math.PI)*.38:0}body.position.y=seated?Math.sin(elapsed*2)*.006:walking?Math.abs(Math.sin(elapsed*12))*.045:Math.sin(elapsed*2)*.012;if(birdReaction>0){birdReaction=Math.max(0,birdReaction-dt);bird.position.y=.12+Math.abs(Math.sin(birdReaction*9))*.24;bird.rotation.y=Math.sin(birdReaction*5)*.3}else{bird.position.y=.12;bird.rotation.y=0}blinkTimer+=dt;let eyeScale=blinkTimer%4.2>4.04?.12:1;for(let e of eyes)e.scale.y=1.32*eyeScale;
for(let i=0;i<ripples.length;i++){ripples[i].material.opacity=.19+.13*Math.sin(elapsed*.7+i);ripples[i].scale.x=1+.20*Math.sin(elapsed*.55+i)}
for(let i=0;i<drops.length;i++){let t=(elapsed*.67+i*.11)%1,a=i*2.399;drops[i].position.set(Math.cos(a)*t*.91,1.23+Math.sin(t*Math.PI)*.48-t*.87,Math.sin(a)*t*.91)}
if(!buildMode&&mode==='island'&&game.clientWidth/game.clientHeight<.85){center.x+=(avatar.position.x*.42-center.x)*dt*2;center.z+=(avatar.position.z*.35-center.z)*dt*2}
cameraUpdate();for(let item of objects()){let p=item.g.localToWorld(item.anchor.clone()).project(camera);item.label.style.display=Math.abs(p.x)>1.12||Math.abs(p.y)>1.1?'none':'';item.label.style.left=(p.x*.5+.5)*game.clientWidth+'px';item.label.style.top=(-p.y*.5+.5)*game.clientHeight+'px'}
let n=nearest();$('interact').textContent=seated?'起身 ↗':n?'✧ '+n.action:'✧ 探索';game.dataset.playerX=avatar.position.x.toFixed(3);game.dataset.playerZ=avatar.position.z.toFixed(3);game.dataset.angle=angle.toFixed(3);game.dataset.zoom=zoom.toFixed(2);game.dataset.night=String(night);renderer.render(scene,camera);requestAnimationFrame(frame)}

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
function plantMemory(){if(save.flowers.length>=60){toast('花园已经开满了花');return}let p={x:(rnd()-.5)*4,z:(rnd()-.5)*2,color:[0xf6b0c4,0xf6cf82,0xf9f2c9][save.flowers.length%3]};save.flowers.push(p);flower(garden,p.x,p.z,p.color,1.35);earn('garden',2);persist();toast('种下第 '+save.flowers.length+' 朵小花')}
for(const p of save.flowers)if(Number.isFinite(p.x)&&Number.isFinite(p.z))flower(garden,p.x,p.z,p.color,1.35);
function buildingStyle(e){let g=e.g,s=e.state;g.userData.wall.material.color.setHex(s.wall);g.userData.roof.material.color.setHex(s.roof);for(const m of g.userData.roofTrim||[])m.material.color.setHex(s.roof).multiplyScalar(.82);g.userData.roof.scale.y=s.style===1?.65:s.style===2?1.36:1;g.userData.roof.scale.x=s.style===2?1.10:1}
function transform(e){let s=e.state; e.g.position.set(s.x,0,s.z);e.g.rotation.y=s.rot*Math.PI/2;let b=e.block;if(b){b.x=s.x;b.z=s.z;b.w=(s.rot%2?e.d:e.w);b.d=(s.rot%2?e.w:e.d)}if(e.building)buildingStyle(e)}
for(const [id,g,name] of [['house',house,'手帐小屋'],['cafe',cafe,'云朵咖啡馆']]){
 let initial={x:g.position.x,z:g.position.z,rot:0,wall:g.userData.wall.material.color.getHex(),roof:g.userData.roof.material.color.getHex(),style:0};let s={...initial,...save.buildings[id]};if(!Number.isFinite(s.x)||!Number.isFinite(s.z))s=initial;s.rot=((Number(s.rot)||0)%4+4)%4;s.style=Math.max(0,Math.min(2,Number(s.style)||0));save.buildings[id]=s;let b=g.userData.block,e={id,name,g,state:s,block:b,w:g.userData.dim[0]+.75,d:g.userData.dim[1]+.95,building:true};editable.set(id,e);transform(e)
}
function makeDecor(s){const c=catalog.find(c=>c.id===s.type);if(!c)return null;let g=group(island,s.x,0,s.z);
 switch(c.id){case 'tree':cylinder(g,.14,.24,1.15,0x977854,0,.6,0);ball(g,.74,C.leaf,0,1.46,0,1,1.1,1);ball(g,.55,C.leaf2,-.29,1.65,.08);ball(g,.50,0x79ae77,.30,1.67,-.10);break;case 'flower':for(let i=0;i<5;i++)flower(g,Math.cos(i*1.257)*.23,Math.sin(i*1.257)*.23,[0xf4b1be,0xf5d78e,0xfff0ce][i%3],1.4);break;case 'bench':bench(g,0,0);break;case 'lamp':lamp(g,0,0);break;case 'pond':cylinder(g,1.24,1.28,.22,0xe3c3a1,0,.13,0,32);cylinder(g,1.12,1.12,.08,0x90c9d0,0,.25,0,32);for(let i=0;i<4;i++){let a=i*1.57;ball(g,.18,0x7eaa72,Math.cos(a)*.7,.31,Math.sin(a)*.7,1,.13,1);ball(g,.10,0xedb0c2,Math.cos(a)*.7,.38,Math.sin(a)*.7,1,.8,1)}break;case 'bunny':ball(g,.35,0xffeddb,0,.33,0,.83,.9,1.15);ball(g,.26,0xffeddb,0,.66,.17);for(let x of [-.12,.12]){ball(g,.11,0xffeddb,x,1,.12,.65,1.7,.7);ball(g,.057,0xe8b7ae,x,1,.17,.7,1.7,.3);ball(g,.034,0x5b5149,x,.69,.385)}ball(g,.12,0xfff5e6,0,.33,-.34);break}
 let b=block(worldBlocks,s.x,s.z,c.w,c.d),e={id:s.id,name:c.name,g,state:s,block:b,w:c.w,d:c.d,building:false,area:'island'};editable.set(s.id,e);mark(g,worldObjects,s.id,c.name,c.icon,'你亲手布置的小岛装饰。',c.id==='bench'?'坐一会儿':c.id==='bunny'?'摸摸小兔':'欣赏一下',[0,c.id==='tree'?2.4:1.35,0]);transform(e);return e}
for(const s of save.decor)if(s&&typeof s.id==='string'&&Number.isFinite(s.x)&&Number.isFinite(s.z))makeDecor(s);
function boundsOkay(x,z,w,d,ignore){const hx=w/2+.20,hz=d/2+.20;if(save.expanded&&x-hx>=12.9&&x+hx<=19.5&&Math.abs(z)+hz<=4.4)return !worldBlocks.some(b=>b!==ignore&&Math.abs(x-b.x)<hx+b.w/2&&Math.abs(z-b.z)<hz+b.d/2);if(Math.abs(x)+hx>13.5||Math.abs(z)+hz>11.5)return false;for(const dx of [-hx,hx])for(const dz of [-hz,hz])if(Math.abs(x+dx)>10.4&&Math.abs(z+dz)>8.6&&Math.hypot(Math.abs(x+dx)-10.4,Math.abs(z+dz)-8.6)>3.1)return false;
 if(worldBlocks.some(b=>b!==ignore&&Math.abs(x-b.x)<hx+b.w/2&&Math.abs(z-b.z)<hz+b.d/2))return false;
 // Preserve the core plaza, memory garden and board even if they don't block walking.
 if([{x:0,z:1.35,w:6.9,d:8.4},{x:7.8,z:5.4,w:5.6,d:3.9},{x:3.9,z:-3.7,w:2,d:.8},{x:-2.65,z:-.8,w:1.8,d:.7}].some(b=>Math.abs(x-b.x)<hx+b.w/2&&Math.abs(z-b.z)<hz+b.d/2))return false;
 return true}
function syncSelection(){if(selectionBox){scene.remove(selectionBox);selectionBox.geometry.dispose();selectionBox.material.dispose();selectionBox=null}if(selected){selectionBox=new T.BoxHelper(selected.g,0xf5bc6b);scene.add(selectionBox)}}
function selectBuild(id){selected=editable.get(id)||null;placing=null;syncSelection();renderBuilder()}
function renderBuilder(){let list=$('build-items');list.replaceChildren();for(const [id,e] of editable){if(mode==='room'?e.area!=='room':!e.building)continue;let b=document.createElement('button');b.textContent=(mode==='room'?'◇ ':'🏡 ')+e.name;b.dataset.buildId=id;b.className=selected?.id===id?'chosen':'';b.onclick=()=>selectBuild(id);list.append(b)}for(const c of (mode==='room'?[]:catalog)){let b=document.createElement('button');b.textContent=c.icon+' '+c.name+' · '+c.cost+' ♡'+(save.level<c.level?' · Lv.'+c.level:'');b.dataset.catalog=c.id;b.disabled=save.level<c.level||save.hearts<c.cost||save.decor.length>=80;b.className=placing?.type===c.id?'chosen':'';b.onclick=()=>{selected=null;syncSelection();placing={type:c.id};renderBuilder();toast('点击岛上空地放置')};list.append(b)}
 $('room-finish').hidden=mode!=='room';$('land-tools').hidden=mode!=='island';$('expand-land').disabled=save.expanded||save.hearts<20;$('expand-land').textContent=save.expanded?'东岸已扩建':'扩建东岸 · 20 ♡';$('edit-tools').hidden=!selected;$('appearance').hidden=!selected?.building;$('remove-object').hidden=!!selected?.building||selected?.area==='room';$('selected-name').textContent=selected?selected.name:'';$('build-help').textContent=placing?.terrain?'点击地面连续铺设或擦除道路。':placing?'点击空地确认位置；有碰撞的位置不可放置。':'选择已有房屋，或用心愿兑换新的装饰。点击已放置的装饰也可编辑。';
 if(selected?.building){for(const [id,colors,key] of [['wall-colors',palette,'wall'],['roof-colors',roofs,'roof']]){let el=$(id);el.replaceChildren();colors.forEach((col,i)=>{let b=document.createElement('button');b.className='swatch'+(selected.state[key]===col?' chosen':'');b.style.background='#'+col.toString(16).padStart(6,'0');b.title=(key==='wall'?'墙面':'屋顶')+'配色 '+(i+1);b.setAttribute('aria-label',b.title);b.onclick=()=>{selected.state[key]=col;buildingStyle(selected);persist();renderBuilder()};el.append(b)})}}
}
function beginBuild(){standUp();pendingAction=null;route=[];closePanel();$('wardrobe').hidden=true;$('growth').hidden=true;goal=null;keys.clear();held.clear();buildMode=true;selected=null;placing=null;game.dataset.build='true';$('builder').hidden=false;$('build-toggle').textContent='✓ 建筑模式';$('hint').hidden=true;renderBuilder()}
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
 const step=.5, sx=Math.round(avatar.position.x/step),sz=Math.round(avatar.position.z/step),tx=Math.round(target.x/step),tz=Math.round(target.z/step);
 const key=(x,z)=>x+','+z;const start=key(sx,sz),end=key(tx,tz),q=[{x:sx,z:sz}],prev=new Map([[start,null]]);
 for(let i=0;i<q.length&&i<6000;i++){let p=q[i],k=key(p.x,p.z);if(k===end){let path=[];while(k!==start){let [x,z]=k.split(',').map(Number);path.unshift(new T.Vector3(x*step,0,z*step));k=prev.get(k)}path.push(target.clone());return path}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let x=p.x+dx,z=p.z+dz,k2=key(x,z);if(prev.has(k2)||!valid(x*step,z*step))continue;prev.set(k2,k);q.push({x,z})}}
 return null}
function startSit(item){standUp();const g=item.g,isSofa=item.id==='sofa',offset=isSofa?1.45:.93;g.updateWorldMatrix(true,false);
 let approach=g.localToWorld(new T.Vector3(0,0,offset)),target=g.localToWorld(new T.Vector3(isSofa?.55:0,isSofa?.80:.55,isSofa?.15:0));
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
function finishes(){const idx=(v,a)=>Math.abs(Math.floor(Number(v)||0))%a.length;roomWalls.forEach(m=>m.material.color.setHex(roomColors[idx(save.room.wall,roomColors)]));floorPieces.forEach((m,i)=>{m.material.color.setHex(floorColors[idx(save.room.floor,floorColors)]);if(i%2)m.material.color.multiplyScalar(.93)});rug.material.color.setHex(rugColors[idx(save.room.rug,rugColors)])}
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
function expansion(){slab(island,7.4,9.6,1.1,1.38,0xd5b78a,16,-.12,0);slab(island,7.4,9.4,1.1,.36,C.grass,16,.03,0);for(let i=0;i<8;i++)slab(island,.82,1.6,.14,.07,0xe9c999,13+i*.82,.14,0)}
if(save.expanded)expansion();$('expand-land').onclick=()=>{if(save.expanded||save.hearts<20)return;save.hearts-=20;save.expanded=true;expansion();persist();renderBuilder();toast('东岸扩建完成，可以走过去了')};
// Clothing and hair have separate materials from all scenery.
const shirtParts=[torso,...arms.map(a=>a.children[0])],hairParts=body.children.filter(m=>m.isMesh&&m.material===mat(hair));for(const m of [...shirtParts,...hairParts])m.material=m.material.clone();
const outfitColors=[0xeab6b5,0x9db9a1,0xe8c887,0xa6bed9,0xc9b4dc,0xf2e6d5],hairColors=[0x745443,0x4e3f38,0xa47b59,0xc39b76];save.outfit={...defaults.outfit,...save.outfit};
function dress(){for(const m of shirtParts)m.material.color.setHex(save.outfit.shirt);for(const m of hairParts)m.material.color.setHex(save.outfit.hair);bun.visible=save.outfit.style!==1;bow.visible=save.outfit.style!==1&&save.outfit.accessory===0;cap.visible=save.outfit.accessory===1;game.dataset.outfit=String(save.outfit.shirt)}
function wardrobe(){for(const [id,colors,k] of [['outfit-colors',outfitColors,'shirt'],['hair-colors',hairColors,'hair']]){const el=$(id);el.replaceChildren();colors.forEach((color,i)=>{let b=document.createElement('button');b.className='swatch'+(save.outfit[k]===color?' chosen':'');b.style.background='#'+color.toString(16).padStart(6,'0');b.setAttribute('aria-label',(k==='shirt'?'衣服':'头发')+'颜色 '+(i+1));b.onclick=()=>{save.outfit[k]=color;dress();persist();wardrobe()};el.append(b)})}}
$('wardrobe-toggle').onclick=()=>{if(buildMode)endBuild();closePanel();$('growth').hidden=true;$('wardrobe').hidden=!$('wardrobe').hidden;if(!$('wardrobe').hidden)wardrobe()};$('wardrobe-close').onclick=()=>$('wardrobe').hidden=true;$('hair-style').onclick=()=>{save.outfit.style=save.outfit.style===1?0:1;dress();persist()};$('accessory').onclick=()=>{save.outfit.accessory=(save.outfit.accessory+1)%3;dress();persist()};dress();
// Read only date index, not any private diary content. One marker per actual
// recorded date and one reward per date, even after refresh.
const memories=group(island,-7.1,0,5.5);slab(memories,3.3,2.7,.55,.10,0xd6c0a0,0,.1,0);const memoryItem=mark(memories,worldObjects,'memory','生活记忆花圃','✿','记录同步中。','看看记忆',[0,1.4,0]);save.memoryDates=Array.isArray(save.memoryDates)?save.memoryDates:[];
function syncMemories(){fetch('../room-data/index.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('index');return r.json()}).then(data=>{const dates=[...new Set((data.dates||[]).filter(s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)))].sort();let newDates=dates.filter(d=>!save.memoryDates.includes(d));save.hearts+=newDates.length*2;save.memoryDates=[...new Set([...save.memoryDates,...dates])];for(let i=0;i<Math.min(36,dates.length);i++)flower(memories,-1.25+(i%6)*.5,-.95+Math.floor(i/6)*.36,[0xeaa7ac,0xf4ce86,0xf7f0cd][i%3],1.25);memoryItem.desc='已同步 '+dates.length+' 天真实房间记录，每个日期长出一朵花（最多展示36朵）。最近记录：'+(dates.at(-1)||'暂无')+'。不读取日记正文。';game.dataset.memoryCount=String(dates.length);persist()}).catch(()=>{memoryItem.desc='暂时无法读取记录日期，原手帐不受影响。'})}
syncMemories();

daily();persist();setInterval(updateGrowth,15000);

game.dataset.mode='island';game.dataset.build='false';labels();resize();cameraUpdate();$('loading').hidden=true;game.dataset.ready='true';requestAnimationFrame(frame);
// The review mode exposes projected object locations for automated browser clicks.
if(new URLSearchParams(location.search).has('test'))window.islandTest={point(id){let item=objects().find(i=>i.id===id);let p=item.g.getWorldPosition(new T.Vector3());p.y+=id==='house'?1.6:id==='journal'?.14:id==='exit'?.12:.65;p.project(camera);return {x:(p.x*.5+.5)*game.clientWidth,y:(-.5*p.y+.5)*game.clientHeight}},worldPoint(x,z){let p=new T.Vector3(x,.1,z).project(camera);return {x:(p.x*.5+.5)*game.clientWidth,y:(-.5*p.y+.5)*game.clientHeight}}};
// The main site remains accessible if WebGL is unavailable.
