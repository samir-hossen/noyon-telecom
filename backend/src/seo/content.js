// Text for the category, brand, brand + category and model pages — titles,
// meta descriptions, H1s, intros and FAQs — in English (owner's language
// rule: everything Google reads is English; Bangla only in the UI).
// One source for both the server-rendered pages (seo/pages.js) and the
// storefront, which reads it from GET /api/seo/page.
import { isPricePublished } from '../utils/serialize.js';
import { normalizeQualityOptions } from '../utils/qualityOptions.js';
import { detectPanelType, partOfProduct, formatTaka } from '../utils/productContent.js';
import { cleanModelName } from '../utils/modelSlugs.js';

const SITE = 'Noyon Telecom';
const TITLE_MAX = 65;

// "{base} | Noyon Telecom", shortened step by step past ~65 characters.
// Page 2+ of a listing gets " — Page N", so 100 pages of one category don't
// share one title.
export function pageTitle(base, page = 1) {
  const sfx = page > 1 ? ` — Page ${page}` : '';
  const variants = [base, base.replace(/ in Bangladesh$/, ' in BD'), base.replace(/ in Bangladesh$/, '')];
  const candidates = [`${base}${sfx} | ${SITE}`, ...variants.map((v) => `${v}${sfx}`)];
  return candidates.find((c) => c.length <= TITLE_MAX) || candidates[candidates.length - 1];
}

// Meta descriptions: the first candidate that fits Google's ~160 characters;
// page 2+ starts with "Page N:".
const DESC_MAX = 160;
function fitDescription(candidates, page = 1) {
  const pre = page > 1 ? `Page ${page}: ` : '';
  const list = candidates.filter(Boolean).map((c) => `${pre}${c}`);
  return list.find((c) => c.length <= DESC_MAX) || list[list.length - 1];
}

// Category intros (one per category, keyed by the lower-case name).
export const CATEGORY_INTRO = {
  display: "Noyon Telecom lists mobile phone display assemblies for retail and wholesale customers across Bangladesh — buy a single display at retail (খুচরা ১ পিস), or wholesale prices for repair shops, service centers, and dealers. Our display range covers OLED, LCD, and Incell panels for popular Samsung, Vivo, Oppo, Xiaomi, and other brand models — each listing names the exact compatible model (and the quality grades where we have them) so you order the right part the first time. OLED panels generally offer better color and battery efficiency, while LCD and Incell options give a lower-cost alternative for budget repairs; our team can help you choose based on your needs and budget over WhatsApp. Every display is pre-tested before dispatch and carries a 7-day testing warranty, so you can confirm functionality before permanent installation. We deliver nationwide in 2–3 business days (delivery charge ৳100 inside Dhaka, ৳120 outside), with bulk pricing available for repair shops ordering multiple units.",
  "upper glass": "A display upper glass is the front glass layer that sits over the panel. When only the glass is cracked and the screen underneath still works, replacing just this glass (with a separator or laminating machine and OCA glue) costs far less than a full display. Noyon Telecom supplies upper glass for a wide range of Samsung, Vivo, Oppo, Xiaomi, iPhone and other models at wholesale rates, each listed with its exact compatible model so you order the right size and shape. This part suits workshops that already do glass-only screen refurbishing. Every piece is checked before dispatch and covered by our 7-day testing warranty, with fast delivery inside Dhaka and courier delivery across Bangladesh.",
  "charging logic": "Charging logic failures are among the most frequent repair jobs mobile technicians handle, usually caused by dust buildup, physical wear, or liquid damage. Noyon Telecom lists wholesale & retail charging logic boards and flex cables compatible with a wide range of Samsung, Vivo, Oppo, Xiaomi, and other smartphone models, each listed with its exact compatible models so you can match the right part quickly. Using the correct charging logic variant for the exact model is essential to avoid a poor charging connection. Every part is pre-tested before dispatch and comes with a 7-day testing warranty. We deliver across Bangladesh with fast turnaround inside Dhaka, and offer wholesale pricing for repair shops ordering in bulk.",
  "back glass": "Back glass panels are a common casualty of drops, and replacing a cracked one is one of the more visually impactful repairs a shop can offer. Noyon Telecom imports back glass and body housing parts for wholesale & retail for a wide range of smartphone models, with each listing specifying the exact compatible model so you avoid a color or fit mismatch. We also list camera lens glass and full housing kits for models where the back glass and frame are sold together. All parts are quality-checked before dispatch and backed by our 7-day testing warranty for manufacturing defects. Wholesale pricing applies for bulk orders, and we deliver nationwide across Bangladesh with fast delivery inside Dhaka — ideal for repair shops that need to keep back glass stock on hand for popular models.",
  oled: "OLED (Organic Light-Emitting Diode) displays offer richer colors, true blacks, and better power efficiency compared to traditional LCD panels, making them the preferred replacement option for flagship and mid-range smartphones. Noyon Telecom lists wholesale & retail OLED display assemblies, pre-tested before dispatch, for a range of Samsung, Vivo, Oppo, Xiaomi, and other brand models. Each product listing specifies the exact compatible models, since OLED panels are model-specific and not interchangeable across devices. We recommend confirming your exact model via WhatsApp before ordering in bulk to avoid a mismatch. Every OLED display we sell carries a 7-day testing warranty, and we offer wholesale pricing for repair shops and dealers ordering multiple units, with delivery across Bangladesh.",
  lcd: "LCD (Liquid Crystal Display) panels remain a reliable, cost-effective replacement option for many smartphone models, especially for budget and mid-range devices. Noyon Telecom lists wholesale & retail LCD display assemblies imported and tested for quality before they reach our warehouse, covering a wide range of Samsung, Vivo, Oppo, Xiaomi, and other brand models. LCD panels are generally more affordable than OLED alternatives, making them a popular choice for repair shops serving price-sensitive customers, while still offering solid display quality for everyday use. Each listing states the exact compatible models — confirm your device's exact model via WhatsApp before a bulk order. Every LCD panel carries our 7-day testing warranty, with wholesale pricing and nationwide delivery across Bangladesh.",
  touch: "A touch screen digitizer registers finger input on a smartphone's display and is a separate component from the display panel itself in many repair scenarios, particularly for combo assemblies where the two are fused. Noyon Telecom lists wholesale & retail touch screen digitizers compatible with a range of Samsung, Vivo, Oppo, Xiaomi, and other smartphone models, with each listing specifying compatible models to help you order the correct part. A malfunctioning touch response, unresponsive areas, or ghost touches are the typical symptoms that call for a digitizer replacement. All touch screen parts are quality-checked before dispatch and covered by our 7-day testing warranty. We offer wholesale pricing for repair shops and dealers, with fast delivery inside Dhaka and nationwide courier service across Bangladesh.",
  housing: "Housing and body replacement parts let a repair shop restore a smartphone's outer frame and structure after drop damage or heavy wear. Noyon Telecom lists wholesale & retail housing parts for a range of smartphone models, with each listing specifying exact compatible models and finish/color options where applicable. A full housing replacement is often paired with a back glass or middle frame swap depending on the extent of the damage — our team can advise on the right combination for a given repair job over WhatsApp. All housing parts are quality-checked before dispatch and backed by our 7-day testing warranty for manufacturing defects. We offer wholesale pricing for bulk orders and deliver nationwide across Bangladesh, with fast turnaround inside Dhaka.",
  frame: "The middle frame (chassis) is the structural backbone of a smartphone, holding the display and other internal components in place. Noyon Telecom lists wholesale & retail middle frame replacement parts for a range of smartphone models, each listing specifying exact compatible models to ensure a correct fit. A bent or cracked frame from a drop can affect how well other components seat, making a frame replacement necessary for a proper repair rather than a cosmetic one. All frame parts are quality-checked before dispatch and covered by our 7-day testing warranty. We offer wholesale pricing for repair shops and dealers ordering in bulk, with delivery available across Bangladesh and fast turnaround inside Dhaka.",
  "camera glass": "A cracked or scratched camera lens glass blurs every photo even when the camera module itself is fine, and replacing just the glass costs far less than a whole camera. Noyon Telecom lists wholesale & retail camera glass (lens glass) for a range of Samsung, Vivo, Oppo, Xiaomi, iPhone and other smartphone models, each listing naming the exact model it fits so the cutout and size match. Camera glass is not the camera module — if photos are black, blurry from inside, or the camera app fails, you may need the front or back camera instead; ask us on WhatsApp if you are not sure. Every piece is checked before dispatch and carries our 7-day testing warranty, with delivery in 2–3 business days across Bangladesh (\u09f3100 inside Dhaka, \u09f3120 outside).",
  camera: "Camera module failures — blurry photos, a black screen in the camera app, or a cracked lens — are common repair requests, and Noyon Telecom lists wholesale & retail front and rear camera modules for a range of Samsung, Vivo, Oppo, Xiaomi, and other smartphone models. Each listing specifies the exact compatible models and camera position (front/rear, main/ultra-wide/macro where applicable), so you can order the precise part your repair needs. Camera modules are pre-tested before dispatch to confirm they function correctly, and every purchase carries our 7-day testing warranty. We offer wholesale pricing for repair shops and technicians ordering multiple units, with fast delivery inside Dhaka and nationwide courier service across Bangladesh.",
  speaker: "Loudspeaker and ringer issues — no sound, distorted audio, or a rattling noise — are a common and usually quick repair. Noyon Telecom lists wholesale & retail speaker replacement parts for a range of smartphone models, with each listing specifying exact compatible models. Speaker modules are quality-checked before dispatch to confirm sound output before they reach you, and every purchase carries our 7-day testing warranty. We supply repair shops and technicians across Bangladesh with wholesale pricing on bulk orders, and offer fast delivery inside Dhaka along with nationwide courier service for shops outside the capital.",
  microphone: "Microphone problems — the other party can't hear you clearly during calls, or voice recordings sound muffled — usually point to a faulty mic component rather than a software issue. Noyon Telecom lists wholesale & retail microphone replacement parts for a range of smartphone models, with each listing specifying exact compatible models. All microphone parts are quality-checked before dispatch and backed by our 7-day testing warranty. We serve repair shops, technicians, and service centers across Bangladesh with wholesale pricing and reliable delivery, including fast turnaround inside Dhaka.",
  flex: "Flex cables and ribbon connectors link various components inside a smartphone — buttons, sensors, cameras, and more — and a damaged or worn flex cable can cause a range of intermittent issues. Noyon Telecom lists wholesale & retail flex cables for a range of smartphone models and functions, with each listing specifying the exact compatible model and function to help you identify the correct part for your repair. All flex cables are quality-checked before dispatch and carry our 7-day testing warranty. We offer wholesale pricing for repair shops and technicians across Bangladesh, with fast delivery inside Dhaka and nationwide courier service.",
  "logic board": "Logic board and small board repairs are more advanced work, often required when a device won't power on, has charging IC failure, or shows other deeper hardware faults. Noyon Telecom lists wholesale & retail logic board and small board replacement parts for a range of smartphone models, with each listing specifying exact compatible models. These parts are best suited for experienced technicians comfortable with board-level repair. All logic boards are quality-checked before dispatch and carry our 7-day testing warranty. We supply repair shops and service centers across Bangladesh with wholesale pricing and reliable nationwide delivery.",
  motherboard: "Noyon Telecom does not sell mobile motherboards (mainboards), batteries or mobile covers. For board-level repair jobs we supply the smaller parts around the board — charging logic, flex cables, SIM trays, speakers, cameras, frames, back glass and displays — wholesale and retail across Bangladesh, pre-tested with a 7-day testing warranty. Browse the logic board and charging logic categories for the exact compatible model.",
  ic: "Power ICs, charging ICs, and other repair chips are used by technicians to fix specific hardware faults at the component level — a charging IC failure, for instance, can cause a device to not charge even with a working charging port and cable. Noyon Telecom lists wholesale & retail IC chips for smartphone repair, with each listing specifying the exact chip type and compatible models. This is specialized repair work best suited to experienced technicians with micro-soldering equipment. All ICs are quality-checked before dispatch and carry our 7-day testing warranty. We supply repair shops and technicians across Bangladesh with wholesale pricing and reliable delivery.",
  cpu: "CPU (processor) replacement is advanced, specialized repair work typically undertaken when a device has suffered a processor-level fault, and requires micro-soldering expertise. Noyon Telecom lists wholesale & retail CPU replacement chips for smartphone repair, with each listing specifying the exact chip and compatible models. All CPU chips are quality-checked before dispatch and carry our 7-day testing warranty. We supply experienced technicians and service centers across Bangladesh with wholesale pricing and reliable nationwide delivery.",
  buttons: "Power, volume, and home button failures are common wear-and-tear issues, especially on older or heavily-used devices. Noyon Telecom lists wholesale & retail button and switch replacement parts for a range of smartphone models, with each listing specifying exact compatible models. All button parts are quality-checked before dispatch and carry our 7-day testing warranty. We supply repair shops and technicians across Bangladesh with wholesale pricing on bulk orders, with fast delivery inside Dhaka and nationwide courier service.",
  "sim tray": "A SIM card tray can get lost, bent, or its ejector mechanism can fail over time, and Noyon Telecom lists wholesale & retail SIM tray replacement parts for a range of smartphone models, colors, and single/dual-SIM variants. Each listing specifies exact compatible models and tray type to help you order the correct part. All SIM trays are quality-checked before dispatch and carry our 7-day testing warranty. We supply repair shops and dealers across Bangladesh with wholesale pricing and reliable delivery, including fast turnaround inside Dhaka.",
  fingerprint: "Fingerprint sensor issues — slow recognition, failure to register a fingerprint, or a sensor that stops working entirely — are a common repair request on devices with a physical or in-display fingerprint sensor. Noyon Telecom lists wholesale & retail fingerprint sensor replacement parts for a range of smartphone models, with each listing specifying exact compatible models. All fingerprint sensors are quality-checked before dispatch and carry our 7-day testing warranty. We supply repair shops and technicians across Bangladesh with wholesale pricing and reliable delivery.",
  "face id": "Face ID / dot projector module failures affect facial recognition unlock on supported devices, and are a more specialized repair than most touch/display work. Noyon Telecom lists wholesale & retail Face ID module replacement parts for supported smartphone models, with each listing specifying exact compatible models. This repair typically requires careful handling of calibration data — our team can advise over WhatsApp. All modules are quality-checked before dispatch and carry our 7-day testing warranty. We supply experienced repair shops and technicians across Bangladesh with wholesale pricing and reliable delivery.",
  "repair tools": "Beyond replacement parts, Noyon Telecom also lists wholesale & retail mobile phone repair tools and equipment for technicians and repair shops across Bangladesh — the everyday essentials that keep a repair bench running smoothly. Each listing specifies the tool type and any relevant specifications. All tools are quality-checked before dispatch, and we offer wholesale pricing for shops equipping a new bench or restocking consumables, with reliable delivery nationwide.",
  accessories: "Alongside spare parts, Noyon Telecom lists mobile phone accessories wholesale & retail (পাইকারি ও খুচরা) across Bangladesh — single pieces for retail customers, wholesale rates for repair shops, service centers and dealers. Each listing specifies the exact product and compatible models where relevant, so you can order it together with your spare parts. We deliver in 2–3 business days across Bangladesh (delivery charge ৳100 inside Dhaka, ৳120 outside).",
};

