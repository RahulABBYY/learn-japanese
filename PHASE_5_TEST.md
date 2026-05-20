# Phase 5 — Test Plan

Phase 5 ships the travel-phrase reference, search, favorites, and final PWA
offline polish. The phrase set is hand-authored for the post-N5 Tokyo +
Kyoto trip.

## /phrases — landing

1. Navigate to `/phrases`. Header + search bar + scenario chips.
2. Default view (filter = All): each scenario rendered as a section with
   its cultural-notes paragraph, then a list of phrase cards.
3. Total at the top: "N phrases" (or "N phrases match \"...\"") updates
   as you type in the search box.
4. Filter chips:
   - **All** — every scenario.
   - **★ Favorites** — only your pinned phrases. Empty-state copy is
     "Tap the star on any phrase to add it here."
   - 9 scenario chips (Konbini, JR & Shinkansen, Ryokan check-in,
     Izakaya & bars, Sushi counter, Taxi, Asking directions, Temple,
     Emergencies).
5. Pick a scenario → the cultural-notes card moves to the top, then the
   phrase list.
6. Search box filters across Japanese, reading (kana), romaji, English,
   and notes. Try "shinkansen" → results from JR section. Try "wallet" →
   the emergencies row.

## Phrase card

1. Each card shows: Japanese (large), kana reading (small, when
   different from JP), romaji, English meaning, optional cultural note,
   TTS button, and a Star toggle on the right.
2. Tap TTS → audio plays in ja-JP voice (uses the user's chosen voice
   from Settings).
3. Tap the Star → toggles favorite. Star fills with amber. Re-tap to
   unfavorite. Favorites persist in `localStorage`
   (`nihongo-phrases-favorites`).

## Favorites flow

1. Star ~5 phrases across different scenarios.
2. Click **★ Favorites** chip. Confirm all 5 appear in a flat list
   regardless of original scenario.
3. Reload the page → favorites persist.
4. Unstar one in the Favorites view → it disappears from the list
   immediately.

## Cross-cutting

- Dark mode: cultural notes use `text-muted-foreground` so they read
  fine on dark. Star icon stays amber when favorited.
- Mobile width: scenario chips wrap; phrase cards stack vertically; the
  TTS + star buttons sit in a column on the right.

## Offline (PWA production build)

1. `npm run build && npm start`.
2. Open the app at the dev port; navigate to `/phrases` (so Serwist's
   NetworkFirst caches the route).
3. Visit `/`, `/kana`, `/flashcards`, `/quiz`, `/settings` once each to
   prime the cache.
4. Airplane mode / "Offline" in DevTools Network panel.
5. Refresh each page — all should render from cache. Phrase TTS still
   works (browser API, no network needed).
6. The vocab Flashcards page still shows your local deck (Dexie is
   client-side, never needs the network).

## Known limits / deferred

- The phrase set is ~50 entries. Easy to extend by appending to
  `lib/data/phrases.ts`.
- No phrase-of-the-day or shuffle mode — could be Phase 6 polish.
- Cultural notes are static — no per-phrase notes in addition to the
  scenario-level note unless authored on the phrase itself.
