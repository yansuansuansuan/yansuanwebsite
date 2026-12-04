import { SAMPLE_DATE, WEEKDAYS, addDays, fromKey } from './model.js';
import { decor, image, photo, text } from './elements.js';
import { sticker } from './art.js';

export const covers = {
  2025: { cloth: '#873f55', dark: '#4b263c', trim: '#eacaa9', title: '写给旧时光' },
  2026: { cloth: '#35446c', dark: '#252a49', trim: '#ecd59d', title: '把日子折好' },
  2027: { cloth: '#556347', dark: '#333d2b', trim: '#eddbad', title: '日常慢慢来' },
};

// Public fictional records hold observations and media references. Their
// coordinates and visual treatments live only in the authored layouts below.
const DAYS = [
  { title: '通勤口袋', small: '上班、面包、末班车', mood: '有点忙', weather: '晴', photo: 'coffee',
    entries: ['07:42 差点错过车。咖啡没洒，算今天第一件好事。', '校对两张表，回了三封拖了很久的邮件。午饭后下楼绕了一圈。', '面包留一半给明早。下次记得带耳机。'] },
  { title: '今天都很好吃', small: '烤面包与柠檬拌菜', mood: '满足', weather: '晴', photo: 'food',
    calendar: { src: 'assets/journal/bun-cutout.webp', frame: 'cutout', caption: '面包回烤' },
    entries: ['午饭先拍一张。橄榄油、盐和半个柠檬，够了。', '面包回烤三分钟，外脆内软！', '这一口，想再吃一次。'] },
  { title: '菜市小票', small: '花摊与菜市', mood: '轻快', weather: '多云', photo: 'market',
    entries: ['花束 ¥18.00', '青菜 ¥6.50', '面包 ¥12.00', '合计 ¥36.50', '花瓶没找着，洗净的玻璃罐刚好。', '下次别忘记带布袋。'] },
  { title: '写慢一点', small: '给自己留点空白', mood: '安静', weather: '小雨',
    entries: ['今天没有拍照。雨停了一阵，我坐着听楼上有人挪椅子。原来就算什么也不做，一个下午也会有不同的声音。', '有件事反复想了两天。写下来的时候，才发现我担心的是把别人想要的样子误当成了自己的样子。', '试着只给明天留一件事：吃完早饭再看消息。', '慢一点，也能把日子过完。'] },
  { title: '夜晚放映中', small: '片尾曲与路灯', mood: '尽兴', weather: '阴', photo: 'city',
    entries: ['灯熄掉那一秒，厅里终于安静下来。', '片尾的钢琴真好听。想记下歌名，只记住了两个音。', '热茶 / 少糖', '沿着亮灯的路走了两站。'] },
  { title: '周六往北', small: '车票与林间散步', mood: '自在', weather: '晴', photo: 'green',
    entries: ['09:12 上车 · 车窗坐左边', '11:30 林间小径 · 有一阵松香', '17:46 回城 · 天还亮着', '最舍不得的是树荫里的一小块光。'] },
  { title: '家里有好多事', small: '喝茶、读书、听玄凤唱歌', mood: '踏实', weather: '晴', photo: 'tea',
    entries: ['洗床单，开一条窗缝。玄凤踩着节奏吹口哨。', '把书翻到第 47 页，一边喝茶一边把昨晚想到的事写下来。', '纸笔归位，明早要用的杯子摆好。', '周日不赶时间。'] },
];

const publishedAt = '2026-12-04T00:00:00Z';
const records = new Map(DAYS.map((entry, index) => {
  const date = addDays(SAMPLE_DATE, index);
  return [date, { ...entry, date, id: `demo-record:${date}`, visibility: 'public-sanitized', fictional: true }];
}));

const hand = (id, x, y, w, h, value, fontSize, style) =>
  text(id, x, y, w, h, value, { font: 'hand', fontSize, lineHeight: 1.35, ...style });
const mono = (id, x, y, w, h, value, fontSize = 13, style) =>
  text(id, x, y, w, h, value, { font: 'mono', fontSize, ...style });
const pic = (id, x, y, w, h, asset, alt, frame, rotation = 0, z = 1) =>
  image(id, x, y, w, h, photo(asset), { alt, frame, rotation, z });
const scrap = (id, x, y, w, h, background, rotation = 0, shape = 'memo') =>
  decor(id, x, y, w, h, { background, rotation, shape, z: 1 });

function stamp(record) {
  return mono('date', 30, 23, 420, 25,
    `${record.date.replaceAll('-', '.')}  周${WEEKDAYS[fromKey(record.date).getUTCDay()]} / ${record.weather} / ${record.mood} / 虚构示例`, 11,
    { className: 'caption', z: 7 });
}

