// The weather depth stays truthful in the badge; model-scale snow banks are
// intentionally enlarged so their curved profiles read at the island's scale.
const {sin,cos,max,min}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const drifts = [
  [-3.33,2.68,1.16,.57,1.0], [-2.52,3.21,.94,.55,.72],
  [1.89,2.82,.84,.69,1.0], [.53,4.29,.90,.51,.66],
  [2.39,5.14,.82,.88,1.0], [-.65,5.38,1.16,.65,1.0],
  [-2.24,5.75,1.16,.69,.9], [2.89,7.01,1.20,.73,.76],
  [6.75,2.67,.73,.63,.82], [7.21,3.76,1.12,.58,.7],
  [8.38,5.98,.98,.70,1.0], [-6.6,3.17,1.21,.62,.82],
  [-8.16,3.81,.82,.55,.92], [-4.42,-2.18,1.45,.92,.87],
  [9.67,-2.46,1.28,.96,1.0], [13.36,2.75,1.32,.80,.86],
]
function pattern(x,z,road,shore) {
  const curl=.13*sin(x*1.82+z*2.76)+.09*cos(x*3.7-z*1.11)
  const edge=smooth(-.09,.42,road+curl)
  const land=smooth(.23,.91,shore)
  const folds=.22+.15*sin(x*2.32+z*.9)**2+.17*cos(x*.71-z*2.1)**2
  let hollow=0
  for(const [a,b,sx,sz,h] of drifts){
    if(Math.abs(x-a)>sx||Math.abs(z-b)>sz)continue
    const f=max(0,1-((x-a)/sx)**2-((z-b)/sz)**2)
    hollow=max(hollow,h*f**1.14)
  }
  const bulk=land*edge*(.18+.34*folds+.71*hollow)
  const whitening=land*mix(.20,1.0,edge)
  return {bulk,whitening,edge}
}
export function snowShape(cover,depth){
  if(cover==='deep')return {density:1,height:clamp(.36+(depth-10)*.023,.36,.55)}
  if(cover==='settled')return {density:clamp(.90+(depth-3)*.018,.90,1),height:clamp(.16+(depth-3)*.037,.16,.40)}
  if(cover==='dusting')return {density:.58,height:.070}
  return {density:0,height:0}
}
export function createSnowTerrain({soil,meadow,bank,path}) {
  const p=soil.geometry.attributes.position,col=soil.geometry.attributes.color
  const ground=new Float32Array(p.count), base=col.array.slice()
  const grass=meadow&&{p:meadow.geometry.attributes.position.array.slice(),c:meadow.geometry.attributes.color.array.slice()}
  let mask=null,shape=snowShape('none',0)
  const snow=[.915,.964,1], edgeSnow=[.67,.78,.87]
  function masks(){
    mask=new Float32Array(p.count*3)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),m=pattern(x,z,path(x,z),bank(x,z))
      ground[i]=p.getY(i)
      mask.set([m.bulk,m.whitening,m.edge],i*3)
    }
  }
  return {
    lift(x,z){return shape.height?shape.height*pattern(x,z,path(x,z),bank(x,z)).bulk:0},
    depth:()=>shape.height,
    apply(cover,cm){
      const next=snowShape(cover,cm)
      if(shape.density===next.density&&shape.height===next.height)return
      if(!mask)masks()
      shape=next
      for(let i=0,k=0;i<p.count;i++,k+=3){
        const bulk=mask[k], transition=mask[k+2], a=clamp(shape.density*mask[k+1]*1.10,0,.997)
        const shade=smooth(.17,.78,transition)
        for(let c=0;c<3;c++)col.array[k+c]=mix(base[k+c],mix(edgeSnow[c],snow[c],shade),a)
        p.setY(i,ground[i]+shape.height*bulk)
      }
      p.needsUpdate=true;col.needsUpdate=true
      soil.geometry.computeVertexNormals()
      soil.geometry.computeBoundingSphere()
      if(grass){
        const a=meadow.geometry.attributes, gray=shape.density*.74, wilt=shape.height*.28+shape.density*.047
        for(let i=0;i<grass.p.length;i+=3){
          a.position.array[i+1]=grass.p[i+1]-wilt
          for(let c=0;c<3;c++)a.color.array[i+c]=mix(grass.c[i+c],snow[c],gray)
        }
        a.position.needsUpdate=true;a.color.needsUpdate=true
      }
    }
  }
}
