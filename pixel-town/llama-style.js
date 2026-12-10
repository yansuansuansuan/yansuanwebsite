(function llamaStyle(){
  const oldHome=home,oldTown=town,oldAction=action;
  let first=true,pet=null;
  const palette={grass:'#9acb83',grassLight:'#b5d995',grassDark:'#74ae79',edge:'#718d82',water:'#78bed0',deep:'#509cba',stone:'#d5ddd9',stoneEdge:'#aabfbe'};
  const R=(q,x,y,w,h,col)=>rect(q,Math.round(x),Math.round(y),Math.round(w),Math.round(h),col);
  function ellipse(q,x,y,rx,ry,col){for(let j=-ry;j<=ry;j++){let a=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));R(q,x-a,y+j,2*a+1,1,col)}}
  function poly(q,pts,col){let min=Math.floor(Math.min(...pts.map(p=>p[1]))),max=Math.ceil(Math.max(...pts.map(p=>p[1])));for(let y=min;y<max;y++){let xs=[];for(let i=0;i<pts.length;i++){let [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y&&e>y)||(e<=y&&b>y))xs.push(a+(y-b)*(d-a)/(e-b))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)R(q,Math.ceil(xs[i]),y,Math.max(1,Math.ceil(xs[i+1])-Math.ceil(xs[i])),1,col)}}
  function line(q,pts,r,col){for(let i=1;i<pts.length;i++){let [a,b]=pts[i-1],[d,e]=pts[i],n=Math.max(Math.abs(a-d),Math.abs(b-e));for(let j=0;j<=n;j+=2){let k=j/Math.max(1,n);ellipse(q,Math.round(a+(d-a)*k),Math.round(b+(e-b)*k),r,Math.max(1,r-2),col)}}}
  function makeTown(){
    const w=608,h=448,tw=16,cols=w/tw,rows=h/tw,back=canvas(w,h),q=back.getContext('2d'),blocked=new Uint8Array(cols*rows),decor=[];
    const block=(x,y,bw,bh)=>{for(let j=Math.max(0,Math.floor(y/16));j<Math.min(rows,Math.ceil((y+bh)/16));j++)for(let i=Math.max(0,Math.floor(x/16));i<Math.min(cols,Math.ceil((x+bw)/16));i++)blocked[j*cols+i]=1};
    const clear=(x,y,bw,bh)=>{for(let j=Math.max(0,Math.floor(y/16));j<Math.min(rows,Math.ceil((y+bh)/16));j++)for(let i=Math.max(0,Math.floor(x/16));i<Math.min(cols,Math.ceil((x+bw)/16));i++)blocked[j*cols+i]=0};
    R(q,0,0,w,h,palette.grass);
    for(let i=0;i<100;i++){let x=Math.floor(rand(i,73)*w),y=Math.floor(rand(i,31)*h);ellipse(q,x,y,15+Math.floor(rand(i,98)*35),8+Math.floor(rand(i,13)*16),i%3===0?'#90c483':'#a7d28b')}
    for(let y=3;y<h;y+=5)for(let x=3;x<w;x+=5){let n=rand(x,y);if(n<.12){R(q,x,y,2,1,'#80b77b');R(q,x+1,y-1,1,1,'#c1de9a')}else if(n>.95)R(q,x,y,2,1,'#c1de9a')}
    const riverX=y=>Math.round(480+19*Math.sin(y/70)+10*Math.sin(y/41));
    for(let y=0;y<h;y++){let x=riverX(y),rw=56+Math.round(7*Math.sin(y/40));R(q,x-7,y,rw+14,1,'#b9c696');R(q,x-3,y,rw+6,1,'#6a9e9a');R(q,x,y,rw,1,palette.water);R(q,x+4,y,rw-8,1,palette.deep);R(q,x+7,y,rw-14,1,'#71b7cd')}
    // Pixel-accurate river collision below.
    for(let y=6;y<h;y+=8){let x=riverX(y)+9+Math.floor(rand(y,19)*37);R(q,x,y,3+Math.floor(rand(y,42)*10),1,'#a6d9df');if(y%3===0)R(q,x+4,y+3,5,1,'#8fcbd7')}
    for(let i=0;i<9;i++){let y=25+i*46,x=riverX(y)+8+(i%2)*35;ellipse(q,x,y,5,3,'#4d967b');ellipse(q,x-1,y-1,4,2,'#76b98a');if(i%3===0)R(q,x-1,y-3,3,2,'#edb9be')}
    const lane=[[0,193],[62,184],[97,179],[163,187],[224,188],[283,182],[341,165],[405,180],[447,200],[490,200],[568,200],[607,192]];
    const branch=[[224,188],[220,215],[228,249],[229,288],[222,326],[229,350],[244,390],[241,447]];
    const paths=[lane,branch,[[97,179],[97,164]],[[224,188],[224,170]],[[341,165],[341,145]],[[52,291],[75,314],[107,344],[157,346],[222,350],[299,341],[365,349],[410,331],[434,299]],[[157,346],[157,328]],[[299,341],[300,324]],[[405,180],[418,239],[434,299]],[[565,200],[567,253],[553,301],[575,341]]];
    const mask=canvas(w,h),mq=mask.getContext('2d');for(const p of paths){line(q,p,18,'#89aa94');line(q,p,15,'#b6c7c5');line(mq,p,13,'#ffffff')}
    const md=mq.getImageData(0,0,w,h).data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!md[(y*w+x)*4+3])continue;let a=((x+y)%16+16)%16,b=((x-y)%16+16)%16;let idx=(Math.floor((x+y)/16)+Math.floor((x-y)/16))%3;R(q,x,y,1,1,a===0||b===0?'#b4c6c7':idx===0?'#e3e1dd':idx===1?'#c8d7d9':'#d7dfdb')}
    // Bridge spans the water; its deck is an actual walkable crossing.
    const by=200,bx=riverX(by)-17,brw=96;
    R(q,bx,by-19,brw,38,'#556f76');R(q,bx,by-16,brw,32,'#d6b594');for(let x=bx+2;x<bx+brw-1;x+=6){R(q,x,by-15,4,30,'#e4c8a9');R(q,x+4,by-15,1,30,'#ac8b76')}
    for(let x=bx;x<=bx+brw;x+=16){R(q,x,by-20,3,6,'#eee1c9');R(q,x,by+14,3,6,'#eee1c9')}R(q,bx,by-19,brw,2,'#9d8271');R(q,bx,by+17,brw,2,'#9d8271');const waterBlocked=(x,y)=>{const a=riverX(y),rw=56+Math.round(7*Math.sin(y/40));return x>=a-2&&x<=a+rw+2&&!(x>=bx&&x<=bx+brw&&y>=by-13&&y<=by+13)};
    function flowers(q,x,y,n,seed){for(let i=0;i<n;i++){let xx=x+Math.floor(rand(i+seed,4)*26),yy=y+Math.floor(rand(i+seed,7)*11);R(q,xx,yy,1,5,'#387b65');R(q,xx-2,yy+3,4,1,'#63a379');let p=['#e8a7b3','#f1dfb3','#f9eddb','#a7afdc'][Math.floor(rand(i+seed,18)*4)];R(q,xx-1,yy,3,2,p);R(q,xx,yy-1,1,4,p);R(q,xx,yy+1,1,1,'#e3b570')}}
    function windowAt(q,x,y,ww=20,hh=27){R(q,x-2,y,ww+4,hh+3,'#71848a');poly(q,[[x,y+6],[x+5,y],[x+ww-5,y],[x+ww,y+6],[x+ww,y+hh],[x,y+hh]],'#e9ddd0');R(q,x+2,y+6,ww-4,hh-8,'#90bdcb');R(q,x+4,y+7,3,hh-10,'#c5e2e3');R(q,x+ww-6,y+7,2,hh-10,'#6b9eaf');R(q,x+Math.floor(ww/2),y+4,2,hh-5,'#f3eadc');R(q,x+1,y+15,ww-2,2,'#e8ddcf');R(q,x-3,y+hh,ww+6,3,'#f0e4d3');R(q,x-1,y+hh+3,ww+2,1,'#9b9c94')}
    function vine(q,x,y,width,seed){for(let i=0;i<width;i+=3){let yy=y+Math.floor(rand(i+seed,3)*7);ellipse(q,x+i,yy,3,3,'#387f6c');ellipse(q,x+i-1,yy-1,2,2,'#5fa788');if(i%9===0){R(q,x+i,yy-2,3,3,'#d890a6');R(q,x+i+1,yy-2,1,1,'#f5c4cf')}}}
    function shop(x,y,bw,bh,name,theme,act,roof='flat'){
      let p=canvas(bw+12,bh+9),s=p.getContext('2d'),a=6,z=bw+6,base=bh-2,wall=theme[0],roofC=theme[1],trim=theme[2],accent=theme[3];
      ellipse(q,x+bw/2+6,y+bh+1,Math.floor(bw/2)+4,9,'#739c81');
      R(s,a,23,bw,bh-23,'#777f83');R(s,a+2,24,bw-4,bh-27,wall);
      for(let yy=31;yy<base;yy+=8){R(s,a+3,yy,bw-6,1,theme[4]||'#d7cbc1');for(let xx=a+4+((yy%16)?8:0);xx<z-3;xx+=16)R(s,xx,yy,1,3,theme[4]||'#d7cbc1')}
      if(roof==='gable'){poly(s,[[1,27],[bw/2+6,0],[bw+11,27],[bw+11,34],[1,34]],'#536c75');poly(s,[[4,25],[bw/2+6,3],[bw+8,25],[bw+8,30],[4,30]],roofC);for(let yy=7;yy<28;yy+=5){let half=Math.floor((yy-3)*bw/46);R(s,bw/2+6-half,yy,half*2,1,trim)}R(s,a-3,30,bw+6,3,'#ece0d0');R(s,a-1,34,bw+2,2,'#697f83')}
      else{R(s,a-3,4,bw+6,29,'#657984');R(s,a,6,bw,24,roofC);R(s,a+3,8,bw-6,2,trim);for(let yy=13;yy<28;yy+=5)R(s,a+3,yy,bw-6,1,'#82959a');R(s,a-4,29,bw+8,4,'#f4e7d7');R(s,a-3,33,bw+6,2,'#879496')}
      R(s,a+3,36,3,base-38,trim);R(s,z-6,36,3,base-38,trim);
      const upper=bh>85;let wy=upper?35:37;
      if(upper){for(let xx=a+12;xx+20<z-8;xx+=29)windowAt(s,xx,wy,18,14)}
      let signY=upper?51:38;
      R(s,a+9,signY,bw-18,12,'#798b8a');R(s,a+11,signY+2,bw-22,8,'#e9e3d3');
      s.font='7px sans-serif';s.textAlign='center';s.textBaseline='middle';s.fillStyle='#546a70';s.fillText(name,a+bw/2,signY+6,bw-26);
      let aw=signY+13;R(s,a+7,aw,bw-14,10,'#71868b');for(let xx=a+8;xx<z-7;xx+=8){R(s,xx,aw,4,8,accent);R(s,xx+4,aw,4,8,'#f2e9d5');R(s,xx,aw+8,7,2,xx%2?accent:'#d1d7c3')}
      const dx=a+Math.floor(bw/2)-9,dy=base-20;R(s,dx-2,dy-2,22,23,'#69808a');R(s,dx,dy,18,20,'#a2bfca');R(s,dx+2,dy+2,14,13,'#86a8b7');R(s,dx+3,dy+3,2,12,'#cde2df');R(s,dx+9,dy,1,20,'#e8ddcf');R(s,dx+14,dy+13,2,2,'#d5ae79');R(s,dx-4,base,26,3,'#c4c6ba');
      for(let xx of [a+10,z-27]){if(base-aw>24)windowAt(s,xx,base-23,17,16);R(s,xx+2,base-4,10,5,'#b38976');flowers(s,xx-5,base-11,8,x+xx)}
      vine(s,a+2,34,bw-6,x);if(roof==='flat')vine(s,a+2,8,Math.floor(bw*.55),y);
      decor.push({x:x-6,y,w:p.width,h:p.height,name,action:act,img:p,doorX:x+bw/2,doorY:y+bh+12,depthY:y+bh,solidRect:[x+3,y+26,bw-6,bh-26]});
      block(x+5,y+30,bw-10,bh-30);clear(x+bw/2-8,y+bh+1,16,16);
    }
    shop(50,66,95,87,'HOME',['#eee2cb','#b18b86','#9b777b','#b5ceac','#dbcabb'],'home','gable');
    shop(175,68,98,90,'CAFÉ',['#e9e2d5','#829eae','#a9bdc4','#93c4b2','#d4d0c4'],'cafe');
    shop(112,235,91,81,'ARCHIVE',['#e6d7c4','#b79589','#a68b80','#d7b4b9','#d2bfae'],'archive','gable');
    shop(250,220,101,92,'BANK',['#e4e7dc','#819cab','#bdc5c4','#9bb0cd','#c7d0ca'],'bank');
    shop(301,52,80,81,'ATELIER',['#e9d8d4','#b78b9b','#ceb3bf','#b7c9b7','#d8c3c5'],'closet');
    function tree(x,y,type,seed){let rx=type==='tall'?13:20+Math.floor(rand(seed,5)*7),ry=type==='tall'?36:20,im=canvas(rx*2+8,ry*2+18),a=im.getContext('2d'),xx=rx+4,yy=ry+2;ellipse(q,x,y+1,rx,6,'#79a77f');R(a,xx-2,yy,5,ry+14,'#8c7767');R(a,xx,yy+7,2,ry+7,'#b19b7f');let p=type==='pink'?['#a86f92','#d89cad','#edc1c3','#f5d5c9']:['#397e69','#559f75','#79b87f','#a6ce8c'];ellipse(a,xx,yy,rx,ry,p[0]);for(let j=0;j<9;j++){let dx=Math.round((rand(seed+j,47)-.5)*rx*1.4),dy=Math.round((rand(seed+j,61)-.5)*ry*1.3);ellipse(a,xx+dx,yy+dy,Math.max(4,Math.floor(rx*.52)),Math.max(5,Math.floor(ry*.45)),p[j%3===0?2:1])}for(let j=0;j<42;j++){let dx=Math.round((rand(seed+j,93)-.5)*rx*1.7),dy=Math.round((rand(seed+j,103)-.5)*ry*1.6);if((dx/rx)**2+(dy/ry)**2<.82)R(a,xx+dx,yy+dy,2,2,p[2+(j%4===0?1:0)])}decor.push({x:x-xx,y:y-im.height+4,w:im.width,h:im.height,img:im});block(x-3,y-3,7,7)}
    const trees=[[20,87,'tall'],[34,134,'pink'],[89,48,'green'],[153,57,'green'],[281,50,'pink'],[389,54,'tall'],[421,115,'pink'],[443,152,'green'],[20,256,'green'],[33,350,'pink'],[83,410,'green'],[164,414,'pink'],[295,420,'green'],[366,396,'tall'],[420,389,'pink'],[449,278,'green'],[565,92,'pink'],[589,147,'green'],[585,300,'pink'],[558,389,'tall'],[596,418,'green']];
    trees.forEach(([x,y,k],i)=>tree(x,y,k,i*29+11));
    function bed(x,y,seed){ellipse(q,x+13,y+7,17,9,'#6da184');ellipse(q,x+13,y+5,15,7,'#517f70');ellipse(q,x+13,y+4,13,5,'#759e70');flowers(q,x,y,17,seed)}
    [[47,158],[125,160],[174,164],[252,164],[299,138],[366,139],[109,324],[184,324],[248,319],[333,318],[394,260],[424,355],[545,245],[574,347],[45,394]].forEach(([x,y],i)=>bed(x,y,73+i*21));
    function lamp(x,y){const im=canvas(13,29),a=im.getContext('2d');R(a,5,9,3,19,'#50666e');R(a,6,10,1,17,'#849395');R(a,3,26,7,2,'#50666e');R(a,2,2,9,10,'#50666e');R(a,3,3,7,7,'#f2ead3');R(a,5,0,3,2,'#50666e');R(a,5,3,1,7,'#fff8e5');decor.push({x:x-6,y:y-28,w:13,h:29,img:im});block(x-2,y-1,4,4)}
    [[44,181],[155,196],[278,187],[390,165],[440,217],[98,352],[207,365],[360,337],[551,222]].forEach(p=>lamp(...p));
    function paving(x,y,bw,bh,seed){
      ellipse(q,x+bw/2,y+bh/2,Math.floor(bw/2)+3,Math.floor(bh/2)+2,'#86ad91');
      poly(q,[[x+4,y+5],[x+bw-9,y],[x+bw,y+8],[x+bw-2,y+bh-5],[x+7,y+bh],[x,y+bh-9]],'#b5c7bc');
      for(let yy=y+6;yy<y+bh-3;yy+=5)for(let xx=x+6;xx<x+bw-5;xx+=9)R(q,xx+((yy-y)%10===1?3:0),yy,7,4,rand(xx+seed,yy)>.5?'#dbe0d5':'#d0d8ce')
    }
    function prop(x,y,w,h,draw,solid,name='',act='',anchor=null){
      const im=canvas(w,h),a=im.getContext('2d');draw(a);const o={x,y,w,h,img:im,depthY:y+h-2,name,action:act};
      if(solid)o.solidRect=[x+solid[0],y+solid[1],solid[2],solid[3]];
      if(anchor){o.doorX=x+anchor[0];o.doorY=y+anchor[1]}decor.push(o);return o
    }
    function bench(x,y){prop(x,y,27,15,a=>{R(a,2,8,24,6,'#759482');R(a,3,2,21,3,'#6d807b');R(a,4,1,20,3,'#d7b695');R(a,4,5,20,3,'#b58d73');R(a,2,8,24,4,'#e1c2a0');R(a,3,12,3,3,'#596f70');R(a,22,12,3,3,'#596f70')},[2,8,24,6],'长椅','outdoorSit',[13,21])}
    function planter(x,y,seed){prop(x,y,22,13,a=>{R(a,1,6,20,6,'#967d6c');R(a,2,7,18,4,'#cda88e');R(a,0,5,22,2,'#e0c3a1');for(let j=0;j<7;j++){let xx=3+j*2,yy=2+Math.floor(rand(seed+j,12)*3);R(a,xx,yy,2,5,'#427e68');R(a,xx-1,yy,3,2,j%2?'#e8a7b3':'#f4ddb5');R(a,xx,yy-1,1,3,'#f5e4d3')}},[1,7,20,5])}
    function pot(x,y,seed){prop(x,y,12,16,a=>{R(a,3,10,7,5,'#bc8e78');R(a,2,9,9,2,'#e2b49a');R(a,6,3,1,7,'#387d64');for(let j=0;j<5;j++){let dx=3+Math.floor(rand(seed+j,8)*6),dy=2+Math.floor(rand(seed+j,11)*6);ellipse(a,dx,dy,2,2,j%2?'#6ea981':'#47866e')}R(a,5,1,3,3,'#e7a1b2')},[3,10,7,5])}
    function sign(x,y){prop(x,y,14,16,a=>{R(a,2,4,2,12,'#786e64');R(a,10,4,2,12,'#786e64');R(a,0,1,14,11,'#caa68b');R(a,2,3,10,7,'#506d69');R(a,4,5,6,1,'#e6d9bc');R(a,4,7,4,1,'#d6d6c1')},[2,11,10,5])}
    function mailbox(x,y){prop(x,y,13,19,a=>{R(a,5,7,3,12,'#7e8074');R(a,1,3,11,7,'#7497ab');R(a,3,1,7,3,'#91b5c4');R(a,3,5,7,1,'#e6dec7');R(a,10,0,2,5,'#bf8092')},[5,15,3,4])}
    function table(x,y){prop(x,y,24,21,a=>{ellipse(a,12,17,10,3,'#789981');R(a,11,7,2,12,'#526e6b');R(a,7,18,10,2,'#667d73');ellipse(a,12,6,10,5,'#b79378');ellipse(a,12,4,9,4,'#ebd7b8');R(a,8,3,4,3,'#fff0d4');R(a,9,2,2,2,'#b57e65');R(a,15,2,3,4,'#90b7b1')},[5,12,14,8],'露天咖啡桌','outdoorSit',[12,27])}
    function cart(x,y){prop(x,y,34,29,a=>{R(a,4,7,26,17,'#947d70');R(a,6,9,22,12,'#dbc1a1');R(a,4,18,26,5,'#a68470');for(let i=0;i<5;i++){R(a,6+i*4,13,3,4,['#cd8e9d','#e6ca8f','#8ab69b'][i%3]);R(a,6+i*4,12,2,2,'#43836e')}R(a,2,3,2,15,'#6a8178');R(a,30,3,2,15,'#6a8178');for(let i=0;i<8;i++)R(a,1+i*4,1,4,6,i%2?'#f1e2c8':'#b4a0bb');R(a,0,7,34,2,'#8a8191');ellipse(a,9,24,5,5,'#697a73');ellipse(a,9,24,3,3,'#c7b49a');ellipse(a,26,24,5,5,'#697a73');ellipse(a,26,24,3,3,'#c7b49a')},[4,18,26,9],'花车','flowerCart',[17,35])}
    function fence(x,y,len){for(let i=0;i<len;i+=16){R(q,x+i,y+2,16,2,'#d8d6ba');R(q,x+i,y+7,16,2,'#b7b69e');R(q,x+i,y,3,11,'#f0e4c6');R(q,x+i+3,y+2,1,9,'#a1ad97')}decor.push({x,y,w:len,h:11,solidRect:[x,y+6,len,5]})}
    paving(28,273,71,52,2);const fx=56,fy=291;
    ellipse(q,fx,fy+5,20,12,'#799e91');ellipse(q,fx,fy+2,19,10,'#c4cfc8');ellipse(q,fx,fy+1,15,7,'#6eb6c8');ellipse(q,fx,fy,12,5,'#9bd2d8');R(q,fx-2,fy-13,4,13,'#e6e7d9');ellipse(q,fx,fy-12,6,3,'#d9e1d8');R(q,fx,fy-17,1,5,'#c9eced');decor.push({x:fx-18,y:fy-9,w:36,h:22,solidRect:[fx-17,fy-7,34,19]});
    bench(54,316);bench(379,303);bench(550,319);
    paving(159,199,54,25,3);table(164,196);pot(194,201,12);
    paving(287,193,55,23,4);table(298,188);pot(324,195,21);
    mailbox(68,160);sign(154,163);sign(279,164);sign(367,151);
    planter(48,160,16);planter(119,158,17);planter(181,160,18);planter(249,159,19);
    planter(116,320,20);planter(177,320,21);planter(252,316,22);planter(329,315,23);
    cart(380,228);pot(368,258,32);pot(413,259,33);
    fence(34,218,48);fence(373,380,48);fence(542,274,48);
    for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16)if(x===0||x===w-16||y===0||y===h-16){if(x>24&&x<w-25&&y>15&&y<h-17)continue;/* boundary handled by engine */}
    return {kind:'llama-inspired',w,h,tw,th:tw,cols,rows,back,front:null,blocked,doors:[],decor,waterBlocked,bridge:{x:bx,y:by,w:brw}};
  }
  function styleHome(){
    const ctx=ground.getContext('2d'),d=ctx.getImageData(0,0,W,H),recolor={'273a32':'344e46','805e48':'82766c','efe0c9':'f3e9d9','c9b29b':'cfcbc2','d9c3ae':'ded7cb','af8667':'c4aa96','c7a07c':'e4c9ac','d2ae89':'eed7b9','c6a07c':'e1c5a8','cfaa84':'e8ceb0','ab805e':'c1a68e','ae896b':'c9ad95','e2c4a0':'f3e2ca','c9a27e':'e5cbae','b9d6d0':'b4d5dd','e6c2b8':'d9c5cc'};
    const rgb=x=>[parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)];
    const colors=new Map(Object.entries(recolor).map(([a,b])=>[parseInt(a,16),rgb(b)]));for(let i=0;i<d.data.length;i+=4){let v=colors.get((d.data[i]<<16)|(d.data[i+1]<<8)|d.data[i+2]);if(v){d.data[i]=v[0];d.data[i+1]=v[1];d.data[i+2]=v[2]}}ctx.putImageData(d,0,0);
    const im=canvas(13,14),a=im.getContext('2d');R(a,4,4,6,6,'#f4eee0');R(a,2,9,4,2,'#ddd7c6');R(a,3,10,2,3,'#b8b6a8');R(a,7,2,4,5,'#f1d77c');R(a,8,0,1,3,'#e8c75c');R(a,9,1,1,2,'#e8c75c');R(a,10,4,1,1,'#494b4b');R(a,10,6,2,1,'#df9479');R(a,11,5,2,1,'#a49d83');R(a,6,10,1,2,'#c09d7b');pet={x:99,y:191,w:13,h:14,img:im,name:'玄凤鹦鹉',action:'bird'};objects.push(pet);
  }
  town=function(){oldTown();if(map?.kind==='llama-inspired'){objects.push(...map.decor);$('place').textContent='花溪小镇';notify('沿河散步 · 点击店门进入');}};
  home=function(){if(first){first=false;map=makeTown();returnPos={x:224,y:188};town();return}oldHome();styleHome();$('place').textContent='私人住宅'};
  action=function(o){if(!o)return;const x=o.doorX??o.x+o.w/2,y=o.doorY??o.y+o.h+5;if(scene==='town'&&map?.kind==='llama-inspired'&&o.action){go(x,y,()=>{if(Math.hypot(pos.x-x,pos.y-y)>40){notify('请走到店门前');return}if(o.action==='home'){returnPos={...pos};home();return}if(o.action==='archive'){panel('<h2>生活档案馆</h2><p>查看已保存的真实手帐与生活档案。</p><button id="openArchive">打开已有档案</button>');$('openArchive').onclick=()=>location.assign('/town/');return}if(o.action==='bank'){panel('<h2>小镇银行</h2><p>账本迁移尚未完成，暂不写入原有财务数据。</p>');return}if(o.action==='closet'){panel('<h2>换装工作室</h2><p>人物服装图集尚待接入。</p>');return}if(o.action==='cafe'){notify('咖啡馆门口 · 今日适合坐一坐');return}});return}if(o.action==='bird'){notify('小玄凤歪头看了看你');return}oldAction(o)};
  $('mapBtn').textContent='小镇';$('mapBtn').onclick=()=>town();
  $('aboutBtn').textContent='设置';$('aboutBtn').onclick=()=>panel('<h2>花溪小镇 · 美术实验</h2><p>室外为原创像素绘制，借鉴 Wish Upon A Llama 的花卉、复古店铺与浅蓝石砖。室内继续使用已导入的 Casual Furniture Set。原版地图导入功能保留。</p><button id="reimport">导入其他地图</button><button id="resetTown">返回花溪小镇</button><p>原手帐与财务数据尚未完全迁移；实验版不会覆盖原数据。</p>');
  document.addEventListener('click',e=>{if(e.target.id==='resetTown'){map=makeTown();returnPos={x:224,y:188};close();town()}});
  const css=document.createElement('style');css.textContent='body{background:#344e46}.tag,button{background:#f5ebdd;color:#536e68;border-color:#9baea4;box-shadow:0 2px 0 #748f86}.tag{border-radius:9px}section{background:#faf2e7;border-color:#a6b8ac;color:#51675f}#status{background:#34594cd9}#pad button{background:#f5ebddd9}@media(pointer:fine){#pad{opacity:.55}#pad:hover{opacity:1}}';document.head.append(css);
  document.title='盐酸的小镇 · 花溪 V0.4';
  setInterval(()=>{if(scene==='home'&&pet){let xx=pet.x+(rand(Math.floor(performance.now()/900),1)>.5?1:-1)*3;if(xx>87&&xx<111)pet.x=xx}},900);
})();

