// Общие правила магазина: ими пользуются и страница, и проверка перед выкладкой (tools/shop/check.js).
(root => {
  const LANGS = ['ru', 'lv', 'en', 'de', 'pl', 'lt', 'fr', 'es', 'et', 'cs', 'it', 'zh', 'ar'];
  const LIVE = /^https:\/\/buy\.stripe\.com\/(?!test_)[A-Za-z0-9]{8,}$/, TEST = /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]{8,}$/;
  const full = s => typeof s === 'string' && s.trim().length > 0;
  function problems(shop, allowTest) {
    const out = [], s = (shop && shop.seller) || {}, seen = new Set(), links = new Set();
    for (const k of ['name', 'regNo', 'address', 'phone', 'email']) if (!full(s[k])) out.push('seller.' + k);
    if (full(s.email) && !/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(s.email)) out.push('seller.email: формат');
    if (!full(shop.printDays)) out.push('printDays');
    if (shop.currency !== 'EUR') out.push('currency');
    if (!Array.isArray(shop.items) || !shop.items.length) out.push('items: пусто');
    for (const it of shop.items || []) {
      const id = it.id || '?';
      if (!/^[a-z0-9-]+$/.test(it.id || '') || seen.has(id)) out.push(id + ': id');
      seen.add(id);
      if (!(typeof it.price === 'number' && it.price > 0)) out.push(id + ': price');
      if (!full(it.size)) out.push(id + ': size');
      if (!/^photos\/[\w.-]+\.(jpg|webp|png)$/.test(it.photo || '')) out.push(id + ': photo');
      if (!(LIVE.test(it.pay || '') || (allowTest && TEST.test(it.pay || '')))) out.push(id + ': pay — не боевая ссылка buy.stripe.com');
      if (links.has(it.pay)) out.push(id + ': pay — ссылка повторяется');
      links.add(it.pay);
      for (const l of LANGS) if (!full((it.name || {})[l])) out.push(id + ': name.' + l);
    }
    return out;
  }
  root.SHOP_RULES = { LANGS, problems };
})(typeof window === 'undefined' ? globalThis : window);
