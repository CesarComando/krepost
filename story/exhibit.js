(function () {
'use strict';

function mountExhibit(root, signal) {
  const scrollCraft = window.ScrollCraft.mount(root);
  signal.addEventListener('abort', () => {
    scrollCraft.destroy();
    document.documentElement.style.removeProperty('--sc-canvas');
  }, { once: true });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  /* ── 1. Dimensional 4-Plane Hero Parallax + Subtle Pointer Depth ────── */
  const hero = root.querySelector('#exhibit-hero');
  let ptrX = 0, ptrY = 0, curX = 0, curY = 0;
  if (hero && !reduced) {
    if (finePointer) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        ptrX = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ptrY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { ptrX = 0; ptrY = 0; }, { passive: true });
    }
     const updateHeroPlanes = () => {
      const y = window.scrollY;
      const h = hero.offsetHeight || window.innerHeight;
      if (y < h * 1.35) {
        curX += (ptrX - curX) * 0.08;
        curY += (ptrY - curY) * 0.08;
        const t = Math.min(1.2, Math.max(0, y / h));
        hero.style.setProperty('--hy-far',  `${(-t * 28 + curY * -6).toFixed(1)}px`);
        hero.style.setProperty('--hx-far',  `${(curX * -8).toFixed(1)}px`);
        hero.style.setProperty('--hy-mid',  `${(-t * 68 + curY * -14).toFixed(1)}px`);
        hero.style.setProperty('--hx-mid',  `${(curX * -16).toFixed(1)}px`);
        hero.style.setProperty('--hy-near', `${(t * 22 + curY * 10).toFixed(1)}px`);
        hero.style.setProperty('--hx-near', `${(curX * 12).toFixed(1)}px`);
        hero.style.setProperty('--hy-mark', `${(t * 78).toFixed(1)}px`);
        hero.style.setProperty('--hy-card', `${(-t * 44).toFixed(1)}px`);
      }
      if (!signal.aborted) requestAnimationFrame(updateHeroPlanes);
    };
    requestAnimationFrame(updateHeroPlanes);
  }
  /* ── 2. Signature Move : Optical Darkroom Negatoscope (1921 ↔ 2026) ─── */
  const ghostAct   = root.querySelector('#ghost');
  const ghostFrame = root.querySelector('#ghostFrame');
  const ghostRange = root.querySelector('#ghostRange');
  const ghostPct   = root.querySelector('#ghostPct');
  const modeBtns   = root.querySelectorAll('[data-ghost-mode]');
  let manualOverride = false;
  function applyGhost(pct) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    ghostFrame.style.setProperty('--ghost-alpha', (clamped / 100).toFixed(3));
    ghostRange.value = String(clamped);
    ghostPct.textContent = clamped + '%';
  }
  ghostRange.addEventListener('input', () => {
    manualOverride = true;
    applyGhost(Number(ghostRange.value));
  });
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-ghost-mode');
      ghostFrame.setAttribute('data-mode', mode);
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });
  function moveOpticalReticle(clientX, clientY) {
    const r = ghostFrame.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100));
    const y = Math.max(6, Math.min(94, ((clientY - r.top) / r.height) * 100));
    ghostFrame.style.setProperty('--loupe-x', x.toFixed(1) + '%');
    ghostFrame.style.setProperty('--loupe-y', y.toFixed(1) + '%');
    if (ghostFrame.getAttribute('data-mode') === 'blend' && finePointer) {
      manualOverride = true;
      applyGhost(x);
    }
  }
  ghostFrame.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && (e.buttons === 1 || ghostFrame.getAttribute('data-mode') === 'loupe')) {
      moveOpticalReticle(e.clientX, e.clientY);
    }
  });
  ghostFrame.addEventListener('pointerdown', (e) => {
    moveOpticalReticle(e.clientX, e.clientY);
  });
  if (ghostAct && !reduced) {
    let lastP = -1;
    const syncGhost = () => {
      const raw = parseFloat(getComputedStyle(ghostAct).getPropertyValue('--sc-p'));
      if (!Number.isNaN(raw) && Math.abs(raw - lastP) > 0.002) {
        if (Math.abs(raw - lastP) > 0.025) manualOverride = false;
        lastP = raw;
        if (!manualOverride) {
          const pct = Math.min(100, Math.max(0, raw * 115));
          applyGhost(pct);
          ghostFrame.style.setProperty('--loupe-x', (18 + raw * 64).toFixed(1) + '%');
        }
      }
      if (!signal.aborted) requestAnimationFrame(syncGhost);
    };
    requestAnimationFrame(syncGhost);
  }
  /* ── 3. Live Era Dial, Active Masthead Nav & Roman Chapter Spine ────── */
  const eraYear = root.querySelector('#eraYear');
  const sections = [...root.querySelectorAll('section[data-era]')];
  const navLinks = [...root.querySelectorAll('.ledger-nav a[href^="#"], .roman-rail a')];
  const updateEra = () => {
    const mid = window.scrollY + window.innerHeight * 0.45;
    let active = sections[0];
    for (const sec of sections) {
      if (sec.offsetTop <= mid) active = sec;
    }
    if (active && eraYear) {
      eraYear.textContent = active.getAttribute('data-era');
    }
    navLinks.forEach((a) => {
      const id = a.getAttribute('href').slice(1);
      a.classList.toggle('is-active', active && active.id === id);
    });
  };
  window.addEventListener('scroll', updateEra, { passive: true, signal });
  updateEra();
  /* ── 4. Keyboard Focus Helper for Pinned Acts ───────────────────────── */
  root.addEventListener('focusin', (e) => {
    const act = e.target.closest('section[data-sc-act="pin"]');
    if (!act || reduced) return;
    const top = act.offsetTop;
    const travel = Math.max(act.offsetHeight - window.innerHeight, 1);
    const targetP = act.id === 'close' ? 0.5 : 0.25;
    const targetY = top + travel * targetP;
    if (Math.abs(window.scrollY - targetY) > window.innerHeight * 0.4) {
      window.scrollTo({ top: targetY, behavior: 'instant' });
    }
  });
  /* ── 5. Background Video Autoplay Once & Hold Final Frame ───────────── */
  const chronicleVideo = root.querySelector('#chronicleVideo');
  const chronicleAct   = root.querySelector('#chronicle');
  if (chronicleVideo && chronicleAct && !reduced) {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    chronicleVideo.src = isMobile
      ? chronicleVideo.getAttribute('data-src-mobile')
      : chronicleVideo.getAttribute('data-src-desktop');
    chronicleVideo.load();
     let hasFinished = false;
    chronicleVideo.addEventListener('playing', () => {
      chronicleVideo.classList.add('is-ready');
    }, { once: true });
     chronicleVideo.addEventListener('ended', () => {
      hasFinished = true;
      chronicleVideo.pause();
    });
     const vidObs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !hasFinished) {
          chronicleVideo.play().catch(() => {});
        } else if (!entry.isIntersecting && !hasFinished && !chronicleVideo.paused) {
          chronicleVideo.pause();
        }
      }
    }, { threshold: 0.2 });
     vidObs.observe(chronicleAct);
    signal.addEventListener('abort', () => {
      vidObs.disconnect();
      chronicleVideo.pause();
      chronicleVideo.removeAttribute('src');
      chronicleVideo.load();
    }, { once: true });
  }
}

