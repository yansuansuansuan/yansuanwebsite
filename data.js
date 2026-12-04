export const scenery = {
  spring: 'spring',
  summer: 'summer',
  autumn: 'autumn',
  winter: 'winter',
};

// The preview supplies demo conditions. A future weather source can map its
// data to the same fields without coupling network requests to scene rendering.
export const defaultScene = {
  season: 'auto',
  time: 'auto',
  weather: 'none',
  life: [],
  festivals: [],
};

export const sampleEntries = [
  {
    date: '2026-03-21',
    title: '春天从窗边来',
    text: '早上给窗边的植物浇了水。风吹过时，枝头的花轻轻晃了一下。给自己泡一杯茶，听玄凤在地毯上走来走去。',
    photo: 'spring',
    caption: '花开的时候 · 示例手帐',
  },
  {
    date: '2026-09-26',
    title: '捡一片秋天',
    text: '散步时在湖边捡到一片枫叶，红得像晒过的橘子皮。把它夹进手帐，再挑一首轻轻的歌，陪这个下午慢慢过去。',
    photo: 'autumn',
    caption: '湖畔的枫叶 · 示例手帐',
  },
  {
    date: '2026-12-04',
    title: '窗边的暖光',
    text: '傍晚把落地灯打开，房间像被裹进一条软毯子里。翻到手帐最后一页，留下一行字：今天也有值得收藏的小事。',
    photo: 'winter',
    caption: '冬日余晖 · 示例手帐',
  },
];
