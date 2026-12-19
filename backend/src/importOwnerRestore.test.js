import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planOwnerRestore } from './utils/ownerRestore.js';

const empty = {
  slug: 'xiaomi-12t-pro-display', price: 5439, qualityOptions: [],
  dealerPrice: null, bulkPricing: [], compareAt: null, sku: null,
  warranty: '', compatibleModels: [], modelSlugs: [],
};
const row = {
  slug: 'xiaomi-12t-pro-display',
  qualityOptions: [{ label: 'High Quality', price: 5439 }, { label: 'Original', price: 11099 }],
  sku: 'NT-DIS-XIAOMI-12T-PRO', warranty: '7 Days Testing Warranty',
  compatibleModels: ['Xiaomi 12T Pro'], modelSlugs: ['xiaomi-12t-pro'],
};

test('restores empty fields from owner export', () => {
  const data = planOwnerRestore(empty, row);
  assert.equal(data.qualityOptions.length, 2);
  assert.equal(data.sku, 'NT-DIS-XIAOMI-12T-PRO');
  assert.equal(data.warranty, '7 Days Testing Warranty');
  assert.deepEqual(data.modelSlugs, ['xiaomi-12t-pro']);
});

test('never overwrites filled fields or touches price/published/desc/img', () => {
  const filled = {
    ...empty, qualityOptions: [{ label: 'IPS', price: 999 }], sku: 'NT-EXISTING',
    warranty: '7 Days Testing Warranty', compatibleModels: ['Xiaomi 12T Pro'],
    modelSlugs: ['xiaomi-12t-pro'], compareAt: 6299,
  };
  assert.equal(planOwnerRestore(filled, { ...row, compareAt: 7000 }), null);
});

test('compareAt/dealer/bulk restore only when empty', () => {
  const data = planOwnerRestore(empty, {
    slug: empty.slug, compareAt: 7000, dealerPrice: 5000,
    bulkPricing: [{ minQty: 10, price: 4800 }],
  });
  assert.equal(data.compareAt, 7000);
  assert.equal(data.dealerPrice, 5000);
  assert.equal(data.bulkPricing.length, 1);
});

test('sku taken by another product is skipped, other fields still restore', () => {
  const data = planOwnerRestore(empty, row, new Set(['NT-DIS-XIAOMI-12T-PRO']));
  assert.equal(data.sku, undefined);
  assert.equal(data.qualityOptions.length, 2);
});

test('missing product (deleted) yields no restore', () => {
  assert.equal(planOwnerRestore(null, row), null);
  assert.equal(planOwnerRestore(empty, null), null);
});
