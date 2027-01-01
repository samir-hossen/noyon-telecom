import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { recordProductView } from '../utils/productViews.js';
import prisma from '../prismaClient.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import { serializeProduct, serializeProductCard, serializeReview, withViewerPricing, isPricePublished, PRODUCT_CARD_SELECT, PRODUCT_LIST_SELECT } from '../utils/serialize.js';
import { normalizeQualityOptions } from '../utils/qualityOptions.js';
import { detectPanelType, augmentProductDescription, fixWholesaleOnly } from '../utils/productContent.js';
import { upload, storeUploadedFile } from '../utils/upload.js';
import { buildProductWhere, buildProductOrderBy, parsePagination, getActiveCategories, getActiveBrands, storefrontWhere } from '../utils/productQuery.js';
import { ALL_CATEGORIES, ALL_BRANDS, DISABLED_CATEGORIES_LOWER, findDisabledCategory } from '../config/catalog.js';
import { setProductCacheControl, setPublicJsonCacheControl } from '../utils/cacheControl.js';
import { getOrSet, invalidateProductCache } from '../utils/cache.js';
import { searchProductIds, searchProductIdsPostgres, normalizeSearchQuery, isSearchEngineEnabled } from '../utils/search.js';
import { productSeo } from '../seo/pages.js';
import { LEGACY_PRODUCT_SLUG_MAP } from '../seo/legacyRedirects.js';
import { modelSlugsFor, cleanModelName, normalizeModelHubSlug } from '../utils/modelSlugs.js';
import { loadBrandRails } from '../utils/homeRails.js';

const router = Router();

// The taxonomy lives in config/catalog.js now (with the switched-off
// categories); re-exported here for existing importers.
export { ALL_CATEGORIES, ALL_BRANDS };

// The homepage finder needs taxonomy only, without product rows or counts.
router.get('/filters', async (req, res, next) => {
  try {
    setPublicJsonCacheControl(req, res, 'public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=86400');
    const [categories, brands] = await Promise.all([
      getOrSet('products:active-categories', 3600, () => getActiveCategories(prisma, ALL_CATEGORIES)),
      getOrSet('products:active-brands', 3600, () => getActiveBrands(prisma, ALL_BRANDS)),
    ]);
    res.json({ categories, brands });
  } catch (err) { next(err); }
});

