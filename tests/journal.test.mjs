import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addDays, buildBook, calendarCells, dayId, monthId, PAGE_SIZE, spreadStart,
  weekStart, yearForPage, yearId, yearWeeks,
} from '../journal/model.js';
import { pageLayout } from '../journal/pages.js';
import { sampleProvider } from './fixtures/journal/sample.js';

test('each calendar date owns a stable base page, including leap days and empty dates', () => {
  for (const [year, expected] of [[1900, 365], [2024, 366], [2026, 365], [2000, 366]]) {
    const book = buildBook(year, sampleProvider);
    const days = book.pages.filter((page) => page.type === 'day' && page.section === 1);
    assert.equal(days.length, expected);
    assert.equal(book.byId.size, book.pages.length);
    assert.equal(days[0].date, `${year}-01-01`);
    assert.equal(days.at(-1).date, `${year}-12-31`);
    assert.equal(book.byId.has(dayId(`${year}-02-29`)), expected === 366);
    for (const day of days) {
      assert.equal(day.date, addDays(days[0].date, days.indexOf(day)));
    }
    assert.equal(days[0].visibility, 'private');
  }
});

test('week summaries appear only after Sunday, even across a month or year boundary', () => {
  const book2025 = buildBook(2025, sampleProvider);
  const book2026 = buildBook(2026, sampleProvider);
  const crossing = 'week:2025-12-29';
  assert.equal(weekStart('2026-01-01'), '2025-12-29');
  assert.equal(yearForPage(crossing), 2026);
  assert(!book2025.byId.has(crossing));
  const summary = book2026.pages[book2026.byId.get(crossing)];
  assert.equal(summary.relatedPageIds.length, 7);
  assert(summary.relatedPageIds.includes(dayId('2025-12-29')));
  assert(summary.relatedPageIds.includes(dayId('2026-01-04')));
  assert.equal(book2026.pages[summary.order - 1].id, dayId('2026-01-04'));
  const may = book2026.pages[book2026.byId.get('week:2026-04-27')];
  assert.equal(may.month, 5);
  assert.equal(book2026.pages[may.order - 1].date, '2026-05-03');
  assert.deepEqual(book2026.pages.filter(({ type }) => type === 'week').map(({ week }) => week), yearWeeks(2026));
});

test('overview, month and week elements link to applicable pages', () => {
  const { pages, byId } = buildBook(2026, sampleProvider);
  for (const [id, count] of [[yearId('overview', 2026), 16], [monthId('month', 2026, 5), 31], ['week:2026-05-18', 7]]) {
    const view = pageLayout(pages[byId.get(id)], sampleProvider);
    const links = view.elements.filter(({ type }) => type === 'link');
    assert.equal(links.length, count);
    assert(links.every(({ target }) => byId.has(target)));
  }
  const cells = calendarCells(2026, 5);
  assert.equal(cells[4], '2026-05-01');
  assert.equal(cells.at(-1), '2026-05-31');
});

test('sample records preserve record IDs, page styles and stable extensions', () => {
  const { pages, byId } = buildBook(2026, sampleProvider);
  const dates = Array.from({ length: 7 }, (_, day) => addDays('2026-05-18', day));
  const layouts = dates.map((date) => pages[byId.get(dayId(date))]);
  assert.equal(new Set(layouts.map((page) => page.theme)).size, 7);
  assert(layouts.every((page) => page.elements.length && page.sourceRecordIds.length && page.visibility === 'public-sanitized'));
  assert.equal(pages[byId.get('day:2026-05-23:contact-sheet')].section, 2);
  assert.equal(pages[byId.get('day:2026-05-23:contact-sheet') - 1].id, dayId('2026-05-23'));
  assert.equal(spreadStart(4, 10, 'double'), 3);
  assert.equal(spreadStart(4, 10, 'single'), 4);
  assert.equal(spreadStart(10, 10, 'double'), 10);
});

test('templates are reusable, and every monthly surface uses one chapter palette', () => {
  const year = 2028;
  const { pages, byId } = buildBook(year, sampleProvider);
  const render = (id) => pageLayout(pages[byId.get(id)], sampleProvider);
  const tabs = new Set();
  for (let month = 1; month <= 12; month += 1) {
    const calendar = render(monthId('month', year, month));
    const divider = render(monthId('divider', year, month));
    const week = pages.find((page) => page.type === 'week' && page.month === month);
    assert.deepEqual(calendar.palette, divider.palette);
    assert.deepEqual(calendar.palette, render(week.id).palette);
    tabs.add(calendar.palette.tab);
  }
  assert.equal(tabs.size, 12);
  for (const type of ['year-calendar', 'plan', 'stickers', 'notes', 'annual', 'best']) assert(render(yearId(type, year)).elements.length);
  const customLayout = pageLayout({ type: 'day', templateId: 'custom', elements: [{ id: 'authored' }] }, {
    getTemplate: () => () => ({ theme: 'rose', paper: 'dots', elements: [{ id: 'base' }] }),
  });
  assert.deepEqual(customLayout.elements.map(({ id }) => id), ['base', 'authored']);
});

