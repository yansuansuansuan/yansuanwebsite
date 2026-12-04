import { decor, image, text, rotateCollage } from '../journal/elements.js';

const rust = '#8c483e';
const indigo = '#374955';
const moss = '#5d6948';
const subtle = '#706252';

const print = (id, x, y, width, height, content, fontSize, style = {}) =>
  text(id, x, y, width, height, content, { font: 'mono', fontSize, lineHeight: 1.3, color: subtle, z: 10, ...style });
const pen = (id, x, y, width, height, content, fontSize, style = {}) =>
  text(id, x, y, width, height, content, { font: 'hand-longcang', fontSize, lineHeight: 1.28, z: 10, ...style });
const prose = (id, x, y, width, height, content, fontSize, style = {}) =>
  text(id, x, y, width, height, content, { font: 'hand-longcang', fontSize, lineHeight: 1.5, z: 10, ...style });
const material = (id, x, y, width, height, shape, background, style = {}) =>
  decor(id, x, y, width, height, { shape, background, z: 2, ...style });
const picture = (id, x, y, width, height, name, alt, style = {}) =>
  image(id, x, y, width, height, `@${name}`, { alt, z: 4, ...style });
const imprint = (id, x, y, width, height, name, style = {}) =>
  ({ ...image(id, x, y, width, height, `assets/journal/stickers/${name}.svg`,
    { z: 6, frame: 'cutout', ...style }), type: 'illustration' });

const first = {
  title: '雨停在旧书店', templateId: 'free', theme: 'linen', paper: 'cotton',
  palette: { sheet: '#f3ebdc', ink: '#42352c', accent: indigo, tape: '#a7a9b3' },
  background: '@sheet', backgroundFit: 'fill',
  elements: [
    material('left-register', 44, 41, 1.5, 92, 'timeline', 'transparent', { opacity: .4 }),
    print('date', 59, 48, 262, 23, '15 NOV 2026   /   午后', 14, { letterSpacing: 1.3, color: indigo }),
    pen('headline', 52, 83, 512, 85, '雨停在旧书店', 62, { color: indigo, rotation: -1.8 }),
    prose('lead', 55, 173, 280, 31, '把一段潮湿的傍晚夹进书里。', 17, { color: '#685447' }),
    material('headline-rule', 57, 159, 304, 4, 'brush', '#8c9eaf', { rotation: -1.2, opacity: .7 }),
    material('blue-paper', 274, 194, 282, 411, 'deckle', '#b9bfca', { rotation: 2.2 }),
    picture('window-photo', 286, 219, 253, 334, 'bookshop', '合成照片，旧书店的雨窗和灯', {
      frame: 'album', rotation: 2.2, objectFit: 'cover', objectPosition: '43% 50%', z: 4.5,
    }),
    material('window-tape', 360, 207, 118, 29, 'washi', '#d7c7a6', { rotation: -8, opacity: .87, z: 7 }),
    print('window-caption', 301, 565, 252, 23, '靠窗的桌子 / 17:26', 12, { rotation: 2.5, color: indigo }),
    print('left-time', 57, 244, 199, 20, '17:05  ·  门上的铃', 14, { color: rust, letterSpacing: .8 }),
    prose('left-paragraph', 55, 278, 209, 116,
      '推门时，雨还没停。\n纸页微潮，书脊却暖。\n店主把灯留给我，\n茶凉了还可以续。', 18),
    material('slip-shadow', 57, 420, 184, 122, 'vellum', '#d6b590', { opacity: .26, rotation: -4.2, z: 1 }),
    material('slip', 51, 411, 190, 125, 'deckle', '#f4dcbb', { rotation: -4.2 }),
    pen('slip-text', 62, 438, 161, 65, '下次来之前，\n记得把伞晾干。', 22, { color: rust, rotation: -4.2 }),
    material('pin', 139, 405, 15, 15, 'pin', '#995a4d', { z: 8 }),
    imprint('arrow', 202, 472, 65, 62, 'arrow', { rotation: -8, opacity: .78 }),
    picture('book-detail', 50, 576, 147, 149, 'books', '合成照片，旧书与夹在纸页里的干叶', {
      frame: 'polaroid', rotation: -7.5, objectFit: 'cover', objectPosition: '53% 45%',
    }),
    picture('tea-detail', 173, 630, 153, 143, 'tea', '合成照片，窗边的一杯茶', {
      frame: 'polaroid', rotation: 8.5, objectFit: 'cover', objectPosition: '50% 62%', z: 5,
    }),
    print('stack-caption', 51, 759, 127, 23, '一杯茶的时间', 13, { rotation: -4, color: indigo }),
    material('right-rule', 367, 650, 161, 1, 'stitch', 'transparent', { opacity: .65 }),
    pen('margin-note', 369, 669, 187, 95, '街灯落进雨里，\n回家的路亮了\n一小截。', 22, { rotation: -2, color: indigo }),
    imprint('stamp', 489, 736, 70, 61, 'postmark', { rotation: -13, opacity: .55 }),
    print('fiction-label', 51, 815, 301, 17, '虚构日记 · 合成照片', 11, { color: '#755e52', letterSpacing: .8 }),
    print('folio', 524, 812, 35, 18, '01', 14, { color: indigo }),
  ],
};

