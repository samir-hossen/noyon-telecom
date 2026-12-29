// Server-rendered HTML for the catalog pages: the storefront's own built
// index.html (so the React app still loads and takes over), with the page's
// real <title>, meta description, canonical, Open Graph tags and JSON-LD in
// <head>, and readable content (H1, description, product links, FAQ) inside
// <div id="root">. Search engines and link previews get a complete page
// without running JavaScript.
import fs from 'node:fs';
import { createShellCache } from './shellCache.js';
import { WHATSAPP_NUMBER, priceRequestMessage } from './whatsapp.js';
import { absoluteUrl } from './pages.js';
import { partPhotoPath } from './partPhotos.js';
import { qualityNoticeLabels } from '../utils/qualityOptions.js';

const SITE_URL = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/$/, '');
const SHELL_TTL_MS = 60 * 1000;

const MINIMAL_SHELL = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Noyon Telecom</title>
    <meta name="description" content="" />
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

const getRemoteShell = createShellCache(async () => {
  const res = await fetch(`${SITE_URL}/index.html`, { signal: AbortSignal.timeout(5000), headers: { 'User-Agent': 'noyon-ssr/1.0' } });
  if (!res.ok) throw new Error(`shell HTTP ${res.status}`);
  const html = await res.text();
  if (!html.includes('<div id="root">')) throw new Error('shell has no #root');
  return html;
}, {
  ttlMs: SHELL_TTL_MS,
  onError: (err) => console.error('SSR: could not load the storefront shell:', err.message),
});

// Refresh the built shell in the background after a minute. Visitors keep
// receiving the last good HTML without waiting for an extra storefront fetch.
export async function getShell() {
  if (process.env.SSR_SHELL_FILE) {
    try {
      return fs.readFileSync(process.env.SSR_SHELL_FILE, 'utf8');
    } catch {
      return MINIMAL_SHELL;
    }
  }
  return (await getRemoteShell()) || MINIMAL_SHELL;
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// JSON-LD inside <script>: "<" escaped so text can never close the tag.
function jsonLdTag(block) {
  return `<script type="application/ld+json" id="ld-json-${escapeHtml(block.id)}">${JSON.stringify(block.data).replace(/</g, '\\u003c')}</script>`;
}

function setMeta(html, attr, name, content) {
  const tag = `<meta ${attr}="${name}" content="${escapeHtml(content)}" />`;
  const re = new RegExp(`<meta\\s+${attr}="${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+content="[^"]*"\\s*\\/?>`, 'i');
  return re.test(html) ? html.replace(re, () => tag) : html.replace('</head>', () => `    ${tag}\n  </head>`);
}

function formatTaka(n) {
  return `৳${Math.round(Number(n) || 0).toLocaleString('en-US')}`;
}

function breadcrumbHtml(crumbs) {
  return `<nav class="breadcrumb-trail" aria-label="Breadcrumb">${crumbs
    .map((c, i) => (i === crumbs.length - 1 ? `<span aria-current="page">${escapeHtml(c.name)}</span>` : `<a href="${escapeHtml(c.path)}">${escapeHtml(c.name)}</a>`))
    .join(' <span>/</span> ')}</nav>`;
}

function paragraphs(text) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('\n');
}

function faqHtml(faq) {
  if (!faq?.length) return '';
  return `<section class="form-panel wide" style="margin-top:28px"><h2>Frequently asked questions</h2>${faq
    .map((f) => `<details><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`)
    .join('')}</section>`;
}

