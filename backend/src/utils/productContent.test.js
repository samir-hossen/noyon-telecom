import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectPanelType,
  buildProductTitle,
  buildProductMetaDescription,
  buildProductDescription,
  augmentProductDescription,
  buildSchemaDescription,
  fixWholesaleOnlyBangla,
} from './productContent.js';

// Fixtures are the live products (api.noyontelecom.com, 2026-12-05): real
// names, categories, grades and prices — no price invented here.
const M12 = {
  name: 'Samsung Galaxy M12 Display', categories: ['Display'], qualityOptions: [],
  desc: 'The Samsung Galaxy M12 Display is a complete replacement display (screen).\n\nSimilar-looking models often use different panels, so check the model number in Settings → About phone before a bulk order.\n\nWe supply it at wholesale rates to repair shops, service centers and dealers across Bangladesh — orders from 1 piece, with better rates for bulk quantities. Pre-tested before dispatch and covered by a 7-day testing warranty. Delivery in 2–3 business days across Bangladesh (৳100 inside Dhaka, ৳120 outside). Ask on WhatsApp for today\'s price and stock.',
};
const PIXEL_7_PRO = {
  name: 'Google Pixel 7 Pro Display', categories: ['Display'],
  qualityOptions: [{ label: 'IPS', price: 2399 }, { label: 'High Quality', price: 3689 }, { label: 'Original', price: 17099 }],
  desc: 'The Google Pixel 7 Pro Display is a complete replacement display (screen).\n\nIt is available in 3 grades — IPS LCD (budget), High copy and Original / OEM — which differ in brightness, colour and price. Tell us which grade your customer needs and we will confirm today\'s stock.',
};
const IPHONE_17_PRO_MAX = {
  name: 'iPhone 17 Pro Max Display', categories: ['Display'],
  qualityOptions: [{ label: 'High Quality', price: 16299 }, { label: 'Original', price: 39299 }],
  desc: 'The iPhone 17 Pro Max Display is a complete replacement display (screen).\n\nIt is available in 2 grades — High copy and Original / OEM — which differ in brightness, colour and price. Tell us which grade your customer needs and we will confirm today\'s stock.',
};

test('panel detection uses only the product data — no guessing from the model name', () => {
  // An IPS grade proves an LCD variant is sold.
  assert.equal(detectPanelType(PIXEL_7_PRO), 'lcd');
  // No signal at all: most single-grade budget displays.
  assert.equal(detectPanelType(M12), 'unknown');
  // iPhones: the model name alone determines the panel (OLED from X on,
  // except the LCD XR / 11 / SE lines and pre-X models).
  assert.equal(detectPanelType(IPHONE_17_PRO_MAX), 'oled');
  assert.equal(detectPanelType({ name: 'iPhone 12 Display', categories: ['Display'], qualityOptions: [] }), 'oled');
  assert.equal(detectPanelType({ name: 'iPhone 11 Display', categories: ['Display'], qualityOptions: [] }), 'lcd');
  assert.equal(detectPanelType({ name: 'iPhone 11 Pro Display', categories: ['Display'], qualityOptions: [] }), 'oled');
  assert.equal(detectPanelType({ name: 'iPhone XR Display', categories: ['Display'], qualityOptions: [] }), 'lcd');
  assert.equal(detectPanelType({ name: 'iPhone SE 2022 Display', categories: ['Display'], qualityOptions: [] }), 'lcd');
  assert.equal(detectPanelType({ name: 'iPhone 8 Plus Display', categories: ['Display'], qualityOptions: [] }), 'lcd');
  assert.equal(detectPanelType({ name: 'iPhone X Display', categories: ['Display'], qualityOptions: [] }), 'oled');
  // OLED named in the product itself.
  assert.equal(detectPanelType({ name: 'Samsung Galaxy S23 Ultra Super AMOLED Display', categories: ['Display'], qualityOptions: [] }), 'oled');
  assert.equal(detectPanelType({ name: 'Y03T OLED Display', categories: ['Display', 'OLED'], qualityOptions: [] }), 'oled');
});

