const issue = require('./century.cjs');
const languages = ['lv','ru','en'];
const series = 'stories';
const article = `${series}/${issue.slug}`;
const city = 'https://www.daugavpils.lv/pilseta/par-daugavpili/pilsetas-zinas/read-8733';
const plan = 'https://www.visitdaugavpils.lv/wp-content/uploads/2019/12/Cietoksnis_A4_2019.pdf#page=2';

function render(l, slug, {SITE, SPOTS, PLACES, pairs, url, esc, tr}) {
  const t = issue[l], story = slug === article;
  const path = `/${l}/${article}/`, canonical = url(l,slug);
  const title = `${t.name} ${t.headline}`;
  const page = story ? title : `${t.section} · ${t.name}`;
  const desc = story ? t.desc : t.blurb;
  const items = issue.frames.map(([id,w,h],i)=>{
    const s = SPOTS.find(x=>x.id===id), p = pairs.find(x=>x.id===id);
    if (!p?.then || !p.now || !s || s.hidden || s.era || s.naz || s.blur || !t.scenes[i]) throw Error(`Check story frame ${id} (${l})`);
    return {s,p,w,h};
  });
  const image = `${SITE}/${items[0].p.then}`;
  const author = {'@type':'Organization', name:'Dinaburga 1810', url:SITE+'/'};
  const data = {'@type':'Article',headline:title, inLanguage:l, author, publisher:author,
    url:SITE+path,mainEntityOfPage:SITE+path, image:[image], description:t.desc, datePublished:issue.date,
    articleSection:t.section, citation:[city,plan],isPartOf:{'@type':'CollectionPage',url:url(l,series),name:t.section}};
  const ld = {'@context':'https://schema.org',...story ? data : {
    '@type':'CollectionPage',name:t.section, inLanguage:l,url:canonical,description:desc,hasPart:[data]}};
  const num = i=>String(i+1).padStart(2,'0');
  function frame(i){
    const {s,p,w,h}=items[i];
    const [name,caption]=t.scenes[i];
    const old = s.year.replace('-', '–'), recent = p.year;
    const place = PLACES.find(([g])=>g===s.group)[1];
    const source = s.source ? `<a href="${esc(s.source)}">Old Daugavpils</a> · ${t.anon}` : t.unknown;
    const now = p.own ? t.own : `<a href="${esc(p.page)}">${esc(p.author)} · Wikimedia Commons</a> · <a href="${esc(p.licUrl)}">${esc(p.lic)}</a> · ${t.license}`;
    const img = (file,date)=>`<img src="/${esc(file)}" alt="${esc(name)}, ${date}" width="${w}" height="${h}" ${i?'loading="lazy" decoding="async"':'fetchpriority="high"'}>`;
    return `<figure id="photo-${i+1}" class="${w<h?'portrait':i===5||i===10?'wide':''}">
<div class="slide" style="aspect-ratio:${w}/${h}">
${img(p.now,recent)}${img(p.then,old)}
<b>${old}</b><b>${recent}</b><i aria-hidden="true">↔</i>
<input type="range" min="0" max="100" value="50" aria-label="${esc(name)} · ${old} / ${recent}" dir="ltr"></div>
<figcaption><h3><span>${num(i)}</span>${esc(name)}</h3>
${story?`<p>${esc(caption)}</p>`:''}
<details><summary>${t.source}</summary>
<p><a href="/${p.then}">${t.old} · ${old} ↗</a> · ${source}</p>
<p><a href="/${p.now}">${t.recent} · ${recent} ↗</a> · ${now}</p>
<a href="/${l}/${place}/">${t.place} · ${esc(tr(l,s.group))} →</a></details></figcaption></figure>`;
  }
  const contents = `<nav class="contents wrap" aria-label="${t.inside}">
${t.chapters.map(([name],i)=>`<a href="${story?'':path}#chapter-${i+1}"><span>${num(i)}</span>${esc(name)} <em>↓</em></a>`).join('\n')}
</nav>`;
  function chapter([name,text],i){
    const start = i===0 ? 1 : i*5;
    return `<section class="chapter" id="chapter-${i+1}">
<div class="intro"><span>${num(i)} / 03</span><h2>${esc(name)}</h2><p>${esc(text)}</p>
${i===0?`<p>${esc(t.context)}</p><a href="${city}">${t.city} ↗</a>`:i===2?`<a href="${plan}">${t.plan} ↗</a>`:''}</div>
<div class="frames">${items.slice(start,i*5+5).map((_,j)=>frame(start+j)).join('\n')}</div>
${i===1?`<aside class="colour"><h3><a href="/?lang=${l}&amp;view=tn&amp;color=1">${t.paint} →</a></h3><p>${t.colors}</p></aside>`:''}
<a class="up" href="#top">${t.back} ↑</a></section>`;
  }
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page)} · Dinaburga 1810</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${canonical}">
${languages.concat('x-default').map(x=>`<link rel="alternate" hreflang="${x}" href="${url(x==='x-default'?'lv':x,slug)}">`).join('\n')}
<meta property="og:type" content="${story?'article':'website'}">
<meta property="og:site_name" content="Dinaburga 1810">
<meta property="og:title" content="${esc(page)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="${items[0].w}">
<meta property="og:image:height" content="${items[0].h}">
<meta property="og:image:alt" content="${esc(t.scenes[0][0])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#121918">
<link rel="icon" href="/icons/fort-192.png">
<link rel="stylesheet" href="/story/assets/fonts/fonts.css">
<link rel="stylesheet" href="/story/journal.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
<script defer src="/story/journal.js"></script>
</head>
<body id="top">
<header><div class="wrap"><a class="brand" href="/?lang=${l}"><img width="35" height="35" alt="" src="/icons/fort-192.png">Dinaburga <b>1810</b></a>
<nav>${languages.map(x=>`<a href="/${x}/${slug}/" hreflang="${x}" lang="${x}"${x===l?' aria-current="page"':''}>${x.toUpperCase()}</a>`).join('')}</nav></div></header>
<main><article>
<div class="dark"><div class="wrap cover">
<div class="copy">
${story?`<a class="kicker" href="/${l}/${series}/">← ${t.section}</a>`:`<h1>${t.section}</h1><p>${t.blurb}</p>`}
<div class="byline">${t.issue} · <time datetime="${issue.date}">${t.date}</time> · Dinaburga 1810</div>
${story?`<h1>${t.name} <em>${t.headline}</em></h1>`:`<h2><a href="${path}">${t.name} <em>${t.headline}</em></a></h2>`}
<p>${esc(t.lead)}</p>
${story?`<small>↔ &nbsp;${t.tip}</small>`:`<a class="read" href="${path}">${t.read} →</a>`}
</div>${frame(0)}</div></div>
${contents}
<div class="wrap">
<p class="note"><strong>${t.count}</strong> · ${t.note}</p>
${story?t.chapters.map(chapter).join('\n')+`<div class="outro"><p>${t.end}</p><a href="#photo-11">↑ 11 · ${t.scenes[10][0]}</a></div>`:''}
</div></article></main>
<footer><div class="wrap"><a href="/${l}/${series}/">${t.section}</a><a href="/?lang=${l}&amp;view=tn">${t.more} →</a>
<a href="/?lang=${l}&amp;view=tn&amp;color=1">${t.paint} →</a><a href="/?lang=${l}">${t.app} →</a></div></footer>
</body></html>
`;
}
module.exports = {render,slugs:[series,article],issue};
