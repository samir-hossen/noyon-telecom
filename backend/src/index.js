import 'dotenv/config';
import { initErrorTracking } from './utils/errorTracking.js';

// Initialized before importing app.js so uncaughtException/unhandledRejection
// listeners (registered inside initErrorTracking) are in place before any
// route code runs. No-op if SENTRY_DSN isn't set.
await initErrorTracking();

// Fail fast and loud on a missing JWT_SECRET, rather than starting up
// looking perfectly healthy (homepage loads, health check passes) and only
// failing — with a much less obvious "secretOrPrivateKey must have a
// value" error — the moment someone actually tries to log in or register.
// jsonwebtoken doesn't validate this until the first sign()/verify() call,
// so without this check a forgotten env var during deployment would
// surface as a confusing 500 on the login page instead of a clear failure
// right here at boot.
if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set. See backend/.env.example — sessions cannot be issued or verified without it.');
  process.exit(1);
}

const { default: app } = await import('./app.js');

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Noyon Telecom API listening on http://localhost:${PORT}`);
});

// One-off data fix, run at boot rather than via a separate Shell/job command
// (Render's free tier has no Shell access) — clears the old hotlinked
// Unsplash placeholder image, which now 404s, from any product still using
// it. Self-limiting: matches zero rows once already applied, so it's safe
// to leave running on every future boot too.
import('./fixBrokenPlaceholderImages.js')
  .then(({ fixBrokenPlaceholderImages }) => fixBrokenPlaceholderImages())
  .then((fixed) => {
    if (fixed > 0) console.log(`Boot: cleared broken Unsplash placeholder from ${fixed} product(s).`);
  })
  .catch((err) => console.error('Boot: fixBrokenPlaceholderImages failed (non-fatal):', err.message));

// Same reasoning as above: guarantees a working admin login exists without
// needing Shell/one-off-job access. See ensureOwnerAdmin.js for details —
// idempotent, so safe to leave running on every future boot.
import('./ensureOwnerAdmin.js')
  .then(({ ensureOwnerAdmin }) => ensureOwnerAdmin())
  .then((created) => {
    if (created) console.log('Boot: created owner admin account.');
  })
  .catch((err) => console.error('Boot: ensureOwnerAdmin failed (non-fatal):', err.message));

// Same reasoning again: backfills the new `slug` column for any product
// that doesn't have one yet (pre-existing rows, bulk imports, restores) so
// every product gets a clean /product/<slug> URL without needing Shell
// access to run it as a one-off job. Idempotent — a no-op once every
// product already has a slug.
import('./backfillProductSlugs.js')
  .then(({ backfillProductSlugs }) => backfillProductSlugs())
  .then((fixed) => {
    if (fixed > 0) console.log(`Boot: assigned a URL slug to ${fixed} product(s).`);
  })
  .catch((err) => console.error('Boot: backfillProductSlugs failed (non-fatal):', err.message));

// Same reasoning again: fills in `brand` for any existing product whose name
// already spells out a known brand but whose `brand` column is still unset.
import('./backfillProductBrands.js')
  .then(({ backfillProductBrands }) => backfillProductBrands())
  .then((fixed) => {
    if (fixed > 0) console.log(`Boot: assigned a brand to ${fixed} product(s) from their name.`);
  })
  .catch((err) => console.error('Boot: backfillProductBrands failed (non-fatal):', err.message));

// Same reasoning again: recomputes `readyToSell` for any product whose
// stored value doesn't match its current stock/price.
import('./backfillReadyToSell.js')
  .then(({ backfillReadyToSell }) => backfillReadyToSell())
  .then((fixed) => {
    if (fixed > 0) console.log(`Boot: recomputed readyToSell for ${fixed} product(s).`);
  })
  .catch((err) => console.error('Boot: backfillReadyToSell failed (non-fatal):', err.message));

