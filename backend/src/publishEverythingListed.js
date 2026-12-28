// Owner decision 2026-12-28: everything listed on the site sells.
// Accessories and camera-glass rows that were switched off are published
// again (prices stay as stored; draft prices remain "ask on WhatsApp").
import prisma from './prismaClient.js';
import { invalidateProductCache } from './utils/cache.js';

export async function publishEverythingListed() {
  const result = await prisma.product.updateMany({
    where: {
      published: false,
      OR: [
        { categories: { array_contains: 'Accessories' } },
        { name: { endsWith: 'Camera Glass', mode: 'insensitive' } },
      ],
    },
    data: { published: true },
  });
  if (result.count > 0) invalidateProductCache();
  return result.count;
}
