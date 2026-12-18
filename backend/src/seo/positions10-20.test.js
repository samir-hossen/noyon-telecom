import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPage } from './html.js';
import { productSeo } from './pages.js';
import { productFaq, brandIntro } from './content.js';
import { augmentProductDescription, detectPanelType } from '../utils/productContent.js';

// End-to-end check for the positions 10–20 reoptimization (Search Console,
// last 28 days 6 Nov–3 Dec 2026): the five sample products render with the
// new title/meta/first-paragraph/FAQ, built only from each product's own
// live data (api.noyontelecom.com, 2026-12-05 — real names, grades, prices).
// No database is touched: the rows below are the live API responses.
const ROWS = {
  m12: {
    name: 'Samsung Galaxy M12 Display', slug: 'samsung-galaxy-m12-display', category: 'Display', categories: ['Display'],
    desc: 'The Samsung Galaxy M12 Display is a complete replacement display (screen).\n\nSimilar-looking models often use different panels, so check the model number in Settings → About phone before a bulk order.',
    price: 999, priceStatus: 'published', qualityOptions: [], compatibleModels: ['Samsung Galaxy M12'], moq: 1, stock: 5,
  },
  pixel7pro: {
    name: 'Google Pixel 7 Pro Display', slug: 'google-pixel-7-pro-display', category: 'Display', categories: ['Display'],
    desc: 'The Google Pixel 7 Pro Display is a complete replacement display (screen).\n\nIt is available in 3 grades — IPS LCD (budget), High copy and Original / OEM — which differ in brightness, colour and price. Tell us which grade your customer needs and we will confirm today\'s stock.',
    price: 2399, priceStatus: 'published',
    qualityOptions: [{ label: 'IPS', price: 2399 }, { label: 'High Quality', price: 3689 }, { label: 'Original', price: 17099 }],
    compatibleModels: ['Google Pixel 7 Pro'], moq: 1, stock: 3,
  },
  spark5pro: {
    name: 'Tecno Spark 5 Pro Display', slug: 'tecno-spark-5-pro-display', category: 'Display', categories: ['Display'],
    desc: 'The Tecno Spark 5 Pro Display is a complete replacement display (screen).\n\nSimilar-looking models often use different panels, so check the model number in Settings → About phone before a bulk order.',
    price: 1449, priceStatus: 'published', qualityOptions: [], compatibleModels: ['Tecno Spark 5 Pro'], moq: 1, stock: 4,
  },
  redmi8a: {
    name: 'Xiaomi Redmi 8A Display', slug: 'xiaomi-redmi-8a-display', category: 'Display', categories: ['Display'],
    desc: 'The Xiaomi Redmi 8A Display is a complete replacement display (screen).\n\nSimilar-looking models often use different panels, so check the model number in Settings → About phone before a bulk order.',
    price: 1049, priceStatus: 'published', qualityOptions: [], compatibleModels: ['Xiaomi Redmi 8A'], moq: 1, stock: 6,
  },
  iphone17pm: {
    name: 'iPhone 17 Pro Max Display', slug: 'iphone-17-pro-max-display', category: 'Display', categories: ['Display'],
    desc: 'The iPhone 17 Pro Max Display is a complete replacement display (screen).\n\nIt is available in 2 grades — High copy and Original / OEM — which differ in brightness, colour and price. Tell us which grade your customer needs and we will confirm today\'s stock.',
    price: 16299, priceStatus: 'published',
    qualityOptions: [{ label: 'High Quality', price: 16299 }, { label: 'Original', price: 39299 }],
    compatibleModels: ['iPhone 17 Pro Max'], moq: 1, stock: 2,
  },
};

const SHELL = `<!doctype html><html lang="en"><head><title>Noyon Telecom</title><meta name="description" content="" /></head><body><div id="root"></div></body></html>`;

function rendered(row) {
  const seo = productSeo(row);
  const panel = detectPanelType({ name: row.name, categories: row.categories, qualityOptions: row.qualityOptions });
  const grades = [...(row.qualityOptions || [])].sort((a, b) => a.price - b.price);
  const original = grades.find((g) => g.label === 'Original') || null;
  const desc = augmentProductDescription(row.desc, {
    name: row.name, panel, lowestPrice: grades[0]?.price ?? row.price,
    originalPrice: original?.price ?? null, multiGrade: grades.length > 1, cheapestLabel: grades[0]?.label ?? null,
  });
  const faq = productFaq(row);
  const model = {
    status: 200, kind: 'product',
    head: { title: seo.title, description: seo.description, canonical: `/product/${row.slug}`, ogType: 'product' },
    h1: seo.h1,
    breadcrumb: [{ name: 'Home', path: '/' }, { name: row.name, path: `/product/${row.slug}` }],
    product: {
      id: 'x', name: row.name, slug: row.slug, brand: row.name.split(' ')[0], category: 'Display',
      desc, img: '', images: [], moq: 1, stock: row.stock, compatibleModels: row.compatibleModels,
      price: row.price, qualityOptions: grades,
    },
    related: [], faq,
    jsonLd: [{ id: 'faq', data: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } }],
  };
  return { seo, desc, faq, html: renderPage(SHELL, model) };
}

