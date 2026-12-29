import { Router } from 'express';
import { resolvePage, shopPage, contactPage, homePage, requestQuotePage, utilityPage, notFoundPage, spaRouteResolution, spaShellPage, categoryFromSlug, brandFromSlug } from '../seo/pages.js';
import { slugify } from '../utils/slug.js';
import { getShell, renderPage } from '../seo/html.js';
import { STOREFRONT_HEADERS } from '../config/storefront.js';
import { getWhatsappNumber } from '../utils/settings.js';
import { setPublicJsonCacheControl } from '../utils/cacheControl.js';

// Server-rendered catalog pages. On the live site, Render rewrite rules send
// noyontelecom.com/product/*, /category/*, /brand/* and /model/* here (see
// render.yaml), so Google and link previews get the real title, H1, text and
// JSON-LD without running JavaScript; the React app then loads on top.
export const seoHtmlRouter = Router();
// Graceful DB-down fallback: never a bare 500 for catalog pages. Serve a
// friendly 503 with WhatsApp ordering so visitors/search engines see a
// temporary state, not a broken site (Neon quota outage lesson, Dec 2026).
function dbDownFallback(req, res, err) {
  console.error('SEO page DB fallback:', req.path, err?.message || err);
  res.removeHeader('Content-Security-Policy');
  res.set('Cache-Control', 'no-store');
  res.set('Retry-After', '300');
  res.status(503).type('html').send('<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Noyon Telecom — সাময়িক সমস্যা</title></head><body style="font-family:sans-serif;background:#14161a;color:#fff;text-align:center;padding:3rem 1rem"><h1>Noyon Telecom</h1><p>সাময়িক কারিগরি সমস্যা হচ্ছে, শীঘ্রই ঠিক হয়ে যাবে। মোবাইল ডিসপ্লে ও স্পেয়ার পার্টস পাইকারি ও খুচরা অর্ডার করতে WhatsApp করুন।</p><p><a style="color:#4ade80;font-size:1.25rem" href="https://wa.me/8801560047377">WhatsApp: 01560-047377</a></p><p><a style="color:#93c5fd" href="/">হোমপেজ</a></p></body></html>');
}


// The global cors() middleware adds `Vary: Origin`, and Cloudflare refuses
// to cache responses that vary on Origin — every SEO page was cf-cache
// BYPASS (the s-maxage headers alone did not fix it), so every visitor and
// Googlebot hit went to the free-tier API. These pages are never fetched
// cross-origin by the SPA, so drop the Origin variation here and keep only
// Accept-Encoding. The /api/seo/page JSON router below keeps CORS (the SPA
// calls it cross-origin).
seoHtmlRouter.use((req, res, next) => {
  res.set('Vary', 'Accept-Encoding');
  // Public, edge-cached HTML is never fetched credentialed cross-origin;
  // the global cors() credentials:true header is meaningless here and
  // must not ride along on a response Cloudflare may serve to anyone.
  res.removeHeader('Access-Control-Allow-Credentials');
  next();
});

// Filter/search/sort query views (?search=, ?sort=, legacy ?category=/?brand=)
// canonicalize to the clean listing URL in the rendered head, but raw HTML
// carried no noindex, so crawlers could still index the query variant as a
// near-duplicate. Header signal + no-store; pagination (?page=) and tracking
// params stay indexable/canonicalized as before.
const FILTER_PARAMS = ['search', 'sort', 'category', 'brand', 'filter', 'price', 'minPrice', 'maxPrice'];
function applyFilterNoindex(req, res) {
  if (!FILTER_PARAMS.some((k) => req.query[k] !== undefined)) return false;
  res.set('X-Robots-Tag', 'noindex, follow');
  return true;
}


// Trailing-slash duplicates: /shop/, /product/<slug>/, /category/<slug>/
// served the same 200 page as the canonical no-slash URL (canonical tag
// pointed at no-slash, but crawlers still spent budget on both). 301 to
// the canonical form, preserving the query string. Static slash-canonical
// pages (/about/, /blog/...) never reach this router.
seoHtmlRouter.use((req, res, next) => {
  if (req.method === 'GET' && req.path.length > 1 && req.path.endsWith('/') && !req.path.startsWith('/spa/')) {
    const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?').slice(1).join('?')}` : '';
    res.set('Cache-Control', 'public, max-age=3600');
    return res.redirect(301, `${req.path.replace(/\/+$/, '')}${query}`);
  }
  return next();
});

