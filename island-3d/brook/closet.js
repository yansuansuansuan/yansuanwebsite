import * as T from 'three'
import {resident,expressions} from './visitor.js?v=chibiface1'

export const styles=[
  {id:'snowday',name:'雪天 OOTD',desc:'粉色猫耳帽、拉好拉链的黑羽绒服、黑裤和浅卡其短靴',tone:'#323846'},
  {id:'dress',name:'花溪连衣裙',desc:'小翻领和花边',tone:'#208681'},
  {id:'coat',name:'莓红冬大衣',desc:'绒领、牛角扣、厚袖',tone:'#c95e5b'},
  {id:'overalls',name:'丹宁背带裤',desc:'姜黄内搭和翻边裤脚',tone:'#507f96'}
]
export const shades=[['松石绿','#208681'],['莓果红','#c64345'],['紫丁香','#985590'],['雾海蓝','#385b98'],['蜜橘黄','#e48a31']]
export function putOn(visitor,look) {
  visitor.wear(look.outfit)
  visitor.dress(look.color)
  visitor.headwear(look.hat)
  visitor.setScarf(look.scarf)

}
function createDisplay(stage) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setClearColor(0x000000,0)
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(31,1,.1,40)
  camera.position.set(0,1.54,4.08)
  camera.lookAt(0,.84,0)
  scene.add(new T.HemisphereLight(0xfff4df,0xf8d1bd,2.06))
  const key=new T.DirectionalLight(0xffedd8,1.48);key.position.set(-4,5,6);scene.add(key)
  const bounce=new T.DirectionalLight(0xc4e8f7,.69);bounce.position.set(3,3,-4);scene.add(bounce)
  const base=new T.Mesh(new T.CylinderGeometry(.64,.70,.085,48),new T.MeshLambertMaterial({color:0xe6bf89}))
  base.position.y=-.05;scene.add(base)
  const avatar=resident(scene)
  avatar.root.rotation.y=.20
  avatar.step(.016,0,.7,null)
  stage.append(renderer.domElement)
  renderer.domElement.setAttribute('aria-label','当前试穿的立体人物，可以拖动旋转')
  let drag=null,closed=false,faceMode=false,frame=0
  const draw=()=>{
    if(closed)return
    const width=stage.clientWidth,height=stage.clientHeight
    if(!width||!height)return
    renderer.setSize(width,height,false)
    camera.aspect=width/height;camera.updateProjectionMatrix()
    renderer.render(scene,camera)
  }
  const turn=()=>{avatar.root.rotation.y+=Math.PI/1.85;draw()}
  renderer.domElement.onpointerdown=(e)=>{drag=e.clientX;renderer.domElement.setPointerCapture(e.pointerId)}
  renderer.domElement.onpointermove=(e)=>{if(drag===null)return;avatar.root.rotation.y+=(e.clientX-drag)*.018;drag=e.clientX;draw()}
  renderer.domElement.onpointerup=renderer.domElement.onpointercancel=()=>{drag=null}
  const observer=new ResizeObserver(draw);observer.observe(stage)
  return {tryOn:(look)=>{putOn(avatar,look);draw()},turn,animateFace(name){
    cancelAnimationFrame(frame)
    const start=performance.now()
    avatar.express(name,.8)
    const tick=(now)=>{
      if(closed||!faceMode)return
      const age=(now-start)/1000
      avatar.step(.016,0,.8+age,null);draw()
      if(age<2.24)frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  },focusFace(next){
    if(faceMode===next)return
    cancelAnimationFrame(frame);faceMode=next;avatar.step(.016,0,4,null);avatar.root.rotation.y=next?0:.20
    camera.position.set(0,next?1.30:1.54,next?2.43:4.08)
    camera.lookAt(0,next?1.115:.84,0);draw()
  },dispose(){
    closed=true;cancelAnimationFrame(frame);observer.disconnect();renderer.dispose();renderer.forceContextLoss()
    renderer.domElement.remove()
  }}
}
export function dressUp(container,starting,commit,cancel){
  const draft={...starting}, root=document.createElement('div')
  delete draft.face
  root.className='closet-play'
  container.append(root)
  const mk=(tag,text='',cls='',host=root)=>{
    const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;host.append(e);return e
  }
  mk('style',`
#content .closet-expressions {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem;margin:.25rem 0;padding:0}
#content .closet-expressions button{min-height:42px;max-width:100%;margin:0}
#content .closet-tabs button{padding-inline:.38rem}
`)
  const view=mk('div','','closet-view'), stage=mk('div','','closet-stage',view)
  const openInfo=mk('p','试穿只改预览，点「穿这套出门」才会保存。','closet-helpline',view)
  let display
  try{
    display=createDisplay(stage)
    const rotate=mk('button','转一转看看','closet-rotate',view)
    rotate.type='button';rotate.onclick=display.turn
  }catch{
    mk('p','这个浏览器没能打开立体预览，仍然可以选好再穿出去。','closet-preview-off',stage)
  }
  const wardrobe=mk('div','','closet-controls'), tabs=mk('div','','closet-tabs',wardrobe)
  const pieces=mk('div','','closet-list',wardrobe), colors=mk('div','','closet-colors',wardrobe)
  const footer=mk('div','','closet-footer',wardrobe)
  const save=mk('button','穿这套出门','primary',footer), back=mk('button','先不换','',footer)
  const hint=mk('p','喜欢你今天的 OOTD，或刷到好看的？发图给我，我可以把喜欢的款慢慢加进这里。','closet-note',wardrobe)
  save.type=back.type='button';save.onclick=()=>commit({...draft});back.onclick=cancel
  let active='outfit'
  const tabButtons=[]
  const states=(b,yes)=>{b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))}
  for(const [k,title] of [['outfit','套装'],['accessory','帽子和围巾'],['face','表情预览']]){
    const b=mk('button',title,'',tabs);b.type='button';tabButtons.push([k,b])
    b.onclick=()=>{active=k;update()}
  }
  const choose=(title,detail,selected,action,tone)=>{
    const b=mk('button','','closet-choice',pieces);b.type='button'
    if(tone){const sw=mk('i','','closet-tone',b);sw.style.background=tone}
    const words=mk('span','','',b)
    mk('strong',title,'',words)
    if(detail)mk('small',detail,'',words)
    states(b,selected);b.onclick=()=>{action();update()}
    return b
  }
  function update(){
    for(const [k,b] of tabButtons)states(b,k===active)
    pieces.replaceChildren();colors.replaceChildren()
    colors.hidden=active!=='outfit'||draft.outfit!=='dress'
    root.classList.toggle('closet-face-mode',active==='face')
    display?.focusFace(active==='face')
    save.textContent='穿这套出门'
    back.textContent='先不换'
    openInfo.textContent=active==='face'?'点右边试试表情，拖动小人还能看侧脸。':'试穿只改预览，点「穿这套出门」才会保存。'
    hint.textContent=active==='face'?'回到岛上，也能从「角色动作」试这些表情。':'喜欢你今天的 OOTD，或刷到好看的？发图给我，我可以把喜欢的款慢慢加进这里。'
    if(active==='outfit'){
      for(const o of styles)choose(o.name,o.desc,draft.outfit===o.id,()=>{draft.outfit=o.id;if(o.id==='snowday'){draft.hat='pink';draft.scarf=false}},o.tone)
      if(!colors.hidden)for(const [name,c] of shades){
        const b=mk('button','','swatch',colors);b.type='button';b.setAttribute('aria-label',name);b.title=name
        b.style.background=c;states(b,draft.color===c);b.onclick=()=>{draft.color=c;update()}
      }
    } else if(active==='face'){
      const controls=mk('div','','closet-expressions',pieces)
      for(const [key,label] of Object.entries(expressions)){
        const btn=mk('button',label,'',controls)
        btn.type='button';btn.onclick=()=>display?.animateFace(key);btn.disabled=!display
      }
    } else {
      for(const [id,name] of [['beret','花朵贝雷帽'],['knit','绒球针织帽'],['pink','粉色猫耳毛线帽'],['none','不戴帽子']])
        choose(name,'',draft.hat===id,()=>{draft.hat=id})
      choose('蜂蜜色围巾','可和任意一套搭配',draft.scarf,()=>{draft.scarf=!draft.scarf})
    }
    display?.tryOn(draft)
  }
  update()
  return ()=>display?.dispose()
}

export {expressions}