const second = {
  id: 'kitchen', title: '梨子烤到金黄', templateId: 'free', theme: 'linen', paper: 'cotton',
  palette: { sheet: '#f8efdd', ink: '#44392c', accent: moss, tape: '#ddc49e' },
  elements: [
    material('underlay', 29, 125, 377, 263, 'deckle', '#dbbea0', { rotation: 4.5 }),
    picture('oven-photo', 47, 113, 357, 312, 'tart', '合成照片，刚烤好的梨子挞', {
      frame: 'album', rotation: -4.8, objectFit: 'cover', objectPosition: '51% 46%', z: 3,
    }),
    material('corner-tape', 257, 93, 120, 27, 'washi', '#e5b7a3', { rotation: 7, z: 5 }),
    print('upper-date', 389, 46, 179, 28, '15 NOV 2026', 15, { letterSpacing: 1.15, color: moss, align: 'center' }),
    prose('upper-caption', 384, 73, 188, 23, '傍晚，厨房还亮着', 16, { color: rust, align: 'center' }),
    imprint('leaf', 440, 99, 74, 66, 'sprig', { rotation: 26, opacity: .79 }),
    picture('raw-pears', 429, 171, 112, 131, 'pears', '合成照片，亚麻布上的秋梨', {
      frame: 'stamp', rotation: 8, objectFit: 'contain', z: 4,
    }),
    material('temps-paper', 433, 315, 115, 47, 'postage', '#e7dcab', { rotation: 6, z: 4 }),
    print('temps', 443, 326, 100, 23, '190°C', 17, { color: moss, rotation: 6, align: 'center' }),
    material('title-strip', 143, 377, 398, 90, 'deckle', '#e9cab7', { rotation: 2, opacity: .96, z: 8 }),
    pen('headline', 183, 389, 344, 75, '梨子烤到金黄', 51, { color: rust, rotation: 1.9, z: 10 }),
    material('recipe-paper', 37, 503, 270, 270, 'deckle', '#f0e3be', { rotation: -3.4, z: 1 }),
    material('recipe-tape', 84, 492, 137, 25, 'washi', '#aeb69a', { opacity: .77, rotation: -6, z: 4 }),
    print('ingredients-label', 52, 530, 245, 24, '厨房便条  /  18:10', 14, { rotation: -3.4, color: moss, letterSpacing: .7 }),
    pen('ingredients', 55, 561, 228, 72, '两只梨 · 一小块黄油\n半颗柠檬 · 一撮粗糖', 21, {
      rotation: -3.4, color: moss,
    }),
    material('recipe-divider', 55, 644, 208, 1.8, 'stitch', 'transparent', { rotation: -3.4, opacity: .56 }),
    prose('method', 54, 663, 217, 90, '梨切薄片，挞皮留一圈。\n把粗糖撒在边缘。\n烤到听见轻轻的响声。', 17, { rotation: -3.4, color: '#645343' }),
    picture('slice-photo', 331, 488, 222, 193, 'slice', '合成照片，梨挞切片和一杯咖啡', {
      frame: 'polaroid', rotation: 5.6, objectFit: 'cover', objectPosition: '44% 51%', z: 5,
    }),
    picture('herb-photo', 330, 692, 94, 94, 'rosemary', '合成照片，柠檬片和迷迭香', {
      frame: 'plain', rotation: -9.7, objectFit: 'cover',
      clip: [[0, 9], [89, 0], [100, 84], [9, 100]], z: 6,
    }),
    pen('aftertaste', 435, 711, 132, 77, '第一口很烫，\n第二口刚好。', 21, {
      color: rust, rotation: 3.3,
    }),
    print('fiction-label', 51, 815, 301, 17, '虚构日记 · 合成照片', 11, { color: '#755e52', letterSpacing: .8 }),
    print('folio', 524, 812, 34, 19, '02', 14, { color: moss }),
  ],
};

export const samplePacket = {
  version: 1, owner: 'day:2026-11-15', pageSize: { width: 600, height: 850 },
  assets: {
    sheet: 'media/paper-proof.svg', bookshop: 'media/bookshop.webp', books: 'media/books.webp',
    tea: 'media/tea.webp', pears: 'media/pears.webp', tart: 'media/tart.webp',
    slice: 'media/slice.webp', rosemary: 'media/rosemary.webp',
  },
  record: {
    id: 'november-visual-proof', date: '2026-11-15', title: '一个十一月周日', fictional: true,
    small: '雨、旧书和梨挞',
    events: [
      { time: '17:05', title: first.title, topic: '读书', body: '在旧书店躲了一阵雨。' },
      { time: '18:10', title: second.title, topic: '厨房', body: '回家烤了一小盘梨挞。' },
    ],
  },
  pages: [first, second].map((page, index) => {
    const groups = index === 0
      ? [{ids: ['slip-shadow','slip','slip-text'], pivot: {x:146,y:473.5}, angle:-4.2}]
      : [{ids: ['recipe-paper','ingredients-label','ingredients','recipe-divider','method'], pivot:{x:172,y:638}, angle:-3.4}];
    return {...page, elements:page.elements.map(element => {
      const group=groups.find(g=>g.ids.includes(element.id));
      return group ? rotateCollage([{...element, rotation:0}], group.angle, group.pivot)[0] : element;
    })};
  }),
};
