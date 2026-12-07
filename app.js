import { defaultScene, roomSourceDate, scenery, validateRoomIndex, validateRoomSnapshot } from './data.js?v=0.9';
import { mountResidentLife } from './resident-life.js?v=4.2';
import { mountRoomMotion, resolveRoomLighting } from './room-motion.js?v=3.1';
import { mountMusic } from './music.js?v=0.9.5';
import { mountJournal } from './journal/reader.js?v=0.9.10';

import { addDays, calendarCells, formatDate, localDateKey, MIN_YEAR, MAX_YEAR } from './journal/model.js?v=0.6';

const find = (selector) => document.querySelector(selector);
const art = (name) => `assets/scene/${name}.webp`;
const scene = find('#scene');
const liveSettings = {};
let dateSettings = {};
const requestedDate = new URLSearchParams(window.location.search).get('date') ?? '';
const isRoomDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < `${MIN_YEAR}-01-01` || value > `${MAX_YEAR}-12-31`) return false;
  const time = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(time.valueOf()) && time.toISOString().slice(0, 10) === value;
};
let selectedDate = isRoomDate(requestedDate) ? requestedDate : null;
const roomDate = () => selectedDate ?? localDateKey();
let publishedDates = [];
let loadedRoom;
let roomRequest = 0;
let indexRequest = 0;
const lamp = find('.lamp');
const seasonInput = find('#season');
const weatherInput = find('#condition');
const timeInput = find('#time');

