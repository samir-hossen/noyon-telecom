// Boot-time import of the 2026-12-18 new-model products (see
// data/newModelProducts20261218.js for prices and sources). Idempotent:
// upserts by SKU and never overwrites stock/images an admin edited later.
// Unlike importDisplayPrices.js these rows are created PUBLISHED with a
// published price — the owner explicitly set the pricing rule
// (competitor BD price minus ৳100/৳200) and asked for them live.
import prisma from './prismaClient.js';
import { NEW_MODEL_PRODUCTS } from './data/newModelProducts20261218.js';
import { computeReadyToSell } from './utils/productQuery.js';
import { modelSlugsFor } from './utils/modelSlugs.js';
import { slugify } from './utils/slug.js';

function skuFor(row) {
  return `NT-NEW-${slugify(row.name).toUpperCase()}`;
}

export async function importNewModelProducts() {
  let created = 0;
  for (const row of NEW_MODEL_PRODUCTS) {
    const sku = skuFor(row);
    const existing = await prisma.product.findUnique({ where: { sku } });
    if (existing) {
      // Backfill the photo for rows created before a verified image was
      // found (2026-12-18 evening) so they enter the Merchant feed; never
      // overwrite an image an admin set later.
      if (row.img && !existing.img) {
        await prisma.product.update({ where: { sku }, data: { img: row.img, images: [row.img] } });
      }
      continue;
    }
    // Slug collision guard: another product may already own this slug.
    let slug = slugify(row.name);
    if (await prisma.product.findUnique({ where: { slug } })) slug = `${slug}-new`;
    await prisma.product.create({
      data: {
        name: row.name,
        slug,
        desc: `Replacement ${row.category.toLowerCase()} compatible with ${row.models.join(' / ')}. Pre-tested before dispatch. Wholesale and retail (পাইকারি ও খুচরা) — single piece available at this price; confirm exact model match before ordering in bulk.`,
        categories: [row.category],
        category: row.category,
        images: row.img ? [row.img] : [],
        img: row.img || '',
        price: row.price,
        compareAt: row.competitorPrice,
        stock: 0,
        published: true,
        priceStatus: 'published',
        referencePrice: row.competitorPrice,
        priceNote: `Owner rule 2026-12-18: competitor BD price ৳${row.competitorPrice} (${row.source}) minus ৳${row.competitorPrice - row.price}.`,
        readyToSell: computeReadyToSell(0, row.price, 'published'),
        sku,
        brand: row.brand,
        compatibleModels: row.models,
        modelSlugs: modelSlugsFor(row.models),
        moq: 1,
        warranty: '7 Days Testing Warranty',
      },
    });
    created += 1;
  }
  return created;
}
