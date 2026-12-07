# Intern photo bot: design

## Why

927 destinations have no photo of their own. Interns find, download, and prepare photos. Today the plan is folders plus a tracking sheet plus a bulk upload. The bot replaces all three: an intern claims a place in Telegram, sends that place's photos, and the owner approves them from Telegram. Approved photos go live in the app immediately.

## Goals

- Each intern works on a place nobody else has, in priority order (the worklist order).
- Photos arrive at full quality, with their source recorded.
- The owner reviews each place once, in Telegram, with Approve and Redo buttons.
- Approve puts the photos in the app with no further step.
- The owner can see progress at any time.

## Non-goals

- No web dashboard. Telegram is the only interface.
- No editing or cropping in the bot. Interns prepare photos before sending, as the guide says.
- No payments or hours tracking for interns.

## Anti-goals (a failure even if it works)

- An unreviewed photo appears in the app, or at a public URL.
- A customer can reach the bot's commands, or the bot shares a token with the customer bot.
- Two interns spend time on the same place.
- A compressed photo (Telegram "photo" mode, about 1280px) gets through.

## Approaches considered

- **A. The bot does everything, and Approve publishes (chosen by the owner).** Claims, files, source, and review all happen in Telegram. Approve copies the files to the public bucket and adds them to `destinations.images`. The sheet and the bulk upload are retired.
- **B. The bot only collects.** The same intake, but Approve only marks the place. A bulk upload runs later, and the sheet stays as the record. Rejected: two records to keep in sync and an extra step before photos show.

## Design

### Runtime

- A new Supabase edge function, `photo-bot`, set as the webhook of the separate intern bot. Deploy it with `--no-verify-jwt`.
- Every request must carry Telegram's `X-Telegram-Bot-Api-Secret-Token` header matching `PHOTO_BOT_WEBHOOK_SECRET`. Anything else gets a 401.
- Secrets: `PHOTO_BOT_TOKEN`, `PHOTO_BOT_WEBHOOK_SECRET`, `PHOTO_BOT_ADMIN_IDS` (comma-separated Telegram user ids).
- The function uses the service-role key. The new tables have RLS on and no policies, so only the function can touch them.

### Data (one migration)

- `photo_queue(destination_id pk, priority int, rank int, reason text)`: seeded with the 927 worklist rows in order.
- `photo_interns(telegram_id pk, display_name, status pending|active|blocked, created_at)`.
- `photo_claims(id, destination_id, intern_id, status, source, source_detail, admin_note, claimed_at, submitted_at, reviewed_at)`.
  - Status is one of: claimed, submitted, redo, approved, no_photo, released.
  - A partial unique index allows only one open claim (claimed, submitted, redo) per destination.
- `photo_files(id, claim_id, telegram_file_id, telegram_file_unique_id, storage_path, width, height, bytes, created_at)`, unique on (claim_id, telegram_file_unique_id).
- `claim_next_place(intern_id)` (SQL, SECURITY DEFINER, executable by service_role only):
  - Releases claims left in `claimed` for more than 3 days.
  - Refuses when the intern already holds 2 open claims.
  - Otherwise picks the first queue row with no open, approved, or no_photo claim (`FOR UPDATE SKIP LOCKED`) and claims it.
- A private bucket, `photo-submissions`, holds files until review. Approved files are copied to the existing public `destinations` bucket.

### Intern flow

1. `/start`: an unknown user is saved as pending. Each admin gets "<name> wants to join" with Allow and Block buttons. Only active interns can use the commands below.
2. `/next` claims a place. The bot replies with the name, city, region, and why it's a priority, plus a Wikimedia Commons search link for the name.
3. The intern sends 1 to 5 files for the current place:
   - The bot rejects a photo sent in photo mode: "Send it as a file so it keeps full quality."
   - It accepts JPEG only, at least 1200px wide, and at most 2 MB. It reads the width from the JPEG header.
   - Every accepted file is stored in `photo-submissions` and acknowledged ("2 of 5 saved").
4. `/done`: the bot asks for the source, using the sheet's five choices as buttons. Unless the source is Taken by Tankua, it then asks for the link or photographer. For Operator, it asks what the written permission is and where it's kept. The claim becomes `submitted`.
5. `/skip <reason>` marks the place `no_photo`, so it isn't handed out again. The admin is told.
6. `/mine` lists the intern's open claims and their statuses.
7. With two open claims, the intern switches the current place with `/use <n>` from the `/mine` list. With one claim, files go to that place.

### Review flow

- On `submitted`, each admin gets the photos as a media group, resent by `file_id`, then a summary: the place, the intern, the source, and the link. The summary has Approve and Redo buttons.
- **Approve:**
  - Copies the files to `destinations/<destination_id>/<file id>.jpg`.
  - Puts their public URLs at the front of `destinations.images`. The app already filters stock and placeholder images, so the new photo becomes the hero.
  - Marks the claim `approved` and tells the intern.
- **Redo:** the bot asks the admin for one line of reason, then sends it to the intern. The status becomes `redo` and the old files are discarded. The intern sends new files and `/done` again.
- `/progress` (admin only) gives counts by status overall and for P1 to P4, plus approvals per intern this week.

### Testing

- Pure logic lives in `supabase/functions/photo-bot/logic.js` with no imports, so both Deno and Node can load it. It covers command parsing, the claim state transitions, file validation, reading the JPEG size, and the message text.
- Tests use `node --test` in `tests/photo-bot/`, added to `npm test`.
- The SQL claim function is covered in `tests/db`, following the existing pattern there.

### Rollout

1. The owner sets the three secrets.
2. Apply the migration.
3. Deploy the function.
4. Call `setWebhook` with the secret token (one command, given in the plan).
5. The owner sends `/start` from a test account and allows it.
6. The intern guide is updated to describe the bot. The tracking sheet stays as a read-only archive.

## Calls I made (not discussed)

- Two open claims per intern, released after 3 days of no files.
- One photo per place (changed from 1 to 5), JPEG only, at least 1200px wide (Gemini outputs 1200px), at most 2 MB.
- Interns join by sending `/start` and waiting for an admin's Allow. No invite codes.
- New photos go in front of the existing images, and the existing ones are kept.
- The Wikimedia search link helps interns get started. It isn't an endorsement of any one source.

## Left to the builder

- The exact message wording, within the tone of the intern guide.
- How to read the JPEG header (SOF0/SOF2 marker scan).

## Changes after approval (2026-12-06)

- One photo per place, not 1 to 5. Minimum width 1200 px, because Gemini outputs 1200 px.
- Interns press Start and choose from ten random places (best open priority first), not `/next`. After each submission the next ten appear. `/start` is the only command; "Can't find a photo" and "Choose a different place" are buttons.
- No source step. A photo goes to review as soon as it is saved. `source` and `source_detail` stay in the table, unused.
- One place at a time per intern. Migration `20261206000200_photo_bot_pick_list.sql` adds `photo_pick_list` and `claim_place`.
