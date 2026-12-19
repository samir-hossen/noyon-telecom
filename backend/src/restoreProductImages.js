// Boot-time restore of verified product photos (2026-12-19). Idempotent:
// only fills a row whose img is currently empty, never overwrites.
import prisma from './prismaClient.js';
import { IMAGE_RESTORE_SLUGS } from './data/imageRestores20261219.js';

export async function restoreProductImages() {
  let restored = 0;
  for (const slug of IMAGE_RESTORE_SLUGS) {
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true, img: true, images: true },
    });
    if (!product || (product.img && product.img.trim())) continue;
    const url = `https://noyontelecom.com/images/products/${slug}.jpg`;
    const images = (product.images || []).filter(Boolean);
    if (!images.includes(url)) images.unshift(url);
    await prisma.product.update({
      where: { id: product.id },
      data: { img: url, images },
    });
    restored += 1;
  }
  return restored;
}
