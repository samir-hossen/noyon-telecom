import test from 'node:test';
import assert from 'node:assert/strict';

// These tests only cover the "not configured" branches (MEILISEARCH_HOST
// unset) — the same no-op-by-default guarantee every other optional
// service in this codebase has (Cloudinary, Sentry, SMTP, reCAPTCHA). The
// actual search behavior against a real Meilisearch instance (indexing,
// typo-tolerant search, filters, sort) is covered by manual integration
// testing against a live instance — a live search engine isn't something
// this test suite spins up, the same reason there's no live-Postgres test
// here either (see the rest of this file's sibling *.test.js files, all of
// which test pure logic, not real network calls).
delete process.env.MEILISEARCH_HOST;
delete process.env.MEILISEARCH_API_KEY;
const { indexProduct, indexProducts, deleteProductFromIndex, searchProductIds, normalizeSearchQuery, isSearchEngineEnabled } = await import('./search.js');

test('normalizeSearchQuery fixes common customer spellings and catalog aliases', () => {
  assert.equal(normalizeSearchQuery('  samsang A15 disply  '), 'samsung A15 display');
  assert.equal(normalizeSearchQuery('iPhone 13 charging port'), 'iPhone 13 charging logic');
  assert.equal(normalizeSearchQuery('Samsung S23 charging board'), 'Samsung S23 charging logic');
  assert.equal(normalizeSearchQuery('One Plus 9 screen'), 'oneplus 9 display');
  assert.equal(normalizeSearchQuery('Redmi Note 12 SIM holder'), 'Redmi Note 12 sim tray');
  assert.equal(normalizeSearchQuery('ihpone 13 disply'), 'iphone 13 display');
  assert.equal(normalizeSearchQuery('opoo A16 charjing port'), 'oppo A16 charging logic');
  assert.equal(normalizeSearchQuery('samsng A15 glas'), 'samsung A15 glass');
  assert.equal(normalizeSearchQuery('motorla G85 camra'), 'motorola G85 camera');
});

test('normalizeSearchQuery never spell-corrects phone model codes or arbitrary customer words', () => {
  assert.equal(normalizeSearchQuery('Samsung C61 display'), 'Samsung C61 display');
  assert.equal(normalizeSearchQuery('Vivo Y20T loudspeaker'), 'Vivo Y20T loudspeaker');
  assert.equal(normalizeSearchQuery('original quality display'), 'original quality display');
});

test('normalizeSearchQuery understands Bengali product searches', () => {
  assert.equal(normalizeSearchQuery('স্যামসাং A15 ডিসপ্লে'), 'samsung A15 display');
  assert.equal(normalizeSearchQuery('আইফোন 13 চার্জিং পোর্ট'), 'iphone 13 charging logic');
  assert.equal(normalizeSearchQuery('শাওমি ব্যাক গ্লাস'), 'xiaomi back glass');
});

test('normalizeSearchQuery removes only natural-language filler words', () => {
  assert.equal(normalizeSearchQuery('display for samsung a15 price in Bangladesh'), 'display samsung a15');
  assert.equal(normalizeSearchQuery('Samsung A15 ডিসপ্লে দাম বাংলাদেশে'), 'Samsung A15 display');
  assert.equal(normalizeSearchQuery('mobile'), 'mobile');
  assert.equal(normalizeSearchQuery('price'), 'price');
  assert.equal(normalizeSearchQuery('phone'), 'phone');
  assert.equal(normalizeSearchQuery('Samsung phone A15 display'), 'Samsung A15 display');
});

test('Bengali digits, punctuation and plus models keep the intended model', () => {
  assert.equal(normalizeSearchQuery('স্যামসাং A১৫ ডিসপ্লে?'), 'samsung A15 display');
  assert.equal(normalizeSearchQuery('আইফোন ১৩ ক্যামেরা'), 'iphone 13 camera');
  assert.equal(normalizeSearchQuery('Samsung S23+ screen'), 'Samsung S23 plus display');
  assert.equal(normalizeSearchQuery('Samsung A999 displayz'), 'Samsung A999 display');
  assert.equal(normalizeSearchQuery('"NT-DIS-IP13"'), 'NT DIS IP13');
  assert.equal(normalizeSearchQuery('?!'), '');
});

test('search normalization has bounded work and is stable on the next pass', () => {
  for (const query of ['opoo A16 charjing port', 'স্যামসাং A১৫ ডিসপ্লে?', 'Samsung S23+ screen']) {
    const normalized = normalizeSearchQuery(query);
    assert.equal(normalizeSearchQuery(normalized), normalized);
  }
  assert.ok(normalizeSearchQuery('x'.repeat(10000)).length <= 200);
  assert.ok(normalizeSearchQuery('unknown '.repeat(100)).split(' ').length <= 12);
});

test('search.js with no MEILISEARCH_HOST configured', async (t) => {
  await t.test('isSearchEngineEnabled() is false', () => {
    assert.equal(isSearchEngineEnabled(), false);
  });

  await t.test('indexProduct() resolves without making any network call', async () => {
    await assert.doesNotReject(() => indexProduct({ id: 'p1', name: 'Test' }));
  });

  await t.test('indexProducts() resolves without making any network call', async () => {
    await assert.doesNotReject(() => indexProducts([{ id: 'p1', name: 'Test' }]));
  });

  await t.test('deleteProductFromIndex() resolves without making any network call', async () => {
    await assert.doesNotReject(() => deleteProductFromIndex('p1'));
  });

  await t.test('searchProductIds() returns null, signalling the caller to fall back to Postgres', async () => {
    const result = await searchProductIds({ query: 'anything' });
    assert.equal(result, null);
  });
});

test('joined, Bangla brand/model and related fallback queries', async () => {
  const { relatedSearchQueries } = await import('./search.js');
  assert.equal(normalizeSearchQuery('a15display'), 'a15 display');
  assert.equal(normalizeSearchQuery('iphone13display'), 'iphone 13 display');
  assert.equal(normalizeSearchQuery('samsunga15'), 'samsung a15');
  assert.equal(normalizeSearchQuery('vivoy20 lcd'), 'vivo y20 display');
  assert.equal(normalizeSearchQuery('hot50proplus'), 'hot 50 pro plus');
  assert.equal(normalizeSearchQuery('টেকনো ক্যামন ৪০ প্রো ডিসপ্লে'), 'tecno camon 40 pro display');
  assert.equal(normalizeSearchQuery('ইনফিনিক্স হট ৫০ প্রো প্লাস'), 'infinix hot 50 pro plus');
  assert.equal(normalizeSearchQuery('ওয়ানপ্লাস ১০ প্রো'), 'oneplus 10 pro');
  assert.equal(normalizeSearchQuery('পিক্সেল ৬ প্রো ডিসপ্লে'), 'pixel 6 pro display');
  assert.equal(normalizeSearchQuery('মটোরোলা g85 ডিসপ্লে'), 'motorola g85 display');
  assert.equal(normalizeSearchQuery('রেডমি নোট ১০ ডিসপ্লে'), 'redmi note 10 display');
  assert.ok(relatedSearchQueries('samsung a999 display').includes('samsung display'));
  assert.ok(relatedSearchQueries('unknownxyz').includes('display'));
});
