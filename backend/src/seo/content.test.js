import test from 'node:test';
import assert from 'node:assert/strict';
import { productFaq, brandIntro, modelIntro, modelHead, modelFaq, categoryHead, categoryIntro, productGuides, brandGuides, modelGuides, popularForBrand } from './content.js';

// Rows shaped like the live products (api.noyontelecom.com, 2026-12-05):
// real names, grades and prices — no price invented here.
function row(overrides) {
  return {
    name: 'Samsung Galaxy M12 Display', category: 'Display', categories: ['Display'],
    compatibleModels: ['Samsung Galaxy M12'], qualityOptions: [], price: 999,
    priceStatus: 'published', moq: 1, ...overrides,
  };
}
const M12 = row({});
const PIXEL_7_PRO = row({
  name: 'Google Pixel 7 Pro Display', compatibleModels: ['Google Pixel 7 Pro'],
  qualityOptions: [{ label: 'IPS', price: 2399 }, { label: 'High Quality', price: 3689 }, { label: 'Original', price: 17099 }],
  price: 2399,
});
const IPHONE_17_PRO_MAX = row({
  name: 'iPhone 17 Pro Max Display', compatibleModels: ['iPhone 17 Pro Max'],
  qualityOptions: [{ label: 'High Quality', price: 16299 }, { label: 'Original', price: 39299 }],
  price: 16299,
});

test('product FAQ states the price in the exact query phrase', () => {
  const faq = productFaq(M12);
  const price = faq.find((f) => f.q === 'What is the Samsung Galaxy M12 display price in Bangladesh?');
  assert.ok(price, 'price question uses the searched phrase');
  assert.match(price.a, /The Samsung Galaxy M12 display price in Bangladesh is ৳999 at Noyon Telecom/);
  const bnPrice = faq.find((f) => f.q === 'Samsung Galaxy M12 ডিসপ্লের দাম কত?');
  assert.ok(bnPrice, 'Bangla price FAQ included for published displays');
  assert.match(bnPrice.a, /৳999/);
  // The old never-states-a-price question is gone for published displays.
  assert.equal(faq.some((f) => f.q === 'What is the price of this Samsung Galaxy M12 Display?'), false);

  const pixel = productFaq(PIXEL_7_PRO);
  const pixelPrice = pixel.find((f) => f.q === 'What is the Google Pixel 7 Pro display price in Bangladesh?');
  assert.match(pixelPrice.a, /starts at ৳2,399 \(IPS LCD\) at Noyon Telecom; High Quality ৳3,689 and Original ৳17,099/);
});

test('LCD FAQ only where the panel really is LCD, scoped to the IPS grade', () => {
  const pixel = productFaq(PIXEL_7_PRO);
  const lcd = pixel.find((f) => f.q === 'Is this the Google Pixel 7 Pro LCD?');
  assert.ok(lcd, 'IPS-grade product gets the LCD question');
  assert.match(lcd.a, /the budget IPS grade is the Google Pixel 7 Pro LCD/);

  // Unknown panel (M12) and OLED (iPhone 17 Pro Max): no LCD question.
  assert.equal(productFaq(M12).some((f) => /LCD/.test(f.q + f.a)), false);
  const iphone = productFaq(IPHONE_17_PRO_MAX);
  assert.equal(iphone.some((f) => /LCD/.test(f.q + f.a)), false);
  assert.ok(iphone.find((f) => f.q === 'What is the iPhone 17 Pro Max display price in Bangladesh?'));
  assert.match(iphone.find((f) => f.q.includes('display price in Bangladesh')).a, /starts at ৳16,299 at Noyon Telecom; Original ৳39,299/);
});

test('unpublished price and non-display parts keep the old price question', () => {
  const draft = productFaq(row({ priceStatus: 'draft', price: 999 }));
  assert.ok(draft.find((f) => f.q === 'What is the price of this Samsung Galaxy M12 Display?'));
  assert.equal(draft.some((f) => /৳999/.test(f.a)), false, 'a draft price is never stated');

  const glass = productFaq(row({ name: 'Vivo Y21 Back Glass', category: 'Back Glass', categories: ['Back Glass'], price: 499 }));
  assert.ok(glass.find((f) => f.q === 'What is the price of this Vivo Y21 Back Glass?'));
  assert.equal(glass.some((f) => f.q.includes('display price in Bangladesh')), false);
});

const OPPO_CATS = [
  { name: 'Camera', count: 469 }, { name: 'Speaker', count: 347 }, { name: 'Display', count: 232 },
  { name: 'Back Glass', count: 221 }, { name: 'Charging Logic', count: 198 }, { name: 'SIM Tray', count: 195 },
];

