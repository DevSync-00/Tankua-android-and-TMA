# Mobile ↔ Mini App Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Expo mobile app look and flow like the Telegram Mini App (TMA).

**Architecture:** Mirror the TMA's CSS tokens in one React Native token module, rebuild the TMA's recurring UI pieces as components in `src/components/tma/`, then move screens onto them in the order the spec gives. Data access and services stay as they are.

**Tech Stack:** Expo SDK 58, React Native 0.88, React Navigation 7, `@expo-google-fonts/dm-sans`, `@expo-google-fonts/manrope`, Node 24 `node --test` for pure-logic tests.

**Spec:** `docs/superpowers/specs/2026-11-29-mobile-tma-parity-design.md`

**Reference UI:** `telegram-mini-app/app/page.js` (markup) and `telegram-mini-app/app/globals.css` (styles). Each task names the TMA functions and CSS classes it mirrors; match them visually.

## Global Constraints

- Branch `feat/mobile-tma-parity` (based on `chore/expo-sdk-58`). Commit only if the user has authorized commits; otherwise leave changes staged-ready and say so.
- Only new dependencies: `@expo-google-fonts/dm-sans`, `@expo-google-fonts/manrope`, installed with `npx expo install`.
- Every color, font, radius and shadow comes from `src/config/tmaTokens.js` (directly or via `src/config/theme.js`). No new literal hex values in screens.
- Palette (from TMA `:root`): gold `#FFB800`, goldDark `#D99000`, navy `#0A1A2F`, coral `#FF6B6B`, paper `#FFFAF0`, white `#FFFFFF`, muted `#77808E`, line `#E9E6DF`, green `#20A46B`, blue `#1687BD`; card shadow `0 14px 40px rgba(10,26,47,.10)`.
- Fonts: DM Sans 400/500/600/700 for body, Manrope 500/600/700/800 for headings and bold text.
- Do not change service calls, Supabase queries, contexts or navigation route names other than removing `SelectTripType`, `SelectDate`, `SelectProvider`.
- Mobile-only screens (admin, payment methods, onboarding, Google/Telegram sign-in, OTP) keep behavior; they only pick up the theme.
- Verification for every UI task: `npx expo export --platform android --output-dir <scratch>` and `--platform ios` both succeed, plus the task's manual check in Expo Go (iOS) or a dev build (Android).

## Review Focus

- **Fonts fail to load** (offline first launch, asset error): the app must still render with the system font instead of hanging on the splash screen. Pinned in Task 2.
- **Resuming payment from Trips** (`BookingFlow` → `Payment` with `bookingId`, no booking draft in context): the review screen must show step 5 of 5 and Back must return to Trips. Pinned in Task 1 (`flowStepFor`) and Task 5's manual check.
- **Long text** (long destination/provider names, Amharic strings): cards truncate with an ellipsis like the TMA instead of wrapping into overlapping layouts. Manual check in Tasks 3 and 8.
- **Small screens and gesture navigation** (iPhone SE width 375, Android gesture bar): the floating bottom nav respects the safe area, and page content keeps the TMA's bottom padding (115) so nothing hides under it. Manual check in Task 4.
- **System dark mode** (`userInterfaceStyle: automatic`): the TMA is light-only, so screens must stay light with dark status-bar text, never dark text on a dark system background. Manual check in Task 2.

---

### Task 1: Tokens, theme remap and test harness

**Files:**
- Create: `src/config/tmaTokens.js`
- Create: `src/components/tma/flowSteps.js`
- Modify: `src/config/theme.js` (COLORS values, SHADOWS.card)
- Modify: `package.json` (`"test": "node --test tests/mobile/"`)
- Test: `tests/mobile/tmaTokens.test.mjs`, `tests/mobile/flowSteps.test.mjs`

**Interfaces:**
- Produces: `TMA = { colors: {gold, goldDark, navy, coral, paper, white, muted, line, green, blue}, radius: {card, button, pill, nav}, shadow: {card, nav}, fonts: {body, bodyMedium, bodySemi, bodyBold, heading, headingSemi, headingBold, headingHeavy} }` from `src/config/tmaTokens.js` (pure module, no imports). Radii/shadows read from the TMA CSS for `.destination-card`, `.btn-secondary`/`.continue`, `.chips`, `.bottom-nav`.
- Produces: `FLOW_STEPS` (array of `{route, label}`) and `flowStepFor(routeName) -> {index, number, total, label, progress}` (`progress` is 0–1) or `null` for non-flow routes, from `src/components/tma/flowSteps.js` (pure).
- Produces: `COLORS` keeps every existing key; `primary`→gold, `primaryDark`→goldDark, `secondary`→navy, `accent`→coral, `background`/`backgroundSecondary`/`cardBackground`→paper, `gray`→muted, `border`/`borderLight`→line, `success`→green, `info`→blue.

