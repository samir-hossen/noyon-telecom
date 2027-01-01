// Merchant Center / site-wide delivery policy (owner, 2026-12-28):
// ৳100 inside Dhaka, ৳120 outside Dhaka, 2–3 business days.
export const DELIVERY_FEE_INSIDE_DHAKA = 100;
export const DELIVERY_FEE_OUTSIDE_DHAKA = 120;

export function deliveryFeeForCity(city) {
  const c = String(city || '').trim().toLowerCase();
  // \b is ASCII-only in JS, so "(^|\b)ঢাকা(\b|$)" never matched a Bangla
  // city like "মিরপুর, ঢাকা" (space + Bangla char is not a word boundary)
  // and those Dhaka orders were charged the outside rate. Match the Latin
  // spelling as a word, the Bangla spelling anywhere (no other city name
  // contains it; also covers "ঢাকায়").
  const dhakaAreas = /\b(mirpur|uttara|mohammadpur|dhanmondi|gulshan|banani|badda|motijheel|gulistan|jatrabari|demra|keraniganj|khilgaon|bashundhara|baridhara|cantonment|pallabi|kafrul|tejgaon|farmgate|shahbagh|lalbagh|kotwali|wari|sutrapur|gandaria|shyampur|kadamtali|hazaribagh|kamrangirchar|adabor|sher-e-bangla|mirpur|rupnagar|shah ali|darus salam|bhashantek|khilkhet|airport|turag|uttarkhan|dakshinkhan|sabujbagh|mugda|rampura|banasree|aftabnagar|badda|vatara|bhatara)\b|মিরপুর|উত্তরা|মোহাম্মদপুর|ধানমন্ডি|গুলশান|বনানী|বাড্ডা|মতিঝিল|গুলিস্তান|যাত্রাবাড়ী|ডেমরা|কেরানীগঞ্জ|খিলগাঁও|বসুন্ধরা|বারিধারা|পল্লবী|তেজগাঁও|ফার্মগেট|শাহবাগ|লালবাগ|ওয়ারী|সূত্রাপুর|হাজারীবাগ|আদাবর|রূপনগর|খিলক্ষেত|তুরাগ|মুগদা|রামপুরা|বনশ্রী|আফতাবনগর|ভাটারা/;
  return /\bdhaka\b|ঢাকা/.test(c) || dhakaAreas.test(c) ? DELIVERY_FEE_INSIDE_DHAKA : DELIVERY_FEE_OUTSIDE_DHAKA;
}
