// Published blog guide slugs — the single backend copy, shared by the
// sitemap (routes/sitemap.routes.js) and the SPA catch-all redirect/404
// logic (seo/pages.js). Kept in sync by hand with
// frontend/src/content/blogPosts.js — the frontend and backend are
// separate deployable packages (no shared import between them), and this
// list only changes when a new guide is published.
// The battery guide ('original-vs-copy-battery-chenar-upay') is left out on
// purpose while the battery section is OFF — no battery URLs in the sitemap.
export const BLOG_SLUGS = [
  'oled-vs-lcd-display-kena-guide',
  'charging-port-noshto-hoyar-karon',
  'mobile-servicing-business-suru-korte-parts-stock',
  'paikari-mobile-parts-kenar-age-7-bishoy',
  'charging-logic-board-kenar-guide',
  'mobile-back-glass-model-color-guide',
  'loudspeaker-vs-ear-speaker-difference',
  'original-vs-copy-display-chenar-upay',
  'iphone-samsung-display-dam-guide',
  'display-laganor-por-touch-alo-somossha',
  'gulistan-theke-paikari-mobile-parts-kena-delivery-guide',
  'ek-pis-display-parts-khucra-kena-guide',
  'delivery-warranty-return-guide',
  'brand-onujayi-mobile-display-dam-guide',
  'charging-logic-charging-port-dam-guide',
  'mobile-camera-dam-guide',
  'mobile-back-glass-dam-guide',
  'mobile-speaker-flex-dam-guide',
  'mobile-middle-frame-dam-guide',
  'mobile-sim-tray-logic-board-dam-guide',
  'samsung-display-dam-guide',
  'xiaomi-display-dam-guide',
  'vivo-display-dam-guide',
  'oppo-display-dam-guide',
  'realme-display-dam-guide',
  'infinix-display-dam-guide',
  'tecno-display-dam-guide',
  'iphone-display-dam-guide',
  'honor-display-dam-guide',
  'motorola-display-dam-guide',
  'huawei-display-dam-guide',
  'oneplus-display-dam-guide',
  'nokia-display-dam-guide',
  'itel-display-dam-guide',
  'google-pixel-display-dam-guide',
  'htc-display-dam-guide',
  'sony-display-dam-guide',
  'asus-display-dam-guide',
  'blackberry-display-dam-guide',
  'nothing-display-dam-guide',
  'bangladeshe-mobile-display-parts-kothay-kinben',
  'mobile-spare-parts-dam-list-bangladesh',
  'display-lagate-koto-khoroch-fitting-guide',
  'display-grade-dam-parthokko-original-copy-guide',
  'crown-lcd-mane-ki-display-kena-guide',
  'mobile-camera-glass-dam-kena-guide',
  'backshell-vs-back-glass-parthokko-guide',
];

// Topic hub slugs (/blog/topic/<slug>/) — mirror of BLOG_TOPICS in
// frontend/src/content/blogPosts.js, for sitemap + route resolution.
export const BLOG_TOPIC_SLUGS = [
  'display-dam',
  'display-kena-somossha',
  'charging-parts',
  'camera-back-glass-frame',
  'speaker-flex-sim-parts',
  'paikari-khucra-kena',
];