test('brand intro gains a display paragraph from the brand data (Oppo, live)', () => {
  // Live Oppo range (api.noyontelecom.com, 2026-12-05): 232 displays,
  // cheapest ৳949 (Oppo A71 2018 / A37), 46 IPS-grade and 135
  // Original-grade displays in the first 200 rows.
  const intro = brandIntro('Oppo', OPPO_CATS, 276, {
    cheapestPrice: 949, hasLcd: true, hasOriginal: true,
    sampleModels: ['Oppo Reno 4', 'Oppo A16', 'Oppo A3s'],
  });
  assert.match(intro, /^The Oppo display price in Bangladesh starts at ৳949 at Noyon Telecom \(wholesale & retail, Gulistan, Dhaka\) — LCD and original displays including the Oppo Reno 4 display, Oppo A16 display and Oppo A3s display\./);
  assert.match(intro, /Every Oppo display is pre-tested with a 7-day testing warranty, with delivery in 2–3 business days across Bangladesh \(৳100 inside Dhaka, ৳120 outside\)\./);
  // The old intro text is still there, after the new paragraph.
  assert.match(intro, /Noyon Telecom supplies Oppo spare parts wholesale & retail/);
});

test('brand intro without display data, and without LCD/Original grades, stays honest', () => {
  assert.doesNotMatch(brandIntro('Oppo', OPPO_CATS, 276), /display price in Bangladesh/);
  const noFlags = brandIntro('Samsung', OPPO_CATS, 100, { cheapestPrice: 899, hasLcd: false, hasOriginal: false, sampleModels: [] });
  assert.match(noFlags, /^The Samsung display price in Bangladesh starts at ৳899 at Noyon Telecom \(wholesale & retail, Gulistan, Dhaka\) — displays\./);
  assert.doesNotMatch(noFlags, /LCD|original displays/);
  const lcdOnly = brandIntro('Xiaomi', OPPO_CATS, 100, { cheapestPrice: 1049, hasLcd: true, hasOriginal: false, sampleModels: ['Xiaomi Redmi 8A'] });
  assert.match(lcdOnly, /^The Xiaomi display price in Bangladesh starts at ৳1,049 at Noyon Telecom \(wholesale & retail, Gulistan, Dhaka\) — LCD displays including the Xiaomi Redmi 8A display\./);
});

test('price guides are linked from display, charging-logic and camera product pages', () => {
  const paths = (c) => productGuides(c).map((g) => g.path);
  assert.ok(paths('display').includes('/blog/brand-onujayi-mobile-display-dam-guide/'));
  assert.ok(paths('display').includes('/blog/ek-pis-display-parts-khucra-kena-guide/'));
  assert.equal(paths('charging-logic')[0], '/blog/charging-logic-charging-port-dam-guide/');
  assert.equal(paths('camera')[0], '/blog/mobile-camera-dam-guide/');
  assert.equal(paths('back-glass')[0], '/blog/mobile-back-glass-dam-guide/');
  assert.equal(paths('speaker')[0], '/blog/mobile-speaker-flex-dam-guide/');
  assert.equal(paths('flex')[0], '/blog/mobile-speaker-flex-dam-guide/');
  assert.equal(paths('frame')[0], '/blog/mobile-middle-frame-dam-guide/');
  assert.equal(paths('sim-tray')[0], '/blog/mobile-sim-tray-logic-board-dam-guide/');
  assert.equal(paths('logic-board')[0], '/blog/mobile-sim-tray-logic-board-dam-guide/');
  // Unindexed guides need referring links from high-traffic surfaces:
  // display category + default (home/shop) must link delivery + charging.
  assert.ok(paths('display').includes('/blog/delivery-warranty-return-guide/'));
  assert.ok(paths('charging-logic').includes('/blog/delivery-warranty-return-guide/'));
  for (const p of ['/blog/brand-onujayi-mobile-display-dam-guide/', '/blog/charging-logic-charging-port-dam-guide/', '/blog/mobile-camera-dam-guide/', '/blog/ek-pis-display-parts-khucra-kena-guide/', '/blog/delivery-warranty-return-guide/', '/blog/mobile-back-glass-dam-guide/', '/blog/iphone-samsung-display-dam-guide/', '/blog/gulistan-theke-paikari-mobile-parts-kena-delivery-guide/']) {
    assert.ok(paths(null).includes(p), `default guides missing ${p}`);
  }
  const appleBrandGuidePaths = brandGuides('Apple').map((g) => g.path);
  assert.ok(appleBrandGuidePaths.includes('/blog/iphone-samsung-display-dam-guide/'));
  assert.ok(appleBrandGuidePaths.includes('/blog/gulistan-theke-paikari-mobile-parts-kena-delivery-guide/'));
  const mi = modelIntro('Samsung Galaxy A15', ['Display', 'Back Glass'], [{ category: 'Display', part: 'display', count: 1, minPrice: 1299 }]);
  assert.match(mi, /Samsung Galaxy A15 display price in Bangladesh starts at ৳1,299 at Noyon Telecom\./);
});


