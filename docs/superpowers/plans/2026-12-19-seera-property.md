# Seera Property Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Seera Property villa listing website (public site + owner admin) that never exposes a property's real location, running on free tiers.

**Architecture:** One Next.js App Router app in `seera-property/`. Data lives in Supabase Postgres: the real point is stored privately and a fuzzed public point is computed by a database trigger; the public site reads only a `public_listings` view through a `ListingRepo` interface (Supabase implementation for production, fixture implementation for local preview and tests). Deployed to Cloudflare Workers with `@opennextjs/cloudflare`.

**Tech Stack:** Next.js 15 (App Router, TypeScript, server actions), React 19, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), Leaflet 1.9.4 + react-leaflet 5, zod 3, Vitest 3 (+ `@testing-library/react`, `@vitest/browser` with Playwright provider), PostgreSQL 16 locally for SQL tests, `@opennextjs/cloudflare` + wrangler.

**Spec:** `docs/superpowers/specs/2026-12-19-seera-property-design.md`

## Global Constraints

- All UI copy in Indonesian. Prices in IDR only.
- Brand: "Seera Property". Colours and type exactly as the approved preview `seera-property-preview/src/app.html` (`--gold:#8F6524; --gold-deco:#B8893B; --gold-2:#D4AF6A; --gold-soft:#F3E8D3; --brown:#6B4A2B; --brown-dark:#33241A; --cream:#FBF8F3; --muted:#7A6A59; --wa:#1FA855`; headings Cormorant Garamond, body Manrope). Port markup/CSS from the preview rather than redesigning.
- Real coordinates (`real_lat`, `real_lng`) and `street_address` must never be selected by any public code path, rendered in HTML, or readable by the `anon` role.
- Public point offset: random bearing, distance uniformly 15–45 m from the real point, computed once in the database and stored. Circle radius drawn on maps: 50 m. Detail map max zoom 17.
- Listing types: `sewa`, `jual`, `tanah`. Statuses: `draft`, `available`, `rented`, `sold`; boolean `hide_when_closed` (default false).
- Listing code format `SR-<AA><NN>` (AA = area code, NN = 2-digit sequence per prefix), generated, editable, unique.
- WhatsApp prefilled message, exact: `Halo Seera Property, saya tertarik dengan listing {code} – {title} ({village}). Apakah masih tersedia? Saya ingin survei lokasi.` Generic message: `Halo Seera Property, saya ingin bertanya tentang villa yang tersedia.`
- Photos: resized to longest side 1600 px, re-encoded (JPEG/WebP, ~200 KB target) in the browser before upload so EXIF/GPS is removed.
- Admin: Supabase email+password, single owner; public sign-up disabled.
- Cost: free tiers only (Cloudflare Workers free, Supabase free). No custom domain.
- Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `DATA_SOURCE` (`supabase` | `fixture`, default `supabase`).

## Review Focus

1. Owner moves a listing's real location → public point must be re-fuzzed; editing only the title/price must NOT change the public point (else repeated saves leak the true centre). → Task 3 test `refuzz_only_on_location_change`.
2. Listing with no location yet → cannot be set to `available`; public view never returns rows with null public point. → Task 3 test `publish_requires_location`.
3. WhatsApp number typed as `0812-3456-7890`, `+62 812 3456 7890` or `812...` → all normalise to `6281234567890`. → Task 2 test `normalizeWhatsApp`.
4. Rental with only a yearly price (or only monthly) → card shows the price that exists with the right unit; detail toggle shows only available periods. → Task 2 test `mainPrice` + Task 5 card test.
5. Rented/sold listing with `hide_when_closed=true` → absent from public view; with false → present with label "Tersewa"/"Terjual". → Task 3 test `closed_visibility`.

---

## File Structure

