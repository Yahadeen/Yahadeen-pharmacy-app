-- Migration: Add store_id to delivery_fees table for branch store pricing rules

ALTER TABLE delivery_fees
ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_delivery_fees_store_id ON delivery_fees(store_id);

COMMENT ON COLUMN delivery_fees.store_id IS 'Optional reference to physical store branch for store-specific delivery pricing rules';
