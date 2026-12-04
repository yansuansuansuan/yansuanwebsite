// These room illustrations remain available for the already approved room.
export const ARCHIVED_FIGURES = Object.freeze({
  'assets/scene/bird.webp': '鸟',
  'assets/scene/girl.webp': '人物插画',
});

export function figureFor(asset, authoredAnimal) {
  return Object.hasOwn(ARCHIVED_FIGURES, asset) ? ARCHIVED_FIGURES[asset] : authoredAnimal;
}

const names = {
  '鸟': /鸟|鹦鹉|玄凤|雀|燕子|鸽|乌鸦|喜鹊|鹤/,
  '猫': /猫|小猫|猫咪|狸花/,
  '狗': /犬|狗|小狗|柯基|柴犬/,
  '兔': /兔/,
  '熊': /熊/,
};

export function documentedAnimals(context = [], record = {}, authoredPhotos = new Set()) {
  const events = Array.isArray(record?.events) ? record.events : [];
  const prose = [record?.title, record?.small, ...events.flatMap((event) =>
    [event?.title, event?.body, event?.highlight])].filter((value) => typeof value === 'string').join('\n');
  const supported = context.filter(({ name, mention, photo }) => {
    if (name === '人物插画') return false;
    if (photo) return authoredPhotos.has(photo);
    if (!mention || !prose.includes(mention)) return false;
    return Object.hasOwn(names, name) ? names[name].test(mention) : mention.includes(name);
  });
  return new Set(supported.map(({ name }) => name));
}
