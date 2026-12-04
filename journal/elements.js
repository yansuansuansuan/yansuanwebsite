export const photo = (name) => `assets/journal/${name}.webp`;

export const text = (id, x, y, width, height, content, style = {}) =>
  ({ id, type: 'text', x, y, width, height, content, z: 2, ...style });

export const image = (id, x, y, width, height, src, style = {}) =>
  ({ id, type: 'photo', x, y, width, height, src, z: 1, ...style });

export const decor = (id, x, y, width, height, style = {}) =>
  ({ id, type: 'decoration', x, y, width, height, z: 3, ...style });

export const link = (id, x, y, width, height, target, content, style = {}) =>
  ({ id, type: 'link', x, y, width, height, target, content, z: 2, ...style });
