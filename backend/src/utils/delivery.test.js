import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveryFeeForCity } from './delivery.js';
test('delivery fee by city', () => {
  assert.equal(deliveryFeeForCity('Dhaka'), 100);
  assert.equal(deliveryFeeForCity('ঢাকা'), 100);
  // Bangla city with an area prefix: \b is ASCII-only, so this used to
  // fall through to the outside-Dhaka rate.
  assert.equal(deliveryFeeForCity('মিরপুর, ঢাকা'), 100);
  assert.equal(deliveryFeeForCity('ঢাকায়'), 100);
  assert.equal(deliveryFeeForCity('Mirpur, Dhaka'), 100);
  assert.equal(deliveryFeeForCity('Mirpur'), 100);
  assert.equal(deliveryFeeForCity('উত্তরা'), 100);
  assert.equal(deliveryFeeForCity('Chattogram'), 120);
  assert.equal(deliveryFeeForCity(''), 120);
});
