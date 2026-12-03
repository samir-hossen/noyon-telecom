import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MIME_EXT = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' };

// Product images live on Cloudflare R2 (bucket noyontelecom-images, served
// from https://img.noyontelecom.com) — free tier, 10 GB storage, no
// bandwidth charges, so image hosting no longer depends on Cloudinary's
// monthly credits. Set the R2_* env vars on the API service before going
// live. If they are not set, images fall back to the local `uploads/`
// folder — fine for local dev, but note that on most hosting platforms
// (Railway, Render, Heroku, etc.) local disk storage is wiped on every
// redeploy, so set R2_* before going live.
const R2_BUCKET = process.env.R2_BUCKET || 'noyontelecom-images';
const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || 'https://img.noyontelecom.com').replace(/\/$/, '');
const R2_ENABLED = !!(
  process.env.R2_ACCOUNT_ID &&
  process.env.R2_ACCESS_KEY_ID &&
  process.env.R2_SECRET_ACCESS_KEY
);

let s3 = null;
if (R2_ENABLED) {
  s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });
}

function fileFilter(req, file, cb) {
  if (!ALLOWED.has(file.mimetype)) {
    const err = new Error('Only PNG, JPEG, or WebP images are allowed');
    err.status = 400;
    return cb(err);
  }
  cb(null, true);
}

// When R2 is enabled, keep the file in memory (we stream the buffer
// straight to R2, never touching local disk). Otherwise fall back to the
// old disk storage behavior.
const storage = R2_ENABLED
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => cb(null, UPLOAD_DIR),
      filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${MIME_EXT[file.mimetype]}`),
    });

export const upload = multer({
  storage,
  fileFilter,
  // fileSize/files: unchanged from before the multer 1.x -> 2.x upgrade.
  // fieldNestingDepth is new in 2.x — explicitly recommended by multer's
  // own security docs as a defense-in-depth measure against
  // CVE-2026-5079 (a DoS via deeply-nested `a[b][c]`-style field names in
  // multipart form data). Every caller of `upload` in this codebase only
  // ever sends plain file fields (`image`/`images`, see frontend/src/api.js
  // upload()/uploadMultiple()) — no bracket-notation fields are ever
  // legitimately needed here, so 0 is the correct, non-breaking value.
  limits: { fileSize: 5 * 1024 * 1024, files: 8, fieldNestingDepth: 0 },
});

// Given a multer file object, returns the public URL to store on the
// product (a full R2 public URL, or a local /uploads/... path).
// R2 objects get a long public cache lifetime so browsers and Cloudflare's
// edge cache serve them fast without re-downloading.
export async function storeUploadedFile(file) {
  if (!R2_ENABLED) {
    return `/uploads/${file.filename}`;
  }
  const key = `noyontelecom-products/${crypto.randomUUID()}${MIME_EXT[file.mimetype]}`;
  await s3.send(new PutObjectCommand({
    Bucket: R2_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
    CacheControl: 'public, max-age=31536000, immutable',
  }));
  return `${R2_PUBLIC_URL}/${key}`;
}

export { UPLOAD_DIR, R2_ENABLED };

// Deletes a previously-stored image (given its stored URL) from wherever
// it actually lives — R2, the old Cloudinary account, or local disk. Used
// when a product's images are replaced or the product is deleted, so
// storage doesn't silently fill up with orphaned files over time. Failures
// are logged but never thrown — a missing/already-deleted image shouldn't
// break the product update/delete request itself.
export async function deleteStoredImage(url) {
  if (!url) return;
  try {
    if (url.startsWith(R2_PUBLIC_URL + '/')) {
      const key = url.slice(R2_PUBLIC_URL.length + 1);
      if (R2_ENABLED) {
        await s3.send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: key }));
      }
    } else if (url.startsWith('/uploads/')) {
      const filePath = path.join(UPLOAD_DIR, path.basename(url));
      await fs.promises.unlink(filePath).catch(() => {});
    }
    // Old Cloudinary URLs (res.cloudinary.com/yqb2gzu1/...) are left alone:
    // that account is deactivated, and nothing can be deleted from it.
  } catch (err) {
    console.error('Failed to delete stored image:', url, err.message);
  }
}
