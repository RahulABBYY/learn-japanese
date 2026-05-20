# Phase 3 — Test Plan

Phase 3 ships the FSRS-driven vocabulary deck. The seed list is 718 N5 cards
from `jamsinclair/open-anki-jlpt-decks` (MIT). On first visit to
`/flashcards`, the user clicks **Seed deck** to insert them into Dexie.

## /flashcards — Review tab

1. Fresh install: navigate to `/flashcards`. Empty-state banner with
   **Seed deck** button shows. Click it. Expect "Inserted 718, skipped 0.
   Total 718." (or close — varies if you have prior state).
2. Tabs at the top: Review / Stats / Browse.
3. Review tab now shows the first card.
   - Front: kanji/kana expression + TTS + "Tap to flip · Space" hint.
   - Tap card or press space → flip.
   - Back: reading (kana), romaji, English meaning, topic + week badges,
     state badge (new / learning / etc.), TTS button.
4. Below card: 4 grade buttons — Again (red) / Hard (amber) / Good (green)
   / Easy (sky). Keyboard 1/2/3/4 maps to the same. Grade button is
   disabled until you flip.
5. Each grade:
   - Writes FSRS-updated fields to `vocabCards` for this row.
   - Increments `streakLog[today].cardsReviewed`.
   - Advances to next card. **Again** keeps the card in the same session
     (pushed to end of queue) so you re-see it within minutes.
6. Top strip shows `Card N · M left` and a running `again | hard | good |
   easy` tally for the session.
7. When queue empties: "Session complete" card with totals + "Build new
   queue" button.
8. Settings → daily new cards = 5; back to /flashcards → only 5 new cards
   appear (plus any reviews).

## /flashcards/stats

1. Six stat tiles: Total, New, Learning, Young, Mature, Relearning.
   Initial state after seed: Total=718, New=718, others=0.
2. Retention card shows `N%` based on lifetime lapses/reps.
3. Review heatmap: 13-week grid, today's column on the right. Cells turn
   green as you grade cards. Hover (desktop) shows tooltip with ISO date
   + count.
4. If deck has <718 cards (after partial reset), a "Top up the N5 deck"
   banner shows below to add the missing ones.

## /flashcards/browse

1. Search bar searches across Japanese, reading, romaji, meaning. Type
   "water" → only cards mentioning water appear.
2. Topic filter, Week filter, State filter all narrow results.
3. Results paginate at 50 — "Show more" reveals the next batch.
4. Each row: Japanese + reading + romaji on one line, meaning below,
   state/topic/week badges, TTS button on the right.

## Cross-cutting

- TTS works everywhere (front of card, back of card, browse row). Disabled
  on devices without `speechSynthesis`.
- Dark mode: heatmap colours adapt; grade buttons keep solid contrast.
- Settings → Export JSON now includes 718 vocabCards in the backup.
  Re-import on another device restores the full deck + SRS state.

## Offline (PWA prod)

`npm run build && npm start` then airplane mode:

- `/flashcards` still renders the queue from local Dexie.
- TTS still works (browser API, no network needed).
- Grading still persists locally; sync resumes when online (we have no
  sync, so this just means everything stays local — which is the whole
  design).

## Known limits / deferred

- The vocab list has 718 entries vs. the brief's "~800". The
  open-anki-jlpt-decks N5 set is the standard size; we can top up with
  Tanos-only extras later if needed.
- Topic detection is regex-based and rough — 403/718 cards are
  uncategorised (`null` topic). Phase 4 grammar work will revisit
  categorisation since lessons need topical groupings.
- No example sentences yet — the upstream CSV doesn't ship them. Phase 4
  may pull example sentences from a separate source.
