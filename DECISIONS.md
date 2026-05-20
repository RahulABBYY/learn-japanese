# DECISIONS

A running log of non-trivial design choices made while building this app.
Format: date + one-liner + why.

---

## 2026-05-20 — Phase 1 scaffold

### Next.js 16 instead of locked-in Next.js 15
`create-next-app@latest` ships Next.js 16.2.6 + React 19.2.4. The brief specified
Next 15 as the floor, but Next 16 is the current stable line, has Turbopack on
by default (which the brief wanted), and the App Router contracts we rely on
(layouts, pages, file-based metadata) are unchanged. The only Next 16 breaking
change that affects this project is fully-async `params`/`searchParams` — we
don't use either yet, and the page convention is identical for static routes.

### TypeScript `lib: ["dom", "dom.iterable", "esnext", "webworker"]`
Added `"webworker"` so `app/sw.ts` can reference `ServiceWorkerGlobalScope`
without a separate `tsconfig.sw.json`. Mixing DOM + WebWorker libs is generally
fine when `skipLibCheck: true` (default in Next scaffolds).

### shadcn/ui — primitives written manually, not via `npx shadcn init`
We install the Radix primitives directly (`@radix-ui/react-{slot,label,dialog,tabs}`)
and write the wrapper components in `components/ui/`. Rationale: the scaffold
process is interactive (would prompt for style choices, paths, base color), and
we want repeatable, reviewable diffs. The components match shadcn's New-York
variant minus the components we don't need yet.

### Tailwind v4 (came with the scaffold)
The scaffold gave us Tailwind v4 + `@tailwindcss/postcss`. We use it directly
with the modern `@theme inline` token mapping in `globals.css`, and the
`@custom-variant dark (&:where(.dark, .dark *))` line for class-based dark mode.

### Theme system: HSL CSS vars + `.dark` class
Standard shadcn pattern. The boot script in `components/shared/theme-script.tsx`
applies the class synchronously before paint to avoid a flash. `ThemeSync`
persists the user's choice to `localStorage` AND to IndexedDB settings, so the
boot script can read it without waiting on Dexie.

### Dexie schema (v1)
Five tables: `kanaProgress`, `vocabCards`, `quizAttempts`, `streakLog`,
`settings`. Settings is a singleton row keyed by `id = "singleton"`. FSRS
fields are flat columns on `vocabCards` (`due`, `stability`, `difficulty`,
`elapsedDays`, `scheduledDays`, `reps`, `lapses`, `state`, `lastReview`,
`learningSteps`) — `due` is stored as ms-since-epoch so Dexie can index it for
range queries.

### FSRS via `ts-fsrs` 5.4 with serialize/deserialize wrapper
`ts-fsrs` uses `Date` objects on its `Card` type, which IndexedDB can store but
not index efficiently. `lib/srs/fsrs.ts` exposes a `SerializedCard` (numbers
for `due`/`lastReview`) and translates at the boundary. This keeps Dexie
queries fast and JSON-serializable for export.

### Zod for runtime validation
Only the backup payload and settings record have Zod schemas right now
(`lib/db/schema.ts`). The vocab card schema will be added in Phase 3 when we
ingest the Tanos list and need to validate it before bulk insert.

### PWA: Serwist 9.5
Default-cache strategies from `@serwist/next/worker`. Serwist auto-registers
via `window.serwist.register()`. The SW is disabled in development
(`disable: process.env.NODE_ENV === 'development'`) so dev iteration is fast.
Production builds inject and bundle the SW at `public/sw.js`.

