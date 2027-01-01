// Customer-facing product copy, following the owner's language rule (see
// CLAUDE.md "Language rule"): everything Google reads — <title>, meta
// description, product description — is English; the only Bangla is one
// short line at the end of each description.
//
// Used by the server-rendered SEO pages (routes/seo.routes.js) and by the
// bulk-import builder (scripts/noyonUpgrade). The storefront does NOT keep
// its own copy of these templates — it reads title/meta from the backend
// (GET /api/products/:id returns product.seo, built by seo/pages.js), so a
// change here reaches the SSR page and the SPA together.

const SITE_NAME = 'Noyon Telecom';
const TITLE_MAX = 65;

export function formatTaka(amount) {
  return `৳${Math.round(Number(amount) || 0).toLocaleString('en-US')}`;
}

// Panel type, from the product's own data only — never guessed from the
// model name. The catalogue has no panel-type field; the only signals are
// "OLED"/"AMOLED" in the name or categories, "LCD"/"IPS" in the name or
// categories, and an "IPS" quality grade (an IPS grade is an LCD panel).
//   - "oled": the name/categories say OLED/AMOLED — never call it an LCD.
//   - "lcd": an LCD variant is genuinely sold (an IPS grade, or LCD in the
//     name/categories) — the "(LCD)" synonym is accurate for this product.
//   - "unknown": neither signal (most single-grade budget displays, e.g.
//     Samsung Galaxy M12). We do NOT claim LCD in the title or meta for
//     these — the LCD synonym appears only as a search fact in the body
//     ("Many buyers search for this part as the {Model} LCD"), which is
//     verifiable from Search Console and mislabels nothing.
export function detectPanelType({ name = '', categories = [], qualityOptions = [] } = {}) {
  const cats = (Array.isArray(categories) ? categories : [categories]).map((c) => String(c || '').trim().toLowerCase()).filter(Boolean);
  // Panel type only exists for a display. Without this guard the iPhone
  // rule below labelled every old-iPhone part "(LCD)" in the <title> —
  // "iPhone 7 SIM Tray (LCD)", "iPhone 6 Back Camera (LCD)" (audit
  // 2026-12-26). No categories at all keeps the old name-only behaviour.
  if (cats.length && !cats.some((c) => ['display', 'oled', 'lcd'].includes(c))) return 'unknown';
  const haystack = [name, ...(Array.isArray(categories) ? categories : [categories])].join(' ').toLowerCase();
  if (/amoled|oled/.test(haystack)) return 'oled';
  // iPhones: Apple moved the main line to OLED with iPhone X, so the model
  // name alone determines the panel — the LCD exceptions are the pre-X
  // models, XR, 11 (non-Pro) and the SE line (2020/2022, LCD). This is the
  // one family where the name is conclusive; other brands stay "unknown"
  // unless the data itself says LCD/OLED. If Apple ever ships an OLED SE,
  // fix the exception here, in one place.
  const iphone = String(name || '').match(/iphone\s+(.+)/i)?.[1] || '';
  if (/iphone/i.test(String(name || ''))) {
    if (/\bse\b/i.test(iphone)) return 'lcd';
    if (/\bxr\b/i.test(iphone)) return 'lcd';
    if (/\bxs\b/i.test(iphone) || /^\s*x\b/i.test(iphone)) return 'oled';
    const num = iphone.match(/^(\d+)/);
    if (num) {
      const n = Number(num[1]);
      if (n >= 12) return 'oled';
      if (n === 11) return /\bpro\b/i.test(iphone) ? 'oled' : 'lcd';
      return 'lcd';
    }
  }
  const labels = (Array.isArray(qualityOptions) ? qualityOptions : []).map((o) => String(o?.label || '').trim().toLowerCase());
  if (/\b(ips|lcd)\b/.test(haystack) || labels.includes('ips')) return 'lcd';
  return 'unknown';
}

// The model label from a product name: the name without its trailing part
// ("Samsung Galaxy M12 Display" -> "Samsung Galaxy M12"). Names that do
// not end in a display suffix come back unchanged.
function displayModelLabel(name) {
  return String(name || '').replace(/\s+display(\s+assembly)?$/i, '');
}

