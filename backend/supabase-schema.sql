-- Muskan Online: Supabase PostgreSQL schema
-- Run in Supabase SQL Editor. RLS is enabled on every application table.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','seller','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id),
  title text not null,
  description text default '',
  price numeric(12,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  status text not null default 'draft' check (status in ('draft','active','paused','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  status text not null default 'pending' check (status in ('pending','confirmed','packed','shipped','delivered','cancelled','refunded')),
  total numeric(12,2) not null check (total >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  seller_id uuid not null references public.profiles(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0)
);

-- Append-only wallet ledger. No client-side top-up/withdrawal endpoint is provided.
create table if not exists public.wallet_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  entry_type text not null check (entry_type in ('credit','debit','refund','adjustment')),
  amount numeric(12,2) not null check (amount > 0),
  reference text not null,
  description text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  target_type text,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

create or replace function public.current_profile_role()
returns text language sql stable security definer
set search_path = public
as $$
  select p.role from public.profiles p where p.id = auth.uid();
$$;

create or replace function public.is_seller_or_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role in ('seller','admin'));
$$;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wallet_ledger enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "profiles read self or admin" on public.profiles;
create policy "profiles read self or admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles insert own customer" on public.profiles;
create policy "profiles insert own customer" on public.profiles for insert to authenticated
with check (id = auth.uid() and role = 'customer');
drop policy if exists "profiles update self safe fields" on public.profiles;
create policy "profiles update self safe fields" on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin())
with check ((id = auth.uid() and role = public.current_profile_role()) or public.is_admin());

drop policy if exists "products public active or owner/admin" on public.products;
create policy "products public active or owner/admin" on public.products for select
using (status = 'active' or seller_id = auth.uid() or public.is_admin());
drop policy if exists "seller create own product" on public.products;
create policy "seller create own product" on public.products for insert to authenticated
with check (seller_id = auth.uid() and public.is_seller_or_admin());
drop policy if exists "seller update own product" on public.products;
create policy "seller update own product" on public.products for update to authenticated
using (seller_id = auth.uid() or public.is_admin())
with check ((seller_id = auth.uid() and public.is_seller_or_admin()) or public.is_admin());
drop policy if exists "admin delete product" on public.products;
create policy "admin delete product" on public.products for delete to authenticated
using (public.is_admin());

drop policy if exists "orders customer or admin read" on public.orders;
create policy "orders customer or admin read" on public.orders for select to authenticated
using (customer_id = auth.uid() or public.is_admin());
drop policy if exists "customer create own pending order" on public.orders;
create policy "customer create own pending order" on public.orders for insert to authenticated
with check (customer_id = auth.uid() and status = 'pending');
drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders for update to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order items customer seller admin read" on public.order_items;
create policy "order items customer seller admin read" on public.order_items for select to authenticated
using (
  public.is_admin()
  or seller_id = auth.uid()
  or exists(select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid())
);
drop policy if exists "order items admin insert" on public.order_items;
create policy "order items admin insert" on public.order_items for insert to authenticated
with check (public.is_admin());

drop policy if exists "wallet read own or admin" on public.wallet_ledger;
create policy "wallet read own or admin" on public.wallet_ledger for select to authenticated
using (user_id = auth.uid() or public.is_admin());
-- Intentionally no INSERT/UPDATE/DELETE policy for authenticated clients.
-- Ledger entries must be written by a trusted server using the service role.

drop policy if exists "audit admin read" on public.audit_logs;
create policy "audit admin read" on public.audit_logs for select to authenticated
using (public.is_admin());
-- Intentionally no client write policy. Write audit entries server-side.

-- Create a profile row automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles(id, full_name, phone, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.phone, 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- ADMIN SETUP:
-- 1) Sign up your own account through Supabase Auth.
-- 2) Copy that account UUID from Authentication > Users.
-- 3) Run this one-time statement in SQL Editor, replacing the UUID:
-- update public.profiles set role='admin' where id='YOUR_AUTH_USER_UUID';
-- Never expose the Supabase service_role key in website or APK code.
