import { WEEKDAYS, fromKey } from '../../../journal/model.js';
import { decor, image, text } from '../../../journal/elements.js';
import { sticker } from '../../../journal/art.js?v=0.4';

const photo = (name) => `tests/fixtures/journal/${name}.webp`;

const hand = (id, x, y, width, height, value, fontSize, style = {}) =>
  text(id, x, y, width, height, value, { font: 'hand', fontSize, lineHeight: 1.22, ...style });
const pic = (id, x, y, width, height, asset, alt, frame, rotation = 0, z = 1) =>
  image(id, x, y, width, height, photo(asset), { alt, frame, rotation, z });
const note = (id, x, y, width, height, background, rotation = 0, shape = 'memo') =>
  decor(id, x, y, width, height, { background, rotation, shape, z: 1 });

const variants = [
  { theme: 'butter', paper: 'grid', className: 'title-underline', slots: [
    [52, 149, 334, 131], [52, 284, 331, 126], [52, 414, 332, 127], [52, 546, 333, 127], [52, 680, 332, 128],
  ], art: () => [
    decor('timeline', 38, 155, 3, 616, { shape: 'timeline' }),
    pic('cup', 393, 168, 156, 170, 'coffee', '早晨的咖啡', 'polaroid', 7),
    decor('tape', 416, 157, 97, 19, { shape: 'tape', rotation: 11 }),
    pic('paperwork', 393, 357, 159, 133, 'desk', '工作台的纸笔', 'stamp', -6),
    note('speech', 391, 509, 158, 65, '#f7dcc4', -4, 'speech'),
    hand('mark', 406, 520, 130, 53, '下次直接看这里就行。', 18, { color: '#884843', rotation: -4, z: 4 }),
    sticker('bun', 'bun', 415, 601, 121, 97, { rotation: 5 }),
    sticker('fixture-bird', 'stars', 429, 698, 119, 81, { rotation: 9 }),
  ] },
  { theme: 'peach', paper: 'grain', className: 'title-outline', slots: [
    [288, 158, 262, 148, '#fae9c2', 3], [41, 429, 258, 148, '#f4e0a5', -2],
    [52, 654, 245, 146, '#f9ead1'], [319, 656, 230, 143, '#e3e8be', 2],
  ], art: () => [
    pic('bread', 33, 158, 234, 230, 'bread', '重新烤热的面包', 'stamp', -5),
    pic('lunch', 290, 320, 269, 294, 'food', '午饭的彩色拌菜', 'round', 6),
    pic('vegetables', 51, 577, 216, 58, 'market', '傍晚菜摊', 'torn', -2),
    sticker('bun-cutout', 'bun', 178, 327, 151, 122, { rotation: 12, z: 5 }),
    hand('doodle', 51, 389, 142, 37, '咔嚓一声！', 23, { color: '#8f432e', rotation: -5 }),
    sticker('arrow', 'arrow', 263, 528, 73, 76, { rotation: -65 }),
  ] },
  { theme: 'rose', paper: 'dots', className: 'title-underline', slots: [
    [43, 149, 284, 155, '#f3cfd6', -2], [39, 480, 281, 147],
    [43, 635, 268, 152, '#f9e6c9', 1], [329, 655, 225, 146],
  ], art: (record) => [
    pic('market', 40, 315, 258, 161, 'market', '午休时的菜市', 'polaroid', -5),
    pic('flowers', 360, 140, 176, 215, 'flowers', '买回家的黄花', 'stamp', 8),
    note('receipt', 335, 386, 222, 231, '#fffaee', 4, 'receipt'),
    text('receipt-label', 348, 412, 184, 32, '菜市小票 / 13:05', { font: 'mono', fontSize: 18, rotation: 4, z: 4 }),
    text('prices', 348, 457, 179, 152, record.receipt.map(([name, amount]) => `${name}  ¥${amount}`).join('\n') + '\n───────\n合计  ¥36.50',
      { font: 'mono', fontSize: 17, lineHeight: 1.47, rotation: 4, z: 4 }),
    sticker('fixture-bird', 'stars', 437, 590, 107, 64, { rotation: 10 }),
  ] },
  { theme: 'sage', paper: 'ruled', className: 'title-underline', slots: [
    [57, 156, 482, 152], [57, 323, 485, 148], [57, 484, 485, 144], [56, 647, 468, 144, '#efe2b6', -1],
  ], art: () => [
    sticker('rain', 'rain', 465, 55, 85, 78),
    decor('side-note', 43, 158, 2, 450, { shape: 'timeline' }),
    decor('ink-rule', 56, 790, 430, 9, { shape: 'brush' }),
  ] },
  { theme: 'ink', paper: 'grain', className: 'title-outline', slots: [
    [40, 154, 190, 154], [40, 319, 190, 159], [333, 398, 221, 151],
    [39, 589, 262, 137], [322, 662, 226, 147],
  ], art: () => [
    pic('city', 240, 153, 311, 237, 'city', '街上的蓝色灯光', 'film', -3),
    pic('frame', 49, 484, 242, 102, 'film', '电影场记板', 'stamp', 4),
    pic('tea', 320, 555, 119, 103, 'tea', '散场后的热茶', 'round', 7),
    pic('evening', 437, 553, 116, 105, 'window', '傍晚的光', 'torn', -6),
    pic('flowers', 50, 736, 221, 67, 'flowers', '开了两朵的花', 'torn', 1),
    sticker('stars', 'stars', 506, 39, 63, 63),
    hand('subtitle', 391, 124, 152, 26, 'NIGHT PLOG', 20, { rotation: 3, color: '#f2c980' }),
  ] },
  { theme: 'mint', paper: 'grid', className: 'title-underline', slots: [
    [40, 153, 311, 154], [41, 337, 310, 151, '#f1e4b7', -2], [52, 674, 478, 134],
  ], art: () => [
    note('ticket', 373, 141, 184, 106, '#efd096', 7, 'ticket'),
    text('ticket-ink', 385, 161, 164, 68, '往北线 / 单程\n09:12 · 站台 02', { font: 'mono', fontSize: 17, lineHeight: 1.5, rotation: 7, z: 4 }),
    pic('window', 382, 286, 164, 185, 'window', '车窗外的天光', 'contact', 6),
    pic('market', 52, 518, 473, 140, 'market', '车站旁的小街菜摊', 'torn', -2),
    sticker('arrow', 'arrow', 460, 471, 73, 64, { rotation: 150 }),
    hand('route', 380, 482, 158, 32, '车站 → 小街', 21, { color: '#486650' }),
  ] },
  { theme: 'lavender', paper: 'dots', className: 'title-outline', slots: [
    [44, 157, 297, 143, '#efcbd3', -2], [290, 308, 257, 151],
    [42, 473, 259, 161], [312, 617, 237, 177, '#ece1ae', 2], [43, 650, 242, 159],
  ], art: () => [
    sticker('fixture-bird', 'stars', 373, 154, 151, 110, { rotation: 7 }),
    pic('tea', 54, 315, 206, 149, 'tea', '热茶与点心', 'round', -6),
    pic('books', 327, 471, 213, 129, 'books', '周日读的书', 'polaroid', 5),
    sticker('fixture-girl', 'arrow', 467, 205, 76, 107, { rotation: -6 }),
    sticker('stars', 'stars', 461, 59, 77, 64),
  ] },
];

