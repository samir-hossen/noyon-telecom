import { createHash } from 'node:crypto';
import { gzip, gunzip } from 'node:zlib';
import { promisify } from 'node:util';

const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

// The Merchant feed is ~26 MB of XML. Caching that string pinned most of
// BoundedCache's 32 MB budget (evicting the catalog page models), and the
// compression middleware re-gzipped all 26 MB on every crawl hit. Cache
// only the gzipped bytes (~1-2 MB) plus a strong ETag instead: repeat
// crawls are a conditional request or a ready-made buffer send, and the
// identity body is recovered by decompressing for the rare client that
// does not accept gzip. Cloudflare transcodes the origin gzip to
// Brotli for browsers, same as it already does for the JSON API.
export async function buildCachedXml(xml) {
  const identity = Buffer.from(xml, 'utf8');
  const gzipped = await gzipAsync(identity, { level: 6 });
  return {
    gzip: gzipped,
    etag: `"${createHash('sha256').update(identity).digest('hex')}"`,
    identityBytes: identity.length,
  };
}

export function acceptsGzip(req) {
  const header = req.headers?.['accept-encoding'];
  if (!header) return false;
  let gzipQ = null;
  let starQ = null;
  for (const part of String(header).split(',')) {
    const [token, ...params] = part.trim().split(';').map((s) => s.trim());
    const qParam = params.find((p) => p.startsWith('q='));
    const q = qParam ? Number(qParam.slice(2)) : 1;
    if (token.toLowerCase() === 'gzip') gzipQ = q;
    if (token === '*') starQ = q;
  }
  return (gzipQ ?? starQ ?? 0) > 0;
}

function etagMatches(req, etag) {
  const header = req.headers?.['if-none-match'];
  if (!header) return false;
  return String(header).split(',').some((candidate) => {
    const value = candidate.trim().replace(/^W\//, '');
    return value === '*' || value === etag;
  });
}

// Caller sets Cache-Control first. Sets Content-Type/ETag/Vary itself.
export async function sendCachedXml(req, res, payload) {
  res.set('Content-Type', 'application/xml; charset=utf-8');
  res.set('ETag', payload.etag);
  res.set('Vary', 'Accept-Encoding');
  if (etagMatches(req, payload.etag)) {
    return res.status(304).end();
  }
  if (acceptsGzip(req)) {
    // Content-Encoding already set, so the compression middleware leaves
    // this buffer alone instead of compressing it a second time.
    res.set('Content-Encoding', 'gzip');
    res.set('Content-Length', String(payload.gzip.length));
    return res.send(payload.gzip);
  }
  const identity = await gunzipAsync(payload.gzip);
  res.set('Content-Length', String(identity.length));
  return res.send(identity);
}