const root = document.getElementById('fortressExhibit');
const entry = document.getElementById('exhibitEntry');
const template = document.getElementById('exhibitTemplate');
const chapters = new Set(['#top', '#hero', '#exhibit-hero', '#ghost', '#archive', '#guide', '#book-editions', '#chronicle', '#close']);
const assetBase = new URL('./', document.currentScript.src);
const labels = {
  ru: ['Историческая выставка', 'Архив 1930-х, фотолупа и книга'],
  lv: ['Vēstures izstāde', '30. gadu arhīvs, foto lupa un grāmata'],
  en: ['Historical exhibition', '1930s archive, photo loupe and book'],
  lt: ['Istorinė paroda', 'XX a. 4-ojo dešimtmečio archyvas, nuotraukų lupa ir knyga'],
  pl: ['Wystawa historyczna', 'Archiwum lat 30., lupa fotograficzna i książka'],
  de: ['Historische Ausstellung', 'Archiv der 1930er, Fotolupe und Buch'],
  cs: ['Historická výstava', 'Archiv 30. let, fotografická lupa a kniha'],
  et: ['Ajaloonäitus', '1930. aastate arhiiv, fotoluup ja raamat'],
  fr: ['Exposition historique', 'Archives des années 1930, loupe photo et livre'],
  it: ['Mostra storica', 'Archivio degli anni Trenta, lente fotografica e libro'],
  es: ['Exposición histórica', 'Archivo de los años treinta, lupa fotográfica y libro'],
  zh: ['历史展览', '20 世纪 30 年代档案、照片放大镜及图书'],
  ar: ['معرض تاريخي', 'أرشيف ثلاثينيات القرن العشرين وعدسة الصور والكتاب']
};
const lang = window.LANG;
const [entryTitle, entryDetail] = labels[lang] || labels.en;
document.getElementById('exhibitEntryTitle').textContent = entryTitle;
document.getElementById('exhibitEntryDetail').textContent = entryDetail;
entry.hidden = false;

