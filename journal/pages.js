import { pageLayout } from './templates.js?v=0.9.7';
export { pageLayout };

function assignAsset(img, src, provider) {
  const resolved = provider.resolveImage?.(src) ?? src;
  // Waitable for printing. Async encrypted images never receive an untrusted URL.
  if (typeof resolved === 'string') img.src = resolved;
  else img.assetReady = resolved.then((url) => { img.src = url; }).catch(() => {
    img.dataset.assetError = 'true';
    img.alt ||= '素材暂不可用';
  });
}

export async function readyPageImages(root) {
  await Promise.allSettled([...root.querySelectorAll('img')].map(async (img) => {
    await img.assetReady;
    if (img.src) await img.decode();
  }));
}

// CSS z-index accepts only integers, while authored z values can be fractional.
function elementsFor(elements, provider) {
  const ranks = new Map([...new Set(elements.map(({ z = 1 }) => z))]
    .sort((a, b) => a - b).map((value, index) => [value, index + 1]));
  return elements.map((element) => elementNode(element, provider, ranks.get(element.z ?? 1)));
}

function elementNode(element, provider, layer) {
  const { type, content, src, media, mini, alt, target, variant, sub, label, shape, frame, font, className,
    fontSize, align, rotation = 0, x, y, width, height, colorIndex, lineHeight,
    color, background, weight, direction, objectPosition, locked, opacity, letterSpacing, clip, objectFit, cornerRadius } = element;
  const block = document.createElement(type === 'link' ? 'button' : 'div');
  block.className = ['canvas-element', `element-${type}`, variant, frame && `frame-${frame}`,
    font && `font-${font}`, shape && `shape-${shape}`, className].filter(Boolean).join(' ');
  block.dataset.elementId = element.id;
  block.dataset.z = element.z ?? 1;
  if (locked) block.dataset.locked = 'true';
  for (const [name, value] of Object.entries({
    x, y, w: width, h: height, rotation: `${rotation}deg`, layer,
  })) block.style.setProperty(`--${name}`, value);
  if (opacity !== undefined) block.style.opacity = opacity;
  if (letterSpacing !== undefined) block.style.letterSpacing = `calc(${letterSpacing} * 100cqw / 600)`;
  if (cornerRadius !== undefined) block.style.borderRadius = `calc(${cornerRadius} * 100cqw / 600)`;
  if (fontSize) block.style.setProperty('--font-size', fontSize);
  if (lineHeight) block.style.lineHeight = lineHeight;
  if (align) block.style.textAlign = align;
  if (color) block.style.color = color;
  if (background) block.style.backgroundColor = background;
  if (weight) block.style.fontWeight = weight;
  if (direction) block.style.writingMode = direction;
  if (colorIndex !== undefined) block.dataset.color = colorIndex;
  const polygon = clip && `polygon(${clip.map(([px, py]) => `${px}% ${py}%`).join(', ')})`;
  if (polygon && !src) block.style.clipPath = polygon;
  if (type === 'link') {
    block.type = 'button';
    block.dataset.jump = target;
    if (label) block.setAttribute('aria-label', label);
    const title = document.createElement('span');
    title.className = 'canvas-link-title';
    title.textContent = content;
    block.append(title);
    if (sub) {
      const caption = document.createElement('small');
      caption.textContent = sub;
      block.append(caption);
    }
  } else if (content) {
    block.textContent = content;
  }
  if (element.videoSrc && type === 'photo' && provider.audience === 'public-sanitized') {
    const video = document.createElement('video');
    video.className = 'journal-inline-video';
    video.src = element.videoSrc;
    video.poster = provider.resolveImage?.(src) ?? src;
    video.controls = true; video.playsInline = true; video.muted = true; video.preload = 'metadata';
    video.setAttribute('aria-label', alt || '手帐视频');
    video.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;background:#382d26;border-radius:4px;';
    for (const event of ['pointerdown','pointerup','click','keydown']) video.addEventListener(event, e=>e.stopPropagation());
    block.prepend(video);
  } else if (src) {
    const asset = document.createElement('img');
    assignAsset(asset, src, provider);
    asset.alt = alt ?? '';
    asset.draggable = false;
    if (objectPosition) asset.style.objectPosition = objectPosition;
    if (objectFit) asset.style.objectFit = objectFit;
    else if (type === 'photo') asset.style.objectFit = frame === 'round' ? 'cover' : 'contain';
    if (polygon) asset.style.clipPath = polygon;
    if (cornerRadius !== undefined) asset.style.borderRadius = 'inherit';
    block.prepend(asset);
  }
  if (media?.length) {
    const collage = document.createElement('span');
    collage.className = 'cell-collage';
    for (const item of media) {
      const asset = document.createElement('img');
      assignAsset(asset, item.src, provider);
      asset.alt = item.alt ?? '';
      asset.draggable = false;
      if (item.frame) asset.className = `cell-image-${item.frame}`;
      collage.append(asset);
    }
    block.prepend(collage);
  }
  if (mini?.length) {
    const miniature = document.createElement('span');
    miniature.className = 'cell-miniature';
    miniature.setAttribute('aria-hidden', 'true');
    miniature.append(...elementsFor(mini, provider));
    block.prepend(miniature);
  }
  if (type === 'decoration') block.setAttribute('aria-hidden', 'true');
  return block;
}

export function renderPage(page, provider) {
  const leaf = document.createElement('article');
  leaf.className = 'journal-leaf';
  if (!page) {
    leaf.setAttribute('aria-hidden', 'true');
    return leaf;
  }
  const layout = pageLayout(page, provider);
  leaf.dataset.pageId = page.id;
  leaf.dataset.kind = page.type;
  leaf.setAttribute('aria-label', page.title);
  const canvas = document.createElement('div');
  canvas.className = 'journal-canvas';
  canvas.dataset.templateId = layout.templateId;
  canvas.dataset.theme = layout.theme;
  canvas.dataset.paper = layout.paper;
  if (layout.palette) {
    for (const [key, value] of Object.entries(layout.palette)) {
      canvas.style.setProperty(`--${key === 'ink' ? 'page-ink' : key}`, value);
    }
  }
  if (layout.cover) {
    canvas.style.setProperty('--cover-cloth', layout.cover.cloth);
    canvas.style.setProperty('--cover-dark', layout.cover.dark);
    canvas.style.setProperty('--cover-trim', layout.cover.trim);
  }
  if (layout.background) {
    const img = document.createElement('img');
    img.className = 'dot-page-background';
    img.alt = '';
    img.style.objectFit = layout.backgroundFit ?? 'cover';
    assignAsset(img, layout.background, provider);
    canvas.append(img);
  }
  canvas.append(...elementsFor(layout.elements, provider));
  if ((page.pageNumber ?? layout.templateId !== 'free') && page.type !== 'cover' && page.type !== 'back') {
    const number = document.createElement('span');
    number.className = 'leaf-number';
    number.textContent = String(page.order + 1).padStart(2, '0');
    canvas.append(number);
  }
  leaf.append(canvas);
  return leaf;
}

