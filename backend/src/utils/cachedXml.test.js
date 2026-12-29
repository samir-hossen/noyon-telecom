import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { buildCachedXml, sendCachedXml, acceptsGzip } from './cachedXml.js';
import { BoundedCache, estimateBytes } from './cache.js';

function fakeRes() {
  return {
    headers: {},
    statusCode: 200,
    body: undefined,
    set(k, v) { this.headers[k.toLowerCase()] = v; return this; },
    status(code) { this.statusCode = code; return this; },
    send(body) { this.body = body; return this; },
    end() { this.body = null; return this; },
  };
}

const XML = `<?xml version="1.0"?><rss>${'<item><title>Display</title></item>'.repeat(2000)}</rss>`;

test('buildCachedXml caches gzipped bytes with a strong ETag, far smaller than the XML', async () => {
  const payload = await buildCachedXml(XML);
  assert.equal(payload.identityBytes, Buffer.byteLength(XML));
  assert.ok(payload.gzip.length < payload.identityBytes / 10);
  assert.match(payload.etag, /^"[0-9a-f]{64}"$/);
  assert.equal(gunzipSync(payload.gzip).toString(), XML);
  // The bounded cache must account the payload at its real retained size,
  // not the JSON decimal-byte-list inflation of a Buffer.
  assert.ok(estimateBytes(payload) < payload.gzip.length + 512);
  const cache = new BoundedCache({ maxBytes: payload.gzip.length + 1024 });
  assert.equal(cache.set('feed:test', payload, 60), true);
});

test('sendCachedXml serves gzip, identity, and 304 on If-None-Match', async () => {
  const payload = await buildCachedXml(XML);

  const gzRes = fakeRes();
  await sendCachedXml({ headers: { 'accept-encoding': 'br, gzip' } }, gzRes, payload);
  assert.equal(gzRes.headers['content-encoding'], 'gzip');
  assert.equal(gzRes.headers.etag, payload.etag);
  assert.equal(gunzipSync(gzRes.body).toString(), XML);

  const idRes = fakeRes();
  await sendCachedXml({ headers: { 'accept-encoding': 'identity' } }, idRes, payload);
  assert.equal(idRes.headers['content-encoding'], undefined);
  assert.equal(idRes.body.toString(), XML);

  const hitRes = fakeRes();
  await sendCachedXml(
    { headers: { 'accept-encoding': 'gzip', 'if-none-match': `W/${payload.etag}` } },
    hitRes,
    payload,
  );
  assert.equal(hitRes.statusCode, 304);
  assert.equal(hitRes.body, null);
});

test('acceptsGzip honours q-values', () => {
  assert.equal(acceptsGzip({ headers: {} }), false);
  assert.equal(acceptsGzip({ headers: { 'accept-encoding': 'gzip' } }), true);
  assert.equal(acceptsGzip({ headers: { 'accept-encoding': 'gzip;q=0, *;q=1' } }), false);
  assert.equal(acceptsGzip({ headers: { 'accept-encoding': 'br, *;q=0.5' } }), true);
});
