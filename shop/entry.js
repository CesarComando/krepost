// Плитка «Сувениры крепости» на главной. Пока магазин выключен (shop/config.js), ничего не показывает и не загружает.
(() => {
  if (!window.SHOP || window.SHOP.enabled !== true) return;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  Promise.all([load('shop/rules.js'), load('shop/text.js')]).then(() => {
    const R = window.SHOP_RULES, X = window.SHOP_TEXT, box = document.querySelector('#home .v2-bento');
    if (!box || R.problems(window.SHOP, false).length) return;
    const lang = document.documentElement.lang.slice(0, 2), n = Math.max(0, R.LANGS.indexOf(lang));
    const a = document.createElement('a'), b = document.createElement('strong'), s = document.createElement('span');
    a.id = 'shopRow'; a.className = 'exhibit-entry'; a.href = 'shop/?lang=' + R.LANGS[n]; b.textContent = X.title[n]; s.textContent = X.sub[n];
    a.append(b, s); box.after(a);
  }).catch(() => { /* без сети магазина нет */ });
})();