seoHtmlRouter.get(['/product/:a', '/category/:a', '/category/:a/:b', '/brand/:a', '/brand/:a/:b', '/model/:a'], async (req, res, next) => {
  try {
    const model = await resolvePage(req.path, { page: req.query.page });
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('Cross-Origin-Embedder-Policy');
    res.set(STOREFRONT_HEADERS);
    if (model.status === 301) {
      res.set('Cache-Control', 'public, max-age=3600');
      return res.redirect(301, model.location);
    }
    const filtered = applyFilterNoindex(req, res);
    const html = renderPage(await getShell(), model, { whatsappNumber: await getWhatsappNumber() });
    // s-maxage: Cloudflare's default (Standard) cache level does not cache
    // HTML, so without an explicit edge TTL every product/category page was
    // cf-cache BYPASS and every visitor hit the free-tier API. s-maxage=900
    // matches the 15-minute in-process page-model cache (it was 3600, so an
    // admin price edit — which flushes only this origin — could leave the
    // old price on the edge for an hour); stale-while-revalidate is one
    // hour and stale-if-error still covers a cold start / deploy outage.
    res.set('Cache-Control', model.status === 200 && !filtered ? 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600, stale-if-error=86400' : 'no-store');
    res.status(model.status).type('html').send(html);
  } catch (err) {
    return dbDownFallback(req, res, err);
  }
});

// Deep catalog paths (/product/<slug>/extra, /brand/<b>/<c>/extra) matched
// no route above and fell through to the API's JSON 404 (audit
// 2026-12-28). They are page URLs, so answer with the HTML 404 page.
seoHtmlRouter.get(['/product/*', '/category/*', '/brand/*', '/model/*'], async (req, res, next) => {
  try {
    const model = notFoundPage();
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('Cross-Origin-Embedder-Policy');
    res.set(STOREFRONT_HEADERS);
    res.set('X-Robots-Tag', 'noindex');
    const html = renderPage(await getShell(), model, { whatsappNumber: await getWhatsappNumber() });
    res.set('Cache-Control', 'no-store');
    res.status(404).type('html').send(html);
  } catch (err) {
    next(err);
  }
});

// /shop, /contact and /home were served as the empty SPA shell (no H1, no
// content for Google). Server-render them here; the Render rewrite rules
// for /shop, /contact and / (documented in render.yaml) proxy these paths to
// /seo/shop, /seo/contact and /seo/home on this backend.
seoHtmlRouter.get(['/shop', '/contact', '/home', '/request-quote', '/cart', '/checkout', '/login', '/search'], async (req, res, next) => {
  try {
    // Legacy query-string catalog URLs (/shop?category=display,
    // /shop?brand=samsung, both together) 301 to the clean path form
    // (audit 2026-12-28). Only when nothing else is in the query — a
    // search/sort view keeps its parameters and the noindex header.
    if (req.path === '/shop' && (req.query.category || req.query.brand)
      && Object.keys(req.query).every((k) => ['category', 'brand', 'page'].includes(k))) {
      const category = req.query.category ? categoryFromSlug(slugify(String(req.query.category))) : null;
      const brand = req.query.brand ? brandFromSlug(slugify(String(req.query.brand))) : null;
      const target = category && brand ? `/brand/${slugify(brand)}/${slugify(category)}`
        : category ? `/category/${slugify(category)}`
          : brand ? `/brand/${slugify(brand)}` : null;
      if (target) {
        const page = /^[1-9]\d*$/.test(String(req.query.page || '')) && Number(req.query.page) > 1 ? `?page=${Number(req.query.page)}` : '';
        res.set('Cache-Control', 'public, max-age=3600');
        return res.redirect(301, `${target}${page}`);
      }
    }
    // Raw page value: shopPage validates it the same way category/brand
    // pagination does (malformed ?page=abc/0/-1/2.5 is a 404 everywhere,
    // not a duplicate page 1 — audit 2026-12-28).
    const page = req.query.page;
    const quoteHasQuery = req.path === '/request-quote' && Object.keys(req.query).length > 0;
    const filtered = applyFilterNoindex(req, res);
    const model = req.path === '/shop' ? await shopPage(page) : req.path === '/contact' ? contactPage() : req.path === '/request-quote' ? requestQuotePage({ noindex: quoteHasQuery }) : utilityPage(req.path) || await homePage();
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('Cross-Origin-Embedder-Policy');
    res.set(STOREFRONT_HEADERS);
    const html = renderPage(await getShell(), model, { whatsappNumber: await getWhatsappNumber() });
    res.set('Cache-Control', model.status === 200 && !quoteHasQuery && !filtered ? 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600, stale-if-error=86400' : 'no-store');
    res.status(model.status).type('html').send(html);
  } catch (err) {
    return dbDownFallback(req, res, err);
  }
});

// Render catch-all: /* rewrites here (as /seo/spa/*) instead of the bare
// app.html, so unknown URLs get a real 404 + noindex instead of a soft-404
// 200 homepage shell. Known SPA routes keep serving the shell with 200.
seoHtmlRouter.get('/spa/*', async (req, res, next) => {
  try {
    const path = req.path.replace(/^\/spa/, '') || '/';
    // No-slash blog/policy URLs 301 to their canonical slash form;
    // unknown blog slugs are a real 404 (seo/pages.js spaRouteResolution).
    const resolution = spaRouteResolution(path);
    if (resolution.status === 301) {
      const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?').slice(1).join('?')}` : '';
      res.set('Cache-Control', 'public, max-age=3600');
      return res.redirect(301, `${resolution.location}${query}`);
    }
    const model = resolution.status === 200 ? spaShellPage(path) : notFoundPage();
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('Cross-Origin-Embedder-Policy');
    res.set(STOREFRONT_HEADERS);
    if (model.status === 404) res.set('X-Robots-Tag', 'noindex');
    const html = renderPage(await getShell(), model, { whatsappNumber: await getWhatsappNumber() });
    res.set('Cache-Control', 'no-store');
    res.status(model.status).type('html').send(html);
  } catch (err) {
    next(err);
  }
});

// The same page text for the storefront (title, meta, H1, intro, FAQ,
// breadcrumb, brand/model links) — one source for both.
export const seoApiRouter = Router();

seoApiRouter.get('/page', async (req, res, next) => {
  try {
    const model = await resolvePage(String(req.query.path || ''), { page: req.query.page });
    setPublicJsonCacheControl(req, res, 'public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=86400');
    // Product lists come from the regular /api/products calls; this is just
    // the page's text and links.
    const page = { ...model };
    delete page.products;
    delete page.related;
    delete page.product;
    res.json(page);
  } catch (err) {
    next(err);
  }
});
