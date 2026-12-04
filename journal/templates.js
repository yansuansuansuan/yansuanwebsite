import { calendarCells, dayId, formatDate, MONTHS, monthDates, monthId, shortDate, weekDates, weekLabel, yearId } from './model.js';
import { decor, image, link, photo, text } from './elements.js';
import { monthTheme, sticker } from './art.js';

const HOLIDAYS = { '01-01': '元旦', '05-01': '劳动节', '10-01': '国庆节' };
const title = (value, size = 44) => text('title', 30, 57, 420, 72, value,
  { font: 'hand', fontSize: size, className: 'chapter-title' });
const label = (value) => text('caption', 32, 28, 410, 25, value,
  { font: 'mono', fontSize: 12, className: 'caption' });
const hand = (id, x, y, w, h, value, fontSize = 20, style = {}) =>
  text(id, x, y, w, h, value, { font: 'hand', fontSize, lineHeight: 1.3, ...style });
const paper = (theme, texture, elements, styles = {}) => ({ theme, paper: texture, elements, ...styles });
const chapter = (month, texture, elements) => {
  const { sheet, ink, accent, tab } = monthTheme(month);
  return paper('chapter', texture, elements, { palette: { sheet, ink, accent, 'line-art': `${accent}24`, tab } });
};
const motif = (month, id, x, y, w, h, style = {}) =>
  image(id, x, y, w, h, monthTheme(month).motif, { frame: 'cutout', alt: '', ...style });
const recordsFor = (provider, dates) => dates.map((date) => provider.getRecord(date)).filter(Boolean);

function coverTemplate({ year, type }, provider) {
  const cover = provider.getCover(year);
  return paper('cover', 'grain', [
    decor('frame', 23, 23, 434, 574, { shape: 'cover-frame' }),
    motif(5, 'flower', 168, 103, 144, 145, { rotation: -10 }),
    ...(type === 'cover' ? [
      text('year', 25, 238, 430, 110, String(year), { font: 'editorial', fontSize: 98, align: 'center' }),
      text('title', 24, 368, 432, 69, cover.title, { font: 'hand', fontSize: 42, align: 'center' }),
      text('mark', 45, 468, 390, 32, '个人手帐屋 · 年度手帐', { font: 'serif', fontSize: 14, align: 'center' }),
    ] : [
      text('end', 50, 328, 380, 67, '来年再见', { font: 'hand', fontSize: 49, align: 'center' }),
    ]),
  ], { cover });
}

function directoryTemplate({ year }) {
  const months = MONTHS.map((name, index) => {
    const month = index + 1;
    const theme = monthTheme(month);
    return link(`month-${month}`, 28 + index % 3 * 143, 133 + Math.floor(index / 3) * 99, 128, 89,
      monthId('month', year, month), `${month} 月`, {
        label: `${month} 月月历 · ${theme.name}`, sub: theme.name, src: theme.motif, background: theme.tab,
        variant: 'illustrated-index overview-card', rotation: [-2, 1, 2][index % 3],
      });
  });
  const shortcuts = [['year-calendar', '年历'], ['plan', '计划与愿望'], ['annual', '年度回顾'], ['notes', '自由笔记']];
  return paper('linen', 'dots', [
    label(`${year} / 年度目录`), title('一年十二扇小窗', 46),
    sticker('bird', 'bird', 371, 45, 77, 69, { rotation: -10 }),
    ...months,
    ...shortcuts.map(([id, name], index) =>
      link(id, 27 + index * 107, 550, 102, 36, yearId(id, year), name, { variant: 'index-chip' })),
  ]);
}

function yearCalendarTemplate({ year }) {
  const elements = [label(`${year} / YEAR CALENDAR`), title('这一年的日历')];
  MONTHS.forEach((name, index) => {
    const month = index + 1;
    const x = 26 + index % 3 * 144;
    const y = 133 + Math.floor(index / 3) * 112;
    const background = monthTheme(month).tab;
    const dates = calendarCells(year, month);
    const rows = Array.from({ length: dates.length / 7 }, (_, row) => dates.slice(row * 7, row * 7 + 7)
      .map((date) => date ? date.slice(8).padStart(3, ' ') : '   ').join(''));
    elements.push(
      link(name, x, y, 133, 104, monthId('month', year, month), `${month} 月`, {
        variant: 'mini-calendar', sub: [' Mo Tu We Th Fr Sa Su', ...rows].join('\n'), background,
      }),
    );
  });
  return paper('sage', 'grid', elements);
}

