// Builds the "page model" for every public catalog URL — product, category,
// brand, brand + category and model hub pages: title, meta description,
// canonical, H1, intro, FAQ, breadcrumb, the products to list and the JSON-LD.
// Used by the server-rendered HTML (routes/seo.routes.js → seo/html.js) and,
// as JSON, by the storefront (GET /api/seo/page), so both show the same text.
import prisma from '../prismaClient.js';
import { ALL_CATEGORIES, ALL_BRANDS, isDisabledCategory, findDisabledCategory, DISABLED_CATEGORIES_LOWER, brandDbValues, inferBrand, canonicalBrandName } from '../config/catalog.js';
import { slugify, productPath } from '../utils/slug.js';
import { buildProductWhere, buildProductOrderBy, storefrontWhere } from '../utils/productQuery.js';
import { isPricePublished } from '../utils/serialize.js';
import { buildProductTitle, buildProductMetaDescription, buildProductH1, PART_TYPES, detectPanelType, augmentProductDescription, buildSchemaDescription, partOfProduct } from '../utils/productContent.js';
import { normalizeQualityOptions } from '../utils/qualityOptions.js';
import { modelSlugsFor, cleanModelName, normalizeModelHubSlug } from '../utils/modelSlugs.js';
import { getOrSet } from '../utils/cache.js';
import { BLOG_SLUGS, BLOG_TOPIC_SLUGS } from '../config/blogSlugs.js';
import * as content from './content.js';
import { partPreviewPath } from './partPhotos.js';
import { LEGACY_PRODUCT_SLUG_MAP, LEGACY_MODEL_REDIRECTS } from './legacyRedirects.js';

export const PAGE_SIZE = 24;
const SITE_URL = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/$/, '');
const PART_LABELS = Object.values(PART_TYPES).map((p) => p.label).sort((a, b) => b.length - a.length);

export function absoluteUrl(path) {
  return `${SITE_URL}${path}`;
}

export function categoryFromSlug(slug) {
  return ALL_CATEGORIES.find((c) => slugify(c) === slug) || null;
}

export function brandFromSlug(slug) {
  // 'google' is the DB spelling's slug; canonical brand is Google Pixel.
  // The other aliases are the names buyers actually type/share; each 301s
  // to the canonical brand slug instead of 404ing (audit 2026-12-26).
  if (slug === 'google' || slug === 'pixel') return 'Google Pixel';
  if (slug === 'iphone') return 'Apple';
  if (slug === 'redmi') return 'Xiaomi';
  return ALL_BRANDS.find((b) => slugify(b) === slug) || null;
}

function realImages(p) {
  const list = Array.isArray(p.images) && p.images.length ? p.images : [p.img];
  return list.filter((src) => src && !src.startsWith('/images/placeholders/') && !src.startsWith('/images/parts/')).map((src) => (src.startsWith('http') ? src : absoluteUrl(src)));
}

// Title + meta for one product — also sent to the storefront with the
// product (GET /api/products/:id), so the page head matches either way.
// The panel rule lives in productContent.js: "(LCD)" only where the data
// proves an LCD variant, never for OLED panels or unproven panels.
export function productSeo(p) {
  const publicPrice = isPricePublished(p) ? p.price : null;
  const grades = publicPrice ? normalizeQualityOptions(p.qualityOptions) : [];
  const isDisplay = slugify(p.category) === 'display';
  // "(LCD)" is a display-panel claim: never on a SIM tray / camera / etc.
  // of an old iPhone (audit 2026-12-26).
  const panel = isDisplay ? detectPanelType({ name: p.name, categories: p.categories, qualityOptions: p.qualityOptions }) : 'unknown';
  const original = grades.find((g) => g.label === 'Original') || null;
  return {
    title: buildProductTitle(p.name, panel, { price: grades[0]?.price ?? publicPrice, from: grades.length > 1, hasOriginal: !!original }),
    description: buildProductMetaDescription(p.name, grades[0]?.price ?? publicPrice, { from: grades.length > 1, panel, originalPrice: grades.length > 1 ? (original?.price ?? null) : null, isDisplay, hasOriginal: !!original }),
    h1: buildProductH1(p.name),
  };
}

function partLabelOf(p) {
  return PART_LABELS.find((l) => p.name.endsWith(` ${l}`)) || p.category;
}

// A short public view of a product for lists and links.
function listItem(p) {
  return {
    name: p.name,
    path: productPath(p),
    category: p.category,
    img: p.img || '',
    price: isPricePublished(p) ? p.price : null,
    part: partLabelOf(p),
  };
}

const LIST_SELECT = { id: true, slug: true, name: true, category: true, img: true, price: true, priceStatus: true };

function breadcrumbLd(crumbs) {
  return {
    id: 'breadcrumb',
    data: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
    },
  };
}

function faqLd(faq) {
  return {
    id: 'faq',
    data: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  };
}

function collectionLd(name, path, items) {
  return {
    id: 'collection',
    data: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name,
      url: absoluteUrl(path),
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#store` },
      // An empty ItemList is invalid structured data — the Accessories
      // landing (0 listings until they restore) shipped one (2026-12-29).
      ...(items.length ? {
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: items.slice(0, 24).map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: absoluteUrl(p.path) })),
        },
      } : {}),
    },
  };
}

export function notFoundPage() {
  return {
    status: 404,
    kind: 'not-found',
    head: { title: 'Page not found | Noyon Telecom', description: 'This page does not exist. Browse all wholesale & retail mobile phone spare parts at Noyon Telecom.', robots: 'noindex, nofollow' },
    h1: 'Page not found',
    breadcrumb: [{ name: 'Home', path: '/' }],
    jsonLd: [],
  };
}

// Utility/account pages: real SSR title/H1/canonical + noindex, so crawlers
// and link previews never see the homepage title on /cart etc. The React
// app mounts on top and replaces the body.
const UTILITY_PAGES = {
  '/cart': { title: 'Your Cart | Noyon Telecom', h1: 'Your Cart', description: 'Your Noyon Telecom cart — wholesale & retail mobile phone spare parts, cash on delivery across Bangladesh.', intro: 'Review the parts in your cart and check out. Retail single pieces and wholesale orders both welcome — cash on delivery available.' },
  '/checkout': { title: 'Checkout | Noyon Telecom', h1: 'Checkout', description: 'Checkout at Noyon Telecom — wholesale & retail mobile phone spare parts with delivery across Bangladesh.', intro: 'Complete your order. Delivery charge ৳100 inside Dhaka, ৳120 outside Dhaka; delivery in 2–3 business days.' },
  '/login': { title: 'Login | Noyon Telecom', h1: 'Login', description: 'Log in to your Noyon Telecom account for orders and wholesale dealer pricing.', intro: 'Log in to track orders and see wholesale dealer pricing. New dealer? Create a free account.' },
  '/search': { title: 'Search Parts | Noyon Telecom', h1: 'Search mobile phone spare parts', description: 'Search wholesale & retail mobile phone spare parts at Noyon Telecom — displays, back glass, cameras, charging logic and more.', intro: 'Search by phone model or part name in the shop catalog — single pieces at retail, wholesale rates for repair shops and dealers.' },
};
export function utilityPage(path) {
  const u = UTILITY_PAGES[path];
  if (!u) return null;
  return {
    status: 200,
    kind: 'utility',
    head: { title: u.title, description: u.description, canonical: path, robots: 'noindex, follow' },
    h1: u.h1,
    intro: u.intro,
    breadcrumb: [{ name: 'Home', path: '/' }, { name: u.h1, path }],
    jsonLd: [],
  };
}

