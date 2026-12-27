// Cache-Control logic shared by the storefront product routes whose
// response body is price-personalized for approved dealers (see
// priceForViewer in utils/serialize.js). Pulled into its own module so the
// caching rule itself — the part where getting it wrong risks leaking one
// dealer's discounted price to an unrelated visitor — can be unit tested
// directly, the same way productQuery.js's filter/pagination logic is.

// Sets a short, safe Cache-Control (+ Vary) on a product-listing/detail
// response.
//   - signed-in requests (any role) always get `no-store` — the response
//     may contain dealer-specific pricing, so it must never be cached
//     anywhere, by anyone, at any layer.
//   - anonymous/guest responses get a deliberately short browser cache and
//     a slightly longer shared-cache lifetime. stale-while-revalidate lets
//     repeat catalogue visits paint immediately while the newest response
//     is fetched in the background. Product writes change image URLs and
//     invalidate the server cache, so this never pins an old photo for long.
//   - Vary: Cookie ensures a cache is never reused across a login/logout
//     transition on the same browser — the auth cookie's value changes
//     the moment someone logs in as a dealer, so a cache keyed only by
//     URL could otherwise serve a guest's cached retail-priced response
//     for up to the TTL right after a dealer logs in.
export function setProductCacheControl(req, res) {
  res.set('Vary', 'Cookie');
  if (req.user) {
    res.set('Cache-Control', 'no-store');
  } else {
    res.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=86400');
  }
}

// Cache headers for public JSON that is identical for every visitor
// (settings/public, banners, products/filters, seo/page). These already
// sent s-maxage, but the global cors() middleware adds `Vary: Origin` and
// Cloudflare refuses to store responses that vary on Origin — measured
// live 2026-12-27: settings/banners cf-cache DYNAMIC and filters MISS on
// every request, so each homepage load hit the free-tier API for data
// that changes a few times a month. The SEO HTML/feed/sitemap routers
// already drop the Origin variation for the same reason (see
// seo.routes.js); these JSON routes cannot drop it unconditionally,
// because the cached response carries an Access-Control-Allow-Origin
// echoing the request Origin — serving an entry cached from a no-Origin
// or foreign-Origin request to the storefront would fail CORS in the
// browser. So only the canonical storefront origin (www 301s to it, so
// it is the only origin the deployed SPA ever runs on) gets the
// cacheable Vary; any other Origin keeps `Vary: Origin` and stays
// uncached-but-correct, exactly as today. Note Cloudflare additionally
// needs a Cache Rule (Cache Everything) for the settings/banners/seo
// paths before it will store JSON at all — /api/products* already has
// one, which is why filters only needs this header fix.
export function setPublicJsonCacheControl(req, res, cacheControl) {
  const canonicalOrigin = (process.env.SITE_URL || 'https://noyontelecom.com').replace(/\/$/, '');
  if (req.headers?.origin === canonicalOrigin) {
    res.set('Vary', 'Accept-Encoding');
  }
  res.set('Cache-Control', cacheControl);
}
