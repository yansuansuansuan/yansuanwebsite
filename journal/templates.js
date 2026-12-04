import { calendarCells, dayId, formatDate, MONTHS, monthDates, monthId, shortDate, weekDates, weekLabel, yearId } from './model.js';
import { decor, image, link, photo, text } from './elements.js?v=0.9.6';
import { monthTheme, sticker, stickers } from './art.js?v=0.9';
import { dayHighlights, themeHighlights } from './summaries.js';

const HOLIDAYS = { '01-01': '元旦', '05-01': '劳动节', '10-01': '国庆节' };
const title = (value, size = 59) => text('title', 38, 65, 517, 85, value,
  { font: 'hand', fontSize: size, className: 'chapter-title' });
const label = (value) => text('caption', 42, 32, 515, 30, value,
  { font: 'mono', fontSize: 15, className: 'caption' });
const hand = (id, x, y, w, h, value, fontSize = 25, style = {}) =>
  text(id, x, y, w, h, value, { font: 'hand', fontSize, lineHeight: 1.28, ...style });
const paper = (theme, texture, elements, styles = {}) => ({ theme, paper: texture, elements, ...styles });
const chapter = (month, texture, elements) => {
  const { sheet, ink, accent, tab } = monthTheme(month);
  return paper('chapter', texture, elements, { palette: { sheet, ink, accent, 'line-art': `${accent}24`, tab } });
};
const motif = (month, id, x, y, w, h, style = {}) =>
  image(id, x, y, w, h, monthTheme(month).motif, { frame: 'cutout', alt: '', ...style });
const recordsFor = (provider, dates) => dates.map((date) => provider.getRecord(date)).filter(Boolean);
const recapRecords = (provider, year, month) =>
  recordsFor(provider, month ? monthDates(year, month) : MONTHS.flatMap((_, index) => monthDates(year, index + 1)));
const fictional = (records) => records.some((record) => record.fictional) ? ' / 虚构示例' : '';

function coverTemplate({ year, type }, provider) {
  const cover = provider.getCover(year);
  return paper('cover', 'grain', [
    decor('frame', 31, 38, 538, 774, { shape: 'cover-frame' }),
    motif(5, 'flower', 216, type === 'cover' ? 137 : 239, 168, 165, { rotation: -11 }),
    ...(type === 'cover' ? [
      text('year', 33, 324, 534, 135, String(year), { font: 'editorial', fontSize: 135, align: 'center' }),
      text('title', 29, 504, 542, 84, cover.title, { font: 'hand', fontSize: 55, align: 'center' }),
      text('mark', 51, 677, 498, 43, '个人手帐屋 · 年度手帐', { font: 'serif', fontSize: 18, align: 'center' }),
    ] : [
      text('end', 65, 472, 470, 83, '来年再见', { font: 'hand', fontSize: 60, align: 'center' }),
    ]),
  ], { cover });
}

function directoryTemplate({ year }) {
  const months = MONTHS.map((name, index) => {
    const month = index + 1;
    const theme = monthTheme(month);
    return link(name, 41 + index % 3 * 175, 182 + Math.floor(index / 3) * 135, 160, 117,
      monthId('month', year, month), `${month} 月`, {
        label: `${month} 月月历 · ${theme.name}`, sub: theme.name, src: theme.motif, background: theme.tab,
        variant: 'illustrated-index overview-card', rotation: [-2, 1, 2][index % 3],
      });
  });
  const shortcuts = [['year-calendar', '年历'], ['plan', '计划与愿望'], ['annual', '年度回顾'], ['notes', '自由笔记']];
  return paper('linen', 'dots', [
    label(`${year} / 年度目录`), title('一年十二扇小窗', 59),
    sticker('postmark', 'postmark', 475, 35, 84, 108, { rotation: -12, opacity: .62 }),
    ...months,
    ...shortcuts.map(([id, name], index) =>
      link(id, 39 + index * 132, 747, 123, 45, yearId(id, year), name, { variant: 'index-chip' })),
  ]);
}

function yearCalendarTemplate({ year }) {
  const elements = [label(`${year} / YEAR CALENDAR`), title('这一年的日历')];
  MONTHS.forEach((name, index) => {
    const month = index + 1;
    const x = 38 + index % 3 * 176;
    const y = 163 + Math.floor(index / 3) * 159;
    const dates = calendarCells(year, month);
    const rows = Array.from({ length: dates.length / 7 }, (_, row) => dates.slice(row * 7, row * 7 + 7)
      .map((date) => date ? date.slice(8).padStart(3, ' ') : '   ').join(''));
    elements.push(link(name, x, y, 164, 147, monthId('month', year, month), `${month} 月`, {
      variant: 'mini-calendar', sub: [' Mo Tu We Th Fr Sa Su', ...rows].join('\n'), background: monthTheme(month).tab,
    }));
  });
  return paper('sage', 'grid', elements);
}

