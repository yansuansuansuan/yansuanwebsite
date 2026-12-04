import { pageLayout } from './templates.js?v=0.4';
export { pageLayout };

function elementNode(element) {
  const { type, content, src, media, alt, target, variant, sub, label, shape, frame, font, className,
    fontSize, align, rotation = 0, z = 1, x, y, width, height, colorIndex, lineHeight,
    color, background, weight, direction, objectPosition, locked } = element;
  const block = document.createElement(type === 'link' ? 'button' : 'div');
  block.className = ['canvas-element', `element-${type}`, variant, frame && `frame-${frame}`,
    font && `font-${font}`, shape && `shape-${shape}`, className].filter(Boolean).join(' ');
  block.dataset.elementId = element.id;
  if (locked) block.dataset.locked = 'true';
  for (const [name, value] of Object.entries({
    x, y, w: width, h: height, rotation: `${rotation}deg`, layer: z,
  })) block.style.setProperty(`--${name}`, value);
  if (fontSize) block.style.setProperty('--font-size', fontSize);
  if (lineHeight) block.style.lineHeight = lineHeight;
  if (align) block.style.textAlign = align;
  if (color) block.style.color = color;
  if (background) block.style.backgroundColor = background;
  if (weight) block.style.fontWeight = weight;
  if (direction) block.style.writingMode = direction;
  if (colorIndex !== undefined) block.dataset.color = colorIndex;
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
  if (src) {
    const asset = document.createElement('img');
    asset.src = src;
    asset.alt = alt ?? '';
    asset.draggable = false;
    if (objectPosition) asset.style.objectPosition = objectPosition;
    block.prepend(asset);
  }
  if (media?.length) {
    const collage = document.createElement('span');
    collage.className = 'cell-collage';
    for (const item of media) {
      const asset = document.createElement('img');
      asset.src = item.src;
      asset.alt = item.alt ?? '';
      asset.draggable = false;
      if (item.frame) asset.className = `cell-image-${item.frame}`;
      collage.append(asset);
    }
    block.prepend(collage);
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
  canvas.append(...layout.elements.map(elementNode));
  if (page.type !== 'cover' && page.type !== 'back') {
    const number = document.createElement('span');
    number.className = 'leaf-number';
    number.textContent = String(page.order + 1).padStart(2, '0');
    canvas.append(number);
  }
  leaf.append(canvas);
  return leaf;
}
