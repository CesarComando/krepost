// Проверка магазина перед выкладкой. Запуск: node tools/shop/check.js   (отпечаток ссылок: node tools/shop/check.js --print)
// SHOP_LINKS_SHA — отпечаток, который владелец сам кладёт в GitHub → Settings → Variables. Если кто-то (в том числе ИИ)
// поменяет ссылку оплаты, цену или данные продавца, отпечаток не совпадёт и сайт не выложится.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '../..');
global.window = {};
require(path.join(root, 'shop/config.js')); require(path.join(root, 'shop/rules.js'));
const S = window.SHOP, R = window.SHOP_RULES, bad = [];
if (/\b(sk|rk)_(live|test)_|whsec_/.test(fs.readdirSync(path.join(root, 'shop')).filter(f => /\.(js|html|css)$/.test(f)).map(f => fs.readFileSync(path.join(root, 'shop', f), 'utf8')).join('\n').replace(/^\s*\/\/.*$/gm, ''))) bad.push('в папке shop лежит секретный ключ Stripe');
const sha = crypto.createHash('sha256').update(JSON.stringify([S.seller, (S.items || []).map(i => [i.id, i.price, i.pay])])).digest('hex');
if (process.argv.includes('--print')) { console.log(sha); process.exit(0); }
if (S.enabled !== false) {
  bad.push(...R.problems(S, false));
  for (const i of S.items || []) if (!fs.existsSync(path.join(root, 'shop', i.photo || '?'))) bad.push(i.id + ': нет файла фото');
  if (process.env.SHOP_LINKS_SHA !== sha) bad.push('отпечаток ссылок не совпадает с SHOP_LINKS_SHA владельца');
}
if (bad.length) { console.error('Магазин: НЕЛЬЗЯ выкладывать\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(S.enabled ? 'Магазин включён, проверка пройдена' : 'Магазин выключен');