// Category <title>/H1/meta.
export const CATEGORY_SEO = {
  display: {"title": "Mobile Display Wholesale & Retail in Bangladesh", "h1": "Mobile Display Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail smartphone displays in Bangladesh — IPS/LCD, OLED and original grades. Pre-tested, 7-day testing warranty, from Gulistan, Dhaka."},
  "upper glass": {"title": "Display Upper Glass Wholesale & Retail in Bangladesh", "h1": "Display Upper Glass Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail front (upper) glass for screen refurbishing — replace only the cracked glass when the display still works. For repair shops in Bangladesh."},
  "charging logic": {"title": "Mobile Charging Logic Wholesale & Retail in Bangladesh", "h1": "Mobile Charging Logic Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail smartphone charging logic boards, sub-boards and flex ribbons for repair shops across Bangladesh."},
  "back glass": {"title": "Mobile Back Glass & Housing Wholesale & Retail Bangladesh", "h1": "Mobile Back Glass & Housing Wholesale & Retail BD", "desc": "Imported smartphone back glass, camera glass, and body housing replacement parts wholesale & retail."},
  oled: {"title": "OLED Display Wholesale & Retail in Bangladesh", "h1": "OLED Display Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail OLED smartphone displays, pre-tested before dispatch, for repair shops and dealers across Bangladesh."},
  lcd: {"title": "LCD Display Wholesale & Retail in Bangladesh", "h1": "LCD Display Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail LCD smartphone displays at competitive rates, imported and tested for repair shops in Dhaka and nationwide."},
  touch: {"title": "Mobile Touch Screen Digitizer Wholesale & Retail BD", "h1": "Mobile Touch Screen Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail touch screen digitizers for smartphones, compatible with major brands, wholesale & retail in Bangladesh."},
  housing: {"title": "Mobile Housing & Body Wholesale & Retail in Bangladesh", "h1": "Mobile Housing Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail smartphone housing and body replacement parts for repair shops and dealers in Bangladesh."},
  frame: {"title": "Mobile Middle Frame Wholesale & Retail in Bangladesh", "h1": "Mobile Frame Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail middle frame and chassis replacement parts for smartphones, wholesale & retail in Bangladesh."},
  "camera glass": {"title": "Mobile Camera Glass Wholesale & Retail in Bangladesh", "h1": "Mobile Camera Glass Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail camera lens glass replacements for smartphones in Bangladesh — exact model fit, pre-tested, 7-day testing warranty, Gulistan, Dhaka."},
  camera: {"title": "Mobile Camera Module Wholesale & Retail in Bangladesh", "h1": "Mobile Camera Module Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail front and rear camera module replacements for smartphones, for repair shops and technicians in Bangladesh."},
  speaker: {"title": "Mobile Speaker & Ringer Wholesale & Retail in Bangladesh", "h1": "Mobile Speaker Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail loudspeaker and ringer replacement parts for smartphones, wholesale & retail in Bangladesh."},
  microphone: {"title": "Mobile Microphone Wholesale & Retail in Bangladesh", "h1": "Mobile Microphone Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail microphone replacement parts for smartphones, for repair shops and service centers in Bangladesh."},
  flex: {"title": "Mobile Flex Cable Wholesale & Retail in Bangladesh", "h1": "Mobile Flex Cable Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail flex cables and ribbon connectors for smartphones, wholesale & retail for repair shops in Bangladesh."},
  "logic board": {"title": "Mobile Logic Board & Motherboard Flex Cable Wholesale & Retail in Bangladesh", "h1": "Mobile Logic Board & Motherboard Flex Cable Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail motherboard flex cables and small logic boards for smartphones in Bangladesh. Motherboards (mainboards) themselves are not sold."},
  motherboard: {"title": "Mobile Motherboards Not Sold — Logic Boards in Bangladesh", "h1": "Mobile Motherboards Are Not Sold at Noyon Telecom", "desc": "Noyon Telecom does not sell motherboards, batteries or mobile covers. Shop logic boards, charging logic, displays and other spare parts wholesale & retail in Bangladesh."},
  ic: {"title": "Mobile IC Chip Wholesale & Retail in Bangladesh", "h1": "Mobile IC Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail power IC, charging IC, and other smartphone repair chips, for technicians and repair shops in Bangladesh."},
  cpu: {"title": "Mobile CPU Wholesale & Retail in Bangladesh", "h1": "Mobile CPU Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail CPU/processor replacement chips for smartphone repair, for technicians and service centers in Bangladesh."},
  buttons: {"title": "Mobile Buttons & Switches Wholesale & Retail BD", "h1": "Mobile Buttons Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail power, volume, and home button replacement parts for smartphones, wholesale & retail in Bangladesh."},
  "sim tray": {"title": "Mobile SIM Tray Wholesale & Retail in Bangladesh", "h1": "Mobile SIM Tray Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail SIM card tray replacement parts for smartphones, for repair shops and dealers in Bangladesh."},
  fingerprint: {"title": "Mobile Fingerprint Sensor Wholesale & Retail BD", "h1": "Mobile Fingerprint Sensor Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail fingerprint sensor replacement parts for smartphones, for repair shops and technicians in Bangladesh."},
  "face id": {"title": "Mobile Face ID Module Wholesale & Retail in Bangladesh", "h1": "Mobile Face ID Module Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail Face ID / dot projector module replacement parts for smartphones, for repair shops in Bangladesh."},
  "repair tools": {"title": "Mobile Repair Tools Wholesale & Retail in Bangladesh", "h1": "Mobile Repair Tools Wholesale & Retail in Bangladesh", "desc": "Wholesale & retail mobile phone repair tools and equipment for technicians and repair shops in Bangladesh."},
  accessories: {"title": "Mobile Accessories Wholesale & Retail in Bangladesh", "h1": "Mobile Accessories Wholesale & Retail in Bangladesh", "desc": "Mobile accessories price in Bangladesh — wholesale & retail, single pieces for retail customers and dealer rates, Gulistan, Dhaka."},
};

