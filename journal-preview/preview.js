import { validatePacket } from '../journal/external-schema.js?v=0.9.7';
import { checkImage } from '../journal/media.js';
import { mimeFor } from '../journal/external-schema.js?v=0.9.7';
import { buildBook } from '../journal/model.js';
import { emptyProvider } from '../journal/reader.js';
import { readyPageImages, renderPage } from '../journal/pages.js';
import { samplePacket } from './packet.js?v=2';

const packet = validatePacket(samplePacket, 'source');
const images = new Map();
const provider = {
  ...emptyProvider,
  getRecord: (date) => date === packet.record.date ? packet.record : null,
  getPageLayouts: (id) => id === packet.owner ? packet.pages : [],
  resolveImage(src) {
    if (!src.startsWith('@')) return new URL(src, new URL('../', import.meta.url)).href;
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
let fontLoaded = false;
await Promise.all([readyPageImages(root), document.fonts.load('24px "Journal Xiaolai"', '今天的手帐').then(fonts => {
  fontLoaded = fonts.length > 0 && fonts.every(font => font.status === 'loaded');
}).catch(() => {})]);
await document.fonts.ready;
root.dataset.ready = 'true';
const status = document.querySelector('#proof-status');
function verify() {
  const broken = [...root.querySelectorAll('img')].filter(img => img.dataset.assetError || !img.complete || !img.naturalWidth);
  const overflow = [...root.querySelectorAll('.element-text')].filter(el => el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2);
  status.textContent = broken.length || overflow.length
    ? '渲染检查：' + broken.length + ' 张图片异常，' + overflow.length + ' 处文字超出书写框。'
    : '渲染检查：图片已载入，文字未超出书写框。六种购买素材已参与排版，两页均为虚构样张。';
  status.textContent += fontLoaded ? ' 小赖字体已加载。' : ' 小赖字体未成功加载，正在使用备用字体。';
  status.dataset.result = broken.length || overflow.length || !fontLoaded ? 'issues' : 'pass';
  console.info('Preview inspection', {broken: broken.map(x => x.alt), overflow: overflow.map(x => x.dataset.elementId)});
}
verify();
const observer = new ResizeObserver(verify);
observer.observe(root);
