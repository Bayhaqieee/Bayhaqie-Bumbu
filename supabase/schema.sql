-- Jalankan sekali di Supabase: SQL Editor > New query > Run.
-- Semua tabel mengaktifkan RLS tanpa kebijakan, jadi hanya server (service role) yang bisa membaca atau menulis.

create table if not exists shopee_token (
  shop_id bigint primary key,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  locked_until timestamptz not null default 'epoch'
);

create table if not exists shopee_state (
  shop_id bigint primary key,
  started_at bigint not null,        -- detik unix saat sinkronisasi pertama dimulai
  backfill_to bigint not null,       -- riwayat sudah diambil sampai sini
  update_to bigint not null,         -- perubahan pesanan sudah diambil sampai sini
  synced_at timestamptz,
  shop_name text,
  health jsonb
);

-- Tidak ada nama, alamat, atau nomor telepon pembeli. buyer hanya sidik jari untuk menghitung pembeli berulang.
create table if not exists shopee_order (
  order_sn text primary key,
  shop_id bigint not null,
  created_at timestamptz not null,
  status text not null,
  buyer text,
  items jsonb not null default '[]',
  payment text,
  carrier text,
  ship_by timestamptz,
  cancel_by text,
  cancel_reason text,
  income jsonb,
  income_checked_at timestamptz
);
create index if not exists shopee_order_created on shopee_order (shop_id, created_at);
create index if not exists shopee_order_income on shopee_order (shop_id, status) where income is null;

create table if not exists shopee_product (
  item_id bigint primary key,
  shop_id bigint not null,
  name text not null,
  sku text,
  price numeric not null default 0,
  stock integer not null default 0,
  sold integer not null default 0,
  views integer not null default 0,
  likes integer not null default 0,
  rating numeric not null default 0,
  reviews integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists shopee_return (
  return_sn text primary key,
  shop_id bigint not null,
  order_sn text,
  created_at timestamptz not null,
  amount numeric not null default 0,
  status text not null,
  reason text
);

alter table shopee_token enable row level security;
alter table shopee_state enable row level security;
alter table shopee_order enable row level security;
alter table shopee_product enable row level security;
alter table shopee_return enable row level security;
revoke all on shopee_token, shopee_state, shopee_order, shopee_product, shopee_return from anon, authenticated;
