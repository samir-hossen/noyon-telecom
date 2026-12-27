// Bulk pricing 2026-12-19 (owner rule): draft-price products matched by
// exact model+part slug against competitor BD catalogs; our price =
// competitor price minus ৳100 (<৳2,000) / minus ৳200 (>=৳2,000).
// etel.com.bd was unreachable from this environment (403). Round 1 source:
// Nur Telecom. Round 2 (bulkPricesRound2.json.gz): fuzzy-normalized slug
// match (loud-speaker, sim-card-tray, camera-glass-lens, backshell,
// motherboard-connector-flex-cable, brand prefix variants) against
// Nur Telecom + WeFixFast BD, strict exact-part only; the per-row source
// URL is recorded in priceNote (admin-only). Only rows still in draft price
// status are updated — admin-published prices are never overwritten.
// Round 3 (bulkPricesRound3.json.gz, 241 rows): strict per-row fetched
// prices only from Brothers Mobile + Nur Telecom + WeFixFast BD; the
// template-inferred Brothers rows were deliberately NOT shipped.
// Round 4 (bulkPricesRound4.json.gz, 1,589 rows, 2026-12-25): exact
// model+part BD listings from mobile.com.bd (1,436; template-uniform
// part prices on individually verified exact listings), mobileparts.com.bd
// (133) and Nur Telecom (20); etel still blocked. Same minus-100/200 rule.
// Round 5 (bulkPricesRound5.json.gz, 4 rows, 2026-12-26): mobileparts.com.bd
// exact motherboard-flex listings; etel still connection-blocked, Brothers
// suspended, WeFixFast bot-check. Same minus-100 rule.
// Round 6 (bulkPricesRound6.json.gz, 18 rows, 2026-12-26): mobile.com.bd
// exact front/back-camera, middle-frame, display listings, each page fetched.
// Round 8 (bulkPricesRound8.json.gz, 46 rows, 2026-12-26): vivo BD official
// spare prices (5, user-approved; logic-board/MainBoard rows excluded, not sold)
// + Smart Tech Zone BD exact listings (41). Same minus-100 rule.
// Round 9 (bulkPricesRound9.json.gz, 798 rows, 2026-12-26): Gazi Tel BD
// exact model+part listings, template tiers owner-approved 2026-12-26;
// each row's own product page fetched and h1-verified. Same minus-100/200.
// Round 10 (bulkPricesRound10.json.gz, 48 rows, 2026-12-26): exact
// model+part BD listings from Daraz BD / CartUp BD / BornilShop; 3
// logic-board (motherboard, not sold) rows excluded. Same minus-100/200.
// Round 11 (bulkPricesRound11.json.gz, 429 rows, 2026-12-26): charging-port
// drafts priced from same-model Nur Telecom charging logic board prices,
// owner-approved 2026-12-26 (69 product-page verified + 360 category-card;
// 1 over-cap ৳1,999 row excluded). Same minus-100 rule.
// Round 12 (bulkPricesRound12.json.gz, 39 rows, 2026-12-26): remaining
// charging-port drafts from mobile.com.bd main charging-logic listings,
// each page fetched, exact model verified. Seller (-nt) listings held
// for owner decision (inflated in rounds 4-6). Same minus-100 rule.
// Round 13 (bulkPricesRound13.json.gz, 465 rows, 2026-12-26): remaining
// charging-port drafts from mobile.com.bd seller (-nt) charging-logic
// listings, each page fetched, exact model verified, owner-approved
// 2026-12-26 after median-price disclosure. Same minus-100 rule.
// Round 14 (bulkPricesRound14.json.gz, 7 rows, 2026-12-27): exact
// model+part BD listings (mobile.com.bd seller 6 + BornilShop 1), each
// page fetched and price re-confirmed; 2 flagged rows dropped (source
// under ৳200, ambiguous backshell/back-glass). Same minus-100 rule.
// Round 14 (bulkPricesRound14.json.gz, 7 rows, 2026-12-27): exact
// model+part BD listings (mobile.com.bd seller 6 + BornilShop 1), each
// page fetched and price re-confirmed; 2 flagged rows dropped (source
// under ৳200, ambiguous backshell/back-glass). Same minus-100 rule.
// Products with no verified BD price stay draft (never ৳0).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import prisma from './prismaClient.js';
import { computeReadyToSell } from './utils/productQuery.js';
import { invalidateProductCache } from './utils/cache.js';

export async function importBulkPrices() {
  const here = dirname(fileURLToPath(import.meta.url));
  const rows = ['data/bulkPrices20261219.json.gz', 'data/bulkPricesRound2.json.gz', 'data/bulkPricesRound3.json.gz', 'data/bulkPricesRound4.json.gz', 'data/bulkPricesRound5.json.gz', 'data/bulkPricesRound6.json.gz', 'data/bulkPricesRound8.json.gz', 'data/bulkPricesRound9.json.gz', 'data/bulkPricesRound10.json.gz', 'data/bulkPricesRound11.json.gz', 'data/bulkPricesRound12.json.gz', 'data/bulkPricesRound13.json.gz', 'data/bulkPricesRound14.json.gz']
    .flatMap((file) => JSON.parse(gunzipSync(readFileSync(join(here, file))).toString('utf8')));
  let updated = 0;
  for (const row of rows) {
    const existing = await prisma.product.findUnique({ where: { slug: row.slug }, select: { id: true, stock: true, priceStatus: true } });
    if (!existing || existing.priceStatus === 'published') continue;
    await prisma.product.update({
      where: { slug: row.slug },
      data: {
        price: row.price,
        compareAt: row.competitorPrice,
        referencePrice: row.competitorPrice,
        priceStatus: 'published',
        readyToSell: computeReadyToSell(existing.stock, row.price, 'published'),
        priceNote: `Owner rule 2026-12-19: competitor BD price ৳${row.competitorPrice} (${row.source}) minus ৳${row.competitorPrice - row.price}.`,
      },
    });
    updated += 1;
  }
  if (updated > 0) invalidateProductCache();
  return updated;
}
