import { buildBook, dayId, localDateKey, MAX_YEAR, MIN_YEAR, monthId,
  spreadStart, weekLabel, weekStart, yearForPage, yearId, yearWeeks } from './model.js?v=0.6';
import { readyPageImages, renderPage } from './pages.js?v=video1';
import { createJournalProvider, openVault, openPlain, readJournalConfig } from './external.js?v=video1';
import { monthTheme } from './art.js?v=0.4';
// Core templates and empty calendar pages are shared by both data sources.
const coverStyles = {
  2025: { cloth: '#873f55', dark: '#4b263c', trim: '#eacaa9', title: '写给旧时光' },
  2026: { cloth: '#35446c', dark: '#252a49', trim: '#ecd59d', title: '把日子折好' },
  2027: { cloth: '#556347', dark: '#333d2b', trim: '#eddbad', title: '日常慢慢来' },
};
export const emptyProvider = {
  audience: 'private',
  getRecord: () => null,
  getPageLayouts: () => [],
  getCover: (year) => coverStyles[year] ?? (year % 2 === 0 ? coverStyles[2027] : coverStyles[2025]),
};

const storageKey = 'yansuan-journal:reader:v1';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 740px)');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function savedPage() {
  try {
    const id = localStorage.getItem(storageKey);
    // Only a local page ID is saved, never a note, photo, or vault content.
    return id && !id.startsWith('cover:') ? id : null;
  } catch {
    return null;
  }
}

function savePosition(id) {
  try {
    localStorage.setItem(storageKey, id);
  } catch {
    // Reading still works when a browser blocks storage.
  }
}

function validYear(year) {
  return Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR;
}

