// Emergency catalog rescue (2026-12-19): Neon free compute quota was
// exhausted (110.2/100 CU-hrs, resets 2027-01-01), suspending the DB and
// 500-ing shop/category/product pages. The owner chose the free route: a
// temporary Render free Postgres + catalog rebuilt from the live Merchant
// feed (8,981 priced items) and product sitemap (17,085 URLs) captured
// while the feed/sitemap cache was still serving. Orders/users/settings
// remain in Neon until the quota resets; merge back then.
// Runs ONLY into a near-empty DB (product count < 1000) so it can never
// overwrite the real catalog once DATABASE_URL points back at Neon.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import prisma from './prismaClient.js';
import { computeReadyToSell } from './utils/productQuery.js';
import { modelSlugsFor } from './utils/modelSlugs.js';

export async function importCatalogRescue() {
  const count = await prisma.product.count();
  if (count >= 1000) return 0;
  const here = dirname(fileURLToPath(import.meta.url));
  const rows = JSON.parse(gunzipSync(readFileSync(join(here, 'data/catalogRescue20261219.json.gz'))).toString('utf8'));
  let created = 0;
  for (let i = 0; i < rows.length; i += 500) {
    const batch = rows.slice(i, i + 500).map((r) => ({
      slug: r.slug,
      name: r.name,
      desc: r.desc || `${r.name} — replacement ${String(r.category).toLowerCase()} for ${r.model}. Pre-tested before dispatch, 7-day testing warranty. Wholesale and retail (পাইকারি ও খুচরা) in Bangladesh — single piece available; ask on WhatsApp for today's price and stock.`,
      categories: [r.category],
      category: r.category,
      images: r.img ? [r.img] : [],
      img: r.img || '',
      price: r.price || 0,
      stock: 0,
      published: true,
      priceStatus: r.published_price ? 'published' : 'draft',
      readyToSell: computeReadyToSell(0, r.price || 0, r.published_price ? 'published' : 'draft'),
      brand: r.brand || null,
      compatibleModels: r.model ? [r.model] : [],
      modelSlugs: r.model ? modelSlugsFor([r.model]) : [],
      moq: 1,
      warranty: '7 Days Testing Warranty',
      priceNote: 'Rescue import 2026-12-19 from live feed/sitemap (Neon quota outage).',
    }));
    const res = await prisma.product.createMany({ data: batch, skipDuplicates: true });
    created += res.count;
  }
  return created;
}