```
seera-property/
  package.json, next.config.ts, tsconfig.json, vitest.config.ts, vitest.browser.config.ts
  open-next.config.ts, wrangler.jsonc, .env.example, README.md
  src/app/
    layout.tsx, globals.css                     # fonts, tokens, header/footer shell
    page.tsx                                    # home
    listings/page.tsx                           # list + map
    listings/[code]/page.tsx                    # detail
    api/health/route.ts                         # keep-alive
    admin/login/page.tsx, admin/layout.tsx, admin/page.tsx
    admin/listings/new/page.tsx, admin/listings/[id]/page.tsx
    admin/actions.ts                            # server actions
  src/middleware.ts                             # guards /admin
  src/lib/
    config.ts        # env + normalizeWhatsApp
    format.ts        # formatShort, formatFull
    listing.ts       # PublicListing type, mainPrice, TYPE_LABEL, STATUS_LABEL
    whatsapp.ts      # buildListingMessage, waLink
    filters.ts       # parseFilters
    areas.ts         # AREAS, areaCode, nextCode
    repo/types.ts, repo/supabase.ts, repo/fixture.ts, repo/index.ts
    supabase/server.ts, supabase/browser.ts
    admin/schema.ts  # zod listing input
    image/prepare.ts # browser image resize/re-encode
  src/components/
    Header.tsx, Footer.tsx, FloatingWhatsApp.tsx, ListingCard.tsx, HeroSearch.tsx,
    FeaturedByArea.tsx, ListingsExplorer.tsx, ListingsMap.tsx, AreaMap.tsx,
    PriceBox.tsx, Gallery.tsx, admin/ListingForm.tsx, admin/LocationPicker.tsx,
    admin/PhotoManager.tsx
  supabase/migrations/0001_init.sql
  supabase/tests/stub_supabase.sql, supabase/tests/privacy.sql, supabase/tests/run.sh
  tests/*.test.ts(x), tests/browser/prepare-image.test.ts, tests/fixtures/gps.jpg
.github/workflows/keepalive.yml
```

---

### Task 1: Scaffold app, design tokens, config

**Files:**
- Create: `seera-property/` (via `create-next-app`), `src/app/layout.tsx`, `src/app/globals.css`, `src/lib/config.ts`, `vitest.config.ts`, `.env.example`
- Test: `tests/config.test.ts`

**Interfaces:**
- Produces: `normalizeWhatsApp(input: string): string`; `config: { supabaseUrl: string; supabaseAnonKey: string; whatsapp: string; dataSource: 'supabase' | 'fixture' }`; CSS variables from Global Constraints available globally.

- [ ] **Step 1:** `npx create-next-app@15 seera-property --ts --app --src-dir --eslint --no-tailwind --import-alias "@/*" --use-npm`; add dev deps `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`; `vitest.config.ts` with jsdom env, `@` alias, `include: ['tests/**/*.test.ts?(x)']`, excluding `tests/browser`. Add `"test": "vitest run"`.
- [ ] **Step 2: Write failing test** `tests/config.test.ts`:
```ts
expect(normalizeWhatsApp('0812-3456-7890')).toBe('6281234567890')
expect(normalizeWhatsApp('+62 812 3456 7890')).toBe('6281234567890')
expect(normalizeWhatsApp('812 3456 7890')).toBe('6281234567890')
expect(normalizeWhatsApp('6281234567890')).toBe('6281234567890')
expect(() => normalizeWhatsApp('12')).toThrow()
```
- [ ] **Step 3:** `npm test` → FAIL (module missing).
- [ ] **Step 4:** Implement `src/lib/config.ts`: strip non-digits; leading `0` → `62`; leading `8` → `62` + input; require result to match `/^62\d{8,13}$/`. `config` reads env; `whatsapp` defaults to `6281234567890` only when `dataSource==='fixture'`.
- [ ] **Step 5:** Port `:root` tokens, base, header, footer, button, chip, tag, card styles from `seera-property-preview/src/app.html` into `globals.css`; load fonts with `next/font/google` (Cormorant_Garamond 500/600/700, Manrope 400–700) bound to `--serif`/`--sans`. `layout.tsx`: `<html lang="id">`, metadata title `Seera Property — Villa & Properti di Bali`.
- [ ] **Step 6:** `npm test` → PASS; `npm run build` → succeeds.
- [ ] **Step 7:** Commit `seera-property: scaffold app, tokens, config`.

### Task 2: Pure domain helpers

**Files:**
- Create: `src/lib/format.ts`, `src/lib/listing.ts`, `src/lib/whatsapp.ts`, `src/lib/filters.ts`, `src/lib/areas.ts`
- Test: `tests/domain.test.ts`

