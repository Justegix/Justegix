-- Seera Property: listings with private real location and a fuzzed public point.
-- Paste into the Supabase SQL Editor (or run with `supabase db push`).

create extension if not exists pgcrypto;

-- Owner -----------------------------------------------------------------------
create table if not exists app_owner (
  user_id uuid primary key
);

create or replace function is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from app_owner where user_id = auth.uid())
$$;

-- Listings --------------------------------------------------------------------
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text not null check (type in ('sewa', 'jual', 'tanah')),
  status text not null default 'draft' check (status in ('draft', 'available', 'rented', 'sold')),
  hide_when_closed boolean not null default false,
  title text not null,
  area text not null,
  village text not null,
  description text not null default '',
  beds int,
  baths int,
  land_m2 int,
  building_m2 int,
  price_monthly bigint,
  price_yearly bigint,
  price_sale bigint,
  tenure text,
  amenities text[] not null default '{}',
  featured boolean not null default false,
  -- PRIVATE: never exposed to visitors
  street_address text,
  real_lat double precision,
  real_lng double precision,
  -- PUBLIC: fuzzed 15–45 m from the real point by trigger, never set by the app
  public_lat double precision,
  public_lng double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publish_requires_location check (status = 'draft' or (real_lat is not null and real_lng is not null))
);

create table if not exists listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete cascade,
  path text not null,
  position int not null default 0
);
create index if not exists listing_photos_listing_idx on listing_photos(listing_id, position);

-- Fuzzing ---------------------------------------------------------------------
-- Computed once per real location and stored. Re-computing per request would let
-- someone average many requests to recover the true point.
create or replace function fuzz_location() returns trigger
language plpgsql as $$
declare
  d double precision;
  b double precision;
begin
  if NEW.real_lat is null or NEW.real_lng is null then
    NEW.public_lat := null;
    NEW.public_lng := null;
  elsif TG_OP = 'INSERT'
     or NEW.real_lat is distinct from OLD.real_lat
     or NEW.real_lng is distinct from OLD.real_lng
     or NEW.public_lat is null then
    d := 15 + random() * 30;          -- metres
    b := random() * 2 * pi();         -- bearing
    NEW.public_lat := NEW.real_lat + (d * cos(b)) / 111320.0;
    NEW.public_lng := NEW.real_lng + (d * sin(b)) / (111320.0 * cos(radians(NEW.real_lat)));
  else
    -- keep the stored public point; never accept one from the client
    NEW.public_lat := OLD.public_lat;
    NEW.public_lng := OLD.public_lng;
  end if;
  NEW.updated_at := now();
  return NEW;
end $$;

drop trigger if exists fuzz_location on listings;
create trigger fuzz_location before insert or update on listings
  for each row execute function fuzz_location();

-- Public view -----------------------------------------------------------------
create or replace view public_listings with (security_barrier = true) as
select
  l.id, l.code, l.type, l.status, l.title, l.area, l.village, l.description,
  l.beds, l.baths, l.land_m2, l.building_m2,
  l.price_monthly, l.price_yearly, l.price_sale, l.tenure,
  l.amenities, l.featured,
  l.public_lat as lat, l.public_lng as lng,
  coalesce(
    (select array_agg(p.path order by p.position, p.id) from listing_photos p where p.listing_id = l.id),
    '{}'
  ) as photos,
  l.created_at
from listings l
where l.public_lat is not null
  and (l.status = 'available' or (l.status in ('rented', 'sold') and not l.hide_when_closed));

-- Access ----------------------------------------------------------------------
alter table listings enable row level security;
alter table listing_photos enable row level security;
alter table app_owner enable row level security;

revoke all on listings, listing_photos, app_owner from anon, authenticated;
revoke all on public_listings from anon, authenticated;
grant select on public_listings to anon, authenticated;
grant select, insert, update, delete on listings, listing_photos to authenticated;
grant execute on function is_owner() to anon, authenticated;

drop policy if exists owner_all on listings;
create policy owner_all on listings for all to authenticated using (is_owner()) with check (is_owner());
drop policy if exists owner_all on listing_photos;
create policy owner_all on listing_photos for all to authenticated using (is_owner()) with check (is_owner());

-- Storage (only on Supabase; skipped on plain Postgres) -------------------------
do $$
begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public) values ('listing-photos', 'listing-photos', true)
      on conflict (id) do nothing;
    execute 'drop policy if exists "listing photos owner insert" on storage.objects';
    execute 'drop policy if exists "listing photos owner update" on storage.objects';
    execute 'drop policy if exists "listing photos owner delete" on storage.objects';
    execute $p$create policy "listing photos owner insert" on storage.objects for insert to authenticated
      with check (bucket_id = 'listing-photos' and public.is_owner())$p$;
    execute $p$create policy "listing photos owner update" on storage.objects for update to authenticated
      using (bucket_id = 'listing-photos' and public.is_owner())$p$;
    execute $p$create policy "listing photos owner delete" on storage.objects for delete to authenticated
      using (bucket_id = 'listing-photos' and public.is_owner())$p$;
  end if;
end $$;
