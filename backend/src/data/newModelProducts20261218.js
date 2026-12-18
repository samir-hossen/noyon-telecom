// New-model products added 2026-12-18 at the owner's instruction: take the
// Bangladesh competitor price and list ours ৳100 less (under ৳2,000) or
// ৳200 less (৳2,000+). Every row records its source; models with no
// verifiable BD spare-part price were deliberately NOT added.
export const NEW_MODEL_PRODUCTS = [
  {
    name: 'Oppo Reno 14 Display',
    brand: 'Oppo',
    category: 'Display',
    models: ['Oppo Reno 14'],
    competitorPrice: 7999,
    price: 7799,
    img: 'https://nurtelecom.com.bd/storage/wordpress-migration/Oppo-Reno-14-Display.png',
    source: 'https://nurtelecom.com.bd/shop/oppo-reno14-display?wp-quality=original',
  },
  {
    name: 'Oppo Reno 14 Back Glass',
    brand: 'Oppo',
    category: 'Back Glass',
    models: ['Oppo Reno 14'],
    competitorPrice: 1599,
    price: 1499,
    img: 'https://nurtelecom.com.bd/storage/wordpress-migration/Oppo-Reno14-Backshell.png',
    source: 'https://nurtelecom.com.bd/shop/oppo-reno14-backshell',
  },
  {
    name: 'Vivo Y32 Display',
    brand: 'Vivo',
    category: 'Display',
    models: ['Vivo Y32'],
    competitorPrice: 5499,
    price: 5299,
    img: 'https://noyontelecom.com/images/products/vivo-y32-display.jpg',
    source: 'https://nurtelecom.com.bd/shop/vivo-y32-display/?add-to-cart=18188',
  },
  {
    name: 'Vivo Y32 Backshell',
    brand: 'Vivo',
    category: 'Back Glass',
    models: ['Vivo Y32'],
    competitorPrice: 499,
    price: 399,
    img: 'https://noyontelecom.com/images/products/vivo-y32-backshell.jpg',
    source: 'https://nurtelecom.com.bd/shop/vivo-y32-backshell',
  },
  {
    name: 'Infinix Hot 70 Display',
    brand: 'Infinix',
    category: 'Display',
    models: ['Infinix Hot 70'],
    competitorPrice: 2942,
    price: 2742,
    img: 'https://noyontelecom.com/images/products/infinix-hot-70-display.jpg',
    source: 'https://www.daraz.com.bd/tag/infinix-hot-70-display-lcd/?page=2&q=infinix%20hot%2070%20display%20lcd',
  },
  {
    name: 'Infinix Smart 20 Display',
    brand: 'Infinix',
    category: 'Display',
    models: ['Infinix Smart 20'],
    competitorPrice: 2942,
    price: 2742,
    img: 'https://noyontelecom.com/images/products/infinix-smart-20-display.jpg',
    source: 'https://www.daraz.com.bd/tag/infinix-hot-70-display-lcd/?page=2&q=infinix%20hot%2070%20display%20lcd',
  },
];

export function ownerPrice(competitorPrice) {
  return competitorPrice - (competitorPrice >= 2000 ? 200 : 100);
}
