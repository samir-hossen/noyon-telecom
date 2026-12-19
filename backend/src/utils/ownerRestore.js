// Pure guard for the owner-export restore (see importOwnerRestore.js):
// the update payload for one existing product from one export row, or
// null when nothing needs restoring. Only empty/default fields fill;
// price/published/desc/img are never touched. `takenSkus` = SKUs already
// on other products (sku is unique; never steal one).

const isEmptyList = (v) => !Array.isArray(v) || v.length === 0;
const isEmptyText = (v) => !String(v ?? '').trim();
const isEmptyPrice = (v) => !(Number(v) > 0);

// Pure guard: the update payload for one existing product from one export
// row, or null when nothing needs restoring. `takenSkus` = SKUs already on
// other products (sku is unique; never steal one).
export function planOwnerRestore(existing, row, takenSkus = new Set()) {
  if (!existing || !row) return null;
  const data = {};
  if (isEmptyList(existing.qualityOptions) && !isEmptyList(row.qualityOptions)) {
    data.qualityOptions = row.qualityOptions;
  }
  if (isEmptyPrice(existing.dealerPrice) && !isEmptyPrice(row.dealerPrice)) {
    data.dealerPrice = row.dealerPrice;
  }
  if (isEmptyList(existing.bulkPricing) && !isEmptyList(row.bulkPricing)) {
    data.bulkPricing = row.bulkPricing;
  }
  if (isEmptyPrice(existing.compareAt) && !isEmptyPrice(row.compareAt)) {
    data.compareAt = row.compareAt;
  }
  if (isEmptyText(existing.sku) && !isEmptyText(row.sku) && !takenSkus.has(row.sku)) {
    data.sku = row.sku;
  }
  if (isEmptyText(existing.warranty) && !isEmptyText(row.warranty)) {
    data.warranty = row.warranty;
  }
  if (isEmptyList(existing.compatibleModels) && !isEmptyList(row.compatibleModels)) {
    data.compatibleModels = row.compatibleModels;
  }
  if (isEmptyList(existing.modelSlugs) && !isEmptyList(row.modelSlugs)) {
    data.modelSlugs = row.modelSlugs;
  }
  return Object.keys(data).length ? data : null;
}

