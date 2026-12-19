// Boot-time product image fixes (2026-12-19 visual audit). Idempotent:
// only touches a row whose current img still equals the audited wrong
// image, so admin edits are never overwritten and re-runs are no-ops.
import prisma from './prismaClient.js';
import { IMAGE_FIXES } from './data/imageFixes20261219.js';

export async function fixProductImages() {
  let fixed = 0;
  for (const fix of IMAGE_FIXES) {
    const product = await prisma.product.findUnique({
      where: { slug: fix.slug },
      select: { id: true, img: true, images: true },
    });
    if (!product || product.img !== fix.wrongImg) continue;
    const images = (product.images || []).filter((url) => url !== fix.wrongImg);
    if (fix.newImg && !images.includes(fix.newImg)) images.unshift(fix.newImg);
    await prisma.product.update({
      where: { id: product.id },
      data: { img: fix.newImg || '', images },
    });
    fixed += 1;
  }
  return fixed;
}
