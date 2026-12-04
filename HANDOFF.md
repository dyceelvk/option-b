# Handoff — Scraypr static UI

Snapshot of the modernised Scraypr static UI. Same source as `option A`, plus:

- `dist/index.html` — the prebuilt, fully self-contained build (open it straight from disk, no server needed).

## State

- Explore is the first tab and default screen. It loads the full public club directory from `dyceelvk/scraypr`
  (17,433 clubs) and falls back to the bundled `src/data/clubs.json` (189 clubs) when offline.
- No star / sparkle icons: animated SVG icons live in `src/components/icons.tsx`.
- A help robot (`src/components/help-bot.tsx`) is reachable from every screen and from the Chat list.
- Checked in headless Chromium at 1440x900 and 390x844: no console errors, no horizontal overflow.

## Next steps

1. Wire screens to the real `/api/*` routes (see `src/store/app-store.tsx` for the state each screen expects).
2. Replace `demoBookingCode()` in `src/lib/slip.ts` with the real booking-code endpoint.
3. Replace the scripted analyst replies in `src/data/chat.ts` with `/api/ai/chat`.

## Commands

```bash
npm install
npm run dev
npm run build   # single-file output in dist/index.html
```
