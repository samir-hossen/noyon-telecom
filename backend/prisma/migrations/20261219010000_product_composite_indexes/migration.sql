CREATE INDEX IF NOT EXISTS "Product_category_published_readyToSell_createdAt_idx" ON "Product"("category", "published", "readyToSell", "createdAt");
CREATE INDEX IF NOT EXISTS "Product_brand_published_readyToSell_createdAt_idx" ON "Product"("brand", "published", "readyToSell", "createdAt");
CREATE INDEX IF NOT EXISTS "Product_category_brand_published_readyToSell_createdAt_idx" ON "Product"("category", "brand", "published", "readyToSell", "createdAt");
