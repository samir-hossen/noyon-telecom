import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';
// Footer (with its decorative CityscapeStrip SVG) and the floating support
// widget are never needed for first paint on any route, so they ship as
// separate chunks instead of inflating the initial bundle every visitor
// must download and parse before the page becomes interactive. The footer
// fallback reserves roughly its rendered height so the page does not jump
// when the chunk lands; final markup/styles are unchanged.
const Footer = lazy(() => import('./components/Footer.jsx'));
const SupportWidget = lazy(() => import('./components/SupportWidget.jsx'));
import ScrollToTop from './components/ScrollToTop.jsx';
import { RequireAuth, RequireAdmin } from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';

// Home stays eagerly bundled since almost every visit starts here — no
// point lazy-loading the one page everyone needs immediately. Everything
// else ships as its own chunk, fetched only when that route is visited,
// so the initial JS payload (and first-load time) stays small.
import Home from './pages/Home.jsx';
const loadShop = () => import('./pages/Shop.jsx');
const loadProductDetail = () => import('./pages/ProductDetail.jsx');
const Shop = lazy(loadShop);
const ProductDetail = lazy(loadProductDetail);
const ModelHub = lazy(() => import('./pages/ModelHub.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation.jsx'));
const Invoice = lazy(() => import('./pages/Invoice.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const DealerDashboard = lazy(() => import('./pages/DealerDashboard.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const AdminLogin = lazy(() => import('./pages/AdminLogin.jsx'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy.jsx'));
const Terms = lazy(() => import('./pages/Terms.jsx'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy.jsx'));
const WarrantyPolicy = lazy(() => import('./pages/WarrantyPolicy.jsx'));
const PhotoCredits = lazy(() => import('./pages/PhotoCredits.jsx'));
const DeliveryPolicy = lazy(() => import('./pages/DeliveryPolicy.jsx'));
const TrackOrder = lazy(() => import('./pages/TrackOrder.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const AboutUs = lazy(() => import('./pages/AboutUs.jsx'));
const RequestQuote = lazy(() => import('./pages/RequestQuote.jsx'));
const Blog = lazy(() => import('./pages/Blog.jsx'));
const BnHome = lazy(() => import('./pages/BnHome.jsx'));
const BlogPost = lazy(() => import('./pages/BlogPost.jsx'));
const BlogTopic = lazy(() => import('./pages/BlogTopic.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function SearchRedirect() {
  const [params] = useSearchParams();
  const q = params.get('q') || params.get('search') || '';
  return <Navigate to={q ? `/shop?search=${encodeURIComponent(q)}` : '/shop'} replace />;
}

function RouteFallback() {
  return (
    <div className="container" style={{ padding: '100px 28px', textAlign: 'center', color: '#6b5f59' }}>
      Loading…
    </div>
  );
}

function VerifyEmailBanner() {
  const { user, resendVerification } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [sent, setSent] = useState(false);

  if (!user || user.emailVerified || dismissed) return null;

  return (
    <div
      style={{
        background: '#fff3e0',
        borderBottom: '1px solid #f0d9b5',
        padding: '10px 20px',
        fontSize: '0.85rem',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 14,
        flexWrap: 'wrap',
      }}
    >
      <span>Please verify your email address.</span>
      {sent ? (
        <strong>Verification email sent — check your inbox.</strong>
      ) : (
        <button
          className="remove-link"
          onClick={() => resendVerification().then(() => setSent(true))}
          style={{ fontWeight: 600 }}
        >
          Resend verification email
        </button>
      )}
      <button className="remove-link" onClick={() => setDismissed(true)}>Dismiss</button>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    // Shop and Product are the two overwhelmingly common next pages. Fetch
    // their tiny route chunks only after the initial page is idle, so clicks
    // feel instant without competing with first paint.
    // On slow mobile data (2G / Save-Data) the idle preload still competes
    // with product photos and API calls the visitor actually asked for, so
    // skip it there — the chunks load on click instead.
    const connection = navigator.connection;
    if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '')) return undefined;
    const preload = () => Promise.allSettled([loadShop(), loadProductDetail()]);
    let idleId;
    let timerId;
    if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(preload, { timeout: 4000 });
    else timerId = window.setTimeout(preload, 2500);
    return () => {
      if (idleId) window.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  return (
    <>
      <ScrollToTop />
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Navbar />
      <VerifyEmailBanner />
      <main id="main-content">
        <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          {/* Legacy short URL: /display was never a route (it served the
              empty SPA shell with a 200), so redirect it to the real
              category page. A Render redirect rule for the same path is
              documented in render.yaml so the redirect also happens
              server-side once applied in the dashboard. */}
          <Route path="/display" element={<Navigate to="/category/display" replace />} />
          {/* Clean path-based category/brand URLs — Shop.jsx resolves
              :categorySlug/:brandSlug back to the real filter name (see
              utils/taxonomy.js) and renders the exact same product grid as
              the legacy /shop?category=/?brand= query-string form, which
              still works too (old links, anything not yet updated) but now
              self-canonicalizes to this clean form instead of being the
              canonical URL itself. */}
          <Route path="/category/:categorySlug" element={<Shop />} />
          <Route path="/brand/:brandSlug" element={<Shop />} />
          <Route path="/brand/:brandSlug/:categorySlug" element={<Shop />} />
          {/* The clean, canonical URL is now just /product/<slug> (no id in
              it at all) — but :id still accepts a raw product id too (old
              bare-id links, or a product whose slug backfill hasn't run
              yet), since the backend resolves either one. :legacySlug is an
              unused leftover segment from the previous /product/:id/:slug
              URL shape, kept optional purely so a link already shared or
              indexed under that shape still matches this route instead of
              404ing. */}
          <Route path="/product/:id/:legacySlug?" element={<ProductDetail />} />
          {/* Every part for one phone model, e.g. /model/vivo-y21 */}
          <Route path="/model/:modelSlug" element={<ModelHub />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/warranty-policy" element={<WarrantyPolicy />} />
          <Route path="/photo-credits" element={<PhotoCredits />} />
          <Route path="/delivery-policy" element={<DeliveryPolicy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/request-quote" element={<RequestQuote />} />
          <Route path="/bn" element={<BnHome />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/topic/:slug" element={<BlogTopic />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          {/* Checkout and order confirmation are open to guests too — cart items
              are either read from the server cart (logged in) or sent straight
              from the browser's local guest cart. See CartContext for details. */}
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
          <Route path="/invoice/:id" element={<Invoice />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route
            path="/orders"
            element={
              <RequireAuth>
                <Orders />
              </RequireAuth>
            }
          />
          <Route
            path="/dealer"
            element={
              <RequireAuth>
                <DealerDashboard />
              </RequireAuth>
            }
          />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />
          <Route path="/search" element={<SearchRedirect />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      <Suspense fallback={<div aria-hidden="true" style={{ minHeight: 520, marginTop: 80 }} />}>
        <Footer />
      </Suspense>
      <Suspense fallback={null}>
        <SupportWidget />
      </Suspense>
      <MobileBottomNav />
    </>
  );
}