const charWidth = (char) => /^[ -~]$/.test(char) ? .62 : 1;

// Use a conservative handwriting measure so the stored line breaks fit in
// both the local web font and the fallback font used during printing.
export function wrapHandwriting(body, maxWidth) {
  const lines = [];
  let line = '';
  let width = 0;
  for (const char of body) {
    if (char === '\n') {
      lines.push(line);
      line = '';
      width = 0;
      continue;
    }
    const nextWidth = charWidth(char);
    if (line && width + nextWidth > maxWidth) {
      lines.push(line);
      line = '';
      width = 0;
    }
    line += char;
    width += nextWidth;
  }
  if (line) lines.push(line);
  return lines;
}

const lineHeight = 1.22;
const headingHeight = 26;

function fitEntry(entry, width, height, fontSize) {
  const lines = wrapHandwriting(entry.body, width / fontSize - .45);
  const capacity = Math.max(1, Math.floor((height - headingHeight) / (fontSize * lineHeight)));
  const shown = lines.slice(0, capacity);
  if (lines.length <= capacity) return { shown: shown.join('\n'), remaining: '' };
  const count = shown.join('').length;
  let cursor = 0;
  let consumed = 0;
  while (consumed < count) {
    if (entry.body[cursor] !== '\n') consumed += 1;
    cursor += 1;
  }
  return { shown: shown.join('\n'), remaining: entry.body.slice(cursor).replace(/^\n/, '') };

}

