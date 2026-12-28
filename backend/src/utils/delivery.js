// Merchant Center / site-wide delivery policy (owner, 2026-12-28):
// ৳100 inside Dhaka, ৳120 outside Dhaka, 2–3 business days.
export function deliveryFeeForCity(city) {
  const c = String(city || '').trim().toLowerCase();
  return /(^|\b)(dhaka|ঢাকা)(\b|$)/.test(c) ? 100 : 120;
}
