// Search Console opportunity displays (high impressions, positions 3-11):
// exact "<model> display price in Bangladesh" anchors. Mirror of
// POPULAR_DISPLAYS in backend/src/seo/content.js — keep the two in sync;
// the frontend and backend are separate packages with no shared import.
export const POPULAR_DISPLAYS = [
  { name: 'Infinix Hot 60 Pro Plus Display Price in Bangladesh', path: '/product/infinix-hot-60-pro-plus-display' },
  { name: 'Motorola Moto G85 Display Price in Bangladesh', path: '/product/motorola-moto-g85-display' },
  { name: 'Tecno Spark 40 Pro Display Price in Bangladesh', path: '/product/tecno-spark-40-pro-display' },
  { name: 'Infinix Hot 60 Pro Display Price in Bangladesh', path: '/product/infinix-hot-60-pro-display' },
  { name: 'OnePlus 10 Pro Display Price in Bangladesh', path: '/product/oneplus-10-pro-display' },
  { name: 'Infinix Hot 50 Pro Plus Display Price in Bangladesh', path: '/product/infinix-hot-50-pro-plus-display' },
  { name: 'Xiaomi Redmi 13C Display Price in Bangladesh', path: '/product/xiaomi-redmi-13c-display' },
  { name: 'Infinix Smart 9 Display Price in Bangladesh', path: '/product/infinix-smart-9-display' },
  { name: 'Tecno Camon 40 Display Price in Bangladesh', path: '/product/tecno-camon-40-display' },
  { name: 'Infinix Hot 50 Pro 4G Display Price in Bangladesh', path: '/product/infinix-hot-50-pro-4g-display' },
  { name: 'Infinix Smart 8 Display Price in Bangladesh', path: '/product/infinix-smart-8-display' },
  { name: 'Tecno Camon 40 Pro 4G Display Price in Bangladesh', path: '/product/tecno-camon-40-pro-4g-display' },
  { name: 'Infinix Smart 10 Display Price in Bangladesh', path: '/product/infinix-smart-10-display' },
  { name: 'Realme C75 Display Price in Bangladesh', path: '/product/realme-c75-display' },
  { name: 'Oppo Reno 8T 4G Display Price in Bangladesh', path: '/product/oppo-reno-8t-4g-display' },
  { name: 'Itel S25 Display Price in Bangladesh', path: '/product/itel-s25-display' },
  { name: 'Realme C61 Display Price in Bangladesh', path: '/product/realme-c61-display' },
  { name: 'Honor X6c Display Price in Bangladesh', path: '/product/honor-x6c-display' },
  { name: 'Google Pixel 6 Pro Display Price in Bangladesh', path: '/product/google-pixel-6-pro-display' },
  { name: 'Itel S23 Display Price in Bangladesh', path: '/product/itel-s23-display' },
  { name: 'Oppo A3x 4G Display Price in Bangladesh', path: '/product/oppo-a3x-4g-display' },
  { name: 'Oppo A3x Display Price in Bangladesh', path: '/product/oppo-a3x-display' },
  { name: 'Xiaomi Poco X3 Pro Display Price in Bangladesh', path: '/product/xiaomi-poco-x3-pro-display' },
  { name: 'Oppo A5x 4G Display Price in Bangladesh', path: '/product/oppo-a5x-4g-display' },
  { name: 'Infinix Hot 60i Display Price in Bangladesh', path: '/product/infinix-hot-60i-display' },
  { name: 'Infinix Hot 50 4G Display Price in Bangladesh', path: '/product/infinix-hot-50-4g-display' },
  { name: 'Honor X9c Display Price in Bangladesh', path: '/product/honor-x9c-display' },
  { name: 'Tecno Camon 40 Pro Display Price in Bangladesh', path: '/product/tecno-camon-40-pro-display' },
  { name: 'Oppo A60 Display Price in Bangladesh', path: '/product/oppo-a60-display' },
  { name: 'Infinix Hot 50 Display Price in Bangladesh', path: '/product/infinix-hot-50-display' },
  { name: 'Xiaomi Mi 11 Ultra Display Price in Bangladesh', path: '/product/xiaomi-mi-11-ultra-display' },
  { name: 'Infinix GT 30 Pro Display Price in Bangladesh', path: '/product/infinix-gt-30-pro-display' },
  { name: 'OnePlus Nord N30 SE Display Price in Bangladesh', path: '/product/oneplus-nord-n30-se-display' },
  { name: 'Vivo Y19s Pro Display Price in Bangladesh', path: '/product/vivo-y19s-pro-display' },
  { name: 'Vivo V40 Lite Display Price in Bangladesh', path: '/product/vivo-v40-lite-display' },
  { name: 'Realme Narzo 50 Display Price in Bangladesh', path: '/product/realme-narzo-50-display' },
  { name: 'Tecno Spark 40C Display Price in Bangladesh', path: '/product/tecno-spark-40c-display' },
  { name: 'Samsung Galaxy A15 Display Price in Bangladesh', path: '/product/samsung-galaxy-a15-display' },
  { name: 'Samsung Galaxy A16 Display Price in Bangladesh', path: '/product/samsung-galaxy-a16-display' },
  { name: 'Infinix Zero Ultra Display Price in Bangladesh', path: '/product/infinix-zero-ultra-display' },
  { name: 'Honor 600 Display Price in Bangladesh', path: '/product/honor-600-display' },
  { name: 'Xiaomi Redmi Note 14 Pro Display Price in Bangladesh', path: '/product/xiaomi-redmi-note-14-pro-display' },
  { name: 'Oppo Find X5 Pro Display Price in Bangladesh', path: '/product/oppo-find-x5-pro-display' },
  { name: 'Realme C53 Display Price in Bangladesh', path: '/product/realme-c53-display' },
  { name: 'Xiaomi Mi A3 Display Price in Bangladesh', path: '/product/xiaomi-mi-a3-display' },
];

// The opportunity displays of one brand (guide pages link their own
// brand's, never every brand's).
export function popularForBrand(brand) {
  const key = String(brand || '').toLowerCase().trim().replace(/\s+/g, '-');
  const prefixes = key === 'apple' ? ['iphone-', 'apple-'] : key ? [`${key}-`] : [];
  return POPULAR_DISPLAYS.filter((m) => prefixes.some((pre) => m.path.startsWith(`/product/${pre}`)));
}
