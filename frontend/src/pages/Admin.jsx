import { useEffect, useMemo, useRef, useState } from 'react';
import { resizeForUpload } from '../utils/resizeImage';
import { api, resolveImg, productImg } from '../api';
import { FALLBACK_IMG } from '../utils/fallbackImage';
import { formatPrice } from '../utils/currency';
import { useToast } from '../context/ToastContext';
import { usePageMeta } from '../hooks/usePageTitle';
import { ALL_CATEGORIES, ALL_BRANDS, isDisabledCategory } from '../utils/taxonomy';
import { usePublicSettings } from '../context/PublicSettingsContext.jsx';

const emptyForm = {
  name: '', categories: ['Display'], price: '', compareAt: '', stock: '0', images: [], desc: '',
  sku: '', brand: '', compatibleModels: '', moq: '1', dealerPrice: '', warranty: '', published: true,
  // Read-only hidden-price info shown as hints while editing (never sent back).
  priceStatus: 'draft', draftPrice: null, referencePrice: null, priceNote: '', hiddenPrice: null,
  // Grades with their own price ({ label, price } as typed); sent only when
  // edited, like a typed price.
  qualityOptions: [], optionsDirty: false,
  // New product: the name is built from brand + model + part ("{Brand}
  // {Model} {Part}") until it's typed over by hand.
  model: '', part: 'Display', nameAuto: true,
};
// The part words our product names end with, per category.
const PART_OPTIONS = {
  Display: ['Display'], 'Back Glass': ['Back Glass'], Camera: ['Back Camera', 'Front Camera'],
  'Charging Logic': ['Charging Logic'], 'SIM Tray': ['SIM Tray'], Speaker: ['Loudspeaker', 'Ear Speaker'],
  Flex: ['Motherboard Flex Cable'], Frame: ['Middle Frame'], 'Logic Board': ['Logic Board'],
};
const partOptionsFor = (category) => PART_OPTIONS[category] || [category];
const buildProductName = (brand, model, part) => [brand, String(model || '').trim(), part].filter(Boolean).join(' ').replace(/\s+/g, ' ');
const emptyCoupon = { code: '', type: 'percent', value: '', minSubtotal: '', usageLimit: '', usageLimitPerCustomer: '', expiresAt: '' };
const ORDER_STATUSES = ['processing', 'paid', 'shipped', 'delivered', 'cancelled'];
// Access-time choices for Admin > Security > Add admin (minutes; '' = permanent).
const ADMIN_DURATIONS = [
  { value: '10', label: '10 minutes' },
  { value: '20', label: '20 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '60', label: '1 hour' },
  { value: '120', label: '2 hours' },
  { value: '1440', label: '1 day' },
  { value: '', label: 'Permanent (no time limit)' },
];

const emptyAdminForm = { name: '', email: '', password: '', durationMinutes: '20' };

function formatTimeLeft(ms) {
  if (ms <= 0) return 'Expired';
  const min = Math.ceil(ms / 60000);
  if (min < 60) return `${min} min left`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ${min % 60} min left`;
  return `${Math.floor(h / 24)} day(s) left`;
}

export default function Admin() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  // Typed grades (label + price): the single price is then the cheapest grade's.
  const formHasGrades = form.qualityOptions.some((g) => String(g.label).trim() && Number(g.price) > 0);
  const [editingId, setEditingId] = useState(null);

  // noindex: staff-only dashboard, must never appear in search results.
  usePageMeta('Admin Dashboard', 'Manage products, orders, and coupons.', undefined, undefined, undefined, true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();
  const { refreshPublicSettings } = usePublicSettings();

  const [coupons, setCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState(emptyCoupon);
  const [couponError, setCouponError] = useState('');

  const [twoFA, setTwoFA] = useState({ enabled: false });
  const [setupData, setSetupData] = useState(null); // { secret, qrCode }
  const [twoFACode, setTwoFACode] = useState('');
  const [twoFAError, setTwoFAError] = useState('');

  const [admins, setAdmins] = useState([]);
  const [newAdminForm, setNewAdminForm] = useState(emptyAdminForm);
  // The signed-in admin, for "is this me?" and "am I temporary?" checks.
  const [me, setMe] = useState(null);
  // Ticks every 20s so time-left badges and the temporary-access banner
  // count down without a reload.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 20000);
    return () => clearInterval(id);
  }, []);
  const myExpiry = me?.adminExpiresAt ? new Date(me.adminExpiresAt).getTime() : null;
  const iAmPermanent = me ? !myExpiry : false;
  // A temporary admin's time ran out while the panel was open: every API
  // call now fails with 403, so reload — the fresh /auth/me no longer says
  // admin and the protected route sends them away.
  useEffect(() => {
    if (myExpiry && myExpiry <= now) {
      window.alert('Your temporary admin access has ended.');
      window.location.assign('/');
    }
  }, [myExpiry, now]);
  const [newAdminError, setNewAdminError] = useState('');

  const [auditLogs, setAuditLogs] = useState([]);

  const [deliveryFeeInput, setDeliveryFeeInput] = useState('120');
  const [savingDeliveryFee, setSavingDeliveryFee] = useState(false);
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState(false);
  const [sslcommerzConfigured, setSslcommerzConfigured] = useState(true); // avoid a false warning flash before load
  const [savingOnlinePayment, setSavingOnlinePayment] = useState(false);
  const [whatsappNumberInput, setWhatsappNumberInput] = useState('8801560047377');
  const [savingWhatsappNumber, setSavingWhatsappNumber] = useState(false);

  const [announcementText, setAnnouncementText] = useState('');
  const [announcementEnabled, setAnnouncementEnabled] = useState(false);
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);

  const [banners, setBanners] = useState([]);
  const [bannerUploading, setBannerUploading] = useState(false);

  const [dealers, setDealers] = useState([]);
  const [dealerFilter, setDealerFilter] = useState('pending');
  const [dealerPage, setDealerPage] = useState(1);
  const [dealerTotalPages, setDealerTotalPages] = useState(1);
  const [dealerTotal, setDealerTotal] = useState(0);
  const [orderPage, setOrderPage] = useState(1);
  const [orderTotalPages, setOrderTotalPages] = useState(1);
  const [orderTotal, setOrderTotal] = useState(0);
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [productPage, setProductPage] = useState(1);
  const [productTotalPages, setProductTotalPages] = useState(1);
  const [productTotal, setProductTotal] = useState(0);
  const [productSearch, setProductSearch] = useState('');
  const [productSearchInput, setProductSearchInput] = useState('');
  const [productStatusFilter, setProductStatusFilter] = useState('all'); // all | published | draft
  const [priceStatusFilter, setPriceStatusFilter] = useState('all'); // all | published | draft (price shown / hidden)
  const [productCategory, setProductCategory] = useState(''); // '' = every category
  const [productBrand, setProductBrand] = useState('');
  const [productPhotoFilter, setProductPhotoFilter] = useState('all'); // all | none (no photo of its own) | has
  const [categoryCounts, setCategoryCounts] = useState({ total: 0, categories: [] });
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [priceActionBusy, setPriceActionBusy] = useState(false);
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0, avgOrderValue: 0, pendingCount: 0, guestOrderCount: 0,
    statusCounts: {}, revenueByDay: [], topProducts: [],
  });
  const [quotes, setQuotes] = useState([]);
  const [quoteFilter, setQuoteFilter] = useState('pending');
  const [lowStock, setLowStock] = useState([]);
  const [importBusy, setImportBusy] = useState(false);
  // Bulk photos (file name = product SKU or link), sent 8 at a time.
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoProgress, setPhotoProgress] = useState(null);
  const [photoResults, setPhotoResults] = useState([]);
  const [importResult, setImportResult] = useState(null);
  const [exportBusy, setExportBusy] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const [restoreBusy, setRestoreBusy] = useState(false);

  // Uses the admin-only /admin/products endpoint (not the public /products
  // catalog listing), because the public one always filters to
  // published=true — that would silently hide every draft product from
  // this management table. See admin.routes.js for the full reasoning.
  // Every load* function below now catches its own fetch failure and
  // surfaces it as a toast — previously an unhandled rejection here (e.g.
  // session expired, network hiccup) left that tab's data silently empty
  // with no explanation, indistinguishable from "there's just nothing here".
  function loadProducts(page = productPage, overrides = {}) {
    const f = {
      search: productSearch, status: productStatusFilter, priceStatus: priceStatusFilter,
      category: productCategory, brand: productBrand, photo: productPhotoFilter, ...overrides,
    };
    const params = new URLSearchParams({ page, limit: 50, status: f.status, priceStatus: f.priceStatus });
    if (f.search) params.set('search', f.search);
    if (f.category) params.set('category', f.category);
    if (f.brand) params.set('brand', f.brand);
    if (f.photo !== 'all') params.set('photo', f.photo);
    api.get(`/admin/products?${params}`).then((d) => {
      // The backend doesn't clamp an out-of-range page — deleting the last
      // product on the last page re-requests that same (now nonexistent)
      // page number and gets back 0 rows. Self-correct once by refetching
      // the new last page instead of leaving the table stuck empty.
      if (d.products.length === 0 && d.page > 1 && d.total > 0) {
        loadProducts(d.totalPages, overrides);
        return;
      }
      setProducts(d.products);
      setSelectedIds(new Set());
      setProductPage(d.page);
      setProductTotalPages(d.totalPages);
      setProductTotal(d.total);
    }).catch((err) => showToast(err.message, 'error'));
  }
  function onProductStatusChange(status) {
    setProductStatusFilter(status);
    loadProducts(1, { status });
  }
  function onPriceStatusFilterChange(priceStatus) {
    setPriceStatusFilter(priceStatus);
    loadProducts(1, { priceStatus });
  }
  function onCategoryChipChange(category) {
    setProductCategory(category);
    loadProducts(1, { category });
  }
  function onBrandFilterChange(brand) {
    setProductBrand(brand);
    loadProducts(1, { brand });
  }
  function onPhotoFilterChange(photo) {
    setProductPhotoFilter(photo);
    loadProducts(1, { photo });
  }
  // Product count per category (and how many still have no photo of their own).
  function loadCategoryCounts() {
    api.get('/admin/products/counts').then(setCategoryCounts).catch((err) => showToast(err.message, 'error'));
  }

  // Hide from the site / show again / delete — one product or a selection.
  async function bulkProductAction(action, ids = [...selectedIds]) {
    if (!ids.length) return;
    if (action === 'delete' && !window.confirm(ids.length === 1
      ? 'এই প্রোডাক্টটা মুছে ফেলবেন? এটা আর ফেরানো যাবে না।\n(শুধু সাইট থেকে সরাতে চাইলে "লুকাও" চাপুন।)'
      : `${ids.length}টা প্রোডাক্ট মুছে ফেলবেন? এটা আর ফেরানো যাবে না।\n(শুধু সাইট থেকে সরাতে চাইলে "লুকাও" চাপুন।)`)) return;
    setPriceActionBusy(true);
    try {
      const d = await api.post('/admin/products/bulk', { action, ids });
      const verb = { hide: 'সাইট থেকে লুকানো হয়েছে', show: 'এখন সাইটে দেখাচ্ছে', delete: 'মুছে ফেলা হয়েছে' }[action];
      const notes = [];
      if (d.hiddenInstead?.length) notes.push(`${d.hiddenInstead.length}টা পুরনো অর্ডারে আছে, তাই মোছা যায়নি — লুকানো হয়েছে`);
      if (d.blocked?.length) notes.push(`${d.blocked.length}টা বন্ধ করা পার্টসের (যেমন Battery), তাই লুকানোই থাকল`);
      showToast(`${d.done}টা প্রোডাক্ট ${verb}${notes.length ? ` · ${notes.join(' · ')}` : ''}`, notes.length ? 'error' : 'success');
      if (action === 'delete' && editingId && ids.includes(editingId)) closeProductForm();
      loadProducts();
      loadCategoryCounts();
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPriceActionBusy(false);
    }
  }

  // ---- Hidden draft price: publish / hide (one product, or a selection) ----
  function toggleSelected(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function toggleSelectAllOnPage() {
    setSelectedIds((prev) => (products.length > 0 && products.every((p) => prev.has(p.id)) ? new Set() : new Set(products.map((p) => p.id))));
  }
  async function bulkPriceAction(action) {
    if (selectedIds.size === 0) return;
    setPriceActionBusy(true);
    try {
      const d = await api.post('/admin/products/bulk-price', { ids: [...selectedIds], action });
      const skippedNote = d.skipped?.length ? ` · ${d.skipped.length}টায় সাজেস্টেড দাম নেই (skipped)` : '';
      showToast(`${d.updated}টা প্রোডাক্ট আপডেট হয়েছে${skippedNote}`, d.skipped?.length ? 'error' : 'success');
      loadProducts();
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPriceActionBusy(false);
    }
  }
  async function singlePriceAction(id, action) {
    setPriceActionBusy(true);
    try {
      const d = await api.post(`/admin/products/${id}/${action}`, {});
      const p = d.product;
      setForm((f) => ({
        ...f,
        price: p.priceStatus === 'published' ? p.price : '',
        priceStatus: p.priceStatus,
        hiddenPrice: p.priceStatus !== 'published' && p.price > 0 ? p.price : null,
        qualityOptions: (p.qualityOptions || []).map((g) => ({ label: g.label, price: String(g.price) })),
        optionsDirty: false,
      }));
      showToast(p.priceStatus === 'published' ? `দাম পাবলিশ হয়েছে: ${formatPrice(p.price)}` : 'দাম লুকানো হয়েছে', 'success');
      loadProducts();
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPriceActionBusy(false);
    }
  }
  function onProductSearchSubmit(e) {
    e.preventDefault();
    setProductSearch(productSearchInput);
    loadProducts(1, { search: productSearchInput });
  }
  function loadOrders(page = orderPage, status = orderStatusFilter) {
    const params = new URLSearchParams({ page, limit: 25 });
    if (status) params.set('status', status);
    api.get(`/admin/orders?${params}`).then((d) => {
      // Same out-of-range-page self-correction as loadProducts above — the
      // backend doesn't clamp the page either here.
      if (d.orders.length === 0 && d.page > 1 && d.total > 0) {
        loadOrders(d.totalPages, status);
        return;
      }
      setOrders(d.orders);
      setOrderPage(d.page);
      setOrderTotalPages(d.totalPages);
      setOrderTotal(d.total);
    }).catch((err) => showToast(err.message, 'error'));
  }
  function loadAnalytics() {
    api.get('/admin/analytics').then((d) => setAnalytics(d)).catch((err) => showToast(err.message, 'error'));
  }
  function loadCoupons() {
    api.get('/admin/coupons').then((d) => setCoupons(d.coupons)).catch((err) => showToast(err.message, 'error'));
  }
  function loadMe() {
    api.get('/auth/me').then((d) => {
      setTwoFA({ enabled: !!d.user.twoFAEnabled });
      setMe(d.user);
    }).catch((err) => showToast(err.message, 'error'));
  }
  function loadAdmins() {
    api.get('/admin/admins').then((d) => setAdmins(d.admins)).catch((err) => showToast(err.message, 'error'));
  }
  function loadAuditLogs() {
    api.get('/admin/audit-logs').then((d) => setAuditLogs(d.logs)).catch((err) => showToast(err.message, 'error'));
  }
  function loadSettings() {
    api.get('/admin/settings').then((d) => {
      setDeliveryFeeInput(String(d.deliveryFee));
      setOnlinePaymentEnabled(!!d.onlinePaymentEnabled);
      setSslcommerzConfigured(!!d.sslcommerzConfigured);
      setAnnouncementText(d.announcement?.text || '');
      setAnnouncementEnabled(!!d.announcement?.enabled);
      setWhatsappNumberInput(d.whatsappNumber || '8801560047377');
    }).catch((err) => showToast(err.message, 'error'));
  }
  function loadBanners() {
    api.get('/admin/banners').then((d) => setBanners(d.banners)).catch((err) => showToast(err.message, 'error'));
  }
  function loadDealers(status = dealerFilter, page = 1) {
    const params = new URLSearchParams({ page, limit: 25 });
    if (status) params.set('status', status);
    api.get(`/admin/dealers?${params}`).then((d) => {
      // Same out-of-range-page self-correction as loadProducts above — the
      // backend doesn't clamp the page either here.
      if (d.dealers.length === 0 && d.page > 1 && d.total > 0) {
        loadDealers(status, d.totalPages);
        return;
      }
      setDealers(d.dealers);
      setDealerPage(d.page);
      setDealerTotalPages(d.totalPages);
      setDealerTotal(d.total);
    }).catch((err) => showToast(err.message, 'error'));
  }
  function loadQuotes(status = quoteFilter) {
    api.get(`/admin/quotes${status ? `?status=${status}` : ''}`).then((d) => setQuotes(d.quotes)).catch((err) => showToast(err.message, 'error'));
  }
  function loadLowStock() {
    api.get('/admin/inventory/low-stock').then((d) => setLowStock(d.products)).catch((err) => showToast(err.message, 'error'));
  }

  useEffect(() => {
    loadProducts();
    loadCategoryCounts();
    loadOrders();
    loadAnalytics();
    loadCoupons();
    loadMe();
    loadAuditLogs();
    loadDealers();
    loadQuotes();
    loadLowStock();
    loadAdmins();
    loadSettings();
    loadBanners();
     
  }, []);

  async function onSaveDeliveryFee(e) {
    e.preventDefault();
    setSavingDeliveryFee(true);
    try {
      const d = await api.put('/admin/settings', { deliveryFee: Number(deliveryFeeInput) });
      setDeliveryFeeInput(String(d.deliveryFee));
      showToast('Delivery fee updated', 'success');
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingDeliveryFee(false);
    }
  }

  async function onToggleOnlinePayment(e) {
    const next = e.target.checked;
    setSavingOnlinePayment(true);
    try {
      const d = await api.put('/admin/settings', { onlinePaymentEnabled: next });
      setOnlinePaymentEnabled(!!d.onlinePaymentEnabled);
      showToast(d.onlinePaymentEnabled ? 'Online payment enabled' : 'Online payment disabled', 'success');
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingOnlinePayment(false);
    }
  }

  async function onSaveAnnouncement(e) {
    e.preventDefault();
    setSavingAnnouncement(true);
    try {
      const d = await api.put('/admin/settings', { announcement: { text: announcementText, enabled: announcementEnabled } });
      setAnnouncementText(d.announcement.text);
      setAnnouncementEnabled(d.announcement.enabled);
      showToast('Announcement updated', 'success');
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingAnnouncement(false);
    }
  }

  async function onSaveWhatsappNumber(e) {
    e.preventDefault();
    setSavingWhatsappNumber(true);
    try {
      const d = await api.put('/admin/settings', { whatsappNumber: whatsappNumberInput });
      setWhatsappNumberInput(d.whatsappNumber);
      await refreshPublicSettings({ fresh: true });
      showToast('WhatsApp sales/order number updated', 'success');
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingWhatsappNumber(false);
    }
  }

  async function onBannerImageSelected(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setBannerUploading(true);
    try {
      const data = await api.uploadMultiple('/admin/upload-multiple', files);
      // Each newly uploaded image becomes its own banner slide, appended
      // after whatever's already there (sortOrder = current count + i).
      for (let i = 0; i < data.urls.length; i++) {
        await api.post('/admin/banners', { imageUrl: data.urls[i], sortOrder: banners.length + i });
      }
      showToast(data.urls.length > 1 ? `${data.urls.length} banners added` : 'Banner added', 'success');
      loadBanners();
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBannerUploading(false);
      e.target.value = '';
    }
  }

  async function updateBanner(id, patch) {
    try {
      await api.put(`/admin/banners/${id}`, patch);
      loadBanners();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteBanner(id) {
    if (!window.confirm('Remove this banner?')) return;
    try {
      await api.del(`/admin/banners/${id}`);
      showToast('Banner removed', 'success');
      loadBanners();
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function moveBanner(index, dir) {
    const target = index + dir;
    if (target < 0 || target >= banners.length) return;
    const a = banners[index];
    const b = banners[target];
    // Swap sortOrder between the two neighbors, then reload — simplest way
    // to reorder without a dedicated bulk-reorder endpoint.
    Promise.all([
      api.put(`/admin/banners/${a.id}`, { sortOrder: b.sortOrder }),
      api.put(`/admin/banners/${b.id}`, { sortOrder: a.sortOrder }),
    ])
      .then(loadBanners)
      .catch((err) => showToast(err.message, 'error'));
  }

  async function setDealerStatus(id, status) {
    try {
      await api.patch(`/admin/dealers/${id}/status`, { status });
      showToast(`Dealer ${status}`, 'success');
      loadDealers();
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function setDealerDiscount(id, discount) {
    try {
      await api.patch(`/admin/dealers/${id}/status`, { status: 'approved', dealerDiscountPercent: discount });
      showToast('Dealer discount updated', 'success');
      loadDealers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function updateQuote(id, patch) {
    try {
      await api.patch(`/admin/quotes/${id}`, patch);
      showToast('Quote updated', 'success');
      loadQuotes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ---- Excel export/import (SheetJS reads/writes the .xlsx client-side;
  // the backend just accepts/returns plain JSON rows — see admin.routes.js) ----
  async function uploadProductPhotos(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setPhotoBusy(true);
    setPhotoResults([]);
    const results = [];
    try {
      for (let i = 0; i < files.length; i += 8) {
        setPhotoProgress({ done: i, total: files.length });
        const batch = await Promise.all(files.slice(i, i + 8).map((f) => resizeForUpload(f)));
        const d = await api.uploadMultiple('/admin/products/photos', batch);
        results.push(...d.results);
        setPhotoResults([...results]);
      }
      const ok = results.filter((r) => r.status === 'ok').length;
      showToast(`${ok}টা ছবি যোগ হয়েছে${results.length - ok ? ` · ${results.length - ok}টার প্রোডাক্ট পাওয়া যায়নি` : ''}`, ok ? 'success' : 'error');
      loadProducts();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPhotoBusy(false);
      setPhotoProgress(null);
    }
  }

  async function exportProductsToExcel() {
    setExportBusy(true);
    try {
      const { products: all } = await api.get('/admin/products/export');
      const rows = all.map((p) => ({
        name: p.name,
        desc: p.desc,
        category: p.category,
        categories: (p.categories || []).join(','),
        // Only a published price goes in the `price` column — re-importing
        // this file must never publish a hidden price by accident.
        price: p.priceStatus === 'published' ? p.price : '',
        priceStatus: p.priceStatus,
        draftPrice: p.draftPrice || '',
        referencePrice: p.referencePrice || '',
        priceNote: p.priceNote || '',
        compareAt: p.compareAt || '',
        stock: p.stock,
        sku: p.sku || '',
        brand: p.brand || '',
        compatibleModels: (p.compatibleModels || []).join(','),
        moq: p.moq,
        dealerPrice: p.dealerPrice || '',
        warranty: p.warranty || '',
        lowStockThreshold: p.lowStockThreshold,
        images: (p.images || []).join(','),
      }));
      // Loaded on demand — xlsx is a large library and most admin sessions
      // never touch export/import, so it shouldn't slow down every visit
      // to the dashboard.
      const XLSX = await import('xlsx');
      const sheet = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, sheet, 'Products');
      XLSX.writeFile(wb, `noyon-telecom-products-${new Date().toISOString().slice(0, 10)}.xlsx`);
      showToast(`Exported ${rows.length} products`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setExportBusy(false);
    }
  }

  async function importProductsFromExcel(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportBusy(true);
    setImportResult(null);
    try {
      const buf = await file.arrayBuffer();
      const XLSX = await import('xlsx');
      const wb = XLSX.read(buf, { type: 'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);
      const data = await api.post('/admin/products/import', { rows });
      setImportResult(data);
      showToast(`Imported: ${data.created} created, ${data.updated} updated`, data.errors.length ? 'error' : 'success');
      setProductSearchInput('');
      setProductSearch('');
      loadProducts(1, { search: '' });
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setImportBusy(false);
      e.target.value = '';
    }
  }

  // ---- Backup / Restore (application-level JSON snapshot) ----
  async function exportBackup() {
    setBackupBusy(true);
    try {
      const data = await api.get('/admin/backup/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `noyon-telecom-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup downloaded', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBackupBusy(false);
    }
  }

  async function restoreBackup(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!window.confirm('Restore will create/overwrite products found in this backup file. Continue?')) {
      e.target.value = '';
      return;
    }
    setRestoreBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const data = await api.post('/admin/backup/restore', { products: parsed.products || [] });
      showToast(`Restored ${data.restored} of ${data.attempted} products`, 'success');
      setProductSearchInput('');
      setProductSearch('');
      loadProducts(1, { search: '' });
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRestoreBusy(false);
      e.target.value = '';
    }
  }

  // The product form renders above the product list, so opening it from an
  // Edit button further down the page left it off-screen — it looked like
  // nothing happened. Bring the form into view and focus its first field,
  // and when an edit is saved or cancelled, return to that product's row.
  const productFormRef = useRef(null);
  const productNameRef = useRef(null);
  const quickModelRef = useRef(null);
  function showProductForm(focusRef = productNameRef) {
    setTimeout(() => {
      productFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      focusRef.current?.focus({ preventScroll: true });
    }, 0);
  }
  function closeProductForm() {
    const id = editingId;
    setShowForm(false);
    setEditingId(null);
    if (id) {
      setTimeout(() => {
        document.querySelector(`[data-product-row="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 0);
    }
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      categories: Array.isArray(p.categories) && p.categories.length ? p.categories : [p.category],
      // A hidden (draft) price starts empty, so saving other edits never
      // publishes it — typing a price is what publishes.
      price: p.priceStatus === 'published' ? p.price : '',
      priceStatus: p.priceStatus || 'draft',
      draftPrice: p.draftPrice ?? null,
      referencePrice: p.referencePrice ?? null,
      priceNote: p.priceNote || '',
      hiddenPrice: p.priceStatus !== 'published' && p.price > 0 ? p.price : null,
      qualityOptions: (p.qualityOptions || []).map((g) => ({ label: g.label, price: String(g.price) })),
      optionsDirty: false,
      compareAt: p.compareAt || '',
      stock: p.stock,
      images: Array.isArray(p.images) && p.images.length ? p.images : [p.img],
      desc: p.desc,
      sku: p.sku || '',
      brand: p.brand || '',
      compatibleModels: Array.isArray(p.compatibleModels) ? p.compatibleModels.join(', ') : '',
      moq: p.moq || '1',
      dealerPrice: p.dealerPrice || '',
      warranty: p.warranty || '',
      published: p.published !== false,
      model: '', part: '', nameAuto: false,
    });
    setShowForm(true);
    showProductForm();
  }

  // New product in the category (and brand) being looked at.
  function startNew() {
    setEditingId(null);
    const category = productCategory || 'Display';
    const part = partOptionsFor(category)[0];
    setForm({ ...emptyForm, categories: [category], part, brand: productBrand, name: buildProductName(productBrand, '', part) });
    setShowForm(true);
    showProductForm(quickModelRef);
  }
  // Brand / model / part of a new product -> its name, until the name is typed over.
  function setQuick(patch) {
    setForm((f) => {
      const next = { ...f, ...patch };
      return next.nameAuto ? { ...next, name: buildProductName(next.brand, next.model, next.part) } : next;
    });
  }
  function setQuickCategory(category) {
    setQuick({ categories: [category], part: partOptionsFor(category)[0] });
  }

  // Enter key moves to the next field instead of submitting — the form has
  // ~14 fields, and submitting after the first one (Product name) would be
  // a data-entry trap, not a shortcut. Textareas keep their normal Enter
  // (newline) behavior. Only the explicit "Create product"/"Save changes"
  // button submits.
  function focusNextFieldOnEnter(e) {
    if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA') return;
    e.preventDefault();
    const focusable = Array.from(
      e.currentTarget.querySelectorAll('input:not([type=hidden]):not([type=file]), select, textarea')
    ).filter((el) => !el.disabled && el.offsetParent !== null);
    const idx = focusable.indexOf(e.target);
    if (idx > -1 && idx < focusable.length - 1) focusable[idx + 1].focus();
  }

  async function onImagesSelected(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (form.images.length + files.length > 8) {
      showToast('You can add up to 8 images per product', 'error');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const data = await api.uploadMultiple('/admin/upload-multiple', files);
      setForm((f) => ({ ...f, images: [...f.images, ...data.urls] }));
      showToast(data.urls.length > 1 ? `${data.urls.length} images uploaded` : 'Image uploaded', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function addImageUrl() {
    setForm((f) => ({ ...f, images: [...f.images, ''] }));
  }

  function updateImageUrl(i, value) {
    setForm((f) => ({ ...f, images: f.images.map((img, idx) => (idx === i ? value : img)) }));
  }

  function removeImage(i) {
    setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));
  }

  function setGrade(i, patch) {
    setForm((f) => ({ ...f, optionsDirty: true, qualityOptions: f.qualityOptions.map((g, idx) => (idx === i ? { ...g, ...patch } : g)) }));
  }
  function addGrade() {
    setForm((f) => ({ ...f, optionsDirty: true, qualityOptions: [...f.qualityOptions, { label: '', price: '' }] }));
  }
  function removeGrade(i) {
    setForm((f) => ({ ...f, optionsDirty: true, qualityOptions: f.qualityOptions.filter((_, idx) => idx !== i) }));
  }

  function toggleCategory(cat) {
    setForm((f) => {
      const has = f.categories.includes(cat);
      const next = has ? f.categories.filter((c) => c !== cat) : [...f.categories, cat];
      return { ...f, categories: next.length ? next : f.categories }; // always keep at least one
    });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    // No photo: the site shows a photo of the part type until one is added.
    // No description: the part type's English description is written for it.
    const images = form.images.map((i) => i.trim()).filter(Boolean);
    const payload = {
      name: form.name,
      desc: form.desc,
      categories: form.categories,
      category: form.categories[0],
      images,
      img: images[0] || '',
      // Empty = leave the price as it is (hidden stays hidden); a typed
      // price is published as soon as this is saved.
      ...(String(form.price).trim() !== '' ? { price: parseFloat(form.price) } : {}),
      // Grades, only when edited: saved grades go live (price = the cheapest).
      ...(form.optionsDirty
        ? { qualityOptions: form.qualityOptions.map((g) => ({ label: g.label.trim(), price: parseFloat(g.price) })).filter((g) => g.label && g.price > 0) }
        : {}),
      compareAt: form.compareAt ? parseFloat(form.compareAt) : null,
      stock: parseInt(form.stock, 10) || 0,
      sku: form.sku.trim() || null,
      brand: form.brand || null,
      compatibleModels: form.compatibleModels
        ? form.compatibleModels.split(',').map((m) => m.trim()).filter(Boolean)
        : [],
      moq: parseInt(form.moq, 10) || 1,
      dealerPrice: form.dealerPrice ? parseFloat(form.dealerPrice) : null,
      warranty: form.warranty.trim() || null,
      published: form.published !== false,
    };
    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
        loadProducts(); // stay on the current page/search
        closeProductForm();
      } else {
        await api.post('/admin/products', payload);
        setProductSearchInput('');
        setProductSearch('');
        // Also clear a Drafts-only/Published-only filter — otherwise a new
        // product whose published state doesn't match the active filter
        // would vanish immediately after the "Product created" toast,
        // contradicting the comment below's promise that it'll be visible.
        setProductStatusFilter('all');
        setPriceStatusFilter('all');
        setProductPhotoFilter('all');
        loadProducts(1, { search: '', status: 'all', priceStatus: 'all', photo: 'all' }); // new products sort first — jump to page 1 so it's visible
        loadCategoryCounts();
        // Keep the form open for the next product instead of closing it —
        // a batch of similar parts (same category/brand/MOQ/warranty,
        // different name/photo/price) is the common case, and reopening +
        // re-picking those every time was the slow part. Only the
        // product-specific fields reset; the "batch" fields carry over.
        setForm((f) => ({
          ...emptyForm,
          categories: f.categories,
          part: f.part,
          brand: f.brand,
          name: buildProductName(f.brand, '', f.part),
          moq: f.moq,
          dealerPrice: f.dealerPrice,
          warranty: f.warranty,
          published: f.published,
        }));
        showProductForm(quickModelRef);
      }
      loadAuditLogs();
      showToast(editingId ? 'প্রোডাক্ট আপডেট হয়েছে' : 'প্রোডাক্ট যোগ হয়েছে — পরেরটার মডেল লিখুন', 'success');
    } catch (err) {
      setError(err.message);
    }
  }

  async function onStatusChange(orderId, status) {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      loadOrders();
      loadAnalytics();
      loadAuditLogs();
      showToast('Order status updated', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function onCreateCoupon(e) {
    e.preventDefault();
    setCouponError('');
    try {
      await api.post('/admin/coupons', {
        code: couponForm.code,
        type: couponForm.type,
        value: parseFloat(couponForm.value),
        minSubtotal: couponForm.minSubtotal ? parseFloat(couponForm.minSubtotal) : 0,
        usageLimit: couponForm.usageLimit ? parseInt(couponForm.usageLimit, 10) : null,
        usageLimitPerCustomer: couponForm.usageLimitPerCustomer ? parseInt(couponForm.usageLimitPerCustomer, 10) : null,
        expiresAt: couponForm.expiresAt || null,
      });
      setCouponForm(emptyCoupon);
      loadCoupons();
      loadAuditLogs();
      showToast('Coupon created', 'success');
    } catch (err) {
      setCouponError(err.message);
    }
  }

  async function onToggleCoupon(c) {
    try {
      await api.put(`/admin/coupons/${c.id}`, { active: !c.active });
      loadCoupons();
      loadAuditLogs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function onDeleteCoupon(id) {
    if (!confirm('Delete this coupon?')) return;
    try {
      await api.del(`/admin/coupons/${id}`);
      loadCoupons();
      loadAuditLogs();
      showToast('Coupon deleted', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function onStartTwoFASetup() {
    setTwoFAError('');
    try {
      const data = await api.post('/admin/2fa/setup');
      setSetupData(data);
    } catch (err) {
      setTwoFAError(err.message);
    }
  }

  async function onEnableTwoFA(e) {
    e.preventDefault();
    setTwoFAError('');
    try {
      await api.post('/admin/2fa/enable', { code: twoFACode });
      setSetupData(null);
      setTwoFACode('');
      setTwoFA({ enabled: true });
      loadAuditLogs();
      showToast('Two-factor authentication enabled', 'success');
    } catch (err) {
      setTwoFAError(err.message);
    }
  }

  async function onCreateAdmin(e) {
    e.preventDefault();
    setNewAdminError('');
    try {
      await api.post('/admin/admins', { ...newAdminForm, durationMinutes: newAdminForm.durationMinutes || null });
      setNewAdminForm(emptyAdminForm);
      loadAdmins();
      loadAuditLogs();
      showToast('Admin account created', 'success');
    } catch (err) {
      setNewAdminError(err.message);
    }
  }

  // minutes: number = that much time from now; null = make permanent.
  async function changeAdminAccess(a, minutes) {
    try {
      await api.patch(`/admin/admins/${a.id}`, { durationMinutes: minutes });
      loadAdmins();
      loadAuditLogs();
      showToast(minutes ? `${a.name} now has ${minutes} min of admin access` : `${a.name} is now a permanent admin`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function removeAdmin(a) {
    if (!window.confirm(`Remove admin access for ${a.name} (${a.email})? They'll lose access immediately.`)) return;
    try {
      await api.del(`/admin/admins/${a.id}`);
      loadAdmins();
      loadAuditLogs();
      showToast(`${a.name} is no longer an admin`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function onDisableTwoFA() {
    if (!confirm('Disable two-factor authentication on this admin account?')) return;
    // Backend now requires the current 6-digit code to disable 2FA (not
    // just a valid session) — same proof-of-possession already required to
    // enable it, so a hijacked session alone can't silently strip 2FA.
    const code = prompt('Enter your current 6-digit authenticator code to confirm:');
    if (!code) return;
    try {
      await api.post('/admin/2fa/disable', { code });
      setTwoFA({ enabled: false });
      loadAuditLogs();
      showToast('Two-factor authentication disabled', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // Revenue, top products, and the 14-day chart come from GET /admin/analytics
  // (real database aggregation — see loadAnalytics above), not from summing
  // whatever page of `orders` happens to be loaded. That keeps the numbers
  // correct regardless of how many orders the store has or which page/filter
  // the Orders tab is currently on.
  const maxStatusCount = useMemo(
    () => Math.max(1, ...Object.values(analytics.statusCounts || {})),
    [analytics.statusCounts]
  );
  const maxDayRevenue = useMemo(
    () => Math.max(1, ...(analytics.revenueByDay || []).map((d) => d.total)),
    [analytics.revenueByDay]
  );
  const revenueLast14Days = useMemo(
    () => (analytics.revenueByDay || []).reduce((sum, d) => sum + d.total, 0),
    [analytics.revenueByDay]
  );

  return (
    <div className="container">
      <div className="page-header">
        <span className="eyebrow">Store management</span>
        <h1 className="page-title">
          Admin <em>panel</em>
        </h1>
      </div>

      {myExpiry && (
        <div className="admin-temp-banner" role="status">
          ⏱ You have temporary admin access — <strong>{formatTimeLeft(myExpiry - now)}</strong>.
          It ends automatically; ask the store owner if you need more time.
        </div>
      )}

      <div className="tabs">
        <button className={`tab ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>Analytics</button>
        <button className={`tab ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>Products</button>
        <button className={`tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>Orders ({orderTotal})</button>
        <button className={`tab ${tab === 'dealers' ? 'active' : ''}`} onClick={() => setTab('dealers')}>
          Dealers {dealerFilter === 'pending' && dealerTotal > 0 && `(${dealerTotal})`}
        </button>
        <button className={`tab ${tab === 'quotes' ? 'active' : ''}`} onClick={() => setTab('quotes')}>RFQs {quotes.length > 0 && quoteFilter === 'pending' && `(${quotes.length})`}</button>
        <button className={`tab ${tab === 'coupons' ? 'active' : ''}`} onClick={() => setTab('coupons')}>Coupons ({coupons.length})</button>
        <button className={`tab ${tab === 'data' ? 'active' : ''}`} onClick={() => setTab('data')}>Import / Export</button>
        <button className={`tab ${tab === 'banners' ? 'active' : ''}`} onClick={() => setTab('banners')}>Banners ({banners.length})</button>
        <button className={`tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>Settings</button>
        <button className={`tab ${tab === 'security' ? 'active' : ''}`} onClick={() => setTab('security')}>Security</button>
        <button className={`tab ${tab === 'audit' ? 'active' : ''}`} onClick={() => setTab('audit')}>Audit log</button>
      </div>

      {tab === 'analytics' && (
        <div style={{ paddingBottom: 80 }}>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Total revenue</div>
              <div className="stat-value">{formatPrice(analytics.totalRevenue)}</div>
              <div className="stat-sub">Excludes cancelled orders</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total orders</div>
              <div className="stat-value">{orderTotal}</div>
              <div className="stat-sub">{analytics.guestOrderCount} from guests</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avg. order value</div>
              <div className="stat-value">{formatPrice(analytics.avgOrderValue)}</div>
              <div className="stat-sub">Per non-cancelled order</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Needs attention</div>
              <div className="stat-value">{analytics.pendingCount}</div>
              <div className="stat-sub">Processing or paid, not yet shipped</div>
            </div>
          </div>

          <div className="analytics-panel">
            <h3>Revenue — last 14 days</h3>
            {revenueLast14Days === 0 ? (
              <p style={{ color: '#9a8f8a', fontSize: '0.86rem' }}>No revenue yet in this window.</p>
            ) : (
              <div className="bar-chart">
                {analytics.revenueByDay.map((d) => {
                  // /admin/analytics returns dates as JSON (ISO strings), not
                  // Date instances — calling Date methods directly on d.date
                  // threw a TypeError that crashed this whole tab.
                  const date = new Date(d.date);
                  return (
                    <div className="bar-col" key={date.toISOString()} title={`${date.toLocaleDateString()}: ${formatPrice(d.total)}`}>
                      <div
                        className="bar"
                        style={{ height: `${Math.max(2, (d.total / maxDayRevenue) * 100)}%` }}
                      />
                      <div className="bar-label">{date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="analytics-panel">
            <h3>Orders by status</h3>
            {ORDER_STATUSES.map((s) => (
              <div className="status-bar-row" key={s}>
                <span className="status-name">{s}</span>
                <div className="status-track">
                  <div
                    className="status-fill"
                    style={{ width: `${(analytics.statusCounts[s] / maxStatusCount) * 100}%` }}
                  />
                </div>
                <span className="status-count">{analytics.statusCounts[s]}</span>
              </div>
            ))}
          </div>

          <div className="analytics-panel">
            <h3>Top-selling products <span style={{ fontWeight: 400, fontSize: '0.78rem', color: '#9a8f8a' }}>(last 90 days)</span></h3>
            {analytics.topProducts.length === 0 ? (
              <p style={{ color: '#9a8f8a', fontSize: '0.86rem' }}>No sales yet.</p>
            ) : (
              analytics.topProducts.map((p, idx) => (
                <div className="top-product-row" key={p.name + idx}>
                  <span className="rank">#{idx + 1}</span>
                  <span className="tp-name">{p.name}</span>
                  <span className="tp-qty">{p.qty} sold</span>
                  <span style={{ fontWeight: 700 }}>{formatPrice(p.revenue)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div style={{ paddingBottom: 80 }}>
          <div className="admin-toolbar">
            <span>
              {productTotal.toLocaleString('en-US')}টা প্রোডাক্ট{productCategory ? ` · ${productCategory}` : ''}{productBrand ? ` · ${productBrand}` : ''}
            </span>
            <button className="btn btn-primary" onClick={startNew}>+ নতুন {productCategory || 'প্রোডাক্ট'}</button>
          </div>

          {/* Category buttons: click one to see (and add to) just that category. */}
          <div className="admin-cat-chips" aria-label="ক্যাটাগরি">
            <button type="button" className={`admin-cat-chip${productCategory ? '' : ' active'}`} onClick={() => onCategoryChipChange('')}>
              সব <span>{categoryCounts.total.toLocaleString('en-US')}</span>
            </button>
            {categoryCounts.categories.map((c) => (
              <button
                type="button"
                key={c.name}
                className={`admin-cat-chip${productCategory === c.name ? ' active' : ''}`}
                onClick={() => onCategoryChipChange(c.name)}
                title={`${c.noPhoto.toLocaleString('en-US')}টায় নিজের ছবি নেই · ${c.hidden.toLocaleString('en-US')}টা লুকানো`}
              >
                {c.name} <span>{c.total.toLocaleString('en-US')}</span>
              </button>
            ))}
          </div>

          <form onSubmit={onProductSearchSubmit} className="admin-filters">
            <input
              value={productSearchInput}
              onChange={(e) => setProductSearchInput(e.target.value)}
              placeholder="নাম, মডেল বা SKU দিয়ে খুঁজুন…"
              className="admin-search"
              aria-label="Search products"
            />
            <button type="submit" className="btn btn-outline btn-sm">খুঁজুন</button>
            {productSearch && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setProductSearchInput('');
                  setProductSearch('');
                  loadProducts(1, { search: '' });
                }}
              >
                Clear
              </button>
            )}
            <select
              className="select"
              value={productStatusFilter}
              onChange={(e) => onProductStatusChange(e.target.value)}
              aria-label="Filter by publish status"
            >
              <option value="all">সাইটে: সব</option>
              <option value="published">সাইটে দেখাচ্ছে</option>
              <option value="draft">সাইট থেকে লুকানো</option>
            </select>
            <select className="select" value={productBrand} onChange={(e) => onBrandFilterChange(e.target.value)} aria-label="Filter by brand">
              <option value="">সব ব্র্যান্ড</option>
              {ALL_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <select className="select" value={productPhotoFilter} onChange={(e) => onPhotoFilterChange(e.target.value)} aria-label="Filter by photo">
              <option value="all">ছবি: সব</option>
              <option value="none">নিজের ছবি নেই</option>
              <option value="has">নিজের ছবি আছে</option>
            </select>
            <select
              className="select"
              value={priceStatusFilter}
              onChange={(e) => onPriceStatusFilterChange(e.target.value)}
              aria-label="Filter by price status"
            >
              <option value="all">সব দাম</option>
              <option value="draft">দাম লুকানো</option>
              <option value="published">দাম পাবলিশড</option>
            </select>
          </form>

          {selectedIds.size > 0 && (
            <div className="admin-bulk-bar" role="region" aria-label="Bulk price actions">
              <span>{selectedIds.size}টা সিলেক্টেড</span>
              <button type="button" className="btn btn-primary btn-sm" disabled={priceActionBusy} onClick={() => bulkPriceAction('publish-suggested')}>
                সাজেস্টেড দাম পাবলিশ করো
              </button>
              <button type="button" className="btn btn-outline btn-sm" disabled={priceActionBusy} onClick={() => bulkPriceAction('hide')}>
                দাম লুকাও
              </button>
              <span className="admin-bulk-sep" aria-hidden="true" />
              <button type="button" className="btn btn-outline btn-sm" disabled={priceActionBusy} onClick={() => bulkProductAction('hide')}>
                সাইট থেকে লুকাও
              </button>
              <button type="button" className="btn btn-outline btn-sm" disabled={priceActionBusy} onClick={() => bulkProductAction('show')}>
                সাইটে দেখাও
              </button>
              <button type="button" className="btn btn-outline btn-sm admin-danger" disabled={priceActionBusy} onClick={() => bulkProductAction('delete')}>
                ডিলিট
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedIds(new Set())}>Clear</button>
            </div>
          )}

          {showForm && (
            <form ref={productFormRef} onSubmit={onSubmit} onKeyDown={focusNextFieldOnEnter} className="form-panel wide admin-product-form" style={{ marginBottom: 30 }}>
              <h3 className="admin-form-title">{editingId ? `এডিট: ${form.name || 'product'}` : `নতুন ${form.categories[0] || 'প্রোডাক্ট'} যোগ করুন`}</h3>
              {error && <div className="form-error">{error}</div>}
              {!editingId && (
                <div className="admin-quick-name">
                  <div className="field">
                    <label>ক্যাটাগরি</label>
                    <select value={form.categories[0]} onChange={(e) => setQuickCategory(e.target.value)}>
                      {ALL_CATEGORIES.filter((c) => !isDisabledCategory(c)).map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>ব্র্যান্ড</label>
                    <select value={form.brand} onChange={(e) => setQuick({ brand: e.target.value })}>
                      <option value="">— ব্র্যান্ড বাছুন —</option>
                      {ALL_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>মডেল</label>
                    <input ref={quickModelRef} value={form.model} placeholder="যেমন Galaxy A15" onChange={(e) => setQuick({ model: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>পার্টস</label>
                    <select value={form.part} onChange={(e) => setQuick({ part: e.target.value })}>
                      {partOptionsFor(form.categories[0]).map((x) => <option key={x} value={x}>{x}</option>)}
                    </select>
                  </div>
                </div>
              )}
              <div className="field-row">
                <div className="field">
                  <label>প্রোডাক্টের নাম{editingId ? '' : ' — উপরের ঘর থেকে নিজে তৈরি হয়, চাইলে বদলান'}</label>
                  <input required ref={productNameRef} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, nameAuto: false })} />
                </div>
                {/* A new product takes its one category from the boxes above; more can be added while editing. */}
                {editingId && (
                  <div className="field">
                    <label>Categories</label>
                    <div className="admin-cat-picker">
                      {ALL_CATEGORIES.filter((c) => !isDisabledCategory(c)).map((c) => (
                        <label key={c} className={form.categories.includes(c) ? 'checked' : ''}>
                          <input type="checkbox" checked={form.categories.includes(c)} onChange={() => toggleCategory(c)} />
                          {c}
                        </label>
                      ))}
                    </div>
                    <span style={{ fontSize: '0.72rem', color: '#9a8f8a' }}>Pick one or more — this product will show up under each.</span>
                  </div>
                )}
              </div>
              <div className="field-row">
                <div className="field">
                  <label>দাম (৳) — লিখে Save করলে সাইটে দেখাবে</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    disabled={formHasGrades}
                    placeholder={formHasGrades ? 'কোয়ালিটির দাম দেওয়া আছে (নিচে)' : form.draftPrice ? `সাজেস্টেড: ${form.draftPrice}` : 'খালি রাখলে দাম লুকানো থাকবে'}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                  <div className="admin-price-hint">
                    <span className={`admin-price-badge ${form.priceStatus === 'published' ? 'live' : 'hidden'}`}>
                      {form.priceStatus === 'published' ? 'দাম সাইটে দেখাচ্ছে' : 'দাম লুকানো (WhatsApp বাটন দেখাচ্ছে)'}
                    </span>
                    {(form.draftPrice || form.referencePrice) && (
                      <span>
                        সাজেস্টেড: {form.draftPrice ? formatPrice(form.draftPrice) : '—'}
                        {form.referencePrice ? ` · etel ${formatPrice(form.referencePrice)}` : ''}
                      </span>
                    )}
                    {form.hiddenPrice && <span>লুকানো দাম: {formatPrice(form.hiddenPrice)}</span>}
                    {form.priceNote && <span className="admin-price-note">{form.priceNote}</span>}
                  </div>
                  {editingId && (
                    <div className="admin-price-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={(!form.draftPrice && !formHasGrades) || priceActionBusy}
                        onClick={() => singlePriceAction(editingId, 'publish-suggested')}
                      >
                        সাজেস্টেড দাম পাবলিশ করো
                      </button>
                      {form.priceStatus === 'published' && (
                        <button type="button" className="btn btn-outline btn-sm" disabled={priceActionBusy} onClick={() => singlePriceAction(editingId, 'hide-price')}>
                          দাম লুকাও
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <div className="field admin-quality">
                  <label>কোয়ালিটি ও দাম (ঐচ্ছিক) — যেমন Original, High Quality, IPS</label>
                  {form.qualityOptions.map((g, i) => (
                    <div className="admin-quality-row" key={i}>
                      <input placeholder="কোয়ালিটি (যেমন Original)" value={g.label} onChange={(e) => setGrade(i, { label: e.target.value })} />
                      <input type="number" min="0" step="1" placeholder="দাম ৳" value={g.price} onChange={(e) => setGrade(i, { price: e.target.value })} />
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => removeGrade(i)} aria-label="এই কোয়ালিটি মুছুন">✕</button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-outline btn-sm" onClick={addGrade}>+ কোয়ালিটি যোগ করুন</button>
                  <span className="admin-quality-note">কোয়ালিটি দিলে সাইটে প্রতিটার দাম দেখাবে, কাস্টমার কোয়ালিটি বাছাই করে WhatsApp-এ অর্ডার করবে। Save করলেই দাম সাইটে যাবে।</span>
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label>স্টক (০ = "স্টক জানতে WhatsApp করুন")</label>
                  <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                </div>
                <div className="field admin-check-field">
                  <input
                    type="checkbox"
                    id="published-toggle"
                    checked={form.published !== false}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  <label htmlFor="published-toggle" style={{ margin: 0 }}>
                    সাইটে দেখাও (Published)
                  </label>
                </div>
              </div>

              <details className="admin-more" open={Boolean(editingId)}>
                <summary>আরও অপশন — SKU, মডেল, MOQ, ওয়ারেন্টি, ডিলার দাম</summary>
                <div className="field-row">
                  <div className="field">
                    <label>SKU (খালি রাখলে নিজে তৈরি হবে)</label>
                    <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. NT-DIS-SAMSUNG-GALAXY-A15" />
                  </div>
                  <div className="field">
                    <label>Compare-at price (optional)</label>
                    <input type="number" step="0.01" value={form.compareAt} onChange={(e) => setForm({ ...form, compareAt: e.target.value })} />
                  </div>
                </div>
                <div className="field-row">
                  {editingId && (
                    <div className="field">
                      <label>Brand</label>
                      <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })}>
                        <option value="">— Not brand-specific —</option>
                        {ALL_BRANDS.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="field">
                    <label>যেসব মডেলে লাগে (কমা দিয়ে; খালি রাখলে নামের মডেল)</label>
                    <input
                      value={form.compatibleModels}
                      onChange={(e) => setForm({ ...form, compatibleModels: e.target.value })}
                      placeholder="e.g. Samsung Galaxy A15, Samsung Galaxy A15 5G"
                    />
                  </div>
                </div>
                <div className="field-row">
                  <div className="field">
                    <label>MOQ (minimum order quantity)</label>
                    <input required type="number" min="1" value={form.moq} onChange={(e) => setForm({ ...form, moq: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Dealer price (৳, optional)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.dealerPrice}
                      onChange={(e) => setForm({ ...form, dealerPrice: e.target.value })}
                      placeholder="Falls back to retail price if empty"
                    />
                  </div>
                </div>
                <div className="field-row">
                  <div className="field">
                    <label>Warranty</label>
                    <input value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} placeholder="e.g. 7 Days Testing Warranty" />
                  </div>
                </div>
              </details>
              {form.published === false && (
                <p style={{ color: 'var(--accent, #f5720c)', fontSize: '0.85rem', marginTop: '-8px' }}>
                  This product is hidden from the storefront — customers can't see it until you check "Published"
                  (e.g. once you've set a real price and photo).
                </p>
              )}

              <div className="field">
                <label>ছবি (ঐচ্ছিক, ৮টা পর্যন্ত — প্রথমটা মূল ছবি). না দিলে এই পার্টসের একটা ছবি দেখাবে।</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                  {form.images.map((img, i) => (
                    <div key={i} style={{ position: 'relative' }}>
                      {img ? (
                        <img
                          src={resolveImg(img)}
                          alt={`Product ${i + 1}`}
                          loading="lazy"
                          decoding="async"
                          style={{ width: 72, height: 72, objectFit: 'cover', border: i === 0 ? '2px solid var(--berry)' : '1px solid var(--line)' }}
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }}
                        />
                      ) : (
                        <input
                          autoFocus
                          value={img}
                          onChange={(e) => updateImageUrl(i, e.target.value)}
                          placeholder="Paste image URL"
                          style={{ width: 140, height: 72, fontSize: '0.75rem' }}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        aria-label="Remove image"
                        style={{
                          position: 'absolute', top: -8, right: -8, width: 20, height: 20, borderRadius: '50%',
                          background: '#2b2320', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.7rem', lineHeight: '20px',
                        }}
                      >
                        ×
                      </button>
                      {i === 0 && (
                        <span style={{ position: 'absolute', bottom: -6, left: 0, fontSize: '0.62rem', background: 'var(--berry)', color: '#fff', padding: '1px 5px', borderRadius: 3 }}>
                          Thumbnail
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <label className="btn btn-outline" style={{ padding: '10px 14px', fontSize: '0.8rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    {uploading ? 'Uploading…' : 'Upload photos'}
                    <input type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={onImagesSelected} style={{ display: 'none' }} />
                  </label>
                  <button type="button" className="btn btn-outline" style={{ padding: '10px 14px', fontSize: '0.8rem' }} onClick={addImageUrl}>
                    + Paste URL instead
                  </button>
                </div>
              </div>

              <div className="field">
                <label>বিবরণ (ঐচ্ছিক — খালি রাখলে পার্টস অনুযায়ী ইংরেজি বিবরণ নিজে লেখা হবে)</label>
                <textarea rows={3} value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-berry">{editingId ? 'Save করুন' : 'প্রোডাক্ট যোগ করুন'}</button>
                <button type="button" className="btn btn-outline" onClick={closeProductForm}>বাতিল</button>
                {editingId && (
                  <button type="button" className="btn btn-outline admin-danger" disabled={priceActionBusy} onClick={() => bulkProductAction('delete', [editingId])}>
                    ডিলিট
                  </button>
                )}
              </div>
            </form>
          )}

          {products.length === 0 ? (
            <p>{productSearch ? `No products match "${productSearch}".` : 'No products yet.'}</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        aria-label="Select all products on this page"
                        checked={products.length > 0 && products.every((p) => selectedIds.has(p.id))}
                        onChange={toggleSelectAllOnPage}
                      />
                    </th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Brand</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} data-product-row={p.id} className={editingId === p.id ? 'admin-row-editing' : ''}>
                      <td data-label="Select">
                        <input type="checkbox" aria-label={`Select ${p.name}`} checked={selectedIds.has(p.id)} onChange={() => toggleSelected(p.id)} />
                      </td>
                      <td data-label="Product" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img className="admin-thumb" src={productImg(p, 80)} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }} />
                        <span>
                          {p.name}
                          {p.published === false && <span className="admin-badge admin-badge-hidden" title="কাস্টমাররা এটা দেখতে পায় না">সাইটে নেই</span>}
                          {!p.img && <span className="admin-badge" title="নিজের ছবি নেই — সাইটে এই পার্টসের একটা ছবি দেখাচ্ছে">ছবি নেই</span>}
                        </span>
                      </td>
                      <td data-label="Category">
                        {(p.categories && p.categories.length ? p.categories : [p.category]).join(', ')}
                        {p.images && p.images.length > 1 && (
                          <span style={{ marginLeft: 6, fontSize: '0.7rem', color: '#9a8f8a' }}>· {p.images.length} photos</span>
                        )}
                      </td>
                      <td data-label="Brand">
                        {p.brand ? p.brand : (
                          <span style={{ color: '#9a8f8a', fontStyle: 'italic' }} title="No brand set — this product won't show up when a customer filters the Shop page by brand.">
                            — not set —
                          </span>
                        )}
                      </td>
                      <td data-label="Price">
                        {p.priceStatus === 'published' && p.price > 0 ? (
                          <>
                            {p.qualityOptions?.length > 1
                              ? `${formatPrice(p.qualityOptions[0].price)} – ${formatPrice(p.qualityOptions[p.qualityOptions.length - 1].price)}`
                              : formatPrice(p.price)}{' '}
                            <span className="admin-price-badge live">Live</span>
                          </>
                        ) : (
                          <>
                            <span className="admin-price-badge hidden" title="প্রোডাক্ট সাইটে আছে, শুধু দাম লুকানো — কাস্টমার 'দাম জানতে WhatsApp করুন' দেখে">দাম লুকানো</span>{' '}
                            <span style={{ color: '#9a8f8a', fontSize: '0.78rem' }}>
                              {p.draftPrice ? `সাজেস্টেড ${formatPrice(p.draftPrice)}` : 'সাজেস্টেড দাম নেই'}
                            </span>
                          </>
                        )}
                      </td>
                      <td data-label="Stock">{p.stock}</td>
                      <td data-label="Actions">
                        <div className="admin-row-actions">
                          <button type="button" className="remove-link" onClick={() => startEdit(p)}>এডিট</button>
                          <button type="button" className="remove-link" disabled={priceActionBusy} title={p.published === false ? 'আবার সাইটে দেখাও' : 'সাইট থেকে লুকাও (মুছবে না)'} onClick={() => bulkProductAction(p.published === false ? 'show' : 'hide', [p.id])}>
                            {p.published === false ? 'দেখাও' : 'লুকাও'}
                          </button>
                          <button type="button" className="remove-link admin-danger-link" disabled={priceActionBusy} onClick={() => bulkProductAction('delete', [p.id])}>ডিলিট</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {productTotalPages > 1 && (
            <div className="admin-pager">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={productPage <= 1}
                onClick={() => loadProducts(productPage - 1)}
              >
                Previous
              </button>
              <span>
                Page {productPage} of {productTotalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={productPage >= productTotalPages}
                onClick={() => loadProducts(productPage + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'orders' && (
        <div style={{ paddingBottom: 80 }}>
          <div className="admin-filters">
            <select
              className="select"
              value={orderStatusFilter}
              onChange={(e) => {
                const status = e.target.value;
                setOrderStatusFilter(status);
                loadOrders(1, status);
              }}
            >
              <option value="">All statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {orderTotal} order{orderTotal === 1 ? '' : 's'} total
            </span>
          </div>
          {orders.length === 0 ? (
            <p>No orders yet.</p>
          ) : (
            orders.map((o) => (
              <div className="order-card" key={o.id}>
                <div className="order-card-head">
                  <div>
                    {/* Short code matches what the customer was actually told
                        (SMS/email/Invoice all use the same last-8 format) —
                        full id is still there via the title tooltip for admins
                        who need to copy/paste the exact internal id. */}
                    <strong title={o.id}>Order #{o.id.slice(-8).toUpperCase()}</strong>
                    {!o.userId && (
                      <span className="card-tag" style={{ marginLeft: 8, background: 'var(--muted)', fontSize: '0.68rem' }}>Guest</span>
                    )}
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      {o.shipping?.name} · {o.shipping?.city} · {new Date(o.createdAt).toLocaleString()}
                    </div>
                    {o.courierTrackingCode && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 2 }}>
                        📦 Steadfast: {o.courierTrackingCode} {o.courierStatus ? `(${o.courierStatus})` : ''}
                      </div>
                    )}
                  </div>
                  <select
                    className="select"
                    value={o.status}
                    onChange={(e) => onStatusChange(o.id, e.target.value)}
                    style={{ fontSize: '0.78rem', padding: '6px 10px' }}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="summary-row total">
                  <span>{o.items.length} item(s)</span>
                  <span>{formatPrice(o.total)}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: 10 }}
                  onClick={() => setExpandedOrderId(expandedOrderId === o.id ? null : o.id)}
                >
                  {expandedOrderId === o.id ? 'Hide details' : 'View details'}
                </button>

                {expandedOrderId === o.id && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 16, fontSize: '0.85rem' }}>
                      <div>
                        <strong>Ship to</strong>
                        <div style={{ color: 'var(--muted)' }}>
                          {o.shipping?.name}<br />
                          {o.shipping?.phone}<br />
                          {o.shipping?.email}<br />
                          {o.shipping?.address}, {o.shipping?.city}
                        </div>
                      </div>
                      <div>
                        <strong>Payment</strong>
                        <div style={{ color: 'var(--muted)' }}>
                          Method: {o.paymentMethod === 'cod' ? 'Cash on delivery' : o.paymentMethod}<br />
                          {o.couponCode && <>Coupon: {o.couponCode}<br /></>}
                          {o.transactionId && <>Transaction ID: {o.transactionId}<br /></>}
                        </div>
                      </div>
                    </div>

                    {o.items.map((i) => (
                      <div className="mini-item" key={i.productId}>
                        <img
                          src={resolveImg(i.img)}
                          alt={i.name}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600 }}>{i.name}</div>
                          <div style={{ color: 'var(--muted)' }}>Qty {i.qty} &times; {formatPrice(i.price)}</div>
                        </div>
                        <div style={{ fontWeight: 700 }}>{formatPrice(i.price * i.qty)}</div>
                      </div>
                    ))}

                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span>{formatPrice(o.subtotal)}</span>
                    </div>
                    {o.discount > 0 && (
                      <div className="summary-row">
                        <span>Discount</span>
                        <span>-{formatPrice(o.discount)}</span>
                      </div>
                    )}
                    <div className="summary-row">
                      <span>Shipping</span>
                      <span>{formatPrice(o.shippingFee)}</span>
                    </div>
                    {o.tax > 0 && (
                      <div className="summary-row">
                        <span>Tax</span>
                        <span>{formatPrice(o.tax)}</span>
                      </div>
                    )}
                    <div className="summary-row total">
                      <span>Total</span>
                      <span>{formatPrice(o.total)}</span>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
          {orderTotalPages > 1 && (
            <div className="admin-pager">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={orderPage <= 1}
                onClick={() => loadOrders(orderPage - 1, orderStatusFilter)}
              >
                Previous
              </button>
              <span>
                Page {orderPage} of {orderTotalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={orderPage >= orderTotalPages}
                onClick={() => loadOrders(orderPage + 1, orderStatusFilter)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
      {tab === 'coupons' && (
        <div style={{ paddingBottom: 80 }}>
          <form onSubmit={onCreateCoupon} className="form-panel wide" style={{ marginBottom: 30 }}>
            {couponError && <div className="form-error">{couponError}</div>}
            <div className="field-row">
              <div className="field">
                <label>Code</label>
                <input
                  required
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  placeholder="SAVE10"
                />
              </div>
              <div className="field">
                <label>Type</label>
                <select value={couponForm.type} onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}>
                  <option value="percent">Percent off</option>
                  <option value="fixed">Fixed amount off</option>
                </select>
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Value {couponForm.type === 'percent' ? '(%)' : '(৳)'}</label>
                <input required type="number" step="0.01" max={couponForm.type === 'percent' ? 100 : undefined} value={couponForm.value} onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })} />
              </div>
              <div className="field">
                <label>Minimum order (৳, optional)</label>
                <input type="number" step="0.01" value={couponForm.minSubtotal} onChange={(e) => setCouponForm({ ...couponForm, minSubtotal: e.target.value })} />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Max total uses (optional)</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Unlimited"
                  value={couponForm.usageLimit}
                  onChange={(e) => setCouponForm({ ...couponForm, usageLimit: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Max uses per customer (optional)</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Unlimited"
                  value={couponForm.usageLimitPerCustomer}
                  onChange={(e) => setCouponForm({ ...couponForm, usageLimitPerCustomer: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Expires on (optional)</label>
                <input
                  type="date"
                  value={couponForm.expiresAt}
                  onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                />
              </div>
            </div>
            <button className="btn btn-berry">Create coupon</button>
          </form>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min order</th>
                  <th>Limits</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td data-label="Code"><strong>{c.code}</strong></td>
                    <td data-label="Discount">{c.type === 'percent' ? `${c.value}%` : formatPrice(c.value)}</td>
                    <td data-label="Min order">{c.minSubtotal ? formatPrice(c.minSubtotal) : '—'}</td>
                    <td data-label="Limits" style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                      {!c.usageLimit && !c.usageLimitPerCustomer && !c.expiresAt
                        ? 'Unlimited'
                        : [
                            c.usageLimit ? `${c.usageLimit} total` : null,
                            c.usageLimitPerCustomer ? `${c.usageLimitPerCustomer}/customer` : null,
                            c.expiresAt ? `until ${new Date(c.expiresAt).toLocaleDateString()}` : null,
                          ]
                            .filter(Boolean)
                            .join(', ')}
                    </td>
                    <td data-label="Status">{c.active ? 'Active' : 'Disabled'}</td>
                    <td data-label="Actions">
                      <button className="remove-link" style={{ marginRight: 12 }} onClick={() => onToggleCoupon(c)}>
                        {c.active ? 'Disable' : 'Enable'}
                      </button>
                      <button className="remove-link" onClick={() => onDeleteCoupon(c.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && (
                  <tr><td colSpan={6}>No coupons yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'dealers' && (
        <div style={{ paddingBottom: 80 }}>
          <div className="admin-toolbar">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['pending', 'approved', 'rejected', ''].map((s) => (
                <button
                  key={s || 'all'}
                  className={`tab ${dealerFilter === s ? 'active' : ''}`}
                  style={{ padding: '8px 16px' }}
                  onClick={() => {
                    setDealerFilter(s);
                    loadDealers(s);
                  }}
                >
                  {s || 'All'}
                </button>
              ))}
            </div>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Business</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Discount %</th>
                  <th>Applied</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {dealers.map((d) => (
                  <tr key={d.id}>
                    <td data-label="Business">
                      <strong>{d.businessName || '—'}</strong>
                      <div style={{ fontSize: '0.76rem', color: '#9a8f8a' }}>{d.address || ''}</div>
                      {d.dealerVerifiedAt && <span className="dealer-status-pill" style={{ marginTop: 4, display: 'inline-block' }}>✓ Verified</span>}
                      {d.tradeLicenseUrl && (
                        <div style={{ marginTop: 4 }}>
                          <a href={resolveImg(d.tradeLicenseUrl)} target="_blank" rel="noreferrer" style={{ fontSize: '0.76rem', color: 'var(--berry)', fontWeight: 600 }}>
                            📄 View trade license
                          </a>
                        </div>
                      )}
                    </td>
                    <td data-label="Contact">
                      {d.name}<br />
                      <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{d.email} · {d.phone}</span>
                    </td>
                    <td data-label="Status"><span className={`status-badge status-${d.dealerStatus === 'approved' ? 'paid' : d.dealerStatus === 'rejected' ? 'cancelled' : 'processing'}`}>{d.dealerStatus}</span></td>
                    <td data-label="Discount %">
                      <input
                        type="number"
                        className="select"
                        style={{ width: 70 }}
                        defaultValue={d.dealerDiscountPercent}
                        onBlur={(e) => {
                          const v = parseFloat(e.target.value) || 0;
                          if (v !== d.dealerDiscountPercent) setDealerDiscount(d.id, v);
                        }}
                      />
                    </td>
                    <td data-label="Applied" style={{ fontSize: '0.8rem' }}>{new Date(d.createdAt).toLocaleDateString()}</td>
                    <td data-label="Actions">
                      <div style={{ display: 'flex', gap: 6 }}>
                        {d.dealerStatus !== 'approved' && (
                          <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => setDealerStatus(d.id, 'approved')}>Approve</button>
                        )}
                        {d.dealerStatus !== 'rejected' && (
                          <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => setDealerStatus(d.id, 'rejected')}>Reject</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {dealers.length === 0 && <tr><td colSpan={6}>No dealer applications in this view.</td></tr>}
              </tbody>
            </table>
          </div>
          {dealerTotalPages > 1 && (
            <div className="admin-pager">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={dealerPage <= 1}
                onClick={() => loadDealers(dealerFilter, dealerPage - 1)}
              >
                Previous
              </button>
              <span>
                Page {dealerPage} of {dealerTotalPages} ({dealerTotal} total)
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={dealerPage >= dealerTotalPages}
                onClick={() => loadDealers(dealerFilter, dealerPage + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'quotes' && (
        <div style={{ paddingBottom: 80 }}>
          <div className="admin-toolbar">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['pending', 'responded', 'closed', ''].map((s) => (
                <button
                  key={s || 'all'}
                  className={`tab ${quoteFilter === s ? 'active' : ''}`}
                  style={{ padding: '8px 16px' }}
                  onClick={() => {
                    setQuoteFilter(s);
                    loadQuotes(s);
                  }}
                >
                  {s || 'All'}
                </button>
              ))}
            </div>
          </div>
          {quotes.length === 0 ? (
            <div className="empty-state"><p>No RFQs in this view.</p></div>
          ) : (
            quotes.map((q) => (
              <div className="order-card" key={q.id}>
                <div className="order-card-head">
                  <div>
                    <strong>{q.name}</strong>{q.businessName ? ` · ${q.businessName}` : ''}
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{q.email} · {q.phone} · {new Date(q.createdAt).toLocaleDateString()}</div>
                  </div>
                  <span className={`status-badge status-${q.status === 'closed' ? 'cancelled' : q.status === 'responded' ? 'paid' : 'processing'}`}>{q.status}</span>
                </div>
                <div style={{ fontSize: '0.86rem', marginBottom: 10 }}>
                  {(q.items || []).map((i, idx) => (
                    <div key={idx}>• {i.name} × {i.qty}{i.sku ? ` (${i.sku})` : ''}</div>
                  ))}
                </div>
                {q.message && <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: 10 }}>"{q.message}"</p>}
                <div className="field-row">
                  <div className="field">
                    <label>Admin note</label>
                    <input
                      defaultValue={q.adminNote || ''}
                      onBlur={(e) => e.target.value !== (q.adminNote || '') && updateQuote(q.id, { adminNote: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Quoted total (৳)</label>
                    <input
                      type="number"
                      defaultValue={q.quotedTotal || ''}
                      onBlur={(e) => {
                        const v = e.target.value;
                        if (parseFloat(v) !== q.quotedTotal) updateQuote(q.id, { quotedTotal: v });
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {q.status !== 'responded' && (
                    <button className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={() => updateQuote(q.id, { status: 'responded' })}>Mark responded</button>
                  )}
                  {q.status !== 'closed' && (
                    <button className="btn btn-outline" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={() => updateQuote(q.id, { status: 'closed' })}>Close</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'data' && (
        <div style={{ paddingBottom: 80 }}>
          {lowStock.length > 0 && (
            <div className="analytics-panel" style={{ borderLeft: '4px solid #a13a3a' }}>
              <h3>⚠️ Low Stock Alert ({lowStock.length})</h3>
              {lowStock.slice(0, 10).map((p) => (
                <div className="top-product-row" key={p.id}>
                  <span className="tp-name">{p.name} {p.sku ? `(${p.sku})` : ''}</span>
                  <span className="tp-qty">{p.stock} left</span>
                </div>
              ))}
            </div>
          )}

          <div className="analytics-panel">
            <h3>ছবি একসাথে আপলোড</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--muted)', marginBottom: 14, lineHeight: 1.7 }}>
              অনেক ছবি একসাথে দিন। প্রতিটা ছবির ফাইলের নাম হবে প্রোডাক্টের <strong>SKU</strong> বা লিংকের শেষ অংশ —
              যেমন <code>NT-DIS-SAMSUNG-GALAXY-A15.jpg</code> বা <code>samsung-galaxy-a15-display.jpg</code>।
              একই প্রোডাক্টের আরও ছবি: <code>…-2.jpg</code>, <code>…-3.jpg</code>। ছবি নিজে থেকেই ছোট (১৬০০px) হয়ে আপলোড হবে,
              আর প্রথম ছবিটা প্রোডাক্টের মূল ছবি হবে।
            </p>
            <label className="btn btn-primary" style={{ cursor: photoBusy ? 'wait' : 'pointer' }}>
              {photoBusy ? `আপলোড হচ্ছে… ${photoProgress ? `${photoProgress.done}/${photoProgress.total}` : ''}` : '🖼️ ছবি বাছাই করুন'}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={photoBusy} onChange={uploadProductPhotos} />
            </label>
            {photoResults.length > 0 && (
              <div className="photo-results">
                <p>
                  <strong>{photoResults.filter((r) => r.status === 'ok').length}</strong>টা যোগ হয়েছে ·{' '}
                  <strong>{photoResults.filter((r) => r.status !== 'ok').length}</strong>টার প্রোডাক্ট পাওয়া যায়নি
                </p>
                <ul>
                  {photoResults.slice(0, 60).map((r) => (
                    <li key={r.file} className={r.status === 'ok' ? 'ok' : 'miss'}>
                      {r.file} → {r.status === 'ok' ? `${r.product}${r.extra ? ' (আরও একটা ছবি)' : ''}` : 'প্রোডাক্ট পাওয়া যায়নি — ফাইলের নাম SKU দিয়ে দিন'}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="analytics-panel">
            <h3>Excel Import / Export</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--muted)', marginBottom: 16 }}>
              Export the full catalog to .xlsx for offline editing, or bulk-import products from a spreadsheet —
              rows are matched to existing products by SKU (matching SKU updates it, new SKU creates it).
              Required columns: <code>name</code>, <code>category</code>. A row with a <code>price</code> publishes that
              price; an empty <code>price</code> leaves the product's price (and whether it's shown) unchanged — new
              products without a price are created with a hidden price.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="btn btn-outline" disabled={exportBusy} onClick={exportProductsToExcel}>
                {exportBusy ? 'Exporting…' : '📤 Export Products (.xlsx)'}
              </button>
              <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                {importBusy ? 'Importing…' : '📥 Import Products (.xlsx)'}
                <input type="file" accept=".xlsx,.xls,.csv" hidden disabled={importBusy} onChange={importProductsFromExcel} />
              </label>
            </div>
            {importResult && (
              <div style={{ marginTop: 16, fontSize: '0.84rem' }}>
                <p><strong>{importResult.created}</strong> created, <strong>{importResult.updated}</strong> updated.</p>
                {importResult.errors.length > 0 && (
                  <ul style={{ color: '#a13a3a' }}>
                    {importResult.errors.map((er, i) => (
                      <li key={i}>Row {er.row}: {er.error}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="analytics-panel">
            <h3>Backup &amp; Restore</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--muted)', marginBottom: 16 }}>
              A JSON snapshot of your products, coupons, and dealer accounts — useful for quick recovery or
              migrating between environments. This is an application-level backup, not a substitute for real
              database backups (configure automated Postgres backups at your hosting provider too).
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn btn-outline" disabled={backupBusy} onClick={exportBackup}>
                {backupBusy ? 'Preparing…' : '💾 Download Backup (.json)'}
              </button>
              <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                {restoreBusy ? 'Restoring…' : '♻️ Restore Products from Backup'}
                <input type="file" accept=".json" hidden disabled={restoreBusy} onChange={restoreBackup} />
              </label>
            </div>
          </div>
        </div>
      )}

      {tab === 'banners' && (
        <div style={{ paddingBottom: 80, maxWidth: 720 }}>
          <div className="form-panel wide">
            <h3 style={{ marginBottom: 10 }}>Homepage banners</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 16, fontSize: '0.85rem' }}>
              Images shown in the homepage's top carousel. Upload one or more images, optionally point each at a
              page (e.g. <code>/shop?category=Display</code>) or an external link. While at least one banner is
              active, it replaces the default hero slides — turn all banners off (or delete them) to go back to the
              default.
            </p>

            <label className="btn btn-primary" style={{ cursor: 'pointer', marginBottom: 20, display: 'inline-block' }}>
              {bannerUploading ? 'Uploading…' : '+ Upload banner image(s)'}
              <input type="file" accept="image/*" multiple hidden disabled={bannerUploading} onChange={onBannerImageSelected} />
            </label>

            {banners.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No banners yet — the homepage is showing the default hero slides.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {banners.map((b, i) => (
                  <div key={b.id} className={`admin-banner-row ${b.active ? '' : 'inactive'}`}>
                    <img
                      src={resolveImg(b.imageUrl)}
                      alt=""
                      className="admin-banner-thumb"
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }}
                    />
                    <div className="admin-banner-fields">
                      <div className="field" style={{ marginBottom: 6 }}>
                        <input
                          placeholder="Link (optional) — e.g. /shop?category=Display"
                          defaultValue={b.linkUrl || ''}
                          onBlur={(e) => {
                            if (e.target.value !== (b.linkUrl || '')) updateBanner(b.id, { linkUrl: e.target.value });
                          }}
                        />
                      </div>
                      <div className="field" style={{ marginBottom: 6 }}>
                        <input
                          placeholder="Alt text (describe the image, e.g. Wholesale mobile display parts on shelf) — for accessibility and SEO"
                          defaultValue={b.altText || ''}
                          onBlur={(e) => {
                            if (e.target.value !== (b.altText || '')) updateBanner(b.id, { altText: e.target.value });
                          }}
                        />
                      </div>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.82rem' }}>
                        <input type="checkbox" checked={b.active} onChange={(e) => updateBanner(b.id, { active: e.target.checked })} />
                        Active
                      </label>
                    </div>
                    <div className="admin-banner-actions">
                      <button type="button" className="btn btn-outline btn-sm" disabled={i === 0} onClick={() => moveBanner(i, -1)} aria-label="Move up">↑</button>
                      <button type="button" className="btn btn-outline btn-sm" disabled={i === banners.length - 1} onClick={() => moveBanner(i, 1)} aria-label="Move down">↓</button>
                      <button type="button" className="btn btn-outline btn-sm admin-danger" onClick={() => deleteBanner(b.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div style={{ paddingBottom: 80, maxWidth: 480 }}>
          <div className="form-panel wide">
            <h3 style={{ marginBottom: 10 }}>WhatsApp sales &amp; order number</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 16, fontSize: '0.85rem' }}>
              Every customer WhatsApp button—price, stock, product order, support and bulk quotation—opens this
              number. Save a new number here; no deploy is needed. Use country code, for example 8801XXXXXXXXX.
            </p>
            <form onSubmit={onSaveWhatsappNumber}>
              <div className="field">
                <label>WhatsApp number</label>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={whatsappNumberInput}
                  onChange={(e) => setWhatsappNumberInput(e.target.value)}
                  placeholder="8801XXXXXXXXX"
                />
              </div>
              <button className="btn btn-berry" disabled={savingWhatsappNumber}>
                {savingWhatsappNumber ? 'Saving…' : 'Save WhatsApp number'}
              </button>
            </form>
          </div>

          <div className="form-panel wide" style={{ marginTop: 24 }}>
            <h3 style={{ marginBottom: 10 }}>Delivery charge</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 16, fontSize: '0.85rem' }}>
              Checkout charges by city: ৳100 inside Dhaka, ৳120 outside Dhaka (2–3 business days) — that is what
              customers are charged, whatever this legacy flat fee says. It is kept only as a reference value.
            </p>
            <form onSubmit={onSaveDeliveryFee}>
              <div className="field">
                <label>Delivery fee (৳)</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={deliveryFeeInput}
                  onChange={(e) => setDeliveryFeeInput(e.target.value)}
                />
              </div>
              <button className="btn btn-berry" disabled={savingDeliveryFee}>
                {savingDeliveryFee ? 'Saving…' : 'Save'}
              </button>
            </form>
          </div>

          <div className="form-panel wide" style={{ marginTop: 24 }}>
            <h3 style={{ marginBottom: 10 }}>Online payment (SSLCommerz)</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 16, fontSize: '0.85rem' }}>
              Shows "Online Payment" as a checkout option alongside Cash on Delivery. Takes effect immediately —
              no deploy needed.
            </p>
            {!sslcommerzConfigured && (
              <p style={{ background: '#fdf0e6', color: '#a15c00', padding: '10px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', marginBottom: 14 }}>
                SSLCOMMERZ_STORE_ID / SSLCOMMERZ_STORE_PASSWORD aren't set on the server yet — turning this on will
                show the option, but customers who pick it will hit a payment error until those are added in the
                Render dashboard's Environment settings.
              </p>
            )}
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={onlinePaymentEnabled} disabled={savingOnlinePayment} onChange={onToggleOnlinePayment} />
              Enable online payment at checkout
            </label>
          </div>

          <div className="form-panel wide" style={{ marginTop: 24 }}>
            <h3 style={{ marginBottom: 10 }}>Homepage announcement</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 16, fontSize: '0.85rem' }}>
              A scrolling notice bar at the top of the homepage — delivery/return policy, a temporary notice, etc.
              Takes effect immediately, no deploy needed.
            </p>
            <form onSubmit={onSaveAnnouncement}>
              <div className="field">
                <label>Announcement text</label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="e.g. ডেলিভারি চার্জটা অগ্রিম পেমেন্ট করতে হবে, বাকি টাকা পণ্য হাতে পেয়ে..."
                />
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <input type="checkbox" checked={announcementEnabled} onChange={(e) => setAnnouncementEnabled(e.target.checked)} />
                Show on homepage
              </label>
              <div>
                <button className="btn btn-berry" disabled={savingAnnouncement}>
                  {savingAnnouncement ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {tab === 'security' && (
        <div style={{ paddingBottom: 80, maxWidth: 480 }}>
          <div className="form-panel wide">
            <h3 style={{ marginBottom: 10 }}>Two-factor authentication</h3>
            {twoFAError && <div className="form-error">{twoFAError}</div>}

            {twoFA.enabled && !setupData && (
              <div>
                <p style={{ color: '#2e7d32', marginBottom: 16 }}>2FA is enabled on this account.</p>
                <button className="btn btn-outline" onClick={onDisableTwoFA}>Disable 2FA</button>
              </div>
            )}

            {!twoFA.enabled && !setupData && (
              <div>
                <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
                  2FA is off. Turn it on so a stolen password alone isn't enough to access the admin panel.
                </p>
                <button className="btn btn-berry" onClick={onStartTwoFASetup}>Set up 2FA</button>
              </div>
            )}

            {setupData && (
              <form onSubmit={onEnableTwoFA}>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 12 }}>
                  Scan this QR code with Google Authenticator, Authy, or 1Password, then enter the 6-digit code it shows.
                </p>
                <img src={setupData.qrCode} alt="2FA QR code" style={{ width: 180, height: 180, marginBottom: 12 }} />
                <p style={{ fontSize: '0.75rem', color: '#9a8f8a', marginBottom: 16, wordBreak: 'break-all' }}>
                  Can't scan? Enter this key manually: <code>{setupData.secret}</code>
                </p>
                <div className="field">
                  <label>Verification code</label>
                  <input
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={twoFACode}
                    onChange={(e) => setTwoFACode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                  />
                </div>
                <button className="btn btn-berry" disabled={twoFACode.length !== 6}>Confirm and enable</button>
              </form>
            )}
          </div>

          <div className="form-panel wide" style={{ marginTop: 24 }}>
            <h3 style={{ marginBottom: 10 }}>Admin accounts</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 12, fontSize: '0.85rem' }}>
              Anyone with an admin account has full access to orders, products, and store settings — only add people you trust.
            </p>
            {admins.length > 0 && (
              <ul className="admin-accounts">
                {admins.map((a) => {
                  const expiry = a.adminExpiresAt ? new Date(a.adminExpiresAt).getTime() : null;
                  const expired = expiry !== null && expiry <= now;
                  const isMe = me?.id === a.id;
                  return (
                    <li key={a.id} className={expired ? 'expired' : ''}>
                      <div className="admin-account-info">
                        <strong>{a.name}{isMe && ' (you)'}</strong>
                        <span>{a.email}</span>
                      </div>
                      <span className={`admin-access-badge ${expiry === null ? 'permanent' : expired ? 'expired' : 'temporary'}`}>
                        {expiry === null ? 'Permanent' : expired ? 'Expired' : `⏱ ${formatTimeLeft(expiry - now)}`}
                      </span>
                      {iAmPermanent && !isMe && (
                        <div className="admin-account-actions">
                          {expiry !== null && (
                            <>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => changeAdminAccess(a, 10)}>
                                +10 min
                              </button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => changeAdminAccess(a, 20)}>
                                +20 min
                              </button>
                            </>
                          )}
                          <button type="button" className="btn btn-outline btn-sm admin-danger" onClick={() => removeAdmin(a)}>
                            Remove
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {iAmPermanent ? (
              <>
                <h4 style={{ marginBottom: 10 }}>Add a new admin</h4>
                {newAdminError && <div className="form-error">{newAdminError}</div>}
                <form onSubmit={onCreateAdmin}>
                  <div className="field">
                    <label>Name</label>
                    <input required value={newAdminForm.name} onChange={(e) => setNewAdminForm((f) => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label>Email</label>
                    <input required type="email" value={newAdminForm.email} onChange={(e) => setNewAdminForm((f) => ({ ...f, email: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label>Password</label>
                    <input
                      required
                      type="password"
                      minLength={8}
                      value={newAdminForm.password}
                      onChange={(e) => setNewAdminForm((f) => ({ ...f, password: e.target.value }))}
                      placeholder="8+ characters, with a letter and number"
                    />
                  </div>
                  <div className="field">
                    <label>Access time</label>
                    <select value={newAdminForm.durationMinutes} onChange={(e) => setNewAdminForm((f) => ({ ...f, durationMinutes: e.target.value }))}>
                      {ADMIN_DURATIONS.map((d) => (
                        <option key={d.value || 'permanent'} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                    <span className="admin-field-hint">
                      {newAdminForm.durationMinutes
                        ? 'Access switches off by itself when the time is up. Temporary admins can\'t add or remove admins.'
                        : 'A permanent admin keeps full access until you remove them.'}
                    </span>
                  </div>
                  <button className="btn btn-berry">Create admin account</button>
                </form>
              </>
            ) : (
              me && <p className="admin-field-hint">Only a permanent admin can add or remove admin accounts.</p>
            )}
          </div>
        </div>
      )}
      {tab === 'audit' && (
        <div style={{ paddingBottom: 80 }}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Admin</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td data-label="When" style={{ whiteSpace: 'nowrap' }}>{new Date(log.createdAt).toLocaleString()}</td>
                    <td data-label="Admin">{log.adminName}</td>
                    <td data-label="Action">{log.action}</td>
                    <td data-label="Details" style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {log.details ? Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(', ') : '—'}
                    </td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr><td colSpan={4}>No admin activity recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
