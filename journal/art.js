import { image } from './elements.js';

// Only context-neutral materials are available to automatic templates.
// Character art stays as files, not in this selectable default registry.
export const stickers = Object.freeze({
  bun: { src: 'assets/journal/bun-cutout.webp', label: '面包剪贴' },
  arrow: { src: 'assets/journal/stickers/arrow.svg', label: '' },
  rain: { src: 'assets/journal/stickers/rain.svg', label: '' },
  stars: { src: 'assets/journal/stickers/stars.svg', label: '' },
});

export const sticker = (id, key, x, y, width, height, style = {}) =>
  ({ ...image(id, x, y, width, height, stickers[key].src, {
    frame: 'cutout', alt: stickers[key].label, z: 4, ...style,
  }), type: 'illustration' });

// Each row supplies the illustrated chapter, paper, ink, accent and tab colors.
const chapters = [
  ['雪信', 'snow', '#eef2f8', '#30394d', '#4d638d', '#c4d2e9'],
  ['莓果邮局', 'berry', '#fae4e8', '#532e44', '#963955', '#edb2c4'],
  ['纸鸢', 'kite', '#eae9f6', '#473850', '#684d89', '#cfc2e9'],
  ['春雨茶会', 'umbrella', '#e3efed', '#294541', '#3e706c', '#a8d1ca'],
  ['五月花摊', 'flower', '#f8eed4', '#4a3c32', '#a04d56', '#f1b9ac'],
  ['青柠汽水', 'soda', '#eef2d8', '#3f4828', '#576b32', '#d7e39d'],
  ['海风来信', 'sail', '#e2edf7', '#294662', '#376d95', '#a5c9e9'],
  ['桃子冰', 'peach', '#fae7d8', '#53382e', '#a64f38', '#f4bb9b'],
  ['秋日书桌', 'book', '#e9eee0', '#344439', '#4d6a48', '#bdcea8'],
  ['栗子散步', 'acorn', '#f5e4d5', '#52392d', '#925337', '#cfa984'],
  ['小小放映厅', 'moon', '#302f47', '#f7ecda', '#f4cd93', '#c4afdb'],
  ['暖灯时刻', 'lantern', '#f5e6e2', '#533538', '#a24946', '#de9c99'],
];

export function monthTheme(month) {
  const [name, motif, sheet, ink, accent, tab] = chapters[month - 1];
  return { name, motif: `assets/journal/stickers/${motif}.svg`, sheet, ink, accent, tab };
}
