import { Router } from 'express';
import prisma from '../prismaClient.js';
import { escapeXml, SITE_URL } from './sitemap.routes.js';
import { getOrSet } from '../utils/cache.js';
import { productPath } from '../utils/slug.js';
import { storefrontWhere } from '../utils/productQuery.js';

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
// the part is available to order, deliverable in 24–48h in Dhaka (the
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
export function buildMerchantFeedXml({ products, siteUrl, generatedAt = new Date() }) {
  // `sku` is our stock code; `brand` is the compatible PHONE brand, not the
  // manufacturer of this replacement part. Neither proves an MPN/GTIN or
  // manufacturer brand. Omit unknown identifiers rather than inventing them
  // (or asserting identifier_exists=no without supplier confirmation).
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
      return `    <item>
      <g:id>${escapeXml(p.id)}</g:id>
      <title>${escapeXml(p.name)}</title>
      <description>${escapeXml(p.desc || p.name)}</description>
      <link>${escapeXml(link)}</link>
      <g:image_link>${escapeXml(image)}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>${p.price.toFixed(2)} BDT</g:price>
      <g:condition>new</g:condition>
      <g:product_type>${escapeXml(p.category)}</g:product_type>
      <g:google_product_category>Electronics &gt; Communications &gt; Telephony &gt; Mobile Phone Accessories</g:google_product_category>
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
    // s-maxage=3600: same as the sitemaps — without an explicit edge TTL,
    // Cloudflare does not cache the XML and every crawl hit re-queries.
    res.set('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400, stale-if-error=86400');
    const xml = await getOrSet('feed:google-merchant-xml', 3600, async () => {
      // Merchant Center needs a real price, so only products whose price the
      // owner has published go in — never a hidden draft or ৳0.
      const products = await prisma.product.findMany({
        where: storefrontWhere({ priceStatus: 'published', price: { gt: 0 }, img: { not: '' } }),
        select: { id: true, slug: true, name: true, desc: true, img: true,
          stock: true, price: true, brand: true, sku: true, category: true },
      });
      return buildMerchantFeedXml({ products, siteUrl: SITE_URL, generatedAt: new Date() });
    });

    res.set('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

export default router;