(function townEngineV03(){
  const originalHome=home,originalTown=town,originalAction=action,originalValid=valid;
  let room='residence',zoom=0,avatarColor='#887ab4',sprint=false,stalled=0;
  const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
  avatarColor=store.get('yansuan-town-outfit-v03','#887ab4');
  const R=(q,x,y,w,h,col)=>rect(q,Math.round(x),Math.round(y),Math.round(w),Math.round(h),col);
  const isCustom=()=>scene==='town'&&map?.kind==='llama-inspired';
  const width=()=>W,height=()=>H;
  const defaultZoom=()=>innerWidth>=1100?2:1;
  fit=function(){
    const vw=innerWidth,vh=innerHeight,desired=zoom||defaultZoom();
    const z=Math.max(1,Math.min(desired,Math.floor(vw/160)||1,Math.floor(vh/144)||1));
    cv.width=Math.min(W,Math.max(160,Math.floor(vw/z)));cv.height=Math.min(H,Math.max(144,Math.floor(vh/z)));
    const scale=Math.min(z,vw/cv.width,vh/cv.height);cv.style.width=Math.floor(cv.width*scale)+'px';cv.style.height=Math.floor(cv.height*scale)+'px';c.imageSmoothingEnabled=false;
    const indicator=$('zoomLabel');if(indicator)indicator.textContent=z+'×';
  };
  addEventListener('resize',()=>fit());
  const tools=document.querySelector('.tools');
  for(const [id,label,fn] of [['zoomOut','−',()=>{zoom=Math.max(1,(zoom||defaultZoom())-1);fit()}],['zoomIn','+',()=>{zoom=Math.min(3,(zoom||defaultZoom())+1);fit()}]]){const b=document.createElement('button');b.id=id;b.textContent=label;b.title=id==='zoomOut'?'缩小视野倍率':'放大视野倍率';b.onclick=fn;tools.append(b)}
  const zl=document.createElement('span');zl.id='zoomLabel';zl.className='tag';zl.textContent=defaultZoom()+'×';tools.append(zl);
  const rawWalkable=(x,y)=>{
    if(x<4||y<9||x>W-5||y>H-4)return false;
    if(scene==='home'){if(x<17||x>W-17||y<65||y>H-16)return false;return !blocks.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)}
    if(isCustom()&&map.waterBlocked?.(x,y))return false;
    if(map?.blocked){const i=Math.floor(x/map.tw),j=Math.floor(y/map.th);if(i<0||i>=map.cols||j<0||j>=map.rows||map.blocked[j*map.cols+i])return false}
    if(isCustom()&&objects.some(o=>o.solidRect&&x>=o.solidRect[0]&&x<o.solidRect[0]+o.solidRect[2]&&y>=o.solidRect[1]&&y<o.solidRect[1]+o.solidRect[3]))return false;
    return true;
  };
  valid=function(x,y){return [[0,0],[-3,-2],[3,-2],[-3,1],[3,1]].every(([a,b])=>rawWalkable(x+a,y+b))};
  function swept(x,y,xx,yy){const n=Math.max(1,Math.ceil(Math.hypot(xx-x,yy-y)/1.5));for(let i=1;i<=n;i++)if(!valid(x+(xx-x)*i/n,y+(yy-y)*i/n))return false;return true}
  move=function(dx,dy){const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/1.5));for(let i=0;i<n;i++){let a=dx/n,b=dy/n;if(swept(pos.x,pos.y,pos.x+a,pos.y))pos.x+=a;if(swept(pos.x,pos.y,pos.x,pos.y+b))pos.y+=b}};
  function cancel(){target=null;route=[];pending=null;stalled=0}
  // Grid route includes a swept connection from the exact player position, and never
  // runs an interaction callback when only an unreachable approximate goal was found.
  go=function(x,y,done=null){
    cancel();const step=4,cols=Math.ceil(W/step),rows=Math.ceil(H/step),N=cols*rows;
    if(N>500000){notify('地图过大，请使用方向键移动');return false}
    const gx=i=>(i%cols)*step+2,gy=i=>Math.floor(i/cols)*step+2;
    const startX=Math.floor(pos.x/step),startY=Math.floor(pos.y/step),tx=x,ty=y;
    let seed=-1,sd=Infinity;for(let j=startY-2;j<=startY+2;j++)for(let i=startX-2;i<=startX+2;i++){if(i<0||j<0||i>=cols||j>=rows)continue;let k=j*cols+i,xx=gx(k),yy=gy(k),d=Math.hypot(xx-pos.x,yy-pos.y);if(d<sd&&valid(xx,yy)&&swept(pos.x,pos.y,xx,yy)){seed=k;sd=d}}
    if(seed<0){notify('当前位置受阻，请先移动到空地');return false}
    const prev=new Int32Array(N);prev.fill(-2);prev[seed]=-1;const q=new Int32Array(N);q[0]=seed;let n=1,best=seed,bd=Infinity;
    for(let k=0;k<n;k++){const id=q[k],xx=gx(id),yy=gy(id),d=(xx-tx)**2+(yy-ty)**2;if(d<bd){best=id;bd=d;if(d<=4)break}const a=id%cols,b=Math.floor(id/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=a+dx,v=b+dy,j=v*cols+u;if(u<0||v<0||u>=cols||v>=rows||prev[j]!==-2)continue;if(!valid(gx(j),gy(j))||!swept(xx,yy,gx(j),gy(j)))continue;prev[j]=id;q[n++]=j}}
    if(done&&Math.sqrt(bd)>12){notify('这里无法直接到达，请从入口靠近');return false}
    let rr=[];for(let j=best;j!==-1;j=prev[j])rr.push({x:gx(j),y:gy(j)});rr.reverse();if(rr.length&&Math.hypot(rr[0].x-pos.x,rr[0].y-pos.y)<.5)rr.shift();
    // Straighten only segments that are verified walkable across their whole length.
    const compact=[];let ax=pos.x,ay=pos.y;for(let i=0;i<rr.length;){let j=i;while(j+1<rr.length&&j-i<18&&swept(ax,ay,rr[j+1].x,rr[j+1].y))j++;compact.push(rr[j]);ax=rr[j].x;ay=rr[j].y;i=j+1}
    if(valid(tx,ty)&&swept(ax,ay,tx,ty)&&Math.hypot(ax-tx,ay-ty)>.5)compact.push({x:tx,y:ty});
    route=compact;target=route.shift()||null;pending=done;if(!target&&pending){let f=pending;pending=null;f()}return true;
  };
  const nearPoint=o=>({x:o.doorX??o.x+o.w/2,y:o.doorY??o.y+o.h+5});
  near=function(){let d=28,res=null;for(const o of objects){if(!o.name||!o.action)continue;const p=nearPoint(o),a=Math.hypot(pos.x-p.x,pos.y-p.y);if(a<d){d=a;res=o}}return res};
  function reach(o,callback){const p=nearPoint(o);if(Math.hypot(pos.x-p.x,pos.y-p.y)<=13){callback();return}go(p.x,p.y,()=>{if(Math.hypot(pos.x-p.x,pos.y-p.y)<=16)callback();else notify('请靠近入口')})}
  function tidyTown(){if(!isCustom())return;for(const o of objects){if(o.doorX!=null&&['home','cafe','bank','archive','closet'].includes(o.action)){o.depthY=o.depthY??o.y+o.h-9;o.doorY=Math.max(o.doorY,o.depthY+12)}}}
  town=function(){room='outdoors';originalTown();tidyTown();if(isCustom()){for(const o of objects.filter(o=>o.action==='outdoorSit'||o.action==='flowerCart')){if(valid(o.doorX,o.doorY))continue;const x=o.doorX,y=o.doorY;outer:for(let d=4;d<=32;d+=4){for(const [a,b] of [[0,d],[-d,0],[d,0],[-d,d],[d,d],[0,-d]])if(valid(x+a,y+b)){o.doorX=x+a;o.doorY=y+b;break outer}}}}if(!valid(pos.x,pos.y)){pos=findSpawn();if(!valid(pos.x,pos.y)){for(let y=18;y<H-5;y+=4){let found=false;for(let x=6;x<W-5;x+=4)if(valid(x,y)){pos={x,y};found=true;break}if(found)break}}}fit()};
  home=function(){room='residence';originalHome();if(scene==='home')room='residence';fit()};
  function roomShell(name){
    scene='home';room=name;W=304;H=224;objects=[];blocks=[];ground=canvas(W,H);g=ground.getContext('2d');
    R(g,0,0,W,H,'#344e46');R(g,10,10,W-20,H-20,'#8e8171');R(g,14,14,W-28,48,'#ebe6d9');R(g,14,59,W-28,5,'#b7a698');
    for(let y=64;y<H-14;y+=8)for(let x=14;x<W-14;x+=24){let x2=Math.min(24,W-14-x);R(g,x,y,x2,7,['#ddc8ac','#e6d1b8','#d9c2a6'][Math.floor(rand(x,y)*3)]);R(g,x,y+7,x2,1,'#bba38b');R(g,x,y,1,7,'#c0a98f')}
    for(let x of [42,126,210]){R(g,x,22,35,28,'#9eacaa');R(g,x+2,24,31,24,'#a9ced8');R(g,x+17,24,2,24,'#f5e8d8');R(g,x+2,35,31,2,'#f5e8d8');R(g,x-3,49,41,3,'#b8a997')}
    R(g,138,H-22,28,8,'#b68e6d');R(g,140,H-20,24,6,'#e2c9a4');objects.push({x:138,y:H-30,w:28,h:16,name:'返回小镇',action:'exit',doorX:152,doorY:H-22});
    pos={x:152,y:H-28};cancel();$('place').textContent=({cafe:'花溪咖啡馆',bank:'小镇银行',archive:'生活档案馆',atelier:'换装工作室'})[name];
    const put=(id,x,y,n,a,solid=true)=>sprite(id,x,y,n,a,solid);
    if(name==='cafe'){put('cf-04',111,80,'咖啡吧台','coffee');put('cf-19',22,45,'花瓶','plant');put('cf-21',262,49,'绿植','plant');put('cf-02',23,109,'沙发','sit');put('cf-13',78,139,'咖啡桌','coffee');put('cf-00',118,146,'椅子','sit');put('cf-02',212,103,'沙发','sit');put('cf-13',217,146,'咖啡桌','coffee');put('cf-23',235,148,'','',false)}
    if(name==='bank'){put('cf-05',105,78,'银行柜台','ledger');put('cf-06',204,70,'账本电脑','ledger');put('cf-15',17,45,'档案柜','ledger');put('cf-18',79,44,'时钟','clock');put('cf-01',24,138,'休息椅','sit');put('cf-21',263,49,'绿植','plant');put('cf-29',158,26,'月度日历','calendar',false)}
    if(name==='archive'){put('cf-15',20,45,'手帐档案','archiveRead');put('cf-15',58,45,'历史记录','archiveRead');put('cf-15',96,45,'生活档案','archiveRead');put('cf-06',204,70,'档案电脑','archiveRead');put('cf-13',115,120,'阅读桌','archiveRead');put('cf-01',25,135,'阅读椅','sit');put('cf-21',265,46,'绿植','plant');put('cf-22',143,116,'书籍','archiveRead',false)}
    if(name==='atelier'){put('cf-07',25,48,'衣架','dress');put('cf-16',87,47,'衣柜','dress');put('cf-14',140,47,'衣柜','dress');put('cf-11',217,49,'梳妆台','dress');put('cf-02',29,126,'沙发','sit');put('cf-21',260,135,'绿植','plant');put('cf-36',128,122,'','',false)}
    fit();notify('走到家具旁，按 E 或点击互动');
  }
  function enter(name){returnPos={...pos};if(name==='home'){home();return}roomShell(name==='closet'?'atelier':name)}
  const money=n=>Number(n).toFixed(2);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function ledger(){const k='yansuan-town-test-ledger-v03';const a=store.get(k,[]),sum=a.reduce((n,v)=>n+v.amount,0);panel('<h2>小镇银行</h2><p>实验账本 · 与正式财务记录隔离，仅保存在本机。</p><h2>余额 ¥'+money(sum)+'</h2><label>项目<input id="ledgerMemo" maxlength="60" placeholder="例如：早餐"></label><label>金额<input id="ledgerAmount" type="number" min="0.01" step="0.01" placeholder="0.00"></label><button id="ledgerIn">收入</button> <button id="ledgerOut">支出</button><div id="ledgerMsg"></div><hr>'+a.slice(-12).reverse().map(v=>'<p>'+esc(v.memo)+' · '+(v.amount>0?'+':'')+money(v.amount)+'</p>').join(''));const save=sign=>{let n=Number($('ledgerAmount').value),memo=$('ledgerMemo').value.trim();if(!Number.isFinite(n)||n<=0||n>10000000||!memo){$('ledgerMsg').textContent='请输入项目和有效金额';return}a.push({memo,amount:Math.round(n*100)*sign/100,date:new Date().toISOString()});if(!store.set(k,a)){$('ledgerMsg').textContent='本地保存失败';return}ledger()};$('ledgerIn').onclick=()=>save(1);$('ledgerOut').onclick=()=>save(-1)}
  function dress(){const colors=['#887ab4','#7faaa0','#c78e9d','#7594b1','#bc9d70','#605e6d'];panel('<h2>换装工作室</h2><p>选择日常服装颜色（实验款）。</p><div style="display:flex;flex-wrap:wrap;gap:8px">'+colors.map((x,i)=>'<button data-outfit="'+x+'" style="background:'+x+';width:48px;height:42px;color:#fff">'+(x===avatarColor?'✓':'')+'</button>').join('')+'</div>');for(const b of document.querySelectorAll('[data-outfit]'))b.onclick=()=>{avatarColor=b.dataset.outfit;store.set('yansuan-town-outfit-v03',avatarColor);close();notify('换装完成')}}
  function archiveRead(){panel('<h2>生活档案馆</h2><p>读取已有手帐与生活档案，不复制、不改写历史记录。</p><button id="archiveFull">打开原档案</button><div style="margin-top:12px"><iframe title="原生活档案馆" src="/town/" style="width:100%;height:58vh;border:1px solid #a6b8ac;border-radius:6px;background:#fff"></iframe></div>');$('archiveFull').onclick=()=>window.open('/town/','_blank','noopener')}
  function coffee(){panel('<h2>花溪咖啡馆</h2><p>今天想喝点什么？</p><button id="teaCup">红茶</button> <button id="coffeeCup">咖啡</button> <button id="milkCup">热牛奶</button><p>虚拟饮品，不产生真实消费。</p>');for(const [id,n] of [['teaCup','红茶'],['coffeeCup','咖啡'],['milkCup','热牛奶']])$(id).onclick=()=>{close();notify('你点了一杯'+n+'，在店里休息一下吧')}}
  action=function(o){if(!o||!o.action)return;
    if(isCustom()&&['home','cafe','bank','archive','closet'].includes(o.action)){reach(o,()=>enter(o.action));return}
    if(isCustom()&&o.action==='outdoorSit'){reach(o,()=>notify('在街边坐一会儿，看看小镇风景'));return}
    if(isCustom()&&o.action==='flowerCart'){reach(o,()=>panel('<h2>街角花车</h2><p>今天摆出了粉色花束、奶油色小花和绿色枝叶。这里暂时是观赏摊位。</p>'));return}
    if(scene==='home'){
      if(o.action==='exit'){reach(o,()=>town());return}
      if(o.action==='ledger'){reach(o,ledger);return}if(o.action==='dress'||o.action==='closet'){reach(o,dress);return}if(o.action==='coffee'){reach(o,coffee);return}if(o.action==='archiveRead'){reach(o,archiveRead);return}
      if(o.action==='note'){reach(o,()=>{panel('<h2>手帐桌</h2><textarea id="note" placeholder="今天发生了什么？"></textarea><button id="save">保存本机便签</button> <button id="history">查看已有手帐</button>');try{$('note').value=localStorage.getItem('yansuan-private-note')||''}catch{}$('save').onclick=()=>{try{localStorage.setItem('yansuan-private-note',$('note').value);close();notify('已保存')}catch{notify('保存失败')}};$('history').onclick=archiveRead});return}
      if(o.action==='sit'||o.action==='tea'||o.action==='bird'){reach(o,()=>notify(o.action==='bird'?'小玄凤歪头看了看你':'休息一会儿'));return}
    }
    originalAction(o);
  };
  // Original 16×16 provisional sprite was too short. A 16×26 native pixel figure
  // has a readable face, hair, shoulders, outfit and feet; anchors stay at the feet.
  function avatar(){const x=Math.round(pos.x),y=Math.round(pos.y),f=walk?Math.floor(t*9)%4:0,step=walk?(f===1?1:f===3?-1:0):0;const hair='#71534c',shadow='#54474b',skin='#eec7a5',light='#f5d9bb',shirt=avatarColor;const px=(a,b,w,h,k)=>R(c,x+a,y+b,w,h,k);
    px(-5,0,10,2,'#425e4d55');px(-5,-26,10,2,shadow);px(-7,-24,14,8,shadow);px(-6,-24,12,7,hair);px(-5,-23,10,2,'#9c7462');px(-7,-20,2,11,hair);px(5,-20,2,11,hair);
    if(face===2){px(-5,-20,10,9,hair);px(-3,-19,2,7,'#a27a66');px(1,-17,3,5,'#886050')}else{px(-5,-20,10,8,skin);px(-4,-20,7,2,light);px(-4,-16,1,2,'#5d4947');px(3,-16,1,2,'#5d4947');if(face===1||face===3){px(face===1?2:-3,-16,2,2,skin);px(face===1?4:-5,-17,1,2,'#5d4947')}px(-2,-13,4,1,'#c68c82');px(-2,-12,4,2,skin)}
    px(-5,-11,10,7,shirt);px(-7,-10,2,5,shirt);px(5,-10,2,5,shirt);px(-7,-5,2,2,skin);px(5,-5,2,2,skin);px(-4,-11,8,1,'#e5deca');px(-4,-5,8,1,'#544c62');px(-5,-4,10,2,'#666174');px(-4,-2+step,3,2,'#544f59');px(1,-2-step,3,2,'#544f59');
  }
  drawPlayer=avatar;
  addEventListener('keydown',e=>{if(e.key==='Shift')sprint=true});addEventListener('keyup',e=>{if(e.key==='Shift')sprint=false});addEventListener('blur',()=>{sprint=false;cancel()});
  // Redefine loop: consistent foot depth, no callback on stuck paths, faster outdoor movement.
  frame=function(now){let dt=Math.min(.035,(now-last)/1000||0);last=now;t+=dt;if(ready){let dx=0,dy=0,manual=false,spd=scene==='town'?(sprint?176:120):94;const before={...pos};if($('panel').hidden){dx=Number(keys.has('right'))-Number(keys.has('left'));dy=Number(keys.has('down'))-Number(keys.has('up'));if(dx||dy){manual=true;cancel();const d=Math.hypot(dx,dy);dx=dx/d*spd*dt;dy=dy/d*spd*dt}else if(target){const a=target.x-pos.x,b=target.y-pos.y,d=Math.hypot(a,b);if(d<.6&&swept(pos.x,pos.y,target.x,target.y)){pos={...target};target=route.shift()||null;if(!target&&pending){const f=pending;pending=null;f()}}else if(d>0){dx=a/d*Math.min(d,spd*dt);dy=b/d*Math.min(d,spd*dt)}}}
    walk=!!(dx||dy);if(Math.abs(dx)>Math.abs(dy))face=dx>0?1:3;else if(Math.abs(dy)>.02)face=dy<0?2:0;move(dx,dy);
    if(target&&!manual&&walk){stalled=Math.hypot(pos.x-before.x,pos.y-before.y)<.04?stalled+dt:0;if(stalled>.45){cancel();notify('道路受阻，请重新选择路线')}}
    cx=Math.max(0,Math.min(W-cv.width,Math.round(pos.x-cv.width/2)));cy=Math.max(0,Math.min(H-cv.height,Math.round(pos.y-cv.height/2)));c.clearRect(0,0,cv.width,cv.height);c.save();c.translate(-cx,-cy);c.drawImage(ground,0,0);
    const depth=o=>o.depthY??(o.y+o.h);let drawn=false;for(const o of objects.slice().sort((a,b)=>depth(a)-depth(b))){if(!drawn&&pos.y<depth(o)){drawPlayer();drawn=true}if(o.img)c.drawImage(o.img,Math.round(o.x),Math.round(o.y))}if(!drawn)drawPlayer();if(scene==='town'&&map?.front)c.drawImage(map.front,0,0);if(night){rect(c,cx,cy,cv.width,cv.height,'#2b315c77');if(scene==='home'){for(const x of [52,239]){const r=c.createRadialGradient(x,44,1,x,44,48);r.addColorStop(0,'#ffde9e88');r.addColorStop(1,'#ffde9e00');c.fillStyle=r;c.fillRect(x-48,0,96,100)}}}c.restore();const n=near();$('status').textContent=now<messageUntil?message:n?n.name+' · E / 点击互动':scene==='town'&&map?.kind==='png'?'原图模式 · 无碰撞数据':'方向键 / WASD · 点击移动'+(scene==='town'?' · Shift 快跑':'');}requestAnimationFrame(frame)};
  const css=document.createElement('style');css.textContent='#zoomLabel{font-variant-numeric:tabular-nums;padding:7px 8px}#zoomIn,#zoomOut{min-width:32px;padding:7px 9px}canvas{image-rendering:pixelated}header{flex-wrap:wrap}.tools{max-width:100%}section iframe{display:block}@media(max-width:600px){.tools{gap:3px}.tools button{padding:6px 8px}#zoomLabel{font-size:11px}#status{bottom:100px}}';document.head.append(css);
  window.__townQA={get pos(){return {...pos}},get scene(){return scene},get room(){return room},get map(){return map},get objects(){return objects},get target(){return target},get route(){return route},get zoom(){return parseInt($('zoomLabel').textContent)},valid,move,go,action,enter,home,town,fit,cancel,swept};
})();
