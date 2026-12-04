// One-off data migration: moves every stored product image URL from the old
// Cloudinary account (res.cloudinary.com/yqb2gzu1, deactivated Dec 8, 2026)
// and from the 9 hotlinked seller-CDN images to Cloudflare R2
// (https://img.noyontelecom.com/noyontelecom-products/<public_id>.jpg).
// All 16,328 images were bulk-uploaded to R2 keeping the original
// Cloudinary public_id, so the new URL is a pure prefix swap; the 9
// hotlinked images were uploaded under their product slug instead.
//
// Runs once at boot from index.js (Render's free tier has no Shell access
// for one-off jobs) — safe to call on every boot since it's a no-op once
// no stored URL still references the old hosts.
//
// Usage (CLI, same result as the boot run):
//   cd backend
//   npm run migrate:images-r2
import { pathToFileURL } from 'node:url';
import prisma from './prismaClient.js';

const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || 'https://img.noyontelecom.com').replace(/\/$/, '');

// Hosts whose image URLs must move to R2.
const OLD_HOSTS = [
  'res.cloudinary.com/yqb2gzu1',
  'image.made-in-china.com',
  'ae-pic-a1.aliexpress-media.com',
  'forwardtools.com',
  'ueeshop.ly200-cdn.com',
];

const CLOUDINARY_RE = /^https:\/\/res\.cloudinary\.com\/yqb2gzu1\/image\/upload\/(?:[^/]+\/)*v\d+\/(.+)$/;

function mapUrl(url, slug) {
  if (typeof url !== 'string' || !url) return url;
  if (!OLD_HOSTS.some((h) => url.includes(h))) return url;
  const m = CLOUDINARY_RE.exec(url);
  if (m) return `${R2_PUBLIC_URL}/${m[1]}`;
  // Hotlinked seller-CDN image: uploaded to R2 under the product slug.
  if (slug) return `${R2_PUBLIC_URL}/noyontelecom-products/${slug}.jpg`;
  return url;
}

function mapList(urls, slug) {
  if (!Array.isArray(urls)) return urls;
  return urls.map((u) => mapUrl(u, slug));
}

function listsDiffer(a, b) {
  return JSON.stringify(a) !== JSON.stringify(b);
}