function localSeason(month) {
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

const renderedDecor = new WeakMap();

function renderDecor(layer, items) {
  if (renderedDecor.get(layer) === items) return;
  renderedDecor.set(layer, items);
  layer.replaceChildren(...items.map(({ image, x, y, width, rotation = 0, opacity = 1 }) => {
    const element = new Image();
    element.src = image;
    element.alt = '';
    Object.assign(element.style, { left: `${x}%`, top: `${y}%`, width: `${width}%`, transform: `rotate(${rotation}deg)`, opacity });
    return element;
  }));
}

function renderScene() {
  const now = new Date();
  const today = localDateKey(now);
  const date = selectedDate ?? today;
  const source = roomSourceDate(date, today, publishedDates);
  const snapshot = source === loadedRoom?.date ? loadedRoom : undefined;
  const overrides = selectedDate ? dateSettings : liveSettings;
  const settings = { ...defaultScene, ...snapshot, ...overrides };
  // A dated snapshot can set scenery and objects, but cannot lock the live room
  // into night. Explicit user selections still override the automatic clock.
  settings.time = overrides.time ?? 'auto';
  const month = Number(date.slice(5, 7));
  const season = settings.season === 'auto' ? localSeason(month) : settings.season;
  const snowy = settings.weather === 'snow';
  const landscape = find('#landscape');
  const path = settings.landscape ?? art(snowy ? 'winter-snow' : scenery[season]);
  if (landscape.getAttribute('src') !== path) landscape.src = path;
  const autoLighting = resolveRoomLighting(now.getHours(), settings.time);
  const lighting = resolveRoomLighting(now.getHours(), settings.time, overrides.lampTime === autoLighting.time ? overrides.lamp : 'auto');
  scene.dataset.date = date;
  scene.dataset.time = lighting.time;
  scene.dataset.lamp = lighting.lamp;
  lamp.setAttribute('aria-pressed', String(lighting.lamp === 'on'));
  scene.dataset.weather = settings.weather;
  renderWeather(settings.weather);
  renderDecor(find('#life'), settings.life);
  renderDecor(find('#festivals'), settings.festivals);
  seasonInput.value = settings.season;
  weatherInput.value = settings.weather;
  timeInput.value = settings.time;
  find('.calendar-date small').textContent = `${month}月`;
  find('.calendar-date b').textContent = Number(date.slice(8));
  renderRoomDateDetails(date, today, snapshot);
}

function updateSettings(event) {
  if (![seasonInput, weatherInput, timeInput].includes(event.target)) return;
  if (event.target === seasonInput && weatherInput.value === 'snow' && seasonInput.value !== 'winter') {
    weatherInput.value = 'none';
  }
  if (weatherInput.value === 'snow') seasonInput.value = 'winter';
  const overrides = selectedDate ? dateSettings : liveSettings;
  Object.assign(overrides, {
    season: seasonInput.value, time: timeInput.value, weather: weatherInput.value,
  });
  if (event.target !== timeInput) overrides.landscape = undefined;
  renderScene();
}

find('#settings').addEventListener('change', updateSettings);
find('#settings-button').addEventListener('click', () => {
  calendarDialog.close();
  find('#settings').showModal();
});
find('#settings').addEventListener('close', () => find('.calendar').focus());
lamp.addEventListener('click', () => {
  const settings = selectedDate ? dateSettings : liveSettings;
  settings.lampTime = scene.dataset.time;
  settings.lamp = scene.dataset.lamp === 'on' ? 'off' : 'on';
  renderScene();
});
mountMusic(find('.player'), find('#music-dialog'));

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
const dateHeading = find('#room-date-title');
const roomDescription = find('#room-date-description');
const [firstDate, lastDate] = [`${MIN_YEAR}-01-01`, `${MAX_YEAR}-12-31`];
let month = new Date();
let displayedToday;
const previousMonth = find('#month-prev');
const nextMonth = find('#month-next');
mountJournal({ scene, trigger: find('.journal'), getRoomDate: roomDate });

const fullDate = (date) => `${date.slice(0, 4)} 年 ${formatDate(date)}`;

function renderRoomDateDetails(date, today, snapshot) {
  const heading = date === today ? `今天 · ${fullDate(date)}` : fullDate(date);
  if (dateHeading.textContent !== heading) dateHeading.textContent = heading;
  const label = snapshot?.date === date ? '房间快照' : snapshot
    ? `沿用 ${fullDate(snapshot.date)}的房间快照` : '默认房间';
  const description = snapshot?.title ? `${label} · ${snapshot.title}` : label;
  if (roomDescription.textContent !== description) roomDescription.textContent = description;
  find('#calendar-today').disabled = date === today;
  find('#room-prev-day').disabled = date <= firstDate;
  find('#room-next-day').disabled = date >= lastDate;
}

function renderCalendar() {
  const year = month.getFullYear();
  const number = month.getMonth() + 1;
  displayedToday = localDateKey();
  const days = calendarCells(year, number);
  calendarHeading.textContent = `${year} 年 ${number} 月`;
  previousMonth.disabled = year === MIN_YEAR && number === 1;
  nextMonth.disabled = year === MAX_YEAR && number === 12;
  const selected = roomDate();
  const focusDate = calendarBody.contains(document.activeElement) ? document.activeElement.dataset.date : undefined;
  calendarBody.replaceChildren();
  for (let index = 0; index < days.length; index += 7) {
    const row = calendarBody.insertRow();
    for (const date of days.slice(index, index + 7)) {
      const cell = row.insertCell();
      if (!date) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.date = date;
      button.textContent = Number(date.slice(8));
      const published = publishedDates.includes(date);
      button.setAttribute('aria-label', published ? `${fullDate(date)}，有房间快照` : fullDate(date));
      button.setAttribute('aria-pressed', String(date === selected));
      if (date === displayedToday) button.setAttribute('aria-current', 'date');
      if (published) button.classList.add('snapshot-day');
      cell.append(button);
      if (date === focusDate) button.focus({ preventScroll: true });
    }
  }
}

async function readRoomJson(path) {
  const url = new URL(path, document.baseURI);
  url.searchParams.set('t', Date.now());
  const response = await fetch(url, { cache: 'no-store', redirect: 'error' });
  if (!response.ok) throw new Error('房间快照无法读取');
  return response.json();
}

async function loadSelectedRoom() {
  const request = ++roomRequest;
  const date = roomSourceDate(roomDate(), localDateKey(), publishedDates);
  renderScene();
  if (!date) return;
  try {
    const snapshot = validateRoomSnapshot(await readRoomJson(`room-data/days/${date}.json`), date);
    if (request === roomRequest) {
      loadedRoom = snapshot;
      renderScene();
    }
  } catch {
    // Missing or malformed files leave the room at its default or last valid state.
  }
}

async function refreshRooms() {
  const request = ++indexRequest;
  try {
    const dates = validateRoomIndex(await readRoomJson('room-data/index.json'));
    if (request !== indexRequest) return;
    publishedDates = dates;
  } catch {
    return;
  }
  if (calendarDialog.open) renderCalendar();
  await loadSelectedRoom();
}

function selectDate(date) {
  if (date !== roomDate()) dateSettings = {};
  selectedDate = date === localDateKey() ? null : date;
  void loadSelectedRoom();
  if (calendarDialog.open) {
    calendarDialog.close();
    find('.calendar').focus();
  }
}

function openRoomCalendar() {
  renderScene();
  const [year, number] = roomDate().split('-').map(Number);
  month = new Date(year, number - 1, 1);
  renderCalendar();
  calendarDialog.showModal();
  calendarBody.querySelector('[aria-pressed="true"]')?.focus();
  void refreshRooms();
}

find('.calendar').addEventListener('click', openRoomCalendar);
calendarBody.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-date]');
  if (button) selectDate(button.dataset.date);
});
find('#calendar-today').addEventListener('click', () => selectDate(localDateKey()));
for (const [button, offset] of [[find('#room-prev-day'), -1], [find('#room-next-day'), 1]]) {
  button.addEventListener('click', () => selectDate(addDays(roomDate(), offset)));
}
for (const [button, offset] of [[previousMonth, -1], [nextMonth, 1]]) {
  button.addEventListener('click', () => {
    month = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    renderCalendar();
  });
}

mountRoomMotion(scene);
mountResidentLife(scene);
renderScene();
void refreshRooms();
setInterval(() => {
  const changed = scene.dataset.date !== roomDate();
  renderScene();
  if (changed) void refreshRooms();
  if (calendarDialog.open && displayedToday !== localDateKey()) renderCalendar();
}, 30_000);