// SPA routes the React app owns (frontend/src/App.jsx). Render's catch-all
// rewrite sends every non-file path to /seo/spa/*; known routes get the
// shell with 200, anything else is a real 404 (no more soft-404s).
const SPA_ROUTES = new Set([
  '/wishlist', '/register', '/forgot-password', '/reset-password', '/verify-email',
  '/privacy-policy', '/terms', '/refund-policy', '/warranty-policy', '/photo-credits',
  '/delivery-policy', '/about', '/blog', '/track-order', '/orders', '/dealer',
  '/admin', '/admin/login', '/cart', '/checkout', '/login', '/search',
  '/shop', '/contact', '/request-quote',
]);
const SPA_PREFIXES = ['/order-confirmation/', '/invoice/'];
// Pages pre-rendered as static files under a trailing-slash URL
// (frontend/scripts/generateStaticSeo.mjs): the slash form is canonical
// and indexable, the no-slash form used to fall into this catch-all and
// serve a noindex shell with the generic homepage title (audit
// 2026-12-19). 301 the no-slash form to the slash form, like Render
// already does for /about and /contact, so external links pass equity
// to the real page. Blog posts follow the same rule, and an unknown
// blog slug is a real 404 instead of a soft-404 shell.
const SLASH_CANONICAL = new Set([
  '/blog', '/about', '/contact',
  '/delivery-policy', '/warranty-policy', '/refund-policy', '/privacy-policy', '/terms',
]);
// Dead guide URLs Google still has discovered (Search Console 2026-12-24:
// three 404 blog slugs, likely from an earlier template/campaign). 301 each
// to the closest real guide instead of leaving a 404; the shop sells parts,
// not phones, so iPhone-price guides land on the iPhone display guide.
const LEGACY_BLOG_REDIRECTS = {
  'best-mobile-phone-shop-in-bangladesh-guide-2026': '/blog/bangladeshe-mobile-display-parts-kothay-kinben/',
  'iphone-price-in-bangladesh-guide-2026': '/blog/iphone-display-dam-guide/',
  'iphone-18-pro-max-price-in-bangladesh-guide-2026': '/blog/iphone-display-dam-guide/',
};
export function spaRouteResolution(path) {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  // The shell file itself is not a page: /index.html (and /index) served a
  // duplicate homepage with 200. 301 to the canonical root.
  if (clean === '/index.html' || clean === '/index') return { status: 301, location: '/' };
  // Uppercase catalog/BN prefixes (/PRODUCT/…, /CATEGORY/…, /BN) never
  // match Render's lowercase rewrite rules, so they land here and 404ed
  // (audit 2026-12-28). 301 to the lowercase form resolvePage serves;
  // catalog trailing slashes drop to the no-slash canonical in one hop,
  // /BN keeps its slash form (/bn/ is canonical).
  const firstSegment = path.split('/')[1] || '';
  if (['product', 'category', 'brand', 'model', 'bn'].includes(firstSegment.toLowerCase()) && path !== path.toLowerCase()) {
    const lowerPath = path.toLowerCase();
    return { status: 301, location: firstSegment.toLowerCase() === 'bn' ? lowerPath : lowerPath.replace(/\/+$/, '') };
  }
  // Uppercase variants of known routes 404ed (/SHOP, /Blog/...) while the
  // catalog routes already 301 to lowercase; do the same here, but only
  // when the lowercase form is a real route (unknown stays a real 404).
  const lower = path.toLowerCase();
  if (lower !== path) {
    const resolved = spaRouteResolution(lower);
    if (resolved.status !== 404) return { status: 301, location: resolved.location || lower };
  }
  if (clean.startsWith('/blog/') && LEGACY_BLOG_REDIRECTS[clean.slice('/blog/'.length)]) {
    return { status: 301, location: LEGACY_BLOG_REDIRECTS[clean.slice('/blog/'.length)] };
  }
  if (SLASH_CANONICAL.has(clean)) {
    return path === clean ? { status: 301, location: `${clean}/` } : { status: 200 };
  }
  if (clean.startsWith('/blog/topic/')) {
    const slug = clean.slice('/blog/topic/'.length);
    if (!BLOG_TOPIC_SLUGS.includes(slug)) return { status: 404 };
    return path === clean ? { status: 301, location: `${clean}/` } : { status: 200 };
  }
  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length);
    if (!BLOG_SLUGS.includes(slug)) return { status: 404 };
    return path === clean ? { status: 301, location: `${clean}/` } : { status: 200 };
  }
  // No-slash-canonical SPA routes (/shop, /request-quote, /cart...):
  // the trailing-slash form served a duplicate 200 shell (audit
  // 2026-12-28: /shop/ and /request-quote/ both 200). 301 to canonical.
  if (path !== clean && isSpaRoute(clean)) return { status: 301, location: clean };
  return isSpaRoute(path) ? { status: 200 } : { status: 404 };
}
export function isSpaRoute(path) {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  if (clean.startsWith('/blog/topic/')) return BLOG_TOPIC_SLUGS.includes(clean.slice('/blog/topic/'.length));
  if (clean.startsWith('/blog/')) return BLOG_SLUGS.includes(clean.slice('/blog/'.length));
  return SPA_ROUTES.has(clean) || SPA_PREFIXES.some((p) => clean.startsWith(p) && clean.length > p.length);
}
export function spaShellPage(path) {
  return {
    status: 200,
    kind: 'utility',
    head: { title: 'Noyon Telecom — Wholesale & Retail Mobile Phone Spare Parts', description: 'Wholesale & retail mobile phone spare parts in Bangladesh — Noyon Telecom, Gulistan, Dhaka.', canonical: path, robots: 'noindex, follow' },
    h1: 'Noyon Telecom',
    intro: 'Wholesale & retail (পাইকারি ও খুচরা) mobile phone spare parts — loading…',
    breadcrumb: [{ name: 'Home', path: '/' }],
    jsonLd: [],
  };
}

// "Popular <part> prices in Bangladesh" for a listing page: the page's own
// most-viewed priced products (listProducts orders by viewCount) with the
// exact "<model> <part> price in Bangladesh" anchor buyers search for.
// Only the Display category had a popular section before; back glass,
// charging logic, camera etc. had none (2026-12-26 audit). Anchors are the
// real product names — no price is stated here, the product page does.
function popularFromList(list, heading) {
  const items = (list.products || []).filter((p) => p.price > 0).slice(0, 12)
    .map((p) => ({ name: `${p.name} Price in Bangladesh`, path: p.path }));
  return items.length >= 4 ? { popular: items, popularHeading: heading } : {};
}

function pageNumber(page) {
  if (page === undefined || page === '') return 1;
  if (!/^[1-9]\d*$/.test(String(page))) return null;
  const number = Number(page);
  // Prisma's skip is a signed 32-bit integer. Reject malformed/overflow
  // pagination before hitting PostgreSQL or populating the page cache.
  return Number.isSafeInteger(number) && (number - 1) * PAGE_SIZE <= 2147483647 ? number : null;
}

function withPage(path, page) {
  return page > 1 ? `${path}?page=${page}` : path;
}

// ---------- product ----------
// Dead model/product slugs from Search Console 404s (51 on 2027-01-02):
// buyers/Google guess brand-prefixed or brand-shortened forms. Generate
// plausible canonical candidates and 301 only when the target VERIFIES
// in the live catalog — never redirect to a guess that might 404 too.
export function slugCandidates(slug) {
  const out = new Set();
  const add = (v) => { if (v && v !== slug) out.add(v); };
  const swaps = [
    [/^apple-/, ''], [/^iphone-/, 'apple-iphone-'],
    [/^samsung-galaxy-/, 'galaxy-'], [/^samsung-galaxy-/, 'samsung-'],
    [/^galaxy-/, 'samsung-galaxy-'], [/^samsung-(?!galaxy-)/, 'samsung-galaxy-'],
    [/^xiaomi-redmi-/, 'redmi-'], [/^redmi-/, 'xiaomi-redmi-'],
    [/^xiaomi-poco-/, 'poco-'], [/^poco-/, 'xiaomi-poco-'],
    [/^google-pixel-/, 'pixel-'], [/^pixel-/, 'google-pixel-'],
    [/^motorola-moto-/, 'moto-'], [/^moto-/, 'motorola-moto-'],
    [/^infinix-/, 'inf-'], [/^inf-/, 'infinix-'],
    [/^oppo-/, 'op-'], [/^op-/, 'oppo-'],
    [/^realme-/, 'rea-'], [/^rea-/, 'realme-'],
    [/^vivo-/, 'vv-'], [/^vv-/, 'vivo-'],
    [/^tecno-/, 'tec-'], [/^tec-/, 'tecno-'],
  ];
  for (const [re, rep] of swaps) if (re.test(slug)) add(slug.replace(re, rep));
  // Trailing variant noise: -5g/-4g/-rear/-front/-back/-version, and
  // phone-listing tails (-8gb-256gb-unofficial etc.) on model guesses.
  add(slug.replace(/-(5g|4g|rear|front|back|version)$/, ''));
  add(slug.replace(/-\d+gb-\d+gb(-unofficial)?(-smartphone)?$/, ''));
  add(slug.replace(/-unofficial(-smartphone)?$/, ''));
  // One more swap pass on the stripped forms (apple-iphone-16e-5g etc.)
  for (const c of [...out]) for (const [re, rep] of swaps) if (re.test(c)) add(c.replace(re, rep));
  return [...out];
}

async function deadProductRedirect(slug) {
  for (const c of slugCandidates(slug)) {
    const target = LEGACY_PRODUCT_SLUG_MAP[c] || c;
    const row = await prisma.product.findFirst({ where: { slug: target }, select: { slug: true, published: true, categories: true } });
    if (row?.published && !findDisabledCategory(row.categories)) return { status: 301, location: `/product/${row.slug}` };
  }
  return null;
}

async function deadModelRedirect(slug) {
  for (const c of slugCandidates(slug)) {
    if (LEGACY_MODEL_REDIRECTS[c]) return { status: 301, location: LEGACY_MODEL_REDIRECTS[c] };
    const base = normalizeModelHubSlug(c);
    const row = await prisma.product.findFirst({
      where: storefrontWhere({ modelSlugs: { hasSome: [base, `${base}-front`, `${base}-back`] } }),
      select: { id: true },
    });
    if (row) return { status: 301, location: `/model/${base}` };
  }
  return null;
}

