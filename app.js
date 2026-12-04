import { defaultScene, sampleEntries, scenery } from './data.js';

const find = (selector) => document.querySelector(selector);
const art = (name) => `assets/scene/${name}.webp`;
const scene = find('#scene');
const settings = { ...defaultScene };
const lamp = find('.lamp');
const seasonInput = find('#season');
const weatherInput = find('#condition');
const timeInput = find('#time');

function localSeason(date) {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

function renderWeather(weather) {
  const layer = find('#weather');
  if (layer.dataset.weather === weather) return;
  layer.dataset.weather = weather;
  layer.replaceChildren();
  if (weather === 'none') return;
  for (let index = 0; index < 42; index += 1) {
    const particle = document.createElement('i');
    particle.style.setProperty('--x', `${18 + (index * 39 % 59)}%`);
    particle.style.setProperty('--y', `${index * 17 % 50}%`);
    particle.style.setProperty('--size', `${1 + index % 4}px`);
    particle.style.setProperty('--duration', `${weather === 'snow' ? 6 + index % 7 : .7 + index % 5 / 7}s`);
    particle.style.setProperty('--delay', `-${index * .61}s`);
    layer.append(particle);
  }
}

function renderDecor(layer, items) {
  layer.replaceChildren(...items.map(({ image, x, y, width }) => {
    const element = new Image();
    element.src = art(image);
    element.alt = '';
    Object.assign(element.style, { left: `${x}%`, top: `${y}%`, width: `${width}%` });
    return element;
  }));
}

function renderScene(date = new Date()) {
  const season = settings.season === 'auto' ? localSeason(date) : settings.season;
  const snowy = settings.weather === 'snow';
  const landscape = find('#landscape');
  const path = art(snowy ? 'winter-snow' : scenery[season]);
  if (landscape.getAttribute('src') !== path) landscape.src = path;
  const daylight = date.getHours() >= 6 && date.getHours() < 19;
  scene.dataset.time = settings.time === 'auto' ? (daylight ? 'day' : 'night') : settings.time;
  renderWeather(settings.weather);
  find('.calendar-date small').textContent = `${date.getMonth() + 1}月`;
  find('.calendar-date b').textContent = date.getDate();
}

renderDecor(find('#life'), settings.life);
renderDecor(find('#festivals'), settings.festivals);
scene.dataset.lamp = 'on';
renderScene();
setInterval(() => {
  renderScene();
  if (calendarDialog.open) renderCalendar();
}, 30_000);

function updateSettings(event) {
  if (event.target === seasonInput && weatherInput.value === 'snow' && seasonInput.value !== 'winter') {
    weatherInput.value = 'none';
  }
  if (weatherInput.value === 'snow') seasonInput.value = 'winter';
  Object.assign(settings, { season: seasonInput.value, time: timeInput.value, weather: weatherInput.value });
  renderScene();
}

find('#settings').addEventListener('change', updateSettings);
find('#settings-button').addEventListener('click', () => find('#settings').showModal());
lamp.addEventListener('click', () => {
  const on = scene.dataset.lamp !== 'on';
  scene.dataset.lamp = on ? 'on' : 'off';
  lamp.setAttribute('aria-pressed', String(on));
});
find('.player').addEventListener('click', () => find('#music-dialog').showModal());

// A held touch reveals the same label as hover. A regular tap opens the feature.
for (const button of document.querySelectorAll('.object')) {
  let hold;
  let labelShown = false;
  button.addEventListener('pointerdown', (event) => {
    labelShown = false;
    if (event.pointerType !== 'touch') return;
    hold = setTimeout(() => {
      labelShown = true;
      button.classList.add('touch-label');
    }, 350);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
    button.addEventListener(type, () => {
      clearTimeout(hold);
      setTimeout(() => button.classList.remove('touch-label'), 850);
    });
  }
  button.addEventListener('contextmenu', (event) => {
    if (button.classList.contains('touch-label') || event.pointerType === 'touch') event.preventDefault();
  });
  button.addEventListener('click', (event) => {
    if (!labelShown || event.detail === 0) return;
    event.stopImmediatePropagation();
    labelShown = false;
  }, { capture: true });
}

const calendarDialog = find('#calendar-dialog');
const calendarHeading = find('#month-name');
const calendarBody = find('.month-grid tbody');
let month = new Date();

function renderCalendar() {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const now = new Date();
  const firstColumn = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  calendarHeading.textContent = `${year} 年 ${monthIndex + 1} 月`;
  calendarBody.replaceChildren();
  for (let index = 0; index < firstColumn + lastDay; index += 7) {
    const row = calendarBody.insertRow();
    for (let column = 0; column < 7; column += 1) {
      const cell = row.insertCell();
      const day = index + column - firstColumn + 1;
      if (day < 1 || day > lastDay) continue;
      cell.textContent = day;
      if (day === now.getDate() && year === now.getFullYear() && monthIndex === now.getMonth()) {
        cell.setAttribute('aria-current', 'date');
      }
    }
  }
}

function showCurrentMonth() {
  month = new Date();
  renderCalendar();
}

find('.calendar').addEventListener('click', () => {
  showCurrentMonth();
  calendarDialog.showModal();
});
find('#today').addEventListener('click', showCurrentMonth);
for (const [selector, offset] of [['#month-prev', -1], ['#month-next', 1]]) {
  find(selector).addEventListener('click', () => {
    month = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    renderCalendar();
  });
}

const reader = find('#reader');
const previous = find('#previous');
const next = find('#next');
const rightPage = find('.right-page');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let page = 0;
let opening = false;

function renderEntry() {
  const entry = sampleEntries[page];
  const date = find('#entry-date');
  date.textContent = entry.date.replaceAll('-', ' · ');
  find('#entry-title').textContent = entry.title;
  find('#entry-copy').textContent = entry.text;
  find('#entry-photo').src = art(entry.photo);
  find('#entry-caption').textContent = entry.caption;
  find('#page-number').textContent = `${page + 1} / ${sampleEntries.length}`;
  previous.disabled = page === 0;
  next.disabled = page === sampleEntries.length - 1;
}

function turnPage(offset) {
  const target = page + offset;
  if (target < 0 || target >= sampleEntries.length) return;
  page = target;
  renderEntry();
  if (!reducedMotion.matches) {
    rightPage.getAnimations().forEach((animation) => animation.cancel());
    rightPage.animate([
      { transform: `rotateY(${offset * -32}deg)`, opacity: .62 },
      { transform: 'rotateY(0deg)', opacity: 1 },
    ], { duration: 405, easing: 'ease-out' });
  }
}

find('.journal').addEventListener('click', () => {
  if (opening) return;
  opening = true;
  scene.classList.add('opening');
  setTimeout(() => {
    renderEntry();
    reader.showModal();
    opening = false;
  }, reducedMotion.matches ? 0 : 230);
});
reader.addEventListener('close', () => scene.classList.remove('opening'));
previous.addEventListener('click', () => turnPage(-1));
next.addEventListener('click', () => turnPage(1));
reader.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') turnPage(1);
  if (event.key === 'ArrowLeft') turnPage(-1);
});
