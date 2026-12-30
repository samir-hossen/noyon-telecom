import { Router } from 'express';
import { getOnlinePaymentEnabled, getAnnouncement, getWhatsappNumber } from '../utils/settings.js';
import { DELIVERY_FEE_INSIDE_DHAKA, DELIVERY_FEE_OUTSIDE_DHAKA } from '../utils/delivery.js';
import { setPublicJsonCacheControl } from '../utils/cacheControl.js';

const router = Router();

// Public, read-only storefront settings. Delivery is charged by city
// (৳100 inside Dhaka / ৳120 outside, utils/delivery.js); the legacy flat
// admin fee is no longer charged anywhere, so it is not published here —
// it still read 150 while checkout/feed/schema all said 100/120
// (audit 2026-12-30). `deliveryFee` stays as the outside-Dhaka estimate
// for older cached bundles. Never contains anything sensitive, so a
// short public cache is safe.
router.get('/public', async (req, res, next) => {
  try {
    setPublicJsonCacheControl(req, res, 'public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=86400');
    const [onlinePaymentEnabled, announcement, whatsappNumber] = await Promise.all([
      getOnlinePaymentEnabled(),
      getAnnouncement(),
      getWhatsappNumber(),
    ]);
    // Lets the Contact page show the real configured support address
    // instead of a hardcoded one baked into frontend source — this is
    // already the same address contact/quote/order-alert emails are sent
    // to (see contact.routes.js etc.), just surfaced here for display too.
    // It's a support inbox meant to be public-facing, same as the phone
    // number/address already shown on that page — not a secret.
    const contactEmail = process.env.STORE_CONTACT_EMAIL || 'support@noyontelecom.com';
    // Same reasoning as contactEmail above — was hardcoded directly in
    // frontend JSX/JSON-LD in three separate places (Footer, Contact,
    // index.html's static Organization block), so changing or removing the
    // page needed a code deploy. `|| null` (not a fallback URL) since an
    // unset/removed Facebook page should just hide the link entirely rather
    // than ever guess a URL.
    const facebookUrl = process.env.SOCIAL_FACEBOOK_URL || null;
    res.json({
      deliveryFee: DELIVERY_FEE_OUTSIDE_DHAKA,
      deliveryFees: { insideDhaka: DELIVERY_FEE_INSIDE_DHAKA, outsideDhaka: DELIVERY_FEE_OUTSIDE_DHAKA },
      onlinePaymentEnabled, announcement, whatsappNumber, contactEmail, facebookUrl,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
