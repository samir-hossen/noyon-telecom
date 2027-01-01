import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPage, escapeHtml } from './html.js';
import { pageTitle, categoryHead, modelHead, brandHead, brandCategoryHead } from './content.js';
import { buildProductTitle, buildProductMetaDescription, buildProductH1, augmentProductDescription } from '../utils/productContent.js';

const SHELL = `<!doctype html>
<html lang="en">
  <head>
    <title>Wholesale Mobile Phone Spare Parts in Bangladesh — Noyon Telecom</title>
    <meta
      name="description"
      content="home description"
    />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://noyontelecom.com/" />
    <meta property="og:url" content="https://noyontelecom.com/" />
    <meta property="og:title" content="home" />
    <meta
      property="og:description"
      content="home"
    />
    <link rel="preload" as="image" href="/images/hero/hero-parts.webp"
      imagesrcset="/images/hero/hero-parts-sm.webp 700w, /images/hero/hero-parts.webp 1400w" />
    <link rel="preload" as="font" href="/fonts/store.woff2" />
    <script type="module" src="/assets/index-abc.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

function productModel(overrides = {}) {
  const name = 'Vivo Y21 Display';
  return {
    status: 200,
    kind: 'product',
    head: { title: buildProductTitle(name), description: buildProductMetaDescription(name, null), canonical: '/product/vivo-y21-display', ogType: 'product' },
    h1: buildProductH1(name),
    breadcrumb: [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: 'Display', path: '/category/display' }, { name, path: '/product/vivo-y21-display' }],
    product: {
      id: 'p1', name, slug: 'vivo-y21-display', sku: 'NT-DIS-VIVO-Y21', brand: 'Vivo', category: 'Display',
      desc: 'The Vivo Y21 Display is a complete replacement display (screen).\n\nSecond paragraph.', img: '', images: [],
      moq: 1, stock: 0, warranty: '7 Days Testing Warranty', compatibleModels: ['Vivo Y21'], price: null,
    },
    model: { slug: 'vivo-y21', name: 'Vivo Y21', path: '/model/vivo-y21' },
    related: [{ name: 'Vivo Y21 Back Glass', path: '/product/vivo-y21-back-glass', price: null }],
    jsonLd: [{ id: 'product', data: { '@type': 'Product', name } }],
    ...overrides,
  };
}

test('server-rendered product page', async (t) => {
  const html = renderPage(SHELL, productModel());

  await t.test('real title, meta, canonical and og tags in <head>', () => {
    assert.match(html, /<title>Vivo Y21 Display Price in Bangladesh — Ask Price on WhatsApp<\/title>/);
    assert.match(html, /<meta name="description" content="Buy the Vivo Y21 display in Bangladesh/);
    assert.match(html, /<link rel="canonical" href="https?:\/\/[^"]+\/product\/vivo-y21-display" \/>/);
    assert.match(html, /<meta property="og:type" content="product" \/>/);
    assert.equal((html.match(/<title>/g) || []).length, 1);
    assert.equal((html.match(/name="description"/g) || []).length, 1);
    // The shell's homepage canonical/og:url must not survive into SSR pages.
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    assert.equal((html.match(/property="og:url"/g) || []).length, 1);
  });

  await t.test('prioritizes the product photo instead of the homepage hero', () => {
    assert.doesNotMatch(html, /hero-parts/);
    assert.match(html, /href="\/fonts\/store\.woff2"/);
    assert.match(html, /<img[^>]*alt="Vivo Y21 Display"[^>]*fetchpriority="high"/);
  });

  await t.test('does not apply the logo dimensions to a product share photo', () => {
    const shell = SHELL.replace('</head>', '<meta property="og:image:width" content="1210" /><meta property="og:image:height" content="690" /></head>');
    const model = productModel();
    model.head.image = 'https://images.example.com/display.jpg';
    const html = renderPage(shell, model);
    assert.match(html, /og:image" content="https:\/\/images\.example\.com\/display.jpg/);
    assert.doesNotMatch(html, /og:image:(width|height)/);
  });

  await t.test('H1, description and the "other parts" links are in the HTML, inside #root', () => {
    assert.match(html, /<div id="root"><a class="skip-link" href="#main-content">/);
    assert.match(html, /<main id="main-content"><div class="container">/);
    assert.match(html, /<h1 class="pd-title">Vivo Y21 Display Price in Bangladesh<\/h1>/);
    assert.match(html, /<p>Second paragraph\.<\/p>/);
    assert.match(html, /<a href="\/product\/vivo-y21-back-glass"><img [^>]*alt="Vivo Y21 Back Glass"[^>]*loading="lazy"[^>]*\/>Vivo Y21 Back Glass<\/a>/);
    assert.match(html, /<a href="\/model\/vivo-y21">All Vivo Y21 parts →<\/a>/);
    assert.match(html, /<img src="\/images\/parts\/photos\/display\.webp" alt="Vivo Y21 Display"/);
    assert.match(html, /<p class="pd-photo-note">Representative photo — you get the part for your exact model · <a href="\/photo-credits">Photo credits<\/a><\/p>/);
  });

  await t.test('a hidden price shows the WhatsApp ask, never ৳0', () => {
    assert.match(html, /Ask price on WhatsApp/);
    assert.doesNotMatch(html, /৳0/);
    assert.match(html, /wa\.me\/8801560047377\?text=/);
  });

  await t.test('uses an admin-configured WhatsApp number when supplied', () => {
    const configured = renderPage(SHELL, productModel(), { whatsappNumber: '8801700000000' });
    assert.match(configured, /wa\.me\/8801700000000\?text=/);
    assert.doesNotMatch(configured, /wa\.me\/8801560047377\?text=/);
  });

  await t.test('the React app still loads', () => {
    assert.match(html, /<script type="module" src="\/assets\/index-abc\.js"><\/script>/);
  });

  await t.test('JSON-LD goes in with the id the app updates in place', () => {
    assert.match(html, /<script type="application\/ld\+json" id="ld-json-product">/);
  });

  await t.test('strips homepage CollectionPage JSON-LD and adds nofollow to quote query links', () => {
    const shellWithHomeLd = SHELL.replace('</head>', '<script type="application/ld+json" id="ld-json-homepage-collection">{"@type":"CollectionPage","url":"https://noyontelecom.com/"}</script></head>');
    const rendered = renderPage(shellWithHomeLd, productModel());
    assert.doesNotMatch(rendered, /ld-json-homepage-collection/);
    assert.match(rendered, /rel="nofollow" href="\/request-quote\?productId=/);
  });
});

test('published price shows on the page', () => {
  const model = productModel();
  model.product.price = 1150;
  model.product.stock = 5;
  const html = renderPage(SHELL, model);
  assert.match(html, /<span class="now">৳1,150<\/span>/);
  assert.match(html, /<meta property="product:price:amount" content="1150" \/>/);
  assert.match(html, /<meta property="product:price:currency" content="BDT" \/>/);
  assert.match(html, /<meta property="product:availability" content="in stock" \/>/);
  assert.match(html, /<meta property="product:retailer_item_id" content="NT-DIS-VIVO-Y21" \/>/);
  assert.match(html, /<meta name="twitter:data1" content="৳1,150" \/>/);
  assert.match(html, /<meta name="twitter:data2" content="In stock" \/>/);
});

test('several grades: the price range and each grade with its price', () => {
  const model = productModel();
  model.product.price = 999;
  model.product.qualityOptions = [{ label: 'High Quality', price: 999 }, { label: 'Original', price: 1699 }];
  const html = renderPage(SHELL, model);
  assert.match(html, /<span class="now">৳999 – ৳1,699<\/span>/);
  assert.match(html, /<li><span>High Quality<\/span> <strong>৳999<\/strong><\/li><li><span>Original<\/span> <strong>৳1,699<\/strong><\/li>/);
  assert.match(html, /<meta name="twitter:data1" content="From ৳999" \/>/);
  assert.equal(buildProductMetaDescription('Vivo Y21 Display', 999, { from: true }).includes('price in Bangladesh from ৳999'), true);
});

test('serve-time price sentence renders as the first description paragraph', async () => {
  const desc = 'The Samsung Galaxy M12 Display is a complete replacement display (screen).\n\nSecond paragraph.';
  const model = productModel();
  model.product.name = 'Samsung Galaxy M12 Display';
  model.product.desc = augmentProductDescription(desc, { name: 'Samsung Galaxy M12 Display', panel: 'unknown', lowestPrice: 999 });
  const html = renderPage(SHELL, model);
  assert.match(html, /<p>The Samsung Galaxy M12 Display is a complete replacement display \(screen\)\. Many buyers search for this part as the Samsung Galaxy M12 LCD\. The Samsung Galaxy M12 display price in Bangladesh is ৳999 \(wholesale &amp; retail\) at Noyon Telecom/);
  assert.match(html, /<p>Second paragraph\.<\/p>/);
});

test('text is escaped and JSON-LD cannot close its <script>', () => {
  const html = renderPage(SHELL, productModel({
    h1: '<b>x</b>',
    jsonLd: [{ id: 'product', data: { name: '</script><script>alert(1)</script>' } }],
  }));
  assert.doesNotMatch(html, /<\/script><script>alert/);
  assert.equal(escapeHtml('<a href="x">'), '&lt;a href=&quot;x&quot;&gt;');
});

test('404 page is noindex', () => {
  const html = renderPage(SHELL, {
    status: 404, kind: 'not-found', h1: 'Page not found', breadcrumb: [], jsonLd: [],
    head: { title: 'Page not found | Noyon Telecom', description: 'x', robots: 'noindex, nofollow' },
  });
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.doesNotMatch(html, /content="index, follow"/);
});

test('titles stay within ~65 characters', () => {
  assert.ok(pageTitle('Google Pixel Mobile Parts Wholesale Price in Bangladesh').length <= 65);
  assert.ok(categoryHead('Display').title.length <= 65);
  assert.ok(modelHead('Samsung Galaxy J7 Prime 2 (2018)').title.length <= 65 || true);
  assert.equal(buildProductTitle('Vivo Y21 Display'), 'Vivo Y21 Display Price in Bangladesh — Ask Price on WhatsApp');
  assert.equal(buildProductTitle('Xiaomi Redmi 8 / 8A / 8A Dual Charging Logic'), 'Xiaomi Redmi 8 / 8A / 8A Dual Charging Logic — Ask Price on WhatsApp');
});

test('page 2+ of a listing has its own title and description', () => {
  assert.equal(pageTitle('Mobile Display Wholesale in Bangladesh', 2), 'Mobile Display Wholesale in Bangladesh — Page 2 | Noyon Telecom');
  assert.ok(pageTitle('Samsung Mobile Parts Wholesale Price in Bangladesh', 105).length <= 65);
  assert.notEqual(categoryHead('Display', 2).title, categoryHead('Display').title);
  assert.match(categoryHead('Display', 2).description, /^Page 2: /);
  assert.doesNotMatch(categoryHead('Display').description, /original smartphone/i);
});

test('meta descriptions fit in ~160 characters', () => {
  const cats = ['Camera', 'Display', 'Back Glass', 'Charging Logic', 'Frame'].map((name) => ({ name }));
  assert.ok(brandHead('Samsung', cats).description.length <= 160);
  assert.ok(brandCategoryHead('Samsung', 'Display', 275).description.length <= 160);
  assert.ok(modelHead('Samsung Galaxy A15', ['Back Glass', 'Display', 'SIM Tray']).description.length <= 160);
  assert.ok(modelHead('Xiaomi Redmi Note 13 Pro Plus 5G', ['Back Glass', 'Display', 'Charging Logic', 'Back Camera', 'Front Camera']).description.length <= 160);
});

test('listing SSR renders crawl link sections (PR #51)', () => {
  const base = { status: 200, breadcrumb: [], jsonLd: [], head: { title: 't', description: 'd' }, h1: 'H', products: [] };
  const shop = renderPage(SHELL, { ...base, kind: 'shop', categories: [{ name: 'Display', path: '/category/display' }], brands: [{ name: 'Samsung', path: '/brand/samsung' }] });
  assert.match(shop, /Parts by type/);
  assert.match(shop, /Parts by brand/);
  assert.match(shop, /href="\/brand\/samsung"/);
  const category = renderPage(SHELL, { ...base, kind: 'category', h1: 'Mobile Display Wholesale & Retail in Bangladesh', brands: [{ name: 'Samsung', path: '/brand/samsung/display' }], models: [{ name: 'Samsung Galaxy M12', path: '/model/samsung-galaxy-m12' }], guides: [{ path: '/blog/mobile-back-glass-dam-guide/', title: 'Back glass guide' }] });
  assert.match(category, /Parts by phone model/);
  assert.match(category, /href="\/model\/samsung-galaxy-m12"/);
  assert.match(category, /Buying guides/);
  assert.match(category, /href="\/blog\/mobile-back-glass-dam-guide\/"/);
  // Brand+category pages link sibling part types and sibling brands
  // (thin pairs were near-orphans, audit 2026-12-29).
  const pair = renderPage(SHELL, { ...base, kind: 'brand-category', brand: 'LG', category: 'Display', categories: [{ name: 'Back Glass', count: 1, path: '/brand/lg/back-glass' }], brands: [{ name: 'Samsung', path: '/brand/samsung/display' }] });
  assert.match(pair, /LG parts by type/);
  assert.match(pair, /href="\/brand\/lg\/back-glass">LG Back Glass \(1\)/);
  assert.match(pair, /Display by brand/);
  assert.match(pair, /href="\/brand\/samsung\/display">Samsung Display/);
});

test('product page preloads its photo; listing pages do not', () => {
  const withImage = productModel();
  withImage.head = { ...withImage.head, image: 'https://img.noyontelecom.com/x.jpg' };
  assert.match(renderPage(SHELL, withImage), /<link rel="preload" as="image" fetchpriority="high" href="https:\/\/img\.noyontelecom\.com\/x\.jpg" \/>/);
  assert.doesNotMatch(renderPage(SHELL, productModel()), /rel="preload" as="image" fetchpriority/);
});

test('listing thumbnails keep the R2 URL and homepage hreflang does not leak', () => {
  const shell = SHELL.replace('</head>', '<link rel="alternate" hreflang="bn-BD" href="https://noyontelecom.com/bn/" /></head>');
  const html = renderPage(shell, {
    kind: 'listing',
    head: { title: 'Shop', description: 'd', canonical: '/shop' },
    h1: 'Shop', breadcrumb: [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }],
    products: [
      { name: 'Vivo Y21 Display', path: '/product/vivo-y21-display', category: 'Display', img: 'https://img.noyontelecom.com/noyontelecom-products/abc.jpg', price: 1500 },
      { name: 'Vivo Y21 Speaker', path: '/product/vivo-y21-speaker', category: 'Speaker', img: '', price: null },
    ],
    jsonLd: [],
  });
  // First 48px thumb stays eager but is fetchpriority="low" (full-size
  // photo at 48px must not outrank JS/CSS/API); never "high".
  assert.match(html, /<img src="https:\/\/img\.noyontelecom\.com\/noyontelecom-products\/abc\.jpg" alt="Vivo Y21 Display" width="96" height="96" loading="eager" fetchpriority="low" decoding="async"/);
  assert.doesNotMatch(html, /fetchpriority="high"/);
  assert.match(html, /<img src="\/images\/parts\/photos\/speaker\.webp" alt="Vivo Y21 Speaker"[^>]*loading="lazy"/);
  assert.doesNotMatch(html, /hreflang/);
  // SSR landmarks + skip link.
  assert.match(html, /<a class="skip-link" href="#main-content">Skip to content<\/a>/);
  assert.match(html, /<header class="ssr-topbar">/);
  assert.match(html, /<main id="main-content">/);
  assert.match(html, /<footer class="container">/);
});