function planningTemplate({ year, type }) {
  if (type === 'notes') return paper('linen', 'grid', [
    label(`${year} / FREE NOTES`), title('自由笔记'),
    sticker('girl', 'girl', 365, 476, 71, 103, { rotation: 8 }),
    hand('margin', 35, 573, 300, 24, '随手画几笔，或写下想留住的话。', 16),
  ]);
  return paper('lavender', 'dots', [
    label(`${year} / WISH LIST`), title('今年想做的事'),
    ...['想学的事', '想去的地方', '想常做的小事'].flatMap((value, index) => {
      const y = 144 + index * 142;
      return [
        decor(`frame-${index}`, 34, y, 409, 120, { shape: 'memo', background: ['#f4d3d6', '#cce0d4', '#f6e0b2'][index], z: 0 }),
        hand(`label-${index}`, 51, y + 9, 370, 33, value, 24),
        hand(`lines-${index}`, 55, y + 47, 365, 70, '□ ______________________\n□ ______________________', 20),
      ];
    }),
    sticker('stars', 'stars', 371, 72, 66, 53),
  ]);
}

function dividerTemplate({ year, month }) {
  const { name } = monthTheme(month);
  return chapter(month, 'dots', [
    label(`${year} / ${MONTHS[month - 1]}`),
    text('number', 37, 68, 250, 165, String(month).padStart(2, '0'), { font: 'editorial', fontSize: 135, className: 'chapter-number' }),
    motif(month, 'art', 106, 187, 272, 276, { rotation: -8 }),
    sticker('bird', 'bird', 306, 385, 113, 75, { rotation: 8 }),
    hand('name', 48, 459, 382, 76, name, 50, { align: 'center' }),
    link('calendar', 164, 549, 155, 40, monthId('month', year, month), '打开本月月历 ↗', { variant: 'index-chip' }),
  ]);
}

function monthTemplate({ year, month }, provider) {
  const cells = calendarCells(year, month);
  const top = 153;
  const rowHeight = Math.min(77, 403 / (cells.length / 7));
  const colWidth = 60;
  const start = 31;
  const weekdays = ['一', '二', '三', '四', '五', '六', '日'].map((name, index) =>
    text(name, start + index * colWidth, 130, colWidth, 20, name, { font: 'hand', fontSize: 15, align: 'center' }));
  let hasFictional = false;
  const dates = cells.map((key, index) => {
    const x = start + index % 7 * colWidth;
    const y = top + Math.floor(index / 7) * rowHeight;
    if (!key) return decor(`blank-${index}`, x, y, colWidth - 3, rowHeight - 3, { shape: 'calendar-blank' });
    const record = provider.getRecord(key);
    if (record?.fictional) hasFictional = true;
    const cell = record?.calendar;
    const asset = cell?.src ?? (record?.photo && photo(record.photo));
    const holiday = HOLIDAYS[key.slice(5)];
    return link(key, x, y, colWidth - 3, rowHeight - 3, dayId(key), String(Number(key.slice(8))), {
      label: `${formatDate(key)}${holiday ? ` ${holiday}` : ''}`, sub: cell?.caption ?? record?.small ?? holiday,
      variant: `calendar-cell chapter-cell${asset ? ' has-photo' : ''}${record && !asset ? ' calendar-note' : ''}`,
      src: asset, frame: cell?.frame, background: cell?.background, colorIndex: record ? (index + month) % 7 : undefined,
    });
  });
  return chapter(month, 'grid', [
    label(`${year} / ${MONTHS[month - 1]} / ${monthTheme(month).name}${hasFictional ? ' / 虚构示例' : ''}`),
    title(`${month} 月月历`, 51), motif(month, 'month-art', 353, 27, 87, 88, { rotation: 8 }),
    ...weekdays, ...dates,
    sticker('bird', 'bird', 37, 553, 65, 46, { rotation: -7 }),
    decor('footer-rule', 116, 570, 291, 12, { shape: 'write-line' }),
  ]);
}

function weekTemplate({ type, month, week }, provider) {
  const summary = provider.getWeekSummary?.(week);
  const planning = type === 'week-note';
  const boxes = [[31, 135, 155, 128], [197, 143, 113, 117], [322, 132, 124, 130],
    [32, 274, 113, 111], [155, 273, 155, 130], [322, 272, 124, 126], [31, 410, 125, 128]];
  const cards = weekDates(week).map((date, index) => {
    const record = provider.getRecord(date);
    const [x, y, width, height] = boxes[index];
    return link(date, x, y, width, height, dayId(date), shortDate(date), {
      label: formatDate(date), sub: planning ? ['一', '二', '三', '四', '五', '六', '日'][index] : record?.small,
      src: !planning && record?.photo ? photo(record.photo) : undefined,
      variant: planning ? 'week-card weekly-note-cell' : `week-card weekly-collage${record ? ' has-record' : ''}`,
      rotation: [-3, 2, 3, -2, 1, 3, -3][index], colorIndex: index,
    });
  });
  return chapter(month, planning ? 'ruled' : 'dots', [
    label(`${weekLabel(week)} / ${planning ? 'WEEKLY NOTES' : 'WEEKLY PLOG'}${summary && !planning ? ' / 虚构示例' : ''}`),
    title(planning ? '一周的随手记' : summary?.title ?? '这一周的剪影', 43),
    motif(month, 'week-art', 356, 36, 81, 85),
    ...cards,
    decor('review-paper', 175, 424, 259, 133, { shape: 'memo', background: '#fff4d9', rotation: -2, z: 0 }),
    hand('reflection', 189, 438, 229, 79, planning ? '这周想记住' : summary?.reflection ?? '本周回顾', 17,
      { color: '#503c37', rotation: -2 }),
    hand('next', 188, 528, 231, 31, planning ? '下周要记得' : summary ? `下周 ↗ ${summary.next}` : '下周想做', 15, { color: '#794554' }),
  ]);
}

