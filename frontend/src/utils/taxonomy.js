// Mirrors backend/src/routes/products.routes.js's ALL_CATEGORIES/ALL_BRANDS
// exactly — kept in sync by hand, same as blogPosts.js's BLOG_SLUGS mirror in
// sitemap.routes.js, since the frontend and backend are separate deployable
// packages with no shared import between them. Used to resolve a URL slug
// (e.g. "charging-port") back to the real, correctly-cased name the
// backend's `category`/`brand` filter actually expects.
import { slugify } from './slug.js';

export const ALL_CATEGORIES = [
  'Display', 'OLED', 'LCD', 'Touch', 'Upper Glass', 'Battery', 'Back Glass', 'Housing', 'Frame',
  'Camera', 'Camera Glass', 'Charging Logic', 'Speaker', 'Microphone', 'Flex', 'Logic Board',
  'Motherboard', 'IC', 'CPU', 'Buttons', 'SIM Tray', 'Fingerprint', 'Face ID',
  'Repair Tools', 'Accessories',
];

export const ALL_BRANDS = [
  'Apple', 'Samsung', 'OnePlus', 'Vivo', 'Oppo', 'Xiaomi', 'Realme', 'Google Pixel', 'Motorola',
  'Sony', 'Huawei', 'Honor', 'Nothing', 'iQOO', 'POCO', 'Infinix', 'Tecno', 'Nokia', 'Walton', 'Symphony',
  'Itel', 'HTC', 'Asus', 'BlackBerry', 'LG',
];

// Brands shown in the menus, home strip and part finder — the ones the
// catalog actually has products for, most-asked first.
export const MENU_BRANDS = [
  'Samsung', 'Xiaomi', 'Vivo', 'Oppo', 'Realme', 'Infinix', 'Tecno', 'Itel', 'Apple', 'Huawei', 'Honor',
  'OnePlus', 'Motorola', 'Nokia', 'Google Pixel', 'Sony', 'Asus', 'HTC', 'Nothing', 'BlackBerry', 'LG',
];

// Mirrors backend/src/config/catalog.js: categories switched off store-wide
// (owner's decisions, Oct 2026: battery and upper glass are OFF; Dec 2026:
// the 13 categories with no products at all are OFF too, so menus stop
// linking to empty /category/<slug> pages that 404). They're left out of
// every menu, list and filter, and /category/<slug> redirects to /shop.
// Remove a name here (and in the backend) to switch it back on.
export const DISABLED_CATEGORIES = ['Battery', 'Upper Glass', 'Buttons', 'CPU', 'Face ID', 'Fingerprint', 'Housing', 'IC', 'LCD', 'Microphone', 'Motherboard', 'OLED', 'Repair Tools', 'Touch'];

export function isDisabledCategory(name) {
  return DISABLED_CATEGORIES.some((c) => c.toLowerCase() === String(name || '').trim().toLowerCase());
}

export const ACTIVE_CATEGORIES = ALL_CATEGORIES.filter((c) => !isDisabledCategory(c));

export function categoryUrl(name) {
  return `/category/${slugify(name)}`;
}

export function brandUrl(name) {
  return `/brand/${slugify(name)}`;
}

export function brandCategoryUrl(brandName, categoryName) {
  return `/brand/${slugify(brandName)}/${slugify(categoryName)}`;
}

export function categoryFromSlug(slug) {
  // Client-side fallback for an old link reached without a full navigation;
  // normal document requests receive a backend 301 to /charging-logic.
  if (slug === 'charging-port') return 'Charging Logic';
  return ALL_CATEGORIES.find((c) => slugify(c) === slug) || null;
}

export function brandFromSlug(slug) {
  return ALL_BRANDS.find((b) => slugify(b) === slug) || null;
}

// Mirrors backend/src/config/catalog.js#inferBrand so rendered Product JSON-LD
// and breadcrumbs stay identical to SSR when legacy rows omit `brand`.
export function inferBrand(product) {
  if (!product) return null;
  const raw = String(product.brand || '').trim();
  if (raw) {
    if (raw.toLowerCase() === 'google') return 'Google Pixel';
    const matched = ALL_BRANDS.find((b) => b.toLowerCase() === raw.toLowerCase());
    return matched || raw;
  }
  const name = String(product.name || '').trim();
  if (/^i(phone|pad)\b/i.test(name)) return 'Apple';
  if (/^google(\s+pixel)?\b/i.test(name)) return 'Google Pixel';
  return ALL_BRANDS.find((b) => name.toLowerCase().startsWith(`${b.toLowerCase()} `)) || null;
}

// Maps blog guide slugs to stocked catalog brand pages for shared SSR + SPA
// internal linking (closes discovery gaps for brand & brand/display hubs).
const OVERVIEW_POST_SLUGS = new Set([
  'brand-onujayi-mobile-display-dam-guide',
  'mobile-spare-parts-dam-list-bangladesh',
  'gulistan-theke-paikari-mobile-parts-kena-delivery-guide',
  'bangladeshe-mobile-display-parts-kothay-kinben',
]);

export function relatedBrandsForPost(post) {
  const slug = String(post?.slug || '');
  if (!slug) return [];
  if (slug === 'iphone-samsung-display-dam-guide') return ['Apple', 'Samsung'];
  if (slug.startsWith('iphone-')) return ['Apple'];
  if (OVERVIEW_POST_SLUGS.has(slug)) return MENU_BRANDS.slice(0, 12);
  const direct = MENU_BRANDS.find((b) => slug.startsWith(`${slugify(b)}-`));
  return direct ? [direct] : [];
}
