# Phase 1 — Test Plan

Phase 1 ships scaffolding only. There is no learning content yet. The goal of
this test plan is to verify navigation, persistence, theme, TTS detection, and
PWA installability — both on iPhone 16 Safari and on desktop Chrome.

## Pre-flight (any device)

1. `cd nihongo-n5 && npm install` if you haven't.
2. `npm run dev` → open http://localhost:3000.
3. Open DevTools → Application → IndexedDB → confirm a `nihongo-n5` database
   appears after the first page load, with a `settings` row containing
   `{ id: "singleton", startDate: "2026-05-19", examDate: "2026-11-15", … }`.

## Desktop Chrome (≥1280px wide)

- **Layout**: left side rail visible with logo (に) + 5 nav items. No bottom
  bar. Top bar hidden.
- **Home**: shows today's date, `Day N of 180`, days-to-exam, four stat tiles
  (Streak / Due now / New / Deck) all zero, "Today's review" card linking to
  /flashcards, and a 2-column quick-links grid.
- **Nav**: click Kana, Flashcards, Quiz, Phrases — each shows a Phase X "coming
  soon" page with planned features. Active item highlights in the rail.
- **Settings**: edit start date → returns to Home and the Day counter updates.
  Toggle theme to Dark → app re-paints. Refresh page → theme persists.
- **Export**: click Export JSON → downloads `nihongo-n5-backup-YYYY-MM-DD.json`.
  Open the file: should contain `version: 1` + arrays + the settings row.
- **Import**: click Import JSON, pick the file you just exported → "Imported N
  records" message.
- **Reset**: Danger zone → Reset all data → confirm dialog → data clears →
  defaults reappear.

## Desktop Chrome — PWA install

1. `npm run build && npm start` (Serwist is disabled in `next dev`).
2. Open http://localhost:3000.
3. DevTools → Application → Manifest: confirm `Nihongo N5`, standalone, the
   SVG icon renders.
4. Application → Service Workers: status `activated and is running`. Source =
   `/sw.js`.
5. Address bar → install icon → install. App opens in a standalone window.
6. Stop the server. Reload the installed window → cached shell still renders.

## iPhone 16 Safari (393×852)

1. From the Mac, get the laptop's LAN IP (e.g. `192.168.1.42`) and run
   `npm run build && npm start -- -H 0.0.0.0`. Open `http://<lan-ip>:3000`
   from iPhone Safari (or use a tunnel like `cloudflared tunnel` if needed).
2. **Layout**: top bar with logo + Settings cog; bottom tab bar with 5
   items. No left rail. Bottom bar respects the home-indicator safe area.
3. **Tap each tab** — pages swap, active tab highlights.
4. **Settings → Speech (TTS)**:
   - "TTS unavailable" should NOT appear (iOS Safari supports it).
   - Voice dropdown initially empty — tap **Test** once; on success voices
     repopulate (iOS lazy-loads them after the first call).
   - Pick a Japanese voice (e.g. "Kyoko") → Test plays
     "こんにちは。日本語を勉強しています。".
5. **Settings → Theme**: Dark mode — confirm chrome bars and bg colors match.
6. **Export/Import**: Export creates a JSON file via the share sheet
   (Safari → Files). Import accepts it back.
7. **Add to Home Screen**: Safari share → Add to Home Screen. Confirm icon is
   the black-rounded "に" tile. Tap to launch — should open standalone (no
   Safari chrome), and the bottom bar still respects the home indicator.
8. **Offline test**: airplane mode → tap the home-screen icon → app loads the
   cached shell, navigation still works between routes.

## What's expected to fail / be deferred

- Stat tiles all show 0 (no cards yet).
- "Today's review" card has nothing actionable (Phase 3 seeds the deck).
- Kana / Quiz / Phrases / Flashcards routes are placeholders.
- iOS Safari may not show the manifest's maskable purpose — SVG is fine for
  the home-screen icon via `apple-icon.svg`.

If anything in the **Desktop Chrome** or **iPhone 16 Safari** sections fails,
flag it before we start Phase 2.
