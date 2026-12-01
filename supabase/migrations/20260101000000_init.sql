-- ALAKsan starter schema (Iteration 0).
-- Full schema, RPC functions and all RLS policies land in Iteration 1; this
-- migration is the minimum the backend needs to boot: settings + profiles.
--
-- Apply with the Supabase CLI:  supabase db push   (or paste into the SQL editor)

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- shared trigger: keep updated_at honest
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- settings: single Admin-editable row (context.md section 8)
-- ---------------------------------------------------------------------------
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now()
);

insert into public.settings (key, value, description) values
  ('tax_rate', '12'::jsonb, 'Tax rate in percent, tax-exclusive'),
  ('delivery_fee', '60'::jsonb, 'Delivery fee in pesos, charged once per quotation'),
  ('commission_rate', '5'::jsonb, 'Commission in percent added on top of user listings'),
  ('late_penalty_rate', '3'::jsonb, 'One-time penalty in percent per overdue installment'),
  ('installment_terms', '[3,6,9,12]'::jsonb, 'Allowed number of installments'),
  ('quotation_valid_days', '7'::jsonb, 'How long a quotation stays valid'),
  ('welcome_voucher_count', '10'::jsonb, 'Free delivery vouchers per new user'),
  ('voucher_expiry_days', 'null'::jsonb, 'null = no expiry'),
  ('seller_response_hours', '48'::jsonb, 'Hours a seller has to respond'),
  ('free_delivery_promo', 'false'::jsonb, 'Global free-delivery promo flag')
on conflict (key) do nothing;

create trigger settings_set_updated_at
before update on public.settings
for each row execute function public.set_updated_at();

alter table public.settings enable row level security;

-- Everyone signed in may read settings (pricing is shown in the UI);
-- only the Admin updates them. Admin = profiles.role = 'admin'.
drop policy if exists "settings readable by authenticated" on public.settings;
create policy "settings readable by authenticated"
  on public.settings for select
  to authenticated
  using (true);

drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write"
  on public.settings for all
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  birthdate date,
  phone text,
  role text not null default 'user' check (role in ('user', 'admin')),
  kyc_status text not null default 'none' check (kyc_status in ('none', 'pending', 'approved', 'rejected')),
  avatar_path text,
  voucher_claimed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_kyc_status_idx on public.profiles (kyc_status);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles admin read all" on public.profiles;
create policy "profiles admin read all"
  on public.profiles for select
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ---------------------------------------------------------------------------
-- new auth user -> profile row
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, birthdate)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    nullif(new.raw_user_meta_data ->> 'birthdate', '')::date
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 18+ enforcement at the data layer (client + server also validate)
-- ---------------------------------------------------------------------------
alter table public.profiles
  drop constraint if exists profiles_adult_birthdate;
alter table public.profiles
  add constraint profiles_adult_birthdate
  check (birthdate is null or birthdate <= (current_date - interval '18 years'));

-- ---------------------------------------------------------------------------
-- storage buckets (context.md section 8)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('kyc-private', 'kyc-private', false),
  ('payment-proofs', 'payment-proofs', false),
  ('quotation-pdfs', 'quotation-pdfs', false)
on conflict (id) do nothing;

-- Public product photos are readable by anyone; writes are policy-gated in Iteration 1.
drop policy if exists "product images public read" on storage.objects;
create policy "product images public read"
  on storage.objects for select
  to public
  using (bucket_id = 'product-images');

-- ---------------------------------------------------------------------------
-- first admin (context.md section 5)
--   update public.profiles set role = 'admin' where id = '<user-id>';
-- ---------------------------------------------------------------------------
