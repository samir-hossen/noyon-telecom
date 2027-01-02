import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePage, contactPage, productSeo, pagedModels, slugCandidates } from './pages.js';

test('invalid crawl URLs return a noindex 404 before any database lookup', async () => {
  for (const [path, page] of [
    ['/category/display', '999999999999999999999999999'],
    ['/category/display', '89478490'],
    ['/category/display', '2junk'], ['/category/display', '2.5'],
    ['/category/display', '-1'], ['/category/display', '0'],
    ['/category/display', ['1', '2']], ['/category/%E0%A4%A', undefined],
    ['/brand/samsung/display/extra', undefined], ['/product/a/b', undefined],
    ['/model/%2Ftest', undefined], ['/category', undefined], ['/unknown/route', undefined],
  ]) {
    const result = await resolvePage(path, { page });
    assert.equal(result.status, 404, `${path}?page=${page}`);
    assert.match(result.head.robots, /noindex/);
  }
});

test('existing charging-port category links still redirect permanently', async () => {
  for (const [path, location] of [
    ['/category/charging-port', '/category/charging-logic'],
    ['/brand/samsung/charging-port', '/brand/samsung/charging-logic'],
  ]) {
    assert.deepEqual(await resolvePage(path), { status: 301, location });
  }
});

test('legacy phone-listing 404s redirect to closest live page', async () => {
  for (const [path, location] of [
    ['/product/moto-g60-fusion-8gb-256gb-unofficial/', '/brand/motorola'],
    ['/product/oneplus-nord-ce4-5g-8gb-128gb-unofficial/', '/model/oneplus-nord-ce4'],
    ['/product/iqoo-z9x-8gb-128gb-unofficial-smartphone/', '/shop'],
    ['/product/rm-note-14-logic-board', '/product/xiaomi-redmi-note-14-logic-board'],
    ['/product/a16-sim-tray', '/product/samsung-galaxy-a16-sim-tray'],
    ['/product/a01core-sim-tray', '/product/samsung-galaxy-a01-core-sim-tray'],
    ['/product/a57-display', '/product/oppo-a57-display'],
    ['/model/iphone-12-pro-max-rear', '/model/iphone-12-pro-max'],
    ['/model/apple-iphone-16e', '/model/iphone-16e'],
    ['/model/galaxy-a36', '/model/samsung-galaxy-a36'],
    ['/model/samsung-a36', '/model/samsung-galaxy-a36'],
    ['/product/apple-iphone-16e-display', '/product/iphone-16e-display'],
    ['/product/galaxy-a36-display', '/product/samsung-galaxy-a36-display'],
    ['/product/samsung-a36-display', '/product/samsung-galaxy-a36-display'],
    ['/model/samsung-galaxy-a42-5g', '/product/samsung-galaxy-a42-5g-m42-5g-charging-port'],
  ]) {
    assert.deepEqual(await resolvePage(path), { status: 301, location });
  }
});

test('contact store JSON-LD matches the GBP listing (NAP + pin + Maps link)', () => {
  const page = contactPage();
  const store = page.jsonLd.find((b) => b.id === 'store');
  assert.ok(store, 'contact page carries the #store block');
  assert.equal(store.data.telephone, '+8801560047377');
  // One #store entity everywhere: same @type/alternateName as the shell.
  assert.deepEqual(store.data['@type'], ['Organization', 'MobilePhoneStore']);
  assert.ok(store.data.alternateName.includes('Noyon Telecom Gulistan'));
  assert.equal(store.data.address.streetAddress, '4/181 (5th Floor), Gulistan Shopping Complex, 2 B.B Avenue, Gulistan');
  // GBP pin (place_id 2596205877564379, cid 13875304182215759800), verified
  // 2026-12-05 against the public Maps listing — same pin as the homepage
  // shell and the SPA contact page.
  assert.deepEqual(store.data.geo, { '@type': 'GeoCoordinates', latitude: 23.724682, longitude: 90.411516 });
  assert.equal(store.data.hasMap, 'https://www.google.com/maps?cid=13875304182215759800');
  assert.deepEqual(store.data.sameAs, [
    'https://www.google.com/maps?cid=13875304182215759800',
    'https://www.instagram.com/noyontelecom2.0',
  ]);
});

test('single-grade Original display meta does not repeat the same price twice', () => {
  const seo = productSeo({
    name: 'Honor 600 Display', category: 'Display', categories: ['Display'],
    price: 11799, priceStatus: 'published', qualityOptions: [{ label: 'Original', price: 11799 }],
  });
  assert.doesNotMatch(seo.description, /৳11,799, Original ৳11,799/);
  assert.match(seo.description, /price in Bangladesh at ৳11,799 — wholesale & retail/);
});

test('pagedModels rotates distinct slices across pages without leaving >120 models orphaned', () => {
  const all = Array.from({ length: 260 }, (_, i) => ({ slug: `m-${i}`, name: `Model ${i}`, count: 1 }));
  assert.equal(pagedModels(all, 1).length, 120);
  assert.equal(pagedModels(all, 1)[0].path, '/model/m-0');
  assert.equal(pagedModels(all, 2)[0].path, '/model/m-120');
  assert.equal(pagedModels(all, 3).length, 120); // wraps so deep pages keep discovering
  assert.equal(pagedModels(all, 3)[0].path, '/model/m-240');
  assert.equal(contactPage().head.title.length <= 65, true);
  assert.equal(contactPage().head.description.length <= 160, true);
});

test('back-cover and brand-alias URLs 301 to canonical pages without chains', async () => {
  for (const [path, location] of [
    ['/category/back-cover', '/category/back-glass'],
    ['/brand/samsung/back-cover', '/brand/samsung/back-glass'],
    ['/brand/google/back-cover', '/brand/google-pixel/back-glass'],
    ['/brand/iphone', '/brand/apple'],
    ['/brand/pixel', '/brand/google-pixel'],
    ['/brand/redmi', '/brand/xiaomi'],
    ['/category/google', '/brand/google-pixel'],
    ['/category/display/google', '/brand/google-pixel/display'],
  ]) {
    assert.deepEqual(await resolvePage(path), { status: 301, location }, path);
  }
});

test('slugCandidates covers brand-prefix/shortened dead guesses', () => {
  assert.ok(slugCandidates('apple-iphone-15-display').includes('iphone-15-display'));
  assert.ok(slugCandidates('galaxy-a55-display').includes('samsung-galaxy-a55-display'));
  assert.ok(slugCandidates('samsung-a55-display').includes('samsung-galaxy-a55-display'));
  assert.ok(slugCandidates('redmi-note-13-display').includes('xiaomi-redmi-note-13-display'));
  assert.ok(slugCandidates('pixel-8-display').includes('google-pixel-8-display'));
  assert.ok(slugCandidates('moto-g85-display').includes('motorola-moto-g85-display'));
  assert.ok(slugCandidates('samsung-galaxy-a52-5g').includes('samsung-galaxy-a52'));
  assert.ok(slugCandidates('oneplus-nord-ce4-8gb-128gb-unofficial').includes('oneplus-nord-ce4'));
  assert.ok(!slugCandidates('vivo-y20-display').includes('vivo-y20-display'));
});
