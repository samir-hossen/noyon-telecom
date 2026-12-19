// Owner-export restore 2026-12-19: the rescue catalog (importCatalogRescue)
// was rebuilt from feed/sitemap, which never carried quality grade prices,
// SKU, dealer/bulk pricing or compareAt — those fields came back empty.
// The owner supplied their own export (2026-11-09, 18,029 products, 1,234
// with qualityOptions); data/ownerRestore20261219.json.gz is the trimmed
// field set from it. Restore ONLY where the current value is empty/default,
// matched by slug: current price/published/desc/img are newer (bulk pricing
// rounds etc.) and are never overwritten, and deleted products are not
// resurrected (no creates). Idempotent — a no-op once applied, and also a
// no-op on the real Neon catalog after merge-back, where fields are filled.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import prisma from './prismaClient.js';
import { invalidateProductCache } from './utils/cache.js';
import { planOwnerRestore } from './utils/ownerRestore.js';

export async function importOwnerRestore() {
  const here = dirname(fileURLToPath(import.meta.url));
  const rows = JSON.parse(
    gunzipSync(readFileSync(join(here, 'data/ownerRestore20261219.json.gz'))).toString('utf8'),
  );
  const existing = await prisma.product.findMany({
    select: {
      slug: true, price: true, qualityOptions: true, dealerPrice: true,
      bulkPricing: true, compareAt: true, sku: true, warranty: true,
      compatibleModels: true, modelSlugs: true,
    },
  });
  const bySlug = new Map(existing.map((p) => [p.slug, p]));
  const takenSkus = new Set(existing.map((p) => p.sku).filter(Boolean));

  const stats = { updated: 0, quality: 0, priceMismatch: [] };
  const jobs = [];
  for (const row of rows) {
    const product = bySlug.get(row.slug);
    if (!product) continue; // deleted since export — never resurrect
    const data = planOwnerRestore(product, row, takenSkus);
    if (!data) continue;
    if (data.sku) takenSkus.add(data.sku);
    if (data.qualityOptions) {
      stats.quality += 1;
      // Export is older than some price changes: keep the current price,
      // flag where it no longer equals the cheapest grade.
      const cheapest = Math.min(...data.qualityOptions.map((o) => Number(o.price)));
      if (Number(product.price) > 0 && cheapest !== Number(product.price)) {
        stats.priceMismatch.push(row.slug);
      }
    }
    jobs.push({ slug: row.slug, data });
  }

  // Small concurrency pool: first boot restores ~17k SKUs, later boots 0.
  let cursor = 0;
  async function worker() {
    while (cursor < jobs.length) {
      const job = jobs[cursor];
      cursor += 1;
      await prisma.product.update({ where: { slug: job.slug }, data: job.data });
      stats.updated += 1;
    }
  }
  await Promise.all(Array.from({ length: 25 }, worker));

  if (stats.updated > 0) invalidateProductCache();
  if (stats.priceMismatch.length) {
    console.warn(
      `Boot: owner-restore kept current price differing from cheapest grade on ${stats.priceMismatch.length} product(s): ${stats.priceMismatch.slice(0, 10).join(', ')}`,
    );
  }
  return stats;
}
