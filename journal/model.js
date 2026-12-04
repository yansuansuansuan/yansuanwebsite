export const PAGE_SIZE = Object.freeze({ width: 600, height: 850 });
export const SCHEMA_VERSION = 1;
export const SAMPLE_YEAR = 2026;
export const SAMPLE_DATE = '2026-05-18';
export const MIN_YEAR = 1900;
export const MAX_YEAR = 2100;
export const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
export const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export const dayId = (date) => `day:${date}`;
export const monthId = (type, year, month) => `${type}:${year}-${String(month).padStart(2, '0')}`;
export const yearId = (type, year) => `${type}:${year}`;
export const dateKey = (date) => date.toISOString().slice(0, 10);
export const fromKey = (date) => new Date(`${date}T00:00:00Z`);
export const localDateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const shortDate = (date) => date.slice(5).replace('-', '.');
export const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

export function addDays(date, count) {
  const result = fromKey(date);
  result.setUTCDate(result.getUTCDate() + count);
  return dateKey(result);
}

export function weekStart(date) {
  return addDays(date, -((fromKey(date).getUTCDay() + 6) % 7));
}

export function monthDates(year, month) {
  return Array.from({ length: daysInMonth(year, month) }, (_, day) =>
    dateKey(new Date(Date.UTC(year, month - 1, day + 1))));
}

export const weekDates = (start) => Array.from({ length: 7 }, (_, index) => addDays(start, index));

export function calendarCells(year, month) {
  const dates = monthDates(year, month);
  const offset = (fromKey(dates[0]).getUTCDay() + 6) % 7;
  return Array.from({ length: Math.ceil((offset + dates.length) / 7) * 7 }, (_, index) => dates[index - offset] ?? null);
}

export function yearWeeks(year) {
  const first = weekStart(`${year}-01-01`);
  const starts = [];
  for (let start = first; addDays(start, 6).startsWith(`${year}-`); start = addDays(start, 7)) {
    starts.push(start);
  }
  return starts;
}

export const weekLabel = (start) => `${shortDate(start)} — ${shortDate(addDays(start, 6))}`;

export function formatDate(date) {
  const value = fromKey(date);
  return `${value.getUTCMonth() + 1} 月 ${value.getUTCDate()} 日 · 星期${WEEKDAYS[value.getUTCDay()]}`;
}

function pageMetadata(props) {
  const { id, type, year, month = null, date = null, week = date && weekStart(date),
    recordIds = [], relatedIds = [], theme = 'linen', paper = 'plain',
    elements = [], templateId = null, palette, background, backgroundFit, pageNumber, createdAt = null, updatedAt = null, visibility = 'private',
    generation = 'empty', editState = 'original', title, section = 1 } = props;
  return {
    schemaVersion: SCHEMA_VERSION, id, type, title, year, month, date, week, section,
    size: PAGE_SIZE, theme, paper, templateId, palette, background, backgroundFit, pageNumber, sourceRecordIds: recordIds, relatedPageIds: relatedIds,
    elements, createdAt, updatedAt, visibility, generation, editState,
  };
}

