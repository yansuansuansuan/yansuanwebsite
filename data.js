import { assertNoSecrets } from './journal/private-data.js';

export const scenery = {
  spring: 'spring',
  summer: 'summer',
  autumn: 'autumn',
  winter: 'winter',
};

export const defaultScene = {
  season: 'auto',
  time: 'auto',
  weather: 'none',
  lamp: 'on',
  life: [],
  festivals: [],
};

export const roomDateKey = (date) => typeof date === 'string' &&
  /^(19\d{2}|20\d{2}|2100)-\d{2}-\d{2}$/.test(date) &&
  new Date(date).toJSON()?.slice(0, 10) === date;

const record = (value) => value && typeof value === 'object' && !Array.isArray(value);
const only = (value, fields) => record(value) && Object.keys(value).every((key) => fields.includes(key));
function requireValue(allowed, message) {
  if (!allowed) throw new Error(message);
}

export function validateRoomIndex(index) {
  requireValue(only(index, ['version', 'dates']) && index.version === 1 &&
    Array.isArray(index.dates) && index.dates.every(roomDateKey) &&
    new Set(index.dates).size === index.dates.length, '房间索引格式无效或日期重复');
  return [...index.dates].sort();
}

export function roomSourceDate(date, today, dates) {
  if (dates.includes(date)) return date;
  if (date >= today) return undefined;
  for (let index = dates.length - 1; index >= 0; index -= 1) {
    if (dates[index] < date) return dates[index];
  }
}

const assetName = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}\.(?:png|webp|jpe?g)$/;
const sourceImage = (name) => typeof name === 'string' && name.split('/').every((segment, i, parts) =>
  i === parts.length - 1 ? assetName.test(segment) : /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(segment));

export function validateRoomSnapshot(snapshot, date, { source = false } = {}) {
  requireValue(roomDateKey(date) && only(snapshot, ['version', 'date', 'title', 'season', 'weather',
    'time', 'lamp', 'landscape', 'life', 'festivals']) && snapshot.version === 1 &&
    snapshot.date === date, '房间快照日期或字段无效');
  assertNoSecrets(snapshot);
  const validImage = source ? sourceImage : (path) => {
    const prefix = `room-media/${date}/`;
    return typeof path === 'string' && path.startsWith(prefix) && assetName.test(path.slice(prefix.length));
  };
  const { title, landscape, life = [], festivals = [] } = snapshot;
  requireValue(title === undefined || (typeof title === 'string' && title.trim() && title.length <= 60), '房间标题无效');
  requireValue(landscape === undefined || validImage(landscape), '窗景路径无效');
  for (const [field, values] of Object.entries({
    season: ['auto', ...Object.keys(scenery)], weather: ['none', 'rain', 'snow'],
    time: ['auto', 'day', 'night'], lamp: ['on', 'off'],
  })) requireValue(snapshot[field] === undefined || values.includes(snapshot[field]), `房间字段 ${field} 无效`);
  const within = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
  for (const items of [life, festivals]) {
    requireValue(Array.isArray(items) && items.length <= 12 && items.every((item) =>
      only(item, ['image', 'x', 'y', 'width', 'rotation', 'opacity']) && validImage(item.image) &&
      within(item.x, 0, 100) && within(item.y, 0, 100) && within(item.width, 1, 100) &&
      (item.rotation === undefined || within(item.rotation, -180, 180)) &&
      (item.opacity === undefined || within(item.opacity, 0, 1))), '摆件的素材、坐标、大小或数量无效');
  }
  return snapshot;
}
