import { calendarCells, dayId, formatDate, MONTHS, monthDates, monthId, SAMPLE_DATE, shortDate, weekDates, weekLabel, yearId } from './model.js';
import { decor, highlights, holidays, image, photo, stickers, text, weekNotes } from './sample.js';

export function pageLayout(page, provider) {
  const { type, year, month, date, week } = page;
  if (page.elements.length && type !== 'cover' && type !== 'back') return page;
  const records = (dates) => dates.map((key) => provider.getRecord(key)).filter(Boolean);
  const title = (value, size = 43) => text('title', 33, 65, 395, 64, value, { font: 'hand', fontSize: size, className: 'headline' });
  const label = (value) => text('caption', 36, 35, 406, 26, value, { font: 'mono', fontSize: 13, className: 'caption' });
  const note = (value, x = 39, y = 504, width = 395) => text('note', x, y, width, 86, value,
    { font: 'hand', fontSize: 21, lineHeight: 1.37, rotation: -2, className: 'note' });
  const link = (id, x, y, width, height, target, content, style = {}) =>
    ({ id, type: 'link', x, y, width, height, target, content, z: 2, ...style });
  const result = (theme, paper, elements) => ({ ...page, theme, paper, elements });

  if (type === 'cover' || type === 'back') {
    const cover = provider.getCover(year);
    return { ...result('cover', 'grain', page.elements.length ? page.elements : type === 'cover' ? [
      decor('frame', 25, 25, 430, 570, { shape: 'cover-frame' }),
      text('mark', 40, 132, 400, 100, '✦', { font: 'serif', fontSize: 72, align: 'center' }),
      text('year', 24, 211, 432, 120, String(year), { font: 'editorial', fontSize: 100, align: 'center' }),
      text('name', 34, 339, 412, 70, cover.title, { font: 'hand', fontSize: 42, align: 'center' }),
      text('caption', 37, 429, 406, 36, '个人手帐屋 · 年度手帐', { font: 'serif', fontSize: 16, align: 'center' }),
    ] : [
      decor('frame', 25, 25, 430, 570, { shape: 'cover-frame' }),
      text('mark', 40, 193, 400, 100, '✦', { font: 'serif', fontSize: 72, align: 'center' }),
      text('end', 54, 324, 372, 60, '来年再见', { font: 'hand', fontSize: 45, align: 'center' }),
    ]), cover };
  }

  if (type === 'endpaper') {
    return result('sage', 'dots', [
      label(`${year} / PERSONAL JOURNAL`), title('日子落在纸上', 49),
      image('girl', 118, 180, 244, 316, stickers.girl.src, { frame: 'cutout', alt: stickers.girl.label }),
      link('overview', 160, 526, 160, 37, yearId('overview', year), '翻到年度总览 ↗', { variant: 'text-link' }),
    ]);
  }

  if (type === 'day') {
    return result('linen', 'ruled', [
      label(date.replaceAll('-', '.')), title(formatDate(date), 37),
      note('这一天还没有记录。', 46, 170),
    ]);
  }

  if (type === 'overview') {
    const cards = MONTHS.map((name, index) => {
      const sample = records(monthDates(year, index + 1));
      const favorite = sample[1] ?? sample[0];
      return link(name, 33 + (index % 3) * 140, 150 + Math.floor(index / 3) * 108, 126, 94,
        monthId('month', year, index + 1), `${index + 1} 月`, {
          label: `${index + 1} 月月历`, sub: favorite?.small ?? '', src: favorite && photo(favorite.photo),
          variant: 'overview-card', colorIndex: index % 7,
        });
    });
    return result('linen', 'dots', [label(`${year} / YEAR AT A GLANCE`), title('一年十二张小纸片', 38), ...cards]);
  }

  if (type === 'month') {
    const cells = calendarCells(year, month);
    const top = 168;
    const rowHeight = Math.min(79, 377 / (cells.length / 7));
    const colWidth = 59;
    const start = 34;
    const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((name, index) =>
      text(name, start + index * colWidth, 141, colWidth, 21, name, { font: 'mono', fontSize: 10, align: 'center' }));
    const dates = cells.map((key, index) => {
      const x = start + index % 7 * colWidth;
      const y = top + Math.floor(index / 7) * rowHeight;
      if (!key) return decor(`blank-${index}`, x, y, colWidth - 3, rowHeight - 3, { shape: 'calendar-blank' });
      const record = provider.getRecord(key);
      const holiday = holidays[key.slice(5)];
      return link(key, x, y, colWidth - 3, rowHeight - 3, dayId(key), String(Number(key.slice(8))), {
        label: `${formatDate(key)}${holiday ? ` ${holiday}` : ''}`, sub: record?.small ?? holiday,
        variant: record ? 'calendar-cell has-photo' : 'calendar-cell',
        colorIndex: (index + month) % 7, src: record && photo(record.photo),
      });
    });
    const themes = ['ink', 'rose', 'mint', 'lavender', 'butter', 'peach', 'sage', 'rose', 'linen', 'peach', 'ink', 'mint'];
    return result(themes[month - 1], month % 2 ? 'dots' : 'grid', [
      label(`${year} / ${MONTHS[month - 1]}`), title(`${month} 月 · 月历`, 49), ...weekdays, ...dates,
      text('doodle', 366, 34, 85, 95, '✿', { fontSize: 75, className: 'doodle', rotation: 10 }),
      note(month === 5 && year === 2026 ? '给日子贴上一点颜色。' : '', 41, 557),
    ]);
  }

  if (type === 'week') {
    const summary = weekNotes[week];
    const cards = weekDates(week).map((key, index) => {
      const record = provider.getRecord(key);
      const row = Math.floor(index / 3);
      const x = 34 + index % 3 * 139;
      return link(key, x, 152 + row * 131, 128, 117, dayId(key), shortDate(key), {
        label: formatDate(key), sub: record?.small ?? '未记录', src: record && photo(record.photo),
        variant: 'week-card', colorIndex: index, rotation: [-2, 1, -1, 2, -2, 1, -2][index],
      });
    });
    return result('rose', 'grid', [
      label(`${weekLabel(week)}  /  WEEKLY PLOG`), title(summary?.title ?? '一周生活剪影', 39),
      ...cards,
      text('reflection', 186, 425, 247, 97, summary?.reflection ?? '有记录的日子会出现在这张周总结里。',
        { font: 'hand', fontSize: 18, lineHeight: 1.27, rotation: -1 }),
      text('next', 186, 533, 248, 58, summary ? `下周 ↗ ${summary.next}` : '',
        { font: 'hand', fontSize: 17, lineHeight: 1.3, className: 'tag' }),
    ]);
  }

  if (type === 'recap') {
    const entries = records(monthDates(year, month));
    const summary = highlights[`${year}-${String(month).padStart(2, '0')}`];
    const picks = entries.length >= 6 ? [entries[1], entries[5], entries[3]] : entries.slice(0, 3);
    const slots = [[37, 172, 247, 221, -6], [245, 278, 182, 180, 7], [48, 385, 152, 121, -9]];
    return result('kraft', 'grain', [
      label(`${year} / ${MONTHS[month - 1]} IN REVIEW`), title(summary?.title ?? `${month} 月回顾`, 42),
      ...picks.map((record, index) => {
        const [x, y, w, h, rotation] = slots[index];
        return link(record.id, x, y, w, h, dayId(record.date), record.small, {
          variant: 'memory-photo', src: photo(record.photo), rotation,
        });
      }),
      summary ? text('keywords', 246, 170, 197, 85, summary.words.join('  /  '),
        { font: 'hand', fontSize: 24, className: 'tag', rotation: 4 }) : decor('blank', 44, 169, 388, 290, { shape: 'empty-frame' }),
      note(summary?.note ?? (entries.length ? `这个月记录了 ${entries.length} 天。` : '这个月还没有可以回顾的记录。'), 41, 520),
    ]);
  }

  const hasSample = year === Number(SAMPLE_DATE.slice(0, 4));
  const monthHighlights = MONTHS.map((_, index) => records(monthDates(year, index + 1))[0]).filter(Boolean);
  const picks = hasSample
    ? records(['2026-05-19', '2026-05-23'])
    : monthHighlights.slice(0, 2);
  const slots = [[46, 161, 224, 206, -6], [217, 278, 191, 203, 5]];
  const memories = picks.map((record, index) => {
    const [x, y, width, height, rotation] = slots[index];
    return link(record.id, x, y, width, height, dayId(record.date), record.small,
      { variant: 'memory-photo', src: photo(record.photo), rotation });
  });
  return result('sage', 'grain', [
    label(`${year} / YEAR IN REVIEW`), title('把一年收进纸里', 43),
    ...(picks.length ? [
      ...memories,
      image('bird', 74, 387, 112, 77, stickers.bird.src, { frame: 'cutout', alt: stickers.bird.label, z: 6 }),
    ] : [decor('blank', 44, 169, 388, 290, { shape: 'empty-frame' })]),
    note(hasSample && picks.length ? '这一年的示例记录从五月开始。新的一年，想多散步、多拍照，也多写几行。'
      : (monthHighlights.length ? `这一年的记录来自 ${monthHighlights.length} 个月。` : '这一年还没有可以回顾的记录。'), 41, 511),
    link('overview', 34, 578, 150, 28, yearId('overview', year), '回到年度总览', { variant: 'text-link' }),
  ]);
}

