import { validatePacket } from '../../journal/external-schema.js';
import { checkImage } from '../../journal/media.js';
import { mimeFor } from '../../journal/external-schema.js';
import { buildBook } from '../../journal/model.js';
import { emptyProvider } from '../../journal/reader.js';
import { readyPageImages, renderPage } from '../../journal/pages.js';
import { samplePacket } from './packet.js';

const packet = validatePacket(samplePacket, 'source');
const images = new Map();
const provider = {
  ...emptyProvider,
  getRecord: (date) => date === packet.record.date ? packet.record : null,
  getPageLayouts: (id) => id === packet.owner ? packet.pages : [],
  resolveImage(src) {
    if (!src.startsWith('@')) return new URL(src, new URL('../../', import.meta.url)).href;
    if (!images.has(src)) {
      const path = packet.assets[src.slice(1)];
      images.set(src, fetch(path).then(async (response) => {
        if (!response.ok) throw new Error('无法读取样张素材');
        const bytes = new Uint8Array(await response.arrayBuffer());
        const type = mimeFor(path);
        checkImage(bytes, type);
        return URL.createObjectURL(new Blob([bytes], { type }));
      }));
    }
    return images.get(src);
  },
};
const book = buildBook(2026, provider);
const pages = book.pages.filter((page) => page.type === 'day' && page.date === packet.record.date);
const root = document.querySelector('#proofs');
for (const [index, page] of pages.entries()) {
  const leaf = renderPage(page, provider);
  leaf.id = `proof-${index + 1}`;
  root.append(leaf);
}
await Promise.all([readyPageImages(root), document.fonts.ready]);
root.dataset.ready = 'true';