### Build uses `--webpack`, dev uses Turbopack
Next 16 defaults `next dev` and `next build` to Turbopack, but Serwist's
`@serwist/webpack-plugin` is webpack-only (Serwist's Turbopack support is
still experimental in `@serwist/turbopack`, which we don't use yet). So
`package.json`:
- `dev: next dev` — Turbopack (Serwist is disabled in dev anyway).
- `build: next build --webpack` — webpack, required by Serwist's SW bundler.

We also set an empty `turbopack: {}` in `next.config.ts` to silence Next 16's
"webpack config detected but Turbopack is default" warning that Serwist's
config injection triggers in dev.

### Icons: SVG only for now
`app/icon.svg` and `app/apple-icon.svg` use Next's file-based metadata
convention. The manifest references only the SVG (Chrome/Android supports it;
iOS reads `apple-touch-icon` directly from the head Next generates). PNG
fallbacks at 192/512 can be added later if Android maskable behavior demands
it.

### Navigation
- Mobile (<768px): bottom tab bar with 5 items + top bar with logo + settings
  cog.
- Desktop (≥768px): persistent left rail (60-unit wide) with same 5 items plus
  a Settings entry pinned at the bottom.
- Both use `usePathname()` and a small `isActive` helper to highlight.

### What's deferred to Phase 2+
- All learning content (kana tables, vocab deck, grammar, phrases, quizzes)
- All real Dexie data — Phase 1 only seeds settings on first load.
- Stroke-order SVGs — will source KanjiVG in Phase 2.
- Vocab deck — Tanos N5 CSV ingest in Phase 3.

---

## 2026-05-20 — Phase 2 Kana

### Stroke-order SVGs from KanjiVG, bundled offline
We download all 150 kana code points (hiragana + katakana including
ゃゅょャュョっッ) once via `scripts/fetch-kana-svgs.mjs` into
`public/stroke-svgs/kana/<5-hex-code>.svg`. KanjiVG is CC BY-SA 3.0 and we
ship attribution in `public/stroke-svgs/kana/LICENSE.txt`. The script is
idempotent (skips existing files) and politely concurrency-limited.

We chose to bundle rather than hot-fetch because the PWA must work offline,
and ~150 small SVGs add ~200KB to the build — acceptable.

### Stroke numbers toggle, not always-on
KanjiVG's StrokeNumbers group is normally invisible. We inject a small
inline style at fetch time to either hide it (default) or make it visible
in 8px gray. This is a string-replace in `transformSvg()` rather than
DOM-walking — fast enough and survives minification.

### Component remount pattern for `react-hooks/set-state-in-effect`
Next 16 ships a strict React-hooks rule that disallows calling `setState`
synchronously inside `useEffect`. Our drills need to reset state when the
kana scope (script + dakuten/youon toggles) changes. Rather than rely on
in-effect resets, the parent passes a derived `key` to the session
sub-component so it remounts cleanly on scope change:

```tsx
<RecognizeSession key={`${script}-${incDak}-${incYouon}`} pool={pool} />
```

Same pattern in `WritePractice` and `StrokeSvg`. This is cleaner than
fighting the lint rule with disables.

### Youon: composed in data, composed in display
Youon combos (e.g. きゃ) don't have a Unicode codepoint of their own — they
are two characters. Our data marks them as `type: "youon"` with `baseChar`
+ `smallChar` set. The stroke-order modal shows two SVG panels side-by-side
(base + small). The Write screen falls back to the base char's SVG for
now (composite display deferred to Phase 4 polish).

### Per-character progress in Dexie, heatmap is derived
Every drill answer writes a row in `kanaProgress` (or increments the
existing one) — `{ kana, script, attempts, correct, lastSeenAt }`. The
Table view subscribes via `useLiveQuery` and tints each cell using a
6-bucket palette from `lib/kana/progress.ts:accuracyClass()`. No
separate "heatmap page" — it's inline on the gojuuon grid where the user
already is.

### TTS reused via a small button component
`components/kana/tts-button.tsx` wraps the `lib/tts/speech.ts` `speak()`
call with the user's voice + rate from settings store. Used everywhere a
kana is on screen (table, modal, drills). Disabled (40% opacity) on
devices without `speechSynthesis`.

---

## 2026-05-20 — Phase 3 Vocabulary + SRS

### Vocab source: open-anki-jlpt-decks (MIT)
After a few API/raw GitHub fetch attempts failed in-sandbox, the user
manually cloned `jamsinclair/open-anki-jlpt-decks` to
`C:/Personal/vibe/Japanese/jlpt/`. We ingest `src/n5.csv` (718 entries)
via `scripts/build-vocab-deck.mjs`, which:

1. Parses CSV (mini-RFC-4180 implementation — quotes, embedded commas).
2. Converts kana `reading` → ASCII `romaji` with a small mapping table +
   sokuon (っ) doubling + small-ya/yu/yo combining (kya, sha, ja, etc.).
3. Tags each card with a `topic` via a regex lookup
   (family/food/time/colour/travel/…) — coarse but enough for filters.
4. Distributes cards across 20 study weeks evenly.
5. Emits `lib/data/vocab-n5.ts` (typed `SeedVocab[]`).

The upstream CSV is MIT-licensed; attribution is in the generated file's
header. 403 of 718 cards land in topic=`null` because their meaning
doesn't match any regex — acceptable for now since topic is only used in
the Browse filter.

### Why we built ROM instead of pulling a pre-romanised dataset
Most public N5 datasets ship kana readings, not romaji. Writing a small
kana→romaji function in the build script avoided introducing a runtime
dep (like `wanakana` ~20KB) and gave us deterministic romaji
identical to what the user types.

### FSRS state stored flat on VocabCard
The Dexie row carries the SRS fields (`due`, `stability`,
`difficulty`, `state`, `reps`, `lapses`, `learningSteps`) inline rather
than in a sub-object. This lets us index `due` for range queries and
keeps the JSON export self-contained. The `due` is stored as
ms-since-epoch (number) and serialised through `lib/srs/fsrs.ts`'s
`serialize` / `deserialize` bridge so ts-fsrs (which uses `Date`) doesn't
leak Date objects into IndexedDB.

### Queue: reviews first, then drip-feed new cards
`lib/srs/queue.ts:buildDueQueue()` queries
`vocabCards.where("due").belowOrEqual(now).and(state !== New)` for
reviews, then `state === New` for new cards. Caps from settings:
`dailyNewCards` (default 10) and `dailyReviewCap` (default 200). Reviews
come first because they're more time-sensitive. After an Again grade in
the learning state, the card stays due within minutes — the session
loop pushes the updated card to the end of the queue so the user
re-encounters it before the session ends, mimicking Anki's "learning
steps" flow.

### Card UI: simple flip, keyboard 1-4
Front shows just the Japanese expression (large + TTS). Tapping (or
Space) flips to the back which shows reading, romaji, meaning, badges
(topic / week / state), and TTS again. Four grade buttons map to FSRS's
Again / Hard / Good / Easy. Keyboard 1-4 also grade — feels good on
desktop, doesn't hurt on mobile (the buttons are large enough).

### Heatmap derived from streakLog rows
Every applied grade increments today's row in `streakLog`. The Stats
heatmap renders a 13-week × 7-day grid with 5 green intensity buckets
(0 / <10 / <30 / <60 / ≥60 reviews). The Home dashboard's streak counter
keeps the same data source.

### Browse filters + search
A single page that loads the whole deck into memory (~718 rows × small
struct = <300KB) and filters in JS. Search hits Japanese / reading /
romaji / meaning combined. Topic + Week + State dropdowns narrow
further. Pagination at 50 rows with a "Show more" button — kept simple
to avoid a virtualisation library for the small deck size.

---

## 2026-05-20 — Phase 4 Grammar + Quiz engine

### Grammar as typed TS, not MDX
The brief mentioned MDX. We use plain TS data instead — each grammar
point is a `GrammarPoint` object with `examples` and `practice` arrays.
Rationale:

- No build-pipeline overhead for MDX (configurator-free Tailwind v4 +
  Next 16 is already a moving target).
- Practice questions need to be importable as data into the quiz engine
  — MDX would require either parsing custom JSX or duplicating questions
  in a separate file.
- Newline-preserved text rendering (`whitespace-pre-line`) covers the
  multi-paragraph explanations cleanly.

Trade-off: lessons can't embed arbitrary JSX. For N5, all we need is
text + examples + practice, so we don't.

### 10 grammar points hand-authored
`lib/data/grammar-n5.ts` ships 10 core N5 points (です, ます, は, が, を,
に, で, て-form, たい, から/まで). Each point has 3-5 examples in the
4-line standard format and 5 practice questions (mix of MCQ + fill-in).
Adding more is a pure data append — no UI changes required.

### One QuizRunner, four entry points
`components/quiz/quiz-runner.tsx` is the only stateful runner. Each
entry point (lesson practice, /quiz/practice, /quiz/mock, /quiz/review)
builds its own question array via `lib/quiz/generators.ts` and passes it
in with a `sessionKey`. The runner remounts cleanly when sessionKey
changes (via React `key`).

### React-hooks/purity + react-hooks/refs strictness
Next 16's eslint config enables React 19's strict purity rule. Two
patterns triggered it:

1. `Date.now()` called inline in JSX — fixed by capturing it in state
   the moment the user clicks Start, not on every render.
2. `Date.now()` inside `submit` defined inline in the component body —
   the lint can't tell that submit only runs on click. Fixed by wrapping
   submit in `useCallback` AND moving the timestamp computation inside
   the `setState` callback (so the impure call lives inside a function
   the rule already treats as deferred).

### Question generators are stateless functions
`grammarQuestions()` reads from the static `GRAMMAR_N5` array — same
shape every call. `vocabMeaningQuestion(card, pool)` generates an MCQ
with 3 distractors picked at random from the pool. `kanaReadingQuestion`
generates one on the fly. `buildPracticeSet` composes a set with a
declared composition (default: 50% vocab, 30% grammar, 20% kana).

### Weak points = recent wrong answers
Rather than a separate "weak deck" table, `recentWrongAnswers()` reads
the last 20 quizAttempts rows and surfaces unique wrong prompts. Cheap
and avoids data duplication. The same answer key matches across
attempts, so dedup is straightforward.

---

## 2026-05-20 — Phase 5 Travel phrases + polish

### Phrases as typed TS, scenarios as a sibling table
`lib/data/phrases.ts` exports two arrays: `SCENARIOS` (id + title +
blurb + paragraph of cultural notes) and `PHRASES` (id + JP + reading +
romaji + English + optional phrase-level note + scenarioId). The "All"
filter renders one section per scenario; specific filters render that
scenario's cultural notes as a card above the list. Hand-authored from
research, not scraped — keeps the cultural notes accurate.

### Favorites in localStorage, not Dexie
A new Dexie table just for favorites felt heavy. The favorite list is a
small string[] of phrase ids, persisted via Zustand's `persist` middleware
to `localStorage` under `nihongo-phrases-favorites`. Survives reloads,
cleared by Settings → Reset all data only if I add a step to also clear
this key (intentionally not done — phrase favorites are device-level
preference, not learning data).

### PWA offline polish — relying on Serwist defaultCache
Serwist's `defaultCache` from `@serwist/next/worker` already covers:

- Document requests via NetworkFirst (caches HTML responses after first
  visit; serves them offline thereafter).
- Static assets (JS / CSS / fonts / images) via StaleWhileRevalidate or
  CacheFirst.

All our pages are SSG-prerendered, so visiting each route once primes
the cache and they're fully available offline. We didn't add custom
runtime caching — defaults are exactly what we need.

### `useLiveQuery` typing: drop the SSR guard
Initially I wrote query functions like:
```ts
useLiveQuery(async () => {
  if (typeof window === "undefined") return null;
  return getDb().vocabCards.toArray();
}, []);
```

Useless: `useLiveQuery` is internally effect-based, so it only ever runs
client-side. The null-return path only confused TS narrowing (giving us
`T | null | undefined`). Dropped the guard — now the queries return
`T | undefined`, which is cleaner and matches every other dexie-react
example.
