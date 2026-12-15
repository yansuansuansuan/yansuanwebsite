import {openDotLedger} from './dot-ledger.js?v=2'
import {WUHAN,quickCities,searchCities} from './wuhan-weather.js?v=3'
const icons = {
  map: '<path fill="#e7b562" d="m2 8 11-4 12 4 12-4v27l-11 5-13-5-11 5z"/><path fill="#8fb971" d="m2 8 11-4v27L2 36zm23 0 12-4v27l-12 5z"/><path stroke="#fff8d6" stroke-width="3" d="M4 27q12-13 16-3t15-2"/><path fill="#e96846" d="M12 13a8 8 0 1116 0q0 5-8 13-8-8-8-13Z"/><circle cx="20" cy="13" r="3" fill="#fff7ca"/>',
  moon: '<path fill="#ffc64c" d="M28 4A17 17 0 1110 32 18 18 0 0028 4Z"/><path fill="#f9ac3d" d="m11 4 2.6 6 6 2.5-6 2.5-2.6 6-2.4-6-6-2.5 6-2.5Z"/>',
  sun: '<circle cx="20" cy="20" r="10.5" fill="#ffb734"/><path d="M20 1v4m0 30v4M1 20h4m30 0h4M7 7l3 3m20 20 3 3M7 33l3-3m20-20 3-3" stroke="#d28732" stroke-width="3.6"/>',
  focus:
    '<path d="M4 13V8q0-4 4-4h5m14 0h5q4 0 4 4v5m0 14v5q0 4-4 4h-5m-14 0H8q-4 0-4-4v-5" stroke-width="3.2" stroke="#438170"/><path fill="#5baf9f" d="M9 31q0-11 11-11t11 11z"/><circle cx="20" cy="16" r="7.6" fill="#f7be76"/>',
  book: '<g transform="rotate(-11 20 20)"><rect x="7" y="5" width="26" height="31" rx="4" fill="#92412b"/><rect x="7" y="3" width="26" height="31" rx="4" fill="#ffdfa0"/><rect x="6" y="2" width="25" height="29" rx="4" fill="#e67443"/><path d="M11 3v27" stroke="#ffd483"/><path d="m21 12 1.8 3.6 4.1.7-3 3 .6 4.1-3.5-2-3.8 2 .7-4.1-3-3 4.1-.7Z" fill="#fff3a8" stroke="none"/><path d="M22 33v5l3-2 3 2v-5" fill="#45a497"/></g>',
  home: '<path fill="#f7d596" d="M6 17v17h28V17L20 5Z"/><path fill="#e87957" d="m2 18 18-16 18 16-3 3-15-12L5 21Z"/><path d="M16 34V24a4 4 0 018 0v10" fill="#63a693"/>',
  tea: '<path d="M30 15h4q8 6-4 12M3 36h33M16 10q-6-4 0-8m7 8q-6-4 0-8"/><path d="M5 14h26q0 19-13 19T5 14Z" fill="#75bdab"/>',
  bank: '<circle fill="#ffce63" cx="20" cy="20" r="17"/><path d="m13 10 7 10 7-10M13 21h14m-14 5h14m-7-6v11"/>',
  archive:
    '<path fill="#9dc792" d="M4 13h32v21H4z"/><path fill="#f5bb5b" d="M2 7h36v9H2z"/><path d="M15 21h10v5H15z" fill="#fff4d9"/>',
  outfit: '<path d="m12 4 3 1q5 8 10 0l4-1 10 11-7 6-3-4v18H11V17l-3 4-7-6Z" fill="#ea9069"/>',
}
const svg = (id) =>
  '<svg viewBox="0 0 40 40" stroke="#70492e" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[id] +
  '</svg>'
export const $ = (id) => document.getElementById(id)
const panel = $('panel'),
  body = $('content'),
  prefix = 'brook-v1:'