async function productPage(slug) {
  let row = await prisma.product.findFirst({ where: { OR: [{ id: slug }, { slug }] } });
  if (!row) {
    const redirect = await prisma.productSlugRedirect.findUnique({ where: { slug }, include: { product: true } });
    if (redirect?.product?.published && !findDisabledCategory(redirect.product.categories)) {
      return { status: 301, location: productPath(redirect.product) };
    }
    return (await deadProductRedirect(slug)) || notFoundPage();
  }
  if (!row.published || findDisabledCategory(row.categories)) return notFoundPage();
  if (row.slug && slug !== row.slug) return { status: 301, location: productPath(row) };

  const { h1, ...seo } = productSeo(row);
  const path = productPath(row);
  const published = isPricePublished(row);
  const grades = published ? normalizeQualityOptions(row.qualityOptions) : [];
  // Serve-time price sentence in the first paragraph (template-level, never
  // stored — see augmentProductDescription in utils/productContent.js). The
  // Product JSON-LD description below uses the same augmented first
  // paragraph, so crawlers and the visible page agree.
  const panel = detectPanelType({ name: row.name, categories: row.categories, qualityOptions: row.qualityOptions });
  const originalGrade = grades.find((g) => g.label === 'Original') || null;
  const desc = augmentProductDescription(row.desc, { name: row.name, category: row.category, panel, lowestPrice: published ? (grades[0]?.price ?? row.price) : null, originalPrice: originalGrade?.price ?? null, multiGrade: grades.length > 1, cheapestLabel: grades[0]?.label ?? null });
  const rawModelSlug = (row.modelSlugs || [])[0] || null;
  const modelSlug = rawModelSlug ? normalizeModelHubSlug(rawModelSlug) : null;
  const modelLookupSlugs = [...new Set([...(row.modelSlugs || []), ...(modelSlug ? [modelSlug, `${modelSlug}-front`, `${modelSlug}-back`] : [])])];
  const modelName = modelSlug
    ? (() => {
        const hit = (row.compatibleModels || []).find((m) => modelSlugsFor([m])[0] === modelSlug);
        return hit ? cleanModelName(hit) : null;
      })()
    : null;
  const relatedRows = modelLookupSlugs.length
    ? await prisma.product.findMany({
      where: storefrontWhere({ modelSlugs: { hasSome: modelLookupSlugs }, id: { not: row.id } }),
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
      take: 24,
      select: LIST_SELECT,
    })
    : [];
  // Fallback (SEO P1 + padding): a model with a single part in the catalogue gets ZERO
  // product-to-product links from the exact-model query above (e.g.
  // infinix-hot-60-pro-plus-display, the #2 traffic page). Fall back to the
  // same brand + same category, most popular first, so every product page
  // has at least one product link. The section heading changes to match.
  // Padding: when the exact-model query returns fewer than 8 rows, pad the
  // list with same-brand + same-category products (most popular first) so
  // every product page shows up to 8 related links.
  let relatedFallback = false;
  let finalRelatedRows = relatedRows;
  if (relatedRows.length < 8 && row.brand) {
    const padRows = await prisma.product.findMany({
      where: storefrontWhere({ brand: row.brand, categories: { array_contains: row.category }, id: { notIn: [row.id, ...relatedRows.map((r) => r.id)] } }),
      orderBy: buildProductOrderBy('popular'),
      take: 8 - relatedRows.length,
      select: LIST_SELECT,
    });
    finalRelatedRows = [...relatedRows, ...padRows];
    relatedFallback = relatedRows.length === 0 && finalRelatedRows.length > 0;
  }
  const images = realImages(row);
  const faq = content.productFaq(row);
  // Home › Samsung › Samsung Display › Galaxy A15 Display — links the
  // brand and brand+part pages (Shop › Display when the brand isn't listed).
  // Use inferBrand() fallback when legacy imports (e.g., iPad parts) have brand=null
  // so Product JSON-LD still includes the required Brand identifier.
  const resolvedBrand = inferBrand(row);
  const canonicalBrand = resolvedBrand ? brandFromSlug(slugify(resolvedBrand)) : null;
  const brandName = canonicalBrand || resolvedBrand || null;
  const crumbs = canonicalBrand
    ? [
      { name: 'Home', path: '/' },
      { name: canonicalBrand, path: `/brand/${slugify(canonicalBrand)}` },
      { name: `${canonicalBrand} ${row.category}`, path: `/brand/${slugify(canonicalBrand)}/${slugify(row.category)}` },
      { name: row.name, path },
    ]
    : [
      { name: 'Home', path: '/' },
      { name: 'Shop', path: '/shop' },
      { name: row.category, path: `/category/${slugify(row.category)}` },
      { name: row.name, path },
    ];
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${absoluteUrl(path)}#product`,
    url: absoluteUrl(path),
    name: row.name,
    ...(modelName ? { isAccessoryOrSparePartFor: { '@type': 'Thing', ...(modelSlug ? { '@id': absoluteUrl(`/model/${modelSlug}`), url: absoluteUrl(`/model/${modelSlug}`) } : {}), name: modelName } } : {}),
    description: buildSchemaDescription(desc, { name: row.name, price: published ? (grades[0]?.price ?? row.price) : null, from: grades.length > 1 }),
    sku: row.sku || undefined,
    // The phone brand this part fits (same value as the Merchant feed's
    // g:brand) — Product rich results expect a brand; the
    // additionalProperty below keeps the "compatible" meaning explicit.
    brand: brandName ? { '@type': 'Brand', name: brandName } : undefined,
    additionalProperty: brandName ? [{ '@type': 'PropertyValue', name: 'Compatible phone brand', value: brandName }] : undefined,
    category: `Mobile Phone Parts > ${row.category}`,
    // Imageless priced products shipped Product schema with no image ->
    // Search Console merchant-listing "missing image" invalids (31 on
    // 2026-12-24). Fall back to the same part-type preview already used
    // as og:image so schema and preview agree.
    image: images.length ? images : [absoluteUrl(partPreviewPath(row.category, row.name, row.slug))],
    // Only a price the owner has published — never a draft, never ৳0.
    // Several grades: one AggregateOffer from the cheapest to the dearest.
    ...(published
      ? {
        offers: {
          ...(grades.length > 1
            ? {
              '@type': 'AggregateOffer', lowPrice: grades[0].price, highPrice: grades[grades.length - 1].price, offerCount: grades.length,
              // Per-grade Offers so each quality's own price is machine-
              // readable, not just the range (audit 2026-12-28).
              offers: grades.map((g) => ({
                '@type': 'Offer',
                name: `${row.name} — ${g.label}`,
                price: g.price,
                priceCurrency: 'BDT',
                url: absoluteUrl(path),
                availability: 'https://schema.org/InStock',
                itemCondition: 'https://schema.org/NewCondition',
                priceValidUntil: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
              })),
            }
            : { '@type': 'Offer', price: grades[0]?.price ?? row.price }),
          url: absoluteUrl(path),
          priceCurrency: 'BDT',
          // Stock 0 means "ask us" (not tracked), never sold out — the part
          // is available to order, deliverable in 24–48h in Dhaka, so
          // claim InStock. It used to be PreOrder for stock 0, but Google
          // requires an availability date for preorder and the data has
          // no genuine one — that got all 8,917 zero-stock products
          // rejected in Merchant Center ("Missing attribute
          // [availability_date]", Dec 2026). Must match the Merchant
          // feed (backend/src/routes/feed.routes.js) — Google flagged
          // the contradiction the last time they disagreed (see 93f5630).
          availability: 'https://schema.org/InStock',
          // No rolling validFrom (it reset to "today" on every crawl,
          // audit 2026-12-28); priceValidUntil stays.
          priceValidUntil: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
          itemCondition: 'https://schema.org/NewCondition',
          eligibleQuantity: { '@type': 'QuantitativeValue', minValue: row.moq || 1 },
          // Matches the refund policy (noyontelecom.com/refund-policy/):
          // 7-day testing warranty, return unused/uninstalled parts within
          // 7 days by mail, return shipping is the customer's unless the
          // store made the error.
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy',
            applicableCountry: 'BD',
            returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
            merchantReturnDays: 7,
            returnMethod: 'https://schema.org/ReturnByMail',
            returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
            // merchantReturnLink is the MerchantReturnPolicy property
            // Google reads; returnPolicyUrl is not one (audit 2026-12-29).
            merchantReturnLink: absoluteUrl('/refund-policy/'),
          },
          // Matches Merchant Center shipping (Inside Dhaka 100 BDT,
          // Outside Dhaka 120 BDT, 2–3 business days, order cut-off 2 PM).
          // The UI has no Dhaka-vs-rest picker, so both rates are listed
          // and named; delivery time is 2–3 business days either way.
          shippingDetails: [
            {
              '@type': 'OfferShippingDetails',
              name: 'Inside Dhaka',
              shippingRate: { '@type': 'MonetaryAmount', value: 100, currency: 'BDT' },
              shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD', addressRegion: 'Dhaka' },
              deliveryTime: {
                '@type': 'ShippingDeliveryTime',
                cutOffTime: '14:00+06:00',
                handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
                transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 3, unitCode: 'DAY' },
                businessDays: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday', 'Sunday'] },
              },
            },
            {
              '@type': 'OfferShippingDetails',
              name: 'Outside Dhaka',
              shippingRate: { '@type': 'MonetaryAmount', value: 120, currency: 'BDT' },
              shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' },
              deliveryTime: {
                '@type': 'ShippingDeliveryTime',
                handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
                transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 3, unitCode: 'DAY' },
                businessDays: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday', 'Sunday'] },
              },
            },
          ],
          seller: {
            // Same @type as the canonical #store block in the shell
            // (index.html) — one entity, one definition (2026-12-29).
            '@type': ['Organization', 'MobilePhoneStore'],
            '@id': `${SITE_URL}/#store`,
            name: 'Noyon Telecom',
            url: SITE_URL,
          },
        },
      }
      : {}),
    ...(row.reviewCount > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: row.rating, reviewCount: row.reviewCount } } : {}),
  };
  return {
    status: 200,
    kind: 'product',
    // Link previews (WhatsApp, Facebook) show the part-type photo until the product has its own.
    head: { ...seo, canonical: path, ogType: 'product', image: images[0] || absoluteUrl(partPreviewPath(row.category, row.name, row.slug)) },
    h1,
    breadcrumb: crumbs,
    product: {
      id: row.id,
      name: row.name,
      slug: row.slug,
      sku: row.sku,
      brand: row.brand,
      category: row.category,
      desc,
      img: row.img || '',
      images,
      moq: row.moq || 1,
      stock: row.stock,
      warranty: row.warranty,
      compatibleModels: [...new Set((row.compatibleModels || []).map(cleanModelName).filter(Boolean))],
      price: published ? row.price : null,
      qualityOptions: grades,
    },
    model: modelSlug && modelName ? { slug: modelSlug, name: modelName, path: `/model/${modelSlug}` } : null,
    related: finalRelatedRows.map(listItem),
    relatedHeading: relatedFallback ? `Other ${row.brand} ${row.category}` : null,
    // Buying guides for this product's category (AI visibility) — the
    // storefront renders the same links from GET /api/seo/page. `guide`
    // stays as the first guide for older clients.
    guide: content.productGuide(slugify(row.category), brandName),
    guides: content.productGuides(slugify(row.category), brandName),
    faq,
    // Product markup only with a published price: Google treats a Product
    // without offers/reviews as an invalid item (thousands of Search Console
    // errors); the price-on-WhatsApp pages keep their breadcrumb.
    jsonLd: [published ? { id: 'product', data: productLd } : null, { id: 'webpage', data: { '@context': 'https://schema.org', '@type': 'WebPage', '@id': absoluteUrl(path), isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@id': `${SITE_URL}/#store` }, name: row.name, description: desc, inLanguage: 'en', speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.pd-title', '.pd-desc p:first-of-type'] } } }, breadcrumbLd(crumbs), faqLd(faq)].filter(Boolean),
  };
}

