import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IMAGE_FIXES } from './imageFixes20261219.js';
import { IMAGE_RESTORE_SLUGS } from './imageRestores20261219.js';

test('image fixes: unique slugs, guarded wrong images, self-hosted replacements', () => {
  assert.equal(new Set(IMAGE_FIXES.map((f) => f.slug)).size, IMAGE_FIXES.length);
  for (const fix of IMAGE_FIXES) {
    assert.match(fix.wrongImg, /^https:\/\//);
    if (fix.newImg) assert.match(fix.newImg, /^https:\/\/noyontelecom\.com\/images\/products\//);
  }
});

test('image fixes: no flip-flop with restores (feed drop 2027-01-01)', () => {
  // fixProductImages and restoreProductImages both run at boot. A slug in
  // both lists whose wrongImg is exactly the self-hosted URL restore
  // writes (and newImg null) flip-flops every boot: fix clears img,
  // restore refills it, and a Merchant feed built in between drops the
  // product (Honor V Purse / Vivo X Fold3 Pro Back Glass, feed
  // 15,116 -> 15,114). Later verified photos supersede the stale clear.
  const restore = new Set(IMAGE_RESTORE_SLUGS);
  for (const fix of IMAGE_FIXES) {
    if (!restore.has(fix.slug) || fix.newImg) continue;
    assert.notEqual(
      fix.wrongImg,
      `https://noyontelecom.com/images/products/${fix.slug}.jpg`,
      `${fix.slug} flip-flops between image fix and restore`,
    );
  }
});
