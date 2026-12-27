import { it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { JSDOM } from 'jsdom';

it('builds readable canonical policy pages and guide links without a catalog server', () => {
  const directory = mkdtempSync(join(tmpdir(), 'noyon-static-seo-'));
  try {
    mkdirSync(join(directory, 'dist'));
    writeFileSync(join(directory, 'dist/index.html'), '<!doctype html><html><head><title>Home</title><link rel="preload" as="image" href="/hero.webp"></head><body><div id="root"></div></body></html>');
    execFileSync(process.execPath, [resolve('scripts/generateStaticSeo.mjs')], { cwd: directory });
    const pages = ['delivery-policy', 'warranty-policy', 'refund-policy', 'privacy-policy', 'terms'];
    for (const slug of pages) {
      const html = readFileSync(join(directory, `dist/${slug}/index.html`), 'utf8');
      const doc = new JSDOM(html).window.document;
      expect(doc.querySelectorAll('h1')).toHaveLength(1);
      expect(doc.querySelectorAll('h2').length).toBeGreaterThanOrEqual(6);
      expect(doc.querySelector('#root').textContent.length).toBeGreaterThan(700);
      expect(doc.title).not.toBe('Home');
      expect(doc.querySelector('link[rel="canonical"]').href).toBe(`https://noyontelecom.com/${slug}/`);
      expect(doc.querySelector('link[rel="preload"][as="image"]')).toBeNull();
      expect(JSON.parse(doc.querySelector('script[data-static-seo]').textContent).url).toBe(`https://noyontelecom.com/${slug}/`);
      expect(doc.querySelector('a[href="/contact/"]')).not.toBeNull();
      expect(html).not.toMatch(/\{\{|undefined|\[\[ EDIT/);
    }
    const article = new JSDOM(readFileSync(join(directory, 'dist/blog/charging-logic-board-kenar-guide/index.html'), 'utf8')).window.document;
    expect(article.querySelector('header a[href="/about/"]').textContent).toBe('Noyon Telecom');
    expect(article.querySelector('article a[href="/category/charging-logic"]')).not.toBeNull();
    expect(article.querySelector('time').getAttribute('datetime')).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    // The live shell's #root holds the homepage SSR content between
    // <!--ssr-root--> markers — a static page must still get its own body,
    // not the homepage body (regression: the old empty-root replace
    // silently matched nothing once the markers existed).
    writeFileSync(join(directory, 'dist/index.html'), '<!doctype html><html><head><title>Home</title></head><body><div id="root"><!--ssr-root--><div class="container"><h1>Homepage SSR</h1></div><!--/ssr-root--></div></body></html>');
    execFileSync(process.execPath, [resolve('scripts/generateStaticSeo.mjs')], { cwd: directory });
    const priceGuide = new JSDOM(readFileSync(join(directory, 'dist/blog/iphone-samsung-display-dam-guide/index.html'), 'utf8')).window.document;
    expect(priceGuide.querySelector('h1').textContent).toContain('iPhone ও Samsung ডিসপ্লের পাইকারি ও খুচরা দাম');
    expect(priceGuide.querySelector('article a[href="https://noyontelecom.com/product/iphone-16-pro-display"]')).not.toBeNull();
    expect(priceGuide.querySelector('article a[href="/brand/apple"]')).not.toBeNull();
    expect(priceGuide.querySelector('article a[href="/brand/samsung/display"]')).not.toBeNull();
    expect(priceGuide.querySelector('#root').textContent).not.toContain('Homepage SSR');
    expect(priceGuide.querySelector('#root').textContent).toContain('৳11,299');

    const faqGuide = new JSDOM(readFileSync(join(directory, 'dist/blog/bangladeshe-mobile-display-parts-kothay-kinben/index.html'), 'utf8')).window.document;
    const faqSchemas = [...faqGuide.querySelectorAll('script[data-static-seo]')].map((s) => JSON.parse(s.textContent));
    expect(faqSchemas.some((s) => s['@type'] === 'FAQPage' && s.mainEntity.length >= 5)).toBe(true);
    expect(faqSchemas.some((s) => s['@type'] === 'BlogPosting' && s.mainEntityOfPage?.speakable?.cssSelector?.includes('.page-title'))).toBe(true);

    // Homepage: dist/index.html carries the homepage canonical + og:url
    // (Render serves it as-is at /), while dist/app.html keeps the bare
    // shell for the SPA catch-all so other routes don't inherit it.
    const home = readFileSync(join(directory, 'dist/index.html'), 'utf8');
    expect(home).toContain('<link rel="canonical" href="https://noyontelecom.com/" />');
    expect(home).toContain('<meta property="og:url" content="https://noyontelecom.com/" />');
    const appShell = readFileSync(join(directory, 'dist/app.html'), 'utf8');
    expect(appShell).not.toContain('rel="canonical"');
    // llms.txt links only categories that actually have products, and excludes disabled battery guides.
    const llms = readFileSync(join(directory, 'dist/llms.txt'), 'utf8');
    expect(llms).toContain('/category/display');
    expect(llms).not.toContain('original-vs-copy-battery-chenar-upay');
    for (const slug of ['accessories', 'buttons', 'cpu', 'face-id', 'fingerprint', 'housing', 'ic', 'lcd', 'microphone', 'motherboard', 'oled', 'repair-tools', 'touch']) {
      expect(llms).not.toContain(`/category/${slug}`);
    }
    const batteryGuide = readFileSync(join(directory, 'dist/blog/original-vs-copy-battery-chenar-upay/index.html'), 'utf8');
    expect(batteryGuide).toContain('content="noindex, follow"');
    const blogIndex = readFileSync(join(directory, 'dist/blog/index.html'), 'utf8');
    expect(blogIndex).not.toContain('original-vs-copy-battery-chenar-upay');
    const feedXml = readFileSync(join(directory, 'dist/blog/feed.xml'), 'utf8');
    expect(feedXml).not.toContain('original-vs-copy-battery-chenar-upay');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
