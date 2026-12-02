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
document.getElementById('exhibitEntryDetail').textContent = entryDetail + (lang === 'ru' ? '' : ' · RU');
entry.hidden = false;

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
  const masthead = root.querySelector('.ledger-bar').getBoundingClientRect().height;
  const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - masthead);
  window.scrollTo({ top, behavior: animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
}

function closeExhibit() {
  if (!mounted) return;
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

function exitTo(destination) {
  if (destination === 'home' && history.state?.exhibitFromHome) {
    history.back();
    return;
  }
  history.replaceState(null, '', appUrl());
  syncExhibit();
  if (destination === 'map') goView('map');
  if (destination === 'chronicle') {
    const chronicle = document.getElementById('v2CinemaSec');
    chronicle.tabIndex = -1;
    chronicle.focus({ preventScroll: true });
    chronicle.scrollIntoView({ block: 'start' });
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
  for (const download of root.querySelectorAll('[data-book-edition]')) {
    const file = BOOK_PDF[download.dataset.bookEdition];
    if (file) download.href = file;
  }
  appScroll = document.getElementById('list').scrollTop;
  document.getElementById('v2HeroVid').pause();
  document.body.classList.add('exhibit-open');
  document.documentElement.classList.add('exhibit-mode');
  root.hidden = false;
  mounted = new AbortController();
  mountExhibit(root, mounted.signal);
  requestAnimationFrame(() => {
    if (id !== transition) return;
    scrollToChapter();
    root.querySelector('.exhibit-back').focus({ preventScroll: true });
  });
}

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

window.addEventListener('popstate', syncExhibit);
syncExhibit();
})();
