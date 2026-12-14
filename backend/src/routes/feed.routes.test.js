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

  await t.test('internal stock codes are not manufacturer-assigned identifiers', () => {
    const withSku = buildMerchantFeedXml({ products: [product({ sku: 'NT-DIS-001' })], siteUrl: 'https://example.com' });
    assert.equal(withSku.includes('<g:mpn>'), false);
    assert.equal(withSku.includes('<g:identifier_exists>'), false);

    const withoutSku = buildMerchantFeedXml({ products: [product({ sku: null })], siteUrl: 'https://example.com' });
    assert.equal(withoutSku.includes('<g:mpn>'), false);
    assert.equal(withoutSku.includes('<g:identifier_exists>'), false);
  });

  await t.test('g:product_type reflects the real product category, never invented', () => {
    const xml = buildMerchantFeedXml({ products: [product({ category: 'Back Glass' })], siteUrl: 'https://example.com' });
    assert.match(xml, /<g:product_type>Back Glass<\/g:product_type>/);
  });

  await t.test('compatible phone brands and the store name are not claimed as the part manufacturer', () => {
    const xml = buildMerchantFeedXml({ products: [product({ brand: 'Samsung' }), product({ brand: null })], siteUrl: 'https://example.com' });
    assert.equal(xml.includes('<g:brand>'), false);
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