function productListHtml(products, { priorityFirst = true } = {}) {
  // Thumbnail beside each listing link: Google Images and no-JS visitors
  // get the product photo, not just text. The src is the product's own
  // R2 URL unchanged (immutable-cached, ~13-100 KB JPEGs; Cloudflare
  // image resizing is not enabled on the img zone, so a /cdn-cgi/image/
  // rewrite would 404 every photo). Lazy + async + fixed box so the
  // list never blocks first paint or shifts layout; imageless products
  // use the representative part WebP, same as the product page.
  return `<ul class="ssr-product-list">${products
    .map((p, i) => {
      const img = p.img && !p.img.startsWith('/images/placeholders/') ? p.img : partPhotoPath(p.category, p.name);
      const first = priorityFirst && i === 0;
      const loading = first ? 'eager' : 'lazy';
      // No fetchpriority="high" on a 48px listing thumb (audit
      // 2026-12-28): it competed with the real LCP element. First thumb
      // stays eager, the rest lazy — and every thumb is explicitly
      // fetchpriority="low": these are full-size product photos shown at
      // 48px (24 of them on /shop measured ~850 KB), so they must never
      // outrank the JS/CSS/API requests that make the page usable. The
      // same URL is reused by the React card, so it is not downloaded
      // twice; a resized variant would be.
      return `<li><a href="${escapeHtml(p.path)}"><img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" width="96" height="96" loading="${loading}" fetchpriority="low" decoding="async" style="width:48px;height:48px;object-fit:cover;vertical-align:middle;border-radius:8px;margin-right:10px" />${escapeHtml(p.name)}</a>${p.price ? ` — ${formatTaka(p.price)}` : ''}</li>`;
    })
    .join('')}</ul>`;
}

function paginationHtml(model) {
  if (!model.totalPages || model.totalPages <= 1) return '';
  const links = [];
  if (model.page > 1) links.push(`<a rel="prev" href="${escapeHtml(model.page === 2 ? model.basePath : `${model.basePath}?page=${model.page - 1}`)}">← Previous</a>`);
  links.push(`<span>Page ${model.page} of ${model.totalPages}</span>`);
  const jumps = [...new Set([1, 10, 20, 50, 100, model.totalPages])].filter((n) => n >= 1 && n <= model.totalPages && Math.abs(n - model.page) > 1);
  for (const n of jumps) links.push(`<a href="${escapeHtml(n === 1 ? model.basePath : `${model.basePath}?page=${n}`)}">${n}</a>`);
  if (model.page < model.totalPages) links.push(`<a rel="next" href="${escapeHtml(`${model.basePath}?page=${model.page + 1}`)}">Next →</a>`);
  return `<nav class="pagination">${links.join(' ')}</nav>`;
}

function productBody(model, whatsappNumber = WHATSAPP_NUMBER) {
  const p = model.product;
  const img = p.images[0] || partPhotoPath(p.category, p.name, p.slug);
  const photoNote = p.images[0] ? '' : '<p class="pd-photo-note">Representative photo — you get the part for your exact model · <a href="/photo-credits">Photo credits</a></p>';
  const wa = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(priceRequestMessage({ ...p, url: absoluteUrl(model.head.canonical) }))}`;
  const specs = [
    p.sku && `<div><span>SKU</span><strong>${escapeHtml(p.sku)}</strong></div>`,
    p.brand && `<div><span>Brand</span><strong>${escapeHtml(p.brand)}</strong></div>`,
    `<div><span>MOQ</span><strong>${p.moq} ${p.moq === 1 ? 'unit' : 'units'}</strong></div>`,
    p.warranty && `<div><span>Warranty</span><strong>${escapeHtml(p.warranty)}</strong></div>`,
  ].filter(Boolean).join('');
  // Several grades (High Quality / Original …): the range, then each grade's price.
  const grades = p.qualityOptions || [];
  const priceHtml = grades.length > 1
    ? `<span class="now">${formatTaka(grades[0].price)} – ${formatTaka(grades[grades.length - 1].price)}</span>`
    : p.price
      ? `<span class="now">${formatTaka(p.price)}</span>`
      : `<a class="now pd-price-request pd-price-ask" href="${escapeHtml(wa)}">Ask price on WhatsApp</a>`;
  const gradeList = grades.length
    ? `<ul class="pd-grade-list">${grades.map((g) => `<li><span>${escapeHtml(g.label)}</span> <strong>${formatTaka(g.price)}</strong></li>`).join('')}</ul>`
    : '';
  const noticeLabels = qualityNoticeLabels(p);
  const qualityNotice = noticeLabels.length
    ? `<p class="pd-quality-notice">কয়েকটা quality-তে পাওয়া যায় (${noticeLabels.map(escapeHtml).join(', ')}) — বাকি quality-র দাম <a href="${escapeHtml(wa)}">WhatsApp-এ জানুন</a>. Available in several qualities — ask on WhatsApp for the other quality prices.</p>`
    : '';
  const related = model.related?.length
    ? `<section class="section"><h2>${escapeHtml(model.relatedHeading || `Other parts for ${model.model?.name || 'this model'}`)}</h2>${productListHtml(model.related, { priorityFirst: false })}${model.model && !model.relatedHeading ? `<p><a href="${escapeHtml(model.model.path)}">All ${escapeHtml(model.model.name)} parts →</a></p>` : ''}</section>`
    : '';
  // Buying guides for this product's category (AI visibility) + a quotable
  // "where to buy in Dhaka" line — both render-time, no DB change.
  const guides = model.guides?.length ? model.guides : (model.guide?.path ? [model.guide] : []);
  const guide = guides.length
    ? `<section class="section pd-guide"><h2>Buying guides</h2><p>Not sure which one to buy? Read our guides:</p><ul>${guides.map((g) => `<li><a href="${escapeHtml(g.path)}">${escapeHtml(g.title)}</a></li>`).join('')}</ul></section>`
    : '';
  const shopLine = `<p class="pd-shop">Available wholesale & retail at our shop — <a href="/contact/">Gulistan Shopping Complex, Dhaka</a> · <a href="https://wa.me/8801560047377">WhatsApp 01560-047377</a></p>`;
  return `<div class="container">
${breadcrumbHtml(model.breadcrumb)}
<div class="pd-grid">
<div><div class="pd-img"><img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" width="600" height="600" fetchpriority="high" /></div>${photoNote}</div>
<div>
<p class="pd-cat"><a href="/category/${escapeHtml(p.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">${escapeHtml(p.category)}</a></p>
<h1 class="pd-title">${escapeHtml(model.h1 || p.name)}</h1>
<div class="pd-price">${priceHtml}</div>
${gradeList}
${qualityNotice}
<div class="pd-action-row"><a class="btn pd-whatsapp-btn" href="${escapeHtml(wa)}">💬 WhatsApp</a> <a class="btn btn-outline" rel="nofollow" href="/request-quote?productId=${encodeURIComponent(p.id)}&amp;name=${encodeURIComponent(p.name)}">📋 Request Quote</a></div>
<div class="pd-specs">${specs}</div>
</div>
</div>
<section class="pd-details"><h2>Description</h2>
<div class="pd-desc">${paragraphs(p.desc)}</div>
${p.compatibleModels.length ? `<div class="pd-compat"><span class="pd-compat-label">Compatibility</span> ${escapeHtml(p.compatibleModels.join(', '))}</div>` : ''}
</section>
${shopLine}
${related}
${guide}
${faqHtml(model.faq)}
</div>`;
}

