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
  assert.equal(buildProductTitle('Google Pixel 7 Pro Display', 'lcd'), 'Google Pixel 7 Pro Display (LCD) Price in Bangladesh');
  assert.equal(buildProductTitle('Samsung Galaxy M12 Display', 'unknown'), 'Samsung Galaxy M12 Display Price in Bangladesh');
  assert.equal(buildProductTitle('iPhone 17 Pro Max Display', 'oled'), 'iPhone 17 Pro Max Display Price in Bangladesh');
  // The 65-character ladder still applies (suffix dropped when it no longer fits).
  assert.equal(buildProductTitle('Vivo Y21 Display'), 'Vivo Y21 Display Price in Bangladesh — Wholesale & Retail');
  assert.equal(buildProductTitle('Xiaomi Redmi 8 / 8A / 8A Dual Charging Logic'), 'Xiaomi Redmi 8 / 8A / 8A Dual Charging Logic Price in Bangladesh');
  assert.equal(buildProductTitle('OnePlus 10 Pro Display', 'lcd', { price: 1999, from: true, hasOriginal: true }), 'OnePlus 10 Pro Display Price in Bangladesh — from ৳1,999');
});

test('meta states the price and the exact query phrases, (LCD) only for LCD panels', () => {
  assert.equal(
    buildProductMetaDescription('Samsung Galaxy M12 Display', 999, { panel: 'unknown', isDisplay: true }),
    'Samsung Galaxy M12 display price in Bangladesh ৳999 — wholesale & retail, single piece available. Pre-tested, 7-day testing warranty, delivery in 2–3 business days (৳100 in Dhaka, ৳120 outside).',
  );
  assert.equal(
    buildProductMetaDescription('Google Pixel 7 Pro Display', 2399, { from: true, panel: 'lcd', originalPrice: 17099, isDisplay: true }),
    'Google Pixel 7 Pro display (LCD) price in Bangladesh grades from ৳2,399, Original grade ৳17,099 — wholesale & retail, single piece available. Pre-tested, 7-day testing warranty, delivery in 2–3 business days (৳100 in Dhaka, ৳120 outside).',
  );
  const iphoneMeta = buildProductMetaDescription('iPhone 17 Pro Max Display', 16299, { from: true, panel: 'oled', originalPrice: 39299, isDisplay: true });
  assert.doesNotMatch(iphoneMeta, /LCD/);
  assert.match(iphoneMeta, /grades from ৳16,299, Original grade ৳39,299/);
  // No published price: no price stated, no ৳0.
  assert.match(buildProductMetaDescription('Vivo Y21 Display', null), /Ask for today's price on WhatsApp/);
  assert.doesNotMatch(buildProductMetaDescription('Vivo Y21 Display', null), /৳0/);
  // Non-display parts keep the older wholesale wording, unchanged.
  assert.equal(
    buildProductMetaDescription('Vivo Y21 Back Glass', 499),
    'Vivo Y21 Back Glass price in Bangladesh at ৳499 — wholesale & retail, single piece available. Pre-tested, 7-day testing warranty, fast delivery.',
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
  assert.equal(buildProductTitle('iPhone 7 SIM Tray', detectPanelType({ name: 'iPhone 7 SIM Tray', categories: ['SIM Tray'] })), 'iPhone 7 SIM Tray Price in Bangladesh — Wholesale & Retail');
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