function planningTemplate({ year, type }) {
  if (type === 'notes') return paper('linen', 'grid', [
    label(`${year} / FREE NOTES`), title('自由笔记'),
    decor('margin-tape', 382, 740, 126, 25, { shape: 'washi', rotation: -8, opacity: .52 }),
    hand('margin', 43, 781, 371, 38, '随手画几笔，或写下想留住的话。', 21),
  ]);
  return paper('lavender', 'dots', [
    label(`${year} / WISH LIST`), title('今年想做的事'),
    ...['想学的事', '想去的地方', '想常做的小事'].flatMap((value, index) => {
      const y = 165 + index * 211;
      return [
        decor(`frame-${index}`, 45, y, 510, 186, { shape: 'memo', background: ['#f4d3d6', '#cce0d4', '#f6e0b2'][index], z: 0 }),
        hand(`label-${index}`, 67, y + 14, 439, 42, value, 32),
        hand(`lines-${index}`, 69, y + 65, 454, 102, '□ ________________________\n□ ________________________\n□ ________________________', 24),
      ];
    }),
    sticker('stars', 'stars', 466, 73, 81, 75),
  ]);
}

function dividerTemplate({ year, month }) {
  const { name } = monthTheme(month);
  return chapter(month, 'dots', [
    label(`${year} / ${MONTHS[month - 1]}`),
    text('number', 47, 90, 315, 185, String(month).padStart(2, '0'), { font: 'editorial', fontSize: 167, className: 'chapter-number' }),
    motif(month, 'art', 118, 267, 352, 326, { rotation: -8 }),
    decor('paper-underline', 164, 715, 267, 5, { shape: 'brush', opacity: .8 }),
    hand('name', 63, 634, 474, 84, name, 68, { align: 'center' }),
    link('calendar', 197, 755, 206, 45, monthId('month', year, month), '打开本月月历 ↗', { variant: 'index-chip' }),
  ]);
}

function calendarArt(record) {
  const cell = record?.calendar;
  if (!cell?.media) return null;
  return cell.media.map((item) => {
    if (!item.sticker) return { src: item.src ?? (item.asset && photo(item.asset)), frame: item.frame, alt: item.alt };
    const sticker = Object.hasOwn(stickers, item.sticker) ? stickers[item.sticker] : undefined;
    return { src: sticker?.src, frame: 'cutout', alt: sticker?.label };
  }).filter(({ src }) => src);
}

function monthTemplate({ year, month }, provider) {
  const cells = calendarCells(year, month);
  const top = 183;
  const rowHeight = Math.min(111, 592 / (cells.length / 7));
  const colWidth = 75;
  const start = 39;
  const weekdays = ['一', '二', '三', '四', '五', '六', '日'].map((name, index) =>
    text(name, start + index * colWidth, 153, colWidth - 3, 27, name, { font: 'hand', fontSize: 20, align: 'center' }));
  const monthRecords = recordsFor(provider, monthDates(year, month));
  const dates = cells.map((key, index) => {
    const x = start + index % 7 * colWidth;
    const y = top + Math.floor(index / 7) * rowHeight;
    if (!key) return decor(`blank-${index}`, x, y, colWidth - 3, rowHeight - 3, { shape: 'calendar-blank' });
    const record = provider.getRecord(key);
    const cell = record?.calendar;
    const media = calendarArt(record);
    const src = media?.length ? undefined : cell?.src ?? record?.coverImage ?? (record?.photo && photo(record.photo));
    const holiday = HOLIDAYS[key.slice(5)];
    return link(key, x, y, colWidth - 3, rowHeight - 3, dayId(key), String(Number(key.slice(8))), {
      label: `${formatDate(key)}${holiday ? ` ${holiday}` : ''}`,
      sub: cell?.caption ?? record?.small ?? holiday,
      variant: `calendar-cell chapter-cell${src || media?.length ? ' has-photo' : ''}${media?.length ? ' has-collage' : ''}${cell?.elements?.length ? ' has-cell-design' : ''}${record && !src && !media?.length ? ' calendar-note' : ''}`,
      src, media, mini: cell?.elements, frame: cell?.frame, background: cell?.background, colorIndex: record ? (index + month) % 7 : undefined,
    });
  });
  return chapter(month, 'grid', [
    label(`${year} / ${MONTHS[month - 1]} / ${monthTheme(month).name}${fictional(monthRecords)}`),
    title(`${month} 月月历`, 66), motif(month, 'month-art', 446, 41, 110, 107, { rotation: 8 }),
    ...weekdays, ...dates,
    decor('footer-tape', 45, 789, 80, 18, { shape: 'washi', rotation: -9, opacity: .63 }),
    decor('footer-rule', 150, 790, 355, 10, { shape: 'write-line' }),
  ]);
}