function recapTemplate({ year, month, type }, provider) {
  const annual = !month;
  const entries = annual ? MONTHS.map((_, index) => recordsFor(provider, monthDates(year, index + 1))[0]).filter(Boolean)
    : recordsFor(provider, monthDates(year, month));
  const summary = annual ? null : provider.getMonthSummary?.(year, month);
  const feature = type === 'best';
  const picks = feature && entries.length === 1
    ? recordsFor(provider, monthDates(year, Number(entries[0].date.slice(5, 7)))).filter((entry) => entry.photo).slice(-3)
    : entries.filter((entry) => entry.photo).slice(0, 3);
  const slots = [[38, 155, 237, 219, -5], [233, 265, 200, 181, 6], [43, 381, 166, 141, -8]];
  const art = slots.map(([x, y, width, height, rotation], index) => {
    const record = picks[index];
    return record
      ? link(record.id, x, y, width, height, dayId(record.date), record.small, {
        variant: 'memory-photo', src: photo(record.photo), rotation,
      })
      : decor(`frame-${index}`, x, y, width, height, { shape: 'empty-frame', rotation, z: 0 });
  });
  const elements = [
    label(`${year} / ${annual ? (feature ? 'BEST MEMORIES' : 'YEAR IN REVIEW') : MONTHS[month - 1] + ' IN REVIEW'}${entries.some((entry) => entry.fictional) ? ' / 虚构示例' : ''}`),
    title(annual ? (feature ? '年度最佳回忆' : '把一年收进纸里') : summary?.title ?? `${month} 月回顾`),
    ...art,
    motif(month ?? 5, 'recap-art', 322, 137, 101, 110, { rotation: 13 }),
    hand('review', 223, 472, 214, 101, summary?.note ?? (entries.length ? '把想留住的片刻放在这里。' : '照片与回忆留待补写。'), 19),
  ];
  if (annual && !feature) elements.push(link('best', 39, 552, 156, 38, yearId('best', year), '年度最佳回忆 ↗', { variant: 'index-chip' }));
  if (annual && feature) elements.push(link('annual', 39, 552, 156, 38, yearId('annual', year), '回到年度总结 ↗', { variant: 'index-chip' }));
  return annual ? paper('sage', 'grain', elements) : chapter(month, 'grain', elements);
}

const templates = {
  cover: coverTemplate, back: coverTemplate,
  endpaper: ({ year }) => paper('sage', 'dots', [
    label(`${year} / PERSONAL JOURNAL`), title('日子落在纸上', 49),
    sticker('girl', 'girl', 119, 169, 244, 327),
    link('overview', 159, 524, 163, 42, yearId('overview', year), '翻到插画目录 ↗', { variant: 'index-chip' }),
  ]),
  overview: directoryTemplate, 'year-calendar': yearCalendarTemplate,
  plan: planningTemplate, notes: planningTemplate, divider: dividerTemplate,
  stickers: ({ year }) => paper('butter', 'dots', [
    label(`${year} / STICKER SHEET`), title('剪一张贴在手帐里', 42),
    ...MONTHS.map((name, index) => motif(index + 1, name,
      36 + index % 4 * 106, 143 + Math.floor(index / 4) * 105, 94, 89, { rotation: index % 2 ? 5 : -5 })),
    sticker('bird', 'bird', 72, 484, 140, 91),
    sticker('girl', 'girl', 282, 459, 94, 126, { rotation: 8 }),
  ]),
  month: monthTemplate, week: weekTemplate, 'week-note': weekTemplate,
  recap: recapTemplate, annual: recapTemplate, best: recapTemplate,
  day: ({ date, month }) => chapter(month, 'ruled', [
    label(date.replaceAll('-', '.')), title(formatDate(date), 37),
    hand('empty', 41, 151, 394, 42, '这一天还没有记录。', 18),
    motif(month, 'date-art', 353, 35, 78, 73),
  ]),
  free: (page) => paper(page.theme, page.paper, []),
};

export function pageLayout(page, provider) {
  const id = page.templateId ?? (page.elements.length && !['cover', 'back'].includes(page.type) ? 'free' : page.type);
  const template = provider.getTemplate?.(id) ?? templates[id] ?? templates[page.type];
  const base = template(page, provider);
  return { ...page, ...base, templateId: id, elements: [...base.elements, ...page.elements] };
}
