// Creates the WeberPilot plans in Paddle and writes public/weberpilot/paddle-config.js.
// Needs Node 18 or newer. Safe to run again: it reuses what already exists.
//
//   PADDLE_API_KEY=...  PADDLE_CLIENT_TOKEN=...  node paddle/paddle-setup.mjs
//
// The API key is secret. Never put it on the website, in a chat or in Git.
// Only the client-side token (test_... or live_...) goes on the website.
import { readFile, writeFile } from 'node:fs/promises';

const KEY = process.env.PADDLE_API_KEY, TOKEN = process.env.PADDLE_CLIENT_TOKEN;
const stop = m => { console.error('\nStopped: ' + m + '\n'); process.exit(1); };
if (!KEY || !TOKEN) stop('set PADDLE_API_KEY and PADDLE_CLIENT_TOKEN first.');
const sandbox = KEY.includes('_sdbx');
if (!/^(test|live)_/.test(TOKEN)) stop('PADDLE_CLIENT_TOKEN must start with test_ or live_. Did you paste the API key by mistake?');
if (sandbox !== TOKEN.startsWith('test_')) stop('one key is sandbox and the other is live. Use both from the same Paddle account.');
const BASE = process.env.PADDLE_BASE_URL || (sandbox ? 'https://sandbox-api.paddle.com' : 'https://api.paddle.com');

// Prices in US dollars. `price` is the launch price, `next` the price from 1 February 2027. Both are in lib/weberpilot.json.
const { plans, launchEnds } = JSON.parse(await readFile(new URL('../lib/weberpilot.json', import.meta.url), 'utf8'));
const PLANS = plans.map(p => ({ ...p, text: p.lines.join(', ') }));
const YEAR_MONTHS = 10; // yearly = pay 10 months, get 12
const LAUNCH_END = Date.parse(launchEnds);
const launchOver = Number(process.env.NOW || Date.now()) >= LAUNCH_END;

async function api(method, path, body) {
  const r = await fetch(path.startsWith('http') ? path : BASE + path, {
    method, headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (r.ok) return j;
  const e = j.error || {};
  let hint = '';
  if (r.status === 401 || r.status === 403) hint = ' Check the API key and that it can read and write products and prices.';
  if (/tax.?categor/i.test(JSON.stringify(e))) hint = ' Ask Paddle to approve the SaaS tax category: Paddle > Catalog > Taxable categories.';
  stop(`${method} ${path} answered ${r.status}. ${e.detail || ''}${hint}`);
}
async function all(path) {
  const out = []; let next = path;
  while (next) { const j = await api('GET', next); out.push(...j.data); const p = j.meta?.pagination; next = p?.has_more ? p.next : null; }
  return out;
}
console.log(`Paddle ${sandbox ? 'SANDBOX (test)' : 'LIVE'}`);
const products = await all('/products?per_page=100&status=active'), prices = await all('/prices?per_page=100&status=active');

async function product(sku, name, description) {
  const hit = products.find(p => p.custom_data?.sku === sku);
  if (hit) {
    if (hit.description !== description) { await api('PATCH', '/products/' + hit.id, { description }); console.log('  updated  ' + name); } else console.log('  found    ' + name);
    return hit.id;
  }
  const { data } = await api('POST', '/products', { name, description, tax_category: 'saas', custom_data: { sku } });
  console.log('  created  ' + name); return data.id;
}
async function price(product_id, sku, name, dollars, billing_cycle) {
  const amount = String(Math.round(dollars * 100));
  const hit = prices.find(p => p.product_id === product_id && p.custom_data?.sku === sku && p.unit_price.amount === amount && p.unit_price.currency_code === 'USD');
  if (hit) { console.log(`  found    ${name} $${dollars}`); return hit.id; }
  const { data } = await api('POST', '/prices', {
    product_id, name, description: `WeberPilot ${sku}`, unit_price: { amount, currency_code: 'USD' },
    billing_cycle, quantity: { minimum: 1, maximum: 1 }, custom_data: { sku },
  });
  console.log(`  created  ${name} $${dollars}`); return data.id;
}
const out = launchOver ? { regular: {} } : { launch: {}, regular: {} };
for (const p of PLANS) {
  const k = p.id.toLowerCase(), id = await product('weberpilot-' + k, 'WeberPilot ' + p.id, p.text);
  // 6 months upfront, 20% off: one payment that does not renew. Only until 31 January.
  const six = () => price(id, `weberpilot-${k}-6months-launch`, '6 months upfront', p.price * 6 * 0.8, null);
  if (!launchOver) out.launch[p.id] = {
    m: await price(id, `weberpilot-${k}-monthly-launch`, 'Monthly launch price', p.price, { interval: 'month', frequency: 1 }), s: await six(),
  };
  else for (const old of prices.filter(x => x.product_id === id && /-launch$/.test(x.custom_data?.sku || ''))) {
    // from 1 February: nobody can buy the launch price any more. Running subscriptions keep it.
    await api('PATCH', '/prices/' + old.id, { status: 'archived' }); console.log(`  closed   ${p.id} launch price $${old.unit_price.amount / 100}`);
  }
  out.regular[p.id] = {
    m: await price(id, `weberpilot-${k}-monthly`, 'Monthly', p.next, { interval: 'month', frequency: 1 }),
    y: await price(id, `weberpilot-${k}-yearly`, 'Yearly', p.next * YEAR_MONTHS, { interval: 'year', frequency: 1 }),
  };
}

await writeFile(new URL('../public/weberpilot/paddle-config.js', import.meta.url), `// Safe to publish. Made by paddle-setup.mjs.\nwindow.WEBERPILOT_PADDLE = ${JSON.stringify({ environment: sandbox ? 'sandbox' : 'production', token: TOKEN, prices: out }, null, 2)};\n`);
console.log('\nDone. Build and upload the site again: the page now has the payment button.\n');