// How a category reads inside a sentence ("cheap displays", "SIM trays").
const PLURAL = {
  display: 'displays', 'upper glass': 'display upper glass', 'back glass': 'back glass', camera: 'cameras', 'camera glass': 'camera glass',
  'charging logic': 'charging logic boards', 'sim tray': 'SIM trays', speaker: 'speakers', flex: 'flex cables',
  frame: 'middle frames', 'logic board': 'logic boards', oled: 'OLED displays', lcd: 'LCD displays',
  touch: 'touch screens', housing: 'housings', microphone: 'microphones', motherboard: 'motherboards',
  ic: 'ICs', cpu: 'CPUs', buttons: 'buttons', fingerprint: 'fingerprint sensors', 'face id': 'Face ID modules',
  'repair tools': 'repair tools', accessories: 'accessories',
};

// One practical line per part type for the brand + category pages.
const CATEGORY_TIP = {
  display: 'Displays come in different grades — budget LCD/Incell, high copy and original/OEM — so tell us which grade you need.',
  'upper glass': 'Upper glass is for glass-only screen repairs and needs a separator or laminating machine and OCA glue.',
  'back glass': 'Colours depend on stock, so mention the colour you need when you order.',
  camera: 'Rear, front and lens-glass parts are listed separately, so check which one your repair needs.',
  'camera glass': 'Camera glass is the lens cover only, not the camera module — match the exact model so the cutout fits.',
  'charging logic': 'On many models the charging board also carries the main microphone.',
  'sim tray': 'Colours depend on stock, so mention the colour you need when you order.',
  speaker: 'Loudspeakers and earpieces are listed separately — check which one has stopped working.',
  flex: 'Handle flex cables gently and seat the connectors fully before closing the phone.',
  frame: 'A bent frame stops a new display from sitting flat, so replace it together with the screen when needed.',
  'logic board': 'Boards differ between versions of the same phone — send a photo of the old board if you are not sure.',
};

function key(category) {
  return String(category || '').toLowerCase();
}

export function pluralCategory(category) {
  return PLURAL[key(category)] || key(category);
}

// Lower-case part names inside a sentence, keeping acronyms ("SIM tray").
function inSentence(part) {
  return String(part).toLowerCase().replace(/\bsim\b/g, 'SIM');
}

