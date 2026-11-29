-- ============================================================================
-- STORE-BASED MULTI-BRANCH & GEOLOCATION ARCHITECTURE MIGRATION
-- ============================================================================

-- 1. Stores Table
create table if not exists public.stores (
  id uuid not null default extensions.uuid_generate_v4(),
  name text not null,
  code text unique not null,
  address text not null,
  city text not null,
  state text not null,
  lat double precision null,
  lng double precision null,
  phone text null,
  email text null,
  is_active boolean null default true,
  remittance_percentage numeric(5,2) null default 5.00,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint stores_pkey primary key (id)
);

create index if not exists idx_stores_city on public.stores using btree (city);
create index if not exists idx_stores_active on public.stores using btree (is_active) where (is_active = true);

-- 2. Add store_id to users table (attendants and store admins)
alter table if exists public.users
  add column if not exists store_id uuid references public.stores(id) on delete set null;

create index if not exists idx_users_store on public.users using btree (store_id);

-- 3. Add store_id to orders table (for proximity routing)
alter table if exists public.orders
  add column if not exists store_id uuid references public.stores(id) on delete set null;

create index if not exists idx_orders_store on public.orders using btree (store_id);

-- 4. Add store_id to admin_profiles table
alter table if exists public.admin_profiles
  add column if not exists store_id uuid references public.stores(id) on delete set null;

create index if not exists idx_admin_profiles_store on public.admin_profiles using btree (store_id);

-- 5. Add store_id to admin_invites table (so store admins can invite attendants for their specific store)
alter table if exists public.admin_invites
  add column if not exists store_id uuid references public.stores(id) on delete set null;

create index if not exists idx_admin_invites_store on public.admin_invites using btree (store_id);

-- 6. Add store_id to notifications table (for store-scoped alerts)
alter table if exists public.notifications
  add column if not exists store_id uuid references public.stores(id) on delete cascade;

create index if not exists idx_notifications_store on public.notifications using btree (store_id);

-- 7. Remittances Table (for weekly percentage payments via Paystack)
create table if not exists public.remittances (
  id uuid not null default extensions.uuid_generate_v4(),
  store_id uuid not null references public.stores(id) on delete cascade,
  amount_kobo bigint not null default 0,
  transaction_count integer not null default 0,
  percentage numeric(5,2) not null default 5.00,
  status text not null default 'pending', -- pending, paid, verified
  paystack_reference text null,
  paid_at timestamp with time zone null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint remittances_pkey primary key (id)
);

create index if not exists idx_remittances_store on public.remittances using btree (store_id);
create index if not exists idx_remittances_status on public.remittances using btree (status);

-- 8. Seed Main Abuja Flagship Store
insert into public.stores (name, code, address, city, state, lat, lng, phone, email, is_active, remittance_percentage)
values (
  'Yahadeen Pharmacy & Stores',
  'ABJ-01',
  'Suite 1&2, River Valley Plaza, Off Kubwa-Zuba Expressway, Saburi 1, Abuja Municipal',
  'Abuja',
  'FCT',
  9.0765,
  7.3986,
  '+234800YAHADEEN',
  'abuja@yahadeen.ng',
  true,
  5.00
)
on conflict (code) do nothing;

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
