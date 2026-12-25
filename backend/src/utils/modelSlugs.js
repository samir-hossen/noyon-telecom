// A product's phone models as URL slugs ("Vivo Y21" -> "vivo-y21"), for the
// /model/<slug> hub pages. Only full model names count — ones that start
// with a brand ("Vivo Y21", "iPhone 14", "Samsung Galaxy A15"); a bare code
// like "A15" (brand unknown) never gets a hub of its own.
import { slugify } from './slug.js';
import { ALL_BRANDS } from '../config/catalog.js';

const LEAD_WORDS = new Set([...ALL_BRANDS.map((b) => b.toLowerCase().split(' ')[0]), 'iphone', 'ipad']);

// "(4G / 5G)" means both versions — the hub is the phone itself.
// Camera parts sometimes stored a trailing "Front" / "Back" in compatibleModels
// ("Vivo S20 Pro Back Camera" -> "Vivo S20 Pro Back"); strip it so camera
// parts merge onto the phone's real model hub.
export function cleanModelName(model) {
  return String(model || '')
    .replace(/\s*\((?:4G|5G)\s*\/\s*(?:4G|5G)\)/gi, '')
    .replace(/\s+(?:Front|Back)$/i, '')
    .trim();
}

export function normalizeModelHubSlug(slug) {
  return String(slug || '').replace(/-(?:front|back)$/, '');
}

export function modelSlugsFor(compatibleModels) {
  const list = Array.isArray(compatibleModels) ? compatibleModels : [];
  const slugs = list
    .map(cleanModelName)
    .filter((m) => m && LEAD_WORDS.has(m.split(/\s+/)[0].toLowerCase()))
    .map((m) => slugify(m));
  return [...new Set(slugs)];
}