function eventElements(key, entry, body, slot, fontSize) {
  const [x, y, width, height, background, rotation = 0] = slot;
  const inset = background ? 12 : 0;
  return [
    ...(background ? [note(`${key}-paper`, x - inset, y - 7, width + 2 * inset, height + 12, background, rotation)] : []),
    text(`${key}-title`, x, y, width, headingHeight, `${entry.time} · ${entry.title}${entry.continued ? '（续）' : ''}`, {
      font: 'hand', fontSize: 19, weight: 600, className: 'event-title', rotation, z: 3,
      ...(background ? { color: '#644234' } : {}),
    }),
    hand(`${key}-body`, x, y + headingHeight, width, height - headingHeight, body, fontSize, {
      className: 'event-body', sourceEvent: entry.id ?? entry.time, rotation, z: 3,
    }),
  ];
}

function pageLabel(record, suffix = '') {
  return text('date', 40, 30, 514, 28,
    `${record.date.replaceAll('-', '.')} · 周${WEEKDAYS[fromKey(record.date).getUTCDay()]} · ${record.weather} · ${record.mood} · 虚构示例${suffix}`,
    { font: 'mono', fontSize: 13, className: 'caption', z: 6 });
}

function continuationPages(record, pending, theme) {
  const pages = [];
  const font = 23;
  while (pending.length) {
    const pageNumber = pages.length + 2;
    const title = `${record.title} · 续页 ${pageNumber - 1}`;
    const elements = [
      pageLabel(record, ` · ${pageNumber}`),
      hand('title', 41, 64, 522, 76, title, 44, { className: 'title-underline' }),
    ];
    const imageEntry = pending[0].photo && !pending[0].illustrated ? pending[0] : null;
    let y = 149;
    if (imageEntry) {
      elements.push(
        pic('continuation-photo', 49, 151, 490, 190, imageEntry.photo, imageEntry.highlight, 'torn', -1),
        decor('continuation-tape', 233, 139, 125, 22, { shape: 'tape', rotation: 5 }),
      );
      imageEntry.illustrated = true;
      y = 376;
    }
    let index = 0;
    while (pending.length && y + headingHeight + font * lineHeight <= 793) {
      const entry = pending.shift();
      const slot = [46, y, 502, 793 - y];
      const { shown, remaining } = fitEntry(entry, slot[2], slot[3], font);
      const actualHeight = headingHeight + shown.split('\n').length * font * lineHeight;
      elements.push(...eventElements(`continuation-${index}`, entry, shown, [46, y, 502, actualHeight], font));
      y += actualHeight + 16;
      index += 1;
      if (remaining) pending.unshift({ ...entry, body: remaining, continued: true });
    }
    pages.push({
      id: pageNumber === 2 ? 'contact-sheet' : `continuation-${pageNumber - 1}`,
      templateId: 'free', title, theme, paper: 'ruled', elements,
    });
  }
  return pages;
}

export function composeDaily(record, index) {
  const variant = variants[index % variants.length];
  const font = index === 3 ? 22 : 20;
  const elements = [
    pageLabel(record),
    hand('title', 40, 68, 511, 80, record.title, index === 4 || index === 6 ? 51 : 57, {
      className: variant.className, rotation: index === 4 ? -2 : 0, z: 4,
    }),
    ...variant.art(record),
  ];
  const pending = [];
  for (const [eventIndex, entry] of record.events.entries()) {
    const slot = variant.slots[eventIndex];
    if (!slot) {
      pending.push({ ...entry });
      continue;
    }
    let textSize = font;
    let fitted = fitEntry(entry, slot[2], slot[3], textSize);
    if (fitted.remaining && fitted.remaining.length <= 32) {
      const smaller = fitEntry(entry, slot[2], slot[3], font - 1);
      if (!smaller.remaining) {
        fitted = smaller;
        textSize = font - 1;
      }
    }
    elements.push(...eventElements(`event-${eventIndex}`, entry, fitted.shown, slot, textSize));
    if (fitted.remaining) pending.push({ ...entry, body: fitted.remaining, continued: true, illustrated: true });
  }
  return [{ templateId: 'free', title: record.title, theme: variant.theme, paper: variant.paper, elements },
    ...continuationPages(record, pending, variant.theme)];
}