- [ ] **Step 1: Write the failing tests**

`tests/mobile/tmaTokens.test.mjs`: `test('palette matches TMA :root')` reads `telegram-mini-app/app/globals.css`, extracts `--gold, --gold-dark, --navy, --coral, --paper, --white, --muted, --line, --green, --blue` from `:root`, and asserts each equals the matching `TMA.colors` value case-insensitively.

`tests/mobile/flowSteps.test.mjs`:
```js
assert.deepEqual(FLOW_STEPS.map(s => s.route), ['SelectTrip','SelectPickupStation','SelectSeats','PassengerDetails','Payment']);
assert.deepEqual(FLOW_STEPS.map(s => s.label), ['Select trip','Pickup station','Choose seats','Passenger details','Review booking']);
assert.deepEqual(flowStepFor('Payment'), { index: 4, number: 5, total: 5, label: 'Review booking', progress: 1 });
assert.equal(flowStepFor('SelectTrip').progress, 0.2);
assert.equal(flowStepFor('Confirmation'), null);
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL (modules not found).
- [ ] **Step 3: Implement `tmaTokens.js` and `flowSteps.js`, add the `test` script, remap `COLORS`/`SHADOWS` in `theme.js` to `TMA` values.**
- [ ] **Step 4: Run `npm test`.** Expected: both test files PASS.
- [ ] **Step 5: Bundle both platforms** (Global Constraints command). Expected: success.
- [ ] **Step 6: Commit** `feat(mobile): adopt Mini App design tokens`.

### Task 2: Fonts, typography and light-only appearance

**Files:**
- Modify: `App.js` (font loading, splash), `app.config.js` (`userInterfaceStyle: 'light'`), `src/config/theme.js` (`FONTS.regular/medium/bold` → DM Sans family names)
- Create: `src/components/tma/Text.js`

**Interfaces:**
- Consumes: `TMA.fonts` (Task 1).
- Produces: `<TText variant="body|bodyStrong|caption|eyebrow|h1|h2|h3|price" style numberOfLines>`; headings and `bodyStrong` use Manrope, the rest DM Sans; `eyebrow` is 11px uppercase letter-spaced muted text (TMA `.eyebrow`).

- [ ] **Step 1: Install fonts.** Run `npx expo install @expo-google-fonts/dm-sans @expo-google-fonts/manrope` (`expo-splash-screen` is already installed). Expected: added to `package.json`.
- [ ] **Step 2: Load fonts in `App.js`** with `useFonts` from both packages; keep the splash visible (`SplashScreen.preventAutoHideAsync()` at module scope) until fonts are loaded **or errored**, then `hideAsync()` and render. On error, log once and render with the system font.
- [ ] **Step 3: Implement `TText`** and set `FONTS` family names in `theme.js`.
- [ ] **Step 4: Set `userInterfaceStyle: 'light'`** in `app.config.js` and confirm every `StatusBar` uses `style="dark"` except over hero images (`light`).
- [ ] **Step 5: Bundle both platforms.** Expected: success.
- [ ] **Step 6: Manual check (Expo Go iOS):** headings render in Manrope; turn on system dark mode and relaunch: screens stay light with dark status-bar text; enable airplane mode on a fresh install: app still opens.
- [ ] **Step 7: Commit** `feat(mobile): load Mini App fonts and lock light appearance`.

### Task 3: Shared Mini App components

**Files:**
- Create in `src/components/tma/`: `Page.js`, `FlowPage.js`, `SectionHead.js`, `Chips.js`, `Button.js`, `Choice.js`, `HeroCard.js`, `DestinationCard.js`, `TicketCard.js`, `index.js` (re-exports)

**Interfaces:**
- Consumes: `TMA`, `TText`, `flowStepFor`.
- Produces (props are exact):
  - `Page({children, scroll=true, refreshControl})`: paper background, padding `18` sides, top = safe area + 18, bottom 115 (TMA `.page`).
  - `FlowPage({routeName, title, subtitle, onBack, footer, children})`: TMA `FlowHeader` (back button, `STEP n OF 5`, label) + `.progress` bar from `flowStepFor(routeName)`; when `flowStepFor` is null it renders the header without step text/progress; `footer` is pinned above the safe area (TMA `.continue` area).
  - `SectionHead({title, actionLabel, onAction})` (TMA `.section-head`).
  - `Chips({items, value, onChange})` (TMA `.chips`).
  - `Button({label, onPress, variant='primary'|'secondary'|'danger', icon, disabled, loading})` (TMA `.continue`, `.btn-secondary`, `.btn-danger`).
  - `Choice({selected, onPress, children})` (TMA `Choice` radio row).
  - `HeroCard({image, title, location, rating, price, currency, onPress})` (TMA `.hero-card`).
  - `DestinationCard({destination, onPress, favorite, onToggleFavorite})` (TMA `DestinationCard`; title and city `numberOfLines={1}`).
  - `TicketCard({booking, destination, qrValue, children})` (TMA `.ticket-card`/`.ticket-top`/`.ticket-info-row`).

- [ ] **Step 1: Implement the components**, each matching its TMA class in `globals.css` (radii, padding, font sizes, shadow).
- [ ] **Step 2: Bundle both platforms.** Expected: success.
- [ ] **Step 3: Manual check:** temporarily render `DestinationCard` with a 60-character name and an Amharic name; both truncate on one line. Remove the temporary render.
- [ ] **Step 4: Commit** `feat(mobile): add Mini App UI components`.

### Task 4: Floating bottom navigation

**Files:**
- Create: `src/components/tma/BottomNav.js`
- Modify: `src/navigation/MainTabNavigator.js` (replace `LiquidGlassTabBar` with `BottomNav`; keep the Admin tab logic and `tabBarButtonTestID`)

**Interfaces:**
- Produces: `BottomNav(props: BottomTabBarProps)`: TMA `.bottom-nav` (height 72, radius 25, white 94% with blur via `expo-blur`, nav shadow, inset 14 from sides, bottom = max(12, safe-area bottom)); active tab gold icon + label, inactive `#9AA1AA`; haptic on press is optional.

