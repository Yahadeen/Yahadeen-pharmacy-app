-- Migration: Add store_id foreign key to addresses table for pre-validated store scoping

ALTER TABLE addresses
ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_addresses_store_id ON addresses(store_id);

COMMENT ON COLUMN addresses.store_id IS 'Pre-validated nearest store branch assigned when address is created or set as default';