// Round 4 (Dec 3, 2026) found real photos for 83 products that had none
// (79 exact + 4 uncertain ones visually approved by the assistant: the
// front-camera modules for Infinix Note 40 Pro, Realme Neo7x, Tecno
// Spark 40C and Realme P3x). Each was uploaded to R2 under its product
// slug: https://img.noyontelecom.com/noyontelecom-products/<slug>.jpg.
// Phase 2 below assigns those photos to the products — but ONLY when the
// product still shows a generic part photo (img under /images/) or no
// photo at all, so a real photo an admin set by hand is never replaced.
const ROUND4_SLUGS = [
  'honor-30i-camera-glass',
  'honor-80-se-camera-glass',
  'honor-8a-prime-camera-glass',
  'honor-magic-vs-back-camera',
  'honor-magic8-back-glass',
  'honor-pad-gt-pro-back-glass',
  'honor-play4-pro-charging-port',
  'honor-play6t-camera-glass',
  'honor-play6t-pro-camera-glass',
  'honor-x7b-5g-camera-glass',
  'huawei-enjoy-60x-camera-glass',
  'huawei-honor-20-camera-glass',
  'huawei-honor-8-lite-camera-glass',
  'huawei-mate-40-pro-camera-glass',
  'huawei-mate-xt-ultimate-middle-frame',
  'huawei-p6-camera-glass',
  'huawei-pura-70-pro-camera-glass',
  'huawei-y625-camera-glass',
  'huawei-y6p-camera-glass',
  'infinix-note-40-pro-front-camera',
  'infinix-note-50x-back-camera',
  'iphone-15-camera-glass',
  'motorola-moto-g04s-back-camera',
  'nokia-c210-camera-glass',
  'oneplus-10r-camera-glass',
  'oneplus-13s-front-camera',
  'oneplus-nord-ce3-camera-glass',
  'oneplus-nord-n30-camera-glass',
  'oppo-a3-pro-india-back-glass',
  'oppo-a5-2018-back-glass',
  'oppo-a5-2018-camera-glass',
  'oppo-a53-2015-back-glass',
  'oppo-f19-camera-glass',
  'oppo-f1s-camera-glass',
  'oppo-find-x8-back-camera',
  'oppo-reno-12f-camera-glass',
  'oppo-reno-4-pro-camera-glass',
  'oppo-reno12-pro-china-back-glass',
  'oppo-reno13-china-back-glass',
  'oppo-reno13-f-4g-back-camera',
  'oppo-reno13-f-4g-back-glass',
  'oppo-reno14-pro-back-camera',
  'oppo-reno14-pro-front-camera',
  'realme-12x-india-back-glass',
  'realme-15-india-back-glass',
  'realme-15x-india-back-glass',
  'realme-c75x-back-glass',
  'realme-gt-7-back-camera',
  'realme-gt-neo-5-camera-glass',
  'realme-gt-neo2t-camera-glass',
  'realme-gt2-explorer-master-camera-glass',
  'realme-neo7x-front-camera',
  'realme-note-60x-back-camera',
  'realme-p3x-back-camera',
  'realme-p3x-front-camera',
  'realme-v60-pro-charging-port',
  'samsung-galaxy-f05-back-camera',
  'samsung-galaxy-f06-5g-back-camera',
  'samsung-galaxy-j2-sm-j200f-back-glass',
  'samsung-galaxy-j7-2016-motherboard-flex-cable',
  'samsung-galaxy-m01s-back-camera',
  'samsung-galaxy-m16-back-camera',
  'samsung-galaxy-tab-805-back-glass',
  'tecno-camon-17-camera-glass',
  'tecno-camon-40-front-camera',
  'tecno-pop-5c-camera-glass',
  'tecno-pop-5s-camera-glass',
  'tecno-pouvoir-4-camera-glass',
  'tecno-pova-6-neo-camera-glass',
  'tecno-spark-20p-camera-glass',
  'tecno-spark-20p-front-camera',
  'tecno-spark-40c-front-camera',
  'vivo-iqoo-neo-10r-back-glass',
  'vivo-v40-back-camera',
  'vivo-x-fold3-pro-camera-glass',
  'vivo-y38-back-glass',
  'vivo-y50-china-back-camera',
  'vivo-y52t-camera-glass',
  'vivo-z1pro-back-camera',
  'xiaomi-mi-10-ultra-camera-glass',
  'xiaomi-redmi-a1-camera-glass',
  'xiaomi-redmi-k20-back-camera',
  'xiaomi-redmi-k40-gaming-back-camera',
  // Round 4 verification round 2 (2026-12-03): 18 more uncertain photos
  // visually approved (see downloaded/ROUND4-verify-log.md); the other 158
  // uncertain were rejected (generic modules, wrong model, watermarks).
  'honor-magic-6-camera-glass',
  'honor-play5-youth-camera-glass',
  'honor-x7b-5g-50-mp-back-camera',
  'huawei-nova-y72s-back-camera',
  'infinix-note-40s-back-camera',
  'motorola-moto-g64-camera-glass',
  'oppo-a6-max-back-camera',
  'oppo-reno12-china-back-camera',
  'realme-12x-india-front-camera',
  'samsung-galaxy-m05-front-camera',
  'vivo-iqoo-neo10-pro-china-back-camera',
  'vivo-y200-gt-front-camera',
  'vivo-y33s-5g-front-camera',
  'vivo-y50-china-front-camera',
  'vivo-z1pro-front-camera',
  'xiaomi-pad-7-ultra-front-camera',
  'xiaomi-pad-7s-pro-12-5-front-camera',
  'xiaomi-poco-m7-front-camera',
];

// Round 5 (2026-12-04, SEO coordinator Track 2): 19 more photos found for
// the 491 products that still had no photo anywhere (see
// downloaded/ROUND5-log.md + ROUND5-approved.txt); each was visually
// verified and uploaded to R2 under its slug key. This includes the last 3
// Google-failed "Missing field 'image'" URLs that Round 4 could not find:
// infinix-smart-9-hd-front-camera, tecno-spark-40-pro-plus-back-camera and
// vivo-iqoo-z9-turbo-plus-back-camera. Only vivo-iqoo-z10-front-camera of
// the 10 failed examples still has no photo (its candidate was rejected
// for bad cropping). 472 products still have no photo anywhere.
const ROUND5_SLUGS = [
  'infinix-smart-9-hd-front-camera',
  'tecno-spark-40-pro-plus-back-camera',
  'vivo-iqoo-z9-turbo-plus-back-camera',
  'honor-magic7-rsr-porsche-design-back-camera',
  'honor-play-5t-pro-front-camera',
  'huawei-nova-12s-front-camera',
  'oppo-a55s-back-camera',
  'oppo-reno14-front-camera',
  'xiaomi-redmi-a5-4g-back-camera',
  'honor-x7b-5g-50-mp-camera-glass',
  'honor-view40-camera-glass',
  'oneplus-nord-n200-camera-glass',
  'realme-narzo-50-pro-camera-glass',
  'tecno-camon-i4-camera-glass',
  'vivo-iqoo-z9x-camera-glass',
  'infinix-hot-12-play-nfc-back-glass',
  'oneplus-ace-back-glass',
  'samsung-t530-galaxy-tab-4-10-1-back-glass',
  'iphone-se-2016-back-glass',
];

