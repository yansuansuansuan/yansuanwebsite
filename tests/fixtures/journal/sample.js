import { composeDaily } from './daily-layout.js';
import { publishedAt, sampleRecords } from './entries.js';

export const covers = {
  2025: { cloth: '#873f55', dark: '#4b263c', trim: '#eacaa9', title: '写给旧时光' },
  2026: { cloth: '#35446c', dark: '#252a49', trim: '#ecd59d', title: '把日子折好' },
  2027: { cloth: '#556347', dark: '#333d2b', trim: '#eddbad', title: '日常慢慢来' },
};

const layouts = new Map([...sampleRecords].map(([date, record], index) => [
  date,
  composeDaily(record, index).map((layout) => ({
    ...layout,
    createdAt: publishedAt, updatedAt: publishedAt,
    visibility: 'public-sanitized', generation: 'authored',
  })),
]));

export const sampleProvider = {
  audience: 'public-sanitized',
  getRecord: (date) => sampleRecords.get(date) ?? null,
  getPageLayouts: (id) => id.startsWith('day:') ? layouts.get(id.slice(4)) ?? [] : [],
  getCover: (year) => covers[year] ?? (year % 2 === 0 ? covers[2027] : covers[2025]),
};
