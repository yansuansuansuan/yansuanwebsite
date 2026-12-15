import * as T from 'three'
import {group,oval,lathe,box,line,pipe,ring,pack} from './studio.js'

const cinnamon=0xc88a53, vanilla=0xffe5ac, chocolate=0x5d3731, red=0xd63d45
function plush(p,kind){
  const army=kind==='army', party=kind==='birthday'
  oval(p,army?0x69824e:cinnamon,0,.187,0,.205,.192,.137,16)
  oval(p,army?0xa5a576:vanilla,0,.155,.115,.153,.143,.049,16)
  for(const i of [-1,1]){
    oval(p,cinnamon,.13*i,.063,.065,.083,.067,.091,14)
    oval(p,army?0x69824e:cinnamon,.19*i,.182,.009,.072,.082,.07,14)
    oval(p,vanilla,.226*i,.162,.039,.041,.041,.041,12)
    oval(p,cinnamon,i*.248,.622,-.013,.121,.131,.082,18)
    oval(p,vanilla,i*.257,.626,.046,.078,.083,.033,16)
  }
  oval(p,cinnamon,0,.438,.026,.304,.247,.186,24)
  oval(p,vanilla,0,.382,.199,.089,.058,.045,18)
  oval(p,chocolate,0,.407,.24,.031,.022,.012,14)
  for(const i of [-1,1]){
    oval(p,chocolate,i*.113,.443,.203,.041,.043,.023,14)
    oval(p,0xfff3df,i*.113-.009,.452,.223,.01,.01,.007,8)
    line(p,chocolate,[[0,.394,.248],[i*.012,.383,.248],[i*.027,.378,.242]],.006,8,5)
  }
  if(army){
    oval(p,0x52704b,0,.667,.011,.248,.078,.145,18)
    oval(p,0x364e39,0,.632,.112,.217,.021,.134,18)
    box(p,0xecbf6a,0,.671,.144,.061,.043,.02,.01)
    box(p,0x405640,0,.163,.161,.303,.035,.031,.012)
    box(p,0xeec281,0,.16,.181,.053,.044,.018,.009)
  }else{
    for(const i of [-1,1]){
      const x=i*.118
      const border=[[-.086,.044],[-.058,.075],[.051,.075],[.088,.035],[.083,-.025],[.055,-.055], [0,-.058],[-.065,-.052],[-.089,-.02],[-.086,.044]]
      if(i===1)border.splice(6,1,[.01,-.059],[-.002,-.09],[-.027,-.062])
      line(p,red,border.map(([a,b])=>[a+x,.439+b,.231-Math.max(0,Math.abs(a+x)-.10)*.16]),.012,35,8)
    }
    line(p,red,[[-.033,.45,.237],[0,.462,.246],[.033,.45,.237]],.012,14,8)
  }
  if(kind==='snow-bear'){
    lathe(p,0xbd6976,0,.276,.011,[[.198,0],[.226,.026],[.222,.059],[.198,.082]],24)
    box(p,0xbd6976,.079,.219,.143,.081,.173,.041,.013).rotation.z=.21
    for(let n=0;n<3;n++)box(p,vanilla,.079,.156+n*.021,.17,.069,.008,.017,.003)
  }
  if(kind==='christmas-bear'){
    const hat=group(p,.032,.656,.012);hat.rotation.z=-.33
    lathe(hat,0xbd4855,0,0,0,[[.213,0],[.194,.04],[.061,.213],[.021,.232],[0,.232]],22)
    lathe(hat,0xffead3,0,-.012,0,[[.203,0],[.225,.016],[.223,.052],[.195,.065]],22)
    oval(hat,0xffead3,0,.233,0,.049,.05,.049,12)
  }
  if(party){
    lathe(p,0xb8658a,.085,.647,.011,[[.127,0],[.121,.025],[.011,.248],[0,.255]],18).rotation.z=-.18
    oval(p,0xffdd81,.134,.906,.011,.031,.03,.031,12)
    for(let i=0;i<8;i++){
      const a=i*Math.PI*.77, y=.682+i*.018, r=.091-i*.008
      oval(p,i%2?0xffdc83:0xcddfb2,.09+Math.cos(a)*r,y,Math.sin(a)*r,.019,.014,.02,8)
    }
  }
}
function cup(p,isCocoa){
  if(isCocoa){
    pipe(p,0x9f5941,[0,0,0],[0,.025,0],.202,.214,24)
    lathe(p,0xca7691,0,.026,0,[[0,0],[.119,0],[.137,.03],[.15,.181],[.143,.207],[.126,.203],[.124,.182],[0,.182]],28)
    ring(p,0xca7691,.151,.13,0,.061,.019,22)
    pipe(p,chocolate,[0,.201,0],[0,.206,0],.123,.124,24)
    for(let j=0;j<3;j++)box(p,j===2?0xf8c5bc:0xfff1d7,(j-1)*.057,.219,-.025+j%2*.053,.04,.027,.043,.008).rotation.y=j*.9
  }else{
    lathe(p,0xc18961,0,0,0,[[0,0],[.109,0],[.113,.025],[.15,.333],[.147,.357],[0,.357]],30)
    lathe(p,0x6e4235,0,.015,0,[[.112,0],[.121,.092],[.128,.105]],30)
    for(let j=0;j<11;j++){
      const a=j*2.399, y=.016+j%3*.027
      oval(p,0x493039,Math.sin(a)*(.116+y*.09),y+.035,Math.cos(a)*(.116+y*.09),.024,.025,.018,12)
    }
    lathe(p,0xf1e7ce,0,.317,0,[[.141,0],[.162,.024],[.165,.051],[.149,.064],[0,.064]],28)
    pipe(p,0x617f70,[.005,.36,0],[.055,.56,0],.023,.023,14)
    oval(p,0xf8d898,0,.221,.141,.068,.075,.012,16)
    oval(p,0xb87252,0,.225,.152,.033,.036,.007,12)
    for(let i=0;i<3;i++)oval(p,vanilla,(i-1)*.018,.228+Math.abs(i-1)*.01,.16,.006,.006,.003,8)
  }
}
function lightDrink(p,iced){
  pipe(p,0xe9ca97,[0,0,0],[0,.027,0],.169,.186,22)
  lathe(p,iced?0xc1e5d5:0x78a291,0,.025,0,[[.092,0],[.112,.016],[.127,iced?.338:.152],[.119,iced?.345:.161]],24)
  pipe(p,iced?0xeeb670:0x86593c,[0,iced?.31:.169,0],[0,iced?.321:.174,0],.112,.116,20)
  if(iced){
    for(let i=0;i<3;i++)box(p,0xe5f3df,Math.cos(i*2.39)*.065,.332,Math.sin(i*2.39)*.069,.051,.033,.046,.01).rotation.y=i
    pipe(p,0x6fa484,[.014,.296,0],[-.01,.48,-.02],.012,.012,10)
    const slice=group(p,.115,.333,.03)
    oval(slice,0xf49b53,0,0,0,.07,.069,.021,17)
    oval(slice,0xffe6a1,0,0,.02,.054,.055,.009,17)
    for(let i=0;i<5;i++)line(slice,0xf1bd6d,[[0,0,.027],[Math.sin(i*1.256)*.049,Math.cos(i*1.256)*.049,.027]],.003,3,4)
  }else ring(p,0x78a291,.128,.115,0,.051,.014,16)
}
function christ(p){
  const green=[0x4c7858,0x607f4d,0x76a268]
  pipe(p,0x856043,[0,0,0],[0,.36,0],.075,.065,12)
  for(let j=0;j<4;j++)
    lathe(p,green[j%3],0,.13+j*.172,0,[[0,0],[.382-j*.072,.018],[.403-j*.072,.033],[.306-j*.055,.152],[.104-j*.016,.344],[0,.428]],20)
  for(let j=0;j<16;j++){
    const a=j*2.399, row=j%4, r=.343-row*.074, y=.224+row*.172
    oval(p,[red,0xf1bc69,0xe896a3,0xfaf0c5][(j+row*3)%4],r*Math.cos(a),y,r*Math.sin(a),.038,.04,.035,11)
  }
  const points=[]
  for(let j=0;j<10;j++){const a=j*Math.PI/5,r=j%2?.052:.124;points.push([r*Math.sin(a),1.03+r*Math.cos(a),.01])}
  line(p,0xffd57d,[...points,points[0],points[1]],.019,36,7)
  for(let j=0;j<3;j++){
    const s=.15+j*.025
    const gift=group(p,[-.39,.27,.43][j],s*.5,[.24,.35,.06][j],j*.51-.26)
    box(gift,[0xd45563,0xf4ca7b,0x7cac92][j],0,0,0,s,s,s,.02)
    box(gift,vanilla,0,0,.005,.031,s+.007,s+.014,.006)
    ring(gift,vanilla,.025,s*.62,0,.026,.009,13)
    ring(gift,vanilla,-.025,s*.62,0,.026,.009,13)
  }
}
export function makeSeasonProp(parent,kind,x=0,y=0,z=0,scale=1){
  const root=group(parent,x,y,z)
  root.name='decoration:'+kind
  root.scale.setScalar(scale)
  if(kind==='cocoa'||['milk-tea','milktea'].includes(kind))cup(root,kind==='cocoa')
  else if(['warm','iced'].includes(kind))lightDrink(root,kind==='iced')
  else if(kind==='christmas')christ(root)
  else if(['bear','plush','army','birthday','snow-bear','christmas-bear'].includes(kind))plush(root,kind)
  pack(root,false)
  if(kind==='cocoa'){
    const wisps=[]
    for(let i=0;i<3;i++){
      const m=new T.Mesh(new T.SphereGeometry(.026,8,6),new T.MeshBasicMaterial({color:0xffefdc,transparent:true,opacity:.30,depthWrite:false}))
      m.raycast=()=>{};root.add(m);wisps.push(m)
    }
    root.userData.step=(_,t=0)=>wisps.forEach((w,i)=>{
      const age=((t*.67+i/3)%1+1)%1
      w.position.set((i-1)*.065+Math.sin(t*2+i)*.025,.243+.257*age,(i-1)*.024)
      w.scale.set(.68+age,.8+age*1.5,.7+age)
      w.material.opacity=Math.sin(Math.PI*age)*.38
    })
    root.userData.step(0,0)
  }
  return root
}