// Powers the homepage's five product rails in ONE round trip, with each
// section computed in the database instead of the frontend fetching the
// entire catalog and slicing it in JS. That client-side-slice approach
// (the previous implementation) works fine at a few hundred SKUs, but at
// 10k-100k+ products it means shipping the whole catalog to every visitor
// on every homepage load — a correctness and performance problem, not just
// a slow one. Each section here is a small, indexed/limited query instead.
router.get('/home-sections', optionalAuth, async (req, res, next) => {
  try {
    setProductCacheControl(req, res);
    const take = 6; // the home rails are 6 across
    // Cache-aside on the raw DB rows only — never on the final response.
    // These queries return the exact same rows for every visitor
    // (dealer pricing is applied per-request below, after this cache read),
    // so caching here can never leak one dealer's price into another
    // visitor's response. Admin edits clear this immediately. Ten minutes
    // avoids repeating these queries for each shopper; checkout has an atomic
    // stock guard, so this display cache cannot oversell an item.
    const [featuredRows, newArrivalRows, bestSellerRows, dealRows, brandRails, popularRows] = await getOrSet(
      'products:home-sections',
      600,
      () =>
        Promise.all([
          // Home rails show products with a real photo (most of the A–Z
          // catalog has none yet); sellable (in stock + published price)
          // first, never ordered by a hidden draft price.
          prisma.product.findMany({ where: storefrontWhere({ stock: { gt: 0 }, img: { not: '' } }), orderBy: [{ readyToSell: 'desc' }, { updatedAt: 'desc' }], take, select: PRODUCT_CARD_SELECT }),
          prisma.product.findMany({ where: storefrontWhere({ img: { not: '' } }), orderBy: { createdAt: 'desc' }, take, select: PRODUCT_CARD_SELECT }),
          prisma.product.findMany({ where: storefrontWhere({ reviewCount: { gt: 0 } }), orderBy: { rating: 'desc' }, take, select: PRODUCT_CARD_SELECT }),
          // compareAt > price can't be expressed as a plain Prisma `where` filter
          // (it compares two columns on the same row), so this one query stays
          // raw SQL — same pattern already used for the admin analytics
          // top-products query. Nothing here is user input, so there's no
          // injection surface. See DEPLOYMENT.md for the recommended partial
          // index once the catalog grows large.
          prisma.$queryRaw`
        SELECT id, slug, name, category, img, price, "priceStatus", "compareAt",
          stock, rating, "reviewCount", sku, brand, moq, "qualityOptions",
          "dealerPrice", "bulkPricing" FROM "Product"
        WHERE "compareAt" IS NOT NULL AND "compareAt" > price AND stock > 0 AND published = true AND "priceStatus" = 'published'
          AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements_text(categories) c WHERE lower(c) = ANY(${DISABLED_CATEGORIES_LOWER}))
        ORDER BY ("compareAt" - price) / "compareAt" DESC
        LIMIT 6
      `,
          // One row of parts per main brand (Apple, Samsung, Xiaomi …).
          loadBrandRails(),
          // A "most viewed" card without a real product photo makes the
          // newly-photographed catalog look unchanged (and leaves a generic
          // part placeholder in the homepage's highest-visibility rail).
          // Keep popularity ordering, but only among products that actually
          // have an uploaded image. Admin photo uploads invalidate this cache,
          // so a newly photographed popular item can appear immediately.
          prisma.product.findMany({ where: storefrontWhere({ viewCount: { gt: 0 }, img: { not: '' } }), orderBy: buildProductOrderBy('popular'), take, select: PRODUCT_CARD_SELECT }),
        ])
    );

    const pack = (rows) => rows.map((p) => serializeProductCard(p, req.user));
    res.json({
      popular: pack(popularRows),
      featured: pack(featuredRows),
      newArrivals: pack(newArrivalRows),
      bestSellers: pack(bestSellerRows),
      deals: pack(dealRows),
      brandRails: brandRails.map((rail) => ({ brand: rail.brand, products: pack(rail.products) })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    setProductCacheControl(req, res);
    const searchTerm = (req.query.search || '').toString().trim();
    const normalizedSearchTerm = normalizeSearchQuery(searchTerm);
    const correctedSearch = normalizedSearchTerm.toLowerCase() !== searchTerm.toLowerCase() ? normalizedSearchTerm : undefined;
    const card = req.query.card === '1';
    const projection = { select: card ? PRODUCT_CARD_SELECT : PRODUCT_LIST_SELECT };
    const sort = (req.query.sort || '').toString();
    const { page, limit, skip, take } = parsePagination(req.query, { defaultLimit: 12 });

    // A real search term (someone typed something, not just browsing a
    // category) is exactly the case Meilisearch earns its keep for —
    // typo-tolerance and relevance ranking that Postgres `contains`
    // matching can't do. Falls straight through to the unchanged Postgres
    // path below whenever there's no search term, or MEILISEARCH_HOST
    // isn't configured — see utils/search.js. This route's response shape
    // never changes either way, so the frontend needs no changes at all.
    if (normalizedSearchTerm && isSearchEngineEnabled()) {
      const searchResult = await searchProductIds({
        query: normalizedSearchTerm,
        category: req.query.category,
        brand: req.query.brand,
        page,
        limit,
        sort,
      });
      if (searchResult) {
        const { ids, total } = searchResult;
        const rowsById = new Map((await prisma.product.findMany({ where: storefrontWhere({ id: { in: ids } }), ...projection, ...(card ? { select: { ...PRODUCT_CARD_SELECT, categories: true, published: true } } : {}) })).map((p) => [p.id, p]));
        // Meilisearch decided the order (relevance, or an explicit sort);
        // Prisma's `id IN (...)` doesn't preserve that order on its own, so
        // the rows are re-assembled in the order Meilisearch returned.
        // `.filter(Boolean)` drops any id that's been deleted from Postgres
        // but not yet removed from the search index (a brief window right
        // after a delete, not a correctness risk to what's shown).
        const rows = ids.map((id) => rowsById.get(id)).filter((p) => p && !findDisabledCategory(p.categories));
        return res.json({
          products: rows.map((p) => (req.query.card === '1' ? serializeProductCard(p, req.user) : withViewerPricing(serializeProduct(p), req.user))),
          categories: await getOrSet('products:active-categories', 3600, () => getActiveCategories(prisma, ALL_CATEGORIES)),
          brands: await getOrSet('products:active-brands', 3600, () => getActiveBrands(prisma, ALL_BRANDS)),
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
          correctedSearch,
        });
      }
    }

    // Unsorted customer search is relevance-ranked by the scored Postgres
    // search: exact model tokens first (Y20 before Y200), typo rescue, and
    // a related-results fallback instead of a dead zero. Explicit sorts keep
    // the exact listing path below.
    if (searchTerm && normalizedSearchTerm && !sort) {
      const scoredCacheKey = `products:scored:${JSON.stringify({ query: normalizedSearchTerm.toLowerCase(), category: req.query.category || '', brand: req.query.brand || '', page, limit })}`;
      const scored = await getOrSet(scoredCacheKey, 300, () => searchProductIdsPostgres({
        prisma, query: normalizedSearchTerm, category: req.query.category, brand: req.query.brand, page, limit,
      }));
      if (scored.total > 0) {
        const scoredRowsById = new Map((await prisma.product.findMany({
          where: storefrontWhere({ id: { in: scored.ids } }), ...projection,
          ...(card ? { select: { ...PRODUCT_CARD_SELECT, categories: true, published: true } } : {}),
        })).map((product) => [product.id, product]));
        const scoredRows = scored.ids.map((id) => scoredRowsById.get(id)).filter((product) => product && !findDisabledCategory(product.categories));
        return res.json({
          products: scoredRows.map((product) => (card ? serializeProductCard(product, req.user) : withViewerPricing(serializeProduct(product), req.user))),
          categories: await getOrSet('products:active-categories', 3600, () => getActiveCategories(prisma, ALL_CATEGORIES)),
          brands: await getOrSet('products:active-brands', 3600, () => getActiveBrands(prisma, ALL_BRANDS)),
          total: scored.total,
          totalPages: Math.max(1, Math.ceil(scored.total / limit)),
          correctedSearch: scored.related ? scored.normalizedQuery : correctedSearch,
          fuzzy: scored.related ? true : undefined,
          related: scored.related ? true : undefined,
        });
      }
    }

    const where = buildProductWhere({
      category: req.query.category,
      brand: req.query.brand,
      search: normalizedSearchTerm,
      status: 'published', // storefront only ever shows published products
      storefront: true, // ...and never a switched-off category (Battery)
    });
    // Punctuation-only input is not a request to browse the entire catalog.
    if (searchTerm && !normalizedSearchTerm) where.id = { in: [] };
    const orderBy = buildProductOrderBy(sort || (searchTerm ? '' : 'popular'));

    // Same cache-aside approach as /home-sections: `where`/`orderBy`/
    // `skip`/`take` are always identical for two visitors browsing the same
    // category/brand/search/sort/page combination (status is hardcoded
    // 'published' above, not viewer-dependent), so the raw rows+count are
    // safe to share across requests. A search box being typed into
    // one keystroke at a time (see Shop.jsx's debounce) means the same
    // handful of query combinations get hit repeatedly within seconds of
    // each other — exactly the case this avoids re-querying for.
    const cacheKey = `products:list:${JSON.stringify({ where, orderBy, skip, take, card })}`;
    const [rows, total] = await getOrSet(cacheKey, 300, () =>
      Promise.all([prisma.product.findMany({ where, orderBy, skip, take, ...projection }), prisma.product.count({ where })])
    );

    // Exact/alias-aware search is fastest and remains the first choice. If it
    // finds nothing, use pg_trgm to rescue misspelled brand, model and part
    // names (for example "samsang a15 disply").
    if (searchTerm && total === 0) {
      // Similarity ranking is deliberately cached just like the normal
      // listing query above. Repeated misspellings (or several users typing
      // the same common typo) therefore do not keep spending Render database
      // queries/CPU until the five-minute catalogue cache expires. Product
      // edits already call invalidateProductCache(), which clears this key.
      const fuzzyCacheKey = `products:fuzzy:${JSON.stringify({
        query: normalizedSearchTerm.toLowerCase(),
        category: req.query.category || '',
        brand: req.query.brand || '',
        page,
        limit,
      })}`;
      const fuzzy = await getOrSet(fuzzyCacheKey, 300, () => searchProductIdsPostgres({
        prisma,
        query: normalizedSearchTerm,
        category: req.query.category,
        brand: req.query.brand,
        page,
        limit,
      }));
      if (fuzzy.total > 0) {
        const fuzzyRowsById = new Map((await prisma.product.findMany({
          where: storefrontWhere({ id: { in: fuzzy.ids } }),
          ...projection,
          ...(card ? { select: { ...PRODUCT_CARD_SELECT, categories: true, published: true } } : {}),
        })).map((product) => [product.id, product]));
        const fuzzyRows = fuzzy.ids.map((id) => fuzzyRowsById.get(id)).filter((product) => product && !findDisabledCategory(product.categories));
        return res.json({
          products: fuzzyRows.map((product) => (card ? serializeProductCard(product, req.user) : withViewerPricing(serializeProduct(product), req.user))),
          categories: await getOrSet('products:active-categories', 3600, () => getActiveCategories(prisma, ALL_CATEGORIES)),
          brands: await getOrSet('products:active-brands', 3600, () => getActiveBrands(prisma, ALL_BRANDS)),
          total: fuzzy.total,
          totalPages: Math.max(1, Math.ceil(fuzzy.total / limit)),
          correctedSearch: fuzzy.related ? fuzzy.normalizedQuery : correctedSearch,
          fuzzy: true,
          related: Boolean(fuzzy.related),
        });
      }
    }

    res.json({
      products: rows.map((p) => (req.query.card === '1' ? serializeProductCard(p, req.user) : withViewerPricing(serializeProduct(p), req.user))),
      categories: await getOrSet('products:active-categories', 3600, () => getActiveCategories(prisma, ALL_CATEGORIES)),
      brands: await getOrSet('products:active-brands', 3600, () => getActiveBrands(prisma, ALL_BRANDS)),
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      correctedSearch,
    });
  } catch (err) {
    next(err);
  }
});

// Every part we list for one phone model (/model/<slug> pages and the
// "other parts for this model" block on product pages).
router.get('/model/:slug', optionalAuth, async (req, res, next) => {
  try {
    setProductCacheControl(req, res);
    const rawSlug = String(req.params.slug);
    const slug = normalizeModelHubSlug(rawSlug);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 200));
    const card = req.query.card === '1';
    const lookupSlugs = [...new Set([rawSlug, slug, `${slug}-front`, `${slug}-back`])];
    const rows = await getOrSet(`products:model:${slug}:${card ? 'card' : 'full'}`, 600, () =>
      prisma.product.findMany({
        where: storefrontWhere({ modelSlugs: { hasSome: lookupSlugs } }),
        select: card ? { ...PRODUCT_CARD_SELECT, compatibleModels: true } : PRODUCT_LIST_SELECT,
        orderBy: [{ category: 'asc' }, { name: 'asc' }],
        take: 200,
      })
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Model not found' });
    const names = new Map();
    for (const r of rows) {
      for (const m of r.compatibleModels || []) {
        if (modelSlugsFor([m])[0] === slug) {
          const clean = cleanModelName(m);
          names.set(clean, (names.get(clean) || 0) + 1);
        }
      }
    }
    const name = [...names.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || slug;
    const exclude = String(req.query.exclude || '');
    const list = rows.filter((p) => p.id !== exclude && p.slug !== exclude);
    res.json({
      model: { slug, name, brand: rows[0].brand },
      products: list.slice(0, limit).map((p) => (req.query.card === '1' ? serializeProductCard(p, req.user) : withViewerPricing(serializeProduct(p), req.user))),
      total: list.length,
    });
  } catch (err) {
    next(err);
  }
});

const viewLimiter = rateLimit({ windowMs: 60000, max: 30, standardHeaders: true, legacyHeaders: false });
router.post('/:id/view', viewLimiter, optionalAuth, requireCsrf, async (req, res, next) => {
  try {
    await recordProductView(prisma, req);
    res.set('Cache-Control', 'no-store').status(204).end();
  } catch (err) { next(err); }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    setProductCacheControl(req, res);
    // Accepts either the real id (old bare-id links, and any product still
    // awaiting its slug backfill) or the human-readable slug (the clean
    // /product/<slug> URL everything now links to) — findFirst+OR rather
    // than two separate queries, since one or the other will usually miss.
    const product = await getOrSet(`products:detail:${req.params.id}`, 300, async () => {
      let row = await prisma.product.findFirst({ where: { OR: [{ id: req.params.id }, { slug: req.params.id }] } });
      if (!row) {
        // An old slug from before a rename: answer with the product (the
        // storefront then switches the URL to `product.slug`; the server-
        // rendered page sends a real 301).
        const redirect = await prisma.productSlugRedirect.findUnique({ where: { slug: req.params.id }, include: { product: true } });
        row = redirect?.product || null;
      }
      if (!row && LEGACY_PRODUCT_SLUG_MAP[req.params.id]) {
        row = await prisma.product.findFirst({ where: { slug: LEGACY_PRODUCT_SLUG_MAP[req.params.id] } });
      }
      return row;
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    // A draft (not-yet-priced) product is invisible to everyone except an
    // admin previewing it — same 404 as a nonexistent product, so a direct
    // link to a draft doesn't leak that it exists or reveal a placeholder price.
    if ((!product.published || findDisabledCategory(product.categories)) && req.user?.role !== 'admin') {
      return res.status(404).json({ error: 'Product not found' });
    }
    // Page title + meta from the same templates as the server-rendered page.
    const serialized = withViewerPricing(serializeProduct(product), req.user);
    // The storefront renders this desc, so it carries the same serve-time
    // price sentence as the server-rendered page (seo/pages.js) — one
    // template, two readers. Admin edits never read this endpoint (they use
    // /api/admin/products/*), so the sentence can never be saved back into
    // the stored description.
    serialized.desc = fixWholesaleOnly(serialized.desc);
    if (isPricePublished(product)) {
      const grades = normalizeQualityOptions(product.qualityOptions);
      const original = grades.find((g) => g.label === 'Original') || null;
      serialized.desc = augmentProductDescription(serialized.desc, {
        name: product.name,
        category: product.category,
        panel: detectPanelType({ name: product.name, categories: product.categories, qualityOptions: product.qualityOptions }),
        lowestPrice: grades[0]?.price ?? product.price,
        originalPrice: original?.price ?? null,
        multiGrade: grades.length > 1,
        cheapestLabel: grades[0]?.label ?? null,
      });
    }
    res.json({ product: { ...serialized, seo: productSeo(product) } });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/reviews', async (req, res, next) => {
  try {
    // Fully public, never personalized (no auth on this route at all —
    // same review list for every visitor), so an unconditional short
    // public cache is safe here without any of the Vary/no-store handling
    // the pricing-bearing routes above need.
    res.set('Cache-Control', 'public, max-age=60');
    const reviews = await getOrSet(`products:reviews:${req.params.id}`, 300, () => prisma.review.findMany({
      where: { productId: req.params.id },
      orderBy: { createdAt: 'desc' },
    }));
    res.json({ reviews: reviews.map(serializeReview) });
  } catch (err) {
    next(err);
  }
});

// Any signed-in customer can upload photos for their own review (this is
// intentionally NOT admin-only, unlike /admin/upload-multiple). Capped at 4
// files here — separately from multer's global 8-file limit in upload.js —
// since a handful of photos is plenty to prove "yes, this is the part I
// received" without turning a review into a product photoshoot.
router.post('/reviews/upload-images', requireAuth, requireCsrf, upload.array('images', 4), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No images uploaded' });
    const urls = await Promise.all(req.files.map(storeUploadedFile));
    res.json({ urls });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/reviews', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const { rating, comment, images } = req.body;
    const ratingNum = parseInt(rating, 10);
    if (!ratingNum || ratingNum < 1 || ratingNum > 5 || !comment || !comment.trim()) {
      return res.status(400).json({ error: 'Please provide a rating (1-5) and a comment.' });
    }
    // Images are uploaded separately (via /reviews/upload-images) and only
    // their resulting URLs are sent here — trust the shape, not the source,
    // so a handful of bad strings can't corrupt the JSON column.
    const imageUrls = Array.isArray(images)
      ? images.filter((u) => typeof u === 'string' && u.trim()).slice(0, 4)
      : [];

    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // Only verified purchasers may review — the customer must have at least
    // one order containing this product that has actually been paid for or
    // fulfilled (not just "processing", which includes unpaid COD orders
    // that haven't shipped yet, or carts that never completed checkout).
    const purchase = await prisma.orderItem.findFirst({
      where: {
        productId: product.id,
        order: { userId: req.user.id, status: { in: ['paid', 'shipped', 'delivered'] } },
      },
    });
    if (!purchase) {
      return res.status(403).json({ error: 'Only customers who have purchased this product can leave a review.' });
    }

    const existing = await prisma.review.findUnique({
      where: { productId_userId: { productId: product.id, userId: req.user.id } },
    });
    if (existing) {
      return res.status(409).json({ error: 'You have already reviewed this product.' });
    }

    const review = await prisma.review.create({
      data: {
        productId: product.id,
        userId: req.user.id,
        userName: req.user.name,
        rating: ratingNum,
        comment: comment.trim(),
        images: imageUrls,
      },
    });

    // Recompute the product's aggregate rating from every review, rather
    // than an incremental running average — simpler to reason about and
    // cheap enough at this scale.
    const agg = await prisma.review.aggregate({
      where: { productId: product.id },
      _avg: { rating: true },
      _count: true,
    });
    const updated = await prisma.product.update({
      where: { id: product.id },
      data: { rating: agg._avg.rating || 0, reviewCount: agg._count },
    });
    // A changed rating can reorder bestSellers on the homepage (sorted by
    // rating) — clear the cache so the next visitor sees it, rather than
    // waiting out the TTL.
    invalidateProductCache();

    res.status(201).json({ review: serializeReview(review), product: withViewerPricing(serializeProduct(updated), req.user) });
  } catch (err) {
    next(err);
  }
});

export default router;