test('M12 / Spark 5 Pro / Redmi 8A (unknown panel): price phrases, LCD only as a search fact', () => {
  for (const [key, price] of [['m12', '৳999'], ['spark5pro', '৳1,449'], ['redmi8a', '৳1,049']]) {
    const { seo, desc, faq, html } = rendered(ROWS[key]);
    assert.doesNotMatch(seo.title, /LCD/, `${key}: title claims no panel`);
    assert.doesNotMatch(seo.description, /LCD/, `${key}: meta claims no panel`);
    assert.match(desc, new RegExp(`display price in Bangladesh is ${price} \\(wholesale & retail\\)`));
    assert.match(desc, new RegExp(`Many buyers search for this part as the .* LCD\\.`));
    assert.ok(faq.find((f) => f.q.includes('display price in Bangladesh') && f.a.includes(price)));
    assert.equal(faq.some((f) => /LCD/.test(f.q)), false, `${key}: no LCD FAQ`);
    assert.match(html, new RegExp(`display price in Bangladesh is ${price}`));
    assert.match(html, /ld-json-faq/);
  }
});

test('Pixel 7 Pro (IPS grade): (LCD) in title/meta, IPS-scoped LCD FAQ', () => {
  const { seo, desc, faq, html } = rendered(ROWS.pixel7pro);
  assert.equal(seo.title, 'Google Pixel 7 Pro Display (LCD) Wholesale & Retail Price in BD');
  assert.match(seo.description, /Buy the Google Pixel 7 Pro display \(LCD\) in Bangladesh — wholesale & retail, from ৳2,399, Original ৳17,099/);
  assert.match(desc, /Looking for the Google Pixel 7 Pro LCD\? The Google Pixel 7 Pro display price in Bangladesh starts at ৳2,399 \(IPS LCD\)/);
  assert.match(desc, /Original Google Pixel 7 Pro display price in Bangladesh: ৳17,099/);
  const lcd = faq.find((f) => f.q === 'Is this the Google Pixel 7 Pro LCD?');
  assert.match(lcd.a, /the budget IPS grade is the Google Pixel 7 Pro LCD/);
  assert.match(html, /Is this the Google Pixel 7 Pro LCD\?/);
});

test('iPhone 17 Pro Max (OLED): no LCD in title, meta, description or FAQ', () => {
  const { seo, desc, faq, html } = rendered(ROWS.iphone17pm);
  for (const [label, text] of [['title', seo.title], ['meta', seo.description], ['description', desc], ['faq', JSON.stringify(faq)]]) {
    assert.doesNotMatch(text, /LCD/, `iPhone 17 Pro Max ${label} must not mention LCD`);
  }
  assert.match(seo.description, /Buy the iPhone 17 Pro Max display in Bangladesh — wholesale & retail, from ৳16,299, Original ৳39,299/);
  assert.match(desc, /Looking for the iPhone 17 Pro Max display\? The iPhone 17 Pro Max display price in Bangladesh starts at ৳16,299 \(wholesale & retail\)/);
  assert.match(desc, /Original iPhone 17 Pro Max display price in Bangladesh: ৳39,299/);
  // The rendered page itself carries no LCD claim either. (The live page
  // also links the "OLED নাকি LCD ডিসপ্লে" buying guide — a generic guide
  // title, not a claim about this product — so this assertion is scoped to
  // the title/meta/description/FAQ above, not the whole HTML.)
  assert.match(html, /iPhone 17 Pro Max display price in Bangladesh/);
});

test('Oppo brand page intro carries the display paragraph from live brand data', () => {
  const intro = brandIntro('Oppo', [
    { name: 'Camera', count: 469 }, { name: 'Speaker', count: 347 }, { name: 'Display', count: 232 },
  ], 276, { cheapestPrice: 949, hasLcd: true, hasOriginal: true, sampleModels: ['Oppo Reno 4', 'Oppo A16', 'Oppo A3s'] });
  const html = renderPage(SHELL, {
    status: 200, kind: 'brand',
    head: { title: 'Oppo Mobile Parts Wholesale Price in Bangladesh | Noyon Telecom', description: 'x', canonical: '/brand/oppo' },
    h1: 'Oppo Mobile Parts Wholesale in Bangladesh', intro,
    breadcrumb: [{ name: 'Home', path: '/' }, { name: 'Oppo', path: '/brand/oppo' }],
    products: [], faq: [], jsonLd: [],
  });
  assert.match(html, /<p>The Oppo display price in Bangladesh starts at ৳949 at Noyon Telecom \(wholesale &amp; retail, Gulistan, Dhaka\) — LCD and original displays including the Oppo Reno 4 display, Oppo A16 display and Oppo A3s display\./);
});