function listingBody(model) {
  const links = [];
  if (model.kind === 'shop' && model.categories?.length) {
    links.push(`<section><h2>Parts by type</h2><ul class="ssr-link-list">${model.categories.map((c) => `<li><a href="${escapeHtml(c.path)}">${escapeHtml(c.name)}</a></li>`).join('')}</ul></section>`);
  }
  if (model.kind === 'shop' && model.brands?.length) {
    links.push(`<section><h2>Parts by brand</h2><ul class="ssr-link-list">${model.brands.map((b) => `<li><a href="${escapeHtml(b.path)}">${escapeHtml(b.name)}</a></li>`).join('')}</ul></section>`);
  }
  if (model.kind === 'category' && model.brands?.length) {
    links.push(`<section><h2>${escapeHtml(model.h1.replace(/ — Wholesale.*$/, '').replace(/ Wholesale.*$/, ''))} by brand</h2><ul class="ssr-link-list">${model.brands.map((b) => `<li><a href="${escapeHtml(b.path)}">${escapeHtml(b.name)}</a></li>`).join('')}</ul></section>`);
  }
  if (model.kind === 'category' && model.categories?.length) {
    links.push(`<section><h2>Parts by type</h2><ul class="ssr-link-list">${model.categories.map((c) => `<li><a href="${escapeHtml(c.path)}">${escapeHtml(c.name)}</a></li>`).join('')}</ul></section>`);
  }
  if (model.kind === 'brand' && model.categories?.length) {
    links.push(`<section><h2>Parts by type</h2><ul class="ssr-link-list">${model.categories.map((c) => `<li><a href="${escapeHtml(c.path)}">${escapeHtml(c.name)} (${c.count})</a></li>`).join('')}</ul></section>`);
  }
  if (model.kind === 'brand-category' && model.categories?.length) {
    links.push(`<section><h2>${escapeHtml(model.brand || '')} parts by type</h2><ul class="ssr-link-list">${model.categories.map((c) => `<li><a href="${escapeHtml(c.path)}">${escapeHtml(model.brand || '')} ${escapeHtml(c.name)} (${c.count})</a></li>`).join('')}</ul></section>`);
  }
  if (model.kind === 'brand-category' && model.brands?.length) {
    links.push(`<section><h2>${escapeHtml(model.category || '')} by brand</h2><ul class="ssr-link-list">${model.brands.map((b) => `<li><a href="${escapeHtml(b.path)}">${escapeHtml(b.name)} ${escapeHtml(model.category || '')}</a></li>`).join('')}</ul></section>`);
  }
  if (model.sections?.length) {
    links.push(`<section><h2>${escapeHtml(model.model?.name || '')} parts by type — prices</h2><ul class="ssr-link-list">${model.sections.map((st) => `<li><a href="${escapeHtml(st.categoryPath)}">${escapeHtml(st.category)}</a> — ${st.count} listed${st.minPrice ? `, from ${formatTaka(st.minPrice)}${st.maxPrice > st.minPrice ? ` to ${formatTaka(st.maxPrice)}` : ''}` : ''}${st.brandCategoryPath ? ` · <a href="${escapeHtml(st.brandCategoryPath)}">all ${escapeHtml(model.model?.brand || '')} ${escapeHtml(st.category)}</a>` : ''}</li>`).join('')}</ul></section>`);
  }
  if (model.guides?.length) {
    links.push(`<section><h2>Buying guides</h2><ul class="ssr-link-list">${model.guides.map((g) => `<li><a href="${escapeHtml(g.path)}">${escapeHtml(g.title)}</a></li>`).join('')}</ul></section>`);
  }
  if (model.popular?.length) {
    links.push(`<section><h2>${escapeHtml(model.popularHeading || 'Popular display prices in Bangladesh')}</h2><ul class="ssr-link-list">${model.popular.map((m) => `<li><a href="${escapeHtml(m.path)}">${escapeHtml(m.name)}</a></li>`).join('')}</ul></section>`);
  }
  if (model.models?.length) {
    links.push(`<section><h2>Parts by phone model</h2><ul class="ssr-link-list">${model.models.map((m) => `<li><a href="${escapeHtml(m.path)}">${escapeHtml(m.name)}</a></li>`).join('')}</ul></section>`);
  }
  return `<div class="container">
${breadcrumbHtml(model.breadcrumb)}
<div class="page-header"><h1 class="page-title">${escapeHtml(model.h1)}</h1>${model.intro ? `<p>${escapeHtml(model.intro)}</p>` : ''}</div>
${productListHtml(model.products || [])}
${paginationHtml(model)}
${links.join('\n')}
${faqHtml(model.faq)}
</div>`;
}

