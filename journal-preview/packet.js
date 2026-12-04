import { image,text,decor,rotateCollage } from '../journal/elements.js';
const ink='#524b50', rose='#87646c', green='#47675e';
const pen=(id,x,y,w,h,value,size=22,extra={})=>text(id,x,y,w,h,value,{font:'hand-xiaolai',fontSize:size,lineHeight:1.45,color:ink,z:12,...extra});
const label=(id,x,y,w,h,value,size=13,extra={})=>text(id,x,y,w,h,value,{font:'mono',fontSize:size,color:'#756b69',z:12,...extra});
const stock=(id,x,y,w,h,name,extra={})=>({...image(id,x,y,w,h,'assets/journal/lizzzi/'+name+'.png',{objectFit:'fill',z:2,alt:'lizzzi 购买素材：'+name,...extra}),type:'illustration'});
const photo=(id,x,y,w,h,name,extra={})=>image(id,x,y,w,h,'@'+name,{objectFit:'cover',z:5,alt:'合成照片：'+name,...extra});
const tape=(id,x,y,w,h,color,angle)=>decor(id,x,y,w,h,{shape:'washi',background:color,rotation:angle,z:10,opacity:.8});
const group=(elements,angle,x,y)=>rotateCollage(elements,angle,{x,y});
const first={title:'雨停在旧书店',templateId:'free',theme:'linen',paper:'dots',palette:{sheet:'#f5f0ed',ink,accent:rose,'line-art':'#ded8d8'},elements:[
 label('date',42,32,240,24,'2026.11.15  SUNDAY',15),pen('title',38,64,520,83,'雨停在旧书店',54,{color:rose,rotation:-1.7}),pen('sub',45,149,490,30,'把今天的雨声，夹进一页书里。',20),
 ...group([stock('book-paper',28,207,264,409,'book-note'),pen('entry',53,292,224,251,'推开书店的门，\n雨还没有停。\n\n纸页微微潮湿，\n书脊却很温暖。\n在窗边坐了一会，\n茶凉了也不急。',23,{lineHeight:1.6,color:'#625058'})],-3.5,160,411.5),
 ...group([stock('photo-paper',293,207,270,270,'square-frame'),photo('window',310,224,236,236,'bookshop')],5,428,342),
 tape('tape-one',354,199,113,25,'#b7bac2',-8),
 label('photo-label',330,488,215,29,'17:26 / 靠窗的位置',13,{rotation:5}),
 ...group([stock('memo-paper',332,535,224,224,'pin-note'),pen('memo',358,592,174,105,'下次带一本\n自己的书来。\n还要记得晾伞。',21,{lineHeight:1.5,color:rose})],4,444,647),
 photo('books',37,626,151,134,'books',{frame:'polaroid',rotation:-8,z:7}),
 photo('tea',153,661,151,122,'tea',{frame:'polaroid',rotation:7,z:8}),
 pen('footer',39,801,440,29,'雨声、旧纸、热茶。',19,{color:rose}),label('page',511,807,46,23,'01',14)
]};
const second={id:'kitchen',title:'梨子烤到金黄',templateId:'free',theme:'linen',paper:'cotton',palette:{sheet:'#f4f0e4',ink:'#4d584c',accent:green},elements:[
 label('date',40,35,250,23,'2026.11.15  /  18:10',15),
 ...group([photo('tart',40,82,355,276,'tart',{frame:'polaroid'}),label('tart-caption',54,331,319,23,'190°C  /  刚出炉',13)],-4,217,220),
 ...group([stock('grid-paper',409,49,151,227,'grid-note'),pen('grid-label',423,100,120,141,'秋梨\n柠檬\n黄油\n粗糖',20,{lineHeight:1.45,align:'center',color:green})],4,484.5,162.5),
 tape('top-tape',151,68,120,26,'#d2bca5',7),
 pen('title',63,372,490,75,'梨子烤到金黄',51,{color:'#876852',rotation:1}),
 pen('sub',66,440,460,28,'厨房里有一点甜甜的香气。',20,{color:green}),
 ...group([stock('check-paper',34,484,222,343,'list-note'),pen('check-title',56,503,177,29,'烤梨小记',19,{align:'center',color:green}),pen('check-text',79,557,161,211,'梨切薄片\n挞皮留边\n撒上粗糖\n烤到金黄\n等它放凉',19,{lineHeight:1.75,color:'#415d54'})],-3,145,655.5),
 ...group([stock('lavender-paper',333,535,216,327,'lavender-note'),pen('thought',376,594,156,186,'第一口很烫\n第二口刚好\n\n今天的甜度\n刚刚好',20,{lineHeight:1.6,color:'#64576c'})],5,441,698.5),
 photo('slice',263,479,154,136,'slice',{frame:'polaroid',rotation:-8,z:10}),
 photo('pear',262,727,116,105,'pears',{frame:'polaroid',rotation:-7,z:10}),
 label('page',520,812,35,20,'02',14)
]};
export const samplePacket={version:1,owner:'day:2026-11-15',pageSize:{width:600,height:850},assets:{bookshop:'media/bookshop.webp',books:'media/books.webp',tea:'media/tea.webp',tart:'media/tart.webp',slice:'media/slice.webp',pears:'media/pears.webp'},record:{id:'november-stock-proof',date:'2026-11-15',title:'一个十一月周日',fictional:true,events:[{time:'17:05',title:first.title,body:'在旧书店躲了一阵雨。'},{time:'18:10',title:second.title,body:'回家烤了梨挞。'}]},pages:[first,second]};
