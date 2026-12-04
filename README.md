# Scraypr — modernised static UI

A redesigned, fully static front end for **Scraypr** (AI football analysis, slip codes and a points economy).
It is a React + Vite + Tailwind v4 app that builds to a **single self-contained `dist/index.html`** — no server, no
database, no network calls except loading the public club directory.

> Static preview. Booking codes are generated placeholders, points live in `localStorage`, and nothing is ever charged.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # → dist/index.html (JS, CSS, fonts and images all inlined)
```

## What is in here

```
src/
  App.tsx                     shell: sidebar · top bar · bottom nav · ⌘K palette · toasts · help robot
  components/
    icons.tsx                 animated SVG icons (model orb, help robot, points hex, radar) — no star/sparkle glyphs
    brand.tsx                 logo, club crests, competition marks
    ui.tsx                    buttons, chips, segmented control, probability bar, confidence ring, modal…
    match.tsx                 fixture card, odds chips, code ticket, demo booking-code box, live rail
    help-bot.tsx              floating help robot with a small knowledge base
    layout/                   sidebar, top bar, bottom nav, toasts, command palette
    screens/                  explore · picks · fixtures · match · slip · chat · rewards · premium · account · welcome · uikit
  data/
    scraypr-data.ts           match model ported unchanged from the Next.js app
    board.ts                  the AI board (codes, briefing, forecasts, safest legs)
    rewards.ts · plans.ts · chat.ts
    clubs.json                bundled club directory (offline fallback for Explore)
  lib/                        slip maths (de-vig, risk bands), formatting, calendar-aligned fixtures
  store/app-store.tsx         client state: navigation, slip, points ledger, plan, toasts (persisted)
```

## Product rules this UI keeps

- **Explore is the first tab** and browsing is never gated. Explore loads the full public club directory
  (17,433 clubs · 215 countries · 1,416 leagues) from `dyceelvk/scraypr` and falls back to the bundled 189-club
  directory when offline.
- **Never trust the client about money or identity.** A plan only activates from a verified webhook in the real app;
  here the checkout is a labelled demo.
- **Never fake a charge.** If a rail has no keys the UI says so.
- **Points are loyalty, not money.** No cash value, no staking.
- **Every screen survives a 390×844 viewport with no horizontal scroll** (verified with headless Chromium).
- **No star / sparkle icons for AI.** The model is an animated orb, help is a robot, points are a turning hex.
- Colour is meaning: cyan = model, emerald = safe, violet = value, amber = points, rose = risk.

## Data sources

- Match model, points rules, plans and rails: ported from `dyceelvk/scraypr` (`src/lib`, `src/components`).
- Club directory: Wikidata (CC0), crests via Wikimedia Commons / TheSportsDB, as bundled in the Scraypr repo.

## For agents picking this up

- Screens are self-contained: each reads `useApp()` from `src/store/app-store.tsx` and renders inside `App.tsx`.
- To port a screen back to Next.js, replace mock data with the matching `/api/*` route and swap `navigate()` for the
  router. Domain helpers in `src/lib/slip.ts` are dependency-free and already match the server maths.
- `dist/index.html` is committed in the `option B` repo so the build can be opened directly from disk.