function listText(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// ---------- category pages ----------
// Grade words for the Display range: "LCD, OLED and original". LCD and
// original appear only when the range genuinely includes them (an IPS grade
// / an Original grade, from the live range data); OLED is in the range per
// the category's own grade list.
function displayGrades(display) {
  const parts = [];
  if (display?.hasLcd) parts.push('LCD');
  parts.push('OLED');
  if (display?.hasOriginal) parts.push('original');
  return listText(parts);
}

// Money-keyword phrase per category: buyers search "<part> price in
// Bangladesh" (display proved it in GSC), so every category title/meta/H1
// leads with that phrase instead of only "wholesale & retail".
const PRICE_PHRASE = {
  display: 'Mobile Display', 'upper glass': 'Display Upper Glass',
  'charging logic': 'Mobile Charging Logic', 'back glass': 'Mobile Back Glass',
  oled: 'OLED Display', lcd: 'LCD Display', touch: 'Mobile Touch Screen',
  housing: 'Mobile Housing & Backshell', frame: 'Mobile Middle Frame',
  camera: 'Mobile Camera', 'camera glass': 'Mobile Camera Glass', speaker: 'Mobile Speaker', microphone: 'Mobile Microphone',
  flex: 'Mobile Flex Cable', 'logic board': 'Mobile Logic Board',
  motherboard: 'Mobile Motherboard', ic: 'Mobile IC Chip', cpu: 'Mobile CPU',
  buttons: 'Mobile Button', 'sim tray': 'Mobile SIM Tray',
  fingerprint: 'Mobile Fingerprint Sensor', 'face id': 'Mobile Face ID Module',
  'repair tools': 'Mobile Repair Tools', accessories: 'Mobile Accessories',
};
export function pricePhrase(category) {
  return PRICE_PHRASE[key(category)] || `Mobile ${category}`;
}

export function categoryHead(category, page = 1, display = null, stats = null) {
  const seo = CATEGORY_SEO[key(category)];
  const base = seo ? seo.title : `${category} Wholesale & Retail in Bangladesh`;
  // Display category: the exact query phrase "display price in Bangladesh"
  // appears nowhere in the title/meta (GSC last 7 days 30 Nov–6 Dec 2026:
  // 10 clicks at avg position 9.2 — the worst of the top 10 pages). With
  // live range data, lead with the price phrase and the cheapest published
  // price. Other categories keep their existing title/meta.
  if (key(category) === 'display' && display?.cheapestPrice > 0) {
    return {
      // Page 1 title carries the cheapest published price ("from ৳X") —
      // the price was only in the meta/FAQ, so the title gave searchers
      // no figure to click on (CTR audit 2026-12-29). Page 2+ keeps the
      // wholesale & retail title + page marker.
      title: page > 1
        ? pageTitle('Mobile Display Price in Bangladesh — Wholesale & Retail', page)
        : pageTitle(`Mobile Display Price in Bangladesh — from ${formatTaka(display.cheapestPrice)}`),

      description: fitDescription([
        `Mobile display price in Bangladesh — wholesale & retail ${displayGrades(display)} displays from ${formatTaka(display.cheapestPrice)}. Pre-tested, 7-day testing warranty, Gulistan, Dhaka.`,
        `Mobile display price in Bangladesh — wholesale & retail ${displayGrades(display)} displays from ${formatTaka(display.cheapestPrice)}. Pre-tested, 7-day testing warranty.`,
        `Wholesale & retail mobile displays in Bangladesh from ${formatTaka(display.cheapestPrice)}. Pre-tested, 7-day testing warranty.`,
      ], page),
      h1: seo ? seo.h1 : base,
    };
  }
  // Motherboard is a disabled, not-sold category: never let the generic
  // price-phrase title claim motherboard prices (flex cables are the
  // board-adjacent part actually sold).
  if (key(category) === 'motherboard') {
    return { title: pageTitle(seo.title, page), description: seo.desc, h1: seo.h1 };
  }
  const phrase = pricePhrase(category);
  return {
    // Same from-price title as Display, from the category's own cheapest
    // published price; no priced listings (e.g. Accessories while its
    // listings restore) keeps the wholesale & retail title, no figure.
    title: page === 1 && stats?.cheapestPrice > 0
      ? pageTitle(`${phrase} Price in Bangladesh — from ${formatTaka(stats.cheapestPrice)}`)
      : pageTitle(`${phrase} Price in Bangladesh — Wholesale & Retail`, page),
    description: fitDescription([
      // Accessories: no pre-tested/testing-warranty claim and no
      // exact-model promise while listings restore (see categoryFaq).
      key(category) === 'accessories' && !(stats?.cheapestPrice > 0)
        ? 'Mobile accessories price in Bangladesh — wholesale & retail, single pieces for retail customers and dealer rates, Gulistan, Dhaka. Ask on WhatsApp.'
        : null,
      stats?.cheapestPrice > 0 ? (key(category) === 'accessories'
        ? `${phrase} price in Bangladesh from ${formatTaka(stats.cheapestPrice)} — wholesale & retail, single pieces for retail customers and dealer rates, Gulistan, Dhaka.`
        : `${phrase} price in Bangladesh from ${formatTaka(stats.cheapestPrice)} — wholesale & retail${stats.pricedCount ? `, ${stats.pricedCount} priced models` : ''}. Pre-tested, 7-day testing warranty, Gulistan, Dhaka.`) : null,
      `${phrase} price in Bangladesh — wholesale & retail ${pluralCategory(category)} by exact model, Gulistan, Dhaka. Pre-tested, 7-day testing warranty.`,
      `${phrase} price in Bangladesh — wholesale & retail, pre-tested, 7-day testing warranty.`,
      seo?.desc,
    ], page),
    h1: `${phrase} Price — Wholesale & Retail in Bangladesh`,
  };
}

export function categoryIntro(category, display = null, stats = null) {
  if (key(category) === 'motherboard') return CATEGORY_INTRO.motherboard;
  const base = CATEGORY_INTRO[key(category)] || `Noyon Telecom supplies ${pluralCategory(category)} wholesale & retail to retail customers, repair shops, service centers and dealers across Bangladesh. Every listing names the exact phone model it fits. Parts are pre-tested before dispatch, carry a 7-day testing warranty and are delivered in 2–3 business days across Bangladesh (৳100 inside Dhaka, ৳120 outside).`;
  // Display category: lead with the price sentence buyers search for, with
  // the cheapest published Display price from the live range data.
  if (key(category) === 'display' && display?.cheapestPrice > 0) {
    return `The mobile display price in Bangladesh starts at ${formatTaka(display.cheapestPrice)} at Noyon Telecom (wholesale & retail, Gulistan, Dhaka) — ${displayGrades(display)} displays, pre-tested with a 7-day testing warranty. ${base}`;
  }
  const lead = stats?.cheapestPrice > 0
    ? `The ${pricePhrase(category).toLowerCase()} price in Bangladesh starts at ${formatTaka(stats.cheapestPrice)} at Noyon Telecom${stats.pricedCount ? ` across ${stats.pricedCount} priced models` : ''} (wholesale & retail, Gulistan, Dhaka) — single pieces at retail, wholesale rates for repair shops and dealers.`
    : key(category) === 'accessories'
      // Accessories listings are restoring: don't promise models/prices
      // "below" that aren't there yet, and don't name absent products.
      ? 'Mobile accessories price in Bangladesh — wholesale & retail (পাইকারি ও খুচরা) at Noyon Telecom, Gulistan, Dhaka: single pieces for retail customers, wholesale rates for repair shops and dealers. Message us on WhatsApp with the accessory you need for today\'s price and stock.'
      : `Check the ${pricePhrase(category).toLowerCase()} price in Bangladesh by exact model below at Noyon Telecom (wholesale & retail, Gulistan, Dhaka) — single pieces at retail, wholesale rates for repair shops and dealers.`;
  return `${lead} ${base}`;
}

export function categoryFaq(category, brands = [], display = null, brand = null, stats = null) {
  const parts = pluralCategory(category);
  // Display category: the price question states the price, using the exact
  // query phrase and the cheapest published Display price from live data.
  // Other categories keep the generic wholesale-price question.
  const isDisplayPriced = key(category) === 'display' && display?.cheapestPrice > 0;
  // Accessories are not model spare parts: the generic "which phone
  // models / pre-tested part" FAQ wording misleads accessory searchers
  // (the top GSC queries) and claims a testing warranty we have not
  // stated for accessories. Keep it honest until listings restore.
  const isAccessories = key(category) === 'accessories';
  return [
    isAccessories
      ? {
        q: 'Which mobile accessories do you sell?',
        a: 'Each accessory listing names the exact product and compatible models where relevant. If you can\'t find the accessory you need, message us on WhatsApp and we will confirm today\'s stock.',
      }
      : {
        q: `Which phone models do you have ${parts} for?`,
        a: `${brands.length ? `We list ${parts} for ${listText(brands.slice(0, 8))}${brands.length > 8 ? ' and more brands' : ''}. ` : ''}Each product page names the exact model it fits. If you can't find your model, message us on WhatsApp with the model number.`,
      },
    {
      q: isDisplayPriced ? `What is the ${brand ? `${brand} ` : 'mobile '}display price in Bangladesh?` : `What is the ${brand ? `${brand} ` : ''}${pricePhrase(category).toLowerCase()} price in Bangladesh?`,
      a: isDisplayPriced
        ? `The ${brand ? `${brand} ` : 'mobile '}display price in Bangladesh starts at ${formatTaka(display.cheapestPrice)} at Noyon Telecom (wholesale & retail, Gulistan, Dhaka). Prices depend on the model and quality grade and change with stock — message us on WhatsApp with the model and quantity for today's wholesale & retail price.`
        : stats?.cheapestPrice > 0
          ? `The ${brand ? `${brand} ` : ''}${pricePhrase(category).toLowerCase()} price in Bangladesh starts at ${formatTaka(stats.cheapestPrice)} at Noyon Telecom (wholesale & retail, Gulistan, Dhaka). Prices depend on the model and quality grade — message us on WhatsApp with the model and quantity for today's price.`
          : 'Prices depend on the model and quality grade and change with stock. Where a price is not shown, message us on WhatsApp with the model and quantity and we will reply with today\'s wholesale & retail price.',
    },
    {
      q: `Can I buy a single piece at retail?`,
      a: 'Yes — Noyon Telecom sells both wholesale (পাইকারি) and retail (খুচরা). Individual customers can buy 1 piece at the price shown on the product page; repair shops and dealers get wholesale and bulk rates.',
    },
    {
      q: 'What is the minimum order quantity (MOQ)?',
      a: 'Most parts start from 1 piece — the MOQ is shown on every product page — and bulk orders get better rates.',
    },
    isAccessories
      ? {
        q: 'Do accessories come with a warranty?',
        a: 'Warranty terms vary by product — confirm the terms for the exact accessory on WhatsApp before ordering.',
      }
      : {
        q: 'Do these parts come with a warranty?',
        a: 'Yes. Every part is pre-tested before dispatch and has a 7-day testing warranty from delivery — please test it before final fitting.',
      },
    {
      q: 'Do you deliver outside Dhaka?',
      a: 'Yes. We deliver to every district of Bangladesh in 2–3 business days; delivery charge is ৳100 inside Dhaka and ৳120 outside Dhaka.',
    },
  ];
}

// ---------- brand pages ----------
// Grade words for one brand's Display range: "LCD and original". Unlike the
// Display category (displayGrades, which always includes OLED), a brand
// page claims only what its own range proves — LCD from an IPS grade,
// original from an Original grade (pages.js brandDisplayInfo). A brand
// with neither gets no grade word at all.
function brandDisplayGrades(display) {
  const parts = [];
  if (display?.hasLcd) parts.push('LCD');
  if (display?.hasOriginal) parts.push('original');
  return listText(parts);
}

export function brandHead(brand, categories = [], page = 1, display = null) {
  const top = categories.slice(0, 4).map((c) => pluralCategory(c.name));
  const grades = brandDisplayGrades(display);
  return {
    title: pageTitle(`${brand} Mobile Parts Price in Bangladesh — Wholesale & Retail`, page),
    description: fitDescription([
      // Lead with the exact query phrase and the cheapest published Display
      // price from the brand's live range data (2026-12-18: /brand/xiaomi
      // carried 0 occurrences of "display price in Bangladesh" in title,
      // meta, intro or FAQ — the same CTR gap fixed for /category/display).
      display?.cheapestPrice > 0
        ? `${brand} display price in Bangladesh starts at ${formatTaka(display.cheapestPrice)} — wholesale & retail${grades ? ` ${grades}` : ''} displays${top.filter((t) => t !== 'displays').length ? `, plus ${listText(top.filter((t) => t !== 'displays').slice(0, 2))}` : ''}. Pre-tested, 7-day testing warranty.`
        : null,
      display?.cheapestPrice > 0
        ? `${brand} display price in Bangladesh starts at ${formatTaka(display.cheapestPrice)} — wholesale & retail${grades ? ` ${grades}` : ''} displays. Pre-tested, 7-day testing warranty, Gulistan, Dhaka.`
        : null,
      top.length ? `Wholesale & retail ${brand} spare parts in Bangladesh — ${listText(top)}. Pre-tested, 7-day testing warranty, fast delivery.` : null,
      top.length > 2 ? `Wholesale & retail ${brand} spare parts in Bangladesh — ${listText(top.slice(0, 2))} and more. Pre-tested, 7-day warranty.` : null,
      `Wholesale & retail ${brand} spare parts for retail customers, repair shops and dealers in Bangladesh. Pre-tested, 7-day testing warranty, fast delivery.`,
    ], page),
    h1: `${brand} Mobile Parts — Wholesale & Retail in Bangladesh`,
  };
}

export function brandIntro(brand, categories = [], modelCount = 0, display = null) {
  const range = categories.slice(0, 6).map((c) => `${pluralCategory(c.name)} (${c.count})`);
  // Display sentence, first: the exact query phrase "{Brand} display price
  // in Bangladesh starts at ৳X", with the cheapest published Display price
  // and sample models — all from the brand's own data. The LCD/original
  // wording appears only when the range genuinely includes those (an IPS
  // grade / an Original grade); a brand with neither just says "displays".
  const grades = brandDisplayGrades(display);
  const displayLine = display && display.cheapestPrice > 0
    ? `The ${brand} display price in Bangladesh starts at ${formatTaka(display.cheapestPrice)} at Noyon Telecom (wholesale & retail, Gulistan, Dhaka) — ${grades ? `${grades} ` : ''}displays${display.sampleModels?.length ? ` including the ${listText(display.sampleModels.map((m) => `${m} display`))}` : ''}. Every ${brand} display is pre-tested with a 7-day testing warranty, with delivery in 2–3 business days across Bangladesh (৳100 inside Dhaka, ৳120 outside).`
    : '';
  return [
    displayLine,
    `Noyon Telecom supplies ${brand} spare parts wholesale & retail to retail customers, mobile repair shops, service centers and dealers across Bangladesh.`,
    range.length ? `Our ${brand} range covers ${modelCount ? `${modelCount} phone models, with ` : ''}${listText(range)}.` : '',
    'Every listing names the exact model it fits, so you can order the right part the first time.',
    'Parts are pre-tested before dispatch and carry a 7-day testing warranty, with delivery in 2–3 business days to every district (৳100 inside Dhaka, ৳120 outside).',
    'Prices change with stock and quality grade — message us on WhatsApp for today\'s wholesale & retail price, or send your list for a bulk quotation.',
  ].filter(Boolean).join(' ');
}

export function brandFaq(brand, categories = [], display = null) {
  const top = categories.slice(0, 5).map((c) => pluralCategory(c.name));
  const grades = brandDisplayGrades(display);
  return [
    {
      q: `Which ${brand} parts do you sell?`,
      a: top.length ? `Mainly ${listText(top)} for ${brand} phones. Use the category links on this page to see every part.` : `Use the category links on this page to see every ${brand} part we list.`,
    },
    {
      q: `How do I find the right part for my ${brand} phone?`,
      a: 'Check the exact model on the phone (Settings → About phone), then open that model\'s page — it lists every part we have for it. Ask on WhatsApp if you are not sure.',
    },
    // The price question states the price, in the exact query phrase, when
    // the brand's live Display range data proves one; otherwise the generic
    // wholesale & retail question stays and no price is invented.
    display?.cheapestPrice > 0
      ? {
        q: `What is the ${brand} display price in Bangladesh?`,
        a: `The ${brand} display price in Bangladesh starts at ${formatTaka(display.cheapestPrice)} at Noyon Telecom (wholesale & retail, Gulistan, Dhaka)${grades ? ` for ${grades} displays` : ''}. Prices depend on the model and quality grade and change with stock — message us on WhatsApp with the model and quantity for today's wholesale & retail price.`,
      }
      : {
        q: `What is the wholesale & retail price of ${brand} parts?`,
        a: 'It depends on the model and quality grade. Where a price is not shown, message us on WhatsApp with the model and quantity for today\'s wholesale & retail price.',
      },
    {
      q: `Can I buy a single ${brand} part at retail?`,
      a: 'Yes — Noyon Telecom sells both wholesale (পাইকারি) and retail (খুচরা). Individual customers can buy 1 piece at the price shown on the product page; repair shops and dealers get wholesale and bulk rates.',
    },
    {
      q: 'Is there a warranty, and do you deliver outside Dhaka?',
      a: 'Every part has a 7-day testing warranty. We deliver to every district of Bangladesh in 2–3 business days (৳100 inside Dhaka, ৳120 outside).',
    },
  ];
}

// ---------- brand + category pages ----------
export function brandCategoryHead(brand, category, count = 0, page = 1, display = null, stats = null) {
  if (key(category) === 'motherboard') {
    return { title: pageTitle(`${brand} Motherboards Not Sold — Flex Cables in Bangladesh`, page), description: `${brand} motherboards (mainboards), batteries and mobile covers are not sold at Noyon Telecom. Motherboard flex cables and other spare parts are listed wholesale & retail.`, h1: `${brand} Motherboards Are Not Sold — Flex Cables Only` };
  }
  const parts = pluralCategory(category);
  const grades = brandDisplayGrades(display);
  return {
    title: pageTitle(`${brand} ${category} Price in Bangladesh — Wholesale & Retail`, page),
    description: fitDescription([
      // /brand/<brand>/display: same exact-phrase + cheapest-price lead as
      // the brand page, from the same live range data.
      key(category) === 'display' && display?.cheapestPrice > 0
        ? `${brand} display price in Bangladesh starts at ${formatTaka(display.cheapestPrice)} — wholesale & retail${grades ? ` ${grades}` : ''} displays${count ? ` for ${count} models` : ''}. Pre-tested, 7-day testing warranty.`
        : null,
      stats?.cheapestPrice > 0 ? `${brand} ${pricePhrase(category).replace(/^Mobile /, '').toLowerCase()} price in Bangladesh from ${formatTaka(stats.cheapestPrice)} — wholesale & retail${count ? ` for ${count} models` : ''}. Pre-tested, 7-day testing warranty.` : null,
      `${brand} ${pricePhrase(category).replace(/^Mobile /, '').toLowerCase()} price in Bangladesh — wholesale & retail${count ? ` for ${count} models` : ''}. Pre-tested, 7-day testing warranty, Gulistan, Dhaka.`,
      `Wholesale & retail ${brand} ${parts} in Bangladesh. Pre-tested, 7-day testing warranty, fast delivery.`,
    ], page),
    h1: `${brand} ${category} Price — Wholesale & Retail in Bangladesh`,
  };
}

export function brandCategoryIntro(brand, category, count = 0, sampleModels = [], display = null, stats = null) {
  if (key(category) === 'motherboard') return CATEGORY_INTRO.motherboard;
  const parts = pluralCategory(category);
  const grades = brandDisplayGrades(display);
  return [
    key(category) === 'display' && display?.cheapestPrice > 0
      ? `The ${brand} display price in Bangladesh starts at ${formatTaka(display.cheapestPrice)} at Noyon Telecom (wholesale & retail, Gulistan, Dhaka) — ${grades ? `${grades} ` : ''}displays, pre-tested with a 7-day testing warranty.`
      : stats?.cheapestPrice > 0
        ? `The ${brand} ${pricePhrase(category).replace(/^Mobile /, '').toLowerCase()} price in Bangladesh starts at ${formatTaka(stats.cheapestPrice)} at Noyon Telecom (wholesale & retail, Gulistan, Dhaka), pre-tested with a 7-day testing warranty.`
        : '',
    `Noyon Telecom lists ${count ? `${count} ` : ''}${brand} ${parts} wholesale & retail${sampleModels.length ? `, including ${listText(sampleModels.slice(0, 4))}` : ''}.`,
    'Each product page names the exact model it fits.',
    CATEGORY_TIP[key(category)] || '',
    'Every part is pre-tested before dispatch and has a 7-day testing warranty; we deliver across Bangladesh in 2–3 business days (৳100 inside Dhaka, ৳120 outside).',
    'Ask on WhatsApp for today\'s price.',
  ].filter(Boolean).join(' ');
}

// ---------- model hub pages (/model/<slug>) ----------
export function modelHead(model, parts = [], stats = []) {
  const displayStat = stats.find((x) => x.category === 'Display' && x.minPrice > 0);
  const otherParts = parts.filter((x) => x !== 'Display').slice(0, 3).map(inSentence);
  return {
    // Priced display on the hub: lead title + meta with the exact query
    // phrase and the model's own cheapest published display price
    // (audit 2026-12-28); no priced display, keep the parts title.
    title: displayStat
      ? pageTitle(`${model} Display Price in Bangladesh from ${formatTaka(displayStat.minPrice)}`)
      : pageTitle(`${model} Parts Price in Bangladesh — Wholesale & Retail`),
    description: fitDescription([
      displayStat ? `${model} display price in Bangladesh starts at ${formatTaka(displayStat.minPrice)} at Noyon Telecom — wholesale & retail${otherParts.length ? `, plus ${listText(otherParts)}` : ''}. Pre-tested, 7-day testing warranty.` : null,
      displayStat ? `${model} display price in Bangladesh starts at ${formatTaka(displayStat.minPrice)} — wholesale & retail. Pre-tested, 7-day testing warranty.` : null,
      parts.length ? `Listed ${model} spare parts, wholesale & retail — ${listText(parts.slice(0, 5).map(inSentence))}. Pre-tested, 7-day testing warranty, Bangladesh.` : null,
      parts.length > 3 ? `Listed ${model} spare parts, wholesale & retail — ${listText(parts.slice(0, 3).map(inSentence))} and more. Pre-tested, 7-day warranty.` : null,
      `Listed ${model} spare parts, wholesale & retail in Bangladesh — confirm stock before ordering. Pre-tested, 7-day testing warranty, fast delivery.`,
    ]),
    h1: `${model} Parts — Wholesale & Retail Price in Bangladesh`,
  };
}

export function modelIntro(model, parts = [], stats = []) {
  const priced = stats.filter((x) => x.minPrice > 0);
  const displayStat = stats.find((x) => x.category === 'Display' && x.minPrice > 0);
  const priceLine = priced.length
    ? `${displayStat ? `${model} display price in Bangladesh starts at ${formatTaka(displayStat.minPrice)} at Noyon Telecom. ` : ''}Published prices on this page: ${priced.map((x) => `${model} ${inSentence(x.part)} from ${formatTaka(x.minPrice)}`).join(', ')}.`
    : '';
  const countLine = stats.length
    ? `We currently list ${stats.reduce((n, x) => n + x.count, 0)} ${model} parts across ${stats.length} part ${stats.length === 1 ? 'type' : 'types'} (${stats.map((x) => `${x.count} ${inSentence(x.part)}`).join(', ')}).`
    : '';
  return [
    `Here are the ${model} spare parts we currently list wholesale & retail${parts.length ? `: ${listText(parts.map(inSentence))}` : ''} — confirm stock before ordering.`,
    countLine,
    priceLine,
    parts.some((x) => /motherboard flex/i.test(x)) ? 'Motherboard flex cable means the flex cable only — the motherboard (mainboard) itself is not sold at Noyon Telecom, and neither are mobile batteries or mobile covers.' : '',
    'Noyon Telecom serves retail customers, repair shops, service centers and dealers across Bangladesh, and orders start from one piece.',
    'Each part is pre-tested before dispatch and covered by a 7-day testing warranty.',
    `Before ordering, confirm the exact model on the phone (Settings → About phone) — versions of the ${model} with a different model code can need different parts.`,
    'Message us on WhatsApp with your list for one combined quotation; we deliver anywhere in Bangladesh in 2–3 business days (৳100 inside Dhaka, ৳120 outside Dhaka).',
  ].filter(Boolean).join(' ');
}

export function modelFaq(model, parts = [], stats = []) {
  const displayStat = stats.find((x) => x.category === 'Display' && x.minPrice > 0);
  return [
    {
      q: `Which ${model} parts do you sell?`,
      a: parts.length ? `${listText(parts)}. Each one has its own page with the details.` : 'See the list on this page — each part has its own page with the details.',
    },
    ...(parts.some((x) => /motherboard flex/i.test(x)) ? [{
      q: `Is the ${model} motherboard flex cable the motherboard itself?`,
      a: 'No — it is the flex cable only. Noyon Telecom does not sell motherboards (mainboards), mobile batteries or mobile covers; the listed motherboard flex cables and other spare parts are sold wholesale and retail.',
    }] : []),
    {
      q: `How do I know a part fits my ${model}?`,
      a: 'Check the model name and model number in Settings → About phone and compare it with the product page. If in doubt, send us a photo of the old part on WhatsApp.',
    },
    {
      q: `What is the wholesale & retail price of ${model} parts?`,
      a: `${displayStat ? `The ${model} display price in Bangladesh starts at ${formatTaka(displayStat.minPrice)} at Noyon Telecom. ` : ''}Prices depend on the part and quality grade. Where a price is not shown, message us on WhatsApp for today's wholesale & retail price.`,
    },
    {
      q: `Can I buy a single ${model} part at retail?`,
      a: 'Yes — Noyon Telecom sells both wholesale (পাইকারি) and retail (খুচরা). Individual customers can order 1 piece at the price shown on the product page; repair shops and dealers get wholesale and bulk rates.',
    },
    {
      q: 'Is there a warranty, and do you deliver outside Dhaka?',
      a: 'Every part has a 7-day testing warranty. We deliver to every district of Bangladesh in 2–3 business days (৳100 inside Dhaka, ৳120 outside).',
    },
  ];
}

// ---------- product pages ----------
export function productFaq(row) {
  const part = (row.category || 'part').toLowerCase();
  // Stored compatible labels for camera parts carry the position
  // ("Infinix Note 50 4G Back") — the phone model has no "Back" in it
  // (live audit 2027-01-01); cleanModelName already strips it for hubs.
  const models = [...new Set((row.compatibleModels || []).filter(Boolean).map(cleanModelName).filter(Boolean))];
  const grades = normalizeQualityOptions(row.qualityOptions);
  const published = isPricePublished(row);
  const isDisplay = String(row.category || '').toLowerCase() === 'display';
  const { modelLabel } = partOfProduct(row.name, row.category);
  const panel = isDisplay ? detectPanelType({ name: row.name, categories: row.categories, qualityOptions: row.qualityOptions }) : 'unknown';
  const lowest = grades[0]?.price ?? (published ? row.price : null);
  const hasIpsGrade = grades.some((g) => g.label === 'IPS');
  // The price question, rewritten to STATE the price — the old answer never
  // did ("the price shown on this page is today's wholesale price") — and
  // to carry the exact query phrase "{Model} display price in Bangladesh".
  // An unpublished price, or a non-display part, keeps the old question.
  const priceFaq = isDisplay && published && lowest > 0
    ? {
      q: `What is the ${modelLabel} display price in Bangladesh?`,
      a: grades.length > 1
        ? `The ${modelLabel} display price in Bangladesh starts at ${formatTaka(lowest)}${grades[0].label === 'IPS' ? ' (IPS LCD)' : ''} at Noyon Telecom; ${listText(grades.slice(1).map((g) => `${g.label} ${formatTaka(g.price)}`))}. All grades are pre-tested with a 7-day testing warranty.`
        : `The ${modelLabel} display price in Bangladesh is ${formatTaka(lowest)} at Noyon Telecom (wholesale & retail, Gulistan, Dhaka), pre-tested with a 7-day testing warranty.`,
    }
    : {
      q: `What is the price of this ${row.name}?`,
      a: published ? 'The price shown on this page is today\'s retail price for a single piece; wholesale and bulk rates are available for repair shops and dealers. Prices change with stock and quality grade.' : 'No price is published for this part yet — message us on WhatsApp with the model and quantity and we will reply with today\'s wholesale and retail price and confirm stock.',
    };
  return [
    {
      q: `Is this ${row.name} compatible with my phone?`,
      a: models.length
        ? `Yes — this ${part} is listed for ${listText(models.slice(0, 5))}${models.length > 5 ? ' and other listed models' : ''}. Check the Compatibility section on this page and match your model number in Settings → About phone.`
        : `This ${part} is listed for the model named on this page. Check the Compatibility section and match your model number in Settings → About phone; if in doubt, send us a photo of the old part on WhatsApp.`,
    },
    priceFaq,
    ...(isDisplay && published && lowest > 0
      ? [{
        q: `${modelLabel} ডিসপ্লের দাম কত?`,
        a: grades.length > 1
          ? `Noyon Telecom-এ ${modelLabel} ডিসপ্লের দাম বাংলাদেশে ${formatTaka(lowest)} থেকে শুরু (পাইকারি ও খুচরা); ${listText(grades.slice(1).map((g) => `${g.label} ${formatTaka(g.price)}`))}. প্রতিটি ডিসপ্লে টেস্ট করা ও ৭ দিনের টেস্টিং ওয়ারেন্টিসহ পাওয়া যায়।`
          : `Noyon Telecom-এ ${modelLabel} ডিসপ্লের দাম বাংলাদেশে ${formatTaka(lowest)} (পাইকারি ও খুচরা)। প্রতিটি ডিসপ্লে টেস্ট করা ও ৭ দিনের টেস্টিং ওয়ারেন্টিসহ পাওয়া যায়।`,
      }]
      : []),
    // The LCD question only where the panel really is LCD. For a multi-grade
    // product whose LCD-ness is only the budget IPS grade, the answer says
    // so instead of claiming the whole product is an LCD.
    ...(panel === 'lcd'
      ? [{
        q: `Is this the ${modelLabel} LCD?`,
        a: hasIpsGrade && grades.length > 1
          ? `Yes — the budget IPS grade is the ${modelLabel} LCD (complete display with touch). Higher grades fit the same phone — see the grade prices on this page.`
          : `Yes — this is the ${modelLabel} LCD (complete display with touch), also listed as the ${modelLabel} display.`,
      }]
      : []),
    ...(grades.length > 1
      ? [{
        q: `Why are there different prices for this ${part}?`,
        a: `This part is available in ${grades.length} quality grades — ${listText(grades.map((g) => g.label))}. The grade prices are listed on this page; message us on WhatsApp if you are not sure which grade you need.`,
      }]
      : []),
    {
      q: 'What is the minimum order quantity?',
      a: row.moq > 1
        ? `The minimum order for this part is ${row.moq} units. Bulk orders get better rates — send your list on WhatsApp for a bulk quotation.`
        : 'Most parts start from 1 piece — the MOQ is shown on this product page — and bulk orders get better rates.',
    },
    {
      q: 'Can I buy just one piece at retail?',
      a: row.moq > 1
        ? `This part has a minimum order of ${row.moq} units. Most other parts start from 1 piece at retail — message us on WhatsApp and we will confirm.`
        : published ? 'Yes — Noyon Telecom sells both wholesale (পাইকারি) and retail (খুচরা). You can order a single piece at the price shown on this page; repair shops and dealers get wholesale and bulk rates.' : 'Yes — Noyon Telecom sells both wholesale (পাইকারি) and retail (খুচরা), and a single piece can be ordered. Message us on WhatsApp for this part\'s price and stock confirmation.',
    },
    ...(/motherboard flex/i.test(row.name) ? [{
      q: 'Is this the motherboard itself?',
      a: 'No — this is the motherboard flex cable only. Noyon Telecom does not sell motherboards (mainboards), mobile batteries or mobile covers.',
    }] : []),
    {
      q: 'Does it come with a warranty?',
      a: 'Yes. Every part is pre-tested before dispatch and has a 7-day testing warranty from delivery — please test it before final fitting.',
    },
    {
      q: 'How fast is delivery?',
      a: 'We deliver to every district of Bangladesh in 2–3 business days; delivery charge is ৳100 inside Dhaka and ৳120 outside Dhaka.',
    },
  ];
}

// ---------- buying guides (AI visibility) ----------
// The Bengali buying guides to link from a product page, chosen by the
// product's category slug. Slugs + titles verified against
// frontend/src/content/blogPosts.js (the storefront renders the same links
// from GET /api/seo/page). A category gets every guide that answers a
// question its buyers actually ask — the general wholesale guide is the
// fallback — so no product page is left without a citable guide link and
// a new guide is linked from every relevant product page the day it ships.
const GUIDE_OLED_VS_LCD = { path: '/blog/oled-vs-lcd-display-kena-guide/', title: 'OLED নাকি LCD ডিসপ্লে — পাইকারি ও খুচরা কেনার আগে যা জানা জরুরি' };
const GUIDE_ORIGINAL_VS_COPY_DISPLAY = { path: '/blog/original-vs-copy-display-chenar-upay/', title: 'অরিজিনাল vs কপি মোবাইল ডিসপ্লে চেনার উপায়' };
const GUIDE_IPHONE_SAMSUNG_PRICE = { path: '/blog/iphone-samsung-display-dam-guide/', title: 'iPhone ও Samsung ডিসপ্লের পাইকারি ও খুচরা দাম — ২০২৭ গাইড' };
const GUIDE_DISPLAY_TROUBLESHOOT = { path: '/blog/display-laganor-por-touch-alo-somossha/', title: 'ডিসপ্লে লাগানোর পর টাচ কাজ না করলে বা আলো কমে গেলে যা করবেন' };
const GUIDE_CHARGING_LOGIC = { path: '/blog/charging-logic-board-kenar-guide/', title: 'মোবাইল Charging Logic কেনার আগে মডেল ও ভ্যারিয়েন্ট মিলাবেন যেভাবে' };
const GUIDE_CHARGING_PORT = { path: '/blog/charging-port-noshto-hoyar-karon/', title: 'চার্জিং পোর্ট নষ্ট হওয়ার প্রধান কারণ ও সমাধান' };
const GUIDE_BACK_GLASS = { path: '/blog/mobile-back-glass-model-color-guide/', title: 'মোবাইল Back Glass কেনার আগে Model, Color ও Camera Cutout যাচাই' };
const GUIDE_SPEAKER = { path: '/blog/loudspeaker-vs-ear-speaker-difference/', title: 'Loudspeaker ও Ear Speaker-এর পার্থক্য এবং সঠিক পার্টস চেনার উপায়' };
const GUIDE_WHOLESALE_7 = { path: '/blog/paikari-mobile-parts-kenar-age-7-bishoy/', title: 'পাইকারি ও খুচরা দামে মোবাইল পার্টস কেনার আগে ৭টি বিষয় যাচাই করুন' };
const GUIDE_GULISTAN_DELIVERY = { path: '/blog/gulistan-theke-paikari-mobile-parts-kena-delivery-guide/', title: 'গুলিস্তান থেকে পাইকারি ও খুচরা মোবাইল পার্টস কেনা ও সারাদেশে ডেলিভারি গাইড' };
const GUIDE_BRAND_DISPLAY_PRICE = { path: '/blog/brand-onujayi-mobile-display-dam-guide/', title: 'বাংলাদেশে ব্র্যান্ড অনুযায়ী মোবাইল ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_CHARGING_PRICE = { path: '/blog/charging-logic-charging-port-dam-guide/', title: 'বাংলাদেশে চার্জিং লজিক ও চার্জিং পোর্টের দাম — ২০২৭ গাইড' };
const GUIDE_CAMERA_PRICE = { path: '/blog/mobile-camera-dam-guide/', title: 'বাংলাদেশে মোবাইল ক্যামেরার দাম — ফ্রন্ট, ব্যাক ও লেন্স গ্লাস গাইড ২০২৭' };
const GUIDE_RETAIL = { path: '/blog/ek-pis-display-parts-khucra-kena-guide/', title: 'এক পিস ডিসপ্লে বা পার্টস খুচরা কোথায় কিনবেন — Noyon Telecom গাইড' };
const GUIDE_BACK_GLASS_PRICE = { path: '/blog/mobile-back-glass-dam-guide/', title: 'বাংলাদেশে মোবাইল ব্যাক গ্লাসের দাম — ২০২৭ গাইড' };
const GUIDE_SPEAKER_FLEX_PRICE = { path: '/blog/mobile-speaker-flex-dam-guide/', title: 'বাংলাদেশে মোবাইল স্পিকার ও ফ্লেক্স ক্যাবলের দাম — ২০২৭ গাইড' };
const GUIDE_DELIVERY_WARRANTY = { path: '/blog/delivery-warranty-return-guide/', title: 'ডেলিভারি, ওয়ারেন্টি ও রিটার্ন — Noyon Telecom থেকে কেনার আগে যা জানবেন' };
const GUIDE_FRAME_PRICE = { path: '/blog/mobile-middle-frame-dam-guide/', title: 'বাংলাদেশে মোবাইল মিডল ফ্রেমের দাম — ২০২৭ গাইড' };
const GUIDE_SIM_LOGIC_PRICE = { path: '/blog/mobile-sim-tray-logic-board-dam-guide/', title: 'বাংলাদেশে মোবাইল SIM ট্রে ও লজিক বোর্ডের দাম — ২০২৭ গাইড' };
const GUIDE_SAMSUNG_DISPLAY_PRICE = { path: '/blog/samsung-display-dam-guide/', title: 'বাংলাদেশে Samsung ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_XIAOMI_DISPLAY_PRICE = { path: '/blog/xiaomi-display-dam-guide/', title: 'বাংলাদেশে Xiaomi ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_VIVO_DISPLAY_PRICE = { path: '/blog/vivo-display-dam-guide/', title: 'বাংলাদেশে Vivo ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_OPPO_DISPLAY_PRICE = { path: '/blog/oppo-display-dam-guide/', title: 'বাংলাদেশে Oppo ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_REALME_DISPLAY_PRICE = { path: '/blog/realme-display-dam-guide/', title: 'বাংলাদেশে Realme ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_INFINIX_DISPLAY_PRICE = { path: '/blog/infinix-display-dam-guide/', title: 'বাংলাদেশে Infinix ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_TECNO_DISPLAY_PRICE = { path: '/blog/tecno-display-dam-guide/', title: 'বাংলাদেশে Tecno ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_IPHONE_DISPLAY_PRICE = { path: '/blog/iphone-display-dam-guide/', title: 'বাংলাদেশে iPhone ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_HONOR_DISPLAY_PRICE = { path: '/blog/honor-display-dam-guide/', title: 'বাংলাদেশে Honor ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_MOTOROLA_DISPLAY_PRICE = { path: '/blog/motorola-display-dam-guide/', title: 'বাংলাদেশে Motorola ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_HUAWEI_DISPLAY_PRICE = { path: '/blog/huawei-display-dam-guide/', title: 'বাংলাদেশে Huawei ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_ONEPLUS_DISPLAY_PRICE = { path: '/blog/oneplus-display-dam-guide/', title: 'বাংলাদেশে OnePlus ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_NOKIA_DISPLAY_PRICE = { path: '/blog/nokia-display-dam-guide/', title: 'বাংলাদেশে Nokia ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_itel_DISPLAY_PRICE = { path: '/blog/itel-display-dam-guide/', title: 'বাংলাদেশে itel ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_PIXEL_DISPLAY_PRICE = { path: '/blog/google-pixel-display-dam-guide/', title: 'বাংলাদেশে Google Pixel ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_HTC_DISPLAY_PRICE = { path: '/blog/htc-display-dam-guide/', title: 'বাংলাদেশে HTC ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_SONY_DISPLAY_PRICE = { path: '/blog/sony-display-dam-guide/', title: 'বাংলাদেশে Sony ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_ASUS_DISPLAY_PRICE = { path: '/blog/asus-display-dam-guide/', title: 'বাংলাদেশে Asus ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_BLACKBERRY_DISPLAY_PRICE = { path: '/blog/blackberry-display-dam-guide/', title: 'বাংলাদেশে BlackBerry ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_NOTHING_DISPLAY_PRICE = { path: '/blog/nothing-display-dam-guide/', title: 'বাংলাদেশে Nothing ডিসপ্লের দাম — ২০২৭ গাইড' };
const GUIDE_SERVICING_STOCK = { path: '/blog/mobile-servicing-business-suru-korte-parts-stock/', title: 'মোবাইল সার্ভিসিং ব্যবসা শুরু করতে কোন পার্টস স্টক রাখবেন' };
const GUIDE_WHERE_TO_BUY = { path: '/blog/bangladeshe-mobile-display-parts-kothay-kinben/', title: 'বাংলাদেশে মোবাইল ডিসপ্লে ও পার্টস কোথায় কিনবেন — পাইকারি ও খুচরা গাইড' };
const GUIDE_PRICE_LIST = { path: '/blog/mobile-spare-parts-dam-list-bangladesh/', title: 'বাংলাদেশে মোবাইল স্পেয়ার পার্টসের দাম তালিকা — ২০২৭' };
const GUIDE_FITTING_COST = { path: '/blog/display-lagate-koto-khoroch-fitting-guide/', title: 'ডিসপ্লে লাগাতে কত খরচ — পার্টসের দাম আর ফিটিং খরচ আলাদা' };
const GUIDE_CROWN_LCD = { path: '/blog/crown-lcd-mane-ki-display-kena-guide/', title: 'Crown LCD মানে কী — ক্রাউন ডিসপ্লে কেনার আগে যা জানবেন' };
const GUIDE_CAMERA_GLASS = { path: '/blog/mobile-camera-glass-dam-kena-guide/', title: 'মোবাইল ক্যামেরা গ্লাসের দাম — লেন্স গ্লাস কেনার গাইড ২০২৭' };
const GUIDE_BACKSHELL = { path: '/blog/backshell-vs-back-glass-parthokko-guide/', title: 'Backshell vs Back Glass — ব্যাকশেল আর ব্যাক গ্লাসের পার্থক্য' };
const TOPIC_DISPLAY_DAM = { path: '/blog/topic/display-dam/', title: 'মোবাইল ডিসপ্লের দাম — ব্র্যান্ড ও মডেল অনুযায়ী গাইড' };
const TOPIC_BUYING = { path: '/blog/topic/paikari-khucra-kena/', title: 'পাইকারি ও খুচরা মোবাইল পার্টস কেনা — দাম, ডেলিভারি, ওয়ারেন্টি' };
const GUIDE_GRADE_PRICE = { path: '/blog/display-grade-dam-parthokko-original-copy-guide/', title: 'একই ডিসপ্লের দাম এত আলাদা কেন — গ্রেড অনুযায়ী দামের পার্থক্য' };
const GUIDES_BY_CATEGORY = {
  display: [GUIDE_SAMSUNG_DISPLAY_PRICE, GUIDE_XIAOMI_DISPLAY_PRICE, GUIDE_VIVO_DISPLAY_PRICE, GUIDE_OPPO_DISPLAY_PRICE, GUIDE_REALME_DISPLAY_PRICE, GUIDE_INFINIX_DISPLAY_PRICE, GUIDE_TECNO_DISPLAY_PRICE, GUIDE_IPHONE_DISPLAY_PRICE, GUIDE_HONOR_DISPLAY_PRICE, GUIDE_MOTOROLA_DISPLAY_PRICE, GUIDE_HUAWEI_DISPLAY_PRICE, GUIDE_ONEPLUS_DISPLAY_PRICE, GUIDE_NOKIA_DISPLAY_PRICE, GUIDE_itel_DISPLAY_PRICE, GUIDE_PIXEL_DISPLAY_PRICE, GUIDE_HTC_DISPLAY_PRICE, GUIDE_SONY_DISPLAY_PRICE, GUIDE_ASUS_DISPLAY_PRICE, GUIDE_BLACKBERRY_DISPLAY_PRICE, GUIDE_NOTHING_DISPLAY_PRICE, GUIDE_BRAND_DISPLAY_PRICE, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY, GUIDE_OLED_VS_LCD, GUIDE_ORIGINAL_VS_COPY_DISPLAY, GUIDE_IPHONE_SAMSUNG_PRICE, GUIDE_DISPLAY_TROUBLESHOOT, GUIDE_WHERE_TO_BUY, GUIDE_PRICE_LIST, GUIDE_FITTING_COST, GUIDE_GRADE_PRICE, GUIDE_CROWN_LCD, TOPIC_DISPLAY_DAM],
  oled: [GUIDE_OLED_VS_LCD, GUIDE_ORIGINAL_VS_COPY_DISPLAY, GUIDE_IPHONE_SAMSUNG_PRICE, GUIDE_DISPLAY_TROUBLESHOOT],
  lcd: [GUIDE_OLED_VS_LCD, GUIDE_ORIGINAL_VS_COPY_DISPLAY, GUIDE_IPHONE_SAMSUNG_PRICE, GUIDE_DISPLAY_TROUBLESHOOT],
  touch: [GUIDE_DISPLAY_TROUBLESHOOT, GUIDE_OLED_VS_LCD, GUIDE_ORIGINAL_VS_COPY_DISPLAY],
  'charging-logic': [GUIDE_CHARGING_PRICE, GUIDE_CHARGING_LOGIC, GUIDE_CHARGING_PORT, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
  camera: [GUIDE_CAMERA_PRICE, GUIDE_CAMERA_GLASS, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
  'camera-glass': [GUIDE_CAMERA_GLASS, GUIDE_CAMERA_PRICE, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
  'back-glass': [GUIDE_BACK_GLASS_PRICE, GUIDE_BACKSHELL, GUIDE_BACK_GLASS, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
  speaker: [GUIDE_SPEAKER_FLEX_PRICE, GUIDE_SPEAKER, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
  flex: [GUIDE_SPEAKER_FLEX_PRICE, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
  frame: [GUIDE_FRAME_PRICE, GUIDE_BACK_GLASS_PRICE, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
  'sim-tray': [GUIDE_SIM_LOGIC_PRICE, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
  'logic-board': [GUIDE_SIM_LOGIC_PRICE, GUIDE_CHARGING_PRICE, GUIDE_PRICE_LIST, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY],
};
const GUIDES_DEFAULT = [TOPIC_BUYING, TOPIC_DISPLAY_DAM, GUIDE_WHERE_TO_BUY, GUIDE_PRICE_LIST, GUIDE_FITTING_COST, GUIDE_GRADE_PRICE, GUIDE_BRAND_DISPLAY_PRICE, GUIDE_IPHONE_SAMSUNG_PRICE, GUIDE_ORIGINAL_VS_COPY_DISPLAY, GUIDE_CHARGING_PRICE, GUIDE_CAMERA_PRICE, GUIDE_BACK_GLASS_PRICE, GUIDE_RETAIL, GUIDE_DELIVERY_WARRANTY, GUIDE_WHOLESALE_7, GUIDE_SERVICING_STOCK, GUIDE_GULISTAN_DELIVERY];

// Search Console opportunity displays (3-month Web queries & pages): high
// impressions at positions 3-11, so home/shop/display-category link them with
// the exact "<model> display price in Bangladesh" anchor buyers search for.
export const POPULAR_DISPLAYS = [
  ['Infinix Hot 60 Pro Plus', 'infinix-hot-60-pro-plus-display'],
  ['Motorola Moto G85', 'motorola-moto-g85-display'],
  ['Tecno Spark 40 Pro', 'tecno-spark-40-pro-display'],
  ['Infinix Hot 60 Pro', 'infinix-hot-60-pro-display'],
  ['OnePlus 10 Pro', 'oneplus-10-pro-display'],
  ['Infinix Hot 50 Pro Plus', 'infinix-hot-50-pro-plus-display'],
  ['Xiaomi Redmi 13C', 'xiaomi-redmi-13c-display'],
  ['Infinix Smart 9', 'infinix-smart-9-display'],
  ['Tecno Camon 40', 'tecno-camon-40-display'],
  ['Infinix Hot 50 Pro 4G', 'infinix-hot-50-pro-4g-display'],
  ['Infinix Smart 8', 'infinix-smart-8-display'],
  ['Tecno Camon 40 Pro 4G', 'tecno-camon-40-pro-4g-display'],
  ['Infinix Smart 10', 'infinix-smart-10-display'],
  ['Realme C75', 'realme-c75-display'],
  ['Oppo Reno 8T 4G', 'oppo-reno-8t-4g-display'],
  ['Itel S25', 'itel-s25-display'],
  ['Realme C61', 'realme-c61-display'],
  ['Honor X6c', 'honor-x6c-display'],
  ['Google Pixel 6 Pro', 'google-pixel-6-pro-display'],
  ['Itel S23', 'itel-s23-display'],
  ['Oppo A3x 4G', 'oppo-a3x-4g-display'],
  ['Oppo A3x', 'oppo-a3x-display'],
  ['Xiaomi Poco X3 Pro', 'xiaomi-poco-x3-pro-display'],
  ['Oppo A5x 4G', 'oppo-a5x-4g-display'],
  ['Infinix Hot 60i', 'infinix-hot-60i-display'],
  ['Infinix Hot 50 4G', 'infinix-hot-50-4g-display'],
  ['Honor X9c', 'honor-x9c-display'],
  ['Tecno Camon 40 Pro', 'tecno-camon-40-pro-display'],
  ['Oppo A60', 'oppo-a60-display'],
  ['Infinix Hot 50', 'infinix-hot-50-display'],
  ['Xiaomi Mi 11 Ultra', 'xiaomi-mi-11-ultra-display'],
  ['Infinix GT 30 Pro', 'infinix-gt-30-pro-display'],
  ['OnePlus Nord N30 SE', 'oneplus-nord-n30-se-display'],
  ['Vivo Y19s Pro', 'vivo-y19s-pro-display'],
  ['Vivo V40 Lite', 'vivo-v40-lite-display'],
  ['Realme Narzo 50', 'realme-narzo-50-display'],
  ['Tecno Spark 40C', 'tecno-spark-40c-display'],
  ['Samsung Galaxy A15', 'samsung-galaxy-a15-display'],
  ['Samsung Galaxy A16', 'samsung-galaxy-a16-display'],
  ['Infinix Zero Ultra', 'infinix-zero-ultra-display'],
  ['Honor 600', 'honor-600-display'],
  ['Xiaomi Redmi Note 14 Pro', 'xiaomi-redmi-note-14-pro-display'],
  ['Oppo Find X5 Pro', 'oppo-find-x5-pro-display'],
  ['Realme C53', 'realme-c53-display'],
  ['Xiaomi Mi A3', 'xiaomi-mi-a3-display'],
].map(([name, slug]) => ({ name: `${name} Display Price in Bangladesh`, path: `/product/${slug}` }));

// Brand key for guide/popular lookups: accepts a brand name ("Google
// Pixel", "Itel") or slug ("google-pixel", "itel"); Apple/iPhone and
// Google spellings collapse to the guide that exists for them.
export function brandGuideKey(brand) {
  const key = String(brand || '').toLowerCase().trim().replace(/\s+/g, '-');
  if (key === 'apple') return 'iphone';
  if (key === 'google') return 'google-pixel';
  return key;
}

// The Search Console opportunity displays of one brand, exact-phrase
// anchors — for that brand's page, its /display page and its price guide,
// which previously carried no popular section at all (only home/shop and
// the Display category did).
export function popularForBrand(brand) {
  const key = brandGuideKey(brand);
  if (!key) return [];
  const prefixes = key === 'iphone' ? ['iphone-', 'apple-'] : [`${key}-`];
  return POPULAR_DISPLAYS.filter((m) => prefixes.some((pre) => m.path.startsWith(`/product/${pre}`)));
}

export function productGuides(categorySlug, brand = null) {
  const slug = (categorySlug || '').toLowerCase();
  // A display page that knows its brand links that brand's own price guide
  // first and drops the other 19 brands' guides: every display product
  // page previously linked all 32 guides with its own brand's buried
  // mid-list, and brand/display pages linked 37 (2026-12-26 audit). The
  // Display category page (no brand) keeps every brand guide — there all
  // brands are relevant.
  if (slug === 'display' && brand) {
    const own = GUIDES_BY_BRAND[brandGuideKey(brand)];
    const key = brandGuideKey(brand);
    const general = GUIDES_BY_CATEGORY.display.filter((g) => !Object.values(GUIDES_BY_BRAND).includes(g)
      && (g !== GUIDE_IPHONE_SAMSUNG_PRICE || key === 'iphone' || key === 'samsung'));
    return [own, ...general].filter(Boolean);
  }
  return GUIDES_BY_CATEGORY[slug] || GUIDES_DEFAULT;
}

export function productGuide(categorySlug, brand = null) {
  return productGuides(categorySlug, brand)[0];
}

// Guides for a model hub: the model's own brand display guide first (when
// the model has a display listed), then one guide set per part type the
// model actually has. Previously the first 4 category guides in count
// order — an Infinix hub linked Samsung/Xiaomi/Vivo/Oppo guides and never
// its own Infinix guide.
export function modelGuides(brand, categories = []) {
  const ordered = [...categories].sort((a, b) => (a === 'Display' ? -1 : b === 'Display' ? 1 : 0));
  const lists = ordered.map((category) => productGuides(String(category).toLowerCase().replace(/[^a-z0-9]+/g, '-'), brand));
  // Round-robin: each part type's first guide before any type's second, so
  // a model with display + back glass + speaker links all three topics
  // inside the cap instead of eight display guides.
  const seen = new Map();
  for (let i = 0; seen.size < 8; i += 1) {
    let added = false;
    for (const list of lists) {
      const g = list[i];
      if (g && !seen.has(g.path)) { seen.set(g.path, g); added = true; if (seen.size >= 8) break; }
    }
    if (!added) break;
  }
  return [...seen.values()];
}

// Guides for a brand page (and its /display page): the brand's own display
// price guide first where one exists, then the cross-brand and buying
// guides every brand buyer asks about. Brand pages previously linked no
// guides at all in SSR HTML.
const GUIDES_BY_BRAND = {
  samsung: GUIDE_SAMSUNG_DISPLAY_PRICE,
  xiaomi: GUIDE_XIAOMI_DISPLAY_PRICE,
  vivo: GUIDE_VIVO_DISPLAY_PRICE,
  oppo: GUIDE_OPPO_DISPLAY_PRICE,
  realme: GUIDE_REALME_DISPLAY_PRICE,
  infinix: GUIDE_INFINIX_DISPLAY_PRICE,
  tecno: GUIDE_TECNO_DISPLAY_PRICE,
  apple: GUIDE_IPHONE_DISPLAY_PRICE,
  iphone: GUIDE_IPHONE_DISPLAY_PRICE,
  honor: GUIDE_HONOR_DISPLAY_PRICE,
  motorola: GUIDE_MOTOROLA_DISPLAY_PRICE,
  huawei: GUIDE_HUAWEI_DISPLAY_PRICE,
  oneplus: GUIDE_ONEPLUS_DISPLAY_PRICE,
  nokia: GUIDE_NOKIA_DISPLAY_PRICE,
  itel: GUIDE_itel_DISPLAY_PRICE,
  'google-pixel': GUIDE_PIXEL_DISPLAY_PRICE,
  google: GUIDE_PIXEL_DISPLAY_PRICE,
  htc: GUIDE_HTC_DISPLAY_PRICE,
  sony: GUIDE_SONY_DISPLAY_PRICE,
  asus: GUIDE_ASUS_DISPLAY_PRICE,
  blackberry: GUIDE_BLACKBERRY_DISPLAY_PRICE,
  nothing: GUIDE_NOTHING_DISPLAY_PRICE,
};
export function brandGuides(brand) {
  const key = brandGuideKey(brand);
  const own = GUIDES_BY_BRAND[key];
  const extras = key === 'iphone' || key === 'samsung' ? [GUIDE_IPHONE_SAMSUNG_PRICE] : [];
  return [own, ...extras, GUIDE_BRAND_DISPLAY_PRICE, GUIDE_ORIGINAL_VS_COPY_DISPLAY, GUIDE_RETAIL, GUIDE_PRICE_LIST, GUIDE_WHOLESALE_7, GUIDE_SERVICING_STOCK, GUIDE_DELIVERY_WARRANTY, GUIDE_GULISTAN_DELIVERY].filter(Boolean);
}

// Homepage FAQ, identical to the visible FAQAccordion copy (translations
// faq1-faq5) so FAQPage schema matches the page. Keep in sync.
export const HOME_FAQ = [
  { q: "Do you sell to individual retail customers?", a: "Yes — Noyon Telecom sells both wholesale (পাইকারি) and retail (খুচরা). Individual customers can buy a single piece at the price shown on the product page; dealers, repair shops and service centers get wholesale/bulk rates via dealer account, quote request or WhatsApp." },
  { q: "How do I get dealer pricing?", a: "Repair shops, dealers and service centres get wholesale and bulk rates via a free dealer account, the quote-request page, or WhatsApp at 01560-047377." },
  { q: "What's the minimum order quantity (MOQ)?", a: "Most parts start from 1 piece — retail customers can buy a single display or part at the price shown on the product page, and the MOQ is shown on every product page. Bulk orders get better wholesale rates." },
  { q: "Do parts come with a warranty?", a: "Yes — warranty terms vary by product category (e.g. displays and other parts carry a 7-day testing warranty). Full terms are listed on each product page." },
  { q: "How can I place a bulk order or request a quote?", a: "Use the \"Request Quote\" button on any product page, or message us directly on WhatsApp with your parts list for a fast wholesale quotation." },
];
