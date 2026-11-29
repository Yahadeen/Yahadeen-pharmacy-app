-- Migration: Ensure store_id foreign key relationship on delivery_fees table

ALTER TABLE delivery_fees
ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_delivery_fees_store_id ON delivery_fees(store_id);

-- Explicit foreign key constraint for PostgREST schema cache resolution
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'delivery_fees_store_id_fkey'
    ) THEN
        ALTER TABLE delivery_fees
        ADD CONSTRAINT delivery_fees_store_id_fkey
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
    END IF;
END $$;