- [ ] **Step 1: Implement `BottomNav`** and wire it in `MainTabNavigator.js`.
- [ ] **Step 2: Bundle both platforms.** Expected: success.
- [ ] **Step 3: Manual check:** on iPhone and Android with gesture navigation, the pill sits above the home indicator, the last item on Home/Trips/Profile scrolls fully above it, and the Admin tab still appears for admins.
- [ ] **Step 4: Commit** `feat(mobile): Mini App floating bottom navigation`.

### Task 5: Booking flow

**Files:**
- Delete: `src/screens/booking/SelectTripTypeScreen.js`, `SelectDateScreen.js`, `SelectProviderScreen.js`
- Modify: `src/navigation/BookingFlowNavigator.js` (remove those three routes; initial route `SelectTrip`)
- Modify (restyle onto `FlowPage`): `SelectTripScreen.js` (TMA `TripStep`), `SelectPickupStationScreen.js` (`PickupStep`), `SelectSeatsScreen.js` (`SeatStep`, counter style `.seat-picker`), `PassengerDetailsScreen.js` (`PassengerForm`), `PaymentScreen.js` (`ReviewBooking`: summary rows, total, Chapa pay button), `ConfirmationScreen.js` (TMA `Confirmation`: success orbit, "BOOKING CONFIRMED", "You’re going to {name}!", confirmation card, View ticket / Home buttons)
- Create: `src/components/tma/BookingContextSummary.js` (TMA `.booking-context-summary`: destination name, date · time, pickup · est. total)

**Interfaces:**
- Consumes: `FlowPage`, `Choice`, `Button`, `TText`, existing `useBooking()` (`currentBooking`, `updateBooking`, `calculateTotalPrice`) and `startChapaPayment`/`verifyChapaPayment`.
- Produces: `BookingContextSummary({destination, trip, pickup, total, currency})`.

- [ ] **Step 1: Confirm nothing routes to the deleted screens:** `grep -rnE "SelectTripType|SelectDate|SelectProvider" src App.js`. Expected: only the files being deleted and `BookingFlowNavigator.js`.
- [ ] **Step 2: Delete the three screens and their routes.**
- [ ] **Step 3: Restyle the five step screens and the confirmation screen** onto the components; every screen passes its own route name to `FlowPage`.
- [ ] **Step 4: Run `npm test` and bundle both platforms.** Expected: tests PASS, bundles succeed.
- [ ] **Step 5: Manual check:** book a trip from a destination end to end (to the Chapa page); then from Trips, tap Pay on an unpaid booking: header shows `STEP 5 OF 5 · Review booking`, Back returns to Trips.
- [ ] **Step 6: Commit** `feat(mobile): Mini App booking flow`.