// ---------- listing helpers ----------
async function listProducts(where, page) {
  const [rows, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy: buildProductOrderBy('popular'), skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: LIST_SELECT }),
    prisma.product.count({ where }),
  ]);
  return { products: rows.map(listItem), total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

async function brandsInCategory(category) {
  const rows = category === 'Camera Glass'
    ? await prisma.$queryRaw`
      SELECT brand, count(*)::int AS n FROM "Product"
      WHERE published = true AND brand IS NOT NULL AND name ILIKE '% Camera Glass'
      GROUP BY brand ORDER BY n DESC`
    : await prisma.$queryRaw`
      SELECT brand, count(*)::int AS n FROM "Product"
      WHERE published = true AND brand IS NOT NULL AND categories @> ${JSON.stringify([category])}::jsonb
      GROUP BY brand ORDER BY n DESC`;
  return rows.map((r) => r.brand);
}

async function categoriesForBrand(brand) {
  const rows = await prisma.$queryRaw`
    SELECT cat AS name, count(*)::int AS count
    FROM "Product", jsonb_array_elements_text(categories) cat
    WHERE published = true AND brand = ANY(${brandDbValues(brand)})
      AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements_text(categories) c WHERE lower(c) = ANY(${DISABLED_CATEGORIES_LOWER}))
    GROUP BY cat ORDER BY count DESC`;
  const cats = rows.filter((r) => ALL_CATEGORIES.includes(r.name) && !isDisabledCategory(r.name));
  // Virtual Camera Glass category for this brand, when it has lens glass.
  const glass = await prisma.$queryRaw`
    SELECT count(*)::int AS count FROM "Product"
    WHERE published = true AND brand = ANY(${brandDbValues(brand)}) AND name ILIKE '% Camera Glass'`;
  if (glass[0]?.count > 0) {
    const at = cats.findIndex((c) => c.name === 'Camera');
    cats.splice(at >= 0 ? at + 1 : cats.length, 0, { name: 'Camera Glass', count: glass[0].count });
  }
  return cats;
}

// The three facts the brand intro states about the brand's Display range:
// the cheapest published Display price, and whether the range includes an
// LCD variant (an IPS grade) and an Original grade. One cheapest-first
// lookup plus one EXISTS probe; brand pages are cached 900s, so this runs
// rarely. Returns null when the brand sells no Display with a published price.
async function brandDisplayInfo(brand) {
  const where = buildProductWhere({ brand, category: 'Display', status: 'published', priceStatus: 'published', storefront: true });
  const [cheapest, flags] = await Promise.all([
    prisma.product.findFirst({ where, orderBy: [{ price: 'asc' }, { createdAt: 'desc' }], select: { price: true } }),
    prisma.$queryRaw`
      SELECT
        EXISTS(SELECT 1 FROM "Product" p, jsonb_array_elements(p."qualityOptions") o
          WHERE p.published = true AND p.brand = ANY(${brandDbValues(brand)}) AND p.categories @> ${JSON.stringify(['Display'])}::jsonb
            AND lower(o->>'label') = 'ips') AS "hasLcd",
        EXISTS(SELECT 1 FROM "Product" p, jsonb_array_elements(p."qualityOptions") o
          WHERE p.published = true AND p.brand = ANY(${brandDbValues(brand)}) AND p.categories @> ${JSON.stringify(['Display'])}::jsonb
            AND lower(o->>'label') = 'original') AS "hasOriginal"`,
  ]);
  if (!cheapest) return null;
  const flag = Array.isArray(flags) ? flags[0] : flags;
  return { cheapestPrice: cheapest.price, hasLcd: Boolean(flag?.hasLcd), hasOriginal: Boolean(flag?.hasOriginal) };
}

// The three facts the Display category intro states: the cheapest published
// Display price, and whether the range includes an LCD variant (an IPS
// grade) and an Original grade. Same shape as brandDisplayInfo; the
// category page is cached 900s, so this runs rarely. Returns null when the
// category sells no Display with a published price.
async function categoryDisplayInfo() {
  const where = buildProductWhere({ category: 'Display', status: 'published', priceStatus: 'published', storefront: true });
  const [cheapest, flags] = await Promise.all([
    prisma.product.findFirst({ where, orderBy: [{ price: 'asc' }, { createdAt: 'desc' }], select: { price: true } }),
    prisma.$queryRaw`
      SELECT
        EXISTS(SELECT 1 FROM "Product" p, jsonb_array_elements(p."qualityOptions") o
          WHERE p.published = true AND p.categories @> ${JSON.stringify(['Display'])}::jsonb
            AND lower(o->>'label') = 'ips') AS "hasLcd",
        EXISTS(SELECT 1 FROM "Product" p, jsonb_array_elements(p."qualityOptions") o
          WHERE p.published = true AND p.categories @> ${JSON.stringify(['Display'])}::jsonb
            AND lower(o->>'label') = 'original') AS "hasOriginal"`,
  ]);
  if (!cheapest) return null;
  const flag = Array.isArray(flags) ? flags[0] : flags;
  return { cheapestPrice: cheapest.price, hasLcd: Boolean(flag?.hasLcd), hasOriginal: Boolean(flag?.hasOriginal) };
}

// Cheapest published price + priced count for any category (optionally one
// brand), so every category/brand-category meta, intro and FAQ can state a
// real "from ৳X" instead of only Display pages doing so. Cached 900s by callers.
async function priceStats(category, brand = null) {
  const where = buildProductWhere({ ...(brand ? { brand } : {}), category, status: 'published', priceStatus: 'published', storefront: true });
  const [cheapest, pricedCount] = await Promise.all([
    prisma.product.findFirst({ where, orderBy: [{ price: 'asc' }, { createdAt: 'desc' }], select: { price: true } }),
    prisma.product.count({ where }),
  ]);
  return cheapest ? { cheapestPrice: cheapest.price, pricedCount } : null;
}

async function brandsAll() {
  const rows = await prisma.$queryRaw`
    SELECT brand, count(*)::int AS n FROM "Product"
    WHERE published = true AND brand IS NOT NULL
    GROUP BY brand ORDER BY n DESC`;
  return rows.map((r) => r.brand);
}

// Model hubs for one category across brands: slug, name, parts count.
// minCount 1 here: a model usually has ONE display, so the >=2 filter
// (right for brand hubs / sitemap) emptied every category/shop model
// link list live (0 model links on /category/display, 2027-01-02 GSC
// discovered-not-indexed) — the hub itself still has >=2 parts total.
// Category pages previously linked brands/products but no model hubs, so
// model pages relied on brand pages alone for crawl discovery.
async function modelsForCategory(category) {
  const rows = category === 'Camera Glass'
    ? await prisma.$queryRaw`
      SELECT "modelSlugs", "compatibleModels" FROM "Product"
      WHERE published = true AND name ILIKE '% Camera Glass'`
    : await prisma.$queryRaw`
      SELECT "modelSlugs", "compatibleModels" FROM "Product"
      WHERE published = true AND categories @> ${JSON.stringify([category])}::jsonb`;
  return aggregateModels(rows, 1);
}

// Model hubs for one brand (optionally one category): slug, name, parts count.
async function modelsForBrand(brand, category = null) {
  const rows = category === 'Camera Glass'
    ? await prisma.$queryRaw`
      SELECT "modelSlugs", "compatibleModels" FROM "Product"
      WHERE published = true AND brand = ANY(${brandDbValues(brand)}) AND name ILIKE '% Camera Glass'`
    : category
    ? await prisma.$queryRaw`
      SELECT "modelSlugs", "compatibleModels" FROM "Product"
      WHERE published = true AND brand = ANY(${brandDbValues(brand)}) AND categories @> ${JSON.stringify([category])}::jsonb`
    : await prisma.$queryRaw`
      SELECT "modelSlugs", "compatibleModels" FROM "Product"
      WHERE published = true AND brand = ANY(${brandDbValues(brand)})`;
  return aggregateModels(rows, category ? 1 : 2);
}

function aggregateModels(rows, minCount = 2) {
  const bySlug = new Map();
  for (const r of rows) {
    for (const rawName of r.compatibleModels || []) {
      const slug = modelSlugsFor([rawName])[0];
      if (!slug) continue;
      const hasSlug = (r.modelSlugs || []).some((ms) => ms === slug || ms === `${slug}-front` || ms === `${slug}-back`);
      if (!hasSlug) continue;
      const name = cleanModelName(rawName);
      const e = bySlug.get(slug) || { slug, name, count: 0 };
      e.count += 1;
      bySlug.set(slug, e);
    }
  }
  return [...bySlug.values()].filter((m) => m.count >= minCount).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en', { numeric: true }));
}

// Rotates slices of up to 120 model hubs across paginated Brand / Category
// pages so brands with >120 models expose all hubs instead of orphans.
export function pagedModels(models, page = 1, perPage = 120) {
  const list = Array.isArray(models) ? models : [];
  if (!list.length) return [];
  const start = (Math.max(1, page) - 1) * perPage;
  const wrapped = list.length > perPage ? start % list.length : 0;
  const slice = [...list.slice(wrapped, wrapped + perPage), ...list.slice(0, Math.max(0, wrapped + perPage - list.length))];
  return slice.map((m) => ({ ...m, path: `/model/${m.slug}` }));
}

// ---------- category ----------
async function categoryPage(slug, page) {
  const category = categoryFromSlug(slug);
  if (!category) return notFoundPage();
  if (isDisabledCategory(category)) return { status: 301, location: '/shop' };
  const path = `/category/${slug}`;
  const where = buildProductWhere({ category, status: 'published', storefront: true });
  const isDisplay = slugify(category) === 'display';
  const [list, brands, models, display, stats] = await Promise.all([
    listProducts(where, page),
    getOrSet(`seo:brands-in:${category}`, 900, () => brandsInCategory(category)),
    getOrSet(`seo:models-in:${category}`, 900, () => modelsForCategory(category)),
    isDisplay ? getOrSet('seo:display-for:category', 900, () => categoryDisplayInfo()) : null,
    isDisplay ? null : getOrSet(`seo:stats:${category}`, 900, () => priceStats(category)),
  ]);
  // Accessories sells (owner 2026-12-28) but its old listings are not in
  // the rescue catalog yet — keep the landing page live (ask on WhatsApp)
  // instead of 404ing the category every menu/schema links to.
  if ((list.total === 0 && category !== 'Accessories') || page > list.totalPages) return notFoundPage();
  const head = content.categoryHead(category, page, display, stats);
  const faq = content.categoryFaq(category, brands, display, null, stats);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: category, path }];
  return {
    status: 200,
    kind: 'category',
    // Empty landing (Accessories until its listings restore): keep it
    // reachable and followed, but out of the index and the sitemap
    // (getActiveCategories already excludes it there) until it has
    // products — then this lifts itself (audit 2026-12-29).
    head: { title: head.title, description: head.description, canonical: withPage(path, page), ...(list.total === 0 ? { robots: 'noindex, follow' } : {}) },
    h1: head.h1,
    intro: content.categoryIntro(category, display, stats),
    faq,
    breadcrumb: crumbs,
    brands: [...new Set(brands.map(canonicalBrandName))].map((b) => ({ name: b, path: `/brand/${slugify(b)}/${slug}` })),
    models: pagedModels(models, page),
    guides: content.productGuides(slug),
    ...(page === 1
      ? (isDisplay
        ? { popular: content.POPULAR_DISPLAYS, popularHeading: 'Popular display prices in Bangladesh' }
        : popularFromList(list, `Popular ${content.pluralCategory(category)} prices in Bangladesh`))
      : {}),
    // Sibling categories ("Parts by type") — the category pages previously
    // linked no other category (SEO P3); the shop page already carries this list.
    categories: ALL_CATEGORIES.filter((c) => !isDisabledCategory(c)).map((c) => ({ name: c, path: `/category/${slugify(c)}` })),
    ...list,
    page,
    basePath: path,
    jsonLd: [breadcrumbLd(crumbs), collectionLd(head.h1, withPage(path, page), list.products), faqLd(faq)],
  };
}

