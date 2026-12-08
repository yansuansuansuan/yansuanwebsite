// Architectural art kit: unique silhouettes, texture-painted materials, real
// volumetric moldings. Uses the same runtime, colliders, IDs and wardrobe/save.
export function estateArt(T,{mesh,box,slab,ball,cylinder,group,mat,archPanel,archShape,block,island,worldBlocks,windowGlows,facadeText,hydrangea,flowerBox}){
 const cream=0xf5e3d3,stone=0xcdb6a5,ivory=0xfff1db,gold=0xc6a16c,trim=0xe5c9ae;
 const canvas=(w,h,draw)=>{let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);const tx=new T.CanvasTexture(el);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx};
 const roofTexture=canvas(512,512,(c,w,h)=>{c.fillStyle='#aaa2b4';c.fillRect(0,0,w,h);for(let row=-1;row<13;row++)for(let i=-1;i<10;i++){let x=i*64+(row%2)*32,y=row*43;let shade=150+((row*29+i*17+300)%32+32)%32;let g=c.createLinearGradient(0,y,0,y+45);g.addColorStop(0,'rgb('+shade+','+shade+','+shade+')');g.addColorStop(.83,'#d0ccd4');g.addColorStop(1,'#98939f');c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x+63,y);c.lineTo(x+63,y+32);c.quadraticCurveTo(x+32,y+54,x,y+32);c.closePath();c.fill();c.strokeStyle='#797482';c.lineWidth=2;c.stroke()}});roofTexture.wrapS=roofTexture.wrapT=T.RepeatWrapping;
 const plasterTexture=canvas(256,256,(c,w,h)=>{c.fillStyle='#f6f0ea';c.fillRect(0,0,w,h);for(let i=0;i<1900;i++){let x=(i*73)%256,y=(i*137+i*i)%256;c.fillStyle=i%3?'#c6b5a610':'#fffaf044';c.fillRect(x,y,1+(i%3),1+(i%2))}});plasterTexture.wrapS=plasterTexture.wrapT=T.RepeatWrapping;
 const baseWall=col=>new T.MeshStandardMaterial({color:col,map:plasterTexture,roughness:.84});
 const roofMat=col=>new T.MeshStandardMaterial({color:col,map:roofTexture,roughness:.69});
 // Shape profile and UVs define a properly sloping roof with continuously drawn tile rows.
 function roofShell(g,w,d,y,h,col,hip=false){let p=group(g,0,y,0);let material=roofMat(col);const ridge=hip?d*.25:d*.50;
 const vertices=[],uv=[],idx=[];const n=20,m=12;
 for(let side of [-1,1]){let off=vertices.length/3;for(let i=0;i<=n;i++){let t=i/n,xx=side*t*w/2,yy=h*(1-t)+.16*Math.sin(Math.PI*t);let hz=hip?ridge+(d/2-ridge)*t:d/2;for(let j=0;j<=m;j++){let z=-hz+2*hz*j/m;vertices.push(xx,yy,z);uv.push((j/m)*d/3.0,t*h/2.1)}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){let a=off+i*(m+1)+j,b=a+m+1;idx.push(a,b,a+1,a+1,b,b+1)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();material.side=T.DoubleSide;let surf=new T.Mesh(geo,material);surf.castShadow=surf.receiveShadow=true;p.add(surf);p.userData.surface=surf;
 for(let side of [-1,1]){let shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0);shape.closePath();let gable=mesh(p,new T.ExtrudeGeometry(shape,{depth:.085,bevelEnabled:false}),col,0,0,side*d/2-.04);gable.material=material; // gable is a solid colored under-roof, hidden behind decorative front when applicable
 let points=[];for(let i=0;i<=16;i++){let t=i/16*2-1;points.push(new T.Vector3(t*w/2,h*(1-Math.abs(t))+.16*Math.sin(Math.PI*Math.abs(t)),side*d/2))}mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.045,7,false),ivory,0,0,0,false)}
 const ridgeBar=cylinder(p,.065,.065,d+.05,col,0,h+.045,0,12);ridgeBar.rotation.x=Math.PI/2;ridgeBar.material=material;
 for(let side of [-1,1]){slab(p,.19,d+.10,.08,.10,trim,side*w/2,.035,0)}
 return p
 }
 function pilaster(g,x,z,y,h,width=.21){box(g,width,h,.17,ivory,x,y+h/2,z);slab(g,width+.16,.28,.075,.11,trim,x,y+.10,z);slab(g,width+.19,.30,.05,.12,ivory,x,y+h,z);for(let k of [-1,1])box(g,.023,h-.23,.03,stone,x+k*width*.24,y+h/2,z+.102)}
 function column(g,x,z,y,h,r=.10){const base=group(g,x,y,z);slab(base,r*3.4,r*3.4,.04,.12,stone,0,.12,0);let geo=new T.LatheGeometry([new T.Vector2(r*1.3,.12),new T.Vector2(r,.23),new T.Vector2(r*.95,h-.18),new T.Vector2(r*1.35,h-.10),new T.Vector2(r*1.4,h)],16);mesh(base,geo,ivory);slab(base,r*3.5,r*3.5,.05,.11,trim,0,h+.04,0)}
 const windowTex=canvas(256,384,(c,w,h)=>{let a=c.createLinearGradient(0,0,w,h);a.addColorStop(0,'#627b95');a.addColorStop(.5,'#a9c9d7');a.addColorStop(1,'#648b9d');c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle='#e7dfc7';for(let x of [0,120,244])c.fillRect(x,0,12,h);for(let y of [0,105,215,368])c.fillRect(0,y,w,10);c.save();c.globalAlpha=.18;c.fillStyle='#fff';c.beginPath();c.moveTo(18,0);c.lineTo(90,0);c.lineTo(242,215);c.lineTo(242,280);c.closePath();c.fill();c.restore();c.fillStyle='#fff3cc36';c.fillRect(15,238,225,118)});
 function window(g,x,y,z,w,h,round=true){let q=group(g,x,y,z);if(round){archPanel(q,w+.22,h+.18,.09,stone,0,-.07,0);archPanel(q,w+.12,h+.09,.06,ivory,0,-.025,.1);let p=archPanel(q,w,h,.038,0xb3cbd3,0,.01,.17);p.material=mat(0x9fc9d1).clone();p.material.emissive.setHex(0xf1c17f);p.material.emissiveIntensity=.12;windowGlows.push(p);
 const sh=archShape(w,h),geo=new T.ShapeGeometry(sh,20),pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/w+.5,pos.getY(i)/h);let m=new T.Mesh(geo,new T.MeshStandardMaterial({map:windowTex,roughness:.37,emissive:0x5c3f28,emissiveIntensity:.08}));m.position.set(0,.01,.217);q.add(m);
 }else{box(q,w+.20,h+.18,.18,stone,0,h/2,0);box(q,w+.10,h+.08,.12,ivory,0,h/2,.13);let p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:windowTex,roughness:.39}));p.position.set(0,h/2,.207);q.add(p)}
 slab(q,w+.30,.35,.075,.12,trim,0,-.015,.20);return q}
 function door(g,x,z,w,h,color){let p=group(g,x,0,z);archPanel(p,w+.33,h+.26,.11,stone,0,.20,0);archPanel(p,w+.18,h+.12,.10,ivory,0,.28,.13);archPanel(p,w,h,.10,color,0,.34,.25);
 for(let side of [-1,1]){archPanel(p,w*.37,h*.48,.038,0xb5ced4,side*w*.22,.34+h*.47,.37);box(p,w*.35,.05,.04,ivory,side*w*.22,.34+h*.67,.41);box(p,.037,h*.41,.04,ivory,side*w*.22,.34+h*.69,.42);slab(p,w*.34,.08,.055,.56,color,side*w*.22,1.05,.39);ball(p,.05,gold,side*.11,1.25,.44)}box(p,.05,h*.79,.035,trim,0,.34+h*.4,.40);
 for(let j=0;j<3;j++)slab(p,w+.60-j*.11,1.15-j*.25,.14,.10,trim,0,.14+j*.10,.34-j*.07);return p}
 function ledge(g,w,d,y){slab(g,w+.20,d+.16,.09,.11,stone,0,y,0);slab(g,w+.32,d+.26,.09,.10,ivory,0,y+.12,0)}
 function rail(g,x,z,len,y,rot=0){const p=group(g,x,y,z);p.rotation.y=rot;slab(p,len,.24,.08,.10,trim,0,.10,0);slab(p,len,.23,.08,.085,ivory,0,.61,0);const n=Math.max(2,Math.floor(len/.25)),geo=new T.LatheGeometry([new T.Vector2(.07,.10),new T.Vector2(.037,.21),new T.Vector2(.07,.35),new T.Vector2(.04,.48),new T.Vector2(.063,.54)],10);const inst=new T.InstancedMesh(geo,mat(ivory),n+1),o=new T.Object3D();for(let i=0;i<=n;i++){o.position.set(-len/2+len*i/n,0,0);o.updateMatrix();inst.setMatrixAt(i,o.matrix)}p.add(inst)}
 function bay(g,x,z,w,d,y,h,wall,rc){const p=group(g,x,0,z);let b=slab(p,w,d,.19,h,wall,0,y+h,0);b.material=baseWall(wall);ledge(p,w,d,y+.12);ledge(p,w,d,y+h);window(p,0,y+.25,d/2+.03,w*.54,h*.66);let r=roofShell(p,w+.35,d+.32,y+h+.15,.76,rc,true);return p}
 function dormer(g,x,z,y,rc){let p=group(g,x,y,z);let w=.93,d=.81;slab(p,w,d,.08,.77,cream,0,.77,0);roofShell(p,w+.18,d+.16,.77,.55,rc);window(p,0,.08,d/2+.02,.49,.61);return p}
 function plinth(g,w,d){slab(g,w+.54,d+.59,.28,.31,stone,0,.27,0);slab(g,w+.32,d+.35,.20,.10,ivory,0,.36,0)}
 function sideWindows(g,w,d,h){for(let side of [-1,1]){let p=group(g,side*w/2,0,0);p.rotation.y=side*Math.PI/2;for(let z of [-d*.25,d*.25]){window(p,z,.73,.02,.78,1.20);if(h>3.2)window(p,z,2.48,.02,.70,1.04)}pilaster(p,-d*.43,.10,.45,h-.54);pilaster(p,d*.43,.10,.45,h-.54)}}
 function home(x,z){let g=group(island,x,0,z),w=6.05,d=4.70,front=d/2,rc=0x9c87c4,h=4.02;plinth(g,w,d);let wall=slab(g,w,d,.12,h-.37,cream,0,h,0);wall.material=baseWall(cream);g.userData.wall=wall;
 ledge(g,w,d,2.20);ledge(g,w,d,h);let roof=roofShell(g,w+.60,d+.62,h+.10,2.02,rc);g.userData.roof=roof;g.userData.roofSurface=roof.userData.surface;g.userData.roofTile=roof.userData.surface.material;g.userData.dim=[w,d];g.userData.roofTrim=[];
 const frontGable=new T.Shape();frontGable.moveTo(-w*.41,0);frontGable.lineTo(0,1.68);frontGable.lineTo(w*.41,0);frontGable.closePath();let gp=mesh(g,new T.ExtrudeGeometry(frontGable,{depth:.09,bevelEnabled:false}),cream,0,h+.12,front+.16);gp.material=wall.material;
 window(g,0,h+.23,front+.27,.72,.94);let crest=cylinder(g,.11,.11,.055,gold,0,h+1.44,front+.28,20);crest.rotation.x=Math.PI/2;
 door(g,0,front+.04,1.43,1.82,0xa99bc6);
 for(let side of [-1,1]){let xx=side*1.91;window(g,xx,.77,front+.04,1.01,1.14);window(g,xx,2.55,front+.04,.95,1.09);flowerBox(g,xx,.68,front+.36,1.14);pilaster(g,side*2.77,front+.13,.42,3.43)}
 window(g,0,2.48,front+.05,.93,1.20);slab(g,2.36,1.15,.15,.19,trim,0,2.36,front+.46);rail(g,0,front+1.01,2.24,2.36);for(let side of [-1,1]){rail(g,side*1.06,front+.52,.94,2.36,Math.PI/2);column(g,side*1.0,front+.79,.32,1.90,.092)}
 sideWindows(g,w,d,h);
 const tower=bay(g,-w*.39,-d*.15,1.73,1.80,3.72,1.05,cream,rc);tower.rotation.y=-.15;
 dormer(g,1.78,front-.36,h+.62,rc);
 const ch=group(g,w*.32,0,-d*.25);box(ch,.58,1.62,.58,0xc4aa9d,0,h+.88,0);for(let i=0;i<5;i++)box(ch,.60,.025,.60,trim,0,h+.25+i*.28,0);slab(ch,.76,.76,.06,.15,ivory,0,h+1.75,0);
 g.userData.block=block(worldBlocks,x,z,w+.5,d+.6);return g}
 function archive(x,z){let g=group(island,x,0,z),w=4.85,d=4.1,front=d/2,rc=0x719b92;plinth(g,w,d);let wall=slab(g,w,d,.14,2.84,0xf4e1cc,0,3.15,0);wall.material=baseWall(0xf4e1cc);ledge(g,w,d,3.15);
 let r=roofShell(g,w+.53,d+.52,3.26,1.15,rc,true);g.userData.dim=[w,d];door(g,0,front+.05,1.25,1.84,0x71998b);
 for(let side of [-1,1]){let xx=side*1.55;window(g,xx,.76,front+.04,1.07,1.47);flowerBox(g,xx,.64,front+.37,1.13);pilaster(g,side*2.21,front+.10,.40,2.55)}
 // Observatory-like octagonal reading bay, visibly part of the archive footprint.
 let t=group(g,-1.65,0,-1.05);cylinder(t,.88,.88,1.17,cream,0,3.71,0,8);for(let i=0;i<8;i++){let a=i*Math.PI/4;let q=group(t,Math.sin(a)*.83,0,Math.cos(a)*.83);q.rotation.y=a;window(q,0,3.39,0,.43,.70)}
 let cone=cylinder(t,.04,1.04,1.26,rc,0,4.91,0,8);cone.material=roofMat(rc);ball(t,.083,gold,0,5.59,0);sideWindows(g,w,d,3.05);facadeText(g,'生活档案馆',0,2.65,front+.24,2.45,.44,'#fff0d5','#789489');g.userData.block=block(worldBlocks,x,z,w+.35,d+.35);return g}
 function bank(x,z){let g=group(island,x,0,z),w=5.25,d=4.25,front=d/2,rc=0x8094bd;plinth(g,w,d);let wall=slab(g,w,d,.12,3.20,cream,0,3.58,0);wall.material=baseWall(cream);ledge(g,w,d,2.18);ledge(g,w,d,3.58);roofShell(g,w+.6,d+.50,3.72,1.46,rc,true);
 door(g,0,front+.06,1.38,1.83,0x8497b5);
 for(let side of [-1,1]){let xx=side*1.79;window(g,xx,.66,front+.03,.83,1.17);window(g,xx,2.49,front+.03,.78,.85);pilaster(g,side*2.42,front+.13,.38,3.03);column(g,side*1.29,front+.67,.35,2.37,.12)}
 slab(g,3.12,1.18,.12,.16,ivory,0,2.87,front+.52);const ped=new T.Shape();ped.moveTo(-1.56,0);ped.lineTo(0,.93);ped.lineTo(1.56,0);ped.closePath();mesh(g,new T.ExtrudeGeometry(ped,{depth:.15,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2}),ivory,0,2.91,front+.96);
 let crest=cylinder(g,.29,.29,.075,gold,0,3.37,front+1.15,24);crest.rotation.x=Math.PI/2;let face=cylinder(g,.22,.22,.04,0xffe9bc,0,3.37,front+1.20,24);face.rotation.x=Math.PI/2;box(g,.025,.21,.028,0x94764d,0,3.40,front+1.24);box(g,.17,.025,.028,0x94764d,.065,3.37,front+1.24);
 facadeText(g,'小镇银行',0,2.73,front+.98,2.05,.35,'#fff5dd','#788ca8');
 dormer(g,-1.43,front-.36,4.14,rc);dormer(g,1.43,front-.36,4.14,rc);sideWindows(g,w,d,3.6);g.userData.dim=[w,d];g.userData.block=block(worldBlocks,x,z,w+.4,d+.5);return g}
 return {home,archive,bank}
}