**Interfaces:**
- Produces:
  - `type ListingType = 'sewa'|'jual'|'tanah'`; `type ListingStatus = 'draft'|'available'|'rented'|'sold'`
  - `interface PublicListing { id: string; code: string; type: ListingType; status: ListingStatus; title: string; area: string; village: string; description: string; beds: number|null; baths: number|null; landM2: number|null; buildingM2: number|null; priceMonthly: number|null; priceYearly: number|null; priceSale: number|null; tenure: string|null; amenities: string[]; featured: boolean; lat: number; lng: number; photos: string[]; createdAt: string }`
  - `mainPrice(l: PublicListing): { value: number; unit: '/ bulan'|'/ tahun'|'' }`
  - `TYPE_LABEL: Record<ListingType,string>` = `{sewa:'Disewa', jual:'Dijual', tanah:'Tanah'}`; `STATUS_LABEL` = `{available:'Tersedia', rented:'Tersewa', sold:'Terjual', draft:'Draft'}`
  - `formatShort(n: number): string`, `formatFull(n: number): string`
  - `buildListingMessage(l: Pick<PublicListing,'code'|'title'|'village'>): string`; `waLink(number: string, message: string): string`; `GENERIC_MESSAGE: string`
  - `interface ListingFilters { type?: ListingType; area?: string; minBeds?: number; priceMin?: number; priceMax?: number; sort: 'new'|'low'|'high' }`; `parseFilters(sp: Record<string, string|string[]|undefined>): ListingFilters`
  - `AREAS: { name: string; code: string }[]` (Canggu CG, Pererenan PR, Seminyak SM, Ubud UB, Uluwatu UL, Jimbaran JB, Sanur SN, Tabanan TB, Lainnya XX); `areaCode(area: string): string`; `nextCode(area: string, existing: string[]): string`

- [ ] **Step 1: Write failing tests** `tests/domain.test.ts`:
```ts
expect(formatShort(65_000_000)).toBe('65 jt')
expect(formatShort(9_800_000_000)).toBe('9,8 M')
expect(formatFull(65_000_000)).toBe('Rp 65.000.000')
expect(mainPrice({...rent, priceMonthly: 65e6, priceYearly: 7e8})).toEqual({value: 65e6, unit: '/ bulan'})
expect(mainPrice({...rent, priceMonthly: null, priceYearly: 7e8})).toEqual({value: 7e8, unit: '/ tahun'})
expect(mainPrice({...sale, priceSale: 42e8})).toEqual({value: 42e8, unit: ''})
expect(buildListingMessage({code:'SR-CG01', title:'Villa Tropis', village:'Batu Bolong, Canggu'}))
  .toBe('Halo Seera Property, saya tertarik dengan listing SR-CG01 – Villa Tropis (Batu Bolong, Canggu). Apakah masih tersedia? Saya ingin survei lokasi.')
expect(waLink('6281234567890', 'Halo a&b')).toBe('https://wa.me/6281234567890?text=Halo%20a%26b')
expect(parseFilters({type:'sewa', area:'Ubud', beds:'2', price:'0-40000000', sort:'low'}))
  .toEqual({type:'sewa', area:'Ubud', minBeds:2, priceMin:0, priceMax:40000000, sort:'low'})
expect(parseFilters({type:'hacker', beds:'x', price:'abc'})).toEqual({sort:'new'})
expect(nextCode('Canggu', ['SR-CG01','SR-CG02','SR-UB01'])).toBe('SR-CG03')
expect(nextCode('Kintamani', [])).toBe('SR-XX01')
```
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement the five modules. `formatShort`: ≥1e9 → `(n/1e9)` with `id-ID`, max 1 fraction digit + ` M`; else `Math.round(n/1e6)` + ` jt`. `parseFilters` drops any invalid value silently.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `seera-property: domain helpers`.

### Task 3: Database schema, privacy, and SQL tests

**Files:**
- Create: `supabase/migrations/0001_init.sql`, `supabase/tests/stub_supabase.sql`, `supabase/tests/privacy.sql`, `supabase/tests/run.sh`
- Modify: `package.json` (`"test:db": "bash supabase/tests/run.sh"`)

