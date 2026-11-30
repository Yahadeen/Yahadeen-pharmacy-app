-- Migration: Add store_id to support_tickets table for store-scoped customer support and direct pharmacy chat

ALTER TABLE support_tickets
ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id) ON DELETE CASCADE;

-- Make order_id optional so customers can start direct inquiry chats without an existing order
ALTER TABLE support_tickets
ALTER COLUMN order_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_support_tickets_store_id ON support_tickets(store_id);

COMMENT ON COLUMN support_tickets.store_id IS 'Store branch assigned to handle this support/chat inquiry';
COMMENT ON COLUMN support_tickets.order_id IS 'Optional reference to a specific order. Null for general pharmacy chat/inquiries';
