import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMerchantFeedXml } from './feed.routes.js';

function product(overrides = {}) {
  return {
    id: 'p1',
    name: 'Samsung Galaxy A16 Display',
    desc: 'OLED display assembly',
    img: '/uploads/a16-display.jpg',
    price: 1200,
    stock: 5,
    sku: null,
    brand: null,
    category: 'Display',
    ...overrides,
  };
}

test('buildMerchantFeedXml', async (t) => {
  await t.test('a zero-stock product still appears in the feed, marked in_stock (stock 0 means "ask us", never sold out)', () => {
    // Regression test: the route used to query with `stock: { gt: 0 }`,
    // which silently dropped every zero-stock product before this
    // function ever ran.
    // in_stock, not preorder: Google requires <g:availability_date>
    // for preorder and the data has no genuine availability date, so
    // preorder got all 8,917 zero-stock products rejected in Merchant
    // Center ("Missing attribute [availability_date]", Dec 2026).
    // in_stock needs no date, so none is emitted.
    const xml = buildMerchantFeedXml({ products: [product({ stock: 0 })], siteUrl: 'https://example.com' });
    assert.match(xml, /<g:id>p1<\/g:id>/);
    assert.match(xml, /<g:availability>in_stock<\/g:availability>/);
    assert.equal(xml.includes('availability_date'), false);
  });

  await t.test('an in-stock product is marked in_stock', () => {
    const xml = buildMerchantFeedXml({ products: [product({ stock: 5 })], siteUrl: 'https://example.com' });
    assert.match(xml, /<g:availability>in_stock<\/g:availability>/);
  });

  await t.test('a product with no image is excluded entirely (Merchant Center requires g:image_link)', () => {
    const xml = buildMerchantFeedXml({ products: [product({ img: '' })], siteUrl: 'https://example.com' });
    assert.equal(xml.includes('<g:id>p1</g:id>'), false);
  });

  await t.test('no GTIN/MPN is invented; identifier_exists=no states there is none', () => {
    const withSku = buildMerchantFeedXml({ products: [product({ sku: 'NT-DIS-001' })], siteUrl: 'https://example.com' });
    assert.equal(withSku.includes('<g:mpn>'), false);
    assert.equal(withSku.includes('<g:gtin>'), false);
    assert.match(withSku, /<g:identifier_exists>no<\/g:identifier_exists>/);

    const withoutSku = buildMerchantFeedXml({ products: [product({ sku: null })], siteUrl: 'https://example.com' });
    assert.equal(withoutSku.includes('<g:mpn>'), false);
    assert.match(withoutSku, /<g:identifier_exists>no<\/g:identifier_exists>/);
  });

  await t.test('g:product_type reflects the real product category, never invented', () => {
    const xml = buildMerchantFeedXml({ products: [product({ category: 'Back Glass' })], siteUrl: 'https://example.com' });
    assert.match(xml, /<g:product_type>Back Glass<\/g:product_type>/);
  });

  await t.test('g:brand carries the compatible phone brand, derived from the name when the field is empty', () => {
    const xml = buildMerchantFeedXml({ products: [product({ brand: 'Samsung' })], siteUrl: 'https://example.com' });
    assert.match(xml, /<g:brand>Samsung<\/g:brand>/);
    const derived = buildMerchantFeedXml({ products: [product({ brand: null })], siteUrl: 'https://example.com' });
    assert.match(derived, /<g:brand>Samsung<\/g:brand>/);
    const iphone = buildMerchantFeedXml({ products: [product({ brand: null, name: 'iPhone 13 Display' })], siteUrl: 'https://example.com' });
    assert.match(iphone, /<g:brand>Apple<\/g:brand>/);
    const ipad = buildMerchantFeedXml({ products: [product({ brand: null, name: 'iPad Mini 5 Display' })], siteUrl: 'https://example.com' });
    assert.match(ipad, /<g:brand>Apple<\/g:brand>/);
  });

  await t.test('shipping mirrors the configured BD rates (Inside Dhaka 100, Outside Dhaka 120)', () => {
    const xml = buildMerchantFeedXml({ products: [product()], siteUrl: 'https://example.com' });
    assert.match(xml, /<g:service>Inside Dhaka<\/g:service>\s*<g:price>100\.00 BDT<\/g:price>/);
    assert.match(xml, /<g:service>Outside Dhaka<\/g:service>\s*<g:price>120\.00 BDT<\/g:price>/);
    assert.equal((xml.match(/<g:country>BD<\/g:country>/g) || []).length, 2);
  });

  await t.test('old wholesale-only descriptions are normalized to wholesale & retail (পাইকারি ও খুচরা)', () => {
    const old = "The Samsung Galaxy M12 Display is a complete replacement display (screen).\n\nWe supply it at wholesale rates to repair shops, service centers and dealers across Bangladesh — orders from 1 piece, with better rates for bulk quantities. Pre-tested before dispatch and covered by a 7-day testing warranty. Delivery in 2–3 business days across Bangladesh (৳100 inside Dhaka, ৳120 outside). Ask on WhatsApp for today's price and stock.\n\nSamsung Galaxy M12 এর ডিসপ্লে পাইকারি দামে — টেস্ট করা, ৭ দিনের ওয়ারেন্টি; দাম জানতে WhatsApp করুন।";
    const xml = buildMerchantFeedXml({ products: [product({ desc: old })], siteUrl: 'https://example.com' });
    assert.match(xml, /wholesale &amp; retail \(পাইকারি ও খুচরা\)/);
    assert.match(xml, /ডিসপ্লে পাইকারি ও খুচরা দামে/);
    assert.equal(xml.includes("today's price"), false);
    assert.equal(xml.includes('at wholesale rates to repair shops'), false);
  });

  await t.test('stored delivery/ask-price template is normalized to current terms (2–3 days, 100/120)', () => {
    // 8,893 live feed items still carried this stored template on
    // 2026-12-30, contradicting the policy/schema/feed shipping rates.
    const old = "The Samsung Galaxy M12 Display is a complete replacement display (screen). It is available in grades — tell us which grade your customer needs.\n\nWe supply it wholesale & retail (পাইকারি ও খুচরা) to retail customers, repair shops, service centers and dealers across Bangladesh — orders from 1 piece. Pre-tested before dispatch and covered by a 7-day testing warranty. Delivery within 24–48 hours in Dhaka and by courier across Bangladesh. Confirm stock and order on WhatsApp.\n\nSamsung Galaxy M12 এর ডিসপ্লে পাইকারি ও খুচরা দামে — টেস্ট করা, ৭ দিনের ওয়ারেন্টি; দাম জানতে WhatsApp করুন।";
    const xml = buildMerchantFeedXml({ products: [product({ desc: old })], siteUrl: 'https://example.com' });
    assert.equal(xml.includes('24–48'), false);
    assert.match(xml, /Delivery in 2–3 business days across Bangladesh \(৳100 inside Dhaka, ৳120 outside\)/);
    assert.equal(xml.includes('your customer'), false);
    assert.equal(xml.includes('দাম জানতে'), false);
    assert.match(xml, /WhatsApp-এ অর্ডার করুন/);
  });

  await t.test('every description mentions retail and খুচরা, even a bare one', () => {
    const xml = buildMerchantFeedXml({ products: [product({ desc: 'OLED display assembly' })], siteUrl: 'https://example.com' });
    const desc = xml.match(/<description>([^<]*)<\/description>/g).at(-1);
    assert.match(desc, /retail/i);
    assert.match(desc, /খুচরা/);
  });

  await t.test('special characters in name/description are XML-escaped', () => {
    const xml = buildMerchantFeedXml({
      products: [product({ name: 'Cable & Connector "Pro"' })],
      siteUrl: 'https://example.com',
    });
    assert.match(xml, /<title>Cable &amp; Connector &quot;Pro&quot;<\/title>/);
  });

  await t.test('channel title/description escape & so the feed is well-formed XML (PR #44 regression)', () => {
    const xml = buildMerchantFeedXml({
      products: [product({ name: 'Cable & Connector', desc: 'A & B <test>' })],
      siteUrl: 'https://example.com',
    });
    assert.match(xml, /<title>Noyon Telecom — Wholesale &amp; Retail Mobile Phone Spare Parts<\/title>/);
    assert.match(xml, /<description>Wholesale &amp; retail/);
    // No bare & anywhere: every & must start a valid XML entity.
    assert.equal(/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(xml), false);
  });

  await t.test('relative image paths are resolved against siteUrl; absolute ones are left alone', () => {
    const relative = buildMerchantFeedXml({ products: [product({ img: '/uploads/x.jpg' })], siteUrl: 'https://example.com' });
    assert.match(relative, /<g:image_link>https:\/\/example\.com\/uploads\/x\.jpg<\/g:image_link>/);

    const absolute = buildMerchantFeedXml({
      products: [product({ img: 'https://res.cloudinary.com/x.jpg' })],
      siteUrl: 'https://example.com',
    });
    assert.match(absolute, /<g:image_link>https:\/\/res\.cloudinary\.com\/x\.jpg<\/g:image_link>/);
  });

  await t.test('the channel carries a lastBuildDate so feed freshness is visible in the feed itself', () => {
    const fixed = new Date('2026-12-05T11:00:00.000Z');
    const xml = buildMerchantFeedXml({ products: [product()], siteUrl: 'https://example.com', generatedAt: fixed });
    assert.match(xml, /<lastBuildDate>Sat, 05 Dec 2026 11:00:00 GMT<\/lastBuildDate>/);

    const def = buildMerchantFeedXml({ products: [product()], siteUrl: 'https://example.com' });
    const m = def.match(/<lastBuildDate>([^<]+)<\/lastBuildDate>/);
    assert.ok(m, 'lastBuildDate present by default');
    assert.ok(!Number.isNaN(Date.parse(m[1])), 'lastBuildDate parses as a date');
  });
});