// Round 6 (2026-12-04): the live-browser-only leads from the SEO
// coordinator's report — photos curl/scripts could not fetch. All 3 visually
// verified (no watermark, correct model + part) and uploaded to R2:
// - asus-zenfone-12-ultra-middle-frame (dt24h.com, standalone black frame)
// - realme-12-4g-camera-glass (dt24h.com, circular glass marked "108MP AI CAMERA")
// - honor-200-back-camera (repairfully.com, standalone single-lens module;
//   NOTE: the site's slug is honor-200-back-camera, NOT honor-200-5g-back-camera)
// The other 9 leads stayed blocked: Sparexo Cloudflare Turnstile (4 slugs),
// RepairFully "Image not available" (3), whole-back-cover only (vivo-x100-ultra),
// wrong part photo (huawei-gr3-2017-flex), PhoneTech site not identifiable.
// 469 products still have no photo anywhere (472 - 3).
const ROUND6_SLUGS = [
  'asus-zenfone-12-ultra-middle-frame',
  'realme-12-4g-camera-glass',
  'honor-200-back-camera',
];

// Round 7 (2026-12-04): fresh searches for the 469 still-missing products,
// new sources and query angles (UnionRepair, InjuredGadgets, Witrigs,
// ETradeSupply, MobileSentrix, Cellspare, Sunsky, TVCMall, FixShop, Mobilax,
// Shopee, eBay; Maxbhi most productive for glass). 32 approved, all visually
// verified (no watermark, correct model + part) and uploaded to R2:
// - oppo-reno13-f-4g-front-camera was NOT in the coordinator's 31 — the
//   parent approved it separately: the dienthoaivui image is a genuine
//   standalone front module, and the 4G/5G share the identical 32MP f/2.4
//   front camera and identical body (GSMArena: "nearly the same device,
//   except for the different chipsets").
// - xiaomi-mi-4s-camera-glass: single ring matches the Mi 4S single camera,
//   listing names Mi 4S exactly (Round 5's "generic ring" rejection set aside).
// - realme-gt5-240w-ear-speaker: genuine earpiece, model evidence is the
//   filename + search match.
// 437 products still have no photo anywhere (469 - 32). Charging-port,
// frame, other, loudspeaker, sim-tray and display found zero this round;
// the pool is now mostly very new 2025-26 models whose parts aren't listed
// as standalone parts yet.
const ROUND7_SLUGS = [
  'honor-play5-5g-camera-glass',
  'honor-tablet-gt-back-glass',
  'honor-x50-front-camera',
  'honor-x70i-back-camera',
  'honor-x7d-4g-back-glass',
  'honor-x8c-front-camera',
  'huawei-mediapad-10-link-s-10-201-back-glass',
  'huawei-nova-2-lite-front-camera',
  'huawei-pura-70-pro-plus-back-glass',
  'infinix-hot-20-play-camera-glass',
  'motorola-moto-g57-power-back-glass',
  'oneplus-nord-ce4-lite-india-back-glass',
  'oneplus-pad-pro-back-glass',
  'oppo-a12s-back-camera',
  'oppo-a5-2018-front-camera',
  'oppo-a6-pro-china-back-glass',
  'oppo-k7-5g-front-camera',
  'oppo-reno13-f-4g-front-camera',
  'realme-gt5-240w-ear-speaker',
  'realme-narzo-50a-camera-glass',
  'samsung-galaxy-f34-camera-glass',
  'samsung-galaxy-m06-back-camera',
  'samsung-galaxy-tab-pro-8-4-sm-t320-back-glass',
  'vivo-iqoo-z7x-camera-glass',
  'vivo-iqoo-z9-turbo-plus-back-glass',
  'vivo-y500-china-back-glass',
  'xiaomi-12-lite-camera-glass',
  'xiaomi-mi-4s-camera-glass',
  'xiaomi-poco-c55-camera-glass',
  'xiaomi-redmi-4-prime-camera-glass',
  'xiaomi-redmi-a3x-camera-glass',
  'xiaomi-redmi-k50-ultra-camera-glass',
];

const ROUND8_SLUGS = [
  'honor-magic-5-back-camera',
  'infinix-hot-20-ear-speaker',
];

