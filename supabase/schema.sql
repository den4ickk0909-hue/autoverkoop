-- ════════════════════════════════════════════════════════════════════
--  AutoVerkoop · Supabase database
--  Run this whole file once: Supabase → SQL Editor → New query → paste → Run.
--  It is safe to run it again later (it only creates what is missing).
-- ════════════════════════════════════════════════════════════════════

-- ── 1. Profiles: one row per registered user ──────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  name        text not null default '',
  role        text not null default 'user' check (role in ('user', 'admin')),
  created_at  timestamptz not null default now()
);

-- Create the profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Is the signed-in user an admin? (security definer = no RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- ── 2. Departments (Auto's, Onderdelen, …) ────────────────────────────
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        jsonb not null default '{}'::jsonb,          -- {"nl": "...", "en": "..."}
  kind        text not null default 'other' check (kind in ('car', 'part', 'service', 'other')),
  icon        text not null default 'box',
  sort        integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ── 3. Products, parts and services ───────────────────────────────────
create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references public.categories (id) on delete restrict,
  title        jsonb not null default '{}'::jsonb,
  description  jsonb not null default '{}'::jsonb,
  price        numeric(12, 2) not null default 0 check (price >= 0),
  old_price    numeric(12, 2) check (old_price is null or old_price >= 0),
  images       text[] not null default '{}',                 -- first photo = main photo
  specs        jsonb not null default '{}'::jsonb,           -- year, mileage, fuel, part number, …
  featured     boolean not null default false,
  published    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_created_idx on public.products (created_at desc);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated on public.products;
create trigger products_touch_updated
  before update on public.products
  for each row execute function public.touch_updated_at();

-- ── 4. Favourites (likes) ─────────────────────────────────────────────
create table if not exists public.favorites (
  user_id     uuid not null references auth.users (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ── 5. Requests from the contact / viewing form ───────────────────────
create table if not exists public.inquiries (
  id              uuid primary key default gen_random_uuid(),
  product_id      uuid references public.products (id) on delete set null,
  product_title   text,
  type            text not null default 'question' check (type in ('question', 'viewing', 'testdrive', 'appointment', 'order')),
  name            text not null check (char_length(name) between 1 and 120),
  email           text check (email is null or char_length(email) <= 200),
  phone           text check (phone is null or char_length(phone) <= 40),
  preferred_date  date,
  message         text check (message is null or char_length(message) <= 2000),
  status          text not null default 'new' check (status in ('new', 'done')),
  user_id         uuid references auth.users (id) on delete set null,
  created_at      timestamptz not null default now()
);

-- ── 6. Security: Row Level Security ───────────────────────────────────
alter table public.profiles   enable row level security;
alter table public.categories enable row level security;
alter table public.products   enable row level security;
alter table public.favorites  enable row level security;
alter table public.inquiries  enable row level security;

-- Profiles: you see your own profile; admins see everyone.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

-- You may change your own name — never your role.
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Departments: everyone reads, admins write.
drop policy if exists "categories_read" on public.categories;
create policy "categories_read" on public.categories
  for select to anon, authenticated
  using (true);

drop policy if exists "categories_admin_insert" on public.categories;
create policy "categories_admin_insert" on public.categories
  for insert to authenticated with check (public.is_admin());

drop policy if exists "categories_admin_update" on public.categories;
create policy "categories_admin_update" on public.categories
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "categories_admin_delete" on public.categories;
create policy "categories_admin_delete" on public.categories
  for delete to authenticated using (public.is_admin());

-- Products: everyone reads published items, admins read and write all.
drop policy if exists "products_read" on public.products;
create policy "products_read" on public.products
  for select to anon, authenticated
  using (published or public.is_admin());

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete" on public.products
  for delete to authenticated using (public.is_admin());

-- Favourites: only your own.
drop policy if exists "favorites_own" on public.favorites;
create policy "favorites_own" on public.favorites
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Requests: anyone can send one, only admins can read or change them.
drop policy if exists "inquiries_insert" on public.inquiries;
create policy "inquiries_insert" on public.inquiries
  for insert to anon, authenticated
  with check (status = 'new');

drop policy if exists "inquiries_admin_select" on public.inquiries;
create policy "inquiries_admin_select" on public.inquiries
  for select to authenticated using (public.is_admin());

drop policy if exists "inquiries_admin_update" on public.inquiries;
create policy "inquiries_admin_update" on public.inquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "inquiries_admin_delete" on public.inquiries;
create policy "inquiries_admin_delete" on public.inquiries
  for delete to authenticated using (public.is_admin());

-- Table permissions for the website's API roles.
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant select on public.profiles to authenticated;
revoke update on public.profiles from anon, authenticated;
grant update (name) on public.profiles to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ── 7. Photo storage ──────────────────────────────────────────────────
-- Public bucket: photos are viewable by everyone; only admins upload or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 10485760,
        array['image/webp', 'image/jpeg', 'image/png', 'image/gif', 'image/avif', 'image/svg+xml'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Admins may list their photos (Storage needs this to replace or delete files).
drop policy if exists "product_images_admin_select" on storage.objects;
create policy "product_images_admin_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- Done! Next: register on your website, then run supabase/make-admin.sql.
