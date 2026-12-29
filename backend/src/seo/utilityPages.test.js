import test from 'node:test';
import assert from 'node:assert/strict';
import { utilityPage, notFoundPage, requestQuotePage, isSpaRoute, spaRouteResolution } from './pages.js';
import { renderPage } from './html.js';

const SHELL = '<!doctype html><html><head><title>Home</title><meta name="description" content="x" /><meta name="robots" content="index, follow" /></head><body><div id="root"><!--ssr-root-->home<!--/ssr-root--></div></body></html>';

test('requestQuotePage sets noindex only for query variants while preserving canonical', () => {
  const plain = requestQuotePage();
  assert.equal(plain.head.canonical, '/request-quote');
  assert.equal(plain.head.robots, undefined);
  const prefilled = requestQuotePage({ noindex: true });
  assert.equal(prefilled.head.canonical, '/request-quote');
  assert.match(prefilled.head.robots, /noindex/);
});

test('utility pages carry own title/H1/canonical + noindex', () => {
  for (const path of ['/cart', '/checkout', '/login', '/search']) {
    const model = utilityPage(path);
    assert.equal(model.status, 200);
    assert.equal(model.head.canonical, path);
    assert.match(model.head.robots, /noindex/);
    const html = renderPage(SHELL, model);
    assert.match(html, new RegExp(`<title>${model.head.title.replace(/[|]/g, '\\|')}</title>`));
    assert.match(html, /<h1 class="page-title">/);
    assert.equal((html.match(/name="robots"/g) || []).length, 1);
  }
  assert.equal(utilityPage('/nope'), null);
});

test('unknown routes are a real noindex 404; known SPA routes are not', () => {
  const nf = notFoundPage();
  assert.equal(nf.status, 404);
  assert.match(nf.head.robots, /noindex/);
  assert.match(renderPage(SHELL, nf), /404 — Page not found/);
  for (const p of ['/wishlist', '/register', '/admin', '/admin/login', '/orders', '/invoice/123', '/blog/samsung-display-dam-guide']) {
    assert.equal(isSpaRoute(p), true, p);
  }
  for (const p of ['/this-page-does-not-exist-xyz', '/wp-admin', '/unknown/route', '/invoice/', '/blog/some-unknown-guide']) {
    assert.equal(isSpaRoute(p), false, p);
  }
});

test('no-slash blog/policy URLs 301 to the slash form; unknown blog slug is a real 404', () => {
  for (const p of ['/blog', '/delivery-policy', '/warranty-policy', '/refund-policy', '/privacy-policy', '/terms', '/about', '/contact']) {
    assert.deepEqual(spaRouteResolution(p), { status: 301, location: `${p}/` }, p);
    assert.deepEqual(spaRouteResolution(`${p}/`), { status: 200 }, `${p}/`);
  }
  assert.deepEqual(
    spaRouteResolution('/blog/samsung-display-dam-guide'),
    { status: 301, location: '/blog/samsung-display-dam-guide/' },
  );
  assert.deepEqual(spaRouteResolution('/blog/samsung-display-dam-guide/'), { status: 200 });
  assert.deepEqual(spaRouteResolution('/blog/nonexistent-xyz'), { status: 404 });
  assert.deepEqual(spaRouteResolution('/blog/nonexistent-xyz/'), { status: 404 });
  assert.deepEqual(spaRouteResolution('/wishlist'), { status: 200 });
  // Trailing-slash duplicates of no-slash-canonical routes 301 to canonical.
  for (const p of ['/shop', '/request-quote', '/cart', '/wishlist']) {
    assert.deepEqual(spaRouteResolution(`${p}/`), { status: 301, location: p }, `${p}/`);
  }
  assert.deepEqual(spaRouteResolution('/this-page-does-not-exist-xyz'), { status: 404 });
});

test('index duplicates and uppercase known routes 301 to canonical; unknown stays 404', () => {
  assert.deepEqual(spaRouteResolution('/index.html'), { status: 301, location: '/' });
  assert.deepEqual(spaRouteResolution('/index'), { status: 301, location: '/' });
  assert.deepEqual(spaRouteResolution('/SHOP'), { status: 301, location: '/shop' });
  assert.deepEqual(spaRouteResolution('/About'), { status: 301, location: '/about/' });
  assert.deepEqual(spaRouteResolution('/BLOG/samsung-display-dam-guide/'), { status: 301, location: '/blog/samsung-display-dam-guide/' });
  assert.deepEqual(spaRouteResolution('/NOPE-XYZ'), { status: 404 });
  // Uppercase catalog/BN prefixes 301 to lowercase (they never match
  // Render's lowercase rewrites, so they land in the SPA catch-all).
  assert.deepEqual(spaRouteResolution('/PRODUCT/vivo-y21-display'), { status: 301, location: '/product/vivo-y21-display' });
  assert.deepEqual(spaRouteResolution('/CATEGORY/display'), { status: 301, location: '/category/display' });
  assert.deepEqual(spaRouteResolution('/Brand/Samsung/Display'), { status: 301, location: '/brand/samsung/display' });
  assert.deepEqual(spaRouteResolution('/MODEL/infinix-hot-50-pro-plus/'), { status: 301, location: '/model/infinix-hot-50-pro-plus' });
  assert.deepEqual(spaRouteResolution('/BN'), { status: 301, location: '/bn' });
  assert.deepEqual(spaRouteResolution('/BN/'), { status: 301, location: '/bn/' });
});

test('blog topic hubs resolve slash-canonical, unknown topic 404s', () => {
  assert.deepEqual(spaRouteResolution('/blog/topic/display-dam'), { status: 301, location: '/blog/topic/display-dam/' });
  assert.deepEqual(spaRouteResolution('/blog/topic/display-dam/'), { status: 200 });
  assert.deepEqual(spaRouteResolution('/blog/topic/nope/'), { status: 404 });
  assert.deepEqual(spaRouteResolution('/blog/crown-lcd-mane-ki-display-kena-guide/'), { status: 200 });
});
