import { Router } from 'express';
import prisma from '../prismaClient.js';
import { escapeXml, SITE_URL } from './sitemap.routes.js';
import { getOrSet } from '../utils/cache.js';
import { buildCachedXml, sendCachedXml } from '../utils/cachedXml.js';
import { productPath } from '../utils/slug.js';
import { storefrontWhere } from '../utils/productQuery.js';
import { inferBrand } from '../config/catalog.js';
import { fixWholesaleOnly } from '../utils/productContent.js';

const router = Router();

// Same `Vary: Origin` problem as the SEO HTML routes (see seo.routes.js):
// the global cors() middleware makes Cloudflare refuse to cache this
// crawler-only feed (cf-cache BYPASS). The Merchant feed is never fetched
// cross-origin by the SPA, so keep only Accept-Encoding here.
router.use((req, res, next) => { res.set('Vary', 'Accept-Encoding'); next(); });

// Google Merchant Center feed spec: https://support.google.com/merchants/answer/7052112
// Wholesale note: Merchant Center is built for consumer retail pricing.
// Since this storefront's public price is the retail/MRP price (dealer
// pricing only ever applies to logged-in approved dealers), the retail
// price is what's correct to submit here — Ads/Shopping will always show
// the same price a first-time visitor sees on the site.
// Pure and DB-free (rows passed in) so it's unit-testable without a
// database — see feed.routes.test.js. Deliberately keeps zero-stock
// products IN the feed rather than dropping them — a previous
// `stock: { gt: 0 }` filter on the query below silently excluded
// every zero-stock product before this code ever ran.
// Stock 0 here means "ask us" (stock isn't tracked), never sold out —
// the part is available to order, deliverable in 2–3 business days (the
// product descriptions promise exactly that), so it is `in_stock`.
// It used to be `preorder`, matching the PreOrder availability in the
// product page JSON-LD — but Google requires <g:availability_date>
// for preorder, and the data has no genuine availability/restock date
// anywhere (the Product model has no such field; createdAt/updatedAt
// are not availability dates, and inventing one would be a fabricated
// product fact). Submitting preorder without the date got all 8,917
// zero-stock products rejected in Merchant Center ("Missing attribute
// [availability_date]", Dec 2026) — the reason Shopping clicks were 0.
// `in_stock` needs no date and matches the page JSON-LD (seo/pages.js
// and ProductDetail.jsx were changed in the same commit, so feed and
// page still agree — Google flagged the contradiction the last time
// they disagreed, see 93f5630). If real stock tracking is ever
// introduced, this must become stock-driven again, and a genuinely
// sold-out part must be `out_of_stock`, never preorder without a date.
// Stored descriptions written by the older template say "wholesale rates
// to repair shops…" with no retail/খুচরা mention (8,964 of 11,608 feed
// items, audit 2026-12-19) — exactly the surface Google/AI shopping
// answers read, and the shop sells wholesale AND retail. Normalize at
// serve time (the DB copy is shared with product pages and prices in it
// would go stale if rewritten wholesale): fix the wholesale-only
// sentence, the Bangla line, and the "ask for today's price" line (the
// feed carries the price), then guarantee both words are present.
export function feedDescription(product) {
  // fixWholesaleOnly is the same serve-time normalization the product
  // pages use: wholesale & retail wording, the current delivery terms
  // (2–3 business days, ৳100/৳120 — the stored template still promises
  // "24–48 hours in Dhaka" on 8,893 feed items, audit 2026-12-30) and
  // "which grade you need" instead of "your customer".
  let text = fixWholesaleOnly(String(product.desc || product.name || '').trim());
  text = text
    .replace(/Ask on WhatsApp for today's price and stock/g, 'Confirm stock and order on WhatsApp')
    .replace(/ask on WhatsApp for today's price and stock/g, 'confirm stock and order on WhatsApp')
    // The feed carries the price, so "ask the price on WhatsApp" (also on
    // those 8,893 items) contradicts it — same swap the product page makes
    // for priced products.
    .replace(/দাম জানতে WhatsApp করুন/g, 'WhatsApp-এ অর্ডার করুন');
  if (!/retail/i.test(text) || !text.includes('খুচরা')) {
    text = `${text} Wholesale and retail (পাইকারি ও খুচরা) — single piece available for retail customers; wholesale rates for repair shops and dealers.`;
  }
  return text;
}

// g:brand is the phone brand the part fits (via catalog.js#inferBrand —
// derived from the name when the field is empty). These are replacement
// parts with no manufacturer GTIN/MPN anywhere in the data —
// identifier_exists=no states that honestly instead of inventing one.
// Shipping mirrors the configured Merchant Center rates and the product
// page shippingDetails schema (Inside Dhaka ৳100, Outside Dhaka ৳120) so
// feed, schema and account settings tell one story.
export function buildMerchantFeedXml({ products, siteUrl, generatedAt = new Date() }) {
  const items = products
    // g:image_link is a required field per Google's feed spec — a
    // product with no photo yet (img is '', see utils/fallbackImage.js
    // and the placeholder handling in admin.routes.js/import scripts)
    // previously fell through to `${siteUrl}${''}`, i.e. the bare
    // homepage URL submitted as the product's image. That's an invalid
    // image for Merchant Center (at best the item gets rejected; at
    // worst it's accepted with the wrong image showing in ads) — and a
    // product with no real photo isn't ready to advertise anyway, so
    // it's excluded from the feed entirely until a photo is added.
    .filter((p) => p.img)
    .map((p) => {
      const link = `${siteUrl}${productPath(p)}`;
      const image = p.img.startsWith('http') ? p.img : `${siteUrl}${p.img}`;
      const brand = inferBrand(p);
      return `    <item>
      <g:id>${escapeXml(p.id)}</g:id>
      <title>${escapeXml(p.name)}</title>
      <description>${escapeXml(feedDescription(p))}</description>
      <link>${escapeXml(link)}</link>
      <g:image_link>${escapeXml(image)}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>${p.price.toFixed(2)} BDT</g:price>
      <g:condition>new</g:condition>${brand ? `
      <g:brand>${escapeXml(brand)}</g:brand>` : ''}
      <g:identifier_exists>no</g:identifier_exists>
      <g:product_type>${escapeXml(p.category)}</g:product_type>
      <g:google_product_category>Electronics &gt; Communications &gt; Telephony &gt; Mobile Phone Accessories</g:google_product_category>
      <g:shipping>
        <g:country>BD</g:country>
        <g:service>Inside Dhaka</g:service>
        <g:price>100.00 BDT</g:price>
      </g:shipping>
      <g:shipping>
        <g:country>BD</g:country>
        <g:service>Outside Dhaka</g:service>
        <g:price>120.00 BDT</g:price>
      </g:shipping>
    </item>`;
    })
    .join('\n');

  // lastBuildDate: the feed previously carried no date at all, so its
  // freshness could only be guessed from HTTP headers. The rendered XML
  // is cached for an hour (see the route below), so this is the last
  // render time — honest, and it lets Merchant Center / a human reader
  // see at a glance that the feed is current.
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml('Noyon Telecom — Wholesale & Retail Mobile Phone Spare Parts')}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml('Wholesale & retail (পাইকারি ও খুচরা) mobile phone spare parts catalog — single pieces for retail customers, wholesale rates for repair shops and dealers in Bangladesh.')}</description>
    <lastBuildDate>${generatedAt.toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;
}

router.get('/google-merchant.xml', async (req, res, next) => {
  try {
    // Fully public, unpersonalized (always retail `price`, never dealer
    // pricing), fetched by Google's crawler on its own schedule — a short
    // cache spares a full-catalog query on repeat/overlapping crawl hits.
    // Caches the fully-rendered XML (no per-request variation), same
    // invalidateProductCache() as the storefront/sitemap caches.
    // s-maxage=900 (was 3600 + a day of stale-while-revalidate): an admin
    // price edit flushes this origin cache but cannot purge the edge, so
    // the edge TTL is how long Merchant Center could keep reading the old
    // price. 15 minutes bounds that; stale-if-error still covers outages.
    res.set('Cache-Control', 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600, stale-if-error=86400');
    const payload = await getOrSet('feed:google-merchant-xml', 3600, async () => {
      // Merchant Center needs a real price, so only products whose price the
      // owner has published go in — never a hidden draft or ৳0.
      const products = await prisma.product.findMany({
        where: storefrontWhere({ priceStatus: 'published', price: { gt: 0 }, img: { not: '' } }),
        select: { id: true, slug: true, name: true, desc: true, img: true,
          stock: true, price: true, brand: true, sku: true, category: true },
      });
      // Cache the gzipped payload + ETag, not the ~26 MB XML string:
      // the string pinned most of the bounded cache and was re-gzipped
      // by the compression middleware on every crawl hit.
      return buildCachedXml(buildMerchantFeedXml({ products, siteUrl: SITE_URL, generatedAt: new Date() }));
    });

    await sendCachedXml(req, res, payload);
  } catch (err) {
    next(err);
  }
});

export default router;
