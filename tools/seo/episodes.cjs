/* Страницы отдельных серий для Google (видеопоиск): /ru|lv|en/serial/<адрес>/.
   Тексты берутся из film/texts/*.json — те же выверенные субтитры, что идут в сериале, ничего не сочиняется.
   Видео — копия 288p с самого сайта (film/mobile-v1, её кладёт .github/prepare_mobile.py при выкладке):
   github.com/…/releases/download/ закрыт для Googlebot в robots.txt GitHub, поэтому ссылка на релиз Google не годится.
   Адреса НЕ менять: Google привязывает видео к адресу страницы. */
const LANGS = ['ru', 'lv', 'en'];
const PUBLISHED = '2026-12-20T21:05:52+00:00'; // дата публикации видео в релизе film-19

// [адрес, номера фраз серии для краткого описания, места крепости из серии]
const EPISODES = [
  ['kiegelis-no-vecas-pils', [0], ['katedrale', 'reduti-un-vali']],
  ['sargat-parceltuvi', [0, 5], ['tilti-un-celi', 'reduti-un-vali']],
  ['mura-parbaudijums', [7], ['mihaila-varti', 'nikolaja-varti', 'aleksandra-varti', 'kara-hospitalis']],
  ['lielgabals-zem-pamatiem', [3, 4], ['inzenieru-arsenals', 'artilerijas-arsenals', 'tilti-un-celi']],
  ['pilseta-aiz-slegtiem-vartiem', [14, 15, 21], ['udenstornis', 'komandanta-maja', 'komandanta-darzs']],
  ['pieci-garnizoni', [12, 23], ['kara-hospitalis', 'ielas-un-ekas']],
  ['garnizona-liepas', [0], ['komandanta-darzs', 'katedrale', 'kara-hospitalis']],
  ['divi-atminu-krasti', [4, 11], ['kara-hospitalis', 'katedrale']],
  ['aiz-caurlaides-punkta', [0, 22], ['katedrale', 'artilerijas-arsenals', 'konstantina-varti']],
  ['udens-atkal-plust', [7, 15], ['udenstornis', 'artilerijas-arsenals', 'inzenieru-arsenals', 'nikolaja-varti']],
  ['no-vartiem-lidz-udens-paceltuvei', [1], ['mihaila-varti', 'artilerijas-arsenals', 'udenstornis', 'nikolaja-varti']],
  ['aiz-hospitala-sienam', [10, 11], ['kara-hospitalis', 'komandanta-maja', 'komandanta-darzs', 'aleksandra-varti']],
  ['pilseta-valnu-iekspuse', [1, 2], ['ielas-un-ekas', 'artilerijas-arsenals', 'udenstornis']],
  ['divdesmit-tris-legendas', [0], ['katedrale', 'nikolaja-varti', 'reduti-un-vali']],
  ['vardi-rasejumos', [1], ['kara-hospitalis', 'reduti-un-vali']],
  ['dinaburgas-atslegas', [0, 5], ['katedrale', 'tilti-un-celi']],
  ['soli-aiz-durvim', [0, 10, 11], ['kara-hospitalis', 'inzenieru-arsenals', 'katedrale']],
  ['kur-pazuda-tris-lielgabali', [0, 1], ['komandanta-darzs', 'artilerijas-arsenals', 'komandanta-maja']],
  ['kas-saglabats', [0, 1], ['katedrale', 'udenstornis', 'nikolaja-varti', 'inzenieru-arsenals']],
];

const UI = {
  ru: { series: 'Исторический сериал', ep: n => 'Серия ' + n, fort: 'Даугавпилсская крепость', full: 'Смотреть в HD · 13 языков субтитров',
        ai: 'Игровые сцены созданы с помощью ИИ. Облик зданий и детали быта в них приблизительны.', text: 'Текст серии', textD: 'Нажмите на время, чтобы перейти к этому месту.',
        places: 'Места из этой серии', all: 'Все 19 серий', prev: 'Предыдущая', next: 'Следующая', subs: 'Русские' },
  lv: { series: 'Vēsturiskais seriāls', ep: n => n + '. sērija', fort: 'Daugavpils cietoksnis', full: 'Skatīties HD kvalitātē · subtitri 13 valodās',
        ai: 'Inscenētās ainas veidotas ar mākslīgā intelekta palīdzību. Ēku izskats un sadzīves detaļas tajās ir aptuvenas.', text: 'Sērijas teksts', textD: 'Nospiediet uz laika, lai pārietu uz šo vietu.',
        places: 'Šīs sērijas vietas', all: 'Visas 19 sērijas', prev: 'Iepriekšējā', next: 'Nākamā', subs: 'Latviešu' },
  en: { series: 'Historical series', ep: n => 'Episode ' + n, fort: 'Daugavpils Fortress', full: 'Watch in HD · subtitles in 13 languages',
        ai: 'The dramatised scenes were made with AI. The buildings and details of everyday life are approximate.', text: 'Episode transcript', textD: 'Select a time to jump to that moment.',
        places: 'Places in this episode', all: 'All 19 episodes', prev: 'Previous', next: 'Next', subs: 'English' },
};

