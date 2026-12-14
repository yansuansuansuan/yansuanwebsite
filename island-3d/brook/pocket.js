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
const pad = (n) => String(n).padStart(2, '0')
function today() {
  const date = new Date(),
    m = date.getMonth() + 1,
    d = date.getDate()
  $('date').textContent = m + ' 月 ' + d + ' 日 · 周' + '日一二三四五六'[date.getDay()]
  return date.getFullYear() + '-' + pad(m) + '-' + pad(d)
}
export function pocket({ sites, visitor, travel, overview, leave, act, stop, toggle, follow }) {
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = svg(el.dataset.icon)
  today()
  setInterval(today, 60000)
  const colors = ['#208681', '#c64345', '#985590', '#385b98', '#e48a31']
  const dresses = ['松石绿', '莓果红', '紫丁香', '雾海蓝', '蜜橘黄']
  const wear = (i) => {
    visitor.dress(colors[i])
    visitor.hat.visible = read('hat') !== 'off'
  }
  wear(Math.max(0, colors.indexOf(read('color'))))
  $('close').onclick = () => panel.close()
  panel.onclick = (e) => {
    if (e.target === panel) panel.close()
  }
  function open(title) {
    stop()
    body.replaceChildren()
    panel.querySelector('h2').textContent = title
    if (!panel.open) panel.showModal()
  }
  function done(s) {
    panel.close()
    notify(s)
  }
  function local() {
    add('small', '仅保存在此浏览器，与正式手帐独立。')
  }
  function interact(key) {
    if (key === 'tea') {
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
      open('小镇银行 · 账本')
      let data = JSON.parse(read('entries') || '[]')
      const total = data.reduce((a, b) => a + b.cents, 0)
      add('b', '收支合计　¥ ' + (total / 100).toFixed(2))
      const title = add('input')
      title.placeholder = '记一笔，例如「午餐」'
      title.maxLength = 48
      const amount = add('input')
      amount.placeholder = '金额（元）'
      amount.inputMode = 'decimal'
      let row = add('div', '', 'row')
      for (let i of [-1, 1])
        row.append(
          button(
            i > 0 ? '记收入' : '记支出',
            () => {
              const n = amount.value.trim()
              if (!/^\d{1,8}(\.\d{1,2})?$/.test(n) || +n <= 0)
                return message('请输入有效金额，最多两位小数。')
              let entry = {
                day: today(),
                name: title.value.trim() || (i > 0 ? '收入' : '支出'),
                cents: Math.round(+n * 100) * i,
              }
              if (write('entries', JSON.stringify([entry, ...data]))) interact('bank')
            },
            null,
            i > 0 ? 'primary' : '',
          ),
        )
      local()
      for (const e of data) add('p', e.day + '　' + e.name + '　¥ ' + (e.cents / 100).toFixed(2))
    } else {
      const note = key === 'note'
      open(note ? '今日手帐' : '私人收藏')
      let date = add('input')
      date.type = 'date'
      date.hidden = !note
      date.value = today()
      date.setAttribute('aria-label', '手帐日期')
      let text = add('textarea')
      text.placeholder = note ? '今天想留住什么？' : '喜欢的书、电影和旅行纪念品…'
      const storage = () => (note ? 'note:' + date.value : 'collection')
      text.value = read(storage())
      let previous = storage()
      date.onchange = () => {
        if (!date.value) return
        if (text.value !== read(previous) && !write(previous, text.value)) return
        previous = storage()
        text.value = read(previous)
      }
      local()
      button(
        '保存',
        () => {
          if (note && !date.value) return message('请选择日期')
          if (write(storage(), text.value)) done('已存到本机')
        },
        null,
        'primary',
      )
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
      ['note', '写手帐', 'book'],
      ['bank', '账本', 'bank'],
      ['archive', '收藏', 'archive'],
      ['outfit', '换装', 'outfit'],
    ])
      button(title, () => interact(key), icon)
  }
  $('action').onclick = act
  $('exit').onclick = leave
  $('night').onclick = () => toggle()
  $('follow').onclick = follow
  $('help').onclick = () => {
    open('漫游指南')
    add('p', '轻点地面行走，点房屋即可走到门前并进入。也可以用方向键、WASD 或左下角的摇杆。')
    add('p', '拖动旋转视角，双指或滚轮缩放。点击右上角的人像重新跟随，地图可前往各处。')
    add('p', '点家具或按 E 互动。随身手帐收录手帐、账本、收藏和换装。')
    local()
  }
  return {
    interact,
    showNight: (n) => {
      $('night').innerHTML = svg(n ? 'sun' : 'moon')
    },
  }
}