const read = (k) => {
  try {
    return localStorage.getItem(prefix + k) || ''
  } catch {
    return ''
  }
}
function write(k, s) {
  try {
    localStorage.setItem(prefix + k, s)
    return true
  } catch {
    message('无法保存，请检查浏览器存储权限')
    return false
  }
}
function message(s) {
  let el = body.querySelector('small') || add('small')
  el.textContent = s
}
function add(tag, s, css) {
  const el = document.createElement(tag)
  if (s) el.textContent = s
  if (css) el.className = css
  body.append(el)
  return el
}
function button(title, click, icon, cls) {
  const b = add('button', title, cls)
  if (icon) b.insertAdjacentHTML('afterbegin', svg(icon))
  b.onclick = click
  return b
}
let timer
export function notify(s) {
  clearTimeout(timer)
  $('toast').hidden = false
  $('toast').textContent = s
  timer = setTimeout(() => ($('toast').hidden = true), 2300)
}
export function pocket({ sites, visitor, travel, overview, leave, act, stop, toggle, follow, openClimate, selectClimate, calendarNow, noteDate, travelTime, luckyTime }) {
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = svg(el.dataset.icon)
  const colors = ['#208681', '#c64345', '#985590', '#385b98', '#e48a31']
  const dresses = ['松石绿', '莓果红', '紫丁香', '雾海蓝', '蜜橘黄']
  const wear = (i) => {
    visitor.dress(colors[i])
    visitor.hat.visible = read('hat') !== 'off'
  }
  wear(Math.max(0, colors.indexOf(read('color'))))
  $('close').onclick = () => panel.close()
  panel.addEventListener('close',()=>{body.replaceChildren();body.classList.remove('dot-ledger','book-frame');panel.classList.remove('ledger-window','book-window')})
  window.addEventListener('message',e=>{const frame=body.querySelector('iframe');if(e.origin===location.origin&&e.source===frame?.contentWindow&&e.data?.type==='brook-close-reader')panel.close()})
  panel.onclick = (e) => {
    if (e.target === panel) panel.close()
  }
  function open(title) {
    stop()
    body.replaceChildren()
    body.classList.remove('dot-ledger','book-frame')
    panel.classList.remove('ledger-window','book-window')
    panel.querySelector('h2').textContent = title
    if (!panel.open) panel.showModal()
  }
  function done(s) {
    panel.close()
    notify(s)
  }
  function interact(key) {
    if(key==='time-mail'){
      open('时光邮箱')
      const current=calendarNow()
      add('p','挑一个时间，看看那时的晴湾。随机会从已发布的手帐日期里挑一天，再抽一个时刻。')
      const fields=add('div','','time-fields')
      const input=(label,type,value)=>{
        const wrap=document.createElement('label'), control=document.createElement('input')
        control.type=type; control.value=value; control.required=true
        wrap.append(document.createTextNode(label),control);fields.append(wrap);return control
      }
      const defaultDay=new Date(Date.UTC(current.year,current.month-1,current.day)-86_400_000).toISOString().slice(0,10)
      const date=input('日期','date',defaultDay), clock=input('时间','time',current.hm)
      date.min='1940-01-01';date.max=current.key
      const status=add('small','','time-status')
      status.setAttribute('role','status')
      const go=(d,t)=>{
        if(!travelTime(d,t)){status.textContent='选一个已经过去、在当地时区存在的日期和时间。';return}
        panel.close()
      }
      button('去这个时刻',()=>{if(date.reportValidity()&&clock.reportValidity())go(date.value,clock.value)},null,'primary')
      const random=button('随机一个时刻',async()=>{
        random.disabled=true
        status.textContent='正在找旧日子…'
        try{
          const moment=await luckyTime()
          if(!status.isConnected)return
          if(moment)go(moment.date,moment.time)
          else status.textContent='没找到可随机的手帐日期，可以自己选。'
        }catch{
          if(status.isConnected)status.textContent='手帐目录暂时打不开，可以自己选。'
        }finally{random.disabled=false}
      })
    } else if (key === 'tea') {
      open('临水茶馆')
      for (let s of ['茉莉花茶', '桂花乌龙', '蜂蜜热牛奶'])
        button(s, () => done('慢慢享用这杯' + s + '吧。'), 'tea')
    } else if (key === 'outfit') {
      open('试衣镜')
      let row = add('div', '', 'row')
      const choices = colors.map((color, i) => {
        const b = button(
          '',
          () => {
            if (write('color', color)) {
              wear(i)
              choices.forEach((o) => o.classList.toggle('selected', o === b))
              notify('换上了' + dresses[i] + '连衣裙')
            }
          },
          null,
          'swatch',
        )
        b.setAttribute('aria-label', dresses[i])
        b.style.background = color
        row.append(b)
        b.classList.toggle('selected', (read('color') || colors[0]) === color)
        return b
      })
      let hat = button(visitor.hat.visible ? '摘下贝雷帽' : '戴上贝雷帽', () => {
        if (write('hat', visitor.hat.visible ? 'off' : 'on')) {
          visitor.hat.visible = !visitor.hat.visible
          hat.textContent = visitor.hat.visible ? '摘下贝雷帽' : '戴上贝雷帽'
        }
      })
      button('穿好了', () => panel.close(), null, 'primary')
    } else if (key === 'bank') {
      openDotLedger({open,body,panel})
    } else if (key === 'note' || key === 'archive') {
      const history=key==='archive'
      open(history?'历史手帐':'我的手帐')
      panel.classList.add('book-window')
      body.classList.add('book-frame')
      const frame=add('iframe')
      frame.title=history?'历史手帐目录':'正式电子手帐'
      frame.src='./official-journal.html?v=5&view='+(history?'history':'today&date='+encodeURIComponent(noteDate()))
      frame.referrerPolicy='no-referrer'
    }

  }
  $('map').onclick = $('brand').onclick = () => {
    open('花溪小岛')
    for (const site of sites)
      button(
        site.name,
        () => {
          panel.close()
          travel(site)
        },
        site.id,
      )
    button(
      '俯瞰全岛',
      () => {
        panel.close()
        overview()
      },
      'map',
      'primary',
    )
  }
  $('journal').onclick = () => {
    open('随身手帐')
    for (let [key, title, icon] of [
      ['note', '我的手帐', 'book'],
      ['bank', '账本', 'bank'],
      ['archive', '历史手帐', 'archive'],
      ['outfit', '换装', 'outfit'],
      ['time-mail', '时光邮箱', 'archive'],
    ])
      button(title, () => interact(key), icon)
  }
  $('action').onclick = act
  $('exit').onclick = leave
  $('weather-city').onclick = () => {
    open('天气城市')
    const current=openClimate()||WUHAN
    add('p','当前：'+current.name+'。切换后会用当地时间和天气，不需要打开定位。')
    const searchBox=add('div','','weather-search'), input=document.createElement('input')
    input.type='search'
    input.placeholder='输入城市，如东京或成都'
    input.setAttribute('aria-label','搜索天气城市')
    searchBox.append(input)
    const search=button('搜索',()=>void findCity())
    searchBox.append(search)
    const results=add('div','','weather-choices'), hint=add('small','','weather-search-hint')
    hint.setAttribute('role','status')
    let request=0
    function show(cities){
      results.replaceChildren()
      for(const city of cities){
        const item=document.createElement('button')
        item.type='button'
        item.textContent=city.name+(city.region?' · '+city.region:'')
        item.onclick=()=>{if(selectClimate(city)){panel.close();notify('天气已切换为'+city.name)}}
        results.append(item)
      }
    }
    function returnWuhan(){if(selectClimate(WUHAN)){panel.close();notify('已恢复武汉天气')}}
    async function findCity(){
      const ticket=++request, value=input.value.trim()
      if(value.length<2){hint.textContent='输入至少两个字，或直接选下面的城市。';show(quickCities());return}
      hint.textContent='正在找城市…'
      try{
        const options=await searchCities(value)
        if(ticket!==request||!results.isConnected)return
        show(options)
        hint.textContent=options.length?'点选要同步的城市。':'没找到，试试英文城市名，或切回武汉。'
      }catch{
        if(ticket!==request||!results.isConnected)return
        show(quickCities())
        hint.textContent='城市搜索暂不可用，可以先选常用城市。'
      }
    }
    input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();void findCity()}})
    show(quickCities())
    button('恢复武汉',returnWuhan)
    input.focus({preventScroll:true})
  }
  $('night').onclick = () => toggle()
  $('follow').onclick = follow
  $('help').onclick = () => {
    open('漫游指南')
    add('p', '轻点地面行走，点房屋即可走到门前并进入。也可以用方向键、WASD 或左下角的摇杆。')
    add('p', '拖动旋转视角，双指或滚轮缩放。点击右上角的人像重新跟随，地图可前往各处。')
    add('p', '点书桌打开当天手帐，点书架查看历史手帐，银行柜台打开账本。门口红邮箱可以回到过去，随身手帐里也有入口。')
    add('p', '晴湾默认跟随武汉。点左上角的天气可切换城市；右上角预览昼夜后再点一次，就恢复当地真实时间。')
    const source = add('a', '天气数据：Open-Meteo · 地名：GeoNames')
    source.href = 'https://open-meteo.com/'
    source.target = '_blank'
    source.rel = 'noopener noreferrer'
  }
  return {
    interact,
    showNight: (n, preview = false) => {
      const control=$('night'), action=preview?'恢复当地时间':'临时预览'+(n?'白天':'夜晚')
      control.innerHTML = svg(n ? 'sun' : 'moon')
      control.setAttribute('aria-pressed',String(preview))
      control.setAttribute('aria-label',action)
      control.title=action
    },
  }
}