// A provider delivers only reader-safe snapshots. Private originals never pass
// through this interface on GitHub Pages. Extension IDs stay stable across edits.
export function buildBook(year, provider) {
  const pages = [];
  const records = (dates) => dates.map((date) => provider.getRecord(date)).filter(Boolean);
  const add = (props) => {
    const saved = provider.getPageLayouts?.(props.id) ?? [];
    const sections = saved.length ? saved : [null];
    sections.forEach((layout, index) => {
      const metadata = pageMetadata({
        ...layout, ...props, year,
        id: index ? `${props.id}:${layout.id}` : props.id,
        title: layout?.title ?? props.title,
        section: index + 1,
        generation: layout?.generation ?? (props.recordIds?.length ? 'derived' : 'empty'),
        visibility: layout?.visibility ?? (props.recordIds?.length ? provider.audience : undefined),
      });
      pages.push({ ...metadata, order: pages.length });
    });
  };
  add({ id: yearId('cover', year), type: 'cover', title: `${year} 年手帐封面` });
  add({ id: yearId('endpaper', year), type: 'endpaper', title: '扉页', relatedIds: [yearId('overview', year)] });
  const annualDates = Array.from({ length: 12 }, (_, index) => monthDates(year, index + 1)).flat();
  const annualRecords = records(annualDates);
  const recordIds = (entries) => entries.map(({ id }) => id);
  const dateLinks = (entries) => entries.map(({ date }) => dayId(date));
  const yearMonths = Array.from({ length: 12 }, (_, index) => monthId('month', year, index + 1));
  const frontMatter = [['year-calendar', '年历总览'], ['plan', '年度计划与愿望'], ['stickers', '贴纸索引']];
  add({ id: yearId('overview', year), type: 'overview', title: '插画目录',
    relatedIds: [...yearMonths, ...['year-calendar', 'plan', 'annual', 'notes'].map((type) => yearId(type, year))] });
  for (const [type, title] of frontMatter) add({ id: yearId(type, year), type, title });
  for (let month = 1; month <= 12; month += 1) {
    const dates = monthDates(year, month);
    const monthRecords = records(dates);
    add({ id: monthId('divider', year, month), type: 'divider', month, title: `${month} 月分隔页`,
      relatedIds: [monthId('month', year, month)] });
    add({ id: monthId('month', year, month), type: 'month', month, title: `${month} 月月历`,
      recordIds: recordIds(monthRecords), relatedIds: dates.map(dayId) });
    for (const date of dates) {
      const record = provider.getRecord(date);
      add({ id: dayId(date), type: 'day', month, date, title: formatDate(date), recordIds: record ? [record.id] : [],
        relatedIds: [monthId('month', year, month), `week:${weekStart(date)}`] });
      if (fromKey(date).getUTCDay() !== 0) continue;
      const start = weekStart(date);
      const datesOfWeek = weekDates(start);
      const weekRecords = records(datesOfWeek);
      add({ id: `week:${start}`, type: 'week', month, date, week: start, title: `周总结 · ${weekLabel(start)}`,
        recordIds: recordIds(weekRecords), relatedIds: datesOfWeek.map(dayId) });
      add({ id: `week-note:${start}`, type: 'week-note', month, date, week: start, title: `周记录 · ${weekLabel(start)}`,
        relatedIds: [`week:${start}`, ...datesOfWeek.map(dayId)] });
    }
    add({ id: monthId('recap', year, month), type: 'recap', month, title: `${month} 月回顾`,
      recordIds: recordIds(monthRecords), relatedIds: dateLinks(monthRecords) });
    if (monthRecords.some((record) => record.events?.length) || provider.getPageLayouts?.(`${monthId('recap', year, month)}:themes`)?.length) add({
      id: `${monthId('recap', year, month)}:themes`, type: 'recap-themes', month, title: `${month} 月 · 生活主题`,
      recordIds: recordIds(monthRecords), relatedIds: dateLinks(monthRecords),
    });
  }
  add({ id: yearId('annual', year), type: 'annual', title: '年度总结', recordIds: recordIds(annualRecords), relatedIds: [...yearMonths, ...dateLinks(annualRecords)] });
  if (annualRecords.some((record) => record.events?.length) || provider.getPageLayouts?.(`${yearId('annual', year)}:themes`)?.length) add({
    id: `${yearId('annual', year)}:themes`, type: 'recap-themes', title: '这一年的生活主题',
    recordIds: recordIds(annualRecords), relatedIds: dateLinks(annualRecords),
  });
  add({ id: yearId('best', year), type: 'best', title: '年度最佳回忆', recordIds: recordIds(annualRecords), relatedIds: dateLinks(annualRecords) });
  add({ id: yearId('notes', year), type: 'notes', title: '自由笔记' });
  add({ id: yearId('back', year), type: 'back', title: '封底' });
  return { pages, byId: new Map(pages.map((page, index) => [page.id, index])) };
}

export function yearForPage(id) {
  if (typeof id !== 'string' || !id.includes(':')) return NaN;
  const [type, value] = id.split(':');
  const isWeek = type === 'week' || type === 'week-note';
  if (isWeek && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  if (isWeek && !Number.isFinite(fromKey(value).getTime())) return NaN;
  return Number((isWeek ? addDays(value, 6) : value).slice(0, 4));
}

export function spreadStart(index, lastIndex, layout) {
  if (layout === 'single' || index === 0 || index === lastIndex) return index;
  return index % 2 === 0 ? index - 1 : index;
}