test('title adds (LCD) only where an LCD variant is proven', () => {
  assert.equal(buildProductTitle('Google Pixel 7 Pro Display', 'lcd', { price: 2399 }), 'Google Pixel 7 Pro Display (LCD) Price in Bangladesh — ৳2,399');
  assert.equal(buildProductTitle('Samsung Galaxy M12 Display', 'unknown', { price: 999 }), 'Samsung Galaxy M12 Display Price in Bangladesh — ৳999');
  assert.equal(buildProductTitle('iPhone 17 Pro Max Display', 'oled', { price: 9999 }), 'iPhone 17 Pro Max Display Price in Bangladesh — ৳9,999');
  // The 65-character ladder still applies (suffix dropped when it no longer fits).
  assert.equal(buildProductTitle('Vivo Y21 Display'), 'Vivo Y21 Display Price in Bangladesh — Ask Price on WhatsApp');
  assert.equal(buildProductTitle('Xiaomi Redmi 8 / 8A / 8A Dual Charging Logic'), 'Xiaomi Redmi 8 / 8A / 8A Dual Charging Logic — Ask Price on WhatsApp');
  assert.equal(buildProductTitle('Infinix Note 50 4G Back Camera'), 'Infinix Note 50 4G Back Camera — Ask Price on WhatsApp');
  assert.equal(buildProductTitle('OnePlus 10 Pro Display', 'lcd', { price: 1999, from: true, hasOriginal: true }), 'OnePlus 10 Pro Display Price in Bangladesh — from ৳1,999');
  // No published price: title says how to get the price, never implies one
  // is shown; a published price keeps the amount form above.
  assert.equal(buildProductTitle('Vivo Y21 Display', 'unknown', { price: 1499 }), 'Vivo Y21 Display Price in Bangladesh — ৳1,499');
});

