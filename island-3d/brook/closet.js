import * as T from 'three'
import {resident,normalizeFace,defaultFace} from './visitor.js?v=catknit1'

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
  visitor.setFace(look.face)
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
  let drag=null,closed=false,faceMode=false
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
  return {tryOn:(look)=>{putOn(avatar,look);draw()},turn,focusFace(next){
    if(faceMode===next)return
    faceMode=next;avatar.root.rotation.y=next?0:.20
    camera.position.set(0,next?1.30:1.54,next?2.43:4.08)
    camera.lookAt(0,next?1.115:.84,0);draw()
  },dispose(){
    closed=true;observer.disconnect();renderer.dispose();renderer.forceContextLoss()
    renderer.domElement.remove()
  }}
}
export function dressUp(container,starting,commit,cancel){
  const draft={...starting,face:normalizeFace(starting.face)}, root=document.createElement('div')
  root.className='closet-play'
  container.append(root)
  const mk=(tag,text='',cls='',host=root)=>{
    const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;host.append(e);return e
  }
  mk('style',`
#content .closet-face {display:grid;gap:.52rem;padding:.28rem 0}
#content .closet-face-label{display:flex;justify-content:space-between;gap:.4rem;font-size:.86rem;font-weight:700}
#content .closet-face input{display:block;width:100%;min-height:34px;margin:0;padding:0;accent-color:#419381;cursor:ew-resize}
#content .closet-face-ends{display:flex;justify-content:space-between;font-size:.73rem;color:#6c573e}
#content .closet-face-reset{width:auto;justify-self:start;margin:0;padding:.33rem .6rem;font-size:.8rem}
#content .closet-tabs button{padding-inline:.38rem}
@media(max-width:550px){#content .closet-face-mode .closet-stage{height:190px}}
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
  for(const [k,title] of [['outfit','套装'],['accessory','帽子和围巾'],['face','捏脸']]){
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
    save.textContent=active==='face'?'保存长相':'穿这套出门'
    back.textContent=active==='face'?'先不改':'先不换'
    openInfo.textContent=active==='face'?'拖一拖看变化，也能转到侧面。保存前不会改岛上的小人。':'试穿只改预览，点「穿这套出门」才会保存。'
    hint.textContent=active==='face'?'保存后只记在这个浏览器。衣服、帽子和耳饰不会因捏脸而改变。':'喜欢你今天的 OOTD，或刷到好看的？发图给我，我可以把喜欢的款慢慢加进这里。'
    if(active==='outfit'){
      for(const o of styles)choose(o.name,o.desc,draft.outfit===o.id,()=>{draft.outfit=o.id;if(o.id==='snowday'){draft.hat='pink';draft.scarf=false}},o.tone)
      if(!colors.hidden)for(const [name,c] of shades){
        const b=mk('button','','swatch',colors);b.type='button';b.setAttribute('aria-label',name);b.title=name
        b.style.background=c;states(b,draft.color===c);b.onclick=()=>{draft.color=c;update()}
      }
    } else if(active==='face'){
      const controls=mk('div','','closet-face',pieces)
      const sliders=[]
      for(const [key,name,minLabel,maxLabel] of [
        ['roundness','脸型','偏窄','圆嘟嘟'],['eyes','眼睛大小','小一点','大一点'],['blush','腮红','不涂','红扑扑'],
      ]){
        const label=mk('label','','',controls), row=mk('div','','closet-face-label',label)
        const nameEl=mk('span',name,'',row), value=mk('span',String(draft.face[key]),'',row)
        nameEl.id='brook-face-'+key
        const input=mk('input','','',label)
        input.type='range';input.min='0';input.max='100';input.step='1';input.value=draft.face[key]
        input.setAttribute('aria-labelledby',nameEl.id)
        const ends=mk('div','','closet-face-ends',label)
        ends.setAttribute('aria-hidden','true')
        mk('span',minLabel,'',ends);mk('span',maxLabel,'',ends)
        input.oninput=()=>{
          draft.face[key]=Number(input.value)
          value.textContent=input.value
          display?.tryOn(draft)
        }
        sliders.push({key,input,value})
      }
      const reset=mk('button','恢复默认脸','closet-face-reset',controls);reset.type='button'
      reset.onclick=()=>{
        draft.face={...defaultFace}
        for(const {key,input,value} of sliders){input.value=draft.face[key];value.textContent=input.value}
        display?.tryOn(draft)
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