function homeBody(model) {
  const brandLinks = (model.brands || []).map((b) => `<li><a href="${escapeHtml(b.path)}">${escapeHtml(b.name)}</a></li>`).join('');
  const categoryLinks = (model.categories || []).map((c) => `<li><a href="${escapeHtml(c.path)}">${escapeHtml(c.name)}</a></li>`).join('');
  return `<div class="container">
<div class="page-header"><h1 class="page-title">${escapeHtml(model.h1)}</h1>${model.intro ? `<p>${escapeHtml(model.intro)}</p>` : ''}</div>
<section><h2>Wholesale & retail mobile phone spare parts in Bangladesh</h2><p>Noyon Telecom supplies retail customers, repair shops, service centres and dealers with mobile phone spare parts for popular Apple, Samsung, Xiaomi, Oppo, Vivo, Realme, Tecno and Infinix models. Find the exact part by brand, phone model or part type and request a dealer quote directly from the product page.</p></section>
<section><h2>Most popular spare parts</h2>${productListHtml(model.products || [])}<p><a href="/shop">Browse all parts →</a></p></section>
${model.popular?.length ? `<section><h2>Popular display prices in Bangladesh</h2><ul class="ssr-link-list">${model.popular.map((m) => `<li><a href="${escapeHtml(m.path)}">${escapeHtml(m.name)}</a></li>`).join('')}</ul></section>` : ''}
<section><h2>Parts by type</h2><ul class="ssr-link-list">${categoryLinks}</ul></section>
<section><h2>Parts for leading phone brands</h2><p>Use a brand page to reach its available models and every compatible part faster.</p><ul class="ssr-link-list">${brandLinks}</ul></section>
${model.guides?.length ? `<section><h2>Buying guides</h2><ul class="ssr-link-list">${model.guides.map((g) => `<li><a href="${escapeHtml(g.path)}">${escapeHtml(g.title)}</a></li>`).join('')}</ul><p><a href="/blog/">সব গাইড দেখুন →</a></p></section>` : ''}
<section><h2>Retail vs wholesale — which price applies?</h2><table style="width:100%;border-collapse:collapse;line-height:1.6"><thead><tr><th scope="col" style="text-align:left;border-bottom:1px solid #e5ddd8;padding:6px 8px"></th><th scope="col" style="text-align:left;border-bottom:1px solid #e5ddd8;padding:6px 8px">Retail (খুচরা)</th><th scope="col" style="text-align:left;border-bottom:1px solid #e5ddd8;padding:6px 8px">Wholesale (পাইকারি)</th></tr></thead><tbody><tr><th scope="row" style="text-align:left;border-bottom:1px solid #e5ddd8;padding:6px 8px">Who</th><td style="border-bottom:1px solid #e5ddd8;padding:6px 8px">Individual customers</td><td style="border-bottom:1px solid #e5ddd8;padding:6px 8px">Repair shops, service centres and dealers</td></tr><tr><th scope="row" style="text-align:left;border-bottom:1px solid #e5ddd8;padding:6px 8px">Quantity</th><td style="border-bottom:1px solid #e5ddd8;padding:6px 8px">From 1 piece on most parts</td><td style="border-bottom:1px solid #e5ddd8;padding:6px 8px">Bulk quantities</td></tr><tr><th scope="row" style="text-align:left;border-bottom:1px solid #e5ddd8;padding:6px 8px">Price</th><td style="border-bottom:1px solid #e5ddd8;padding:6px 8px">The price shown on the product page</td><td style="border-bottom:1px solid #e5ddd8;padding:6px 8px">Wholesale/bulk rate via dealer account, quote request or WhatsApp</td></tr><tr><th scope="row" style="text-align:left;padding:6px 8px">Order</th><td style="padding:6px 8px">Order online, cash on delivery available</td><td style="padding:6px 8px">Send your parts list for one combined quotation</td></tr></tbody></table></section>
<section><h2>Built for repair businesses</h2><p>Products are checked before dispatch, with delivery across Bangladesh and support for bulk requirements. New dealers can create an account or contact us before ordering.</p><ul class="ssr-link-list"><li><a href="/register">Become a dealer</a></li><li><a href="/delivery-policy/">Delivery information</a></li><li><a href="/warranty-policy/">Warranty policy</a></li><li><a href="/contact/">Contact Noyon Telecom</a></li></ul></section>
</div>`;
}

