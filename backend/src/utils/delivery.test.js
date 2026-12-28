import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveryFeeForCity } from './delivery.js';
test('delivery fee by city', () => {
  assert.equal(deliveryFeeForCity('Dhaka'), 100);
  assert.equal(deliveryFeeForCity('ঢাকা'), 100);
  assert.equal(deliveryFeeForCity('Chattogram'), 120);
  assert.equal(deliveryFeeForCity(''), 120);
});
