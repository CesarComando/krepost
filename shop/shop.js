// Витрина. Деньги и данные карты через сайт не проходят: кнопка ведёт на страницу Stripe.
(() => {
const $ = id => document.getElementById(id), S = window.SHOP, R = window.SHOP_RULES, q = new URLSearchParams(location.search);
let pref; try { pref = JSON.parse(localStorage.getItem('krepost.lang')); } catch { /* нет хранилища */ }
let lang = String(q.get('lang') || pref || 'lv').slice(0, 2).toLowerCase(); if (!R.LANGS.includes(lang)) lang = 'lv';
const t = k => window.SHOP_TEXT[k][R.LANGS.indexOf(lang)], put = (id, s) => { $(id).textContent = s; };
const li = (id, list) => { for (const s of list) { const e = document.createElement('li'); e.textContent = s; $(id).append(e); } };
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
document.title = t('title') + ' — Dinaburga 1810'; put('title', t('title'));
// Тестовые ссылки Stripe работают только на своём компьютере
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
if (!S.enabled || R.problems(S, local).length) { put('intro', t('closed')); return; }
put('intro', t('sub')); $('info').hidden = false;
if (q.has('paid')) { put('paid', t('paid')); $('paid').hidden = false; }
const money = new Intl.NumberFormat(lang, { style: 'currency', currency: S.currency });
for (const it of S.items) {
  const c = document.createElement('article'); c.className = 'item';
  const img = document.createElement('img'); img.src = it.photo; img.alt = it.name[lang]; img.loading = 'lazy';
  const d = document.createElement('div'), n = document.createElement('strong'), z = document.createElement('small'), p = document.createElement('b'), i = document.createElement('small'), a = document.createElement('a');
  n.textContent = it.name[lang]; z.textContent = it.size; z.dir = 'ltr'; p.textContent = money.format(it.price); i.textContent = t('incl');
  a.className = 'cta'; a.rel = 'noopener'; a.textContent = t('buy');
  a.href = it.pay + '?locale=' + (lang === 'ar' ? 'auto' : lang); // арабского на странице Stripe нет
  d.append(n, z, p, i, a); c.append(img, d); $('items').append(c);
}
put('howT', t('howT')); li('how', [t('how1'), t('how2'), t('how3').replace('{d}', S.printDays)]);
put('rulesT', t('rulesT')); li('rules', [t('r1'), t('r2'), t('r3'), t('r4')]);
put('cancelT', t('cancelT')); put('cancelP', t('cancelP')); put('fName', t('fName')); put('fOrder', t('fOrder')); put('fMail', t('fMail')); put('cancelGo', t('next')); put('cancelS', t('check')); put('cancelM', t('confirm'));
put('sellerT', t('sellerT')); put('seller', [S.seller.name, S.seller.regNo, S.seller.address, S.seller.phone, S.seller.email].join('\n'));
$('cancelF').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target), body = [t('msg'), t('fName') + ': ' + f.get('name'), t('fOrder') + ': ' + f.get('order'), t('fMail') + ': ' + f.get('mail')].join('\n');
  put('cancelX', body); $('cancelM').href = 'mailto:' + S.seller.email + '?subject=' + encodeURIComponent('Atteikums no līguma') + '&body=' + encodeURIComponent(body);
  $('cancelR').hidden = false; $('cancelM').focus();
};
})();
