import {group,oval,box,pipe,lathe,pack} from './studio.js'
const dark=0x504131, skin=0xf4b988, knit=0x607761, boot=0x765341
export function cafeGuest(parent,x,y,z,angle){
  const p=group(parent,x,y,z,angle)
  p.name='当天的访客'
  oval(p,knit,0,.66,0,.244,.265,.188,18)
  oval(p,0xe3d6b6,0,.87,.043,.142,.054,.123,16)
  oval(p,skin,0,1.139,.036,.293,.275,.269,24)
  oval(p,dark,0,1.245,-.047,.317,.251,.26,26)
  for(const i of [-1,1]){
    oval(p,dark,i*.229,1.206,-.019,.087,.157,.21,18)
    oval(p,skin,i*.282,1.09,.05,.059,.078,.063,16)
    oval(p,0x37251d,i*.092,1.124,.291,.029,.044,.019,16)
    oval(p,0xffeed4,i*.092-.006,1.136,.307,.008,.012,.007,10)
    oval(p,0xdf9275,i*.18,1.061,.247,.048,.021,.013,13)
    pipe(p,knit,[i*.17,.796,.027],[i*.223,.53,.255],.083,.084,14)
    oval(p,skin,i*.2,.514,.295,.074,.065,.093,16)
    pipe(p,0x475c64,[i*.08,.455,-.035],[i*.167,.384,.24],.104,.102,14)
    pipe(p,0x475c64,[i*.167,.394,.216],[i*.176,.15,.294],.09,.091,14)
    oval(p,boot,i*.176,.095,.341,.11,.065,.136,18)
  }
  for(let j=0;j<4;j++)
    oval(p,dark,j*.11-.16,1.32-j*.019,.178,.102,.103,.117,17).rotation.z=.35
  oval(p,0xc57557,0,1.021,.299,.035,.012,.012,11)
  p.scale.setScalar(.96);pack(p,false)
  return p
}
