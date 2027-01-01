/* Отдельные страницы мест крепости для Google (30.11.2026, просьба Дайниса).
   Запуск из корня репозитория:  node tools/seo/make_pages.js
   Берёт данные приложения (spots.js, history.js, guide.js, i18n-lv.js, i18n-en.js) и пишет:
     ru/, lv/, en/ — страница-список мест + по странице на каждое место (index.html),
     sitemap.xml, robots.txt.
   Руками эти файлы НЕ править — поменяли текст в приложении, запустили скрипт заново. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const SITE = 'https://dinaburga1810.lv';
global.window = {};
for (const f of ['spots.js', 'history.js', 'guide.js', 'i18n-lv.js', 'i18n-en.js', 'i18n-cs.js', 'guide-cs.js']) require(path.join(ROOT, f));
// Чешский (30.11.2026): данные в формате остальных языков (I18N_UI + I18N_DATA), тексты гида — GUIDE_TEXTS.cs по номеру остановки
window.I18N.cs = Object.assign({ ui: window.I18N_UI.cs }, window.I18N_DATA.cs);
const SPOTS = window.SPOTS_DATA, HIST = window.HISTORY_DATA, GD = window.GUIDE_DATA, I18N = window.I18N;
const LANGS = ['ru', 'lv', 'en', 'cs'];
const FORT = { ru: 'Даугавпилсская крепость', lv: 'Daugavpils cietoksnis', en: 'Daugavpils Fortress', cs: 'Daugavpilská pevnost' };

// Места: группа приложения → адрес страницы (латиницей, один на все языки — так проще связать языки между собой)
const PLACES = [
  ['Михайловские ворота', 'mihaila-varti'],
  ['Николаевские ворота', 'nikolaja-varti'],
  ['Александровские ворота', 'aleksandra-varti'],
  ['Константиновские ворота', 'konstantina-varti'],
  ['Собор', 'katedrale'],
  ['Комендантский дом', 'komandanta-maja'],
  ['Комендантский сад и парк', 'komandanta-darzs'],
  ['Инженерный арсенал', 'inzenieru-arsenals'],
  ['Артиллерийский арсенал', 'artilerijas-arsenals'],
  ['Военный госпиталь', 'kara-hospitalis'],
  ['Водоподъёмное здание', 'udenstornis'],
  ['Редюиты и валы', 'reduti-un-vali'],
  ['Мосты и дороги', 'tilti-un-celi'],
  ['Улицы и здания', 'ielas-un-ekas'],
];

const UI = {
  ru: { site: 'Даугавпилсская крепость — тогда и сейчас', places: 'Места Даугавпилсской крепости', placesD: 'История мест Даугавпилсской крепости: старые фотографии, рассказы и аудиогид. Встаньте туда, где стоял фотограф сто лет назад.',
        open: '📷 Открыть в приложении', openD: 'Найдите точку, откуда снимал фотограф, и сравните «тогда и сейчас».', photos: 'Старые фотографии', history: 'История', audio: 'Аудиогид', text: 'Текст рассказа', other: 'Другие места крепости', all: 'Все места', app: 'Приложение «Крепость сквозь время»', free: 'Бесплатно, без регистрации, 13 языков.', src: 'Источник фото' },
  lv: { site: 'Daugavpils cietoksnis — toreiz un tagad', places: 'Daugavpils cietokšņa vietas', placesD: 'Daugavpils cietokšņa vietu vēsture: senas fotogrāfijas, stāsti un audiogids. Nostājies tur, kur pirms simts gadiem stāvēja fotogrāfs.',
        open: '📷 Atvērt lietotnē', openD: 'Atrodi vietu, no kuras fotografēja fotogrāfs, un salīdzini «toreiz un tagad».', photos: 'Senas fotogrāfijas', history: 'Vēsture', audio: 'Audiogids', text: 'Stāsta teksts', other: 'Citas cietokšņa vietas', all: 'Visas vietas', app: 'Lietotne «Cietoksnis laika gaitā»', free: 'Bez maksas, bez reģistrācijas, 13 valodās.', src: 'Foto avots' },
  en: { site: 'Daugavpils Fortress — then and now', places: 'Places of Daugavpils Fortress', placesD: 'History of the places of Daugavpils Fortress: old photographs, stories and an audio guide. Stand where the photographer stood a hundred years ago.',
        open: '📷 Open in the app', openD: 'Find the spot where the photographer stood and compare “then and now”.', photos: 'Old photographs', history: 'History', audio: 'Audio guide', text: 'Transcript', other: 'Other places in the fortress', all: 'All places', app: 'App “Fortress Through Time”', free: 'Free, no sign-up, 13 languages.', src: 'Photo source' },
  cs: { site: 'Daugavpilská pevnost – tehdy a teď', places: 'Místa Daugavpilské pevnosti', placesD: 'Historie míst Daugavpilské pevnosti: staré fotografie, příběhy a audioprůvodce. Postavte se tam, kde před sto lety stál fotograf.',
        open: '📷 Otevřít v aplikaci', openD: 'Najděte místo, odkud fotograf snímal, a porovnejte „tehdy a teď“.', photos: 'Staré fotografie', history: 'Historie', audio: 'Audioprůvodce', text: 'Text příběhu', other: 'Další místa pevnosti', all: 'Všechna místa', app: 'Aplikace „Pevnost v proudu času“', free: 'Zdarma, bez registrace, 13 jazyků.', src: 'Zdroj fotografie' },
};

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const D = l => (l === 'ru' ? null : I18N[l]);
function tr(l, ru) {
  const d = D(l); if (!d) return ru;
  const t = (d.titles && d.titles[ru]) || (d.ui && d.ui[ru]); if (t) return t;
  for (const [re, out] of d.patterns || []) { const m = String(ru).match(new RegExp(re)); if (m) return out.replace(/\{(\d)\}/g, (x, i) => m[+i + 1]); } // «Редюиты, вид 1» → «Reduits, view 1»
  return ru;
}
function hist(l, g) { const d = D(l); const h = d ? d.history : HIST; return (h.groups && h.groups[g] && h.groups[g].text) || (HIST.groups[g] && HIST.groups[g].text) || []; }
function stopText(l, s) { if (l === 'ru') return s.text; const gx = (window.GUIDE_TEXTS || {})[l]; return (s.texts && s.texts[l]) || (gx && gx[s.n]) || ''; }
// Описание для Google: целые предложения, не длиннее ~160 знаков (без обрыва на середине)
function desc(l, g) {
  const t = hist(l, g).join(' ').replace(/\s+/g, ' ').trim();
  const sent = t.match(/[^.!?…]+(?:[.!?…]+(?=\s|$)|$)/g) || [t];
  let out = '';
  for (const x of sent) { const n = (out + ' ' + x.trim()).trim(); if (n.length > 160 && out) break; out = n; }
  if (out.length > 200) out = out.slice(0, 197).replace(/[\s,;:—–]+\S*$/, '') + '…';
  return out;
}
// Год на языке страницы (как yearT в i18n.js): «ок. 1910» → «c. 1910», «1920-е» → «1920s»
const APPROX = { lv: 'ap. ', en: 'c. ', cs: 'asi ' }, DECADE = { lv: d => d + '. gadi', en: d => d + 's', cs: d => d.slice(2) === '00' ? 'léta ' + d : d.slice(2) + '. léta' }, BEFORE = { lv: d => 'līdz ' + d, en: d => 'before ' + d, cs: d => 'před ' + d };
function yr(l, y) {
  if (!y || l === 'ru') return y;
  const t = tr(l, y); if (t !== y) return t;
  return String(y).replace(/^ок\. /, APPROX[l]).replace(/^до (\d{4})/, (m, d) => BEFORE[l](d)).replace(/(\d{4})-е/g, (m, d) => DECADE[l](d));
}
// Те же снимки, что видит посетитель: без скрытых, без периода училища и без снимков с символикой
const photosOf = g => SPOTS.filter(s => s.group === g && !s.hidden && !s.era && !s.naz && !s.blur).slice(0, 8);
function geoOf(g) {
  const st = GD.stops.find(s => s.group === g && s.pos); if (st) return st.pos;
  const p = SPOTS.filter(s => s.group === g && s.lat); if (!p.length) return null;
  return [p.reduce((a, s) => a + s.lat, 0) / p.length, p.reduce((a, s) => a + s.lng, 0) / p.length];
}
const url = (l, slug) => `${SITE}/${l}/${slug ? slug + '/' : ''}`;
const appUrl = (l, g) => `/?lang=${l}` + (g ? `&obj=${encodeURIComponent(g)}` : '');

function head(l, title, description, canon, alt, image, ld, { robots = 'max-image-preview:large', type = 'website', extra = '' } = {}) {
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="${robots}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canon}">
${alt.map(([hl, h]) => `<link rel="alternate" hreflang="${hl}" href="${h}">`).join('\n')}
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${image}">
${extra}<meta name="theme-color" content="#17130f">
<link rel="icon" href="/icons/fort-192.png">
<link rel="stylesheet" href="/seo.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header><a class="brand" href="/${l}/">Dinaburga 1810</a><nav>${alt.filter(([x])=>x!=='x-default').map(([x,href]) => `<a href="${href.replace(SITE, '')}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('')}</nav></header>
<main>`;
}
const foot = l => `</main>
<footer><p><b>${esc(UI[l].app)}</b> — ${esc(UI[l].free)}</p><p><a href="${appUrl(l)}">dinaburga1810.lv</a></p></footer>
</body>
</html>
`;

function placePage(l, g, slug, i) {
  const u = UI[l], name = tr(l, g), d = desc(l, g), ph = photosOf(g), geo = geoOf(g);
  const stops = GD.stops.filter(s => s.group === g);
  const img = SITE + '/' + ((stops[0] && stops[0].img) || (ph[0] && ph[0].src) || 'photos/hero.jpg');
  const alt = LANGS.map(x => [x, url(x, slug)]).concat([['x-default', url('en', slug)]]);
  const ld = { '@context': 'https://schema.org', '@type': 'TouristAttraction', name, description: d, url: url(l, slug), image: img, inLanguage: l,
    isPartOf: { '@type': 'TouristAttraction', name: FORT[l], url: SITE + '/' },
    address: { '@type': 'PostalAddress', addressLocality: 'Daugavpils', addressCountry: 'LV' } };
  if (geo) ld.geo = { '@type': 'GeoCoordinates', latitude: +geo[0].toFixed(6), longitude: +geo[1].toFixed(6) };
  const aud = stops.filter(s => s.audio && s.audio[l]);
  if (aud.length) ld.subjectOf = aud.map(s => ({ '@type': 'AudioObject', name: tr(l, s.title), contentUrl: SITE + '/' + s.audio[l], encodingFormat: 'audio/mpeg', inLanguage: l, transcript: stopText(l, s) || undefined }));
  let h = head(l, `${name} — ${u.site}`, d, url(l, slug), alt, img, ld);
  h += `\n<p class="crumbs"><a href="/${l}/">${esc(u.all)}</a></p>\n<h1>${esc(name)}</h1>\n<p class="lead">${esc(d)}</p>\n`;
  h += `<p class="cta"><a class="btn" href="${appUrl(l, g)}">${esc(u.open)}</a><br><small>${esc(u.openD)}</small></p>\n`;
  if (ph.length) {
    h += `<h2>${esc(u.photos)}</h2>\n<div class="grid">\n`;
    for (const s of ph) h += `<figure><img src="/${s.thumb}" alt="${esc(tr(l, s.title))}${s.year ? ', ' + esc(yr(l, s.year)) : ''}" loading="lazy" width="320" height="240"><figcaption>${esc(tr(l, s.title))}${s.year ? ' · ' + esc(yr(l, s.year)) : ''}</figcaption></figure>\n`;
    h += `</div>\n`;
  }
  const ht = hist(l, g);
  if (ht.length) { h += `<h2>${esc(u.history)}</h2>\n`; for (const p of ht) h += `<p>${esc(p)}</p>\n`; }
  for (const s of stops) {
    const t = stopText(l, s), a = s.audio && s.audio[l];
    if (!t && !a) continue;
    h += `<h2>🎧 ${esc(u.audio)}: ${esc(tr(l, s.title))}</h2>\n`;
    if (a) h += `<audio controls preload="none" src="/${a}"></audio>\n`;
    if (t) h += `<details><summary>${esc(u.text)}</summary>${t.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</details>\n`;
  }
  h += `<h2>${esc(u.other)}</h2>\n<ul class="others">${PLACES.filter(p => p[0] !== g).map(([g2, s2]) => `<li><a href="/${l}/${s2}/">${esc(tr(l, g2))}</a></li>`).join('')}</ul>\n`;
  return h + foot(l);
}

function listPage(l) {
  const u = UI[l], alt = LANGS.map(x => [x, url(x)]).concat([['x-default', url('en')]]);
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: u.places, itemListElement: PLACES.map(([g, s], i) => ({ '@type': 'ListItem', position: i + 1, url: url(l, s), name: tr(l, g) })) };
  let h = head(l, `${u.places} — Dinaburga 1810`, u.placesD, url(l), alt, SITE + '/photos/hero.jpg', ld);
  h += `\n<h1>${esc(u.places)}</h1>\n<p class="lead">${esc(u.placesD)}</p>\n<p class="cta"><a class="btn" href="${appUrl(l)}">${esc(u.open)}</a></p>\n<div class="grid">\n`;
  for (const [g, s] of PLACES) { const p = photosOf(g)[0]; h += `<a class="card" href="/${l}/${s}/">${p ? `<img src="/${p.thumb}" alt="" loading="lazy" width="320" height="240">` : ''}<span>${esc(tr(l, g))}</span></a>\n`; }
  return h + `</div>\n` + sections(l) + foot(l);
}

const features = require('./sections.cjs');
const journal = require('./stories.cjs');
const film = require('./episodes.cjs');
const featuredLangs = Object.keys(features);
const sectionLangs = slug => features.lv[slug] || journal.slugs.includes(slug) || film.slugs.includes(slug) ? featuredLangs : LANGS;
function sections(l,except='') {
  if (!features[l]) return '';
  const items = Object.entries(features[l]).filter(([slug])=>slug!==except);
  items.unshift(['stories',[journal.issue[l].section]]);
  return '<nav class="sections">'+items.map(([slug,[label]])=>`<a href="/${l}/${slug}/">${esc(label)}</a>`).join('')+'</nav>';
}
function featurePage(l,slug) {
  const [name,description,action,detail,view] = features[l][slug];
  const index = featuredLangs.indexOf(l);
  const title=name+' · '+FORT[l];
  const image = slug==='serial' ? '/film/6.jpg' : slug==='then-and-now' ? '/story/assets/nikolaja-2026-aligned.webp' : '/story/assets/hero.webp';
  const alt=featuredLangs.map(x=>[x,url(x,slug)]).concat([['x-default',url('lv',slug)]]);
  const ld={'@context':'https://schema.org','@type':'WebPage',name:title,description,url:url(l,slug),inLanguage:l,image:SITE+image};
  let h=head(l,title,description,url(l,slug),alt,SITE+image,ld);
  h+=`<article class="feature"><p class="crumbs">${esc(FORT[l])}</p><h1>${esc(name)}</h1>
<p class="lead">${esc(description)}</p><p class="cta"><a class="btn" href="/?lang=${l}&amp;view=${view}">${esc(action)} →</a></p>
<img class="cover" src="${image}" alt=""><p>${esc(detail)}</p>`;
  if(slug==='serial'){
    const {episodes} = require('../../film/texts/'+l+'.json');
    h+='<ol class="episodes">'+episodes.map(ep=>`<li><a href="/${l}/${film.slugOf(ep.i)}/">${esc(ep.name[index])}</a> <small>${esc(ep.years)}</small></li>`).join('')+'</ol>';
  } else if(slug==='route'||slug==='audioguide'){
    h+='<ol class="stops">'+GD.stops.map(stop=>{
      const place=PLACES.find(([g])=>g===stop.group);
      const title=esc(tr(l,stop.title));
      const link=place?`<a href="/${l}/${place[1]}/">${title}</a>`:title;
      const audio=stop.audio?.[l];
      return '<li>'+link+(slug==='audioguide'&&audio?`<audio controls preload="none" src="/${audio}"></audio>`:'')+'</li>';
    }).join('')+'</ol>';
  } else if(slug==='photoarchive'||slug==='then-and-now'){
    const text=journal.issue[l];
    h+=`<p><a href="/${l}/stories/${journal.issue.slug}/">${text.name} ${text.headline} →</a></p>
    <p><a href="/?lang=${l}&amp;view=tn&amp;color=1">${text.paint} →</a></p>`;
    const places=slug==='photoarchive'?PLACES:PLACES.filter(([g])=>window.TN_PAIRS.some(p=>SPOTS.some(s=>s.id===p.id&&s.group===g&&!s.era&&!s.hidden)));
    h+='<ul class="others">'+places.map(([g,s])=>`<li><a href="/${l}/${s}/">${esc(tr(l,g))}</a></li>`).join('')+'</ul>';
  } else if(slug==='book'){
    const preview=['book_RU','gramata_LV','book_EN'][index];
    h+=`<a href="/books/preview/Dinaburga1810_${preview}_preview.pdf">${['Прочитать начало','Lasīt sākumu','Read a sample'][index]} · PDF</a>`;
  }
  return h+'</article>'+sections(l,slug)+foot(l);
}
require('../../tn.js');
const out = [];
for (const l of LANGS) {
  fs.mkdirSync(path.join(ROOT, l), { recursive: true });
  fs.writeFileSync(path.join(ROOT, l, 'index.html'), listPage(l)); out.push(url(l));
  if(features[l]) for(const slug of journal.slugs){
    fs.mkdirSync(path.join(ROOT,l,slug),{recursive:true});
    fs.writeFileSync(path.join(ROOT,l,slug,'index.html'),journal.render(l,slug,{SITE,SPOTS,PLACES,pairs:window.TN_PAIRS,url,esc,tr}));
    out.push(url(l,slug));
  }
  if(features[l]) for(const slug of film.slugs){
    fs.mkdirSync(path.join(ROOT,l,slug),{recursive:true});
    fs.writeFileSync(path.join(ROOT,l,slug,'index.html'),film.render(l,slug,{SITE,PLACES,url,esc,tr,head,foot}));
    out.push(url(l,slug));
  }
  for(const slug of Object.keys(features[l]||{})){
    fs.mkdirSync(path.join(ROOT,l,slug),{recursive:true});
    fs.writeFileSync(path.join(ROOT,l,slug,'index.html'),featurePage(l,slug));
    out.push(url(l,slug));
  }
  PLACES.forEach(([g, slug], i) => {
    if (!HIST.groups[g]) throw new Error('нет истории для ' + g);
    fs.mkdirSync(path.join(ROOT, l, slug), { recursive: true });
    fs.writeFileSync(path.join(ROOT, l, slug, 'index.html'), placePage(l, g, slug, i)); out.push(url(l, slug));
  });
}
const videoOf = u => { const [l, ...rest] = u.replace(SITE + '/', '').split('/').filter(Boolean); const slug = rest.join('/'); return film.slugs.includes(slug) ? film.sitemap(l, slug, { SITE, esc }) : ''; };
const today = new Date().toISOString().slice(0, 10);
const altOf = u => { const m = u.replace(SITE + '/', '').split('/'); const slug = m.slice(1).filter(Boolean).join('/'); return sectionLangs(slug).map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${url(x, slug)}"/>`).join('\n'); };
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod></url>
${out.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod>\n${altOf(u)}${videoOf(u)}\n  </url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('страниц:', out.length, '+ sitemap.xml, robots.txt');
