import { SAMPLE_DATE, WEEKDAYS, addDays, fromKey } from './model.js';

export const photo = (name) => `assets/journal/${name}.webp`;
export const covers = {
  2025: { cloth: '#873f55', dark: '#4b263c', trim: '#eacaa9', title: '写给旧时光' },
  2026: { cloth: '#35446c', dark: '#252a49', trim: '#ecd59d', title: '把日子折好' },
  2027: { cloth: '#556347', dark: '#333d2b', trim: '#eddbad', title: '日常慢慢来' },
};

export const stickers = {
  bird: { src: 'assets/scene/bird.webp', label: '黄白玄凤插画' },
  girl: { src: 'assets/scene/girl.webp', label: '读书女孩插画' },
  bun: { src: 'assets/journal/bun-cutout.webp', label: '面包抠图' },
};

const DAYS = [
  {
    title: '面包店的早晨', small: '慢慢吃早餐', mood: '松弛', weather: '晴', theme: 'butter', paper: 'grid',
    lead: '烤箱刚开，街角已经有了麦香。买了一袋小面包，绕远路去喝咖啡。',
    note: '窗边的位置刚好空着。留一块面包给明天，也把这十分钟留下来。',
    tag: '绵软的周一', mark: '✦', photo: 'bread', extra: 'coffee', cutout: 'bun', design: 'bakery',
  },
  {
    title: '把春天带回家', small: '今天的花', mood: '轻快', weather: '多云', theme: 'rose', paper: 'dots',
    lead: '花摊挑了几枝颜色最不一样的花。回家找不到花瓶，最后插在洗净的玻璃罐里。',
    note: '记得换水。花朵向着窗，像是在等明天。',
    tag: '窗台的小花园', mark: '✿', photo: 'flowers', extra: 'market', cutout: 'bird', design: 'floral',
  },
  {
    title: '给字留点空白', small: '读了几页书', mood: '安静', weather: '小雨', theme: 'sage', paper: 'ruled',
    lead: '下雨就不绕路了。把读到的那一段抄下来，再写两句自己的话。',
    note: '读得慢一点，才发现有些句子看完会想停一会儿。',
    tag: '雨天读书', mark: '✧', photo: 'books', extra: 'desk', cutout: 'girl', design: 'quiet',
  },
  {
    title: '夜晚放映中', small: '电影与路灯', mood: '尽兴', weather: '阴', theme: 'ink', paper: 'grain',
    lead: '关掉大灯看了一部电影。散场后走去买热茶，路灯把影子拉得好长。',
    note: '最喜欢片尾的那一段配乐。明天找来再听一遍。',
    tag: '夜游备忘', mark: '☾', photo: 'film', extra: 'city', design: 'night',
  },
  {
    title: '拌一碗绿色', small: '自己做晚饭', mood: '满足', weather: '晴', theme: 'peach', paper: 'grid',
    lead: '冰箱里只剩几样菜，切在一起居然很好看。加上柠檬，就有了一点夏天的味道。',
    note: '柠檬、盐、橄榄油。下次记得多加一点烤过的坚果。',
    tag: '周五小厨房', mark: '✷', photo: 'food', extra: 'market', design: 'recipe',
  },
  {
    title: '走进一片绿', small: '散步路线', mood: '自在', weather: '晴', theme: 'mint', paper: 'plain',
    lead: '沿着公园里最窄的路一直走。没有计划，也没有一直看手机。',
    note: '在树荫下站了很久。风从高处吹过来，叶子先听见。',
    tag: '带一把光回家', mark: '↗', photo: 'green', extra: 'window', design: 'walk',
  },
  {
    title: '把这一周夹好', small: '留住一点暖光', mood: '踏实', weather: '晴转多云', theme: 'lavender', paper: 'dots',
    lead: '倒杯茶，把写过的纸和拍过的照片摊开。天气变暖，手帐也慢慢厚起来。',
    note: '下周想带着茶去散步，也想把读到一半的书读完。',
    tag: '周日收信', mark: '♡', photo: 'tea', extra: 'desk', cutout: 'bird', design: 'letter',
  },
];

const publishedAt = '2026-12-04T00:00:00Z';
const records = new Map(DAYS.map((entry, index) => {
  const date = addDays(SAMPLE_DATE, index);
  return [date, { ...entry, date, id: `demo-record:${date}`, visibility: 'public-sanitized' }];
}));

export const text = (id, x, y, width, height, content, style = {}) =>
  ({ id, type: 'text', x, y, width, height, content, z: 2, ...style });
export const image = (id, x, y, width, height, src, style = {}) =>
  ({ id, type: 'photo', x, y, width, height, src, z: 1, ...style });
export const decor = (id, x, y, width, height, style = {}) =>
  ({ id, type: 'decoration', x, y, width, height, z: 3, ...style });

