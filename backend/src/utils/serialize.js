import { normalizeQualityOptions } from './qualityOptions.js';

// Keep card reads small at the database boundary, including the fields used
// internally for hidden prices and dealer discounts. Galleries and long
// descriptions are fetched only by detail/full-product reads.
export const PRODUCT_CARD_SELECT = Object.freeze(Object.fromEntries([
  'id', 'slug', 'name', 'category', 'img', 'price', 'priceStatus', 'compareAt',
  'stock', 'rating', 'reviewCount', 'sku', 'brand', 'moq', 'qualityOptions',
  'dealerPrice', 'bulkPricing',
].map((field) => [field, true])));

// Full list reads (no card=1) keep every field serializeProduct exposes
// EXCEPT the heavy desc/images — list views never render them (detail
// reads fetch the full row). Keeps list payloads small at catalog scale.
export const PRODUCT_LIST_SELECT = Object.freeze(Object.fromEntries([
  ...Object.keys(PRODUCT_CARD_SELECT),
  'categories', 'compatibleModels', 'modelSlugs', 'warranty', 'published',
  'createdAt', 'updatedAt', 'draftPrice', 'referencePrice', 'priceNote',
].map((field) => [field, true])));

// Normalizes a Prisma Product row into the exact shape the frontend expects
// (categories/images come back as JSON columns, but should be plain arrays).
export function serializeProduct(p) {
  return {
    id: p.id,
    slug: p.slug ?? null,
    name: p.name,
    desc: p.desc,
    categories: Array.isArray(p.categories) ? p.categories : [p.category],
    category: p.category,
    images: Array.isArray(p.images) ? p.images : [p.img],
    img: p.img,
    price: p.price,
    // Grades with their own price (High Quality / Original …), cheapest
    // first; `price` is the cheapest. Hidden with the price (below).
    qualityOptions: normalizeQualityOptions(p.qualityOptions),
    compareAt: p.compareAt ?? null,
    stock: p.stock,
    rating: Math.round(p.rating * 10) / 10,
    reviewCount: p.reviewCount,
    sku: p.sku ?? null,
    brand: p.brand ?? null,
    compatibleModels: Array.isArray(p.compatibleModels) ? p.compatibleModels : [],
    modelSlugs: Array.isArray(p.modelSlugs) ? p.modelSlugs : [],
    moq: p.moq ?? 1,
    dealerPrice: p.dealerPrice ?? null,
    bulkPricing: Array.isArray(p.bulkPricing) ? p.bulkPricing : [],
    warranty: p.warranty ?? null,
    lowStockThreshold: p.lowStockThreshold ?? 5,
    published: p.published ?? true,
    // Admin-only hidden-price fields — withViewerPricing() strips them (and
    // the price itself, until it's published) from every public response.
    draftPrice: p.draftPrice ?? null,
    referencePrice: p.referencePrice ?? null,
    priceNote: p.priceNote ?? null,
    priceStatus: p.priceStatus ?? 'draft',
    createdAt: p.createdAt,
    updatedAt: p.updatedAt ?? p.createdAt,
  };
}

// A price is visible to customers (and sellable) only after the owner has
// published it from the admin panel — and 0 is never a real price.
export function isPricePublished(product) {
  return product?.priceStatus === 'published' && Number(product.price) > 0;
}

// Returns the correct unit price for a given viewer and order quantity:
// - Approved dealers see dealerPrice (minus any personal discount) — this
//   assumes dealerPrice already reflects wholesale-level pricing, so bulk
//   quantity tiers (below) don't additionally apply on top of it.
// - Everyone else (guests, customers, pending dealers) pays retail price,
//   *unless* the requested quantity qualifies for a bulk-pricing tier, in
//   which case the tier's per-unit price applies. The product page shows
//   these tiers as a promise to the customer ("10+ units: X, 50+ units: Y"),
//   so checkout must honor them — otherwise the site is advertising a
//   discount it doesn't actually give, which is exactly the kind of thing
//   that erodes trust and generates support disputes/refund requests.
export function priceForViewer(product, user, qty = 1) {
  if (!isPricePublished(product)) return null;
  const isApprovedDealer = user?.role === 'dealer' && user?.dealerStatus === 'approved';
  if (isApprovedDealer) {
    const base = product.dealerPrice ?? product.price;
    const discount = Math.min(100, Math.max(0, user.dealerDiscountPercent || 0));
    return Math.max(0, Math.round(base * (1 - discount / 100) * 100) / 100);
  }

  const tiers = Array.isArray(product.bulkPricing) ? product.bulkPricing : [];
  const bestTier = tiers
    .filter((t) => t && Number.isFinite(t.minQty) && Number.isFinite(t.price) && qty >= t.minQty)
    .sort((a, b) => b.minQty - a.minQty)[0];
  return bestTier ? bestTier.price : product.price;
}

