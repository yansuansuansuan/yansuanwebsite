export const photo = (name) => `assets/journal/${name}.webp`;

export const text = (id, x, y, width, height, content, style = {}) =>
  ({ id, type: 'text', x, y, width, height, content, z: 2, ...style });

export const image = (id, x, y, width, height, src, style = {}) =>
  ({ id, type: 'photo', x, y, width, height, src, z: 1, ...style });

export const decor = (id, x, y, width, height, style = {}) =>
  ({ id, type: 'decoration', x, y, width, height, z: 3, ...style });

export const link = (id, x, y, width, height, target, content, style = {}) =>
  ({ id, type: 'link', x, y, width, height, target, content, z: 2, ...style });


// Rotate every item around a shared logical pivot. Use for a paper + its
// handwriting, stamps, or ruled lines, so their local offsets remain intact.
export function rotateCollage(items, angle, pivot) {
  if (!Number.isFinite(angle) || !Number.isFinite(pivot?.x) || !Number.isFinite(pivot?.y)) {
    throw new TypeError('rotateCollage requires a finite angle and pivot');
  }
  const rad = angle * Math.PI / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  return items.map(item => {
    const cx = item.x + item.width / 2 - pivot.x;
    const cy = item.y + item.height / 2 - pivot.y;
    return { ...item,
      x: pivot.x + cx * cos - cy * sin - item.width / 2,
      y: pivot.y + cx * sin + cy * cos - item.height / 2,
      rotation: (item.rotation ?? 0) + angle,
    };
  });
}
