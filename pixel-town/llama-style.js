(function llamaStyle(){
  const oldHome=home,oldTown=town,oldAction=action;
  let first=true,pet=null;
  const palette={grass:'#9acb83',grassLight:'#b5d995',grassDark:'#74ae79',edge:'#718d82',water:'#78bed0',deep:'#509cba',stone:'#d5ddd9',stoneEdge:'#aabfbe'};
  const R=(q,x,y,w,h,col)=>rect(q,Math.round(x),Math.round(y),Math.round(w),Math.round(h),col);
  function ellipse(q,x,y,rx,ry,col){for(let j=-ry;j<=ry;j++){let a=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));R(q,x-a,y+j,2*a+1,1,col)}}
  function poly(q,pts,col){let min=Math.floor(Math.min(...pts.map(p=>p[1]))),max=Math.ceil(Math.max(...pts.map(p=>p[1])));for(let y=min;y<max;y++){let xs=[];for(let i=0;i<pts.length;i++){let [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y&&e>y)||(e<=y&&b>y))xs.push(a+(y-b)*(d-a)/(e-b))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)R(q,Math.ceil(xs[i]),y,Math.max(1,Math.ceil(xs[i+1])-Math.ceil(xs[i])),1,col)}}
  function line(q,pts,r,col){for(let i=1;i<pts.length;i++){let [a,b]=pts[i-1],[d,e]=pts[i],n=Math.max(Math.abs(a-d),Math.abs(b-e));for(let j=0;j<=n;j+=2){let k=j/Math.max(1,n);ellipse(q,Math.round(a+(d-a)*k),Math.round(b+(e-b)*k),r,Math.max(1,r-2),col)}}}
  function makeTown(){
    const w=768,h=576,tw=16,cols=w/tw,rows=h/tw,back=canvas(w,h),q=back.getContext('2d'),blocked=new Uint8Array(cols*rows),decor=[];
    const block=(x,y,bw,bh)=>{for(let j=Math.max(0,Math.floor(y/16));j<Math.min(rows,Math.ceil((y+bh)/16));j++)for(let i=Math.max(0,Math.floor(x/16));i<Math.min(cols,Math.ceil((x+bw)/16));i++)blocked[j*cols+i]=1};
    const clear=(x,y,bw,bh)=>{for(let j=Math.max(0,Math.floor(y/16));j<Math.min(rows,Math.ceil((y+bh)/16));j++)for(let i=Math.max(0,Math.floor(x/16));i<Math.min(cols,Math.ceil((x+bw)/16));i++)blocked[j*cols+i]=0};
    R(q,0,0,w,h,palette.grass);
    for(let i=0;i<100;i++){let x=Math.floor(rand(i,73)*w),y=Math.floor(rand(i,31)*h);ellipse(q,x,y,15+Math.floor(rand(i,98)*35),8+Math.floor(rand(i,13)*16),i%3===0?'#90c483':'#a7d28b')}
    for(let y=3;y<h;y+=5)for(let x=3;x<w;x+=5){let n=rand(x,y);if(n<.12){R(q,x,y,2,1,'#80b77b');R(q,x+1,y-1,1,1,'#c1de9a')}else if(n>.95)R(q,x,y,2,1,'#c1de9a')}
    const riverX=y=>Math.round(590+31*Math.sin(y/83)+15*Math.sin(y/37));
    for(let y=0;y<h;y++){let x=riverX(y),rw=56+Math.round(7*Math.sin(y/40));R(q,x-7,y,rw+14,1,'#b9c696');R(q,x-3,y,rw+6,1,'#6a9e9a');R(q,x,y,rw,1,palette.water);R(q,x+4,y,rw-8,1,palette.deep);R(q,x+7,y,rw-14,1,'#71b7cd')}
    for(let j=0;j<rows;j++){let y=j*16+8,x=riverX(y);for(let i=0;i<cols;i++)if(i*16+8>=x-5&&i*16+8<=x+65)blocked[j*cols+i]=1}
    for(let y=6;y<h;y+=8){let x=riverX(y)+9+Math.floor(rand(y,19)*37);R(q,x,y,3+Math.floor(rand(y,42)*10),1,'#a6d9df');if(y%3===0)R(q,x+4,y+3,5,1,'#8fcbd7')}
    for(let i=0;i<12;i++){let y=32+i*45,x=riverX(y)+8+(i%2)*35;ellipse(q,x,y,5,3,'#4d967b');ellipse(q,x-1,y-1,4,2,'#76b98a');if(i%3===0)R(q,x-1,y-3,3,2,'#edb9be')}
    const lane=[[0,267],[78,259],[139,270],[205,246],[281,246],[335,263],[413,257],[481,277],[535,298],[582,301],[690,301],[767,282]];
    const branch=[[260,0],[254,61],[272,113],[281,169],[281,246],[276,309],[295,363],[280,422],[264,481],[275,575]];
    const paths=[lane,branch,[[139,270],[127,314],[156,374],[166,422]],[[412,257],[443,313],[433,390],[448,457],[501,480]],[[205,246],[198,216],[198,203]],[[335,263],[368,213],[402,194]],[[276,309],[233,337],[188,337]]];
    const mask=canvas(w,h),mq=mask.getContext('2d');for(const p of paths){line(q,p,18,'#89aa94');line(q,p,15,'#b6c7c5');line(mq,p,13,'#ffffff')}
    const md=mq.getImageData(0,0,w,h).data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!md[(y*w+x)*4+3])continue;let a=((x+y)%16+16)%16,b=((x-y)%16+16)%16;let idx=(Math.floor((x+y)/16)+Math.floor((x-y)/16))%3;R(q,x,y,1,1,a===0||b===0?'#b4c6c7':idx===0?'#e3e1dd':idx===1?'#c8d7d9':'#d7dfdb')}
    // Bridge spans the water; its deck is an actual walkable crossing.
    const by=301,bx=riverX(by)-17,brw=96;
    R(q,bx,by-19,brw,38,'#556f76');R(q,bx,by-16,brw,32,'#d6b594');for(let x=bx+2;x<bx+brw-1;x+=6){R(q,x,by-15,4,30,'#e4c8a9');R(q,x+4,by-15,1,30,'#ac8b76')}
    for(let x=bx;x<=bx+brw;x+=16){R(q,x,by-20,3,6,'#eee1c9');R(q,x,by+14,3,6,'#eee1c9')}R(q,bx,by-19,brw,2,'#9d8271');R(q,bx,by+17,brw,2,'#9d8271');clear(bx-8,by-12,brw+16,24);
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
      const upper=bh>90;let wy=upper?41:37;
      if(upper){for(let xx=a+12;xx+20<z-8;xx+=29)windowAt(s,xx,wy,18,18)}
      let signY=upper?66:39;
      R(s,a+9,signY,bw-18,12,'#798b8a');R(s,a+11,signY+2,bw-22,8,'#e9e3d3');
      s.font='7px sans-serif';s.textAlign='center';s.textBaseline='middle';s.fillStyle='#546a70';s.fillText(name,a+bw/2,signY+6,bw-26);
      let aw=signY+13;R(s,a+7,aw,bw-14,10,'#71868b');for(let xx=a+8;xx<z-7;xx+=8){R(s,xx,aw,4,8,accent);R(s,xx+4,aw,4,8,'#f2e9d5');R(s,xx,aw+8,7,2,xx%2?accent:'#d1d7c3')}
      const dx=a+Math.floor(bw/2)-9,dy=base-20;R(s,dx-2,dy-2,22,23,'#69808a');R(s,dx,dy,18,20,'#a2bfca');R(s,dx+2,dy+2,14,13,'#86a8b7');R(s,dx+3,dy+3,2,12,'#cde2df');R(s,dx+9,dy,1,20,'#e8ddcf');R(s,dx+14,dy+13,2,2,'#d5ae79');R(s,dx-4,base,26,3,'#c4c6ba');
      for(let xx of [a+10,z-27]){if(base-aw>24)windowAt(s,xx,base-23,17,16);R(s,xx+2,base-4,10,5,'#b38976');flowers(s,xx-5,base-11,8,x+xx)}
      vine(s,a+2,34,bw-6,x);if(roof==='flat')vine(s,a+2,8,Math.floor(bw*.55),y);
      decor.push({x:x-6,y,w:p.width,h:p.height,name,action:act,img:p,doorX:x+bw/2,doorY:y+bh+8});
      block(x+5,y+30,bw-10,bh-30);clear(x+bw/2-8,y+bh+1,16,16);
    }
    shop(117,106,115,102,'HOME',['#eee2cb','#b18b86','#9b777b','#b5ceac','#dbcabb'],'home','gable');
    shop(337,112,122,104,'CAFÉ',['#e9e2d5','#829eae','#a9bdc4','#93c4b2','#d4d0c4'],'cafe');
    shop(96,326,111,96,'ARCHIVE',['#e6d7c4','#b79589','#a68b80','#d7b4b9','#d2bfae'],'archive','gable');
    shop(364,352,127,105,'BANK',['#e4e7dc','#819cab','#bdc5c4','#9bb0cd','#c7d0ca'],'bank');
    shop(452,43,98,95,'ATELIER',['#e9d8d4','#b78b9b','#ceb3bf','#b7c9b7','#d8c3c5'],'closet');
    function tree(x,y,type,seed){let rx=type==='tall'?13:20+Math.floor(rand(seed,5)*7),ry=type==='tall'?36:20,im=canvas(rx*2+8,ry*2+18),a=im.getContext('2d'),xx=rx+4,yy=ry+2;ellipse(q,x,y+1,rx,6,'#79a77f');R(a,xx-2,yy,5,ry+14,'#8c7767');R(a,xx,yy+7,2,ry+7,'#b19b7f');let p=type==='pink'?['#a86f92','#d89cad','#edc1c3','#f5d5c9']:['#397e69','#559f75','#79b87f','#a6ce8c'];ellipse(a,xx,yy,rx,ry,p[0]);for(let j=0;j<9;j++){let dx=Math.round((rand(seed+j,47)-.5)*rx*1.4),dy=Math.round((rand(seed+j,61)-.5)*ry*1.3);ellipse(a,xx+dx,yy+dy,Math.max(4,Math.floor(rx*.52)),Math.max(5,Math.floor(ry*.45)),p[j%3===0?2:1])}for(let j=0;j<42;j++){let dx=Math.round((rand(seed+j,93)-.5)*rx*1.7),dy=Math.round((rand(seed+j,103)-.5)*ry*1.6);if((dx/rx)**2+(dy/ry)**2<.82)R(a,xx+dx,yy+dy,2,2,p[2+(j%4===0?1:0)])}decor.push({x:x-xx,y:y-im.height+4,w:im.width,h:im.height,img:im});block(x-3,y-3,7,7)}
    const trees=[[36,91,'tall'],[68,115,'green'],[35,163,'pink'],[88,71,'green'],[174,66,'pink'],[313,76,'tall'],[300,133,'green'],[526,181,'pink'],[558,230,'green'],[53,352,'green'],[36,413,'tall'],[67,480,'pink'],[125,507,'green'],[203,493,'green'],[324,488,'pink'],[391,520,'tall'],[505,510,'green'],[540,419,'green'],[696,124,'pink'],[735,170,'green'],[710,432,'pink'],[739,490,'green'],[670,527,'tall'],[718,61,'tall'],[33,540,'tall']];
    trees.forEach(([x,y,k],i)=>tree(x,y,k,i*29+11));
    function bed(x,y,seed){ellipse(q,x+13,y+7,17,9,'#6da184');ellipse(q,x+13,y+5,15,7,'#517f70');ellipse(q,x+13,y+4,13,5,'#759e70');flowers(q,x,y,17,seed)}
    [[93,223],[226,222],[322,224],[455,220],[503,260],[109,438],[204,442],[344,463],[490,471],[535,335],[686,325],[690,398],[149,83],[440,87]].forEach(([x,y],i)=>bed(x,y,73+i*21));
    function lamp(x,y){const im=canvas(13,29),a=im.getContext('2d');R(a,5,9,3,19,'#50666e');R(a,6,10,1,17,'#849395');R(a,3,26,7,2,'#50666e');R(a,2,2,9,10,'#50666e');R(a,3,3,7,7,'#f2ead3');R(a,5,0,3,2,'#50666e');R(a,5,3,1,7,'#fff8e5');decor.push({x:x-6,y:y-28,w:13,h:29,img:im});block(x-2,y-1,4,4)}
    [[110,247],[237,270],[321,250],[480,250],[536,314],[146,412],[326,385],[451,470],[686,278]].forEach(p=>lamp(...p));
    // A small asymmetric fountain garden, not a rigid building grid.
    ellipse(q,216,382,24,16,'#799e91');ellipse(q,216,379,22,14,'#c4cfc8');ellipse(q,216,378,18,10,'#6eb6c8');ellipse(q,216,377,14,7,'#9bd2d8');R(q,214,364,4,14,'#e6e7d9');ellipse(q,216,364,7,3,'#d9e1d8');R(q,216,359,1,5,'#c9eced');block(199,367,35,22);
    for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16)if(x===0||x===w-16||y===0||y===h-16){if(x>24&&x<w-25&&y>15&&y<h-17)continue;/* boundary handled by engine */}
    return {kind:'llama-inspired',w,h,tw,th:tw,cols,rows,back,front:null,blocked,doors:[],decor};
  }
  function styleHome(){
    const ctx=ground.getContext('2d'),d=ctx.getImageData(0,0,W,H),recolor={'273a32':'344e46','805e48':'82766c','efe0c9':'f3e9d9','c9b29b':'cfcbc2','d9c3ae':'ded7cb','af8667':'c4aa96','c7a07c':'e4c9ac','d2ae89':'eed7b9','c6a07c':'e1c5a8','cfaa84':'e8ceb0','ab805e':'c1a68e','ae896b':'c9ad95','e2c4a0':'f3e2ca','c9a27e':'e5cbae','b9d6d0':'b4d5dd','e6c2b8':'d9c5cc'};
    const rgb=x=>[parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)];
    const colors=new Map(Object.entries(recolor).map(([a,b])=>[parseInt(a,16),rgb(b)]));for(let i=0;i<d.data.length;i+=4){let v=colors.get((d.data[i]<<16)|(d.data[i+1]<<8)|d.data[i+2]);if(v){d.data[i]=v[0];d.data[i+1]=v[1];d.data[i+2]=v[2]}}ctx.putImageData(d,0,0);
    const im=canvas(13,14),a=im.getContext('2d');R(a,4,4,6,6,'#f4eee0');R(a,2,9,4,2,'#ddd7c6');R(a,3,10,2,3,'#b8b6a8');R(a,7,2,4,5,'#f1d77c');R(a,8,0,1,3,'#e8c75c');R(a,9,1,1,2,'#e8c75c');R(a,10,4,1,1,'#494b4b');R(a,10,6,2,1,'#df9479');R(a,11,5,2,1,'#a49d83');R(a,6,10,1,2,'#c09d7b');pet={x:99,y:191,w:13,h:14,img:im,name:'玄凤鹦鹉',action:'bird'};objects.push(pet);
  }
  town=function(){oldTown();if(map?.kind==='llama-inspired'){objects.push(...map.decor);$('place').textContent='花溪小镇';notify('沿河散步 · 点击店门进入');}};
  home=function(){if(first){first=false;map=makeTown();returnPos={x:281,y:247};town();return}oldHome();styleHome();$('place').textContent='私人住宅'};
  action=function(o){if(!o)return;const x=o.doorX??o.x+o.w/2,y=o.doorY??o.y+o.h+5;if(scene==='town'&&map?.kind==='llama-inspired'&&o.action){go(x,y,()=>{if(Math.hypot(pos.x-x,pos.y-y)>40){notify('请走到店门前');return}if(o.action==='home'){returnPos={...pos};home();return}if(o.action==='archive'){panel('<h2>生活档案馆</h2><p>查看已保存的真实手帐与生活档案。</p><button id="openArchive">打开已有档案</button>');$('openArchive').onclick=()=>location.assign('/town/');return}if(o.action==='bank'){panel('<h2>小镇银行</h2><p>账本迁移尚未完成，暂不写入原有财务数据。</p>');return}if(o.action==='closet'){panel('<h2>换装工作室</h2><p>人物服装图集尚待接入。</p>');return}if(o.action==='cafe'){notify('咖啡馆门口 · 今日适合坐一坐');return}});return}if(o.action==='bird'){notify('小玄凤歪头看了看你');return}oldAction(o)};
  $('mapBtn').textContent='小镇';$('mapBtn').onclick=()=>town();
  $('aboutBtn').textContent='设置';$('aboutBtn').onclick=()=>panel('<h2>花溪小镇 · 美术实验</h2><p>室外为原创像素绘制，借鉴 Wish Upon A Llama 的花卉、复古店铺与浅蓝石砖。室内继续使用已导入的 Casual Furniture Set。原版地图导入功能保留。</p><button id="reimport">导入其他地图</button><button id="resetTown">返回花溪小镇</button><p>原手帐与财务数据尚未完全迁移；实验版不会覆盖原数据。</p>');
  document.addEventListener('click',e=>{if(e.target.id==='resetTown'){map=makeTown();returnPos={x:281,y:247};close();town()}});
  const css=document.createElement('style');css.textContent='body{background:#344e46}.tag,button{background:#f5ebdd;color:#536e68;border-color:#9baea4;box-shadow:0 2px 0 #748f86}.tag{border-radius:9px}section{background:#faf2e7;border-color:#a6b8ac;color:#51675f}#status{background:#34594cd9}#pad button{background:#f5ebddd9}@media(pointer:fine){#pad{opacity:.55}#pad:hover{opacity:1}}';document.head.append(css);
  document.title='盐酸的小镇 · 花溪';
  setInterval(()=>{if(scene==='home'&&pet){let xx=pet.x+(rand(Math.floor(performance.now()/900),1)>.5?1:-1)*3;if(xx>87&&xx<111)pet.x=xx}},900);
})();