// ---------- brand ----------
async function brandPage(brandSlug, page) {
  const brand = brandFromSlug(brandSlug);
  if (!brand) return notFoundPage();
  if (slugify(brand) !== brandSlug) return { status: 301, location: withPage(`/brand/${slugify(brand)}`, page) };
  const path = `/brand/${slugify(brand)}`;
  const where = buildProductWhere({ brand, status: 'published', storefront: true });
  const [list, categories, models, display] = await Promise.all([
    listProducts(where, page),
    getOrSet(`seo:cats-for:${brand}`, 900, () => categoriesForBrand(brand)),
    getOrSet(`seo:models-for:${brand}`, 900, () => modelsForBrand(brand)),
    getOrSet(`seo:display-for:${brand}`, 900, () => brandDisplayInfo(brand)),
  ]);
  if (list.total === 0 && page === 1) return { status: 301, location: '/shop' };
  if (list.total === 0 || page > list.totalPages) return notFoundPage();
  const head = content.brandHead(brand, categories, page, display);
  const faq = content.brandFaq(brand, categories, display);
  // Sample display models for the intro, from this page's most popular
  // Display listings — real model names, never invented.
  const displaySamples = display
    ? list.products.filter((p) => p.category === 'Display').slice(0, 3).map((p) => partOfProduct(p.name, p.category).modelLabel)
    : [];
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: brand, path }];
  return {
    status: 200,
    kind: 'brand',
    head: { title: head.title, description: head.description, canonical: withPage(path, page) },
    h1: head.h1,
    intro: content.brandIntro(brand, categories, models.length, display ? { ...display, sampleModels: displaySamples } : null),
    faq,
    breadcrumb: crumbs,
    categories: categories.map((c) => ({ ...c, path: `/brand/${slugify(brand)}/${slugify(c.name)}` })),
    models: pagedModels(models, page),
    guides: content.brandGuides(brand),
    ...(page === 1 && content.popularForBrand(brand).length
      ? { popular: content.popularForBrand(brand), popularHeading: `Popular ${brand} display prices in Bangladesh` }
      : {}),
    ...list,
    page,
    basePath: path,
    jsonLd: [breadcrumbLd(crumbs), collectionLd(head.h1, withPage(path, page), list.products), faqLd(faq)],
  };
}