test('meta states the price and the exact query phrases, (LCD) only for LCD panels', () => {
  assert.equal(
    buildProductMetaDescription('Samsung Galaxy M12 Display', 999, { panel: 'unknown', isDisplay: true }),
    'Samsung Galaxy M12 display price in Bangladesh at ৳999 — wholesale & retail, 1pc. 7-day testing warranty, Gulistan, Dhaka.',
  );
  assert.equal(
    buildProductMetaDescription('Google Pixel 7 Pro Display', 2399, { from: true, panel: 'lcd', originalPrice: 17099, isDisplay: true }),
    'Google Pixel 7 Pro display (LCD) price in Bangladesh from ৳2,399, Original ৳17,099 — wholesale & retail, 1pc. 7-day testing warranty, Gulistan, Dhaka.',
  );
  const iphoneMeta = buildProductMetaDescription('iPhone 17 Pro Max Display', 16299, { from: true, panel: 'oled', originalPrice: 39299, isDisplay: true });
  assert.doesNotMatch(iphoneMeta, /LCD/);
  assert.match(iphoneMeta, /from ৳16,299, Original ৳39,299/);
  assert.ok(iphoneMeta.length <= 160, `meta ${iphoneMeta.length} chars must fit 160`);
  // No published price: no price stated, no ৳0.
  assert.match(buildProductMetaDescription('Vivo Y21 Display', null), /Ask for today's price on WhatsApp/);
  assert.doesNotMatch(buildProductMetaDescription('Vivo Y21 Display', null), /৳0/);
  // Non-display parts keep the older wholesale wording, unchanged.
  assert.equal(
    buildProductMetaDescription('Vivo Y21 Back Glass', 499),
    'Vivo Y21 Back Glass price in Bangladesh at ৳499 — wholesale & retail, 1pc available. Pre-tested, 7-day warranty, delivery 2–3 days (৳100 Dhaka, ৳120 outside).',
  );
});

test('new-product display intro never claims LCD (the panel varies by model)', () => {
  const desc = buildProductDescription({ name: 'Test Model Display', partKey: 'display', modelLabel: 'Test Model', models: ['Test Model'], grades: [], moq: 1 });
  assert.equal(desc.split('\n\n')[0], 'The Test Model Display is a complete replacement display (screen).');
});

test('first-paragraph price sentence: LCD wording only where proven', () => {
  const m12 = augmentProductDescription(M12.desc, { name: M12.name, panel: 'unknown', lowestPrice: 999 });
  assert.match(m12, /Many buyers search for this part as the Samsung Galaxy M12 LCD\./);
  assert.match(m12, /The Samsung Galaxy M12 display price in Bangladesh is ৳999 \(wholesale & retail\) at Noyon Telecom/);
  assert.doesNotMatch(m12.split('\n\n')[0], /Looking for the Samsung Galaxy M12 LCD\?/);

  const pixel = augmentProductDescription(PIXEL_7_PRO.desc, { name: PIXEL_7_PRO.name, panel: 'lcd', lowestPrice: 2399, originalPrice: 17099, multiGrade: true, cheapestLabel: 'IPS' });
  assert.match(pixel, /Looking for the Google Pixel 7 Pro LCD\? The Google Pixel 7 Pro display price in Bangladesh starts at ৳2,399 \(IPS LCD\) at Noyon Telecom/);
  assert.match(pixel, /Original Google Pixel 7 Pro display price in Bangladesh: ৳17,099\./);
});

test('OLED models: no LCD anywhere in the served description', () => {
  // Even a stored description written by the older template ("complete
  // replacement LCD display") is corrected at serve time for OLED panels.
  const oldDesc = 'The iPhone 17 Pro Max Display is a complete replacement LCD display (screen).\n\nSecond paragraph.';
  const out = augmentProductDescription(oldDesc, { name: IPHONE_17_PRO_MAX.name, panel: 'oled', lowestPrice: 16299, originalPrice: 39299, multiGrade: true, cheapestLabel: 'High Quality' });
  assert.doesNotMatch(out, /LCD/);
  assert.match(out, /Looking for the iPhone 17 Pro Max display\? The iPhone 17 Pro Max display price in Bangladesh starts at ৳16,299 \(wholesale & retail\) at Noyon Telecom/);
  assert.match(out, /Original iPhone 17 Pro Max display price in Bangladesh: ৳39,299\./);

  const live = augmentProductDescription(IPHONE_17_PRO_MAX.desc, { name: IPHONE_17_PRO_MAX.name, panel: 'oled', lowestPrice: 16299, originalPrice: 39299, multiGrade: true, cheapestLabel: 'High Quality' });
  assert.doesNotMatch(live, /LCD/);
});

test('augmentation never invents a price and never doubles up', () => {
  // No published price: no price sentence — but the wholesale-only
  // English template sentence is still swapped to wholesale & retail.
  for (const lowestPrice of [null, 0]) {
    const out = augmentProductDescription(M12.desc, { name: M12.name, panel: 'unknown', lowestPrice });
    assert.doesNotMatch(out, /at wholesale rates to repair shops/);
    assert.match(out, /We supply it wholesale & retail \(পাইকারি ও খুচরা\) to retail customers, repair shops, service centers and dealers/);
    assert.doesNotMatch(out, /display price in Bangladesh/);
  }
  // Already carries the phrase (e.g. baked in by a later import): untouched.
  const once = augmentProductDescription(M12.desc, { name: M12.name, panel: 'unknown', lowestPrice: 999 });
  assert.equal(augmentProductDescription(once, { name: M12.name, panel: 'unknown', lowestPrice: 999 }), once);
  assert.equal((once.match(/display price in Bangladesh/g) || []).length, 1);
});

test('panel type is display-only: old-iPhone non-display parts never get (LCD)', () => {
  assert.equal(detectPanelType({ name: 'iPhone 7 SIM Tray', categories: ['SIM Tray'], qualityOptions: [] }), 'unknown');
  assert.equal(detectPanelType({ name: 'iPhone 6 Back Camera', categories: ['Camera'], qualityOptions: [] }), 'unknown');
  assert.equal(detectPanelType({ name: 'iPhone 7 Display', categories: ['Display'], qualityOptions: [] }), 'lcd');
  assert.equal(buildProductTitle('iPhone 7 SIM Tray', detectPanelType({ name: 'iPhone 7 SIM Tray', categories: ['SIM Tray'] })), 'iPhone 7 SIM Tray Price in Bangladesh — Ask Price on WhatsApp');
});

test('schema description is price-aware when a price is published', () => {
  const stored = 'Vivo Y21 Ear Speaker — wholesale & retail in Bangladesh, single piece available. Pre-tested, 7-day testing warranty. Ask on WhatsApp for today\'s price and stock.';
  const priced = buildSchemaDescription(stored, { name: 'Vivo Y21 Ear Speaker', price: 289 });
  assert.doesNotMatch(priced, /today's price/);
  assert.match(priced, /Confirm stock and order on WhatsApp/);
  assert.match(priced, /Vivo Y21 Ear Speaker price in Bangladesh ৳289/);
  // No published price: untouched, no invented price.
  assert.equal(buildSchemaDescription(stored, { name: 'Vivo Y21 Ear Speaker', price: null }), stored);
  // Already price-stated first paragraph (display augmentation): no doubling.
  const display = 'The Samsung Galaxy M12 Display is a complete replacement display (screen). The Samsung Galaxy M12 display price in Bangladesh is ৳999 (wholesale & retail) at Noyon Telecom.';
  assert.equal(buildSchemaDescription(display, { name: 'Samsung Galaxy M12 Display', price: 999 }), display);
  // Empty description falls back to the name plus the price sentence.
  assert.match(buildSchemaDescription('', { name: 'Vivo Y21 Ear Speaker', price: 289 }), /price in Bangladesh ৳289/);
});

test('non-display priced product gets exact phrase + price in first paragraph', () => {
  const desc = 'Vivo Y21 Back Glass — replacement back glass for Vivo Y21. Pre-tested before dispatch, 7-day testing warranty.\n\nWe supply it at wholesale rates to repair shops, service centers and dealers across Bangladesh.';
  const out = augmentProductDescription(desc, { name: 'Vivo Y21 Back Glass', category: 'Back Glass', lowestPrice: 299 });
  assert.match(out.split('\n\n')[0], /The Vivo Y21 Back Glass price in Bangladesh is ৳299 \(wholesale & retail\) at Noyon Telecom/);
  assert.doesNotMatch(out, /at wholesale rates to repair shops/);
  // Unpriced non-display: wholesale swap only, no invented price sentence.
  const unpriced = augmentProductDescription(desc, { name: 'Vivo Y21 Back Glass', category: 'Back Glass', lowestPrice: null });
  assert.doesNotMatch(unpriced, /price in Bangladesh is ৳/);
  assert.match(unpriced, /wholesale & retail \(পাইকারি ও খুচরা\)/);
  // Never doubles up.
  assert.equal(augmentProductDescription(out, { name: 'Vivo Y21 Back Glass', category: 'Back Glass', lowestPrice: 299 }), out);
});

test('stored wholesale-only Bangla template is fixed at serve time', () => {
  assert.equal(fixWholesaleOnlyBangla('ডিসপ্লে পাইকারি দামে পাওয়া যায়'), 'ডিসপ্লে পাইকারি ও খুচরা দামে পাওয়া যায়');
  assert.equal(fixWholesaleOnlyBangla('পাইকারি ও খুচরা দামে'), 'পাইকারি ও খুচরা দামে');
  // Even with no published price, augment returns the fixed text.
  assert.match(augmentProductDescription('X পাইকারি দামে।', { name: 'X Display' }), /পাইকারি ও খুচরা দামে/);
});

test('CTR 2026-12-29: baseline display metas fit 160 chars with price + original', () => {
  const cases = [
    ['OnePlus 10 Pro Display', 1999, 14299],
    ['Infinix Hot 50 Pro Plus Display', 2199, 5239],
    ['Google Pixel 6 Pro Display', 2699, 12299],
    ['Samsung Galaxy A15 Display', 2199, 5539],
  ];
  for (const [name, price, original] of cases) {
    const meta = buildProductMetaDescription(name, price, { from: true, originalPrice: original, isDisplay: true });
    assert.ok(meta.length <= 160, `${name} meta ${meta.length} chars: ${meta}`);
    assert.doesNotMatch(meta, /grades from|fast delivery/);
    assert.match(meta, /wholesale & retail/);
  }
  const single = buildProductMetaDescription('Tecno Camon 40 Pro 4G Display', 6379, { isDisplay: true });
  assert.ok(single.length <= 160);
  assert.match(single, /at ৳6,379/);
});

test('CTR 2026-12-29: priced description drops old delivery terms and ask-price tail', () => {
  const stored = "The OnePlus 10 Pro Display is a complete replacement display (screen).\n\nIt is available in 3 grades — IPS LCD (budget), High copy and Original / OEM — which differ in brightness, colour and price. Tell us which grade your customer needs and we will confirm today's stock.\n\nWe supply it wholesale & retail to retail customers, repair shops, service centers and dealers across Bangladesh — orders from 1 piece, with better rates for bulk quantities. Pre-tested before dispatch and covered by a 7-day testing warranty. Delivery within 24–48 hours in Dhaka and by courier across Bangladesh. Ask on WhatsApp for today's price and stock.\n\nOnePlus 10 Pro এর ডিসপ্লে পাইকারি ও খুচরা দামে — টেস্ট করা, ৭ দিনের ওয়ারেন্টি; দাম জানতে WhatsApp করুন।";
  const out = augmentProductDescription(stored, { name: 'OnePlus 10 Pro Display', panel: 'lcd', lowestPrice: 1999, originalPrice: 14299, multiGrade: true, cheapestLabel: 'IPS' });
  assert.doesNotMatch(out, /24–48|your customer needs|Ask on WhatsApp for today's price|দাম জানতে/);
  assert.match(out, /Delivery in 2–3 business days across Bangladesh \(৳100 inside Dhaka, ৳120 outside\)/);
  assert.match(out, /Confirm stock and order on WhatsApp/);
  assert.match(out, /which grade you need/);
  // Unpriced: ask-price wording stays (no price to contradict).
  const unpriced = augmentProductDescription(stored, { name: 'OnePlus 10 Pro Display', panel: 'lcd', lowestPrice: null });
  assert.match(unpriced, /Ask on WhatsApp for today's price and stock/);
});
