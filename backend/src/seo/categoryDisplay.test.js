import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPage } from './html.js';
import { categoryHead, categoryIntro, categoryFaq } from './content.js';

// /category/display reoptimization (Search Console, last 7 days 30 Nov–
// 6 Dec 2026): 10 clicks at avg position 9.2 — the worst of the top 10
// pages, while product pages rank 5.2–6.9. The page never writes the exact
// query phrase "display price in Bangladesh" in its title, meta, intro or
// FAQ, and its price question never states a price. The fix below is
// template-level (categoryHead/categoryIntro/categoryFaq) and data-driven:
// the cheapest published Display price and the LCD/Original flags come from
// the live range data (pages.js categoryDisplayInfo), never invented.
// Live anchor (2026-12-08): cheapest published Display is the BlackBerry
// Curve 9220 Display at ৳549 (feed + live product page); IPS and Original
// grades exist on Display products (e.g. Pixel 7 Pro, PR #38 data).
const DISPLAY = { cheapestPrice: 549, hasLcd: true, hasOriginal: true };
const DISPLAY_NO_FLAGS = { cheapestPrice: 549, hasLcd: false, hasOriginal: false };

const SHELL = `<!doctype html><html lang="en"><head><title>Noyon Telecom</title><meta name="description" content="" /></head><body><div id="root"></div></body></html>`;

test('display category head with live range data: price phrase in title and meta', () => {
  const head = categoryHead('Display', 1, DISPLAY);
  assert.equal(head.title, 'Mobile Display Price in Bangladesh — from ৳549 | Noyon Telecom');
  assert.match(head.description, /Mobile display price in Bangladesh — wholesale & retail LCD, OLED and original displays from ৳549/);
  assert.match(head.description, /Pre-tested, 7-day testing warranty, Gulistan, Dhaka/);
  assert.ok(head.description.length <= 160, `meta ${head.description.length} chars must fit 160`);
  // H1 is unchanged — the visible headline keeps the wholesale wording.
  assert.equal(head.h1, 'Mobile Display Wholesale & Retail in Bangladesh');
});

test('category heads lead with the price phrase even without range data', () => {
  const noData = categoryHead('Display');
  assert.equal(noData.title, 'Mobile Display Price in Bangladesh — Wholesale & Retail');
  assert.match(noData.description, /^Mobile Display price in Bangladesh/);
  const camera = categoryHead('Camera', 1, DISPLAY);
  assert.equal(camera.title, 'Mobile Camera Price in Bangladesh — Wholesale & Retail');
  assert.match(camera.description, /^Mobile Camera price in Bangladesh/);
  assert.doesNotMatch(camera.description, /display price in Bangladesh/);
});

test('display category head with no LCD/original in the range claims neither', () => {
  const head = categoryHead('Display', 1, DISPLAY_NO_FLAGS);
  assert.match(head.description, /wholesale & retail OLED displays from ৳549/);
  assert.doesNotMatch(head.description, /LCD/);
  assert.doesNotMatch(head.description, /original/);
});

test('display category head page 2 keeps the price phrase and the page marker', () => {
  const head = categoryHead('Display', 2, DISPLAY);
  assert.match(head.title, /Mobile Display Price in Bangladesh — Wholesale & Retail — Page 2/);
  assert.match(head.description, /^Page 2: Mobile display price in Bangladesh/);
});

test('display category intro leads with the price sentence from live data', () => {
  const intro = categoryIntro('Display', DISPLAY);
  assert.match(intro, /^The mobile display price in Bangladesh starts at ৳549 at Noyon Telecom \(wholesale & retail, Gulistan, Dhaka\) — LCD, OLED and original displays, pre-tested with a 7-day testing warranty\./);
  // The existing intro text is kept after the new sentence.
  assert.match(intro, /buy a single display at retail/);
  const noData = categoryIntro('Display');
  assert.match(noData, /^Check the mobile display price in Bangladesh by exact model below/);
  assert.match(noData, /Noyon Telecom lists mobile phone display assemblies/);
});

test('display category FAQ price question states the price', () => {
  const faq = categoryFaq('Display', ['Samsung', 'Vivo', 'Oppo', 'Xiaomi'], DISPLAY);
  const price = faq.find((f) => f.q === 'What is the mobile display price in Bangladesh?');
  assert.ok(price, 'price FAQ must use the exact query phrase');
  assert.match(price.a, /The mobile display price in Bangladesh starts at ৳549 at Noyon Telecom \(wholesale & retail, Gulistan, Dhaka\)/);
  assert.match(price.a, /Prices depend on the model and quality grade/);
  const noData = categoryFaq('Display', ['Samsung']);
  const oldPrice = noData.find((f) => f.q === 'What is the mobile display price in Bangladesh?');
  assert.ok(oldPrice, 'without range data the price question stays, without a figure');
  assert.doesNotMatch(oldPrice.a, /৳/);
});

test('rendered display category page carries the intro price sentence and the FAQ', () => {
  const head = categoryHead('Display', 1, DISPLAY);
  const intro = categoryIntro('Display', DISPLAY);
  const faq = categoryFaq('Display', ['Samsung', 'Vivo'], DISPLAY);
  const html = renderPage(SHELL, {
    status: 200, kind: 'category',
    head: { title: head.title, description: head.description, canonical: '/category/display' },
    h1: head.h1, intro,
    breadcrumb: [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: 'Display', path: '/category/display' }],
    brands: [{ name: 'Samsung', path: '/brand/samsung/display' }],
    categories: [{ name: 'Camera', path: '/category/camera' }],
    products: [], faq,
    jsonLd: [{ id: 'faq', data: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } }],
  });
  assert.match(html, /<title>Mobile Display Price in Bangladesh — from ৳549 \| Noyon Telecom<\/title>/);
  assert.match(html, /The mobile display price in Bangladesh starts at ৳549/);
  assert.match(html, /What is the mobile display price in Bangladesh\?/);
  assert.match(html, /ld-json-faq/);
});

test('CTR 2026-12-29: priced category title carries from-price, unpriced accessories claims none', () => {
  const camera = categoryHead('Camera', 1, null, { cheapestPrice: 279, pricedCount: 100 });
  assert.match(camera.title, /Mobile Camera Price in Bangladesh — from ৳279/);
  assert.ok(camera.title.length <= 65);
  const acc = categoryHead('Accessories', 1, null, null);
  assert.equal(acc.title, 'Mobile Accessories Price in Bangladesh — Wholesale & Retail');
  assert.doesNotMatch(acc.title + acc.description, /৳|AirPods|JBL/);
  assert.match(acc.description, /single pieces for retail customers/);
  const intro = categoryIntro('Accessories');
  assert.doesNotMatch(intro, /by exact model below|suited to resale|fast turnaround|AirPods|JBL/);
  assert.match(intro, /single pieces for retail customers, wholesale rates/);
  assert.match(intro, /2–3 business days/);
  const faq = categoryFaq('Accessories');
  assert.ok(faq.some((f) => f.q === 'Which mobile accessories do you sell?'));
  assert.doesNotMatch(JSON.stringify(faq), /pre-tested|7-day testing warranty/);
});