### Task 6: Trips and ticket

**Files:**
- Modify: `src/screens/TripsScreen.js` (TMA `TripsView`: segmented Upcoming/Past/Cancelled, trip cards `.trip-card`/`.trip-card-foot`, receipt banner)
- Modify: `src/screens/TicketScreen.js` (TMA `TicketView` using `TicketCard`)
- Modify: `src/components/TripTicketCard.js` only if TicketScreen still imports it; otherwise leave it unused and note it for removal.

**Interfaces:**
- Consumes: `Page`, `TicketCard`, `Button`, `TText`; existing booking services and `shareTicketImage`.

- [ ] **Step 1: Restyle both screens.** Keep pay, change, cancel, release and review actions wired as today.
- [ ] **Step 2: Bundle both platforms.** Expected: success.
- [ ] **Step 3: Manual check:** each tab renders; share ticket still produces an image; cancel/change entry points still open.
- [ ] **Step 4: Commit** `feat(mobile): Mini App trips and ticket screens`.

### Task 7: Profile and sub-pages

**Files:**
- Modify: `src/screens/ProfileScreen.js` (TMA `ProfileView`), `MyAccountScreen.js` (`MyAccountView`), `RewardsScreen.js` (`RewardsView`), `CouponsScreen.js` (`CouponsView`), `CloseFriendsScreen.js` (`CloseFriendsView`), `NotificationsScreen.js` (`NotificationsView`), `NotificationPreferencesScreen.js` (`NotificationSettingsView`), `HelpCenterScreen.js` (`HelpCenterView`), `SavedDestinationsScreen.js` (`SavedDestinationsView`), `SuggestRouteScreen.js` (`SuggestTripView`), `ReferFriendScreen.js` (`ReferFriendView`)

**Interfaces:**
- Consumes: `Page`, `FlowPage` (header only, no step), `SectionHead`, `Button`, `DestinationCard`, `TText`.

- [ ] **Step 1: Restyle each screen** against its TMA view. Mobile-only Profile rows (Payment Methods, Admin) stay, styled like TMA rows.
- [ ] **Step 2: Bundle both platforms.** Expected: success.
- [ ] **Step 3: Manual check:** open every sub-page from Profile; edit account name, toggle a notification preference, add and remove a close friend.
- [ ] **Step 4: Commit** `feat(mobile): Mini App profile screens`.

### Task 8: Home, search, destination detail, map

**Files:**
- Modify: `src/screens/HomeScreen.js` (TMA `HomeView`: greeting header, notifications button, `Chips` categories, `HeroCard`, `DestinationCard` rails, interest trips `InterestTripCard`, weekend planner link)
- Modify: `src/screens/SearchScreen.js` (`SearchView`), `src/screens/DestinationDetailScreen.js` (TMA detail screen, Book button → `BookingFlow`/`SelectTrip`), `src/screens/MapScreen.js` (`MapView` chrome around existing `OsmMapView`)

**Interfaces:**
- Consumes: Task 3 components; existing data hooks/services.

- [ ] **Step 1: Restyle the four screens.** Keep `OsmMapView` and all data loading unchanged.
- [ ] **Step 2: Bundle both platforms.** Expected: success.
- [ ] **Step 3: Manual check:** category chips filter; search finds a destination by name; detail → Book opens step 1; map markers open details; a destination with a long name truncates on Home and Search.
- [ ] **Step 4: Commit** `feat(mobile): Mini App home, search, detail and map`.

### Task 9: Mobile-only screens and final verification

**Files:**
- Modify: `src/components/auth/authTheme.js` (point at `TMA` tokens and fonts), `src/screens/PaymentMethodsScreen.js`, `src/screens/admin/*` (theme tokens and `TText` only; no layout rework)
- Delete: components left unused after Tasks 3–8 (e.g. `LiquidGlassTabBar` code, `ModernDestinationCard`, `EnhancedDestinationCard`, `TripTicketCard`) only if `grep -rn "<Name>" src App.js` returns no imports.

- [ ] **Step 1: Apply tokens to the mobile-only screens.**
- [ ] **Step 2: Remove unused components** confirmed by grep.
- [ ] **Step 3: Run `npm test`, `npx expo-doctor@latest`, and bundle both platforms.** Expected: tests PASS, 20/20 checks, bundles succeed.
- [ ] **Step 4: Manual check:** sign out, go through onboarding and Google and Telegram sign-in screens; open the admin tab as an admin.
- [ ] **Step 5: Commit** `chore(mobile): apply Mini App theme to remaining screens`.