// "{Brand} {Model} {Part} Wholesale Price in Bangladesh | Noyon Telecom",
// shortened step by step when it runs past ~65 characters (Google cuts
// longer titles off in results anyway). `panel` is detectPanelType():
// "(LCD)" is added only where the data proves an LCD variant is sold —
// never for OLED panels, and never as a blanket label for panels whose
// type the data does not distinguish.
export function buildProductTitle(name, panel = 'unknown', { price = null, from = false, hasOriginal = false } = {}) {
  // When an Original grade is also sold, "(LCD)" alone misleads AMOLED-model
  // buyers (OnePlus 10 Pro, Pixel 6 Pro, Galaxy A15) — the meta explains grades.
  const displayName = panel === 'lcd' && !hasOriginal ? `${name} (LCD)` : name;
  const priceSuffix = price > 0 ? ` — ${from ? 'from ' : ''}${formatTaka(price)}` : '';
  const candidates = [
    ...(priceSuffix ? [`${displayName} Price in Bangladesh${priceSuffix}`] : []),
    // No published price (draft): the title must not promise a price the
    // page does not show — say how to get it instead (audit 2026-12-29;
    // 1,774 no-price products carried a bare "Price in Bangladesh" title).
    ...(priceSuffix ? [] : [
      `${displayName} Price in Bangladesh — Ask Price on WhatsApp`,
      // Long names pushed the ask wording past TITLE_MAX and fell through
      // to a bare "Price in Bangladesh" title with no price on the page
      // (live audit 2027-01-01, Infinix Note 50 4G Back Camera).
      `${displayName} — Ask Price on WhatsApp`,
      `${displayName} Price in BD — Ask on WhatsApp`,
    ]),
    ...(priceSuffix ? [
      `${displayName} Price in Bangladesh — Wholesale & Retail | ${SITE_NAME}`,
      `${displayName} Price in Bangladesh — Wholesale & Retail`,
      // Exact query phrase beats the wholesale wording when both cannot fit:
      // buyers search "<model> display price in bangladesh", not "in BD".
      `${displayName} Price in Bangladesh`,
      `${displayName} Wholesale & Retail Price in BD`,
      `${displayName} Price in BD`,
    ] : [
      // No-price fallback keeps the ask wording even if it runs long:
      // a bare price title on a page with no price misleads searchers.
      `${displayName} — Ask Price on WhatsApp`,
    ]),
  ];
  return candidates.find((c) => c.length <= TITLE_MAX)
    || candidates.reduce((a, b) => (b.length < a.length ? b : a));
}

// `publicPrice` is the price customers can see — null while the owner
// hasn't published one, so a hidden draft price can never end up here.
// The page heading — the phrase people search for ("vivo y21 display price
// in bangladesh"); the <title> above carries the "Wholesale" variant.
export function buildProductH1(name) {
  return `${name} Price in Bangladesh`;
}

// `from`: the product comes in several grades and publicPrice is the cheapest.
// `originalPrice`: the Original grade's price, stated in the meta when there
// is one (never a generic "Original & High Quality grades" claim — a
// single-grade product has no grades to claim). `isDisplay`: whether the
// product is a display (defaults to the name ending in " Display"); other
// part types keep the older wholesale wording below, unchanged.
// The meta names the exact query phrases buyers use — "{Model} display at
// wholesale price in Bangladesh" — and states the price instead of hiding
// it behind "today's price". "(LCD)" follows the same panel rule as the
// title: only where an LCD variant is proven, never for OLED panels and
// never for panels whose type the data does not distinguish.
export function buildProductMetaDescription(name, publicPrice, { from = false, panel = 'unknown', originalPrice = null, isDisplay = null, hasOriginal = false } = {}) {
  const display = isDisplay ?? / display(\s+assembly)?$/i.test(name);
  // Meta candidates, longest first: Google truncates around 160 chars, so
  // a long model name drops the delivery-charge tail before it can push
  // the price / wholesale & retail / warranty wording out of the snippet
  // (CTR audit 2026-12-29: multi-grade display metas ran past 190 chars).
  const fitMeta = (candidates) => candidates.find((c) => c.length <= 160) || candidates[candidates.length - 1];
  if (!display) {
    if (publicPrice > 0) {
      const lead = `${name} price in Bangladesh ${from ? 'from' : 'at'} ${formatTaka(publicPrice)}`;
      return fitMeta([
        `${lead} — wholesale & retail, 1pc available. Pre-tested, 7-day warranty, delivery 2–3 days (৳100 Dhaka, ৳120 outside).`,
        `${lead} — wholesale & retail, 1pc. 7-day testing warranty, Gulistan, Dhaka.`,
        `${lead} — wholesale & retail, 1pc. Pre-tested, 7-day warranty.`,
      ]);
    }
    return `Wholesale & retail ${name} in Bangladesh — single piece available. Pre-tested, 7-day testing warranty, Gulistan, Dhaka. Ask price on WhatsApp.`;
  }
  const model = displayModelLabel(name);
  const hasDisplaySuffix = model !== name;
  const displayName = hasDisplaySuffix
    ? (panel === 'lcd' && !hasOriginal ? `${model} display (LCD)` : `${model} display`)
    : (panel === 'lcd' && !hasOriginal ? `${name} (LCD)` : name);
  if (publicPrice > 0) {
    const original = originalPrice > 0 ? `, Original ${formatTaka(originalPrice)}` : '';
    const lead = `${displayName} price in Bangladesh ${from ? 'from ' : 'at '}${formatTaka(publicPrice)}${original}`;
    return fitMeta([
      `${lead} — wholesale & retail, 1pc available. Pre-tested, 7-day warranty, delivery 2–3 days (৳100 Dhaka, ৳120 outside).`,
      `${lead} — wholesale & retail, 1pc. 7-day testing warranty, Gulistan, Dhaka.`,
      `${lead} — wholesale & retail, 1pc. Pre-tested, 7-day warranty.`,
    ]);
  }
  return `Buy the ${displayName} in Bangladesh — wholesale & retail, single piece available. Ask for today's price on WhatsApp. Pre-tested, 7-day testing warranty.`;
}