const scenes = [
  ['butter', 'grid', (r, [morning, work, evening]) => [
    hand('title', 32, 54, 360, 78, r.title, 49, { color: '#8c4735', rotation: -3 }),
    mono('route', 315, 86, 141, 29, 'MON / ON THE GO', 11, { color: '#85463d' }),
    pic('coffee', 34, 150, 180, 174, 'coffee', '早晨的咖啡', 'polaroid', -6),
    scrap('morning-paper', 229, 143, 206, 118, '#f3c9a5', 3),
    hand('morning', 244, 159, 172, 89, morning, 20, { rotation: 2 }),
    sticker('arrow', 'arrow', 194, 139, 59, 53, { rotation: 163 }),
    scrap('list', 38, 345, 224, 193, '#f9f0d8', -3),
    mono('desk-label', 56, 361, 190, 23, '12:40  /  办公桌', 12),
    hand('work', 55, 394, 185, 120, work, 20),
    pic('desk', 263, 283, 177, 130, 'desk', '纸笔', 'stamp', 6),
    sticker('bun', 'bun', 309, 407, 122, 96, { rotation: 9 }),
    hand('evening', 255, 509, 173, 67, evening, 17, { color: '#8c4735', rotation: 2 }),
    decor('tape', 70, 139, 103, 24, { shape: 'tape', rotation: -12 }),
  ]],
  ['peach', 'grain', (r, [lunch, bread, caption]) => [
    pic('hero', 22, 62, 436, 285, 'food', '午餐拌菜', 'torn', -1),
    scrap('header-paper', 36, 76, 265, 67, '#f9ebcc', -5),
    hand('title', 47, 82, 258, 57, r.title, 37, { rotation: -5, z: 4, color: '#803f29' }),
    pic('bake', 35, 365, 179, 188, 'bread', '烤过的面包', 'stamp', -6),
    pic('market', 242, 369, 194, 174, 'market', '新鲜食材', 'round', 7),
    sticker('cutout', 'bun', 155, 339, 144, 112, { rotation: -12, z: 5 }),
    scrap('label', 237, 294, 204, 84, '#e7e6ac', 5),
    hand('lunch', 250, 305, 177, 66, lunch, 17, { rotation: 5, z: 4 }),
    hand('bread', 33, 558, 195, 47, bread, 16),
    hand('caption', 255, 559, 191, 41, caption, 19, { color: '#9b482c', rotation: -6 }),
  ]],
  ['rose', 'dots', (r, [flowers, greens, bread, total, jar, bag]) => [
    hand('title', 25, 58, 279, 82, r.title, 53, { color: '#9c4266', rotation: -4 }),
    pic('flowers', 267, 70, 167, 211, 'flowers', '花摊买的花', 'stamp', 6),
    pic('market', 33, 165, 192, 197, 'market', '菜市摊位', 'polaroid', -7),
    scrap('receipt', 210, 257, 218, 242, '#fff8e7', 4, 'receipt'),
    mono('receipt-title', 233, 279, 177, 26, '今日采买 / RECEIPT', 12, { rotation: 4, z: 4 }),
    mono('prices', 232, 315, 173, 135, [flowers, greens, bread, '——————', total].join('\n'), 17, { rotation: 4, lineHeight: 1.65, z: 4 }),
    hand('jar', 37, 395, 167, 93, jar, 21, { rotation: -4 }),
    sticker('bird', 'bird', 62, 480, 126, 93, { rotation: 9 }),
    hand('bag', 223, 516, 216, 63, bag, 23, { color: '#8e3d53', rotation: -3 }),
    sticker('arrow', 'arrow', 183, 349, 65, 65, { rotation: -9 }),
  ]],
  ['sage', 'ruled', (r, [first, second, tomorrow, closing]) => [
    hand('title', 42, 69, 399, 86, r.title, 53, { color: '#376c5b', rotation: -2 }),
    hand('first', 48, 161, 387, 112, first, 22),
    hand('second', 45, 282, 382, 124, second, 22, { rotation: -1 }),
    scrap('tomorrow-paper', 44, 411, 360, 70, '#e9dda6', -2),
    hand('tomorrow', 54, 423, 337, 57, tomorrow, 20, { rotation: -2 }),
    hand('closing', 94, 518, 355, 58, closing, 27, { color: '#376c5b', rotation: -3 }),
    sticker('stars', 'stars', 390, 100, 52, 58),
  ]],
  ['ink', 'grain', (r, [lights, music, tea, walk]) => [
    hand('title', 27, 57, 377, 63, r.title, 49, { color: '#f6d197', rotation: -2 }),
    pic('city', 34, 130, 266, 174, 'city', '夜里的街道', 'film', -4),
    pic('film', 228, 261, 218, 160, 'film', '电影拍摄用场记板', 'stamp', 8),
    pic('tea', 41, 345, 129, 139, 'tea', '热茶', 'round', -5),
    pic('sunset', 183, 452, 225, 106, 'window', '傍晚的天光', 'torn', -6),
    hand('lights', 311, 150, 128, 119, lights, 20, { color: '#f8e3c2', rotation: 4 }),
    hand('music', 32, 491, 132, 100, music, 16, { color: '#d8c4ed', rotation: -2 }),
    hand('tea-note', 54, 312, 169, 30, tea, 19, { color: '#f4cf83' }),
    hand('walk', 191, 567, 254, 30, walk, 17, { color: '#f4cf83' }),
    sticker('stars', 'stars', 388, 65, 64, 73),
  ]],
  ['mint', 'grid', (r, [train, woods, returnHome, light]) => [
    hand('title', 30, 58, 248, 75, r.title, 48, { color: '#3f6551', rotation: -5 }),
    scrap('ticket-paper', 250, 74, 198, 76, '#efcf92', 7, 'ticket'),
    mono('ticket', 265, 90, 173, 51, '往北线 / 单程票\n09:12 · 站台 02', 14, { rotation: 7, lineHeight: 1.5, z: 4 }),
    pic('woods', 91, 207, 350, 202, 'green', '有阳光的林间小路', 'torn', 3),
    pic('return', 42, 434, 199, 143, 'window', '返程时的天色', 'polaroid', -6),
    hand('train', 40, 166, 369, 37, train, 21),
    hand('woods-note', 32, 401, 372, 36, woods, 19, { z: 4, rotation: -2 }),
    hand('return-note', 251, 451, 194, 67, returnHome, 20, { rotation: 2 }),
    hand('light', 261, 517, 178, 68, light, 19, { color: '#3f6551' }),
    sticker('arrow', 'arrow', 25, 235, 58, 86, { rotation: 33 }),
  ]],
  ['lavender', 'dots', (r, [laundry, book, finish, motto]) => [
    hand('title', 29, 49, 415, 68, r.title, 43, { color: '#684f82' }),
    scrap('laundry-paper', 34, 132, 205, 143, '#edc3ca', -4),
    mono('laundry-head', 49, 146, 182, 21, '10:20 / 晒床单', 12),
    hand('laundry', 49, 174, 175, 85, laundry, 20),
    sticker('bird', 'bird', 258, 122, 146, 111, { rotation: 10 }),
    pic('book', 233, 253, 207, 132, 'books', '周末读的书', 'polaroid', 6),
    pic('tea', 45, 303, 153, 145, 'tea', '茶与饼干', 'round', -4),
    hand('book-note', 220, 391, 221, 91, book, 19, { rotation: 2 }),
    scrap('end-paper', 89, 490, 307, 71, '#fbefca', -3),
    hand('finish', 97, 501, 283, 51, finish, 19, { rotation: -3 }),
    hand('motto', 243, 566, 198, 34, motto, 22, { color: '#684f82', rotation: -3 }),
    sticker('girl', 'girl', 29, 448, 65, 105, { rotation: -7 }),
  ]],
];