function elementNode(element) {
  const { type, content, src, alt, target, variant, sub, label, shape, frame, font, className,
    fontSize, align, rotation = 0, z = 1, x, y, width, height, colorIndex, lineHeight,
    color, weight, direction, objectPosition, locked } = element;
  const block = document.createElement(type === 'link' ? 'button' : 'div');
  block.className = ['canvas-element', `element-${type}`, variant, frame && `frame-${frame}`,
    font && `font-${font}`, shape && `shape-${shape}`, className].filter(Boolean).join(' ');
  block.dataset.elementId = element.id;
  if (locked) block.dataset.locked = 'true';
  for (const [name, value] of Object.entries({
    x, y, w: width, h: height, rotation: `${rotation}deg`, layer: z,
  })) block.style.setProperty(`--${name}`, value);
  if (fontSize) block.style.setProperty('--font-size', fontSize);
  if (lineHeight) block.style.lineHeight = lineHeight;
  if (align) block.style.textAlign = align;
  if (color) block.style.color = color;
  if (weight) block.style.fontWeight = weight;
  if (direction) block.style.writingMode = direction;
  if (colorIndex !== undefined) block.dataset.color = colorIndex;
  if (type === 'link') {
    block.type = 'button';
    block.dataset.jump = target;
    if (label) block.setAttribute('aria-label', label);
    const title = document.createElement('span');
    title.className = 'canvas-link-title';
    title.textContent = content;
    block.append(title);
    if (sub) {
      const caption = document.createElement('small');
      caption.textContent = sub;
      block.append(caption);
    }
  } else if (content) {
    block.textContent = content;
  }
  if (src) {
    const asset = document.createElement('img');
    asset.src = src;
    asset.alt = alt ?? '';
    asset.draggable = false;
    if (objectPosition) asset.style.objectPosition = objectPosition;
    block.prepend(asset);
  }
  if (type === 'decoration') block.setAttribute('aria-hidden', 'true');
  return block;
}

export function renderPage(page, provider) {
  const leaf = document.createElement('article');
  leaf.className = 'journal-leaf';
  if (!page) {
    leaf.setAttribute('aria-hidden', 'true');
    return leaf;
  }
  const layout = pageLayout(page, provider);
  leaf.dataset.pageId = page.id;
  leaf.dataset.kind = page.type;
  leaf.setAttribute('aria-label', page.title);
  const canvas = document.createElement('div');
  canvas.className = 'journal-canvas';
  canvas.dataset.theme = layout.theme;
  canvas.dataset.paper = layout.paper;
  if (layout.cover) {
    canvas.style.setProperty('--cover-cloth', layout.cover.cloth);
    canvas.style.setProperty('--cover-dark', layout.cover.dark);
    canvas.style.setProperty('--cover-trim', layout.cover.trim);
  }
  canvas.append(...layout.elements.map(elementNode));
  if (page.type !== 'cover' && page.type !== 'back') {
    const number = document.createElement('span');
    number.className = 'leaf-number';
    number.textContent = String(page.order + 1).padStart(2, '0');
    canvas.append(number);
  }
  leaf.append(canvas);
  return leaf;
}