// Supplier quality labels -> the honest grade names used on our pages.
const GRADE_BY_OPTION = {
  'ips': 'IPS LCD (budget)',
  'copy': 'Budget copy',
  'market quality': 'Budget copy',
  'high quality': 'High copy',
  'market original': 'High copy',
  'original': 'Original / OEM',
  'original oem': 'Original / OEM',
  'original quality': 'Original / OEM',
  'set original': 'Original / OEM',
};
const GRADE_ORDER = ['IPS LCD (budget)', 'Budget copy', 'High copy', 'Original / OEM'];

export function qualityGrades(options = []) {
  const grades = new Set();
  for (const o of options) {
    const g = GRADE_BY_OPTION[String(o || '').trim().toLowerCase()];
    if (g) grades.add(g);
  }
  return GRADE_ORDER.filter((g) => grades.has(g));
}

function listText(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// One template per part type. The product name already carries the phone
// model, so the intro doesn't repeat it. `bn` = the Bangla part word for the
// one Bangla line at the end.
export const PART_TYPES = {
  display: {
    label: 'Display',
    category: 'Display',
    bn: 'ডিসপ্লে',
    // No "LCD" in the stored intro: the panel varies by model (an iPhone
    // display is OLED, a budget Android display is LCD), and the stored
    // text cannot know which. The serve-time price sentence below adds the
    // LCD wording only where the product's own data proves an LCD variant.
    intro: (n) => `The ${n} is a complete replacement display (screen).`,
    detail: (grades) => [
      grades.length > 1
        ? `It is available in ${grades.length} grades — ${listText(grades)} — which differ in brightness, colour and price. Tell us which grade you need and we will confirm today's stock.`
        : 'Similar-looking models often use different panels, so check the model number in Settings → About phone before a bulk order.',
    ],
  },
  upperGlass: {
    label: 'Display Upper Glass',
    category: 'Upper Glass',
    bn: 'ডিসপ্লে আপার গ্লাস',
    intro: (n) => `The ${n} is the front glass layer that sits on top of the display.`,
    detail: () => [
      'Technicians use it to refurbish a screen whose glass is cracked but whose display still works — a much cheaper job than replacing the whole display.',
      'Fitting it needs a separator or laminating machine, OCA glue and a dust-free bench, so it suits workshops that already do glass-only screen repairs.',
    ],
  },
  backGlass: {
    label: 'Back Glass',
    category: 'Back Glass',
    bn: 'ব্যাক গ্লাস',
    intro: (n) => `The ${n} is a replacement back panel (rear glass / back cover).`,
    detail: () => [
      'It brings back the look of a phone with a cracked or badly scratched back and keeps dust and moisture away from the parts inside.',
      'Colours depend on current stock — mention the colour you need when you order, and ask us whether the camera lens glass is included for this model.',
    ],
  },
  backCamera: {
    label: 'Back Camera',
    category: 'Camera',
    bn: 'ব্যাক ক্যামেরা',
    intro: (n) => `The ${n} is the rear (main) camera module.`,
    detail: () => [
      'Replace it when photos come out blurry, the camera app shows a black screen or the camera cannot focus.',
      'Phones with several rear lenses can use a separate module for each lens, so tell us which camera you need if you are not sure.',
    ],
  },
  frontCamera: {
    label: 'Front Camera',
    category: 'Camera',
    bn: 'ফ্রন্ট ক্যামেরা',
    intro: (n) => `The ${n} is the front (selfie) camera module.`,
    detail: () => [
      'Replace it when the selfie camera shows a black screen, takes blurry pictures or stops working in video calls.',
      'Front cameras of different models look alike but their connectors differ, so confirm the exact model before a bulk order.',
    ],
  },
  cameraGlass: {
    label: 'Camera Glass',
    category: 'Camera',
    bn: 'ক্যামেরা গ্লাস',
    intro: (n) => `The ${n} is the protective glass lens that covers the rear camera.`,
    detail: () => [
      'A cracked camera glass makes photos look hazy or blurry even when the camera itself is fine, and replacing only the glass is a quick, low-cost repair.',
      'Clean the frame well and use fresh adhesive so dust does not get under the new glass.',
    ],
  },
  chargingPort: {
    label: 'Charging Logic',
    category: 'Charging Logic',
    bn: 'চার্জিং পোর্ট',
    intro: (n) => `The ${n} is a replacement charging port (charging board / charging flex).`,
    detail: () => [
      'It fixes phones that do not charge, charge only at an angle, charge very slowly or are not detected by a computer.',
      'On many models the same board also carries the main microphone, so it can fix a "caller can\'t hear me" problem as well.',
    ],
  },
  simTray: {
    label: 'SIM Tray',
    category: 'SIM Tray',
    bn: 'সিম ট্রে',
    intro: (n) => `The ${n} is a replacement SIM card tray.`,
    detail: () => [
      'Replace it when the tray is lost, bent or broken, or when the phone stops reading SIM or memory cards because the old tray no longer sits flat.',
      'Colours depend on current stock — mention the colour you need when you order.',
    ],
  },
  loudspeaker: {
    label: 'Loudspeaker',
    category: 'Speaker',
    bn: 'লাউড স্পিকার',
    intro: (n) => `The ${n} is the bottom loudspeaker (ringer) — the speaker used for ringtones, notifications, speakerphone calls and media sound.`,
    detail: () => [
      'Replace it when the sound is low, distorted, rattling or missing completely.',
      'Speakers of different models can look alike but differ in size and contacts, so confirm the exact model before a bulk order.',
    ],
  },
  earSpeaker: {
    label: 'Ear Speaker',
    category: 'Speaker',
    bn: 'ইয়ার স্পিকার',
    intro: (n) => `The ${n} is the earpiece speaker — the small speaker at the top that the caller's voice comes through.`,
    detail: () => [
      'Replace it when the voice on calls is low, crackling or missing while the loudspeaker still works.',
      'Earpieces of different models can look alike but differ in size and contacts, so confirm the exact model before a bulk order.',
    ],
  },
  flex: {
    label: 'Motherboard Flex Cable',
    category: 'Flex',
    bn: 'মাদারবোর্ড ফ্লেক্স ক্যাবল',
    intro: (n) => `The ${n} is the main flex cable that connects the motherboard to the sub board. It is the flex cable only — the motherboard (mainboard) itself is not sold at Noyon Telecom, and neither are mobile batteries or mobile covers.`,
    detail: () => [
      'A torn or worn main flex can stop charging, touch, display or network from working even when both boards are fine.',
      'Handle it gently and seat the connectors fully before closing the phone.',
    ],
  },
  frame: {
    label: 'Middle Frame',
    category: 'Frame',
    bn: 'মিডল ফ্রেম',
    intro: (n) => `The ${n} is the middle frame (mid-frame / chassis) — the body part between the display and the back panel that holds the parts in place.`,
    detail: () => [
      'Replace it when the frame is bent or cracked, or when a new display no longer sits flat.',
      'Colours depend on current stock — mention the colour you need when you order.',
    ],
  },
  logicBoard: {
    label: 'Logic Board',
    category: 'Logic Board',
    bn: 'লজিক বোর্ড',
    intro: (n) => `The ${n} is a replacement logic board (sub-board).`,
    detail: () => [
      'Boards differ between versions of the same phone, so send us a photo of the old board on WhatsApp if you are not sure which one you need.',
      'Board-level work suits experienced technicians.',
    ],
  },
};

// Etel/supplier part names and our own category names -> PART_TYPES key.
const PART_KEY_BY_NAME = {
  'display': 'display',
  'display upper glass': 'upperGlass',
  'upper glass': 'upperGlass',
  'backshell': 'backGlass',
  'back glass': 'backGlass',
  'back camera': 'backCamera',
  'front camera': 'frontCamera',
  'camera glass': 'cameraGlass',
  'charging logic': 'chargingPort',
  'charging port': 'chargingPort',
  'sim tray': 'simTray',
  'loudspeaker': 'loudspeaker',
  'ear speaker': 'earSpeaker',
  'motherboard flex cable': 'flex',
  'body middle frame': 'frame',
  'middle frame': 'frame',
  'logic board': 'logicBoard',
};

export function partKeyFor(partName) {
  return PART_KEY_BY_NAME[String(partName || '').trim().toLowerCase()] || null;
}

// The full English description + the one Bangla line, as plain text with
// blank lines between paragraphs (the product page splits on those).
export function buildProductDescription({ name, partKey, modelLabel, models = [], grades = [], moq = 1 }) {
  const part = PART_TYPES[partKey];
  if (!part) throw new Error(`Unknown part type: ${partKey}`);
  const pieces = moq === 1 ? 'piece' : 'pieces';
  const paragraphs = [
    part.intro(name),
    part.detail(grades).join(' '),
    `We supply it wholesale & retail to retail customers, repair shops, service centers and dealers across Bangladesh — orders from ${moq} ${pieces}, with better rates for bulk quantities. Pre-tested before dispatch and covered by a 7-day testing warranty. Delivery in 2–3 business days across Bangladesh (৳100 inside Dhaka, ৳120 outside). Ask on WhatsApp for today's price and stock.`,
  ];
  if (models.length > 1) paragraphs.push(`Fits: ${models.join(', ')}.`);
  paragraphs.push(`${modelLabel} এর ${part.bn} পাইকারি ও খুচরা দামে — টেস্ট করা, ৭ দিনের ওয়ারেন্টি; দাম জানতে WhatsApp করুন।`);
  return paragraphs.join('\n\n');
}

// The price sentence added to the first paragraph of a display product's
// description at SERVE time (seo/pages.js and the public product endpoint),
// never stored: prices change, and a stored sentence would go stale the
// day the owner re-prices. It closes the three 0-mention gaps Search
// Console showed for pages at positions 10–20 — "{Model} LCD", "{Model}
// display price in Bangladesh" and (where there is one) "Original {Model}
// display price in Bangladesh" — using only the product's own published
// price data. No published price, no sentence; a description that already
// carries the phrase is left alone, so the sentence can never double up.
// `cheapestLabel` is the cheapest grade's label ("IPS" adds the "(IPS LCD)"
// qualifier, so the LCD claim stays scoped to the grade that really is one).
// Stored descriptions written by the older template say "পাইকারি দামে"
// (wholesale price) and "We supply it at wholesale rates to repair shops…"
// with no retail mention, which taught AIs the shop is wholesale-only.
// Fix both at serve time (never stored): the adjacent-words Bangla form
// only, so "পাইকারি ও খুচরা দামে" is untouched, and the exact English
// template sentence the Merchant feed already swaps (feed.routes.js).
export function fixWholesaleOnly(text) {
  return String(text || '')
    // Stored camera descriptions name the model with its position
    // ("replacement camera for Infinix Note 50 4G Back") — strip the
    // trailing Front/Back before the sentence end (audit 2027-01-01).
    .replace(/(replacement (?:front |back )?camera for .+?)\s+(?:Front|Back)(\.)/gi, '$1$2')
    .replace(/We supply it at wholesale rates to repair shops, service cent(?:er|re)s and dealers/g,
      'We supply it wholesale & retail (পাইকারি ও খুচরা) to retail customers, repair shops, service centers and dealers')
    .replace(/পাইকারি দামে/g, 'পাইকারি ও খুচরা দামে')
    // Stored descriptions still promise the old delivery terms, which
    // contradict the unified terms in the FAQ/meta/checkout (2–3 business
    // days, ৳100 inside Dhaka / ৳120 outside — PR #133). One serve-time
    // swap keeps every product page saying the same thing.
    .replace(/Delivery within 24–48 hours in Dhaka and by courier across Bangladesh\./g,
      'Delivery in 2–3 business days across Bangladesh (৳100 inside Dhaka, ৳120 outside).')
    // Retail buyers are not buying for "your customer" — the grade
    // sentence must address wholesale and retail readers alike.
    .replace(/which grade your customer needs/g, 'which grade you need');
}
// Back-compat name: it now fixes the English sentence too.
export function fixWholesaleOnlyBangla(text) {
  return fixWholesaleOnly(text);
}

export function augmentProductDescription(desc, { name = '', category = 'Display', panel = 'unknown', lowestPrice = null, originalPrice = null, multiGrade = false, cheapestLabel = null } = {}) {
  let text = fixWholesaleOnly(desc);
  if (lowestPrice > 0) {
    // A published price is on the page, so the stored "ask for today's
    // price" tail (English + Bangla) contradicts it in the snippet/body —
    // the same swap buildSchemaDescription already makes, now for the
    // visible description too. Unpriced products keep the ask wording.
    text = text
      .replace(/Ask on WhatsApp for today's price and stock/g, 'Confirm stock and order on WhatsApp')
      .replace(/ask on WhatsApp for today's price and stock/g, 'confirm stock and order on WhatsApp')
      .replace(/Ask on WhatsApp for today's price/g, 'Confirm stock and order on WhatsApp')
      .replace(/ask on WhatsApp for today's price/g, 'confirm stock and order on WhatsApp')
      .replace(/দাম জানতে WhatsApp করুন/g, 'WhatsApp-এ অর্ডার করুন');
  }
  if (!lowestPrice || lowestPrice <= 0) return text;
  if (!text.trim()) return text;
  const isDisplay = String(category || '').trim().toLowerCase() === 'display';
  if (!isDisplay) {
    // Non-display parts get the same first-paragraph treatment as displays:
    // the exact "<product> price in Bangladesh" phrase with the product's
    // own published price (priced products only — the guard above).
    if (text.toLowerCase().includes(`${name.toLowerCase()} price in bangladesh`)) return text;
    const lead = `The ${name} price in Bangladesh ${multiGrade ? 'starts at' : 'is'} ${formatTaka(lowestPrice)} (wholesale & retail) at Noyon Telecom — pre-tested, with a 7-day testing warranty.`;
    const parts = text.split(/\n\s*\n/);
    parts[0] = `${parts[0].trim()} ${lead}`;
    return parts.join('\n\n');
  }
  if (text.includes('display price in Bangladesh')) return text;
  const model = displayModelLabel(name) || name;
  const pricePart = multiGrade
    ? `starts at ${formatTaka(lowestPrice)}${String(cheapestLabel || '').toLowerCase() === 'ips' ? ' (IPS LCD)' : ' (wholesale & retail)'}`
    : `is ${formatTaka(lowestPrice)} (wholesale & retail)`;
  const originalPart = originalPrice > 0 ? ` Original ${model} display price in Bangladesh: ${formatTaka(originalPrice)}.` : '';
  let lead;
  if (panel === 'lcd') {
    lead = `Looking for the ${model} LCD? The ${model} display price in Bangladesh ${pricePart} at Noyon Telecom — pre-tested, with a 7-day testing warranty.${originalPart}`;
  } else if (panel === 'oled') {
    lead = `Looking for the ${model} display? The ${model} display price in Bangladesh ${pricePart} at Noyon Telecom — pre-tested, with a 7-day testing warranty.${originalPart}`;
  } else {
    // Panel unproven by the data: state the search fact, not a panel claim.
    // ("Many buyers search for this part as the … LCD" is verifiable from
    // Search Console — the queries exist — and mislabels nothing.)
    lead = `Many buyers search for this part as the ${model} LCD. The ${model} display price in Bangladesh ${pricePart} at Noyon Telecom — pre-tested, with a 7-day testing warranty.${originalPart}`;
  }
  // OLED models: a stored description written by the older template may
  // still call the part an LCD — strip that claim when serving an OLED panel.
  const clean = panel === 'oled' ? text.replace('complete replacement LCD display', 'complete replacement display') : text;
  const parts = clean.split(/\n\s*\n/);
  parts[0] = `${parts[0].trim()} ${lead}`;
  return parts.join('\n\n');
}

// Product JSON-LD description: the first paragraph of the (possibly
// price-augmented) description, made price-aware. Stored single-paragraph
// descriptions end in "ask on WhatsApp for today's price" — right for a
// draft, wrong in schema next to a published Offer price (audit
// 2026-12-26, priced-imageless sample). When a price is published, swap
// the ask-for-price wording for confirm-stock wording (same swap the
// Merchant feed makes) and state the price unless the paragraph already
// does. No published price: text passes through untouched.
export function buildSchemaDescription(desc, { name = '', price = null, from = false } = {}) {
  const first = fixWholesaleOnly(desc).split(/\n\s*\n/)[0].trim();
  if (!(price > 0)) return first || name;
  const clean = (first || name)
    .replace(/Ask on WhatsApp for today's price and stock/g, 'Confirm stock and order on WhatsApp')
    .replace(/ask on WhatsApp for today's price and stock/g, 'confirm stock and order on WhatsApp')
    .replace(/Ask on WhatsApp for today's price/g, 'Confirm stock and order on WhatsApp')
    .replace(/ask on WhatsApp for today's price/g, 'confirm stock and order on WhatsApp')
    .replace(/Ask for today's price on WhatsApp/g, 'Confirm stock and order on WhatsApp')
    .replace(/দাম জানতে WhatsApp করুন/g, 'WhatsApp-এ অর্ডার করুন');
  if (clean.includes(formatTaka(price)) || /price in Bangladesh/i.test(clean)) return clean;
  return `${clean} ${name} price in Bangladesh ${from ? 'from ' : ''}${formatTaka(price)} at Noyon Telecom — wholesale & retail, single piece available, pre-tested with a 7-day testing warranty.`;
}

// ---------- Products added in the admin panel ----------
// The part a product is, from the end of its name ("... Front Camera") or
// else its category, and the name without the part ("Samsung Galaxy A15").
const PART_KEY_BY_CATEGORY = {
  'display': 'display', 'back glass': 'backGlass', 'camera': 'backCamera', 'charging logic': 'chargingPort',
  'sim tray': 'simTray', 'speaker': 'loudspeaker', 'flex': 'flex', 'frame': 'frame', 'logic board': 'logicBoard',
};
const PART_NAMES_LONGEST_FIRST = Object.keys(PART_KEY_BY_NAME).sort((a, b) => b.length - a.length);

export function partOfProduct(name, category) {
  const clean = String(name || '').trim().replace(/\s+/g, ' ');
  const label = PART_NAMES_LONGEST_FIRST.find((l) => clean.toLowerCase().endsWith(` ${l}`));
  const partKey = (label && PART_KEY_BY_NAME[label]) || PART_KEY_BY_CATEGORY[String(category || '').trim().toLowerCase()] || null;
  return { partKey, modelLabel: label ? clean.slice(0, -(label.length + 1)) : clean };
}

// A product saved without a description gets its part type's English
// template (same text as the imported products).
export function describeNewProduct({ name, category, compatibleModels = [], moq = 1 }) {
  const { partKey, modelLabel } = partOfProduct(name, category);
  const clean = String(name || '').trim().replace(/\s+/g, ' ');
  if (!partKey || !PART_TYPES[partKey]) {
    return `${clean} — wholesale & retail in Bangladesh, single piece available. Pre-tested, 7-day testing warranty. Ask on WhatsApp for today's price and stock.`;
  }
  const models = compatibleModels.length ? compatibleModels : [modelLabel];
  return buildProductDescription({ name: clean, partKey, modelLabel, models, grades: [], moq });
}

// Same SKU pattern as the imported products: NT-DIS-SAMSUNG-GALAXY-A15.
const SKU_CODE_BY_PART = {
  display: 'DIS', backGlass: 'BG', backCamera: 'BCAM', frontCamera: 'FCAM', chargingPort: 'CCFLEX', simTray: 'SIMTRAY',
  loudspeaker: 'LSPK', earSpeaker: 'ESPK', flex: 'FLEX', frame: 'FRAME', logicBoard: 'LB',
};

export function suggestedSku(name, category) {
  const { partKey, modelLabel } = partOfProduct(name, category);
  const rest = String(modelLabel).toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return rest ? `NT-${SKU_CODE_BY_PART[partKey] || 'PART'}-${rest}` : null;
}
