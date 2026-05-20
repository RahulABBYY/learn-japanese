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
