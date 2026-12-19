import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { IMAGE_RESTORE_SLUGS } from './imageRestores20261219.js';

test('image restores: unique slugs with self-hosted files present', () => {
  assert.equal(new Set(IMAGE_RESTORE_SLUGS).size, IMAGE_RESTORE_SLUGS.length);
  for (const slug of IMAGE_RESTORE_SLUGS) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(
      existsSync(new URL(`../../../frontend/public/images/products/${slug}.jpg`, import.meta.url)),
      `missing self-hosted image for ${slug}`,
    );
  }
});
