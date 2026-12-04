import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const wasmPath = path.join(root, 'public', 'wasm', 'cevapi_engine.wasm');
const distDir = path.join(root, 'docs');

async function loadWasm() {
  const bytes = fs.readFileSync(wasmPath);
  const { instance } = await WebAssembly.instantiate(bytes);
  return instance.exports;
}

test('Rust/Wasm cevapi_engine calculates exact integer-cent AUD pricing, GST, catering & prep time', async () => {
  assert.ok(fs.existsSync(wasmPath), 'Compiled cevapi_engine.wasm must exist in public/wasm/');
  const ex = await loadWasm();

  assert.equal(ex.calc_line_total_cents(2800n, 2, 350n), 6300n);
  assert.equal(ex.calc_line_total_cents(2800n, 0, 350n), 0n);

  // AU GST included = 1/11th rounded to nearest cent
  assert.equal(ex.calc_au_gst_included_cents(1100n), 100n);
  assert.equal(ex.calc_au_gst_included_cents(2800n), 255n);

  // Combo loyalty discounts: <4 => 0%, 4..7 => 5%, 8+ => 10%
  assert.equal(ex.calc_combo_discount_cents(8400n, 3), 0n);
  assert.equal(ex.calc_combo_discount_cents(10000n, 4), 500n);
  assert.equal(ex.calc_combo_discount_cents(20000n, 8), 2000n);

  // Catering: 50 guests, tier 1 ($39) + sides ($7) = $46/pp -> $2300 - 5% = $2185 (218500c)
  assert.equal(ex.calc_catering_quote_cents(50, 1, 1, 0), 218500n);
  // 150 guests, tier 2 ($54) + drinks ($6) = $60/pp -> $9000 - 15% = $7650 (765000c)
  assert.equal(ex.calc_catering_quote_cents(150, 2, 0, 1), 765000n);

  // Kitchen prep estimate
  assert.equal(ex.estimate_prep_minutes(0, 1), 0);
  assert.equal(ex.estimate_prep_minutes(2, 0), 13);
  assert.equal(ex.estimate_prep_minutes(2, 1), 21);
});

test('Astro build outputs clean plastic-shine docs/ with thecevapiproject logo, Origigi 2026 banner, 3-item nav, and Wasm binary', () => {
  const indexHtmlPath = path.join(distDir, 'index.html');
  assert.ok(fs.existsSync(indexHtmlPath), 'docs/index.html must exist after npm run build');
  const html = fs.readFileSync(indexHtmlPath, 'utf8');

  assert.match(html, /thecevapiproject/);
  assert.match(html, /The Ćevapi Project/);
  assert.match(html, /15 Dhanga Djeembana Walk/);
  assert.match(html, /"@type":"Restaurant"/);
  assert.match(html, /NOSTALGIA/);
  assert.match(html, /THE ĆEVAPI/);
  assert.match(html, /WHOLESALE \/ RETAIL/);
  assert.match(html, /ORIGINALS ARE MOVING IN\./);
  assert.match(html, /WDFRD/);
  assert.match(html, /origigi-wordmark\.svg/);
  assert.match(html, /origigi-slogan\.svg/);
  assert.match(html, /origigi-wdfrd\.svg/);
  assert.match(html, /origigi-grease-paper\.webp/);
  assert.match(html, /hero-nostalgia-falling\.mp4/);
  assert.match(html, /hero-nostalgia-falling\.webm/);
  assert.match(html, /cevapi-laneway-fico\.mp4/);
  assert.match(html, /cevapi-laneway-fico\.webm/);
  assert.ok(
    html.indexOf('id="nostalgia"') < html.indexOf('id="the-cevapi"') &&
      html.indexOf('id="the-cevapi"') < html.indexOf('id="retail"'),
    'Section order must be #nostalgia -> #the-cevapi -> #retail'
  );
  assert.match(html, /origigi\.com\.au/);
  assert.match(html, /timeout\.com\/melbourne\/restaurants\/the-cevapi-project/);
  assert.match(html, /tiktok\.com\/@thecevapiproject/);
  assert.match(html, /Follow @thecevapiproject \(14K\+\)/);
  assert.match(html, /Franchise Me Baby/);

  assert.doesNotMatch(html, /Rust\/Wasm/i, 'Customer-facing HTML must not contain developer Rust/Wasm jargon');
  assert.doesNotMatch(html, /BOOK A TABLE/i, 'The Cevapi Project must not expose table bookings');
  assert.doesNotMatch(html, /TableBookingWidget/);
  assert.doesNotMatch(html, /InteractiveMenuOrder/);
  assert.doesNotMatch(html, /WhatsApp Video/);

  for (const rel of [
    '.nojekyll',
    'CNAME',
    'wasm/cevapi_engine.wasm',
    'media/hero-nostalgia-falling.mp4',
    'media/hero-nostalgia-falling.webm',
    'media/cevapi-laneway-fico.mp4',
    'media/cevapi-laneway-fico.webm',
    'images/hero-nostalgia-poster.webp',
    'images/cevapi-laneway-poster.webp',
    'images/origigi-grease-paper.webp',
    'images/origigi-wordmark.svg',
    'images/origigi-wordmark-burgundy.svg',
    'images/origigi-slogan.svg',
    'images/origigi-wdfrd.svg',
    'images/thecevapiproject-yugo-logo.svg',
    'images/smoke-embers-bg.webp',
    'favicon.svg',
    'robots.txt',
  ]) {
    assert.ok(fs.existsSync(path.join(distDir, rel)), `Missing docs asset: ${rel}`);
  }
});