test('fictional sample layouts vary by content and support pages with no photos', () => {
  const { pages, byId } = buildBook(2026, sampleProvider);
  const days = Array.from({ length: 7 }, (_, day) => pages[byId.get(dayId(addDays('2026-05-18', day)))]);
  const photos = days.map(({ elements }) => elements.filter(({ type }) => type === 'photo').length);
  assert.deepEqual(photos, [2, 3, 2, 0, 5, 2, 2]);
  assert(days.every(({ date, elements }) =>
    sampleProvider.getRecord(date).fictional && elements.some(({ content }) => content?.includes('虚构示例'))));
});

test('tall pages preserve each event across stable automatic continuations', () => {
  assert.deepEqual(PAGE_SIZE, { width: 600, height: 850 });
  const { pages, byId } = buildBook(2026, sampleProvider);
  for (let offset = 0; offset < 7; offset += 1) {
    const date = addDays('2026-05-18', offset);
    const record = sampleProvider.getRecord(date);
    const dayPages = pages.filter((page) => page.date === date && page.type === 'day');
    const body = dayPages.flatMap((page) => page.elements.filter((element) => element.sourceEvent));
    assert(record.events.length >= 4);
    assert(record.events.map(({ body }) => body).join('').length >= 200);
    assert.deepEqual(dayPages[0].size, PAGE_SIZE);
    for (const event of record.events) {
      assert.equal(body.filter((element) => element.sourceEvent === event.time)
        .map((element) => element.content).join('').replaceAll('\n', ''), event.body.replaceAll('\n', ''));
    }
  }
  const travel = pages.filter((page) => page.date === '2026-05-23' && page.type === 'day');
  assert(travel.length > 2);
  assert(byId.has('day:2026-05-23:contact-sheet'));
});

test('calendar collage and review sections draw from dated events', () => {
  const { pages, byId } = buildBook(2026, sampleProvider);
  const render = (id) => pageLayout(pages[byId.get(id)], sampleProvider);
  const calendar = render('month:2026-05');
  assert.equal(calendar.elements.find((cell) => cell.target === 'day:2026-05-19').media.length, 2);
  const week = render('week:2026-05-18');
  assert(week.elements.filter((item) => item.type === 'link').every((item) => item.sub.includes('\n')));
  for (const id of ['recap:2026-05:themes', 'annual:2026:themes']) {
    const layout = render(id);
    assert(layout.elements.filter((item) => item.type === 'link').length >= 6);
    assert(layout.elements.filter((item) => item.type === 'link').every((item) => byId.has(item.target)));
  }
});

test('every built-in template stays free of automatic characters', () => {
  const empty = { getRecord: () => null, getCover: () => ({ title: '空白样本' }) };
  for (const page of buildBook(2026, empty).pages) {
    for (const element of pageLayout(page, empty).elements) {
      assert(!/assets\/scene\/(girl|bird)\.webp/.test(element.src ?? ''), page.id);
    }
  }
});

test('an explicit free page ignores template hooks and same-id authored items replace template defaults', () => {
  const supplied = [{ id: 'title', content: '作者的字' }];
  const passed = pageLayout({ templateId: 'free', elements: supplied }, {
    getTemplate: () => () => ({ elements: [{ id: 'unsolicited' }] }),
  });
  assert.deepEqual(passed.elements, supplied);
  const fixed = pageLayout({ templateId: 'notes', type: 'notes', year: 2026, elements: supplied }, {});
  assert.deepEqual(fixed.elements.filter(({ id }) => id === 'title'), supplied);
});

test('each week has one summary after all Sunday continuations before the next Monday', () => {
  const sunday = 'day:2026-12-06';
  const summaries = new Map([
    [sunday, [{ title: 'Sunday' }, { id: 'evening', title: 'Sunday evening' }]],
    ['week:2026-11-30', [{ title: 'Weekly PLOG' }]],
    ['week-note:2026-11-30', [{ title: 'Legacy duplicate' }]],
  ]);
  const book = buildBook(2026, { ...sampleProvider, getPageLayouts: id => summaries.get(id) ?? [] });
  const index = book.byId.get(sunday);
  assert.deepEqual(book.pages.slice(index, index + 4).map(page => page.id),
    [sunday, sunday + ':evening', 'week:2026-11-30', 'day:2026-12-07']);
  assert.equal(book.pages.some(page => page.type === 'week-note'), false);
});