test('brand-aware display guides: own brand first, no other-brand guides', () => {
  const oneplus = productGuides('display', 'OnePlus').map((g) => g.path);
  assert.equal(oneplus[0], '/blog/oneplus-display-dam-guide/');
  assert.equal(oneplus.some((p) => p.includes('samsung-display')), false);
  assert.equal(oneplus.some((p) => p.includes('infinix-display')), false);
  assert.ok(oneplus.length < 15, `expected a focused list, got ${oneplus.length}`);
  // Category page (no brand) keeps every brand guide.
  assert.ok(productGuides('display').length > 25);
  // Google Pixel / Apple spellings resolve to their guides.
  assert.equal(productGuides('display', 'Google Pixel')[0].path, '/blog/google-pixel-display-dam-guide/');
  assert.equal(productGuides('display', 'Apple')[0].path, '/blog/iphone-display-dam-guide/');
  assert.equal(brandGuides('Google Pixel')[0].path, '/blog/google-pixel-display-dam-guide/');
});

test('model hub guides and meta lead with the model own brand and price', () => {
  const guides = modelGuides('Infinix', ['Display']).map((g) => g.path);
  assert.equal(guides[0], '/blog/infinix-display-dam-guide/');
  assert.equal(guides.some((p) => p.includes('samsung-display')), false);
  const mixed = modelGuides('OnePlus', ['Speaker', 'Display', 'Back Glass']).map((g) => g.path);
  assert.equal(mixed[0], '/blog/oneplus-display-dam-guide/');
  assert.ok(mixed.includes('/blog/mobile-back-glass-dam-guide/'));
  const head = modelHead('Infinix Hot 50 Pro Plus', ['Display'], [{ category: 'Display', part: 'display', count: 1, minPrice: 3499 }]);
  // Title + meta lead with the exact display phrase and price.
  assert.match(head.title, /^Infinix Hot 50 Pro Plus Display Price in Bangladesh from ৳3,499/);
  assert.match(head.description, /^Infinix Hot 50 Pro Plus display price in Bangladesh starts at ৳3,499 at Noyon Telecom — wholesale & retail/);
  const noPrice = modelHead('Infinix Hot 50 Pro Plus', ['Display'], []);
  assert.doesNotMatch(noPrice.description, /starts at ৳/);
  assert.match(noPrice.title, /Parts Price in Bangladesh/);
});

test('popularForBrand returns only that brand opportunity displays', () => {
  const infinix = popularForBrand('Infinix');
  assert.ok(infinix.length >= 8);
  assert.ok(infinix.every((m) => m.path.startsWith('/product/infinix-')));
  assert.ok(infinix.some((m) => m.path === '/product/infinix-hot-50-pro-plus-display'));
  assert.deepEqual(popularForBrand('Walton'), []);
  assert.ok(popularForBrand('Google Pixel').some((m) => m.path === '/product/google-pixel-6-pro-display'));
});

test('motherboard flex is cable-only; motherboard category never claims prices', () => {
  const intro = modelIntro('Samsung Galaxy S21', ['Motherboard Flex Cable'], [{ category: 'Flex', part: 'motherboard flex cable', count: 1, minPrice: 299 }]);
  assert.match(intro, /flex cable only — the motherboard \(mainboard\) itself is not sold/);
  assert.match(intro, /neither are mobile batteries or mobile covers/);
  const faq = modelFaq('Samsung Galaxy S21', ['Motherboard Flex Cable'], []);
  assert.ok(faq.some((f) => /Is the Samsung Galaxy S21 motherboard flex cable the motherboard itself\?/.test(f.q)));
  const head = categoryHead('Motherboard', 1, null, { cheapestPrice: 299, pricedCount: 10 });
  assert.match(head.title, /Not Sold/);
  assert.doesNotMatch(head.title, /Price in Bangladesh/);
  assert.match(categoryIntro('Motherboard', null, { cheapestPrice: 299 }), /does not sell mobile motherboards/);
  // Guide titles carry wholesale AND retail, slugs unchanged.
  const titles = productGuides(null).map((g) => g.title).join(' | ');
  assert.doesNotMatch(titles, /পাইকারি দামে|পাইকারি মোবাইল|পাইকারি দাম —/);
});
