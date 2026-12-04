// Reproducible, explicit font acquisition. Run from a trusted checkout with Node 22+.
// Does not alter HTML, CSS, journal data, or Git refs.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const target = new URL('../assets/journal/Xiaolai-Regular.ttf', import.meta.url);
const folder = new URL('../assets/journal/', import.meta.url);
const tmp = new URL('../assets/journal/.Xiaolai-Regular.ttf.tmp', import.meta.url);
const source = 'https://github.com/lxgw/kose-font/releases/download/v3.126/Xiaolai-Regular.ttf';
const expectedSize = 22220806;
const expectedHash = 'e2f68daf0e72777a8cf58bc83de1b98634b251e537ddbfca24b0ae50d1802da2';
const verify = bytes => bytes.length === expectedSize &&
  createHash('sha256').update(bytes).digest('hex') === expectedHash &&
  bytes.readUInt32BE(0) === 0x00010000;

await mkdir(folder, { recursive: true });
let existing;
try { existing = await readFile(target); } catch (err) { if (err.code !== 'ENOENT') throw err; }
if (existing && verify(existing)) {
  console.log('Xiaolai v3.126 already verified:', fileURLToPath(target));
} else {
  const response = await fetch(source, { signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw new Error('Font download HTTP ' + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!verify(bytes)) throw new Error('Font size, SHA-256 or TTF header verification failed');
  try {
    await writeFile(tmp, bytes, { flag: 'wx' });
    await rename(tmp, target);
  } finally { await rm(tmp, { force: true }); }
  console.log('Xiaolai v3.126 verified:', fileURLToPath(target));
}
console.log('OFL license: assets/journal/OFL-Xiaolai.txt');
console.log('Font acquired only. Integrate CSS/schema and verify rendering before committing.');
