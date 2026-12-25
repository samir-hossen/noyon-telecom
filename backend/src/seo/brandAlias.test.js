import test from 'node:test';
import assert from 'node:assert/strict';
import { brandDbValues, canonicalBrandName, inferBrand } from '../config/catalog.js';
import { buildProductWhere } from '../utils/productQuery.js';
import { brandFromSlug } from './pages.js';
import { buildProductsSitemapXml } from '../routes/sitemap.routes.js';

test('brand aliases match DB spellings', () => {
  assert.deepEqual(brandDbValues('Google Pixel'), ['Google Pixel', 'Google']);
  assert.deepEqual(brandDbValues('Itel'), ['Itel', 'itel']);
  assert.equal(canonicalBrandName('Google'), 'Google Pixel');
  assert.equal(canonicalBrandName('itel'), 'Itel');
  assert.equal(inferBrand({ brand: null, name: 'iPad Pro 9.7 2018 Display' }), 'Apple');
  assert.equal(inferBrand({ brand: 'Google', name: 'Google Pixel 7 Pro Display' }), 'Google Pixel');
  assert.equal(inferBrand({ brand: 'itel', name: 'itel S23 Display' }), 'Itel');
  assert.equal(brandFromSlug('google'), 'Google Pixel');
  assert.equal(brandFromSlug('itel'), 'Itel');
  assert.deepEqual(buildProductWhere({ brand: 'Google Pixel' }).brand, { in: ['Google Pixel', 'Google'] });
});

test('sitemap priority favours priced products', () => {
  const xml = buildProductsSitemapXml({
    siteUrl: 'https://noyontelecom.com',
    products: [
      { slug: 'a', name: 'A', priceStatus: 'published', updatedAt: new Date() },
      { slug: 'b', name: 'B', priceStatus: 'draft', updatedAt: new Date() },
    ],
  });
  assert.match(xml, /<priority>0\.7<\/priority>/);
  assert.match(xml, /<priority>0\.4<\/priority>/);
});
