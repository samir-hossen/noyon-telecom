// Store taxonomy, in one place. Mirrored by hand in
// frontend/src/utils/taxonomy.js (separate deployable packages, no shared
// import) — keep the two in sync.

// Wholesale mobile phone spare-parts categories. Kept as a flat list; the
// storefront mega-menu groups these visually.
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

// Categories switched off store-wide (owner's decisions: the battery section
// is OFF, Oct 2026; "we don't sell glass" — Upper Glass OFF, 12 Oct 2026;
// Dec 2026: the 13 categories with no products at all are OFF too, so menus
// stop linking to empty category pages that 404). Products in them are hidden from every
// customer-facing page, list, feed and sitemap, can't be created or edited
// into them, and /category/<slug> redirects to /shop. Remove a name here
// (and in the frontend mirror) to switch a category back on.
export const DISABLED_CATEGORIES = ['Battery', 'Upper Glass', 'Buttons', 'CPU', 'Face ID', 'Fingerprint', 'Housing', 'IC', 'LCD', 'Microphone', 'Motherboard', 'OLED', 'Repair Tools', 'Touch'];

const disabledLower = new Set(DISABLED_CATEGORIES.map((c) => c.toLowerCase()));

export function isDisabledCategory(name) {
  return disabledLower.has(String(name || '').trim().toLowerCase());
}

// The first switched-off category in a product's category list, or null.
export function findDisabledCategory(categories) {
  return (Array.isArray(categories) ? categories : [categories]).find(isDisabledCategory) || null;
}

// DB brand spellings that differ from the canonical brand list above
// (rescue/import data carries 'Google' and lowercase 'itel'). Brand pages,
// filters and sitemap pairs must match every spelling or those brand URLs
// 404 while the sitemap submits them (found 2026-12-19: 12 dead
// /brand/google/* + /brand/itel/* sitemap URLs).
export const BRAND_DB_ALIASES = {
  'Google Pixel': ['Google Pixel', 'Google'],
  Itel: ['Itel', 'itel'],
};
export function brandDbValues(brand) {
  return BRAND_DB_ALIASES[brand] || [brand];
}
export function canonicalBrandName(dbBrand) {
  for (const [canonical, values] of Object.entries(BRAND_DB_ALIASES)) {
    if (values.includes(dbBrand)) return canonical;
  }
  return dbBrand;
}

// Resolves a product's compatible brand from `brand` when set (normalizing
// aliases like Google/itel) or from its title when legacy imports left it empty
// (e.g., iPad / iPhone parts with brand=null -> Apple).
export function inferBrand(product) {
  if (!product) return null;
  const rawBrand = String(product.brand || '').trim();
  if (rawBrand) {
    const canonical = canonicalBrandName(rawBrand);
    const matched = ALL_BRANDS.find((b) => b.toLowerCase() === canonical.toLowerCase());
    return matched || canonical;
  }
  const name = String(product.name || '').trim();
  if (/^i(phone|pad)\b/i.test(name)) return 'Apple';
  if (/^google(\s+pixel)?\b/i.test(name)) return 'Google Pixel';
  return ALL_BRANDS.find((b) => name.toLowerCase().startsWith(`${b.toLowerCase()} `)) || null;
}

export const ACTIVE_CATEGORIES = ALL_CATEGORIES.filter((c) => !isDisabledCategory(c));

// Prisma `where` fragment that keeps switched-off categories out of every
// storefront query (`categories` is a JSON array column).
export function notInDisabledCategories() {
  return DISABLED_CATEGORIES.map((c) => ({ NOT: { categories: { array_contains: c } } }));
}

const BANGLA_NAMES = { Battery: 'ব্যাটারি', 'Upper Glass': 'আপার গ্লাস' };

// Bangla admin error (the admin panel shows it as-is).
export function disabledCategoryError(name) {
  const bn = BANGLA_NAMES[name] || name;
  return `${bn} সেকশন এখন বন্ধ — ${bn} ক্যাটাগরিতে প্রোডাক্ট যোগ বা এডিট করা যাবে না। (The ${name} category is switched off.)`;
}

// Lower-cased list for raw SQL (`lower(c) = ANY(...)`).
export const DISABLED_CATEGORIES_LOWER = [...disabledLower];

// Part types the shop doesn't sell inside a category it does sell (owner,
// 12 Oct 2026: "we don't sell glass" — camera glass, under Camera). The
// import doesn't add them and switches existing ones off.
export const DISABLED_PART_LABELS = []; // Owner 2026-12-28: everything listed on the site sells, incl. camera glass.

export function isDisabledPartName(name) {
  const n = String(name || '').trim().toLowerCase();
  return DISABLED_PART_LABELS.some((l) => n.endsWith(` ${l.toLowerCase()}`));
}
