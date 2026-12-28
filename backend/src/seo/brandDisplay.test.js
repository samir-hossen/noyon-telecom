import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPage } from './html.js';
import { brandHead, brandIntro, brandFaq, brandCategoryHead, brandCategoryIntro, brandGuides, categoryFaq, productGuides } from './content.js';

// Brand-page CTR fix (2026-12-18): /brand/xiaomi's title was "Xiaomi Mobile
// Parts Price in Bangladesh — Wholesale & Retail" but its meta, intro and
// FAQ carried 0 occurrences of "display price in Bangladesh" — the same gap
// fixed for /category/display (categoryDisplay.test.js). The fix is
// template-level and data-driven: the cheapest published Display price and
// the LCD/Original flags come from the brand's live range data
// (pages.js brandDisplayInfo), never invented. Live anchors (2026-12-18
// Merchant feed): Xiaomi displays from ৳799, Vivo from ৳899, Oppo from ৳949.
const XIAOMI_CATS = [
  { name: 'Camera', count: 634 }, { name: 'Speaker', count: 485 }, { name: 'Display', count: 318 },
  { name: 'Back Glass', count: 309 }, { name: 'Charging Logic', count: 287 }, { name: 'Flex', count: 260 },
];
const DISPLAY = { cheapestPrice: 799, hasLcd: true, hasOriginal: true };
const DISPLAY_NO_FLAGS = { cheapestPrice: 799, hasLcd: false, hasOriginal: false };

const SHELL = `<!doctype html><html lang="en"><head><title>Noyon Telecom</title><meta name="description" content="" /></head><body><div id="root"></div></body></html>`;

test('brand head with live range data: price phrase and cheapest price in meta', () => {
  const head = brandHead('Xiaomi', XIAOMI_CATS, 1, DISPLAY);
  assert.equal(head.title, 'Xiaomi Mobile Parts Price in Bangladesh — Wholesale & Retail');
  assert.match(head.description, /^Xiaomi display price in Bangladesh starts at ৳799 — wholesale & retail LCD and original displays, plus cameras and speakers\./);
  assert.ok(head.description.length <= 160, `meta ${head.description.length} chars must fit 160`);
  assert.equal(head.h1, 'Xiaomi Mobile Parts — Wholesale & Retail in Bangladesh');
});

test('brand head without range data is unchanged and invents no price', () => {
  const head = brandHead('Xiaomi', XIAOMI_CATS);
  assert.doesNotMatch(head.description, /display price in Bangladesh|৳/);
  assert.match(head.description, /Wholesale & retail Xiaomi spare parts in Bangladesh/);
});

test('brand head with no LCD/original in the range claims neither (and no OLED)', () => {
  const head = brandHead('Xiaomi', XIAOMI_CATS, 1, DISPLAY_NO_FLAGS);
  assert.match(head.description, /wholesale & retail displays/);
  assert.doesNotMatch(head.description, /LCD|original|OLED/);
});

test('brand intro leads with the price sentence from live data', () => {
  const intro = brandIntro('Xiaomi', XIAOMI_CATS, 357, { ...DISPLAY, sampleModels: ['Xiaomi Redmi K90', 'Xiaomi Poco X3 Pro'] });
  assert.match(intro, /^The Xiaomi display price in Bangladesh starts at ৳799 at Noyon Telecom \(wholesale & retail, Gulistan, Dhaka\) — LCD and original displays including the Xiaomi Redmi K90 display and Xiaomi Poco X3 Pro display\./);
  assert.match(intro, /Noyon Telecom supplies Xiaomi spare parts wholesale & retail/);
  const noData = brandIntro('Xiaomi', XIAOMI_CATS, 357);
  assert.doesNotMatch(noData, /display price in Bangladesh/); // delivery ৳100/120 is policy, not a product price
});

test('brand FAQ price question states the price; retail question present', () => {
  const faq = brandFaq('Xiaomi', XIAOMI_CATS, DISPLAY);
  const price = faq.find((f) => f.q === 'What is the Xiaomi display price in Bangladesh?');
  assert.ok(price, 'price FAQ must use the exact query phrase');
  assert.match(price.a, /The Xiaomi display price in Bangladesh starts at ৳799 at Noyon Telecom \(wholesale & retail, Gulistan, Dhaka\) for LCD and original displays/);
  assert.ok(faq.find((f) => f.q === 'Can I buy a single Xiaomi part at retail?'));
  const noData = brandFaq('Xiaomi', XIAOMI_CATS);
  assert.ok(noData.find((f) => f.q === 'What is the wholesale & retail price of Xiaomi parts?'));
  assert.equal(noData.some((f) => /৳(?!100 inside|120 outside)/.test(f.a)), false);
});

