import {group,oval,lathe,line,pack} from './studio.js'
export function snowPal(parent,x,z){
  const p=group(parent,x,0,z,.23)
  oval(p,0xe6eff4,0,.135,0,.335,.225,.266,19).rotation.z=-.21
  oval(p,0xf5faff,.05,.405,-.017,.233,.205,.207,19).rotation.z=.18
  oval(p,0xeaf5fd,-.039,.631,.02,.179,.181,.18,23).rotation.z=-.23
  const hat=group(p,.009,.762,.026);hat.rotation.z=-.39
  lathe(hat,0xd58c59,0,.003,0,[[.149,0],[.165,.023],[.129,.035],[.081,.163],[.016,.222],[0,.219]],18)
  oval(hat,0xb95f45,.01,.02,.145,.101,.037,.043,13)
  oval(p,0x66744e,-.058,.625,.181,.027,.024,.014,12)
  oval(p,0x6a724b,.035,.636,.169,.023,.021,.015,12)
  line(p,0x9f4c51,[[-.08,.576,.189],[-.062,.562,.197],[-.023,.565,.201],[.016,.587,.19]],.015,10,6)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;const m=.15+.019*Math.sin(i*2)
    oval(p,[0x825f83,0x92688c,0xc38eaa][i%3],Math.sin(a)*.17,.462+.026*Math.sin(i*3),Math.cos(a)*.197,.04,.028,m/3,10).rotation.y=a
  }
  for(let i of [-1,1])line(p,0x827453,[[i*.18,.36,.041],[i*.34,.39,.038],[i*.40,.46,.052]],.011,10,5)
  for(let i=0;i<11;i++){
    const a=i*2.39
    oval(p,i%3?0x957887:0x848b67,Math.cos(a)*(.10+i*.011),.15+i%4*.07,.195+Math.sin(a)*.028,.018,.014,.009,9)
  }
  return pack(p,false)
}
