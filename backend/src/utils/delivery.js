// Merchant Center / site-wide delivery policy (owner, 2026-12-28):
// ৳100 inside Dhaka, ৳120 outside Dhaka, 2–3 business days.
export const DELIVERY_FEE_INSIDE_DHAKA = 100;
export const DELIVERY_FEE_OUTSIDE_DHAKA = 120;

export function deliveryFeeForCity(city) {
  const c = String(city || '').trim().toLowerCase();
  // \b is ASCII-only in JS, so "(^|\b)ঢাকা(\b|$)" never matched a Bangla
  // city like "মিরপুর, ঢাকা" (space + Bangla char is not a word boundary)
  // and those Dhaka orders were charged the outside rate. Match the Latin
  // spelling as a word, the Bangla spelling anywhere (no other city name
  // contains it; also covers "ঢাকায়").
  return /\bdhaka\b|ঢাকা/.test(c) ? DELIVERY_FEE_INSIDE_DHAKA : DELIVERY_FEE_OUTSIDE_DHAKA;
}