const layouts = new Map([...records].map(([date, record], index) => {
  const [theme, paper, compose] = scenes[index];
  return [date, [{
    templateId: 'free', title: record.title, theme, paper,
    elements: [stamp(record), ...compose(record, record.entries)],
    createdAt: publishedAt, updatedAt: publishedAt, visibility: 'public-sanitized', generation: 'authored',
  }]];
}));

const travel = records.get(addDays(SAMPLE_DATE, 5));
layouts.get(travel.date).push({
  id: 'contact-sheet', templateId: 'free', title: '返程续页 · 光的颜色', theme: 'mint', paper: 'grain',
  createdAt: publishedAt, updatedAt: publishedAt, visibility: 'public-sanitized', generation: 'authored',
  elements: [
    stamp(travel), hand('title', 37, 71, 390, 70, '光的颜色', 53),
    pic('sun', 48, 160, 377, 317, 'window', '返程时的暮色', 'polaroid', -4),
    decor('tape', 174, 146, 116, 24, { shape: 'tape', rotation: 6 }),
    hand('last', 95, 506, 307, 75, travel.entries[3], 27, { rotation: 3 }),
  ],
});

const weekNotes = {
  [SAMPLE_DATE]: { title: '七天随身带的事', reflection: '在菜市场挑了花，夜里看了电影，周六坐车去散步。留着小票，就记得那天做过什么。', next: '带茶去公园，给花换水。' },
};
const highlights = {
  '2026-05': { title: '五月慢慢变绿', words: ['花摊', '林间小径', '片尾曲'], note: '花只买了几枝，玻璃罐也成了花瓶。下个月想继续在周末出去走一走。' },
};

export const sampleProvider = {
  audience: 'public-sanitized',
  getRecord: (date) => records.get(date) ?? null,
  getPageLayouts: (id) => id.startsWith('day:') ? layouts.get(id.slice(4)) ?? [] : [],
  getCover: (year) => covers[year] ?? (year % 2 === 0 ? covers[2027] : covers[2025]),
  getWeekSummary: (week) => weekNotes[week],
  getMonthSummary: (year, month) => highlights[`${year}-${String(month).padStart(2, '0')}`],
};
