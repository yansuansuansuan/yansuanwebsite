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
