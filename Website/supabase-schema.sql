-- Run this in your Supabase Dashboard -> SQL Editor

create table if not exists public.products (
  id text primary key,
  category text not null default 'raw',
  tag text not null default '',
  title text not null,
  title_ta text default '',
  price numeric not null default 0,
  discount_price numeric,
  display_price numeric,
  original_price numeric,
  badge text,
  origin text default '',
  notes text default '',
  description text default '',
  description_ta text default '',
  accent text default '#E89A1C',
  image text default '',
  image_alt text default '',
  created_at timestamptz default now()
);

create table if not exists public.daily_deals (
  id text primary key,
  tag text not null,
  title text not null,
  description text default '',
  price numeric not null default 0,
  original_price numeric not null default 0,
  discount text not null default '-20%',
  stock_left integer not null default 10,
  stock_total integer not null default 30,
  accent text default '#E89A1C',
  image text default '',
  image_alt text default '',
  created_at timestamptz default now()
);

create table if not exists public.inquiries (
  id text primary key,
  name text not null,
  email text not null,
  phone text default '',
  message text not null,
  source text not null default 'web3forms',
  created_at timestamptz default now()
);

create table if not exists public.customers (
  id text primary key,
  name text not null,
  email text unique not null,
  phone text default '',
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.products enable row level security;
alter table public.daily_deals enable row level security;
alter table public.inquiries enable row level security;
alter table public.customers enable row level security;

-- Public read access for shoppers
create policy "Public can read products"
  on public.products for select using (true);

create policy "Public can read daily deals"
  on public.daily_deals for select using (true);

-- Authenticated admin full write access
create policy "Authenticated users manage products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated users manage daily deals"
  on public.daily_deals for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Inquiries: anyone can submit via Contact form; authenticated admins read/delete
create policy "Public can submit inquiries"
  on public.inquiries for insert with check (true);

create policy "Authenticated users read inquiries"
  on public.inquiries for select using (auth.role() = 'authenticated');

create policy "Authenticated users delete inquiries"
  on public.inquiries for delete using (auth.role() = 'authenticated');

-- Customers: public signup insert; authenticated admins read/delete
create policy "Public can create customer profile"
  on public.customers for insert with check (true);

create policy "Authenticated users read customers"
  on public.customers for select using (auth.role() = 'authenticated');

create policy "Authenticated users delete customers"
  on public.customers for delete using (auth.role() = 'authenticated');
