-- Migration: Add store_id to products and categories tables for multi-branch store scoping

-- 1. Add store_id to categories table
ALTER TABLE categories
ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_categories_store_id ON categories(store_id);

-- 2. Add store_id to products table
ALTER TABLE products
ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_products_store_id ON products(store_id);

-- 3. Documentation comments
COMMENT ON COLUMN categories.store_id IS 'Optional reference to physical store branch if category is store-specific';
COMMENT ON COLUMN products.store_id IS 'Optional reference to physical store branch if product catalog/pricing is store-specific';
