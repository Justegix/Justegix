# Seera Property — Design

Date: 2026-12-19
Status: draft, waiting for owner approval

## Intent

Seera Property is the owner's own website for listing villas, houses and land in Bali.
It has two jobs:

1. Give the owner one tidy place to manage every listing (photos, prices, details, location).
2. Let prospective clients browse the listings and the area they are in, then contact the
   owner on WhatsApp to arrange a viewing.

The exact location of each property is the owner's business asset. A client must not be able
to find the property without going through the owner. The map shows only an approximate
50 m area, and the real address is shared on WhatsApp.

## Goals

- Public site in Indonesian, with the look of the approved offline preview
  (`seera-property-preview/`): gold-brown, dark brown and white, serif headings.
- Pages: home (hero search, featured listings by area, area tiles, "how we work"),
  listings (filter + card grid + Bali map), listing detail (gallery, facts, description,
  amenities, approximate-location map, price box, WhatsApp button).
- Listing types: **Sewa** (monthly and/or yearly price), **Dijual** (sale price + tenure:
  Freehold / Leasehold N years), **Tanah** (land size in are + sale price + tenure).
- Map: each listing is drawn as a 50 m radius circle around a *fuzzed* point.
- WhatsApp button that opens a chat to the owner's number with a prefilled message naming the
  listing code and title.
- Owner-only admin (login) to create, edit, hide and delete listings, upload and reorder
  photos, and set the real location by clicking on a map.
- Runs on free tiers with no monthly cost. Public address `*.workers.dev` (or `*.pages.dev`);
  no custom domain for now.

## Non-goals (for this version)

- Multiple agents or other people's listings. There is one lister: the owner.
- Client accounts, favourites, booking or payment on the site.
- English version (see "Calls made by the builder"; easy to add later).
- Custom domain.

## Anti-goals (would be a failure even if everything else works)

- **The real coordinates reach the visitor's browser in any form**: page HTML, JSON, API
  response, image EXIF, map tiles, or a circle whose centre equals the real point.
- The full street address is shown publicly.
- A monthly bill appears without the owner choosing it.
- The owner needs a developer to add or edit a listing.

## Location privacy rules

- The database stores `real_lat`, `real_lng` (private) and `public_lat`, `public_lng`.
- `public_*` is computed **on the server** when the real point is saved: a random offset with
  a distance of 15–45 m in a random direction, so the true point always lies inside the
  50 m circle but never at its centre. The offset is stored, not recomputed per request
  (otherwise averaging many requests would reveal the true point).
- Public reads go through a view / query that never selects `real_*`. Row-level security
  makes the `real_*` columns readable only by the logged-in owner.
- The public map caps zoom at about street level (zoom 17) on the detail page.
- Uploaded photos have EXIF metadata (including GPS) stripped and are resized before storage.
- Public text shows only area and village (e.g. "Batu Bolong, Canggu"). Any street address
  field is private.

## Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| A. Static site + file-based CMS (GitHub/Netlify) | Cheapest and simplest, but data lives in files; keeping real coordinates private is awkward and photo uploads are clumsy. | Rejected |
| **B. Next.js + Supabase** | Real admin with login, easy photo uploads, real coordinates stay in a locked database, server-rendered pages are good for Google. Free tiers fit hundreds of listings. | **Chosen** |
| C. WordPress + property plugin | Familiar, but hosting costs money and plugin maps show exact pins; the 50 m rule would need custom work. | Rejected |

Hosting for B: originally Vercel, changed to **Cloudflare (Workers/Pages free plan)** because
Vercel's free Hobby plan does not allow commercial use. Cloudflare's free plan does.

## Decided by the owner

- One lister only (the owner). One WhatsApp number for the whole site.
- Colours: gold/light brown and white. Name: **Seera Property**. Logo will be supplied.
- Reference layout: similar structure to balilistings.com (search hero, featured by area,
  list + map split, detail page with a price box and WhatsApp button), with Seera's own brand.
- Approach B, hosted free on Cloudflare, Supabase free plan, `.pages.dev`/`.workers.dev` address.
- Visitors must contact the owner on WhatsApp to get the exact location.

## Constraints

- Free tiers: Supabase (500 MB database, 1 GB file storage, project pauses after 7 days with
  no activity), Cloudflare free plan (request and CPU limits per day/request).
- Photos must be compressed (about 200 KB each, longest side ~1600 px) to fit 1 GB.
- A daily scheduled ping (Cloudflare Cron Trigger, free) keeps the Supabase project awake.
- Map tiles from CARTO/OpenStreetMap, which require attribution.

## Calls made by the builder (owner can override)

- Indonesian only at launch; the text is kept in one place so English can be added later.
- Prices in IDR only.
- Listing code format `SR-<area 2 letters><number>`, generated automatically, editable.
- Statuses: Draft (hidden), Tersedia (public), Tersewa/Terjual (public with a label, or hidden;
  owner chooses per listing).
- Prefilled WhatsApp message: "Halo Seera Property, saya tertarik dengan listing {code} –
  {title} ({village}). Apakah masih tersedia? Saya ingin survei lokasi."
- Admin login by email + password through Supabase Auth; only the owner's account exists and
  public sign-up is disabled.

## Left to the builder

- Exact Next.js-on-Cloudflare adapter, project structure, and component breakdown.
- Database schema details beyond the privacy rules above.
- Image processing approach (in the browser before upload, or on the server), as long as
  EXIF is stripped and sizes stay within budget.
- Tests: the privacy rules above must have automated tests (public responses never contain
  `real_*`; fuzzed point is 15–45 m from the real one).
