import { describe, it, expect } from 'vitest';
import { categoryUrl, brandUrl, categoryFromSlug, brandFromSlug, inferBrand, relatedBrandsForPost } from './taxonomy.js';

describe('categoryUrl / brandUrl', () => {
  it('builds a clean path from a real category/brand name', () => {
    expect(categoryUrl('Charging Logic')).toBe('/category/charging-logic');
    expect(brandUrl('Google Pixel')).toBe('/brand/google-pixel');
  });
});

describe('categoryFromSlug / brandFromSlug', () => {
  it('resolves a slug back to the real, correctly-cased name', () => {
    expect(categoryFromSlug('charging-logic')).toBe('Charging Logic');
    expect(categoryFromSlug('charging-port')).toBe('Charging Logic');
    expect(brandFromSlug('google-pixel')).toBe('Google Pixel');
  });

  it('returns null for a slug that matches no known category/brand', () => {
    expect(categoryFromSlug('not-a-real-category')).toBe(null);
    expect(brandFromSlug('not-a-real-brand')).toBe(null);
    expect(inferBrand({ brand: null, name: 'iPad Pro 9.7 2018 Display' })).toBe('Apple');
    expect(inferBrand({ brand: 'Google', name: 'Pixel 7 Pro Display' })).toBe('Google Pixel');
    expect(relatedBrandsForPost({ slug: 'honor-display-dam-guide' })).toEqual(['Honor']);
    expect(relatedBrandsForPost({ slug: 'iphone-samsung-display-dam-guide' })).toEqual(['Apple', 'Samsung']);
    expect(relatedBrandsForPost({ slug: 'brand-onujayi-mobile-display-dam-guide' }).length).toBeGreaterThanOrEqual(10);
  });
});

describe('switched-off categories (battery section is OFF)', () => {
  it('Battery is off, still resolvable from its old URL (so it can redirect), and not active', async () => {
    const { isDisabledCategory, ACTIVE_CATEGORIES, DISABLED_CATEGORIES } = await import('./taxonomy.js');
    expect(DISABLED_CATEGORIES).toEqual(['Battery', 'Upper Glass', 'Buttons', 'CPU', 'Face ID', 'Fingerprint', 'Housing', 'IC', 'LCD', 'Microphone', 'Motherboard', 'OLED', 'Repair Tools', 'Touch']);
    expect(isDisabledCategory('upper glass')).toBe(true);
    expect(isDisabledCategory('battery')).toBe(true);
    expect(isDisabledCategory('Display')).toBe(false);
    expect(categoryFromSlug('battery')).toBe('Battery');
    expect(ACTIVE_CATEGORIES).not.toContain('Battery');
    expect(ACTIVE_CATEGORIES).toEqual(['Display', 'Back Glass', 'Frame', 'Camera', 'Camera Glass', 'Charging Logic', 'Speaker', 'Flex', 'Logic Board', 'SIM Tray', 'Accessories']);
  });
});
