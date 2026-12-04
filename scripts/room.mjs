import { createHash } from 'node:crypto';
import { mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateRoomIndex, validateRoomSnapshot } from '../data.js';
import { mimeFor } from '../journal/external-schema.js';
import { checkImage } from '../journal/media.js';

const indexFile = 'room-data/index.json';
const dayFile = (date) => `room-data/days/${date}.json`;
const json = async (path) => JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
const writeJson = async (path, value) => {
  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
  await rename(temporary, path);
};

export async function publishRoom(sourceFile, site = process.cwd()) {
  if (!sourceFile) throw new Error('用法：publish <仓库外的快照.json>');
  const file = await realpath(sourceFile);
  const local = relative(await realpath(site), file);
  if (local !== '..' && !local.startsWith(`..${sep}`) && !isAbsolute(local)) {
    throw new Error('请在仓库外准备房间快照源文件');
  }
  const source = await json(file);
  const { date } = validateRoomSnapshot(source, source?.date, { source: true });
  const dates = validateRoomIndex(await json(join(site, indexFile)));
  const media = new Map();
  async function prepareImage(image) {
    if (!image) return undefined;
    const path = await realpath(resolve(dirname(file), image));
    const local = relative(dirname(file), path);
    if (isAbsolute(local) || local.startsWith(`..${sep}`) || local === '..') throw new Error('房间素材超出源文件目录');
    const bytes = await readFile(path);
    checkImage(bytes, mimeFor(image));
    const digest = createHash('sha256').update(bytes).digest('hex');
    const target = `room-media/${date}/${digest}${extname(image)}`;
    media.set(target, bytes);
    return target;
  }
  const snapshot = { ...source };
  if (snapshot.landscape) snapshot.landscape = await prepareImage(snapshot.landscape);
  for (const layer of ['life', 'festivals']) {
    if (snapshot[layer]) {
      snapshot[layer] = await Promise.all(snapshot[layer].map(async (item) => ({ ...item, image: await prepareImage(item.image) })));
    }
  }
  validateRoomSnapshot(snapshot, date);
  for (const [path, bytes] of media) {
    const destination = join(site, path);
    await mkdir(dirname(destination), { recursive: true });
    try {
      await writeFile(destination, bytes, { flag: 'wx' });
    } catch (error) {
      if (error.code !== 'EEXIST' || !bytes.equals(await readFile(destination))) throw error;
    }
  }
  await writeJson(join(site, dayFile(date)), snapshot);
  await writeJson(join(site, indexFile), { version: 1, dates: [...new Set([...dates, date])].sort() });
  return { date, files: [indexFile, dayFile(date), ...media.keys()] };
}

export async function verifyRooms(site = process.cwd()) {
  const dates = validateRoomIndex(await json(join(site, indexFile)));
  for (const date of dates) {
    const snapshot = validateRoomSnapshot(await json(join(site, dayFile(date))), date);
    const items = [...(snapshot.life ?? []), ...(snapshot.festivals ?? [])];
    const assetPaths = new Set([
      snapshot.landscape, ...items.map(({ image }) => image),
    ].filter(Boolean));
    for (const path of assetPaths) checkImage(await readFile(join(site, path)), mimeFor(path));
  }
  return { snapshots: dates.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [, , command, source] = process.argv;
    if (command !== 'publish' && command !== 'verify') throw new Error('用法：node scripts/room.mjs publish|verify');
    console.log(JSON.stringify(await (command === 'publish' ? publishRoom(source) : verifyRooms())));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
