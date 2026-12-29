import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageTitle';
import { productUrl, slugify } from '../utils/slug';
import AnnouncementBar from '../components/AnnouncementBar.jsx';
import HeroCarousel from '../components/HeroCarousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import PartFinder from '../components/PartFinder.jsx';
import CategoryGrid from '../components/CategoryGrid.jsx';
import BrandStrip from '../components/BrandStrip.jsx';
import FlashSale from '../components/FlashSale.jsx';
import FeatureStrip from '../components/FeatureStrip.jsx';
import FAQAccordion, { FAQS } from '../components/FAQAccordion.jsx';
// Below every product rail; its copy/links are already in the SSR homepage
// HTML for crawlers, so the React copy does not need to be in the initial
// bundle. Same markup once the chunk loads.
const HomeSeoContent = lazy(() => import('../components/HomeSeoContent.jsx'));

export default function Home() {
  const [sections, setSections] = useState({ featured: [], newArrivals: [], bestSellers: [], deals: [], brandRails: [] });
  const [loading, setLoading] = useState(true);
  const [activeBrand, setActiveBrand] = useState('Apple');
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Only added once the featured rail has actually loaded (sections starts
  // empty on first render) — an ItemList with zero items would be invalid
  // structured data, and usePageMeta re-runs its effect whenever this array
  // changes (it diffs jsonLd by JSON.stringify), so this correctly appears
  // once /products/home-sections resolves.
  const itemListJsonLd = sections.featured?.length
    ? {
        // Same script id as the static homepage CollectionPage in
        // index.html, so this REPLACES it once featured products load
        // instead of shipping a second, different ItemList beside it
        // (duplicate ItemList, audit 2026-12-29). Before the fetch
        // resolves (and for no-JS crawlers) the static 24-item list stands.
        id: 'homepage-collection',
        data: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Featured mobile phone spare parts',
          url: `${window.location.origin}/`,
          isPartOf: { '@id': `${window.location.origin}/#website` },
          about: { '@id': `${window.location.origin}/#store` },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: sections.featured.slice(0, 10).map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: p.name,
              url: `${window.location.origin}${productUrl(p)}`,
            })),
          },
        },
      }
    : null;

  // English for everything Google reads (owner's language rule, Oct 2026);
  // Bangla stays in the UI only. Kept in sync with the static tags in
  // index.html, which non-JS crawlers see first.
  usePageMeta(
    'Mobile Spare Parts Price in Bangladesh',
    'Mobile display & spare parts price in Bangladesh — wholesale & retail (পাইকারি ও খুচরা), Gulistan, Dhaka. 1pc retail, dealer rates, COD, 7-day warranty.',
    undefined,
    undefined,
    [
      {
        id: 'faq',
        data: {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQS.map((f) => ({
            '@type': 'Question',
            name: t(f.qKey),
            acceptedAnswer: { '@type': 'Answer', text: t(f.aKey) },
          })),
        },
      },
      {
        id: 'webpage',
        data: {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': `${window.location.origin}/#webpage`,
          url: `${window.location.origin}/`,
          name: 'Wholesale & Retail Mobile Spare Parts in Bangladesh',
          description: 'Mobile display & spare parts price in Bangladesh — wholesale & retail (পাইকারি ও খুচরা), Gulistan, Dhaka. 1pc retail, dealer rates, COD, 7-day warranty.',
          isPartOf: { '@id': `${window.location.origin}/#website` },
          about: { '@id': `${window.location.origin}/#store` },
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: `${window.location.origin}/images/hero/hero-parts.webp`,
          },
        },
      },
      itemListJsonLd,
    ].filter(Boolean)
  );

  useEffect(() => {
    // Each rail is now computed server-side (indexed/limited queries) in one
    // request, instead of fetching up to 200 products and slicing them in
    // the browser — see backend/src/routes/products.routes.js:/home-sections.
    // A failed request previously left every rail silently empty with zero
    // feedback — the rest of the homepage (hero, categories, etc.) still
    // works fine without product data, so this only needs a toast, not a
    // full error page.
    api.get('/products/home-sections').then(setSections).catch((err) => showToast(err.message, 'error')).finally(() => setLoading(false));
  }, [showToast]);

  async function handleAdd(id) {
    try {
      await addToCart(id, 1);
      // t(), not literal English — these two toasts were the last hardcoded
      // strings on the homepage, so adding to cart from here spoke English
      // even with the site switched to Bangla. Shop.jsx already uses these
      // exact keys for the same two messages.
      showToast(t('shop.addedToCart'), 'success');
    } catch (e) {
      if (e.message.toLowerCase().includes('authenticated')) {
        showToast(t('shop.signInToAddCart'), 'error');
        navigate('/login');
      } else {
        showToast(e.message, 'error');
      }
    }
  }

  const { popular = [], featured, newArrivals, bestSellers, deals, brandRails = [] } = sections;
  const activeBrandRail = brandRails.find((rail) => rail.brand === activeBrand) || brandRails[0];

  return (
    <div>
      <AnnouncementBar />
      <div className="container">
        <HeroCarousel />
        <FeatureStrip />
      </div>

      <div className="container">
        <PartFinder />
      </div>

      <section className="section container defer-section">
        <div className="section-head">
          <h2 className="section-title">{t('home.categories')}</h2>
          <Link to="/shop" className="section-link">{t('home.viewAll')} →</Link>
        </div>
        <CategoryGrid />
      </section>

      {popular.length > 0 && (
        <section className="section container home-rail defer-section">
          <div className="section-head"><h2 className="section-title">{t('home.mostViewed')}</h2><Link to="/shop?sort=popular" className="section-link">{t('home.viewAll')} →</Link></div>
          <div className="grid grid-six">{popular.map((p) => <ProductCard key={p.id} product={p} onAdd={handleAdd} />)}</div>
        </section>
      )}

      {/* All main brands stay one tap away, but only one product row is shown
          at a time. Six repeated sections made the homepage feel endless and
          buried deals/featured products far below the fold. */}
      {activeBrandRail && (
        <section className="section container home-rail brand-product-rail defer-section">
          <div className="section-head">
            <h2 className="section-title">{t('home.partsByBrand')}</h2>
            <Link to={`/brand/${slugify(activeBrandRail.brand)}`} className="section-link">
              {t('home.brandRailMore', null, { brand: activeBrandRail.brand === 'Apple' ? 'iPhone' : activeBrandRail.brand })} →
            </Link>
          </div>
          <div className="home-brand-tabs" role="tablist" aria-label={t('home.partsByBrand')}>
            {brandRails.map((rail) => {
              const selected = rail.brand === activeBrandRail.brand;
              return (
                <button
                  key={rail.brand}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`home-brand-tab${selected ? ' active' : ''}`}
                  onClick={() => setActiveBrand(rail.brand)}
                >
                  {rail.brand === 'Apple' ? 'iPhone' : rail.brand}
                </button>
              );
            })}
          </div>
          <div className="grid grid-six" role="tabpanel">
            {activeBrandRail.products.map((p) => <ProductCard key={p.id} product={p} onAdd={handleAdd} />)}
          </div>
        </section>
      )}

      {!loading && deals.length > 0 && <FlashSale products={deals} onAdd={handleAdd} />}

      <section className="section container defer-section home-brands-section">
        <div className="section-head">
          <h2 className="section-title">{t('home.brands')}</h2>
          <Link to="/shop" className="section-link">{t('home.viewAll')} →</Link>
        </div>
        <BrandStrip limit={12} />
      </section>

      <div className="container home-promo-wrap">
        <div className="promo-banner">
          <div>
            <strong>{t('nav.becomeDealer')}</strong>
            <p>{t('home.becomeDealerBanner')}</p>
          </div>
          <Link to="/register" className="btn btn-primary">{t('home.becomeDealerCta')}</Link>
        </div>
      </div>

      <section className="section container defer-section">
        <div className="section-head">
          <h2 className="section-title">{t('home.featured')}</h2>
          <Link to="/shop" className="section-link">{t('home.viewAll')} →</Link>
        </div>
        <div className="grid grid-six">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div className="card skeleton-card" key={i}>
                  <div className="skeleton-block" style={{ aspectRatio: '1 / 1.05' }} />
                  <div className="card-body">
                    <div className="skeleton-line" style={{ width: '40%' }} />
                    <div className="skeleton-line" style={{ width: '80%', height: 18 }} />
                  </div>
                </div>
              ))
            : featured.map((p) => <ProductCard key={p.id} product={p} onAdd={handleAdd} />)}
        </div>
      </section>

      {/* Each rail is hidden when it has nothing in it, the same way
          latestImports and the flash sale already were. "Best Selling" in
          particular is driven by reviewCount > 0 (see /home-sections), and
          this catalog has no reviews yet — so on the live site that
          section was rendering its heading and "View all →" link above a
          completely empty grid. */}
      {!loading && newArrivals.length > 0 && (
        <section className="section container defer-section">
          <div className="section-head">
            <h2 className="section-title">{t('home.newArrivals')}</h2>
            <Link to="/shop" className="section-link">{t('home.viewAll')} →</Link>
          </div>
          <div className="grid grid-six">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={handleAdd} />
            ))}
          </div>
        </section>
      )}

      {!loading && bestSellers.length > 0 && (
        <section className="section container defer-section">
          <div className="section-head">
            <h2 className="section-title">{t('home.bestSelling')}</h2>
            <Link to="/shop?sort=rating" className="section-link">{t('home.viewAll')} →</Link>
          </div>
          <div className="grid grid-six">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={handleAdd} />
            ))}
          </div>
        </section>
      )}

      {/* One clean page: no second trust bar (FeatureStrip above says it),
          no "Latest Imported" rail (same products as New Arrivals), and no
          testimonials until the owner sends real dealer reviews. */}
      <Suspense fallback={null}>
        <HomeSeoContent />
      </Suspense>
      <FAQAccordion />
    </div>
  );
}

