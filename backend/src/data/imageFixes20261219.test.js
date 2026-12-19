import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IMAGE_FIXES } from './imageFixes20261219.js';

test('image fixes: unique slugs, guarded wrong images, self-hosted replacements', () => {
  assert.equal(new Set(IMAGE_FIXES.map((f) => f.slug)).size, IMAGE_FIXES.length);
  for (const fix of IMAGE_FIXES) {
    assert.match(fix.wrongImg, /^https:\/\//);
    if (fix.newImg) assert.match(fix.newImg, /^https:\/\/noyontelecom\.com\/images\/products\//);
  }
});
