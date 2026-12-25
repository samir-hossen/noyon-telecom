import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { usePageMeta } from './usePageTitle.js';

function Page({ title, description, image, canonicalPath, options, noindex }) {
  usePageMeta(title, description, image, canonicalPath, undefined, noindex, options);
  return null;
}

describe('usePageMeta canonical/og:url', () => {
  afterEach(() => {
    cleanup();
    document.querySelectorAll('link[rel="canonical"]').forEach((n) => n.remove());
    document.querySelectorAll('meta[property="og:url"]').forEach((n) => n.remove());
  });

  it('strips the query string from the default canonical when the page passes no canonicalPath', () => {
    // Mirrors /request-quote?productId=...&name=... (prefilled from a
    // product page's "Request Quote" link) — the page itself is identical
    // regardless of those params, so every variant should canonicalize to
    // the one bare URL instead of each becoming its own "canonical" page.
    window.history.pushState({}, '', '/request-quote?productId=abc&name=Foo');
    render(<Page title="Request a Quote" />);
    const canonical = document.querySelector('link[rel="canonical"]');
    expect(canonical.getAttribute('href')).toBe(`${window.location.origin}/request-quote`);
  });

  it('honors an explicit canonicalPath over the raw URL', () => {
    window.history.pushState({}, '', '/shop?category=Battery&page=2&sort=price-asc');
    render(<Page title="Battery" canonicalPath="/shop?category=Battery" />);
    const canonical = document.querySelector('link[rel="canonical"]');
    expect(canonical.getAttribute('href')).toBe(`${window.location.origin}/shop?category=Battery`);
  });

  it('sets og:url to the exact same value as the canonical link, with no tracking params', () => {
    window.history.pushState({}, '', '/about?utm_source=facebook&fbclid=xyz');
    render(<Page title="About" />);
    const canonical = document.querySelector('link[rel="canonical"]').getAttribute('href');
    const ogUrl = document.querySelector('meta[property="og:url"]').getAttribute('content');
    expect(ogUrl).toBe(canonical);
    expect(ogUrl).not.toMatch(/utm_source|fbclid/);
  });

  it('does not leave build-time About/Article schema attached to the next SPA page', () => {
    const staticSchema = document.createElement('script');
    staticSchema.type = 'application/ld+json';
    staticSchema.setAttribute('data-static-seo', '');
    staticSchema.textContent = JSON.stringify({ '@type': 'AboutPage' });
    document.head.appendChild(staticSchema);
    const businessSchema = document.createElement('script');
    businessSchema.type = 'application/ld+json';
    businessSchema.id = 'test-global-business';
    businessSchema.textContent = JSON.stringify({ '@type': 'MobilePhoneStore' });
    document.head.appendChild(businessSchema);
    render(<Page title="Shop" canonicalPath="/shop" />);
    expect(document.querySelector('script[data-static-seo]')).toBeNull();
    expect(document.getElementById('test-global-business')).not.toBeNull();
    businessSchema.remove();
  });

  it('replaces product facts and removes the old price/stock when the next product has none', () => {
    const meta = (name) => document.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.content;
    const { rerender } = render(<Page title="First display" image="https://images.example.com/first.jpg" options={{ ogType: 'product', productMeta: { name: 'First display', sku: 'ONE', price: 1200, priceLabel: '৳1,200', stock: 5 } }} />);
    expect(meta('product:price:amount')).toBe('1200');
    expect(meta('product:availability')).toBe('in stock');
    expect(meta('og:image:width')).toBeUndefined();
    rerender(<Page title="Second display" options={{ ogType: 'product', productMeta: { name: 'Second display', sku: 'TWO', price: null, stock: 0 } }} />);
    expect(meta('product:retailer_item_id')).toBe('TWO');
    expect(meta('product:price:amount')).toBeUndefined();
    expect(meta('product:price:currency')).toBeUndefined();
    expect(meta('product:availability')).toBeUndefined();
    expect(meta('twitter:label1')).toBeUndefined();
    expect(meta('twitter:data1')).toBeUndefined();
    expect(meta('twitter:data2')).toBe('Ask for stock');
    expect(meta('og:image')).toBe(`${window.location.origin}/logo-full.png`);
    expect(meta('twitter:image')).toBe(meta('og:image'));
    expect(meta('og:image:alt')).toBe('Noyon Telecom');
    rerender(<Page title="Contact" canonicalPath="/contact/" />);
    expect(document.querySelector('meta[property^="product:"]')).toBeNull();
    expect(meta('twitter:label2')).toBeUndefined();
    expect(meta('twitter:data2')).toBeUndefined();
    expect(meta('og:type')).toBe('website');
  });

  it('preserves SSR metadata during loading and clears a previous noindex on a valid page', () => {
    const { rerender } = render(<Page title="Server product" image="https://images.example.com/server.jpg" />);
    rerender(<Page options={{ preserveExisting: true }} />);
    expect(document.title).toBe('Server product — Noyon Telecom');
    expect(document.querySelector('meta[property="og:image"]').content).toBe('https://images.example.com/server.jpg');
    rerender(<Page title="Not found" noindex />);
    expect(document.querySelector('meta[name="robots"]').content).toContain('noindex');
    rerender(<Page title="Warranty" />);
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('removes homepage CollectionPage JSON-LD when navigating away from /', () => {
    const homeCollection = document.createElement('script');
    homeCollection.type = 'application/ld+json';
    homeCollection.id = 'ld-json-homepage-collection';
    homeCollection.textContent = JSON.stringify({ '@type': 'CollectionPage', url: 'https://noyontelecom.com/' });
    document.head.appendChild(homeCollection);
    window.history.pushState({}, '', '/brand/xiaomi');
    render(<Page title="Xiaomi" canonicalPath="/brand/xiaomi" />);
    expect(document.getElementById('ld-json-homepage-collection')).toBeNull();
  });
});
