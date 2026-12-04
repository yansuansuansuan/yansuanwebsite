import { invariant, validateSvg } from './external-schema.js';

export const MEDIA_LIMIT = 16 * 1024 * 1024;
export function checkImage(data, mime) {
  invariant(data.length && data.length <= MEDIA_LIMIT, '图片为空或超过 16 MiB');
  const signature = (offset, size) => String.fromCharCode(...data.subarray(offset, offset + size));
  const correct = {
    'image/png': () => signature(0, 8) === '\x89PNG\r\n\x1a\n',
    'image/jpeg': () => data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff,
    'image/webp': () => signature(0, 4) === 'RIFF' && signature(8, 4) === 'WEBP',
    'image/svg+xml': () => { validateSvg(new TextDecoder('utf-8', { fatal: true }).decode(data)); return true; },
  };
  invariant(correct[mime]?.(), '素材内容与图片类型不匹配');
}