function contactBody() {
  return `<div class="container">
${breadcrumbHtml([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact/' }])}
<div class="page-header"><h1 class="page-title">Contact Noyon Telecom</h1><p>Wholesale & retail mobile phone spare parts — visit the shop, call, or message us on WhatsApp. Single pieces available for retail customers.</p></div>
<div class="pd-specs">
<div><span>Address</span><strong>4/181 (5th Floor), Gulistan Shopping Complex, 2 B.B Avenue, Gulistan, Dhaka 1000, Bangladesh</strong></div>
<div><span>Phone / Hotline</span><strong><a href="tel:+8801560047377">01560-047377</a></strong></div>
<div><span>WhatsApp</span><strong><a href="https://wa.me/8801560047377">Chat on WhatsApp — 01560-047377</a></strong></div>
<div><span>Delivery</span><strong>Delivery ৳100 inside Dhaka, ৳120 outside Dhaka, in 2–3 business days. Cash on delivery available.</strong></div>
<div><span>Warranty</span><strong>Every part pre-tested before dispatch, 7-day testing warranty.</strong></div>
<div><span>Hours</span><strong>Saturday – Thursday, 09:00 – 20:00 (Friday closed)</strong></div>
<div><span>Website</span><strong><a href="https://noyontelecom.com/">noyontelecom.com</a></strong></div>
</div>
<p><a class="btn" href="/request-quote">Request a Quote →</a></p>
</div>`;
}