function createLayout(record) {
  const slot = {
    bakery: { main: [45, 172, 284, 235, -5, 'polaroid'], extra: [264, 292, 157, 169, 9, 'round'], note: [60, 465, 278, 102, -3], sticker: [326, 435, 126, 111] },
    floral: { main: [140, 154, 282, 259, 5, 'torn'], extra: [33, 316, 171, 150, -9, 'stamp'], note: [203, 449, 225, 98, 2], sticker: [50, 484, 108, 77] },
    quiet: { main: [37, 171, 230, 228, -5, 'stamp'], extra: [235, 259, 198, 172, 5, 'polaroid'], note: [40, 433, 270, 108, -2], sticker: [335, 423, 91, 125] },
    night: { main: [52, 170, 355, 201, -3, 'film'], extra: [239, 342, 182, 191, 8, 'round'], note: [42, 387, 192, 140, 1] },
    recipe: { main: [46, 168, 252, 255, -6, 'round'], extra: [269, 229, 153, 163, 6, 'stamp'], note: [90, 449, 320, 107, -2] },
    walk: { main: [56, 160, 364, 260, -3, 'torn'], extra: [58, 370, 172, 146, -7, 'polaroid'], note: [240, 438, 195, 111, 2] },
    letter: { main: [50, 173, 294, 239, 4, 'polaroid'], extra: [275, 330, 148, 126, -9, 'stamp'], note: [51, 452, 282, 104, -4], sticker: [351, 482, 91, 62] },
  }[record.design];
  const [mx, my, mw, mh, mr, mf] = slot.main;
  const [ex, ey, ew, eh, er, ef] = slot.extra;
  const [nx, ny, nw, nh, nr] = slot.note;
  const elements = [
    text('eyebrow', 37, 32, 400, 22, `${record.date.replaceAll('-', '.')}  周${WEEKDAYS[fromKey(record.date).getUTCDay()]}  /  ${record.weather}  /  ${record.mood}`, { font: 'mono', fontSize: 12, className: 'caption' }),
    text('title', 33, 59, 410, 61, record.title, { font: 'hand', fontSize: 46, rotation: -2, className: 'headline' }),
    text('lead', 40, 123, 393, 46, record.lead, { font: 'serif', fontSize: 14, lineHeight: 1.55 }),
    image('main', mx, my, mw, mh, photo(record.photo), { rotation: mr, frame: mf, alt: record.small }),
    image('detail', ex, ey, ew, eh, photo(record.extra), { rotation: er, frame: ef, alt: '当天的补充照片', z: 3 }),
    decor('tape', mx + mw * .31, my - 11, mw * .4, 24, { shape: 'tape', rotation: mr - 4 }),
    text('note', nx, ny, nw, nh, record.note, { font: 'hand', fontSize: 21, lineHeight: 1.4, rotation: nr, className: 'note', z: 4 }),
    text('doodle', 376, 65, 72, 76, record.mark, { font: 'serif', fontSize: 59, rotation: 11, className: 'doodle' }),
    text('tag', 39, 576, 370, 24, `↳  ${record.tag}`, { font: 'hand', fontSize: 18, className: 'tag' }),
    decor('clip', 378, 154, 24, 44, { shape: 'clip', rotation: 17 }),
  ];
  if (record.design === 'night') {
    elements.push(
      decor('ticket', 32, 352, 179, 36, { shape: 'ticket', rotation: -5 }),
      text('ticket-number', 46, 358, 159, 23, 'NO. 021 · NIGHT SHOW', { font: 'mono', fontSize: 12, rotation: -5, color: '#4f3650', z: 4 }),
      text('arrow', 381, 304, 45, 60, '↘', { font: 'serif', fontSize: 41, className: 'doodle', rotation: -9 }),
    );
  }
  if (slot.sticker) {
    elements.push({ ...image('sticker', ...slot.sticker, stickers[record.cutout].src,
      { rotation: 9, frame: 'cutout', alt: stickers[record.cutout].label, z: 5 }), type: 'illustration' });
  }
  return {
    title: record.title, theme: record.theme, paper: record.paper, elements,
    createdAt: publishedAt, updatedAt: publishedAt, visibility: 'public-sanitized', generation: 'authored',
  };
}

const layouts = new Map([...records].map(([date, record]) => [date, [createLayout(record)]]));
layouts.get(addDays(SAMPLE_DATE, 5)).push({
  id: 'contact-sheet', title: '散步续页 · 光的颜色', theme: 'mint', paper: 'grain',
  createdAt: publishedAt, updatedAt: publishedAt, visibility: 'public-sanitized', generation: 'authored',
  elements: [
    text('title', 36, 53, 410, 77, '光的颜色', { font: 'hand', fontSize: 48, className: 'headline' }),
    image('sun', 47, 174, 363, 274, photo('window'), { rotation: -4, frame: 'polaroid', alt: '暮色里的风景' }),
    decor('tape', 177, 158, 110, 24, { shape: 'tape', rotation: 6 }),
    text('note', 96, 480, 300, 92, '出来走一走。叶子、风声、晚一点的太阳，都值得记住。', { font: 'hand', fontSize: 23, className: 'note', rotation: 2 }),
  ],
});

export const sampleProvider = {
  audience: 'public-sanitized',
  getRecord: (date) => records.get(date) ?? null,
  getPageLayouts: (id) => id.startsWith('day:') ? layouts.get(id.slice(4)) ?? [] : [],
  getCover: (year) => covers[year] ?? (year % 2 === 0 ? covers[2027] : covers[2025]),
};

export const weekNotes = {
  [SAMPLE_DATE]: { title: '七天身边的小事', reflection: '给喜欢的东西留一点位置。面包、花、电影和散步，都是这周想记住的事。', next: '带着茶和书，再去公园走一圈。' },
};
export const highlights = {
  '2026-05': { title: '五月慢慢变绿', words: ['花', '散步', '片尾曲'], note: '最喜欢花摊的颜色、雨天的书页和晚风。下个月想继续给窗台换花。' },
};
export const holidays = { '01-01': '元旦', '05-01': '劳动节', '10-01': '国庆节' };
