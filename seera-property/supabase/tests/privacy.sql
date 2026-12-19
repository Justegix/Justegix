-- Each block raises an exception on failure. Run via supabase/tests/run.sh.
\set QUIET on
create or replace function pg_temp.dist_m(lat1 float8, lng1 float8, lat2 float8, lng2 float8) returns float8
language sql as $$
  select 2 * 6371008.8 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)))
$$;

insert into app_owner(user_id) values ('00000000-0000-0000-0000-00000000000a');

-- anon_cannot_read_real
do $$ begin
  insert into listings(code,type,status,title,area,village,real_lat,real_lng,price_monthly,street_address)
  values ('SR-T001','sewa','available','T','Canggu','Batu Bolong',-8.6512,115.1361,1,'Jl. Rahasia 1');
end $$;
set role anon;
do $$ begin
  begin
    perform real_lat from listings limit 1;
    raise exception 'anon_cannot_read_real: anon could read listings.real_lat';
  exception when insufficient_privilege then null;
  end;
  perform 1 from public_listings limit 1;
  raise notice 'OK anon_cannot_read_real';
end $$;
reset role;

-- view_has_no_private_columns
do $$ declare n int; begin
  select count(*) into n from information_schema.columns
   where table_name = 'public_listings' and column_name in ('real_lat','real_lng','street_address');
  if n > 0 then raise exception 'view_has_no_private_columns: % private columns exposed', n; end if;
  raise notice 'OK view_has_no_private_columns';
end $$;

-- fuzz_distance
do $$ declare r record; d float8; bad int := 0; begin
  for i in 1..200 loop
    insert into listings(code,type,status,title,area,village,real_lat,real_lng,price_monthly)
    values ('SR-FZ'||i,'sewa','available','F','Canggu','X',-8.6512,115.1361,1);
  end loop;
  for r in select real_lat, real_lng, public_lat, public_lng from listings where code like 'SR-FZ%' loop
    d := pg_temp.dist_m(r.real_lat, r.real_lng, r.public_lat, r.public_lng);
    if d < 14.5 or d > 45.5 then bad := bad + 1; end if;
  end loop;
  if bad > 0 then raise exception 'fuzz_distance: % of 200 points outside 15–45 m', bad; end if;
  raise notice 'OK fuzz_distance';
end $$;

-- refuzz_only_on_location_change
do $$ declare a record; b record; d float8; begin
  select public_lat, public_lng into a from listings where code = 'SR-T001';
  update listings set title = 'Baru', price_monthly = 2 where code = 'SR-T001';
  select public_lat, public_lng into b from listings where code = 'SR-T001';
  if a.public_lat <> b.public_lat or a.public_lng <> b.public_lng then
    raise exception 'refuzz_only_on_location_change: public point moved on a non-location edit';
  end if;
  update listings set real_lat = real_lat + 0.001 where code = 'SR-T001';
  select real_lat, real_lng, public_lat, public_lng into b from listings where code = 'SR-T001';
  if a.public_lat = b.public_lat and a.public_lng = b.public_lng then
    raise exception 'refuzz_only_on_location_change: public point not updated after moving location';
  end if;
  d := pg_temp.dist_m(b.real_lat, b.real_lng, b.public_lat, b.public_lng);
  if d < 14.5 or d > 45.5 then raise exception 'refuzz_only_on_location_change: new point % m away', d; end if;
  raise notice 'OK refuzz_only_on_location_change';
end $$;

-- publish_requires_location
do $$ begin
  begin
    insert into listings(code,type,status,title,area,village,price_monthly) values ('SR-NL1','sewa','available','N','Ubud','X',1);
    raise exception 'publish_requires_location: available listing without location was accepted';
  exception when check_violation then null;
  end;
  insert into listings(code,type,status,title,area,village,price_monthly) values ('SR-NL2','sewa','draft','N','Ubud','X',1);
  if exists (select 1 from public_listings where code = 'SR-NL2') then
    raise exception 'publish_requires_location: draft visible publicly';
  end if;
  raise notice 'OK publish_requires_location';
end $$;

-- closed_visibility
do $$ begin
  insert into listings(code,type,status,hide_when_closed,title,area,village,real_lat,real_lng,price_monthly) values
    ('SR-CV1','sewa','rented',false,'C','Ubud','X',-8.5,115.26,1),
    ('SR-CV2','jual','sold',true,'C','Ubud','X',-8.5,115.26,null),
    ('SR-CV3','sewa','draft',false,'C','Ubud','X',-8.5,115.26,1);
  if not exists (select 1 from public_listings where code = 'SR-CV1') then raise exception 'closed_visibility: rented+shown missing'; end if;
  if exists (select 1 from public_listings where code = 'SR-CV2') then raise exception 'closed_visibility: sold+hidden visible'; end if;
  if exists (select 1 from public_listings where code = 'SR-CV3') then raise exception 'closed_visibility: draft visible'; end if;
  raise notice 'OK closed_visibility';
end $$;

-- photos_in_view
do $$ declare p text[]; begin
  insert into listing_photos(listing_id, path, position)
    select id, 'b.webp', 2 from listings where code = 'SR-T001'
    union all select id, 'a.webp', 1 from listings where code = 'SR-T001';
  select photos into p from public_listings where code = 'SR-T001';
  if p is distinct from array['a.webp','b.webp'] then raise exception 'photos_in_view: got %', p; end if;
  raise notice 'OK photos_in_view';
end $$;

-- owner_only_writes
set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000b';
do $$ declare n int; begin
  begin
    insert into listings(code,type,status,title,area,village) values ('SR-HK1','sewa','draft','H','Ubud','X');
    raise exception 'owner_only_writes: non-owner insert accepted';
  exception when insufficient_privilege then null;
  end;
  select count(*) into n from listings;
  if n > 0 then raise exception 'owner_only_writes: non-owner can see % private rows', n; end if;
end $$;
set test.uid = '00000000-0000-0000-0000-00000000000a';
do $$ declare lat float8; begin
  insert into listings(code,type,status,title,area,village) values ('SR-OW1','sewa','draft','O','Ubud','X');
  select real_lat into lat from listings where code = 'SR-T001';
  if lat is null then raise exception 'owner_only_writes: owner cannot read real location'; end if;
  raise notice 'OK owner_only_writes';
end $$;
reset role;

-- client_cannot_set_public_point
do $$ declare a record; b record; begin
  select public_lat, public_lng into a from listings where code = 'SR-T001';
  update listings set public_lat = real_lat, public_lng = real_lng where code = 'SR-T001';
  select public_lat, public_lng into b from listings where code = 'SR-T001';
  if a.public_lat <> b.public_lat or a.public_lng <> b.public_lng then
    raise exception 'client_cannot_set_public_point: public point was overwritten by the client';
  end if;
  raise notice 'OK client_cannot_set_public_point';
end $$;