// Archive prose keeps its Russian metadata. The controls follow the app language.
const interfaceLabels = {
  ru: ['Архив 1930-х', 'Путеводитель', 'Хроника', 'Книги (PDF)', 'Наложение', 'Лупа', 'О выставке', 'Текст выставки на русском'],
  lv: ['30. gadu arhīvs', 'Ceļvedis', 'Hronika', 'Grāmatas (PDF)', 'Pārklājums', 'Lupa', 'Par izstādi', 'Izstādes teksts ir krieviski'],
  en: ['1930s archive', 'Visitor guide', 'Chronicle', 'Books (PDF)', 'Overlay', 'Magnifier', 'About the exhibition', 'Exhibition text in Russian'],
  lt: ['XX a. 4-ojo dešimtmečio archyvas', 'Lankytojo vadovas', 'Kronika', 'Knygos (PDF)', 'Perdanga', 'Lupa', 'Apie parodą', 'Parodos tekstas rusų kalba'],
  pl: ['Archiwum lat 30.', 'Przewodnik', 'Kronika', 'Książki (PDF)', 'Nakładka', 'Lupa', 'O wystawie', 'Tekst wystawy po rosyjsku'],
  de: ['Archiv der 1930er', 'Besucherführer', 'Chronik', 'Bücher (PDF)', 'Überlagerung', 'Lupe', 'Über die Ausstellung', 'Ausstellungstext auf Russisch'],
  cs: ['Archiv 30. let', 'Průvodce', 'Kronika', 'Knihy (PDF)', 'Překrytí', 'Lupa', 'O výstavě', 'Text výstavy je v ruštině'],
  et: ['1930. aastate arhiiv', 'Külastusjuht', 'Kroonika', 'Raamatud (PDF)', 'Ülekate', 'Luup', 'Näitusest', 'Näituse tekst on vene keeles'],
  fr: ['Archives des années 1930', 'Guide de visite', 'Chronique', 'Livres (PDF)', 'Superposition', 'Loupe', 'À propos de l’exposition', 'Texte de l’exposition en russe'],
  it: ['Archivio degli anni Trenta', 'Guida alla visita', 'Cronaca', 'Libri (PDF)', 'Sovrapposizione', 'Lente', 'Informazioni sulla mostra', 'Testo della mostra in russo'],
  es: ['Archivo de los años treinta', 'Guía de visita', 'Crónica', 'Libros (PDF)', 'Superposición', 'Lupa', 'Acerca de la exposición', 'Texto de la exposición en ruso'],
  zh: ['20世纪30年代档案', '参观指南', '历史影像', '图书（PDF）', '叠加', '放大镜', '关于展览', '展览文本为俄语'],
  ar: ['أرشيف الثلاثينيات', 'دليل الزائر', 'السجل التاريخي', 'كتب (PDF)', 'تراكب', 'عدسة مكبّرة', 'عن المعرض', 'نص المعرض باللغة الروسية']
};

/* 17.12.2026, автор проекта: тексты «Истории» — на языке посетителя. Латышский и английский — полные (story/exhibit-i18n.js),
   русский — как в шаблоне, остальные 10 языков — английский текст с пометкой в шапке. */
