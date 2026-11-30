# Mobile app ↔ Telegram Mini App parity: design

Date: 2026-11-29. Status: approved by the product owner in conversation.

## Intent

The Telegram Mini App (TMA, `telegram-mini-app/`) is the better-built Tankua
traveler experience. The Expo mobile app (`src/`) should look and flow like it,
so a traveler moving between the two sees one product.

## Goals

- The mobile app uses the TMA's visual language: palette, typography, spacing,
  card styles, buttons, chips, progress bar, ticket card and the floating
  bottom navigation pill.
- The mobile booking flow matches the TMA's 5 steps, started from a
  destination: trip, pickup, seats, passengers, review and pay, then
  confirmation.
- The remaining traveler screens (trips, ticket, profile and its sub-pages,
  home, search, destination detail, map) match their TMA counterparts.

## Non-goals

- Backend unification (shared booking RPC, one Chapa implementation, closing
  the client-priced booking insert). Deferred by the product owner; tracked
  separately because it is a security issue.
- Navigation architecture changes beyond removing the booking screens that the
  5-step flow replaces.
- Changing how data is fetched or written. Screens keep calling the existing
  services (`src/services/*`, `BookingContext`, `AuthContext`).

## Anti-goals

- A web view of the TMA inside the app.
- Visual drift: a screen restyled "in the spirit of" the TMA but using
  different tokens. Every color, font, radius and shadow comes from the shared
  theme, which mirrors `telegram-mini-app/app/globals.css`.

## Constraints

- Expo SDK 58, React Native 0.88, React Navigation 7 (branch
  `chore/expo-sdk-58`). This work branches from it: `feat/mobile-tma-parity`.
- Mobile-only screens with no TMA equivalent (admin tab, payment methods,
  onboarding, Google and Telegram sign-in, OTP) keep their behavior and are
  restyled with the shared theme.
- New dependencies limited to `@expo-google-fonts/dm-sans` and
  `@expo-google-fonts/manrope` (installed with `npx expo install`).
- No UI test setup exists. Verification is bundling for Android and iOS plus
  manual checks in Expo Go on iOS and a development or preview build on Android.

## Approaches considered

1. **Native port of the TMA design (chosen).** Rebuild the TMA's tokens and
   components in React Native and move screens onto them. Native feel,
   keeps mobile auth and services, more work.
2. **Embed the TMA in a web view.** One UI codebase, but the TMA depends on
   Telegram `initData` sign-in and its own worker, and the result feels like a
   website. Rejected.
3. **Restyle only, keep the 9-step booking flow.** Less work, but the owner
   chose to adopt the TMA flow. Rejected.

## Design

### Foundation (step 3)

- `src/config/theme.js` takes the TMA tokens: gold `#FFB800`, gold-dark
  `#D99000`, navy `#0A1A2F`, coral `#FF6B6B`, paper `#FFFAF0`, white, muted
  `#77808E`, line `#E9E6DF`, green `#20A46B`, blue `#1687BD`, and the TMA
  shadow (`0 14px 40px rgba(10,26,47,.10)`). Existing exported names
  (`COLORS.primary`, `COLORS.secondary`, ...) stay so untouched screens keep
  working; their values move to the TMA palette.
- Fonts: DM Sans (400/500/600/700) for body, Manrope (500/600/700/800) for
  headings and emphasis, loaded at app start before the splash screen hides.
- Shared components in `src/components/tma/`, each mirroring a TMA class:
  `Page` (`.page`), `FlowPage` (`.flow-page` with back header and progress),
  `SectionHead`, `Chips`, `Button` (primary/secondary/danger), `HeroCard`,
  `DestinationCard`, `Progress`, `TicketCard`, and `BottomNav` (the floating
  pill, replacing `LiquidGlassTabBar`).

### Booking flow (step 2)

- New `BookingFlowNavigator` steps: `Trip`, `Pickup`, `Seats`, `Passengers`,
  `Review` (review and pay), then `Confirmation`.
- Entry is the destination detail screen's "Book" action, as in the TMA.
- `SelectTripType`, `SelectDate` and `SelectProvider` are removed: the trip
  list shows departure date, provider and price per trip.
- Booking creation, Chapa checkout (`src/services/payment.js`), interest
  pledges and change top-ups use the existing services unchanged.

### Remaining screens (step 4), in order

1. Trips and ticket.
2. Profile and sub-pages: account, rewards, coupons, close friends,
   notifications and preferences, help, saved destinations, suggest, refer.
3. Home, search, destination detail, map.

## Left to the builder

- Exact component APIs and file split inside `src/components/tma/`.
- How each TMA layout translates to React Native primitives (CSS grid,
  backdrop blur), as long as the result matches visually.
- Order of work within each step.
