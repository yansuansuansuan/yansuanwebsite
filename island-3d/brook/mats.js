import * as T from 'three'
const source={
  default:'spring',spring:'spring',summer:'summer',autumn:'autumn',rain:'rain',
  winter:'snow',snow:'snow',christmas:'christmas',birthday:'birthday',solstice:'solstice',
  army:'autumn',qingming:'spring',midautumn:'autumn'
}
const cache=new Map()
function tufted(kind,aspect){
  const file=source[kind]||'spring', key=file+':'+Math.round(aspect*100)
  if(cache.has(key))return cache.get(key)
  const canvas=document.createElement('canvas'), w=512,h=Math.round(512/aspect)
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
  const art={texture,pixels:null,w,h,failed:false};cache.set(key,art)
  const img=new Image()
  function finish(){art.pixels=ctx.getImageData(0,0,w,h).data;texture.needsUpdate=true}
  function fallback(){
    art.failed=true;ctx.fillStyle='#e7cdb2';ctx.beginPath()
    ctx.ellipse(w*.5,h*.51,w*.44,h*.38,0,0,6.29);ctx.fill()
    ctx.strokeStyle='#a77761';ctx.lineWidth=6;ctx.stroke();finish()
  }
  img.onload=()=>{
    const f=Math.min(w*.96/img.naturalWidth,h*.95/img.naturalHeight)
    const x=img.naturalWidth*f,y=img.naturalHeight*f
    ctx.clearRect(0,0,w,h);ctx.imageSmoothingQuality='high'
    ctx.drawImage(img,(w-x)*.5,(h-y)*.5,x,y);finish()
  }
  img.onerror=fallback
  img.src=new URL('assets/tufted/'+file+'.webp',import.meta.url).href
  return art
}
export function createMat(parent,width=2.0,depth=1.08, initial='default'){
  const g=new T.PlaneGeometry(width,depth)
  const m=new T.MeshStandardMaterial({transparent:true,alphaTest:.35,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,bumpScale:.015,emissive:0xfff4e8,emissiveIntensity:.14})
  const mesh=new T.Mesh(g,m);mesh.rotation.x=-Math.PI/2;mesh.position.y=.027;mesh.name='剪绒异形地垫';mesh.receiveShadow=true
  const under=new T.Mesh(g,new T.MeshBasicMaterial({color:0x70584d,transparent:true,alphaTest:.32,opacity:.69,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  under.position.set(.017,-.012,-.010);under.scale.set(1.013,1.015,1);under.raycast=()=>{}
  mesh.add(under);parent.add(mesh)
  let current,theme
  const sample=(u,v)=>{
    if(!current?.pixels)return true
    const {w,h,pixels}=current,i=Math.min(w-1,Math.max(0,Math.floor(u*w))),j=Math.min(h-1,Math.max(0,Math.floor((1-v)*h)))
    return pixels[(j*w+i)*4+3]>76
  }
  const cast=mesh.raycast.bind(mesh)
  mesh.raycast=(ray,hits)=>{const points=[];cast(ray,points);for(const p of points)if(!p.uv||sample(p.uv.x,p.uv.y))hits.push(p)}
  function setTheme(next){
    if(theme===next)return
    theme=next;current=tufted(next,width/depth)
    m.map=current.texture;m.emissiveMap=current.texture;m.bumpMap=current.texture;m.needsUpdate=true
    under.material.map=current.texture;under.material.needsUpdate=true
  }
  setTheme(initial)
  return {mesh,setTheme,get theme(){return theme},get ready(){return !!current?.pixels&&!current.failed}}
}
