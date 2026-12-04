import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { roomSourceDate, validateRoomIndex, validateRoomSnapshot } from '../data.js';
import { publishRoom, verifyRooms } from '../scripts/room.mjs';

const today = '2026-12-04';
const published = ['2026-11-24', '2026-11-30', '2026-12-01', '2026-12-03'];

test('room history resolves exact or nearest older snapshots and uses default when none apply', () => {
  assert.equal(roomSourceDate('2026-11-30', today, published), '2026-11-30');
  assert.equal(roomSourceDate('2026-12-02', today, published), '2026-12-01');
  for (const date of ['2026-11-23', today, '2026-12-05']) assert.equal(roomSourceDate(date, today, published), undefined);
  assert.throws(() => validateRoomIndex({ version: 1, dates: ['2025-02-29'] }), /索引/);
  assert.throws(() => validateRoomIndex({ version: 1, dates: [today, today] }), /重复/);
});

test('room packets refuse unknown fields, other dates, offsite assets and path traversal', () => {
  const room = { version: 1, date: today };
  assert.throws(() => validateRoomSnapshot({ ...room, fictional: true }, today), /字段/);
  assert.throws(() => validateRoomSnapshot(room, '2026-12-03'), /日期/);
  assert.throws(() => validateRoomSnapshot({ ...room, landscape: 'https://example.com/snow.webp' }, today), /窗景/);
  assert.throws(() => validateRoomSnapshot({ ...room, landscape: '../snow.webp' }, today, { source: true }), /窗景/);
  assert.throws(() => validateRoomSnapshot({ ...room, landscape: 'room-media/2026-12-03/snow.webp' }, today), /窗景/);
});

test('publish and republish a room independently using fixture media and an empty site index', async (context) => {
  const root = await mkdtemp(join(tmpdir(), 'yansuan-room-test-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  const site = join(root, 'site');
  const source = join(root, 'snapshot.json');
  await mkdir(join(site, 'room-data'), { recursive: true });
  await writeFile(join(site, 'room-data/index.json'), '{"version":1,"dates":[]}');
  await copyFile(new URL('./fixtures/room/media/room-tea.webp', import.meta.url), join(root, 'tea.webp'));
  const snapshot = { version: 1, date: today, weather: 'rain', lamp: 'off', time: 'night',
    life: [{ image: 'tea.webp', x: 86, y: 42, width: 6 }] };
  await writeFile(source, JSON.stringify(snapshot));
  const first = await publishRoom(source, site);
  assert.equal(first.date, today);
  assert(first.files.some((name) => new RegExp(`^room-media/${today}/[a-f0-9]{64}\\.webp$`).test(name)));
  await writeFile(source, JSON.stringify({ ...snapshot, lamp: 'on' }));
  assert.deepEqual(await publishRoom(source, site), first);
  assert.equal(JSON.parse(await readFile(join(site, `room-data/days/${today}.json`), 'utf8')).lamp, 'on');
  assert.deepEqual(await verifyRooms(site), { snapshots: 1 });
  assert.deepEqual(JSON.parse(await readFile(join(site, 'room-data/index.json'), 'utf8')).dates, [today]);
});

test('production index references valid snapshots and deployment excludes fixtures', async () => {
  const index = JSON.parse(await readFile(new URL('../room-data/index.json', import.meta.url)));
  const dates = validateRoomIndex(index);
  assert.equal((await verifyRooms(new URL('../', import.meta.url).pathname)).snapshots, dates.length);
  assert.match(await readFile(new URL('../_config.yml', import.meta.url), 'utf8'), /  - tests/);
});