const textLang = lang === 'ru' ? 'ru' : (lang === 'lv' ? 'lv' : 'en');
function translateExhibit(root) {
  const dict = (window.EXHIBIT_TEXT || {})[textLang];
  if (!dict) return;
  const norm = t => t.replace(/\s+/g, ' ').trim();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const key = norm(n.nodeValue);
    if (!key || !dict[key]) continue;
    const lead = n.nodeValue.match(/^\s*/)[0], tail = n.nodeValue.match(/\s*$/)[0];
    n.nodeValue = lead + dict[key] + tail;
  }
  for (const el of root.querySelectorAll('[alt], [aria-label], [title]')) {
    for (const at of ['alt', 'aria-label', 'title']) {
      const v = el.getAttribute(at);
      if (v && dict[norm(v)]) el.setAttribute(at, dict[norm(v)]);
    }
  }
  for (const el of root.querySelectorAll('[lang="ru"]')) {
    if (el.matches('[data-book-edition] > span')) continue;
    el.lang = textLang === 'ru' ? 'ru' : lang;
  }
  root.lang = textLang === 'ru' ? 'ru' : lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
}
// Подписи с числами (их пересчитывает приложение)
const statText = {
  ru: { dt: g => `Архивная галерея и ${g} точек съёмки`, outro: g => `Отмечай найденные точки (из ${g}), собирай штампы квеста, скачивай книгу о крепости в PDF и сохраняй весь архив на телефон.`,
    inside: ['Внутри:', (a, g, s) => `${a} фото, ${g} точек, ${s} остановок гида, 12 видео-глав, книга PDF`] },
  lv: { dt: g => `Arhīva galerija un ${g} uzņemšanas punkti`, outro: g => `Atzīmē atrastos punktus (no ${g}), krāj kvesta zīmogus, lejupielādē grāmatu par cietoksni PDF formātā un saglabā visu arhīvu tālrunī.`,
    inside: ['Iekšā:', (a, g, s) => `${a} foto, ${g} punkti, ${s} gida pieturas, 12 video nodaļas, PDF grāmata`] },
  en: { dt: g => `Archive gallery and ${g} photo spots`, outro: g => `Mark the spots you find (out of ${g}), collect quest stamps, download the PDF book about the fortress and save the whole archive to your phone.`,
    inside: ['Inside:', (a, g, s) => `${a} photos, ${g} spots, ${s} guide stops, 12 video chapters, PDF book`] }
};
// Пометка для языков без своего перевода выставки
const englishNote = { lt: 'Parodos tekstas anglų kalba', pl: 'Tekst wystawy po angielsku', de: 'Ausstellungstext auf Englisch', cs: 'Text výstavy je v angličtině',
  et: 'Näituse tekst on inglise keeles', fr: 'Texte de l’exposition en anglais', it: 'Testo della mostra in inglese', es: 'Texto de la exposición en inglés',
  zh: '展览文本为英语', ar: 'نص المعرض باللغة الإنجليزية' };

function labelExhibit(root) {
  const [archive, guide, chronicle, books, overlay, magnifier, about, archiveNote] =
    interfaceLabels[lang] || interfaceLabels.en;
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = window.T;
  const setLanguage = node => {
    node.lang = lang;
    node.dir = dir;
  };
  const set = (selector, text) => {
    for (const node of root.querySelectorAll(selector)) {
      node.textContent = text;
      setLanguage(node);
    }
  };
  const chapterNames = {
    '#exhibit-hero': entryTitle, '#ghost': overlay, '#archive': archive,
    '#guide': guide, '#chronicle': chronicle, '#close': about
  };
  for (const link of root.querySelectorAll('.ledger-nav a, .roman-rail a')) {
    const label = chapterNames[link.getAttribute('href')];
    if (!label) continue;
    const flyout = link.querySelector('.roman-rail__flyout span');
    if (flyout) flyout.textContent = label;
    else link.textContent = label;
    link.setAttribute('aria-label', label);
    setLanguage(link);
  }

  set('[data-exhibit-exit="home"]', (dir === 'rtl' ? '→ ' : '← ') + t('Главная'));
  set('[data-exhibit-exit="map"]', t('Карта'));
  set('[data-exhibit-exit="chronicle"]', chronicle + ' · 12');
  set('a[href="#book-editions"], .book-editions__head h4', books);
  set('.hero-actions a[href="#ghost"], [data-ghost-mode="blend"]', overlay);
  set('[data-ghost-mode="loupe"]', magnifier);
  set('label[for="ghostRange"]', overlay);
  const range = root.querySelector('#ghostRange');
  range.setAttribute('aria-label', t('Прозрачность старого фото'));
  range.lang = lang;

  const readout = root.querySelector('#ghostPct').parentElement;
  readout.firstChild.textContent = overlay + ': ';
  setLanguage(readout);
  const modes = root.querySelector('.ghost-modes');
  modes.setAttribute('aria-label', overlay);
  setLanguage(modes);

  if (englishNote[lang]) set('.hero-kicker', englishNote[lang]);
  if (typeof window.getExhibitStats === 'function') {
    const st = window.getExhibitStats();
    const cells = root.querySelectorAll('.hero-colophon__grid .colophon-cell');
    if (cells[0]) {
      const dd = cells[0].querySelector('dd');
      const dt = cells[0].querySelector('dt');
      if (dd && dd.firstChild) dd.firstChild.textContent = st.gallery + ' ';
      if (dt) dt.textContent = statText[textLang].dt(st.game);
    }
    const factNums = root.querySelectorAll('.facts-strip .fact-cell__num');
    if (factNums[0]) { factNums[0].textContent = String(st.gallery); }
    if (factNums[1]) { factNums[1].textContent = String(st.game); }
    if (factNums[2]) { factNums[2].textContent = String(st.stops); }
    const outro = root.querySelector('#exhibitOutroTxt');
    if (outro) outro.textContent = statText[textLang].outro(st.game);
    const inside = root.querySelector('#exhibitInsideSummary');
    if (inside) {
      const [head, body] = statText[textLang].inside;
      const strong = document.createElement('strong'); strong.textContent = head;
      inside.replaceChildren(strong, ' ' + body(st.gallery, st.game, st.stops));
    }
  }
  for (const name of root.querySelectorAll('[data-book-edition] > span')) {
    name.lang = name.parentElement.dataset.bookEdition;
    name.dir = name.lang === 'ar' ? 'rtl' : 'ltr';
  }
}