function weekTemplate({ type, month, week }, provider) {
  const planning = type === 'week-note';
  const dates = weekDates(week);
  const records = recordsFor(provider, dates);
  const events = records.flatMap((record) => record.events ?? []);
  const categories = themeHighlights(records).filter(({ topic }) => topic !== '日常').slice(0, 3);
  const boxes = [[39, 169, 207, 177], [260, 164, 137, 181], [408, 174, 152, 181],
    [39, 372, 174, 187], [229, 366, 170, 188], [416, 373, 144, 182], [43, 587, 192, 188]];
  const cards = dates.map((date, index) => {
    const record = provider.getRecord(date);
    const excerpts = dayHighlights(record);
    const sketch = !record?.photo && !record?.coverImage && record?.weather === '小雨' ? stickers.rain.src : undefined;
    const [x, y, width, height] = boxes[index];
    return link(date, x, y, width, height, dayId(date), shortDate(date), {
      label: formatDate(date), sub: planning ? ['一', '二', '三', '四', '五', '六', '日'][index]
        : excerpts.map(({ highlight }) => highlight).join('\n') || record?.small,
      src: planning ? undefined : record?.coverImage ?? (record?.photo ? photo(record.photo) : sketch),
      variant: planning ? 'week-card weekly-note-cell' : `week-card weekly-collage weekly-events${record ? ' has-record' : ''}${sketch ? ' week-sketch' : ''}`,
      rotation: [-3, 2, 3, -2, 1, 3, -3][index], colorIndex: index,
    });
  });
  const caption = planning ? '留给这周的小事' : events.length ? `七日共记录 ${events.length} 件小事` : '本周回顾';
  const notes = planning ? '□ 想完成的事\n□ 值得记下的话\n□ 留给下周的提醒'
    : categories.map(({ topic, events: moments }) => `${topic} · ${moments[0].highlight}`).join('\n');
  return chapter(month, planning ? 'ruled' : 'dots', [
    label(`${weekLabel(week)} / ${planning ? 'WEEKLY NOTES' : 'WEEKLY PLOG'}${planning ? '' : fictional(records)}`),
    title(planning ? '一周的随手记' : '我的七日生活剪影', 53),
    motif(month, 'week-art', 474, 54, 88, 90),
    ...cards,
    decor('review-paper', 260, 589, 289, 183, { shape: 'memo', background: '#fff4d9', rotation: -2, z: 0 }),
    hand('summary-heading', 277, 606, 259, 36, caption, 24, { color: '#68473e', rotation: -2 }),
    hand('summary-notes', 277, 651, 250, 108, notes, 19, { color: '#503c37', rotation: -1 }),
  ]);
}

function recapTemplate({ year, month, type }, provider) {
  const entries = recapRecords(provider, year, month);
  const feature = type === 'best';
  const picks = [...entries.filter((entry) => entry.photo || entry.coverImage)].slice(feature ? -3 : 0, feature ? undefined : 3);
  const slots = [[44, 167, 271, 238, -5], [292, 338, 245, 227, 5], [51, 479, 194, 171, -8]];
  const art = slots.map(([x, y, width, height, rotation], index) => {
    const record = picks[index];
    const highlight = dayHighlights(record, 1)[0];
    return record
      ? link(record.id, x, y, width, height, dayId(record.date), highlight?.highlight ?? record.small, {
        variant: 'memory-photo', src: record.coverImage ?? photo(record.photo), rotation,
      })
      : decor(`frame-${index}`, x, y, width, height, { shape: 'empty-frame', rotation, z: 0 });
  });
  const total = entries.flatMap((record) => record.events ?? []).length;
  const elements = [
    label(`${year} / ${month ? MONTHS[month - 1] + ' IN REVIEW' : feature ? 'BEST MEMORIES' : 'YEAR IN REVIEW'}${fictional(entries)}`),
    title(month ? `${month} 月回顾` : feature ? '年度最佳回忆' : '把一年收进纸里'),
    ...art,
    motif(month ?? 5, 'recap-art', 412, 170, 113, 112, { rotation: 13 }),
    hand('review', 281, 610, 262, 81, entries.length ? `记录了 ${entries.length} 天，共 ${total} 件小事。` : '照片与回忆留待补写。', 26),
  ];
  if (total && !feature) {
    const parent = month ? monthId('recap', year, month) : yearId('annual', year);
    elements.push(link('themes', 317, 732, 221, 48, `${parent}:themes`, '按生活主题回看 ↗', { variant: 'index-chip' }));
  }
  if (!month && !feature) elements.push(link('best', 48, 732, 222, 48, yearId('best', year), '年度最佳回忆 ↗', { variant: 'index-chip' }));
  if (feature) elements.push(link('annual', 48, 732, 181, 48, yearId('annual', year), '回到年度总结 ↗', { variant: 'index-chip' }));
  return month ? chapter(month, 'grain', elements) : paper('sage', 'grain', elements);
}