// Every customer-facing product read (storefront listing/detail, cart,
// wishlist) needs to go through this — never send a bare serializeProduct()
// result straight to a customer response. serializeProduct() always
// includes the raw `dealerPrice` field (the admin panel needs it to manage
// wholesale pricing), and until now nothing stripped it back out again
// before a customer-facing response went out. The frontend never displays
// that field, so this was invisible in normal use, but it was sitting in
// every product API response's raw JSON regardless — anyone opening
// DevTools' Network tab (a curious customer, or a competitor) could read
// every product's wholesale price straight off the wire. Approved dealers
// keep seeing their own dealerPrice back (it's legitimately theirs to see);
// everyone else — guests, regular customers, even a pending/rejected
// dealer application — gets it stripped entirely.
//
// Hidden draft price (owner's policy, Oct 2026): the admin-only fields
// draftPrice/referencePrice/priceNote/priceStatus are always stripped here,
// and until the owner publishes a price every price-bearing field goes out
// empty — price/retailPrice null, no compareAt, no dealer price, no bulk
// tiers — so nothing about an unpublished price can be read off the wire.
const ADMIN_ONLY_FIELDS = ['dealerPrice', 'draftPrice', 'referencePrice', 'priceNote', 'priceStatus'];

export function withViewerPricing(product, user, qty = 1) {
  const publicFields = { ...product };
  for (const field of ADMIN_ONLY_FIELDS) delete publicFields[field];
  if (!isPricePublished(product)) {
    return { ...publicFields, price: null, retailPrice: null, compareAt: null, bulkPricing: [], qualityOptions: [] };
  }
  const price = priceForViewer(product, user, qty); // needs the *original* product.dealerPrice internally
  const isApprovedDealer = user?.role === 'dealer' && user?.dealerStatus === 'approved';
  return {
    ...publicFields,
    ...(isApprovedDealer ? { dealerPrice: product.dealerPrice } : {}),
    retailPrice: product.price,
    price,
  };
}

export function serializeReview(r) {
  return {
    id: r.id,
    productId: r.productId,
    userName: r.userName,
    rating: r.rating,
    comment: r.comment,
    images: Array.isArray(r.images) ? r.images : [],
    createdAt: r.createdAt,
  };
}

export function serializeOrder(o) {
  return {
    id: o.id,
    userId: o.userId,
    guestEmail: o.guestEmail,
    shipping: o.shipping,
    paymentMethod: o.paymentMethod,
    couponCode: o.couponCode,
    subtotal: o.subtotal,
    discount: o.discount,
    shippingFee: o.shippingFee,
    tax: o.tax,
    total: o.total,
    status: o.status,
    transactionId: o.transactionId ?? null,
    courierTrackingCode: o.courierTrackingCode ?? null,
    courierStatus: o.courierStatus ?? null,
    createdAt: o.createdAt,
    items: o.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      img: i.img,
      price: i.price,
      qty: i.qty,
    })),
  };
}

// Homepage cards do not need full descriptions, galleries or model indexes.
// Price visibility and dealer discounts are still applied before projection.
export function serializeProductCard(product, user) {
  const priced = withViewerPricing(serializeProduct(product), user);
  const fields = ['id', 'slug', 'name', 'category', 'img', 'price', 'retailPrice',
    'compareAt', 'stock', 'rating', 'reviewCount', 'sku', 'brand', 'moq', 'qualityOptions'];
  return Object.fromEntries(fields.map((key) => [key, priced[key]]));
}