export function mountJournal({ scene, trigger, getRoomDate = localDateKey, openArchive = false, publishedList = null }) {
  const byId = (id) => document.getElementById(id);
  const reader = byId('reader');
  const directory = byId('journal-index');
  const viewport = byId('book-viewport');
  const stage = byId('book-stage');
  const bound = byId('bound-book');
  const leaves = byId('leaves');
  const coverOpen = document.createElement('button');
  coverOpen.type = 'button';
  coverOpen.className = 'cover-open-button';
  coverOpen.setAttribute('aria-label', '翻开手帐到上次阅读位置');
  coverOpen.hidden = true;
  coverOpen.innerHTML = '<span>轻触封面 · 翻开手帐</span>';
  bound.append(coverOpen);
  let latestPublished = [];
  const tabs = byId('month-tabs');
  const previous = byId('previous');
  const next = byId('next');
  const edgeBack = byId('edge-back');
  const edgeForward = byId('edge-forward');
  const yearField = byId('index-year');
  const monthField = byId('index-month');
  const dayField = byId('index-date');
  const weekField = byId('index-week');

  const access = byId('journal-access');
  const accessTitle = byId('journal-access-title');
  const unlock = byId('journal-unlock');
  const passwordInput = byId('journal-password');
  const accessMessage = byId('journal-access-message');
  const printRoot = byId('journal-print');
  let provider = emptyProvider;
  let vaultPending = false;
  let vaultEmpty = false;
  let privatePosition;
  let year = Number(localDateKey().slice(0, 4));
  let book = buildBook(year, provider);
  let selected = book.byId.get(dayId(localDateKey())) ?? 0;
  let viewPreference = 'auto';
  let zoom = false;
  let opening = false;
  let closing = false;
  let dragging;
  let sheet;
  let flapping = false;
  let motionVersion = 0;
  let suppressClickUntil = 0;
  let previousSession;

  const view = () => viewPreference === 'auto' ? (narrow.matches ? 'single' : 'double') : viewPreference;
  const last = () => book.pages.length - 1;
  const openAt = () => spreadStart(selected, last(), view());
  const isSpread = (index) => view() === 'double' && index > 0 && index < last();
  function nextPosition(dir) {
    const index = openAt();
    if (dir > 0) {
      if (index === last()) return null;
      return Math.min(last(), index + (isSpread(index) ? 2 : 1));
    }
    if (index === 0) return null;
    return spreadStart(index - 1, last(), view());
  }

  function cancelMotion() {
    motionVersion += 1;
    sheet?.remove();
    sheet = null;
    flapping = false;
    dragging = null;
    leaves.inert = false;
  }

  for (let month = 1; month <= 12; month += 1) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = String(month);
    tab.dataset.month = month;
    tab.setAttribute('aria-label', `${month} 月月历`);
    tabs.append(tab);
    monthField.add(new Option(`${month} 月`, String(month)));
  }

  function render() {
    const index = openAt();
    const spread = isSpread(index);
    const current = book.pages[selected];
    const displaying = spread ? [book.pages[index], index + 1 < last() ? book.pages[index + 1] : null] : [current];
    const hadFocus = leaves.contains(document.activeElement);
    reader.dataset.layout = spread ? 'double' : 'single';
    reader.dataset.mode = view();
    reader.dataset.zoom = String(zoom);
    viewport.tabIndex = zoom ? 0 : -1;
    bound.dataset.cover = ['cover', 'back'].includes(current.type) ? current.type : 'open';
    coverOpen.hidden = current.type !== 'cover';
    if (coverOpen.hidden && document.activeElement === coverOpen) next.focus({ preventScroll: true });
    leaves.replaceChildren(...displaying.map((page) => renderPage(page, provider)));
    if (hadFocus) byId('reader-index').focus({ preventScroll: true });
    byId('book-name').textContent = `${year} 年手帐`;
    byId('book-section').textContent = vaultPending
      ? '等待启用私人手帐'
      : vaultEmpty ? '尚未发布日记 · ' + current.title
        : current.title;
    const layout = byId('reader-layout');
    layout.textContent = view() === 'double' ? '双页' : '单页';
    layout.setAttribute('aria-label', view() === 'double' ? '切换为单页' : '切换为双页');
    const zoomButton = byId('reader-zoom');
    zoomButton.setAttribute('aria-pressed', String(zoom));
    zoomButton.setAttribute('aria-label', zoom ? '恢复适合大小' : '放大页面');
    zoomButton.querySelector('span').textContent = zoom ? '适合' : '放大';
    byId('page-number').textContent = current.type === 'cover' ? '封面' : spread
      ? `${index + 1}–${Math.min(index + 2, last())} / ${book.pages.length}`
      : `${index + 1} / ${book.pages.length}`;
    for (const button of [previous, edgeBack]) button.disabled = nextPosition(-1) === null;
    for (const button of [next, edgeForward]) button.disabled = nextPosition(1) === null;
    for (const tab of tabs.children) {
      const month = Number(tab.dataset.month);
      const { name, tab: color } = monthTheme(month);
      tab.title = name;
      tab.style.setProperty('--tab-color', color);
      tab.dataset.jump = monthId('month', year, month);
      if (month === current.month) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    }
    const progress = index / last();
    bound.style.setProperty('--left-stack', `${2 + progress * 12}px`);
    bound.style.setProperty('--right-stack', `${2 + (1 - progress) * 12}px`);
    bound.style.setProperty('--binding', provider.getCover(year).dark);
  }

  function jump(id) {
    const destination = yearForPage(id);
    if (!validYear(destination)) return false;
    const targetBook = destination === year ? book : buildBook(destination, provider);
    if (!targetBook.byId.has(id)) return false;
    cancelMotion();
    year = destination;
    book = targetBook;
    selected = book.byId.get(id);
    if (directory.open) directory.close();
    render();
    rememberPosition(id);
    viewport.scrollTo(0, 0);
    return true;
  }

  function makeSheet(direction, target) {
    const spread = isSpread(openAt()) && isSpread(target);
    const frontIndex = spread && direction > 0 ? openAt() + 1 : (spread ? openAt() : selected);
    const reverseIndex = spread && direction < 0 ? target + 1 : target;
    const front = renderPage(frontIndex < last() || !spread ? book.pages[frontIndex] : null, provider);
    const rear = renderPage(reverseIndex < last() || !spread ? book.pages[reverseIndex] : null, provider);
    front.classList.add('turn-face', 'turn-front');
    rear.classList.add('turn-face', 'turn-rear');
    const layer = document.createElement('div');
    layer.className = 'turn-sheet';
    layer.dataset.direction = direction > 0 ? 'forward' : 'back';
    layer.inert = true;
    layer.setAttribute('aria-hidden', 'true');
    layer.append(front, rear);
    bound.append(layer);
    leaves.inert = true;
    if (spread) {
      const beneath = direction > 0 ? target + 1 : target;
      const currentFace = direction > 0 ? leaves.lastElementChild : leaves.firstElementChild;
      currentFace.replaceWith(renderPage(beneath < last() ? book.pages[beneath] : null, provider));
    } else if (!isSpread(openAt()) && !isSpread(target)) {
      leaves.replaceChildren(renderPage(book.pages[target], provider));
    }

    return layer;
  }

  function tilt(progress) {
    sheet.style.setProperty('--turn', `${progress * (sheet.dataset.direction === 'forward' ? -172 : 172)}deg`);
    sheet.style.setProperty('--curl', String(Math.sin(progress * Math.PI)));
  }

  async function finishTurn(direction, commit, progress = 0, destination = null) {
    const target = destination ?? nextPosition(direction);
    if (target === null || flapping || closing || opening) return;
    if (reduceMotion.matches) {
      if (commit) {
        selected = target;
        render();
        rememberPosition(book.pages[selected].id);
      }
      return;
    }
    flapping = true;
    const version = ++motionVersion;
    if (!sheet) {
      sheet = makeSheet(direction, target);
      tilt(progress);
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (motionVersion !== version) return;
    sheet.classList.add('turn-settle');
    tilt(commit ? 1 : 0);
    await wait(395);
    if (motionVersion !== version) return;
    leaves.inert = false;
    if (commit) {
      selected = target;
      rememberPosition(book.pages[selected].id);
    }
    cancelMotion();
    render();
  }

  function rememberPosition(id) {
    if (typeof id !== 'string' || id.startsWith('cover:')) return;
    // Just the last-read page key, on this browser; this does not expose any private contents.
    previousSession = id;
    if (provider.private) privatePosition = id;
    savePosition(id);
  }

  function askForPassword(config) {
    accessTitle.textContent = '解锁私人手帐';
    unlock.hidden = false;
    accessMessage.textContent = '在本机输入手帐密码。';
    access.showModal();
    passwordInput.focus();
    return new Promise((resolve) => {
      const submit = unlock.querySelector('button');
      async function unlockSession(event) {
        event.preventDefault();
        if (submit.disabled) return;
        submit.disabled = true;
        accessMessage.textContent = '正在读取并解密手帐…';
        const password = passwordInput.value;
        passwordInput.value = '';
        try {
          const result = await openVault(config, password);
          if (!access.open) return;
          removeListeners();
          access.close();
          resolve(result);
        } catch {
          if (access.open) {
            accessMessage.textContent = '解锁失败。请检查密码，或稍后重试最新发布的数据。';
            passwordInput.focus();
          }
        } finally {
          submit.disabled = false;
        }
      }
      function removeListeners() {
        unlock.removeEventListener('submit', unlockSession);
        access.removeEventListener('close', cancel);
        passwordInput.value = '';
      }
      function cancel() {
        removeListeners();
        resolve(null);
      }
      unlock.addEventListener('submit', unlockSession);
      access.addEventListener('close', cancel);
    });
  }

  function discardSession() {
    cancelMotion();
    leaves.replaceChildren();
    printRoot.replaceChildren();
    bound.querySelector('.opening-cover')?.remove();
    byId('book-section').textContent = '';
    provider.dispose?.();
    provider = emptyProvider;
    vaultEmpty = false;
    book = buildBook(year, provider);
  }

  let returnFocus = trigger;

  async function openReader(initialPage = null, opener = trigger) {
    if (opening || closing || reader.open) return;
    returnFocus = opener;
    opening = true;
    let published=[];
    try {
      const config = await readJournalConfig();
      if (config.mode === 'plain') {
        const session = await openPlain();
        provider = createJournalProvider(emptyProvider, session.packets);
        vaultPending = false;
        published=session.packets.map(packet=>packet.owner).filter(x=>/^(?:day|week):\d{4}-\d{2}-\d{2}$/.test(x)).sort((a,b)=>b.slice(-10).localeCompare(a.slice(-10)));
        vaultEmpty = session.packets.length === 0;
      } else if (config.mode === 'vault') {
        const session = await askForPassword(config);
        if (!session) {
          opening = false;
          return;
        }
        provider = createJournalProvider(emptyProvider, session.packets, session);
        vaultPending = false;
        published=session.packets.map(packet=>packet.owner).filter(x=>/^(?:day|week):\d{4}-\d{2}-\d{2}$/.test(x)).sort((a,b)=>b.slice(-10).localeCompare(a.slice(-10)));
        vaultEmpty = session.packets.length === 0;
      } else {
        provider = emptyProvider;
        vaultPending = true;
        vaultEmpty = false;
      }
    } catch {
      accessTitle.textContent = '暂时无法打开手帐';
      unlock.hidden = true;
      accessMessage.textContent = '手帐文件无法读取或格式有误。请稍后重试。';
      access.showModal();
      opening = false;
      return;
    }
    const today = localDateKey();
    if(publishedList){
      const buttons=published.map(id=>{
        const b=document.createElement('button')
        b.type='button';b.className='index-button';
        b.textContent=id.slice(-10)+(id.startsWith('week:')?' · 周总结':'')
        b.addEventListener('click',()=>jump(id))
        return b
      })
      publishedList.replaceChildren(...buttons)
      publishedList.parentElement.hidden=!buttons.length
    }
    latestPublished = published;
    if(openArchive)initialPage=published.find(x=>x.startsWith('day:'))||initialPage;
    year = validYear(yearForPage(initialPage)) ? yearForPage(initialPage) : Number(today.slice(0, 4));
    book = buildBook(year, provider);
    selected = book.byId.get(initialPage) ?? book.byId.get(dayId(today)) ?? 0;
    previousSession = privatePosition || savedPage();
    if (book.pages[selected].type !== 'cover') rememberPosition(book.pages[selected].id);
    const rect = scene.getBoundingClientRect();
    const journalRect = trigger.getBoundingClientRect();
    scene.style.transformOrigin = `${journalRect.x + journalRect.width / 2 - rect.x}px ${journalRect.y + journalRect.height / 2 - rect.y}px`;
    scene.classList.add('opening');
    if (!reduceMotion.matches) await wait(230);
    if (!opening) return;
    // Prior reading position remains available in the directory.
    render();
    reader.dataset.transition = 'enter';
    reader.showModal();
    reader.scrollTo(0, 0);
    viewport.scrollTo(0, 0);
    if (book.pages[selected].type !== 'cover') {
      const openingCover = renderPage(book.pages[0], provider);
      openingCover.classList.add('opening-cover');
      openingCover.setAttribute('aria-hidden', 'true');
      openingCover.inert = true;
      bound.append(openingCover);
      if (!reduceMotion.matches) await wait(720);
      if (openingCover.isConnected) openingCover.remove();
    }
    if (!closing) delete reader.dataset.transition;
    opening = false;
    if(openArchive&&!closing&&reader.open)openDirectory();
  }
  
  async function closeReader() {
    if (closing || !reader.open) return;
    closing = true;
    cancelMotion();
    reader.dataset.transition = 'exit';
    scene.classList.remove('opening');
    if (!reduceMotion.matches) await wait(300);
    reader.close();
    if(publishedList){publishedList.replaceChildren();publishedList.parentElement.hidden=true}
    discardSession();
    delete reader.dataset.transition;
    scene.style.removeProperty('transform-origin');
    opening = false;
    closing = false;
    returnFocus.focus({ preventScroll: true });
  }

  function syncWeeks(preferred) {
    const selectedYear = yearField.valueAsNumber;
    if (!validYear(selectedYear)) return;
    const starts = yearWeeks(selectedYear);
    weekField.replaceChildren(...starts.map((start) => new Option(weekLabel(start), start)));
    if (preferred && starts.includes(preferred)) {
      weekField.value = preferred;
      return;
    }
    const month = Number(monthField.value);
    const prefix = `${selectedYear}-${String(month).padStart(2, '0')}`;
    const match = starts.find((start) => start.startsWith(prefix));
    if (match) weekField.value = match;
  }

  function openDirectory() {
    const current = book.pages[selected];
    yearField.value = year;
    monthField.value = current.month ?? 1;
    dayField.value = current.date ?? `${year}-${String(monthField.value).padStart(2, '0')}-01`;
    syncWeeks(current.week ?? weekStart(dayField.value));
    byId('go-resume').disabled = !previousSession;
    directory.showModal();
  }

  function syncDate() {
    if (!yearField.checkValidity()) return;
    const prefix = `${yearField.valueAsNumber}-${String(monthField.value).padStart(2, '0')}`;
    if (!dayField.value.startsWith(prefix)) dayField.value = `${prefix}-01`;
    syncWeeks(weekStart(dayField.value));
  }

  function jumpByDate() {
    if (dayField.reportValidity()) jump(dayId(dayField.value));
  }

  coverOpen.addEventListener('click', () => {
    if (book.pages[selected].type !== 'cover') return;
    const resumeId = previousSession && book.byId.has(previousSession) && !previousSession.startsWith('cover:') ? previousSession : null;
    const recentId = latestPublished.find(id => id.startsWith('day:') && yearForPage(id) === year && book.byId.has(id));
    const target = resumeId ? book.byId.get(resumeId) : recentId ? book.byId.get(recentId) : nextPosition(1);
    if (target !== null && target !== undefined) void finishTurn(1, true, 0, target);
  });
  trigger.addEventListener('click', () => { void openCover(Number(getRoomDate().slice(0, 4))); });
  byId('reader-back').addEventListener('click', closeReader);
  reader.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeReader();
  });
  byId('reader-index').addEventListener('click', openDirectory);
  byId('reader-layout').addEventListener('click', () => {
    cancelMotion();
    viewPreference = view() === 'double' ? 'single' : 'double';
    render();
    viewport.scrollTo(0, 0);
  });
  byId('reader-zoom').addEventListener('click', () => {
    cancelMotion();
    zoom = !zoom;
    render();
    viewport.scrollTo(0, 0);
  });
  narrow.addEventListener('change', () => {
    if (viewPreference !== 'auto') return;
    cancelMotion();
    render();
  });
  for (const button of [previous, edgeBack]) button.addEventListener('click', () => finishTurn(-1, true));
  for (const button of [next, edgeForward]) button.addEventListener('click', () => finishTurn(1, true));
  reader.addEventListener('click', (event) => {
    const button = event.target.closest('[data-jump]');
    if (button) jump(button.dataset.jump);
  });
  reader.addEventListener('keydown', (event) => {
    if (directory.open || event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (direction && (!zoom || event.target !== viewport)) {
      event.preventDefault();
      finishTurn(direction, true);
    }
  });

  bound.addEventListener('pointerdown', (event) => {
    if (zoom || flapping || event.button !== 0 || !event.isPrimary || closing || opening) return;
    const rect = bound.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const onEdge = offsetX <= rect.width * .16 || offsetX >= rect.width * .84;
    const onCorner = onEdge && (event.clientY - rect.top >= rect.height * .74 || event.clientY - rect.top <= rect.height * .13);
    if (!onCorner && event.pointerType === 'mouse') return;
    dragging = { pointer: event.pointerId, x: event.clientX, y: event.clientY,
      fromEdge: onCorner ? (offsetX < rect.width / 2 ? -1 : 1) : null, progress: 0 };
  });
  bound.addEventListener('pointermove', (event) => {
    if (dragging?.pointer !== event.pointerId) return;
    const dx = event.clientX - dragging.x;
    const dy = event.clientY - dragging.y;
    if (!dragging.direction) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      dragging.direction = dx < 0 ? 1 : -1;
      const target = nextPosition(dragging.direction);
      if (target === null || (dragging.fromEdge && dragging.fromEdge !== dragging.direction)) {
        dragging = null;
        return;
      }
      bound.setPointerCapture(event.pointerId);
      if (!reduceMotion.matches) sheet = makeSheet(dragging.direction, target);
    }
    dragging.progress = Math.max(0, Math.min(.96, -dx * dragging.direction / (bound.clientWidth * .57)));
    if (sheet) tilt(dragging.progress);
  });

  function endGesture(event, cancelled) {
    if (dragging?.pointer !== event.pointerId) return;
    const { direction, progress } = dragging;
    dragging = null;
    if (!direction) return;
    suppressClickUntil = performance.now() + 330;
    const commit = !cancelled && progress >= .22;
    finishTurn(direction, commit, progress);
  }
  bound.addEventListener('pointerup', (event) => endGesture(event, false));
  bound.addEventListener('pointercancel', (event) => endGesture(event, true));
  bound.addEventListener('lostpointercapture', (event) => {
    if (event.target === bound) endGesture(event, true);
  });
  bound.addEventListener('pointerleave', (event) => {
    if (dragging?.pointer === event.pointerId && !bound.hasPointerCapture(event.pointerId)) dragging = null;
  });
  bound.addEventListener('click', (event) => {
    if (event.detail && performance.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  yearField.addEventListener('change', syncDate);
  monthField.addEventListener('change', syncDate);
  dayField.addEventListener('change', () => {
    if (!dayField.checkValidity()) return;
    yearField.value = dayField.value.slice(0, 4);
    monthField.value = Number(dayField.value.slice(5, 7));
    syncWeeks(weekStart(dayField.value));
  });
  dayField.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') jumpByDate();
  });
  byId('go-date').addEventListener('click', jumpByDate);
  byId('go-week').addEventListener('click', () => {
    if (yearField.reportValidity() && weekField.value) jump(`week:${weekField.value}`);
  });
  byId('go-today').addEventListener('click', () => jump(dayId(localDateKey())));
  byId('go-resume').addEventListener('click', () => jump(previousSession));
  directory.addEventListener('click', (event) => {
    const type = event.target.closest('[data-index-page]')?.dataset.indexPage;
    if (!type || !yearField.reportValidity()) return;
    const yearValue = yearField.valueAsNumber;
    jump(['month', 'divider', 'recap'].includes(type)
      ? monthId(type, yearValue, Number(monthField.value))
      : yearId(type, yearValue));
  });

  byId('print-page').addEventListener('click', async () => {
    directory.close();
    const page = renderPage(book.pages[selected], provider);
    printRoot.replaceChildren(page);
    await Promise.allSettled([readyPageImages(page), document.fonts.ready]);
    if (reader.open && printRoot.contains(page)) window.print();
  });
  window.addEventListener('afterprint', () => printRoot.replaceChildren());
  window.addEventListener('pagehide', () => {
    if (access.open) access.close();
    if (!provider.private) return;
    opening = false;
    if (directory.open) directory.close();
    if (reader.open) reader.close();
    scene.classList.remove('opening');
    discardSession();
    privatePosition = undefined;
  });

  // Only an explicit click on the room's journal book may open the private vault.
  // Query strings must never trigger a password prompt on the room home screen.
  const openDate = (date, opener) => openReader(dayId(date), opener);
  const openCover = (requestedYear, opener) => {
    const lastYear = yearForPage(privatePosition || savedPage());
    const coverYear = validYear(lastYear) ? lastYear : validYear(requestedYear) ? requestedYear : Number(localDateKey().slice(0,4));
    return openReader(yearId('cover', coverYear), opener);
  };
  return { openDate, openCover };
}