**Interfaces:**
- Produces (Postgres):
  - table `listings` columns: `id uuid pk default gen_random_uuid()`, `code text unique not null`, `type text check in ('sewa','jual','tanah')`, `status text not null default 'draft' check in ('draft','available','rented','sold')`, `hide_when_closed bool not null default false`, `title text not null`, `area text not null`, `village text not null`, `description text not null default ''`, `beds int`, `baths int`, `land_m2 int`, `building_m2 int`, `price_monthly bigint`, `price_yearly bigint`, `price_sale bigint`, `tenure text`, `amenities text[] not null default '{}'`, `featured bool not null default false`, `street_address text`, `real_lat double precision`, `real_lng double precision`, `public_lat double precision`, `public_lng double precision`, `created_at timestamptz default now()`, `updated_at timestamptz default now()`.
  - table `listing_photos(id uuid pk, listing_id uuid fk on delete cascade, path text not null, position int not null default 0)`.
  - table `app_owner(user_id uuid primary key)`; function `is_owner() returns boolean` (`exists(select 1 from app_owner where user_id = auth.uid())`, security definer).
  - view `public_listings` (security_barrier, owned by postgres, NOT security_invoker): all columns except `real_lat, real_lng, street_address`, with `public_lat as lat, public_lng as lng`, plus `photos text[]` (paths ordered by position); `where status='available' or (status in ('rented','sold') and not hide_when_closed)` and `public_lat is not null`.
  - trigger `fuzz_location` BEFORE INSERT OR UPDATE OF `real_lat, real_lng`: if real point null → public null; else if `TG_OP='INSERT'` or real point changed (`IS DISTINCT FROM`) → set public point by the algorithm below.
  - constraint: `status = 'draft' or (real_lat is not null and real_lng is not null)`.
  - grants: `revoke all on listings, listing_photos, app_owner from anon, authenticated`; `grant select on public_listings to anon, authenticated`; `grant all on listings, listing_photos to authenticated` with RLS enabled and policy `using (is_owner()) with check (is_owner())`.
  - storage: bucket `listing-photos` public read; insert/update/delete policies `is_owner()` (guarded with `if exists storage schema` so local tests skip it).

Fuzz algorithm (SQL, in trigger):
```sql
d := 15 + random() * 30;               -- metres
b := random() * 2 * pi();              -- bearing
NEW.public_lat := NEW.real_lat + (d * cos(b)) / 111320.0;
NEW.public_lng := NEW.real_lng + (d * sin(b)) / (111320.0 * cos(radians(NEW.real_lat)));
```

- [ ] **Step 1:** Install local Postgres if missing: `apt-get install -y postgresql` (or use existing). `stub_supabase.sql`: create roles `anon`, `authenticated` (nologin), schema `auth` with `auth.uid()` returning `nullif(current_setting('test.uid', true),'')::uuid`. `run.sh`: start a throwaway cluster in a temp dir (`initdb`, `pg_ctl -o "-k $TMP -p 54329"`), `createdb`, apply stub, migration, then `privacy.sql` with `psql -v ON_ERROR_STOP=1`, stop cluster; exit non-zero on any failure.
- [ ] **Step 2: Write failing tests** in `privacy.sql` as `DO` blocks that `raise exception` on failure, one per named test:
  - `anon_cannot_read_real`: `set role anon; select real_lat from listings` must raise `insufficient_privilege`; also `select * from public_listings` succeeds.
  - `view_has_no_private_columns`: `information_schema.columns` for `public_listings` contains none of `real_lat, real_lng, street_address`.
  - `fuzz_distance`: insert 200 listings at `(-8.6512, 115.1361)`; every haversine distance real→public is between 15 and 45 m (tolerance 0.5 m), and none equals 0.
  - `refuzz_only_on_location_change`: update `title` → public point unchanged; update `real_lat` by 0.001 → public point changed and within 15–45 m of the new real point.
  - `publish_requires_location`: insert with `status='available'` and null real point raises `check_violation`; draft with null point is allowed and absent from `public_listings`.
  - `closed_visibility`: `rented` + `hide_when_closed=false` present in view; `sold` + `hide_when_closed=true` absent; `draft` absent.
  - `owner_only_writes`: `set role authenticated; set test.uid` to a non-owner uuid → insert into `listings` fails/0 rows visible; owner uuid (inserted into `app_owner`) → insert succeeds.
- [ ] **Step 3:** `npm run test:db` → FAIL (no migration).
- [ ] **Step 4:** Write `0001_init.sql` per Interfaces.
- [ ] **Step 5:** `npm run test:db` → all tests print OK, exit 0.
- [ ] **Step 6:** Commit `seera-property: database schema with location privacy`.

### Task 4: Data layer (repo interface, Supabase + fixture)

**Files:**
- Create: `src/lib/repo/types.ts`, `src/lib/repo/supabase.ts`, `src/lib/repo/fixture.ts`, `src/lib/repo/index.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/browser.ts`
- Test: `tests/repo.test.ts`

