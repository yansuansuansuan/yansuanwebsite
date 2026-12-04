import { defaultScene, scenery } from './data.js';
import { emptyProvider, mountJournal } from './journal/reader.js?v=0.4-first-day1';
import { loadFirstDay } from './journal/first-day-provider.js?v=1';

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

const firstDay = await loadFirstDay(emptyProvider);
const journalRoute = new URLSearchParams(location.search).get('journal');
const initialPage = firstDay.date && (journalRoute === firstDay.date ? 'day:' + firstDay.date :
  journalRoute === firstDay.date.slice(0, 7) ? 'month:' + journalRoute : null);
mountJournal({ scene, trigger: find('.journal'), provider: firstDay.provider, initialPage });