function requestQuoteBody(model) {
  return `<div class="container">
${breadcrumbHtml(model.breadcrumb)}
<div class="page-header"><h1 class="page-title">${escapeHtml(model.h1)}</h1><p>${escapeHtml(model.intro)}</p></div>
<section><h2>Wholesale & bulk quotation</h2><p>Repair shops, dealers and service centres: send your parts list with models and quantities using the form below, or message it on <a href="https://wa.me/8801560047377">WhatsApp (01560-047377)</a> for today's wholesale price. Retail customers can order a single piece directly from any product page at the price shown — cash on delivery available, delivery across Bangladesh in 2–3 business days (৳100 inside Dhaka, ৳120 outside), every part pre-tested with a 7-day testing warranty.</p>
<p><a class="btn" href="https://wa.me/8801560047377">💬 WhatsApp us your list</a> <a class="btn btn-outline" href="/shop">Browse parts</a> <a class="btn btn-outline" href="/contact/">Contact & address</a></p></section>
${faqHtml(model.faq)}
</div>`;
}

function utilityBody(model) {
  return `<div class="container">
${breadcrumbHtml(model.breadcrumb)}
<div class="page-header"><h1 class="page-title">${escapeHtml(model.h1)}</h1><p>${escapeHtml(model.intro || '')}</p></div>
<p><a class="btn" href="/shop">Browse all parts</a> <a class="btn btn-outline" href="/category/display">Mobile displays</a> <a class="btn btn-outline" href="https://wa.me/8801560047377">WhatsApp 01560-047377</a></p>
</div>`;
}

function notFoundBody() {
  return `<div class="container">
<div class="empty-state"><h1>404 — Page not found</h1><p>এই পেজটা পাওয়া যায়নি। The page you are looking for does not exist or may have moved.</p>
<p><a class="btn" href="/shop">Browse all parts</a> <a class="btn btn-outline" href="/category/display">Mobile displays</a> <a class="btn btn-outline" href="/blog/">Buying guides</a> <a class="btn btn-outline" href="/contact/">Contact</a></p>
<p>Wholesale &amp; retail mobile phone spare parts — Noyon Telecom, Gulistan, Dhaka · <a href="https://wa.me/8801560047377">WhatsApp 01560-047377</a></p></div>
</div>`;
}