test('brand + display page gets the same price-led meta, intro and FAQ', () => {
  const head = brandCategoryHead('Vivo', 'Display', 273, 1, { cheapestPrice: 899, hasLcd: true, hasOriginal: true });
  assert.match(head.description, /^Vivo display price in Bangladesh starts at ৳899 — wholesale & retail LCD and original displays for 273 models/);
  assert.ok(head.description.length <= 160);
  const intro = brandCategoryIntro('Vivo', 'Display', 273, ['Vivo Y20'], { cheapestPrice: 899, hasLcd: true, hasOriginal: false });
  assert.match(intro, /^The Vivo display price in Bangladesh starts at ৳899 at Noyon Telecom \(wholesale & retail, Gulistan, Dhaka\) — LCD displays/);
  const faq = categoryFaq('Display', ['Vivo'], { cheapestPrice: 899, hasLcd: true, hasOriginal: true }, 'Vivo');
  const price = faq.find((f) => f.q === 'What is the Vivo display price in Bangladesh?');
  assert.ok(price);
  assert.match(price.a, /The Vivo display price in Bangladesh starts at ৳899/);
  // Non-display brand+category pages are untouched.
  const camera = brandCategoryHead('Vivo', 'Camera', 100, 1, DISPLAY);
  assert.doesNotMatch(camera.description, /display price in Bangladesh/);
});

test('brand guides: own display price guide first, cross-brand guides after', () => {
  assert.equal(brandGuides('Apple')[0].path, '/blog/iphone-display-dam-guide/');
  assert.equal(brandGuides('Xiaomi')[0].path, '/blog/xiaomi-display-dam-guide/');
  assert.equal(brandGuides('Vivo')[0].path, '/blog/vivo-display-dam-guide/');
  assert.equal(brandGuides('Oppo')[0].path, '/blog/oppo-display-dam-guide/');
  assert.equal(brandGuides('Samsung')[0].path, '/blog/samsung-display-dam-guide/');
  for (const brand of ['Xiaomi', 'Vivo', 'Oppo', 'Realme']) {
    const paths = brandGuides(brand).map((g) => g.path);
    assert.ok(paths.includes('/blog/brand-onujayi-mobile-display-dam-guide/'), `${brand} missing cross-brand guide`);
    assert.ok(paths.includes('/blog/ek-pis-display-parts-khucra-kena-guide/'), `${brand} missing retail guide`);
  }
  // Display category/product guide block links all four brand guides.
  const displayPaths = productGuides('display').map((g) => g.path);
  for (const p of ['/blog/samsung-display-dam-guide/', '/blog/xiaomi-display-dam-guide/', '/blog/vivo-display-dam-guide/', '/blog/oppo-display-dam-guide/']) {
    assert.ok(displayPaths.includes(p), `display guides missing ${p}`);
  }
});

test('rendered brand page carries the price sentence, FAQ and guide links', () => {
  const head = brandHead('Xiaomi', XIAOMI_CATS, 1, DISPLAY);
  const intro = brandIntro('Xiaomi', XIAOMI_CATS, 357, { ...DISPLAY, sampleModels: [] });
  const faq = brandFaq('Xiaomi', XIAOMI_CATS, DISPLAY);
  const html = renderPage(SHELL, {
    status: 200, kind: 'brand',
    head: { title: head.title, description: head.description, canonical: '/brand/xiaomi' },
    h1: head.h1, intro,
    breadcrumb: [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: 'Xiaomi', path: '/brand/xiaomi' }],
    categories: [{ name: 'Display', count: 318, path: '/brand/xiaomi/display' }],
    models: [], guides: brandGuides('Xiaomi'), products: [], faq,
    jsonLd: [{ id: 'faq', data: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } }],
  });
  assert.match(html, /Xiaomi display price in Bangladesh starts at ৳799/);
  assert.match(html, /What is the Xiaomi display price in Bangladesh\?/);
  assert.match(html, /href="\/blog\/xiaomi-display-dam-guide\/"/);
  assert.match(html, /ld-json-faq/);
});