function themeRecapTemplate({ year, month }, provider) {
  const entries = recapRecords(provider, year, month);
  const groups = themeHighlights(entries).slice(0, 6);
  const elements = [
    label(`${year}${month ? `.${String(month).padStart(2, '0')}` : ''} / THEMES${fictional(entries)}`),
    title(month ? '这个月的生活主题' : '这一年的生活主题', 52),
    sticker('stars', 'stars', 480, 57, 73, 78),
  ];
  groups.forEach(({ topic, count, events }, index) => {
    const x = 46 + index % 2 * 265;
    const y = 164 + Math.floor(index / 2) * 210;
    elements.push(
      decor(`paper-${index}`, x - 9, y - 11, 246, 189, {
        shape: 'memo', background: ['#e7d5bd', '#d7dfc8', '#ead6d7', '#d6dfeb', '#f2dfaa', '#dfd3e8'][index], z: 0,
      }),
      hand(`topic-${index}`, x, y + 3, 230, 37, `${topic} · ${count} 件`, 25, { color: '#49332a' }),
      ...events.slice(0, 2).map(({ date, highlight }, row) =>
        link(`event-${index}-${row}`, x, y + 48 + row * 52, 222, 44, dayId(date), highlight, {
          label: `${shortDate(date)} · ${highlight}`, variant: 'theme-event',
        })),
    );
  });
  return month ? chapter(month, 'grid', elements) : paper('kraft', 'grain', elements);
}

const templates = {
  cover: coverTemplate, back: coverTemplate,
  endpaper: ({ year }) => paper('sage', 'dots', [
    label(`${year} / PERSONAL JOURNAL`), title('日子落在纸上', 63),
    decor('flyleaf', 102, 247, 395, 319, { shape: 'deckle', background: '#f8f0dc', rotation: -4, z: 0 }),
    decor('flyleaf-tape', 205, 224, 190, 36, { shape: 'washi', opacity: .8, rotation: -5 }),
    sticker('sprig', 'sprig', 237, 290, 129, 172, { rotation: 7 }),
    text('flyleaf-label', 168, 487, 265, 30, String(year), { font: 'editorial', fontSize: 27, align: 'center' }),
    link('overview', 190, 745, 218, 52, yearId('overview', year), '翻到插画目录 ↗', { variant: 'index-chip' }),
  ]),
  overview: directoryTemplate, 'year-calendar': yearCalendarTemplate,
  plan: planningTemplate, notes: planningTemplate, divider: dividerTemplate,
  stickers: ({ year }) => paper('butter', 'dots', [
    label(`${year} / STICKER SHEET`), title('剪一张贴在手帐里', 54),
    ...MONTHS.map((name, index) => motif(index + 1, name,
      46 + index % 4 * 132, 180 + Math.floor(index / 4) * 130, 112, 113, { rotation: index % 2 ? 5 : -5 })),
    sticker('sprig', 'sprig', 69, 634, 118, 146, { rotation: -11 }),
    sticker('postmark', 'postmark', 410, 640, 128, 127, { rotation: 9 }),
    decor('sheet-washi', 240, 718, 118, 38, { shape: 'washi', rotation: -7 }),
  ]),
  month: monthTemplate, week: weekTemplate, 'week-note': weekTemplate,
  recap: recapTemplate, annual: recapTemplate, best: recapTemplate, 'recap-themes': themeRecapTemplate,
  day: ({ date, month }) => chapter(month, 'ruled', [
    label(date.replaceAll('-', '.')), title(formatDate(date), 47),
    hand('empty', 45, 164, 475, 45, '这一天还没有发布日记。', 25, { font: 'hand-longcang' }),
    motif(month, 'date-art', 463, 47, 87, 90),
  ]),
};

export function pageLayout(page, provider) {
  const id = page.templateId ?? (page.elements.length && !['cover', 'back'].includes(page.type) ? 'free' : page.type);
  if (id === 'free') return { ...page, templateId: 'free' };
  const template = provider.getTemplate?.(id) ?? templates[id] ?? templates[page.type];
  const base = template(page, provider);
  const authoredIds = new Set(page.elements.map(({ id }) => id));
  return { ...page, ...base, templateId: id,
    palette: { ...base.palette, ...page.palette },
    elements: [...base.elements.filter(({ id }) => !authoredIds.has(id)), ...page.elements],
  };
}