const slugOf = i => 'serial/' + EPISODES[i - 1][0];
const slugs = EPISODES.map((e, k) => slugOf(k + 1));
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const iso = s => { const t = Math.round(s); return `PT${Math.floor(t / 60)}M${t % 60}S`; };

function info(l, slug) {
  const k = slugs.indexOf(slug), ep = require(`../../film/texts/${l}.json`).episodes[k];
  const name = ep.name[LANGS.indexOf(l)], u = UI[l];
  const years = /\d{4}/.test(ep.years) ? ep.years.replace(/\s*–\s*/, '–') : '';
  return { k, n: k + 1, ep, name, years, u,
    description: EPISODES[k][1].map(r => ep.rows[r][2]).join(' '),
    title: `${name}${years ? ` (${years})` : ''} · ${u.ep(k + 1)} · ${u.fort}`,
    thumb: `/film/${k + 1}.jpg`, video: `/film/mobile-v1/${k + 1}-mobile.mp4` };
}

function render(l, slug, { SITE, PLACES, url, esc, tr, head, foot }) {
  const x = info(l, slug), { u, ep, n } = x;
  const alt = LANGS.map(a => [a, url(a, slug)]).concat([['x-default', url('lv', slug)]]);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'VideoObject', name: x.name, description: x.description, thumbnailUrl: [SITE + x.thumb], uploadDate: PUBLISHED, duration: iso(ep.duration),
      contentUrl: SITE + x.video, url: url(l, slug), inLanguage: l, isFamilyFriendly: true, isAccessibleForFree: true,
      creator: { '@type': 'Organization', name: 'Dinaburga 1810', url: SITE + '/' },
      isPartOf: { '@type': 'CreativeWorkSeries', name: `${u.series} · ${u.fort}`, url: url(l, 'serial') },
      potentialAction: { '@type': 'SeekToAction', target: url(l, slug) + '?t={seek_to_second_number}', 'startOffset-input': 'required name=seek_to_second_number' } },
    { '@type': 'BreadcrumbList', itemListElement: [[u.fort, url(l)], [u.series, url(l, 'serial')], [x.name, url(l, slug)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ] };
  let h = head(l, x.title, x.description, url(l, slug), alt, SITE + x.thumb, ld, {
    robots: 'max-image-preview:large, max-video-preview:-1', type: 'video.episode',
    extra: `<meta property="og:image:width" content="1280">\n<meta property="og:image:height" content="720">\n<meta property="og:video" content="${SITE + x.video}">\n<meta property="og:video:type" content="video/mp4">\n<script src="/film/watch.js" defer></script>\n` });
  h += `<article class="feature episode"><p class="crumbs"><a href="/${l}/serial/">${esc(u.series)}</a> · ${esc(u.ep(n))}${x.years ? ' · ' + esc(x.years) : ''}</p>
<h1>${esc(x.name)}</h1>
<video id="episode" controls playsinline preload="none" width="1280" height="720" poster="${x.thumb}" src="${x.video}" data-fallback="https://github.com/CesarComando/krepost/releases/download/film-19/${n}-mobile.mp4"><track kind="subtitles" src="/film/${n}.${l}.vtt" srclang="${l}" label="${esc(u.subs)}" default></video>
<p class="lead">${esc(x.description)}</p>
<p class="cta"><a class="btn" href="/film/index.html?lang=${l}&amp;ep=${n}">${esc(u.full)} →</a></p>
<p><small>${esc(u.ai)}</small></p>
<h2>${esc(u.text)}</h2>
<p class="hint"><small>${esc(u.textD)}</small></p>
<ol class="script">${ep.rows.map(([a, , t]) => `<li><button type="button" data-t="${a}">${mmss(a)}</button><p>${esc(t)}</p></li>`).join('\n')}</ol>
<h2>${esc(u.places)}</h2>
<ul class="others">${EPISODES[x.k][2].map(s => `<li><a href="/${l}/${s}/">${esc(tr(l, PLACES.find(p => p[1] === s)[0]))}</a></li>`).join('')}</ul></article>
<nav class="sections">`;
  if (n > 1) h += `<a href="/${l}/${slugOf(n - 1)}/" rel="prev">‹ ${esc(u.prev)}: ${esc(info(l, slugOf(n - 1)).name)}</a>`;
  if (n < EPISODES.length) h += `<a href="/${l}/${slugOf(n + 1)}/" rel="next">${esc(u.next)}: ${esc(info(l, slugOf(n + 1)).name)} ›</a>`;
  return h + `<a href="/${l}/serial/">${esc(u.all)}</a></nav>` + foot(l);
}

// Запись о видео для sitemap.xml
function sitemap(l, slug, { SITE, esc }) {
  const x = info(l, slug);
  return `
    <video:video>
      <video:thumbnail_loc>${SITE + x.thumb}</video:thumbnail_loc>
      <video:title>${esc(x.name)}</video:title>
      <video:description>${esc(x.description)}</video:description>
      <video:content_loc>${SITE + x.video}</video:content_loc>
      <video:duration>${Math.round(x.ep.duration)}</video:duration>
      <video:publication_date>${PUBLISHED}</video:publication_date>
    </video:video>`;
}
module.exports = { slugs, slugOf, render, sitemap };