**Interfaces:**
- Consumes: `PublicListing`, `ListingFilters`, `mainPrice` (Task 2); `public_listings` view (Task 3); `config` (Task 1).
- Produces:
  - `interface ListingRepo { list(f: ListingFilters): Promise<PublicListing[]>; byCode(code: string): Promise<PublicListing|null>; featured(area: string, limit?: number): Promise<PublicListing[]>; areaCounts(): Promise<Record<string, number>> }`
  - `getRepo(): ListingRepo` (picks by `config.dataSource`)
  - `PUBLIC_SELECT: string` (column list used against `public_listings`); `rowToPublicListing(row: Record<string, unknown>, photoUrl: (path: string) => string): PublicListing`
  - `createServerSupabase(): SupabaseClient` (cookies via `@supabase/ssr`), `createBrowserSupabase(): SupabaseClient`
  - `FIXTURE_LISTINGS: PublicListing[]` — the 12 sample listings from the preview (`LISTINGS` in `seera-property-preview/src/app.html`, `approx` → `lat/lng`).

- [ ] **Step 1: Write failing tests** `tests/repo.test.ts`:
```ts
expect(PUBLIC_SELECT).not.toMatch(/real_|street_address/)
expect(rowToPublicListing(sampleRow, p => `https://cdn/${p}`)).toMatchObject({ landM2: 300, lat: -8.65, photos: ['https://cdn/a.jpg'] })
const repo = fixtureRepo()
expect((await repo.list({ type: 'jual', sort: 'new' })).every(l => l.type === 'jual')).toBe(true)
expect((await repo.list({ minBeds: 4, sort: 'new' })).every(l => (l.beds ?? 0) >= 4)).toBe(true)
const low = await repo.list({ sort: 'low' }); // ascending by mainPrice
expect(low.map(l => mainPrice(l).value)).toEqual([...low.map(l => mainPrice(l).value)].sort((a,b)=>a-b))
expect(await repo.byCode('SR-CG01')).not.toBeNull()
expect(await repo.byCode('NOPE')).toBeNull()
expect(JSON.stringify(FIXTURE_LISTINGS)).not.toMatch(/real_|street/)
```
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement. Supabase repo queries only `from('public_listings').select(PUBLIC_SELECT)`; price filtering/sorting by `mainPrice` is done in TS after fetching (listing count is small); photo URL via `storage.from('listing-photos').getPublicUrl(path)`. Fixture repo applies the same filter function (shared `applyFilters(rows, f)` in `repo/types.ts`).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `seera-property: listing repository`.

### Task 5: Public components

**Files:**
- Create: `src/components/Header.tsx`, `Footer.tsx`, `FloatingWhatsApp.tsx`, `ListingCard.tsx`, `HeroSearch.tsx`, `FeaturedByArea.tsx`, `ListingsMap.tsx`, `AreaMap.tsx`, `PriceBox.tsx`, `Gallery.tsx`; CSS added to `globals.css` (port from preview)
- Test: `tests/components.test.tsx`

**Interfaces:**
- Consumes: Task 2 helpers, `PublicListing`, `config.whatsapp`.
- Produces: `<ListingCard listing />`; `<ListingsMap listings highlightCode? />` and `<AreaMap lat lng />` (client-only, loaded with `next/dynamic` `ssr:false`, Leaflet CSS imported inside; tiles `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png`, attribution `© OpenStreetMap © CARTO`; `L.circle` radius 50, color `#B8893B`, fill `#D4AF6A` opacity .32; AreaMap `maxZoom` 17, `scrollWheelZoom:false`); `<PriceBox listing />` (client; period toggle only for prices that exist; WhatsApp button uses `buildListingMessage`); `<HeroSearch />` (client; pushes `/listings?type&area&beds&price`).

- [ ] **Step 1: Write failing tests:**
```tsx
render(<ListingCard listing={rentYearlyOnly} />)
expect(screen.getByText('/ tahun')).toBeInTheDocument()
render(<ListingCard listing={land} />)  // tanah: shows "10 are", no KT/KM
expect(screen.getByText(/10 are/)).toBeInTheDocument(); expect(screen.queryByText(/KT/)).toBeNull()
render(<ListingCard listing={{...rent, status:'rented'}} />)
expect(screen.getByText('Tersewa')).toBeInTheDocument()
render(<PriceBox listing={rentMonthlyOnly} />)
expect(screen.queryByRole('button', {name:'Tahunan'})).toBeNull()
expect(screen.getByRole('link', {name:/WhatsApp/}).getAttribute('href')).toContain(encodeURIComponent('listing SR-CG01'))
```
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement components by porting markup/classes from the preview. Card links to `/listings/{code}`; status badge shows `STATUS_LABEL` when not `available`, else `TYPE_LABEL`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `seera-property: public components`.