// Same reasoning again: moves stored image URLs from the old Cloudinary
// account (deactivated Dec 8, 2026) and the hotlinked seller-CDN images to
// Cloudflare R2 (img.noyontelecom.com). The images were bulk-uploaded to
// R2 keeping the original Cloudinary public_id, so this is a pure URL
// swap. Idempotent — a no-op once no stored URL references the old hosts.
import('./migrateImageUrlsToR2.js')
  .then(({ migrateImageUrlsToR2 }) => migrateImageUrlsToR2())
  .then((fixed) => {
    if (fixed > 0) console.log(`Boot: moved image URLs to R2 for ${fixed} row(s).`);
  })
  .catch((err) => console.error('Boot: migrateImageUrlsToR2 failed (non-fatal):', err.message));

// Same reasoning again: adds the 2026-12-18 new-model products the owner
// priced by rule (competitor BD price minus ৳100/৳200). Idempotent upsert
// by SKU — a no-op once the rows exist.
import('./importNewModelProducts.js')
  .then(({ importNewModelProducts }) => importNewModelProducts())
  .then((created) => {
    if (created > 0) console.log(`Boot: added ${created} new-model product(s).`);
  })
  .catch((err) => console.error('Boot: importNewModelProducts failed (non-fatal):', err.message));

// Emergency catalog rescue (2026-12-19, Neon quota outage): rebuilds the
// catalog from the captured feed/sitemap snapshot, but only into a
// near-empty database — a no-op on the real Neon catalog. See
// importCatalogRescue.js.
import('./importCatalogRescue.js')
  .then(({ importCatalogRescue }) => importCatalogRescue())
  .then((created) => {
    if (created > 0) console.log(`Boot: rescue-imported ${created} catalog product(s).`);
  })
  .catch((err) => console.error('Boot: importCatalogRescue failed (non-fatal):', err.message));

// Owner 2026-12-28: everything listed sells — republish accessories and
// camera-glass rows that were switched off. Idempotent.
import('./publishEverythingListed.js')
  .then(({ publishEverythingListed }) => publishEverythingListed())
  .then((count) => { if (count > 0) console.log(`Boot: republished ${count} accessories/camera-glass product(s).`); })
  .catch((err) => console.error('Boot: publishEverythingListed failed (non-fatal):', err.message));

// Bulk draft pricing 2026-12-19 (owner rule, Nur Telecom matched prices).
// Only updates rows still in draft price status; no-op once applied.
import('./importBulkPrices.js')
  .then(({ importBulkPrices }) => importBulkPrices())
  .then((updated) => {
    if (updated > 0) console.log(`Boot: bulk-priced ${updated} draft product(s).`);
  })
  .catch((err) => console.error('Boot: importBulkPrices failed (non-fatal):', err.message));

// Product image fixes 2026-12-19 (visual audit: placeholder/wrong-part/
// wrong-label images cleared, verified replacements self-hosted).
// Guarded by the audited wrong URL; no-op once applied.
import('./fixProductImages.js')
  .then(({ fixProductImages }) => fixProductImages())
  .then((fixed) => {
    if (fixed > 0) console.log(`Boot: fixed ${fixed} product image(s).`);
  })
  .catch((err) => console.error('Boot: fixProductImages failed (non-fatal):', err.message));

// Verified photo restores 2026-12-19 (cleared wrong images + priced
// imageless products). Only fills empty img; no-op once applied.
import('./restoreProductImages.js')
  .then(({ restoreProductImages }) => restoreProductImages())
  .then((restored) => {
    if (restored > 0) console.log(`Boot: restored ${restored} product image(s).`);
  })
  .catch((err) => console.error('Boot: restoreProductImages failed (non-fatal):', err.message));

// Owner-export restore 2026-12-19 (quality grade prices, SKU, dealer/bulk,
// compareAt, warranty, compatibility lost in the rescue rebuild). Only
// fills empty/default fields by slug; never overwrites price/published/
// desc/img; no-op once applied and on the real Neon catalog.
import('./importOwnerRestore.js')
  .then(({ importOwnerRestore }) => importOwnerRestore())
  .then((stats) => {
    if (stats.updated > 0) {
      console.log(`Boot: owner-restore updated ${stats.updated} product(s), ${stats.quality} with quality grade prices.`);
    }
  })
  .catch((err) => console.error('Boot: importOwnerRestore failed (non-fatal):', err.message));
