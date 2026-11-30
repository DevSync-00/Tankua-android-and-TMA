# Tankua Travel Passport

Every qualifying completed trip gives the traveller a collectible card and a stamp. Cards collect into routes, earn
milestones, and print as an annual yearbook. This document covers how the passport works, where the code is, how to
deploy it, and how tankua.co can show it later.

## How a card is earned

A booking gets exactly one card when all of these are true:

- The provider or an admin marked the trip **completed** (`closeout_provider_trip(..., 'complete')` or a trip status change).
- The booking is **completed** and **paid**.

Nothing else is assumed. In particular, cards do **not** claim the traveller attended: each card stores
`verification = 'booking_completed'`. Attendance checks can later set `'attendance_verified'` on existing cards without
reissuing them.

| Event | What happens to the card |
| --- | --- |
| Trip completed, booking paid and completed | Card issued (database trigger) |
| Booking refunded or cancelled afterwards | Card withdrawn automatically (`revoked_kind = 'system'`) |
| That booking qualifies again | Withdrawn card restored |
| Admin revokes a card | Stays revoked until an admin restores it, and only if the booking still qualifies |
| Same booking processed again | Nothing: `passport_cards.booking_id` is unique |
| Account deleted | Cards are deleted with the bookings |

Bookings that were already completed when the migration ran get their cards during the migration.

## Data model

Migration: `supabase/migrations/20261130000000_travel_passport.sql`.

| Table | Purpose |
| --- | --- |
| `passport_cards` | Issued cards: one per booking, serial number per place, snapshot of the trip at issue time |
| `passport_places` | Places (Lalibela, Gondar, Simien …) with artwork, palette, Amharic name, edition, match words |
| `passport_destination_places` | Explicit destination → place assignments (win over match words) |
| `passport_collections` | Routes such as The Historic Route |
| `passport_achievements` | Milestones; rules: trips, places, regions, trips in one year, legendary cards, complete a collection |
| `passport_trip_editions` | Special card for one trip (e.g. Timkat in Gondar); the stamp stays with the place |

Many destination rows describe one place (Lalibela has a dozen), so cards and stamps belong to places. A destination
joins a place when its name or city contains one of the place's match words as a whole word, or when an admin assigns
it. A destination no place covers still gets a card, designed from its category and region, with its own stamp.

## One API for every platform

`passport_document(user_id)` builds the whole passport as JSON: holder, stats, cards, stamps, collections and
achievements, all computed in the database. Every client reads it, so the mobile app, the Mini App and the website
always agree.

| Caller | Function | Access |
| --- | --- | --- |
| Mobile app, website (Supabase session) | `rpc('get_my_passport')` | `authenticated`, reads `auth.uid()` |
| Telegram Mini App worker | `rpc/get_passport_for_user` with `{ p_user_id }` | `service_role` only |
| Admin portal | `admin_passport_overview`, `admin_issue_missing_passport_cards`, `admin_revoke_passport_card`, `admin_restore_passport_card` | admins only |

Travellers can select their own `passport_cards` rows; nobody can write them except these functions.

### Document shape (version 1)

```json
{
  "version": 1,
  "holder": { "name": "…", "member_since": "…", "passport_number": "TK-1A2B-3C4D" },
  "stats": { "trips": 3, "places": 3, "regions": 2, "days_travelled": 9, "first_trip": "…", "latest_trip": "…",
             "years": [{ "year": 2026, "trips": 3, "places": 3 }] },
  "cards": [{ "id": "…", "booking_id": "…", "stamp_key": "lalibela", "place_key": "lalibela", "title": "Lalibela",
              "native_name": "ላሊበላ", "subtitle": "…", "motif": "rock-church", "palette": "sandstone",
              "edition": "legendary", "event_edition": false, "serial_number": 42, "travelled_on": "…",
              "travelled_until": "…", "issued_at": "…", "verification": "booking_completed",
              "destination_name": "…", "region": "Amhara", "city": "…", "location": { "lat": 12.03, "lng": 39.04 },
              "image": "…", "provider_name": "…", "seats": 2 }],
  "stamps": [{ "stamp_key": "lalibela", "title": "Lalibela", "motif": "…", "palette": "…", "region": "…",
               "location": {}, "first_visit": "…", "latest_visit": "…", "visits": 2 }],
  "collections": [{ "slug": "historic-route", "title": "…", "description": "…", "total": 6, "collected": 2,
                    "places": [{ "place_key": "gondar", "title": "Gondar", "collected": false, "…": "…" }] }],
  "achievements": [{ "slug": "first-stamp", "title": "…", "description": "…", "motif": "adey", "rule": "trips",
                     "goal": 1, "progress": 1, "earned": true, "earned_at": "…" }]
}
```

Add fields freely; bump `version` only for breaking changes.

## Shared artwork and printing

`src/passport/` holds the passport's pure modules, used everywhere:

- `art.js`: palettes, the 16 hand-drawn motifs, Ethiopia map (Natural Earth, public domain), and SVG builders for
  cards, stamps, the map and the cover emblem.
- `model.js`: helpers over the document (timeline, annual summary, next milestone, dates in Addis Ababa time).
- `annualHtml.js`: the print-ready A4 annual passport.

The Mini App and the admin portal cannot import from the mobile source tree, so they get copies. After editing any of
these files run:

```bash
node scripts/sync-passport-art.mjs
```

`npm test` fails if a copy has drifted. Motif and palette keys must match the CHECK lists in the migration; a test
checks that too.

## Where it shows up

- **Mobile app**: Profile → Travel passport (`PassportScreen`), card detail with flip and share (`PassportCardScreen`),
  annual yearbook as PDF or print via `expo-print` (`AnnualPassportScreen`), and a link from completed-trip receipts.
- **Telegram Mini App**: Profile → Travel passport (`app/PassportView.js`). The yearbook opens in the phone's browser
  through a signed ten-minute link (`POST /api/passport/print-link` → `/passport-print`), because Telegram's in-app
  browser cannot print.
- **Admin portal**: Travel passport page: issued cards (revoke/restore), places & designs with live preview,
  destination assignments, collections, achievements, event editions, "issue missing cards".

## Deploying

1. Back up the database, then apply `20261130000000_travel_passport.sql`. It issues cards for past completed trips.
2. Deploy the admin portal and the Mini App (no new environment variables).
3. Build new mobile binaries: `expo-print` is a native module, so an over-the-air update is not enough.
4. In the admin portal, review **Places & designs** and **Assign destinations** so popular destinations land on
   the right place.

## Website readiness (tankua.co)

The website needs no new backend. When traveller accounts exist on tankua.co:

1. Sign travellers in with the same Supabase project, so `auth.uid()` is the same user as in the app and Mini App.
   Do not create separate passport accounts.
2. Call `supabase.rpc('get_my_passport')` and render it with copies of `src/passport/art.js` and `model.js`, the
   same way the Mini App does with SVG markup.
3. For the yearbook, render `buildAnnualPassportHtml(passport, year)` and call `window.print()`.

A public share page (for example `tankua.co/passport/<id>`) would need an explicit opt-in and a separate function
that exposes only what the traveller chose to share; do not reuse `get_passport_for_user` for that.

## Known limits

- The annual PDF loads its fonts from Google Fonts; offline it falls back to system fonts.
- The Mini App's print link works for ten minutes for anyone who has it; it can only read that one passport.
- Distance travelled is not shown: trips do not record distance, and the passport does not estimate it.
