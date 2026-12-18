import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEW_MODEL_PRODUCTS, ownerPrice } from './newModelProducts20261218.js';

test('owner pricing rule: minus 100 under 2000, minus 200 at 2000+', () => {
  assert.equal(ownerPrice(499), 399);
  assert.equal(ownerPrice(1599), 1499);
  assert.equal(ownerPrice(2942), 2742);
  assert.equal(ownerPrice(7999), 7799);
});

test('every product price follows the rule and has a source', () => {
  for (const row of NEW_MODEL_PRODUCTS) {
    assert.equal(row.price, ownerPrice(row.competitorPrice), row.name);
    assert.match(row.source, /^https:\/\//, row.name);
  }
});