// ---------- brand + category ----------
async function brandCategoryPage(brandSlug, categorySlug, page) {
  const brand = brandFromSlug(brandSlug);
  const category = categoryFromSlug(categorySlug);
  if (!brand || !category) return notFoundPage();
  if (slugify(brand) !== brandSlug) return { status: 301, location: withPage(`/brand/${slugify(brand)}/${categorySlug}`, page) };
  if (isDisabledCategory(category)) return { status: 301, location: `/brand/${brandSlug}` };
  const path = `/brand/${slugify(brand)}/${categorySlug}`;
  const where = buildProductWhere({ brand, category, status: 'published', storefront: true });
  const isDisplay = slugify(category) === 'display';
  const [list, models, display, stats, brandCategories, categoryBrands] = await Promise.all([
    listProducts(where, page),
    getOrSet(`seo:models-for:${brand}:${category}`, 900, () => modelsForBrand(brand, category)),
    isDisplay ? getOrSet(`seo:display-for:${brand}`, 900, () => brandDisplayInfo(brand)) : null,
    isDisplay ? null : getOrSet(`seo:stats:${brand}:${category}`, 900, () => priceStats(category, brand)),
    // Sibling links: brand pages link their categories and category pages
    // link their brands, but brand+category pages linked neither — the
    // 14 thin pairs (<5 products, audit 2026-12-29) were near-orphans
    // with only their own products/models to crawl onward from.
    getOrSet(`seo:cats-for:${brand}`, 900, () => categoriesForBrand(brand)),
    getOrSet(`seo:brands-in:${category}`, 900, () => brandsInCategory(category)),
  ]);
  if (list.total === 0 && page === 1) return { status: 301, location: `/brand/${slugify(brand)}` };
  if (list.total === 0 || page > list.totalPages) return notFoundPage();
  const head = content.brandCategoryHead(brand, category, list.total, page, display, stats);
  const faq = content.categoryFaq(category, [brand], display, brand, stats);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: brand, path: `/brand/${slugify(brand)}` }, { name: `${brand} ${category}`, path }];
  return {
    status: 200,
    kind: 'brand-category',
    head: { title: head.title, description: head.description, canonical: withPage(path, page) },
    h1: head.h1,
    intro: content.brandCategoryIntro(brand, category, list.total, models.slice(0, 4).map((m) => m.name), display, stats),
    faq,
    breadcrumb: crumbs,
    brand,
    category,
    // Other part types for this brand + other brands for this part type
    // (current pair excluded — no self-link), same shapes the brand and
    // category pages already expose, so SSR and Shop.jsx render them alike.
    categories: brandCategories.filter((c) => c.name !== category).map((c) => ({ ...c, path: `/brand/${slugify(brand)}/${slugify(c.name)}` })),
    brands: [...new Set(categoryBrands.map(canonicalBrandName))].filter((b) => b !== brand).map((b) => ({ name: b, path: `/brand/${slugify(b)}/${categorySlug}` })),
    models: pagedModels(models, page),
    guides: isDisplay ? content.productGuides(categorySlug, brand) : content.productGuides(categorySlug),
    ...(page === 1
      ? (isDisplay && content.popularForBrand(brand).length
        ? { popular: content.popularForBrand(brand), popularHeading: `Popular ${brand} display prices in Bangladesh` }
        : popularFromList(list, `Popular ${brand} ${content.pluralCategory(category)} prices in Bangladesh`))
      : {}),
    ...list,
    page,
    basePath: path,
    jsonLd: [breadcrumbLd(crumbs), collectionLd(head.h1, withPage(path, page), list.products), faqLd(faq)],
  };
}