export function renderPage(shell, model, { whatsappNumber = WHATSAPP_NUMBER } = {}) {
  const { head } = model;
  // The shared shell preloads the homepage hero, which catalog pages do not use.
  let html = shell.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bhref="\/images\/hero\/hero-parts\.webp")[^>]*>\s*/i, '');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(head.title)}</title>`);
  html = setMeta(html, 'name', 'description', head.description);
  html = setMeta(html, 'property', 'og:title', head.title);
  html = setMeta(html, 'property', 'og:description', head.description);
  html = setMeta(html, 'property', 'og:type', head.ogType || 'website');
  html = setMeta(html, 'name', 'twitter:title', head.title);
  html = setMeta(html, 'name', 'twitter:description', head.description);
  if (head.image) {
    html = setMeta(html, 'property', 'og:image', head.image);
    html = setMeta(html, 'name', 'twitter:image', head.image);
    // The shared shell's dimensions describe the logo, not this photo.
    html = html.replace(/<meta\b(?=[^>]*property="og:image:(?:width|height)")[^>]*>\s*/gi, '');
  }
  if (model.kind === 'product' && model.product) {
    const product = model.product;
    const grades = product.qualityOptions || [];
    const lowestPrice = grades.length ? grades[0]?.price : product.price;
    html = setMeta(html, 'property', 'og:image:alt', product.name);
    if (product.sku) html = setMeta(html, 'property', 'product:retailer_item_id', product.sku);
    html = setMeta(html, 'name', 'twitter:label2', 'Availability');
    html = setMeta(html, 'name', 'twitter:data2', product.stock > 0 ? 'In stock' : 'Ask for stock');
    if (product.stock > 0) html = setMeta(html, 'property', 'product:availability', 'in stock');
    if (lowestPrice) {
      html = setMeta(html, 'property', 'product:price:amount', Number(lowestPrice));
      html = setMeta(html, 'property', 'product:price:currency', 'BDT');
      html = setMeta(html, 'name', 'twitter:label1', 'Price');
      html = setMeta(html, 'name', 'twitter:data1', grades.length > 1 ? `From ${formatTaka(lowestPrice)}` : formatTaka(lowestPrice));
    }
  }
  // The shell (dist/index.html) now carries the homepage canonical + og:url
  // and homepage CollectionPage schema because Render serves it as-is at the
  // domain root. Strip those before injecting this page's own, or SSR pages
  // would ship two canonicals or leak the homepage's CollectionPage block.
  html = html.replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '');
  // Homepage hreflang alternates (en / bn-BD / x-default) describe only
  // "/" and "/bn/" — never leak them onto catalog pages.
  html = html.replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+property="og:url"[^>]*>\s*/gi, '');
  html = html.replace(/<script\s+type="application\/ld\+json"\s+id="ld-json-homepage-(?:collection|faq)"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
  const extra = [];
  if (head.canonical) {
    extra.push(`<link rel="canonical" href="${escapeHtml(absoluteUrl(head.canonical))}" />`);
    extra.push(`<meta property="og:url" content="${escapeHtml(absoluteUrl(head.canonical))}" />`);
  }
  if (head.robots) extra.push(`<meta name="robots" content="${escapeHtml(head.robots)}" />`);
  // Product photo is the LCP element but sits deep in <body>; preload it
  // from <head> (same URL the SSR <img fetchpriority=high> uses) so the
  // browser starts it before parsing the page body.
  if (model.kind === 'product' && head.image) {
    extra.push(`<link rel="preload" as="image" fetchpriority="high" href="${escapeHtml(head.image)}" />`);
  }
  for (const block of model.jsonLd || []) extra.push(jsonLdTag(block));
  html = html.replace(/<meta name="robots" content="[^"]*" \/>\n?/i, ''); // the page's own robots tag (if any) replaces the default
  html = html.replace('</head>', () => `    ${extra.join('\n    ')}\n  </head>`);
  const inner = model.kind === 'product' ? productBody(model, whatsappNumber) : model.kind === 'home' ? homeBody(model) : model.kind === 'contact' ? contactBody() : model.kind === 'request-quote' ? requestQuoteBody(model) : model.kind === 'not-found' ? notFoundBody() : model.kind === 'utility' ? utilityBody(model) : listingBody(model);
  // Landmarks + skip link for the no-JS/crawler render (audit
  // 2026-12-28): the React app renders its own header/main/footer with
  // the same skip-link target when it mounts and replaces #root.
  const body = `<a class="skip-link" href="#main-content">Skip to content</a><header class="ssr-topbar"><a href="/">Noyon Telecom</a><nav aria-label="Main navigation"><a href="/shop">Shop</a> · <a href="/category/display">Displays</a> · <a href="/blog/">Guides</a> · <a href="/contact/">Contact</a></nav><a class="ssr-phone" href="tel:+8801560047377">01560-047377</a></header><main id="main-content">${inner}</main><footer class="container"><p>Noyon Telecom — wholesale &amp; retail (পাইকারি ও খুচরা) mobile phone spare parts, 4/181 (5th Floor), Gulistan Shopping Complex, 2 B.B Avenue, Gulistan, Dhaka 1000 · <a href="tel:+8801560047377">01560-047377</a> · Sat–Thu 09:00–20:00</p><p><a href="/shop">Shop all parts</a> · <a href="/request-quote">Request a quote</a> · <a href="/delivery-policy/">Delivery</a> · <a href="/warranty-policy/">Warranty</a> · <a href="/contact/">Contact</a></p></footer>`;
  // The shell's #root now carries the static homepage SEO content between
  // <!--ssr-root--> markers (frontend/index.html) instead of being empty,
  // because Render's static hosting never applies a "/" rewrite, so the
  // homepage is served as the shell itself. Swap that marked block for
  // this page's body; fall back to the old empty-#root replace for shells
  // without the markers (e.g. the minimal fallback shell).
  const marked = html.replace(/<!--ssr-root-->[\s\S]*?<!--\/ssr-root-->/, () => body);
  return marked !== html ? marked : html.replace(/<div id="root">\s*<\/div>/, () => `<div id="root">${body}</div>`);
}
