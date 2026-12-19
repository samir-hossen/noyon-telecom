// Bulk pricing 2026-12-19 (owner rule): draft-price products matched by
// exact model+part slug against Nur Telecom BD catalog; our price =
// competitor price minus ৳100 (<৳2,000) / minus ৳200 (>=৳2,000).
// etel.com.bd was unreachable from this environment (403), so Nur is the
// source recorded per row in priceNote (admin-only). Only rows still in
// draft price status are updated — admin-published prices are never
// overwritten. Products with no verified BD price stay draft (never ৳0).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import prisma from './prismaClient.js';
import { computeReadyToSell } from './utils/productQuery.js';
import { invalidateProductCache } from './utils/cache.js';

export async function importBulkPrices() {
  const here = dirname(fileURLToPath(import.meta.url));
  const rows = JSON.parse(gunzipSync(readFileSync(join(here, 'data/bulkPrices20261219.json.gz'))).toString('utf8'));
  let updated = 0;
  for (const row of rows) {
    const existing = await prisma.product.findUnique({ where: { slug: row.slug }, select: { id: true, stock: true, priceStatus: true } });
    if (!existing || existing.priceStatus === 'published') continue;
    await prisma.product.update({
      where: { slug: row.slug },
      data: {
        price: row.price,
        compareAt: row.competitorPrice,
        referencePrice: row.competitorPrice,
        priceStatus: 'published',
        readyToSell: computeReadyToSell(existing.stock, row.price, 'published'),
        priceNote: `Owner rule 2026-12-19: competitor BD price ৳${row.competitorPrice} (${row.source}) minus ৳${row.competitorPrice - row.price}.`,
      },
    });
    updated += 1;
  }
  if (updated > 0) invalidateProductCache();
  return updated;
}
