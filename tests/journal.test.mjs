import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addDays, buildBook, calendarCells, dayId, monthId, spreadStart,
  weekStart, yearForPage, yearId, yearWeeks,
} from '../journal/model.js';
import { pageLayout } from '../journal/pages.js';
import { sampleProvider } from '../journal/sample.js';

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
  for (const [id, count] of [[yearId('overview', 2026), 12], [monthId('month', 2026, 5), 31], ['week:2026-05-18', 7]]) {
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
