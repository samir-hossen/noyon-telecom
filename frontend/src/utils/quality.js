// Grades with their own price (High Quality / Original …). The API sends
// them only together with a published price, cheapest first; `price` is the
// cheapest. Such a product is ordered on WhatsApp with the chosen grade —
// the cart can't hold a grade (see backend utils/qualityOptions.js).
export function qualityOptions(product) {
  return Array.isArray(product?.qualityOptions) ? product.qualityOptions.filter((g) => g && g.label && Number(g.price) > 0) : [];
}

export function hasQualityOptions(product) {
  return qualityOptions(product).length > 0;
}

// { min, max } when the grades have different prices, otherwise null.
export function priceRange(product) {
  const grades = qualityOptions(product);
  if (grades.length < 2) return null;
  const prices = grades.map((g) => Number(g.price));
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

// Grade labels named in the description when no priced grades are stored
// (rescue catalog lost grade prices). Empty once real grades return.
export function qualityNoticeLabels(product) {
  if (qualityOptions(product).length) return [];
  const m = String(product?.desc || product?.description || '').match(/available in (\d+) grades?\s*[—-]\s*(.+?)\s*[—-]/i);
  if (!m) return [];
  const labels = m[2].split(/,|\s+and\s+/i).map((x) => x.trim()).filter(Boolean);
  return labels.length === Number(m[1]) && labels.length > 1 ? labels : [];
}