### Task 6: Public pages

**Files:**
- Create: `src/app/page.tsx`, `src/app/listings/page.tsx`, `src/components/ListingsExplorer.tsx`, `src/app/listings/[code]/page.tsx`, `src/app/api/health/route.ts`
- Test: `tests/e2e/public.spec.ts` (Playwright, run against `DATA_SOURCE=fixture npm run dev`)

**Interfaces:**
- Consumes: `getRepo()` (Task 4), components (Task 5), `parseFilters` (Task 2).
- Produces: routes `/`, `/listings`, `/listings/[code]` (404 via `notFound()`), `GET /api/health` → `200 {"ok":true}` after one `repo.areaCounts()` call. Detail page `generateMetadata` uses title + village.

- [ ] **Step 1: Write failing e2e test** (`@playwright/test` devDependency; config uses `webServer: { command: 'npm run dev', env: { DATA_SOURCE: 'fixture' } }`, launches with `--trace off`):
  - `/` shows heading "Temukan villa impian Anda di Pulau Dewata" and 3 cards for Canggu; clicking chip "Ubud" shows only Ubud cards.
  - `/listings?type=jual` shows 3 cards; changing area select updates URL and card count.
  - `/listings/SR-CG01` contains "Hubungi via WhatsApp" with `href` starting `https://wa.me/`; page HTML does not contain `real_` or `street_address`.
  - `/listings/NOPE` → 404. `/api/health` → `{"ok":true}`.
- [ ] **Step 2:** `npx playwright test --trace off` → FAIL.
- [ ] **Step 3:** Implement pages (server components; `ListingsExplorer` is the client part syncing filters to the URL with `router.replace` and highlighting map pins on card hover). Pages use `export const revalidate = 60`.
- [ ] **Step 4:** e2e → PASS. Take one desktop and one 390px screenshot of each page and compare against the preview by eye.
- [ ] **Step 5:** Commit `seera-property: public pages`.

### Task 7: Image preparation and admin auth

**Files:**
- Create: `src/lib/image/prepare.ts`, `src/middleware.ts`, `src/app/admin/login/page.tsx`, `src/app/admin/layout.tsx`, `vitest.browser.config.ts`, `tests/fixtures/gps.jpg`
- Test: `tests/browser/prepare-image.test.ts`, `tests/middleware.test.ts`

**Interfaces:**
- Produces: `prepareImage(file: File, opts?: { maxSide?: number; quality?: number }): Promise<Blob>` (defaults 1600, 0.8; `createImageBitmap` → canvas → `canvas.toBlob('image/webp')`, falling back to `image/jpeg`); `isAdminPath(pathname: string): boolean`; middleware redirects unauthenticated `/admin/**` (except `/admin/login`) to `/admin/login`.

- [ ] **Step 1:** Create `tests/fixtures/gps.jpg`: a 3000×2000 JPEG with an EXIF GPS block (generate once with Python `PIL` + `piexif`, commit the file).
- [ ] **Step 2: Write failing tests:**
  - browser (`vitest --config vitest.browser.config.ts`, Playwright provider, chromium): `prepareImage(gps.jpg)` → blob whose bytes contain no `Exif\0\0` sequence, decoded width ≤ 1600 and height ≤ 1600.
  - `middleware.test.ts`: `isAdminPath('/admin')`, `isAdminPath('/admin/listings/x')` true; `isAdminPath('/admin/login')`, `isAdminPath('/listings')` false.
- [ ] **Step 3:** Run both → FAIL.
- [ ] **Step 4:** Implement `prepare.ts`, middleware (uses `@supabase/ssr` `getUser()`), login page (email + password form, `signInWithPassword`, Indonesian error "Email atau password salah"), admin layout with logout.
- [ ] **Step 5:** Run both → PASS.
- [ ] **Step 6:** Commit `seera-property: image prep and admin auth`.

### Task 8: Admin listing management

**Files:**
- Create: `src/lib/admin/schema.ts`, `src/app/admin/actions.ts`, `src/app/admin/page.tsx`, `src/app/admin/listings/new/page.tsx`, `src/app/admin/listings/[id]/page.tsx`, `src/components/admin/ListingForm.tsx`, `LocationPicker.tsx`, `PhotoManager.tsx`
- Test: `tests/admin-schema.test.ts`