let assets;
let links = [];
let mounted;
let transition = 0;
let appScroll = 0;

function ensureAssets() {
  if (assets) return assets;
  links = [];
  const script = document.createElement('script');
  script.src = new URL('scrollcraft.js', assetBase);
  const ready = node => new Promise((resolve, reject) => {
    node.addEventListener('load', resolve, { once: true });
    node.addEventListener('error', reject, { once: true });
    document.head.append(node);
  });
  const requests = ['assets/fonts/fonts.css', 'scrollcraft.css', 'exhibit.css'].map(path => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.media = 'not all';
    link.href = new URL(path, assetBase);
    links.push(link);
    return ready(link);
  });
  assets = Promise.all([...requests, ready(script)]).catch(error => {
    for (const link of links) link.remove();
    script.remove();
    assets = undefined;
    throw error;
  });
  return assets;
}

function appUrl() {
  const url = new URL(location.href);
  url.searchParams.delete('view');
  if (chapters.has(url.hash)) url.hash = '';
  return url;
}

function isExhibitUrl() {
  const url = new URL(location.href);
  return url.searchParams.get('view') === 'story' || chapters.has(url.hash);
}

function scrollToChapter(animate = false) {
  const chapter = location.hash === '#hero' ? '#exhibit-hero' : location.hash;
  const target = chapters.has(chapter) && root.querySelector(chapter);
  if (!target || chapter === '#top' || chapter === '#exhibit-hero') {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  const hiddenParent = target.closest('[data-sc-in]');
  if (hiddenParent) {
    hiddenParent.classList.add('sc-in', 'is-in');
    hiddenParent.querySelectorAll(':scope > *').forEach(ch => ch.classList.add('sc-in'));
  }
  const staggerParent = target.closest('[data-sc-stagger]');
  if (staggerParent) {
    staggerParent.classList.add('sc-in');
    staggerParent.querySelectorAll(':scope > *').forEach(ch => ch.classList.add('sc-in'));
  }
  target.classList.add('sc-in');
  const masthead = root.querySelector('.ledger-bar').getBoundingClientRect().height;
  const rectTop = target.getBoundingClientRect().top;
  const top = Math.max(0, window.scrollY + rectTop - masthead - 12);
  const smooth = animate && Math.abs(rectTop) <= window.innerHeight * 2 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
}

/* 17.12.2026, автор проекта: старой главной больше нет. Её блоки, которых нет в плитках (ближайшая точка «Начните отсюда»,
   «Скачать на телефон», плитки мест крепости, лента 12 видеоглав), на время «Истории» переезжают в неё и возвращаются обратно,
   когда открыт раздел приложения. Обработчики кнопок остаются те же — из index.html. */
const PORTALS = [
  ['near', '#nearCard'],
  ['install', '#installBox'],
  ['placesH', '#home > h2.secTitle'],
  ['places', '#places'],
  ['chronicle', '#v2CinemaSec']
];
const portalHomes = [];
function portalIn(root) {
  for (const [key, sel] of PORTALS) {
    const el = document.querySelector(sel);
    const slot = root.querySelector(`[data-portal-slot="${key}"]`);
    if (!el || !slot) continue;
    const mark = document.createComment('portal:' + key);
    el.before(mark);
    portalHomes.push([el, mark]);
    slot.append(el);
  }
}
function portalOut() {
  for (const [el, mark] of portalHomes) mark.replaceWith(el);
  portalHomes.length = 0;
}
// Кнопки переехавших блоков, которые открывают экран приложения (место, камера): сначала уйти из «Истории», потом нажать
const PORTAL_TO_APP = '#places button, #places a, #nearCard button, #nearCard a';

function closeExhibit() {
  if (!mounted) return;
  portalOut();
  mounted.abort();
  mounted = undefined;
  document.body.classList.remove('exhibit-open');
  document.documentElement.classList.remove('exhibit-mode');
  for (const link of links) link.media = 'not all';
  root.hidden = true;
  root.replaceChildren();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.getElementById('list').scrollTop = appScroll;
  entry.focus({ preventScroll: true });
}

/* 14.12.2026, автор проекта: «История» — главная, всё приложение внутри неё. Плитки разделов берут значок и подпись
   (уже на языке приложения) с кнопок приложения. Окна (гид, инфо, книга, настройки) открываются поверх «Истории»;
   экраны (карта, камера, галерея…) — поверх, а «Назад» возвращает в «Историю». */
const toolsTitle = { ru: 'Разделы приложения', lv: 'Lietotnes sadaļas', en: 'App sections', lt: 'Programėlės skiltys', pl: 'Działy aplikacji', de: 'Bereiche der App', cs: 'Části aplikace', et: 'Rakenduse osad', fr: 'Rubriques de l’appli', it: 'Sezioni dell’app', es: 'Secciones de la app', zh: '应用栏目', ar: 'أقسام التطبيق' };
const APP_TOOLS = [
  // [ключ, кнопка приложения, окно поверх выставки?]
  ['map', '#botNav .tab[data-view="map"]', false],
  ['shoot', '#shootTab', false],
  ['places', '#places .ptile.all', false],
  ['gal', '#galRow', false],
  ['tn', '#tnRow', false],
  ['guide', '#guideRow', true],
  ['info', '#guidesRow', true],
  ['book', '#bookRow', true],
  ['era', '#eraRow', false],
  ['quests', '#botNav .tab[data-view="quests"]', false],
  ['lib', '#botNav .tab[data-view="lib"]', false],
  ['settings', '#setOpen', true]
];
const TILE_ICONS = {
  places: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-5M12 8h.01"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
const sectionsShort = { ru: 'Разделы', lv: 'Sadaļas', en: 'Sections', lt: 'Skiltys', pl: 'Działy', de: 'Bereiche', cs: 'Části', et: 'Osad', fr: 'Rubriques', it: 'Sezioni', es: 'Secciones', zh: '栏目', ar: 'الأقسام' };
/* 17.12.2026, автор проекта: на «Истории» (главной) не было выбора языка. Кнопка 🌐 в шапке, рядом с «☰ Разделы».
   Список языков — как в приложении (латышский первым, он же по умолчанию); выбор перезагружает страницу на новом языке. */
const LANG_NAMES = { lv: 'Latviešu', en: 'English', ru: 'Русский', lt: 'Lietuvių', pl: 'Polski', de: 'Deutsch', cs: 'Čeština', et: 'Eesti', fr: 'Français', it: 'Italiano', es: 'Español', zh: '中文', ar: 'العربية' };
function addLangPicker(root) {
  const right = root.querySelector('.ledger-right');
  if (!right || typeof window.setLang !== 'function') return;
  const box = document.createElement('div');
  box.className = 'ex-lang';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'exLang';
  btn.className = 'btn-ghost';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Valoda / Язык / Language');
  btn.textContent = '🌐 ' + String(lang).toUpperCase();
  const list = document.createElement('div');
  list.className = 'ex-lang__list';
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  for (const l of Object.keys(LANG_NAMES)) {
    const o = document.createElement('button');
    o.type = 'button';
    o.setAttribute('role', 'option');
    o.setAttribute('aria-selected', String(l === lang));
    o.lang = l;
    o.dir = l === 'ar' ? 'rtl' : 'ltr';
    if (l === lang) o.className = 'on';
    const name = document.createElement('span'); name.textContent = LANG_NAMES[l];
    const code = document.createElement('small'); code.textContent = l.toUpperCase();
    o.append(name, code);
    o.addEventListener('click', () => { if (l !== lang) window.setLang(l); else close(); });
    list.append(o);
  }
  const close = () => { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', e => { e.stopPropagation(); list.hidden = !list.hidden; btn.setAttribute('aria-expanded', String(!list.hidden)); });
  document.addEventListener('click', e => { if (!list.hidden && !box.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) close(); });
  box.append(btn, list);
  right.prepend(box);
}

function buildAppTiles(root) {
  // Кнопка в шапке выставки: вместо ухода на старую главную — к разделам приложения (главная теперь «История»)
  const top = root.querySelector('.exhibit-back');
  const tools = root.querySelector('#app-tools');
  if (top && tools) {
    top.textContent = '☰ ' + (sectionsShort[lang] || sectionsShort.en);
    top.lang = lang;
    top.setAttribute('href', '#app-tools');
    delete top.dataset.exhibitExit;
    top.addEventListener('click', e => {
      e.preventDefault();
      const bar = root.querySelector('.ledger-bar');
      const y = window.scrollY + tools.getBoundingClientRect().top - (bar ? bar.getBoundingClientRect().height : 0) - 8;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    });
  }
  const box = root.querySelector('.app-tools__grid');
  if (!box) return;
  const h = root.querySelector('#appToolsH');
  if (h) { h.textContent = toolsTitle[lang] || toolsTitle.en; h.lang = lang; }
  for (const [key, sel, dialog] of APP_TOOLS) {
    const src = document.querySelector(sel);
    if (!src || src.hidden) continue;
    const lab = ['.gT', ':scope > span', ':scope > b'].map(q => src.querySelector(q)).find(e => e && e.textContent.trim());
    const label = lab ? lab.textContent.trim() : (src.getAttribute('aria-label') || '');
    if (!label) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'app-tile';
    btn.dataset.appTool = key;
    btn.lang = lang;
    const svg = TILE_ICONS[key] ? null : src.querySelector('svg');
    if (svg) btn.append(svg.cloneNode(true));
    else if (TILE_ICONS[key]) btn.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 24 24" aria-hidden="true">${TILE_ICONS[key]}</svg>`);
    const t = document.createElement('span'); t.textContent = label; btn.append(t);
    const sub = src.querySelector('.gN, small');
    if (sub && sub.textContent.trim()) { const m = document.createElement('small'); m.textContent = sub.textContent.trim(); btn.append(m); }
    btn.addEventListener('click', () => openFromExhibit(sel, dialog));
    box.append(btn);
  }
}
function openFromExhibit(sel, dialog) {
  const src = typeof sel === 'string' ? document.querySelector(sel) : sel;
  if (!src) return;
  if (dialog) { src.click(); return; }
  try { sessionStorage.setItem('krepost.inApp', '1'); } catch { /* */ }
  history.pushState({ exhibitReturn: true }, '', appUrl());
  closeExhibit();
  window.__exhibitReturn = true;
  requestAnimationFrame(() => src.click());
}
root.addEventListener('click', event => {
  if (!mounted) return;
  const el = event.target.closest(PORTAL_TO_APP);
  if (!el || !root.contains(el)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  openFromExhibit(el, false);
}, true);

function exitTo(destination) {
  if (destination === 'map') { openFromExhibit('#botNav .tab[data-view="map"]', false); return; }
  try { sessionStorage.setItem('krepost.inApp', '1'); } catch { /* */ }
  if (destination === 'home' && history.state?.exhibitFromHome) {
    history.back();
    return;
  }
  history.replaceState(null, '', appUrl());
  closeExhibit();
  if (destination === 'map') {
    requestAnimationFrame(() => goView('map'));
  }
  if (destination === 'chronicle') {
    requestAnimationFrame(() => {
      const chronicle = document.getElementById('v2CinemaSec');
      if (chronicle) {
        chronicle.tabIndex = -1;
        chronicle.focus({ preventScroll: true });
        chronicle.scrollIntoView({ block: 'start' });
      }
    });
  }
}

async function syncExhibit() {
  const id = ++transition;
  if (!isExhibitUrl()) {
    closeExhibit();
    return;
  }
  if (mounted) {
    scrollToChapter();
    return;
  }
  try {
    await ensureAssets();
  } catch {
    if (id !== transition) return;
    history.replaceState(null, '', appUrl());
    window.alert(lang === 'ru' ? 'Выставка пока недоступна. Проверьте подключение к интернету и попробуйте ещё раз.' :
      lang === 'lv' ? 'Izstāde pašlaik nav pieejama. Pārbaudiet interneta savienojumu un mēģiniet vēlreiz.' :
      'The exhibition is unavailable. Check your internet connection and try again.');
    return;
  }
  if (id !== transition) return;

  for (const link of links) link.media = 'all';
  root.append(template.content.cloneNode(true));
  translateExhibit(root);
  labelExhibit(root);
  buildAppTiles(root);
  portalIn(root);
  addLangPicker(root);
  // Все языки — окно книги: промо, превью 7 страниц; вся книга — покупка на Amazon, номер заказа открывает любой язык (14.12.2026)
  for (const download of root.querySelectorAll('[data-book-edition]')) {
    const L = download.dataset.bookEdition;
    download.removeAttribute('download');
    download.removeAttribute('target');
    download.href = 'books/preview/' + BOOK_FILES[L] + '_preview.pdf';
    const pages = download.querySelector('small');
    if (pages) pages.textContent = '🔒 7 / ' + pages.textContent.replace(/\D+/g, '');
    download.addEventListener('click', e => {
      if (typeof window.openBook !== 'function') return;
      e.preventDefault();
      window.openBook(L);
    });
  }
  appScroll = document.getElementById('list').scrollTop;
  document.getElementById('v2HeroVid').pause();
  document.body.classList.add('exhibit-open');
  document.documentElement.classList.add('exhibit-mode');
  root.hidden = false;
  mounted = new AbortController();
  mountExhibit(root, mounted.signal);
  watchSections(mounted.signal);
  requestAnimationFrame(() => {
    if (id !== transition) return;
    scrollToChapter();
    root.querySelector('.exhibit-back').focus({ preventScroll: true });
  });
}

/* 10.12.2026, «да» автора проекта: статистика выставки — до какого раздела долистали и что нажали.
   Пишется в ту же анонимную статистику приложения (track), без имён и личных данных. */
function exTrack(target) {
  if (typeof window.track === 'function') window.track('feature', String(target).slice(0, 80));
}
function watchSections(signal) {
  const seen = new Set();
  window.__exSec = 'exhibit-hero';
  exTrack('ex_open');
  const io = new IntersectionObserver(items => {
    for (const it of items) {
      if (!it.isIntersecting) continue;
      const id = it.target.id;
      window.__exSec = id;
      if (!seen.has(id)) { seen.add(id); exTrack('ex_sec:' + id); }
    }
  }, { rootMargin: '-45% 0px -45% 0px' }); // раздел считается увиденным, когда дошёл до середины экрана
  root.querySelectorAll('section[id], #book-editions').forEach(el => io.observe(el));
  signal.addEventListener('abort', () => { io.disconnect(); window.__exSec = null; });
}
root.addEventListener('click', event => {
  const el = event.target.closest('a, button');
  if (!el || !root.contains(el)) return;
  const href = el.getAttribute('href') || '';
  const what = el.dataset.exhibitExit ? 'exit:' + el.dataset.exhibitExit
    : el.dataset.bookEdition ? 'book:' + el.dataset.bookEdition
    : el.dataset.ghostMode ? 'ghost:' + el.dataset.ghostMode
    : href.startsWith('#') ? 'go:' + href.slice(1)
    : el.id || (typeof el.className === 'string' && el.className.split(' ')[0]) || el.tagName.toLowerCase();
  exTrack('ex_click:' + what);
}, true);

entry.addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const url = appUrl();
  url.searchParams.set('view', 'story');
  if (!isExhibitUrl()) history.pushState({ exhibitFromHome: true }, '', url);
  syncExhibit();
});

root.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.dataset.exhibitExit) {
    event.preventDefault();
    exitTo(link.dataset.exhibitExit);
    return;
  }
  const chapter = link.getAttribute('href');
  if (!chapters.has(chapter)) return;
  event.preventDefault();
  const url = new URL(location.href);
  url.hash = chapter;
  history.replaceState(history.state, '', url);
  scrollToChapter(true);
});

/* 17.12.2026, автор проекта: старой главной больше нет — приложение, вернувшись на «главную», открывает «Историю» (index.html queueStoryHome). */
window.__storyHome = () => {
  if (mounted || isExhibitUrl()) return;
  const url = appUrl();
  url.searchParams.set('view', 'story');
  history.replaceState(null, '', url);
  syncExhibit();
};
window.addEventListener('popstate', syncExhibit);
syncExhibit();
})();
