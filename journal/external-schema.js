import { documentedAnimals, figureFor } from './art-policy.js';
import { assertNoSecrets } from './private-data.js';

export const VERSION = 1;
export const ID = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
export const OPAQUE_ID = /^[0-9a-f]{32}$/;
export const MIME_TYPES = {
  png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml',
};
const PATH = /^(journal-media\/public|assets\/(journal|scene))\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(png|webp|jpe?g|svg)$/;
const MOTIF = ['grid', 'ruled', 'dots', 'grain', 'plain', 'cotton', 'ledger'];
const THEMES = ['linen', 'butter', 'rose', 'sage', 'ink', 'peach', 'mint', 'lavender', 'kraft', 'chapter', 'cover'];
const FRAMES = ['plain', 'round', 'polaroid', 'stamp', 'film', 'torn', 'cutout', 'contact', 'album'];
const SHAPES = ['memo', 'tape', 'clip', 'ticket', 'receipt', 'speech', 'timeline', 'brush', 'write-line', 'deckle', 'washi', 'vellum', 'postage', 'pin', 'stitch'];
const STYLES = ['caption', 'headline', 'title-underline', 'title-outline', 'event-title', 'event-body', 'tag', 'note', 'doodle'];
const BASE_TYPES = ['day', 'week', 'week-note', 'month', 'divider', 'recap', 'annual', 'best', 'notes', 'plan', 'overview', 'year-calendar', 'cover', 'back', 'stickers', 'endpaper'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const COLOR = /^(#[0-9a-fA-F]{3,4}|#[0-9a-fA-F]{6}|#[0-9a-fA-F]{8}|transparent)$/;
const isColor = (value) => typeof value === 'string' && COLOR.test(value);
const LOCAL_PATH = /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(png|webp|jpe?g|svg)$/;

export function invariant(ok, message) {
  if (!ok) throw new Error(message);
}
const object = (value) => value && typeof value === 'object' && !Array.isArray(value);
const string = (value, max = 300) => typeof value === 'string' && value.length <= max;
const numeric = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
export const publicImage = (src) => typeof src === 'string' && PATH.test(src);
export const localImage = (src) => typeof src === 'string' && LOCAL_PATH.test(src);
export const assetToken = (src) => typeof src === 'string' && /^@[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(src);
export const siteStock = (src) => publicImage(src) && src.startsWith('assets/') &&
  !/^assets\/journal\/\d{4}-\d{2}-\d{2}\//.test(src);
export const mimeFor = (name) => MIME_TYPES[name?.split('.').at(-1)];
const isDate = (value) => {
  if (!DATE.test(value)) return false;
  const time = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(time.valueOf()) && time.toISOString().slice(0, 10) === value;
};

function pageRef(value, allowChild) {
  if (!string(value, 120)) return false;
  const [type, key, child, extra] = value.split(':');
  if (!BASE_TYPES.includes(type) || extra || (child !== undefined && (!allowChild || !ID.test(child)))) return false;
  const year = Number(key?.slice(0, 4));
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return false;
  if (['day', 'week', 'week-note'].includes(type)) {
    if (!isDate(key)) return false;
    return type === 'day' || new Date(`${key}T00:00:00Z`).getUTCDay() === 1;
  }
  if (['month', 'recap', 'divider'].includes(type)) return /^\d{4}-(0[1-9]|1[0-2])$/.test(key);
  return /^\d{4}$/.test(key);
}

function validateElements(elements, checkAsset, mini = false, mode = null) {
  invariant(Array.isArray(elements) && elements.length <= (mini ? 35 : 300), 'elements 数量或格式无效');
  const ids = new Set();
  for (const element of elements) {
    invariant(object(element) && ID.test(element.id ?? '') && !ids.has(element.id), '元素 ID 无效或重复');
    ids.add(element.id);
    invariant(['text', 'photo', 'illustration', 'decoration', ...(mini ? [] : ['link'])].includes(element.type), `元素类型无效：${element.id}`);
    invariant(numeric(element.x, -600, 1200) && numeric(element.y, -850, 1700) &&
      numeric(element.width, 1, 1800) && numeric(element.height, 1, 2550), `坐标或尺寸无效：${element.id}`);
    for (const [field, min, max] of [
      ['z', -100, 1000], ['rotation', -3600, 3600], ['opacity', 0, 1],
      ['fontSize', 5, 400], ['letterSpacing', -20, 80], ['lineHeight', .65, 5],
      ['cornerRadius', 0, 500],
    ]) if (element[field] !== undefined) invariant(numeric(element[field], min, max), `元素 ${element.id} 的 ${field} 无效`);
    for (const [field, options] of Object.entries({
      frame: FRAMES, shape: SHAPES, font: ['hand', 'hand-longcang', 'hand-xiaolai', 'sans', 'serif', 'mono', 'editorial'],
      align: ['left', 'center', 'right', 'justify'], direction: ['horizontal-tb', 'vertical-rl', 'vertical-lr'],
      objectFit: ['cover', 'contain', 'fill', 'none', 'scale-down'], className: STYLES,
    })) if (element[field] !== undefined) invariant(options.includes(element[field]), `元素 ${element.id} 的 ${field} 无效`);
    for (const field of ['background', 'color']) if (element[field] !== undefined) invariant(isColor(element[field]), '颜色须为十六进制或 transparent');
    for (const field of ['alt', 'label']) if (element[field] !== undefined) invariant(string(element[field]), '标签太长或格式无效');
    if (element.animal !== undefined) invariant(string(element.animal, 30) && element.animal.trim(), 'animal 无效');
    if (element.content !== undefined) invariant(string(element.content, 10000), '元素文字太长或格式无效');
    if (element.sub !== undefined) invariant(string(element.sub, 1000), '附文太长或格式无效');
    if (element.src !== undefined) checkAsset(element.src);
    if (element.videoSrc !== undefined) invariant(mode === 'ordinary' && !mini && element.type === 'photo' && typeof element.videoSrc === 'string' && /^journal-media\/ordinary\/\d{4}-\d{2}-\d{2}\/[a-zA-Z0-9_-]+\.mp4$/.test(element.videoSrc), '仅普通手帐的照片元素可附本地 MP4');
    if (['photo', 'illustration'].includes(element.type)) invariant(element.src, '图片缺少 src');
    if (element.type === 'link') invariant(pageRef(element.target, true), '链接必须指向手帐内页');
    if (element.weight !== undefined) invariant([300, 400, 500, 600, 700, 800, 900].includes(element.weight), 'weight 无效');
    if (element.objectPosition !== undefined) invariant(/^\d{1,3}% \d{1,3}%$/.test(element.objectPosition), 'objectPosition 须为两个百分比');
    if (element.clip !== undefined) invariant(Array.isArray(element.clip) && element.clip.length >= 3 && element.clip.length <= 50 &&
      element.clip.every((point) => Array.isArray(point) && point.length === 2 && point.every((n) => numeric(n, 0, 100))), 'clip 坐标须为百分比点对');
  }
  return elements.map((element) => Object.fromEntries(Object.entries(element).filter(([key]) =>
    ['id', 'type', 'x', 'y', 'width', 'height', 'z', 'rotation', 'opacity', 'fontSize', 'letterSpacing',
      'lineHeight', 'cornerRadius', 'frame', 'shape', 'font', 'align', 'direction', 'objectFit',
      'className', 'background', 'color', 'alt', 'label', 'content', 'sub', 'src', 'target', 'weight',
      'objectPosition', 'clip', 'animal', 'videoSrc'].includes(key))));
}

export function validatePacket(packet, mode) {
  invariant(object(packet) && packet.version === VERSION && pageRef(packet.owner, true), '数据版本或 owner 无效');
  const { owner } = packet;
  invariant(!owner.split(':')[2] || /^(recap|annual):[^:]+:themes$/.test(owner), '续页应写在 pages 数组');
  invariant(['source', 'ordinary', 'vault'].includes(mode), '手帐发布模式无效');
  assertNoSecrets(packet);
  invariant(packet.pageSize?.width === 600 && packet.pageSize?.height === 850, '画布须为 600×850');
  const assets = packet.assets ?? {};
  invariant(object(assets) && Object.keys(assets).length <= 160, '素材清单无效');
  for (const [name, asset] of Object.entries(assets)) {
    invariant(ID.test(name), '素材别名无效');
    if (mode !== 'vault') invariant(localImage(asset), `本地素材路径无效：${name}`);
    else if (mode === 'vault') invariant(object(asset) && OPAQUE_ID.test(asset.id ?? '') &&
      Object.values(MIME_TYPES).includes(asset.mime), `加密素材引用无效：${name}`);
  }
  const checkAsset = (src) => invariant(
    (assetToken(src) && Object.hasOwn(assets, src.slice(1))) || siteStock(src), `素材引用无效：${src}`,
  );
  const layouts = packet.pages ?? packet.pageLayouts?.[owner];
  invariant(Array.isArray(layouts) && layouts.length > 0 && layouts.length <= 60, 'pages 必须包含 1 至 60 页');
  const context = packet.record?.animalContext ?? [];
  invariant(Array.isArray(context) && context.length <= 15 && context.every((entry) =>
    object(entry) && string(entry.name, 30) && entry.name.trim() &&
      ((string(entry.mention, 30) && entry.mention.trim() && entry.photo === undefined) ||
      (assetToken(entry.photo) && entry.mention === undefined))), 'animalContext 证据格式无效');
  for (const { photo } of context) if (photo !== undefined) checkAsset(photo);
  const photos = new Set(layouts.flatMap((page) => Array.isArray(page?.elements) ? page.elements
    .filter((element) => element?.type === 'photo')
    .map(({ src }) => src) : []));
  const allowedAnimals = documentedAnimals(context, packet.record, photos);
  function allowFigure(src, animal) {
    // Ordinary pages permit explicitly authored decorative figures, but not borrowed room layers.
    if (mode === 'ordinary') return !figureFor(src, undefined);
    const figure = figureFor(src, animal);
    const allowed = !figure || allowedAnimals.has(figure);
    if (mode === 'source') invariant(allowed, '插画使用了人物或动物，缺少当天内容证据或属于房间专用素材');
    return allowed;
  }
  const filterFigures = (elements) => elements.filter((element) => allowFigure(element.src, element.animal));
  const ids = new Set();
  const pages = layouts.map((page, index) => {
    invariant(object(page) && string(page.title) && page.title.trim(), '缺少页面标题');
    if (index) {
      invariant(ID.test(page.id ?? '') && !ids.has(page.id), '续页必须有唯一稳定 ID');
      ids.add(page.id);
    }
    const templateId = page.templateId ?? 'free';
    invariant(['free', 'recap-themes', ...BASE_TYPES].includes(templateId), '模板无效');
    if (templateId !== 'free') {
      const expected = owner.endsWith(':themes') ? 'recap-themes' : owner.split(':')[0];
      invariant(templateId === expected, '模板须和页面类别一致');
    }
    if (page.theme !== undefined) invariant(THEMES.includes(page.theme), 'theme 无效');
    if (page.paper !== undefined) invariant(MOTIF.includes(page.paper), 'paper 无效');
    if (page.background !== undefined) checkAsset(page.background);
    if (page.backgroundFit !== undefined) invariant(['cover', 'contain', 'fill'].includes(page.backgroundFit), 'backgroundFit 无效');
    if (page.pageNumber !== undefined) invariant(typeof page.pageNumber === 'boolean', 'pageNumber 须为布尔值');
    const palette = page.palette ?? {};
    invariant(object(palette) && Object.entries(palette).every(([key, color]) =>
      ['sheet', 'ink', 'accent', 'line-art', 'tape', 'tab'].includes(key) && isColor(color)), 'palette 无效');
    return {
      id: page.id, title: page.title, templateId, theme: page.theme, paper: page.paper,
      palette, background: allowFigure(page.background) ? page.background : undefined, backgroundFit: page.backgroundFit,
      pageNumber: page.pageNumber ?? templateId !== 'free',
      elements: filterFigures(validateElements(page.elements, checkAsset, false, mode)),
      visibility: 'private', generation: 'authored',
    };
  });

  let record;
  if (owner.startsWith('day:')) {
    invariant(object(packet.record) && packet.record.date === owner.slice(4), 'record.date 必须与 owner 相同');
    const { id, date, title, small, calendar, events = [], fictional } = packet.record;
    invariant(ID.test(id ?? '') && string(title) && (small === undefined || string(small)) && Array.isArray(events) && events.length <= 200,
      '记录 ID、标题或事件清单无效');
    for (const event of events) {
      invariant(object(event) && ['time', 'title', 'topic', 'highlight'].every((key) => event[key] === undefined || string(event[key])) &&
        string(event.body, 30000), '事件字段无效');
      if (event.src !== undefined) checkAsset(event.src);
    }
    if (calendar !== undefined) {
      invariant(object(calendar) && (calendar.caption === undefined || string(calendar.caption)), '月历文案无效');
      if (calendar.background !== undefined) invariant(isColor(calendar.background), '月历背景色无效');
      if (calendar.src !== undefined) checkAsset(calendar.src);
      if (calendar.media !== undefined) {
        invariant(Array.isArray(calendar.media) && calendar.media.length <= 4, '月历最多 4 张小图');
        for (const item of calendar.media) {
          invariant(object(item) && (item.alt === undefined || string(item.alt)) && (item.frame === undefined || FRAMES.includes(item.frame)), '月历小图格式无效');
          checkAsset(item.src);
          if (item.animal !== undefined) invariant(string(item.animal, 30) && item.animal.trim(), '月历素材 animal 无效');
        }
      }
      if (calendar.elements !== undefined) validateElements(calendar.elements, checkAsset, true);
    }
    if (packet.record.coverImage !== undefined) checkAsset(packet.record.coverImage);
    const { weather, mood, coverImage, expenses, spend } = packet.record;
    record = { id, date, title, small, weather, mood, coverImage: allowFigure(coverImage) ? coverImage : undefined, expenses: expenses ?? spend,
      events: events.map((event) => ({ ...event, topic: event.topic ?? '其他' })), fictional, animalContext: context,
      calendar: calendar && {
        caption: calendar.caption, src: allowFigure(calendar.src) ? calendar.src : undefined,
        media: calendar.media?.filter((item) => allowFigure(item.src, item.animal)), background: calendar.background,
        elements: calendar.elements && filterFigures(validateElements(calendar.elements, checkAsset, true)),
      },
      visibility: pages[0].visibility,
    };
  } else {
    invariant(packet.record === undefined, 'record 仅用于日记；总结直接使用 pages');
  }
  return { version: VERSION, owner, pageSize: { width: 600, height: 850 }, record, pages, assets };
}

// A deliberately small SVG subset. Portable, static illustrations need no
// scripts, links, stylesheet, network references, entities or foreign content.
const SVG_TAGS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'defs', 'linearGradient', 'radialGradient', 'stop', 'title', 'desc']);
const SVG_ATTRS = new Set(('xmlns viewBox version width height x y cx cy r rx ry x1 x2 y1 y2 d points fill stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray opacity fill-opacity stroke-opacity fill-rule transform id offset stop-color stop-opacity gradientUnits gradientTransform preserveAspectRatio').split(' '));
export function validateSvg(source) {
  const svg = source.trim();
  invariant(/^<svg\b[^>]*>[\s\S]*<\/svg>$/.test(svg) && !/[&]|<!|<\?/.test(svg), 'SVG 格式无效或包含实体、声明');
  const stack = [];
  for (const match of svg.matchAll(/<([^<>]*)>/g)) {
    const body = match[1];
    const tag = body.match(/^\/?([a-zA-Z][\w-]*)(?=\s|\/|$)/)?.[1];
    invariant(SVG_TAGS.has(tag), `SVG 标签不允许：${tag}`);
    if (body.startsWith('/')) {
      invariant(body === `/${tag}` && stack.pop() === tag, 'SVG 标签未配对');
      continue;
    }
    const tail = body.slice(tag.length).replace(/\/$/, '').trim();
    let cursor = tail;
    while (cursor) {
      const attr = /^([\w-]+)\s*=\s*("([^"]*)"|'([^']*)')(?:\s+|$)/.exec(cursor);
      invariant(attr && SVG_ATTRS.has(attr[1]), 'SVG 属性不允许或格式无效');
      const value = attr[3] ?? attr[4];
      invariant(!/url\s*\(/i.test(value) || /^(fill|stroke)$/.test(attr[1]) && /^url\(#[\w-]+\)$/.test(value), 'SVG 不允许外部引用');
      invariant(attr[1] !== 'xmlns' || value === 'http://www.w3.org/2000/svg', 'SVG 命名空间无效');
      cursor = cursor.slice(attr[0].length);
    }
    if (!body.endsWith('/')) stack.push(tag);
  }
  invariant(!stack.length && !svg.replace(/<[^<>]*>/g, '').includes('<'), 'SVG 结构无效');
}