**Interfaces:**
- Consumes: `AREAS`, `nextCode` (Task 2), `prepareImage` (Task 7), `createServerSupabase`/`createBrowserSupabase` (Task 4), table `listings`/`listing_photos` (Task 3).
- Produces: `listingInputSchema` (zod) and `type ListingInput`; server actions `saveListing(input: ListingInput, id?: string): Promise<{ id: string } | { error: string }>`, `deleteListing(id: string)`, `setStatus(id: string, status: ListingStatus)`, `savePhotoOrder(listingId: string, photoIds: string[])`, `deletePhoto(photoId: string)`; each calls `revalidatePath('/')`, `('/listings')`, `('/listings/'+code)`.

- [ ] **Step 1: Write failing tests** for `listingInputSchema`:
  - `sewa` requires at least one of `priceMonthly`/`priceYearly` (error message "Isi harga bulanan atau tahunan").
  - `jual` and `tanah` require `priceSale` and `tenure`.
  - `tanah` ignores beds/baths (parsed output has them `null`).
  - `status:'available'` with null `realLat` → error "Pilih lokasi villa di peta sebelum dipublikasikan".
  - `realLat` outside Bali bounds (lat −8.95…−8.05, lng 114.4…115.75) → error "Lokasi harus di Bali".
  - Prices accept `"65.000.000"` and `"65000000"` → `65000000`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement schema and actions. Admin list page: table of all listings (code, title, status, type, price, updated) with filter by status and buttons Edit / Lihat / status change. Form sections: Info, Harga, Detail, Fasilitas (tag input), Lokasi (`LocationPicker`: Leaflet map, click/drag a marker sets `realLat/realLng`; shows the warning "Titik ini rahasia — pengunjung hanya melihat lingkaran 50 m"), Foto (`PhotoManager`: multi-select upload through `prepareImage` to `listing-photos/{listingId}/{uuid}.webp`, drag to reorder, delete). New listing pre-fills `code` from `nextCode(area, existingCodes)` when area is picked. The public point is never computed in the app (DB trigger only).
- [ ] **Step 4:** `npm test` → PASS. Manual check against a real Supabase project is done in Task 9.
- [ ] **Step 5:** Commit `seera-property: admin listing management`.

### Task 9: Cloudflare deploy setup, keep-alive, owner guide

**Files:**
- Create: `open-next.config.ts`, `wrangler.jsonc`, `.github/workflows/keepalive.yml`, `seera-property/README.md`
- Modify: `package.json` (scripts `preview`, `deploy` from `@opennextjs/cloudflare`), `next.config.ts`

**Interfaces:**
- Consumes: `/api/health` (Task 6).
- Produces: `npm run deploy` deploys to `seera-property.<account>.workers.dev`; daily ping.

- [ ] **Step 1:** Add `@opennextjs/cloudflare` and `wrangler`; `wrangler.jsonc` name `seera-property`, `compatibility_flags: ["nodejs_compat"]`, assets binding per OpenNext docs.
- [ ] **Step 2:** `npx opennextjs-cloudflare build` → succeeds with no errors (verification).
- [ ] **Step 3:** `keepalive.yml`: `on: schedule: cron '17 3 * * *'` + `workflow_dispatch`; one step `curl -fsS "$SITE_URL/api/health"` with `SITE_URL` from repo variable `vars.SITE_URL`; skip with a notice when unset. (Builder call: GitHub Actions instead of a Cloudflare Cron Trigger, because OpenNext workers need a custom entry for `scheduled`; both are free.)
- [ ] **Step 4:** `README.md` in Indonesian, step by step for the owner: create Supabase project → run `0001_init.sql` in SQL Editor → disable sign-ups → create own user in Authentication → insert own user id into `app_owner` → create Cloudflare account → set env vars → `npm run deploy` → set `SITE_URL` repo variable. Include free-tier limits from the spec.
- [ ] **Step 5:** Run all checks: `npm test`, `npm run test:db`, `npx playwright test --trace off`, `npm run build` → all pass.
- [ ] **Step 6:** Commit `seera-property: Cloudflare deploy and owner guide`.

Note: the actual first deploy and Supabase project creation need the owner's accounts; they are done together with the owner after this plan, not by the implementer.