// ---------- model hub ----------
async function modelPage(slug) {
  const baseSlug = normalizeModelHubSlug(slug);
  const rows = await prisma.product.findMany({
    where: storefrontWhere({ modelSlugs: { hasSome: [baseSlug, `${baseSlug}-front`, `${baseSlug}-back`] } }),
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
    take: 200,
    select: { ...LIST_SELECT, brand: true, compatibleModels: true, qualityOptions: true },
  });
  if (rows.length === 0) return (await deadModelRedirect(slug)) || notFoundPage();
  if (baseSlug !== slug) return { status: 301, location: `/model/${baseSlug}` };
  const names = new Map();
  const brands = new Map();
  for (const r of rows) {
    for (const m of r.compatibleModels || []) {
      if (modelSlugsFor([m])[0] === slug) {
        const clean = cleanModelName(m);
        names.set(clean, (names.get(clean) || 0) + 1);
      }
    }
    if (r.brand) brands.set(r.brand, (brands.get(r.brand) || 0) + 1);
  }
  const name = [...names.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || slug;
  const brand = [...brands.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const items = rows.map(listItem);
  const parts = [...new Set(items.map((p) => p.part))];
  // Per-category counts + published price ranges from the model's own rows
  // (grade prices included) — real catalog data for the intro/FAQ/sections,
  // so 2,375 model hubs stop reading as thin duplicates.
  const statMap = new Map();
  for (const r of rows) {
    const e = statMap.get(r.category) || { category: r.category, part: partLabelOf(r), count: 0, minPrice: null, maxPrice: null };
    e.count += 1;
    if (isPricePublished(r)) {
      const grades = normalizeQualityOptions(r.qualityOptions);
      const lo = grades[0]?.price ?? r.price;
      const hi = grades.length ? grades[grades.length - 1].price : r.price;
      e.minPrice = e.minPrice === null ? lo : Math.min(e.minPrice, lo);
      e.maxPrice = e.maxPrice === null ? hi : Math.max(e.maxPrice, hi);
    }
    statMap.set(r.category, e);
  }
  const stats = [...statMap.values()].sort((a, b) => b.count - a.count);
  // Sibling model hubs of the same brand, ranked so the models buyers
  // actually search for come first: same series (Hot 50 -> Hot 60/Hot 50
  // variants, Camon 40 -> Camon 40 Pro), then the Search Console
  // opportunity displays of the brand, then deepest hubs. The old slice
  // was effectively alphabetical (OnePlus 10 Pro linked OnePlus 3/3T/5…).
  // Series word after the brand ("hot", "camon", "galaxy", "pixel"); a
  // numeric series (OnePlus 10 Pro) falls back to its number ("10").
  const seriesOf = (name) => {
    const token = String(name || '').toLowerCase().split(/\s+/)[1] || '';
    return token.replace(/\d+/g, '') || token.replace(/\D+/g, '');
  };
  const ownSeries = seriesOf(name);
  // Numbered series (OnePlus 10 Pro, iPhone 15, Pixel 6): nearest numbers
  // first (9/11 before 3/5), not just the exact number.
  const seriesRank = (m) => {
    const other = seriesOf(m.name);
    if (other && other === ownSeries) return 0;
    if (/^\d+$/.test(ownSeries) && /^\d+$/.test(other)) return Math.min(2, Math.abs(Number(other) - Number(ownSeries)));
    return 2;
  };
  const popularModelSlugs = new Set(content.popularForBrand(brand).map((m) => m.path.replace('/product/', '').replace(/-display$/, '')));
  const relatedModels = brand
    ? (await getOrSet(`seo:models-for:${brand}`, 900, () => modelsForBrand(brand)))
        .filter((m) => m.slug !== slug)
        .map((m) => ({
          ...m,
          rank: seriesRank(m) + (popularModelSlugs.has(m.slug) ? 0 : 1),
        }))
        .sort((a, b) => a.rank - b.rank || b.count - a.count || a.name.localeCompare(b.name, 'en', { numeric: true }))
        .slice(0, 24)
        .map((m) => ({ ...m, path: `/model/${m.slug}` }))
    : [];
  const path = `/model/${slug}`;
  const head = content.modelHead(name, parts, stats);
  const faq = content.modelFaq(name, parts, stats);
  const crumbs = [{ name: 'Home', path: '/' }, ...(brand ? [{ name: brand, path: `/brand/${slugify(brand)}` }] : []), { name, path }];
  return {
    status: 200,
    kind: 'model',
    head: { title: head.title, description: head.description, canonical: path },
    h1: head.h1,
    intro: content.modelIntro(name, parts, stats),
    faq,
    breadcrumb: crumbs,
    model: { slug, name, brand, path },
    sections: stats.map((st) => ({
      category: st.category,
      part: st.part,
      count: st.count,
      minPrice: st.minPrice,
      maxPrice: st.maxPrice,
      categoryPath: `/category/${slugify(st.category)}`,
      brandCategoryPath: brand ? `/brand/${slugify(brand)}/${slugify(st.category)}` : null,
    })),
    guides: content.modelGuides(brand, stats.map((st) => st.category)),
    models: relatedModels,
    products: items,
    total: items.length,
    totalPages: 1,
    page: 1,
    basePath: path,
    jsonLd: [breadcrumbLd(crumbs), collectionLd(head.h1, path, items), faqLd(faq)],
  };
}

// ---------- shop (all products) ----------
// /shop was served as the empty SPA shell (no server-rendered content),
// so Google saw no H1 or products there. Server-render it like the
// category pages: first page of the whole catalog + category links.
export async function shopPage(page) {
  const p = pageNumber(page);
  if (p === null) return notFoundPage();
  page = p;
  // Page-model cache like category/brand/product SSR (seo: keys get
  // stale-while-revalidate): /shop was the only listing page hitting
  // the DB on every request, making it the slowest page (~0.8-1.0s).
  return getOrSet(`seo:page:shop:${page}`, 900, () => shopPageModel(page));
}
async function shopPageModel(page) {
  const where = buildProductWhere({ status: 'published', storefront: true });
  const [list, brands, models] = await Promise.all([
    listProducts(where, page),
    getOrSet('seo:brands-all', 900, () => brandsAll()),
    // Shop linked brands/categories/products but zero model hubs, so the
    // 2,349 model pages relied on category/brand pages alone for crawl
    // discovery. Link the deepest model hubs from /shop across pages too.
    getOrSet('seo:models-shop', 900, () => modelsForCategory('Display')),
  ]);
  if (list.total === 0 || page > list.totalPages) return notFoundPage();
  const path = '/shop';
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Shop', path }];
  const categories = ALL_CATEGORIES.filter((c) => !isDisabledCategory(c)).map((c) => ({ name: c, path: `/category/${slugify(c)}` }));
  return {
    status: 200,
    kind: 'shop',
    head: { title: page > 1 ? `Shop Mobile Spare Parts — Page ${page} — Noyon Telecom` : 'Shop Mobile Spare Parts Price in Bangladesh — Noyon Telecom', description: `${page > 1 ? `Page ${page}: ` : ''}Mobile spare parts price in Bangladesh — displays, back glass, cameras & charging logic at Noyon Telecom, Gulistan, Dhaka. Wholesale & retail.`, canonical: withPage(path, page) },
    h1: 'Mobile Phone Spare Parts Price — Wholesale & Retail in Bangladesh',
    intro: 'Wholesale & retail mobile phone spare parts for retail customers, repair shops and dealers across Bangladesh — displays for many listed models (confirm stock before ordering), back glass, cameras, charging logic, SIM trays, speakers and frames, pre-tested before dispatch with a 7-day testing warranty.',
    breadcrumb: crumbs,
    categories,
    brands: [...new Set(brands.map(canonicalBrandName))].map((b) => ({ name: b, path: `/brand/${slugify(b)}` })),
    models: pagedModels(models, page),
    guides: content.productGuides(null),
    ...(page === 1 ? { popular: content.POPULAR_DISPLAYS, popularHeading: 'Popular display prices in Bangladesh' } : {}),
    ...(page === 1 ? { faq: [
      { q: 'Can I buy a single piece (retail)?', a: 'Yes. Noyon Telecom sells wholesale and retail (পাইকারি ও খুচরা) — retail customers can order 1 piece at the price shown on the product page, with cash on delivery across Bangladesh.' },
      { q: 'How do repair shops get wholesale prices?', a: 'Repair shops, dealers and service centres get wholesale and bulk rates via a free dealer account, the quote-request page, or WhatsApp at 01560-047377.' },
      { q: 'Is there a warranty on parts?', a: 'Every part is pre-tested before dispatch and carries a 7-day testing warranty. Unused, uninstalled parts can be returned within 7 days.' },
      { q: 'How fast is delivery?', a: 'Delivery charge is ৳100 inside Dhaka and ৳120 outside Dhaka; delivery takes 2–3 business days.' },
    ] } : {}),
    ...list,
    page,
    basePath: path,
    jsonLd: [breadcrumbLd(crumbs), collectionLd('Shop All Mobile Phone Spare Parts', withPage(path, page), list.products), ...(page === 1 ? [faqLd([
      { q: 'Can I buy a single piece (retail)?', a: 'Yes. Noyon Telecom sells wholesale and retail (পাইকারি ও খুচরা) — retail customers can order 1 piece at the price shown on the product page, with cash on delivery across Bangladesh.' },
      { q: 'How do repair shops get wholesale prices?', a: 'Repair shops, dealers and service centres get wholesale and bulk rates via a free dealer account, the quote-request page, or WhatsApp at 01560-047377.' },
      { q: 'Is there a warranty on parts?', a: 'Every part is pre-tested before dispatch and carries a 7-day testing warranty. Unused, uninstalled parts can be returned within 7 days.' },
      { q: 'How fast is delivery?', a: 'Delivery charge is ৳100 inside Dhaka and ৳120 outside Dhaka; delivery takes 2–3 business days.' },
    ])] : [])],
  };
}

// ---------- contact ----------
// /contact was also just the empty SPA shell. Server-render the real
// business details so Google and visitors see them without JavaScript.
export function contactPage() {
  const path = '/contact/';
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Contact', path }];
  return {
    status: 200,
    kind: 'contact',
    head: { title: 'Contact Noyon Telecom — Gulistan, Dhaka (01560-047377)', description: 'Visit Noyon Telecom at 4/181 Gulistan Shopping Complex, Dhaka 1000. Call or WhatsApp 01560-047377 (Sat–Thu 09:00–20:00) for wholesale & retail parts.', canonical: path },
    h1: 'Contact Noyon Telecom',
    breadcrumb: crumbs,
    jsonLd: [
      breadcrumbLd(crumbs),
      {
        id: 'store',
        data: {
          '@context': 'https://schema.org',
          // Identical core identity to the canonical #store block in the
          // shell (frontend/index.html) and the SPA contact page — same
          // @id must never carry a different @type/alternateName/NAP
          // (audit 2026-12-29).
          '@type': ['Organization', 'MobilePhoneStore'],
          '@id': `${SITE_URL}/#store`,
          name: 'Noyon Telecom',
          alternateName: ['Noyon Telecom BD', 'নয়ন টেলিকম', 'Noyon Telicom', 'Noyon Telecome', 'Nayon Telecom', 'Noyon Telecom Gulistan'],
          foundingDate: '2016',
          founder: { '@type': 'Person', name: 'MD Noyon Mozumder' },
          url: SITE_URL,
          logo: `${SITE_URL}/logo-full.png`,
          image: `${SITE_URL}/logo-full.png`,
          telephone: '+8801560047377',
          priceRange: '৳৳',
          areaServed: { '@type': 'Country', name: 'Bangladesh' },
          knowsLanguage: ['bn-BD', 'en'],
          currenciesAccepted: 'BDT',
          paymentAccepted: 'Cash on Delivery, Online Payment',
          address: { '@type': 'PostalAddress', streetAddress: '4/181 (5th Floor), Gulistan Shopping Complex, 2 B.B Avenue, Gulistan', addressLocality: 'Dhaka', postalCode: '1000', addressCountry: 'BD' },
          // GBP pin, verified 2026-12-05 against the public Maps listing
          // (place_id 2596205877564379, cid 13875304182215759800) — the
          // same pin the homepage shell and SPA contact page now use.
          geo: { '@type': 'GeoCoordinates', latitude: 23.724682, longitude: 90.411516 },
          hasMap: 'https://www.google.com/maps?cid=13875304182215759800',
          openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '09:00', closes: '20:00' },
          sameAs: ['https://www.google.com/maps?cid=13875304182215759800', 'https://www.instagram.com/noyontelecom2.0'],
        },
      },
    ],
  };
}

// ---------- request quote ----------
// /request-quote was served as the homepage shell (wrong title, no
// canonical). Server-render it like /contact so Google and AI crawlers get
// the real title, description, canonical and quotable wholesale/retail text.
export function requestQuotePage({ noindex = false } = {}) {
  const path = '/request-quote';
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Request a Quote', path }];
  const faq = [
    { q: 'Who can request a quote?', a: 'Repair shops, dealers and service centres can request wholesale and bulk pricing. Retail customers can buy a single piece directly at the price shown on the product page — no quote needed.' },
    { q: 'How fast will I get the quotation?', a: 'Send your parts list with models and quantities and we reply with today\'s wholesale price. For the fastest reply, message the same list on WhatsApp at 01560-047377.' },
    { q: 'Do you deliver outside Dhaka?', a: 'Yes. Delivery charge is ৳100 inside Dhaka and ৳120 outside Dhaka; delivery takes 2–3 business days. Cash on delivery is available.' },
  ];
  return {
    status: 200,
    kind: 'request-quote',
    head: {
      title: 'Request a Wholesale Quote — Noyon Telecom, Dhaka',
      description: 'Request wholesale mobile spare parts pricing from Noyon Telecom, Gulistan, Dhaka. Retail 1pc orders open on product pages. WhatsApp 01560-047377.',
      canonical: path,
      ...(noindex ? { robots: 'noindex, follow' } : {}),
    },
    h1: 'Request a Wholesale Quote',
    intro: 'Send your parts list for wholesale and bulk pricing. Retail customers: every product page shows the single-piece price and accepts direct orders — no quote needed.',
    faq,
    breadcrumb: crumbs,
    jsonLd: [breadcrumbLd(crumbs), faqLd(faq)],
  };
}

// ---------- home ----------
// The homepage was served as the empty SPA shell (no H1, no product or
// category links in the raw HTML) even though it is the most-visited page
// (157 clicks, position 5.2). Server-render it like /shop: the same H1,
// intro and link sections the storefront already shows in HomeSeoContent
// (same words, so crawlers and visitors see one consistent page), plus
// the most popular products with links and prices. The Organization and
// WebSite JSON-LD already live in the shell (index.html), so this model
// adds only the product collection block.
export async function homePage() {
  return getOrSet('seo:page:home:1', 900, () => homePageModel());
}
async function homePageModel() {
  const where = buildProductWhere({ status: 'published', storefront: true });
  const list = await listProducts(where, 1);
  const categories = ALL_CATEGORIES.filter((c) => !isDisabledCategory(c)).map((c) => ({ name: c, path: `/category/${slugify(c)}` }));
  const brands = [
    { name: 'iPhone mobile parts price in Bangladesh', path: '/brand/apple' },
    { name: 'Samsung mobile parts price in Bangladesh', path: '/brand/samsung' },
    { name: 'Xiaomi mobile parts price in Bangladesh', path: '/brand/xiaomi' },
    { name: 'Oppo mobile parts price in Bangladesh', path: '/brand/oppo' },
    { name: 'Vivo mobile parts price in Bangladesh', path: '/brand/vivo' },
    { name: 'Realme mobile parts price in Bangladesh', path: '/brand/realme' },
    { name: 'Infinix mobile parts price in Bangladesh', path: '/brand/infinix' },
    { name: 'Honor mobile parts price in Bangladesh', path: '/brand/honor' },
    { name: 'Tecno mobile parts price in Bangladesh', path: '/brand/tecno' },
    { name: 'Motorola mobile parts price in Bangladesh', path: '/brand/motorola' },
    { name: 'OnePlus mobile parts price in Bangladesh', path: '/brand/oneplus' },
    { name: 'Huawei mobile parts price in Bangladesh', path: '/brand/huawei' },
    { name: 'Nokia mobile parts price in Bangladesh', path: '/brand/nokia' },
    { name: 'itel mobile parts price in Bangladesh', path: '/brand/itel' },
    { name: 'Google Pixel mobile parts price in Bangladesh', path: '/brand/google-pixel' },
    { name: 'Nothing mobile parts price in Bangladesh', path: '/brand/nothing' },
    { name: 'HTC mobile parts price in Bangladesh', path: '/brand/htc' },
    { name: 'Sony mobile parts price in Bangladesh', path: '/brand/sony' },
    { name: 'Asus mobile parts price in Bangladesh', path: '/brand/asus' },
    { name: 'BlackBerry mobile parts price in Bangladesh', path: '/brand/blackberry' },
  ];
  return {
    status: 200,
    kind: 'home',
    head: { title: 'Mobile Spare Parts Price in Bangladesh — Noyon Telecom', description: 'Mobile display & spare parts price in Bangladesh — wholesale & retail (পাইকারি ও খুচরা), Gulistan, Dhaka. 1pc retail, dealer rates, COD, 7-day warranty.', canonical: '/' },
    h1: 'Noyon Telecom — Wholesale & Retail Mobile Phone Spare Parts in Bangladesh',
    intro: 'Noyon Telecom (নয়ন টেলিকম / Nayon Telecom) supplies wholesale & retail (পাইকারি ও খুচরা) mobile phone spare parts across Bangladesh — single pieces for retail customers, wholesale rates for repair shops, service centres and dealers — displays for many listed models (confirm stock before ordering), back glass, cameras, charging logic, SIM trays, speakers and frames from our shop at Gulistan Shopping Complex, Dhaka, pre-tested before dispatch with a 7-day testing warranty.',
    categories,
    brands,
    guides: content.productGuides(null),
    popular: content.POPULAR_DISPLAYS,
    popularHeading: 'Popular display prices in Bangladesh',
    products: list.products,
    totalPages: 1,
    page: 1,
    basePath: '/',
    jsonLd: [collectionLd('Most popular mobile phone spare parts', '/', list.products), faqLd(content.HOME_FAQ)],
  };
}

// Route a public path ("/category/display", "/product/vivo-y21-display")
// to its page model. Cached briefly; admin product edits clear the cache.
export async function resolvePage(pathname, { page } = {}) {
  let p = pageNumber(page);
  if (p === null) return notFoundPage();
  let parts;
  try {
    parts = String(pathname || '').replace(/\/+$/, '').split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  } catch {
    return notFoundPage();
  }
  const [kind] = parts;
  const lowerParts = parts.map((part) => part.toLowerCase());
  if (lowerParts.join('/') !== parts.join('/')) {
    return { status: 301, location: `/${lowerParts.join('/')}${p > 1 ? `?page=${p}` : ''}` };
  }
  if (!['product', 'category', 'brand', 'model'].includes(kind)
    || parts.length < 2 || parts.length > 3
    || parts.some((part) => part.includes('/') || part.includes('\\') || [...part].some((char) => char.charCodeAt(0) < 32))) return notFoundPage();
  // These routes have one page; tracking/pagination variants must share
  // the same cached model instead of causing duplicate database work.
  if (kind === 'product' || kind === 'model') p = 1;
  const key = `seo:page:${parts.join('/')}:${p}`;
  return getOrSet(key, 900, async () => {
    const [kind, a, b] = parts;
    // Preserve every indexed/shared URL from before the owner renamed the
    // category. The replacement is a permanent redirect, so search engines
    // transfer signals to the new canonical path instead of seeing a 404.
    if (kind === 'category' && a === 'charging-port' && !b) {
      return { status: 301, location: '/category/charging-logic' };
    }
    if (kind === 'brand' && a && b === 'charging-port') {
      return { status: 301, location: `/brand/${a}/charging-logic` };
    }
    // render.yaml documents /category/back-cover -> back-glass, but that
    // route rule is not live (404 on 2026-12-26); enforce it here instead,
    // including the brand-scoped form.
    if (kind === 'category' && a === 'back-cover' && !b) {
      return { status: 301, location: '/category/back-glass' };
    }
    if (kind === 'brand' && a && b === 'back-cover') {
      const brand = brandFromSlug(a);
      return { status: 301, location: `/brand/${brand ? slugify(brand) : a}/back-glass` };
    }
    // Camera glass is its own virtual category (audit 2027-01-01):
    // /category/camera-glass and /brand/<brand>/camera-glass list only
    // lens glass (buildProductWhere), instead of redirecting into the
    // mixed Camera page.
    // Search Console 404s for phone (not spare-part) listings from an old
    // catalog: send each to the closest live brand/model/shop page instead
    // of a dead end. Targets verified live 2026-12-19.
    const legacyProductRedirects = {
      'moto-g60-fusion-8gb-256gb-unofficial': '/brand/motorola',
      'oneplus-nord-ce4-5g-8gb-128gb-unofficial': '/model/oneplus-nord-ce4',
      'iqoo-z9x-8gb-128gb-unofficial-smartphone': '/shop',
    };
    if (kind === 'product' && a && !b && (legacyProductRedirects[a] || LEGACY_PRODUCT_SLUG_MAP[a])) {
      return { status: 301, location: legacyProductRedirects[a] || `/product/${LEGACY_PRODUCT_SLUG_MAP[a]}` };
    }
    if (kind === 'product' && a && !b) return productPage(a);
    if (kind === 'category' && a && !b) {
      // /category/<brand> was never a category — send it to the brand page.
      if (brandFromSlug(a)) return { status: 301, location: `/brand/${slugify(brandFromSlug(a))}` };
      return categoryPage(a, p);
    }
    if (kind === 'category' && a && b) {
      // /category/<part>/<brand> (e.g. /category/display/apple) was a 404 —
      // the real URL is /brand/<brand>/<part>.
      if (categoryFromSlug(a) && brandFromSlug(b)) return { status: 301, location: `/brand/${slugify(brandFromSlug(b))}/${a}` };
      return notFoundPage();
    }
    if (kind === 'brand' && a && !b) return brandPage(a, p);
    if (kind === 'brand' && a && b) return brandCategoryPage(a, b, p);
    if (kind === 'model' && a && !b && LEGACY_MODEL_REDIRECTS[a]) {
      return { status: 301, location: LEGACY_MODEL_REDIRECTS[a] };
    }
    if (kind === 'model' && a && !b) return modelPage(a);
    return notFoundPage();
  });
}