// Main-photo corrections: the product's current main photo is wrong or
// misleading (not just missing). Each value is a visually verified correct
// photo already uploaded to R2 under the slug key. The old photos are kept
// as gallery extras. First entry 2026-12-03: iphone-x-display's main photo
// was a flex-cable close-up (and its other 2 gallery photos were 404);
// the replacement is a verified front+back iPhone X OLED assembly shot.
const PHOTO_CORRECTIONS = {
  'iphone-x-display': `${R2_PUBLIC_URL}/noyontelecom-products/iphone-x-display.jpg`,
};

export async function migrateImageUrlsToR2() {
  let fixed = 0;

  // Phase 2 — assign the Round 4 + Round 5 + Round 6 + Round 7 + Round 8 photos (see
  // ROUND4_SLUGS, ROUND5_SLUGS, ROUND6_SLUGS, ROUND7_SLUGS and ROUND8_SLUGS above).
  for (const slug of [...ROUND4_SLUGS, ...ROUND5_SLUGS, ...ROUND6_SLUGS, ...ROUND7_SLUGS, ...ROUND8_SLUGS]) {
    const url = `${R2_PUBLIC_URL}/noyontelecom-products/${slug}.jpg`;
    const p = await prisma.product.findUnique({ where: { slug }, select: { id: true, img: true } });
    if (!p) continue;
    if (!p.img || p.img.startsWith('/images/')) {
      await prisma.product.update({ where: { id: p.id }, data: { img: url, images: [url] } });
      fixed += 1;
    }
  }

  // Products: img is a plain String column, images is a JSON array. The
  // images array is matched with a raw LIKE on its JSON text because
  // Prisma has no substring filter for Json columns.
  const products = await prisma.$queryRaw`
    SELECT id, slug, img, images FROM "Product"
    WHERE img LIKE '%res.cloudinary.com/yqb2gzu1%'
       OR img LIKE '%made-in-china.com%'
       OR img LIKE '%aliexpress-media.com%'
       OR img LIKE '%forwardtools.com%'
       OR img LIKE '%ly200-cdn.com%'
       OR images::text LIKE '%res.cloudinary.com/yqb2gzu1%'
       OR images::text LIKE '%made-in-china.com%'
       OR images::text LIKE '%aliexpress-media.com%'
       OR images::text LIKE '%forwardtools.com%'
       OR images::text LIKE '%ly200-cdn.com%'
  `;
  for (const p of products) {
    const img = mapUrl(p.img, p.slug);
    const images = mapList(p.images, p.slug);
    if (img !== p.img || listsDiffer(images, p.images)) {
      await prisma.product.update({ where: { id: p.id }, data: { img, images } });
      fixed += 1;
    }
  }

  // Customer review photos (JSON array) and historical order snapshots
  // (String) can reference the same old hosts — move them too so old
  // orders and reviews keep showing their photos after Dec 8.
  const reviews = await prisma.$queryRaw`
    SELECT id, images FROM "Review" WHERE images::text LIKE '%res.cloudinary.com/yqb2gzu1%'
  `;
  for (const r of reviews) {
    const images = mapList(r.images, null);
    if (listsDiffer(images, r.images)) {
      await prisma.review.update({ where: { id: r.id }, data: { images } });
      fixed += 1;
    }
  }

  const orderItems = await prisma.orderItem.findMany({
    where: { img: { contains: 'res.cloudinary.com/yqb2gzu1' } },
    select: { id: true, img: true },
  });
  for (const o of orderItems) {
    const img = mapUrl(o.img, null);
    if (img !== o.img) {
      await prisma.orderItem.update({ where: { id: o.id }, data: { img } });
      fixed += 1;
    }
  }

  // Phase 3 — photo corrections (see PHOTO_CORRECTIONS above). Unlike
  // Phase 2, this OVERWRITES img: the listed photo is a verified-correct
  // replacement, and it becomes images[0] while the old photos stay as
  // gallery extras (deduped). Idempotent: a second run changes nothing.
  for (const [slug, url] of Object.entries(PHOTO_CORRECTIONS)) {
    const p = await prisma.product.findUnique({ where: { slug }, select: { id: true, img: true, images: true } });
    if (!p) continue;
    const images = [url, ...((Array.isArray(p.images) ? p.images : []).filter((u) => u && u !== url))];
    if (p.img !== url || listsDiffer(images, p.images)) {
      await prisma.product.update({ where: { id: p.id }, data: { img: url, images } });
      fixed += 1;
    }
  }

  return fixed;
}

async function main() {
  const fixed = await migrateImageUrlsToR2();
  console.log(`Moved image URLs to R2 for ${fixed} row(s).`);
}

// Only run the CLI entrypoint when this file is executed directly.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { default: dotenv } = await import('dotenv');
  dotenv.config();
  main()
    .catch((err) => {
      console.error('Failed:', err);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
