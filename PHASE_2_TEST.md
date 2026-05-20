# Phase 2 — Test Plan

Phase 2 ships full Hiragana + Katakana support: a colour-coded gojuuon
table, a 4-option recognition drill, stroke-order writing practice, and a
timed speed drill. Stroke-order SVGs are sourced from KanjiVG (CC BY-SA 3.0)
and bundled in `public/stroke-svgs/kana/`.

## /kana — Table

1. Navigate to `/kana`. Confirm 4 tabs at the top: Table / Recognize /
   Write / Speed.
2. Below tabs, two big buttons: **Hiragana あ** and **Katakana ア**.
   Selection persists in `localStorage` (`nihongo-kana-prefs`) — reload
   and confirm it sticks.
3. Hiragana selected:
   - Base section: 46 kana arranged in a grid of 5 cols (mobile) / 7
     cols (desktop). Each cell shows kana + romaji; hover → TTS button
     appears in the corner.
   - Tap a cell → modal opens with stroke-order SVG + romaji + script +
     Play button. Tap "Hide stroke numbers" toggle works.
   - Modal close X or Esc dismisses.
4. Scroll down — Dakuten (20), Handakuten (5), Youon (33) sections each
   show the right count. Youon cells show 2-char combos like **きゃ**;
   tapping opens the modal with TWO stroke-order panels (base + small).
5. Switch to Katakana → 46 base / 20 dakuten / 5 handakuten / 33 youon.
6. After running the Recognize drill, return to this view: cells you
   answered should be coloured per the legend (rose / amber / lime /
   emerald, with the `correct/attempts` badge in the bottom-left).

## /kana/recognize — Recognition drill

1. Pick Hiragana, untoggle Dakuten + Youon. Pool: 46.
2. A random kana renders large. Four romaji buttons below.
3. Tap correct → green flash + "Right" status, advances in ~0.5s.
4. Tap wrong → red flash + "Was &lt;romaji&gt;" status, advances in
   ~0.9s.
5. Counters update: Score n/m, Streak.
6. Toggle Dakuten on → pool grows to 71. New prompts include voiced
   kana.
7. Toggle Youon on → pool grows to 104.
8. Reset button (top-right of card) zeros score + streak and re-trials.
9. Switch script → session resets (component is keyed on
   script+toggles).

## /kana/write — Writing practice

1. A prompt kana renders large; right column shows a "Tap to reveal"
   placeholder.
2. Trace on paper, tap reveal → KanjiVG stroke-order SVG renders with
   numbered strokes.
3. "Show / Hide numbers" toggle below the SVG works.
4. **Missed** and **Got it** buttons advance and record per-char.
5. For Youon prompts: reveal currently shows the base char's SVG
   (small ゃゅょ are rendered in the table modal but not the
   write screen — known limitation noted in DECISIONS.md).

## /kana/speed — Speed drill

1. Idle screen: duration picker 30s / 60s / 90s + Start button shows
   pool size.
2. Start → top-of-card timer counts down (digit + progress bar). Prompt
   + 4 romaji buttons. Each answer immediately advances.
3. At 0s, drill ends. Score card: Correct / Wrong / Per-minute rate +
   list of missed kana with their romaji.
4. **Again** restarts with same duration; **Done** returns to idle.

## Cross-cutting

- TTS buttons throughout work after the first interaction (iOS Safari
  lazy-loads voices). On devices with no `ja-JP` voice the buttons are
  disabled.
- Dark mode: open `/kana` after toggling Theme = Dark in Settings.
  Stroke-order SVGs invert path colour to near-white via CSS
  (`[&_path]:dark:!stroke-zinc-100`).
- Heatmap colours work in both light and dark modes (Tailwind
  `bg-rose-100 dark:bg-rose-950/40` etc.).

## Offline (PWA prod build)

`npm run build && npm start` then go offline:

- `/kana/*` routes still render.
- Stroke-order SVGs still load (Serwist's defaultCache stores static
  assets).
- TTS still works (it's a browser API, no network needed).

## Known deferred to later phases

- The `Both scripts` mixed-mode drilling option (Phase 4 will likely
  add this for true mock-exam realism).
- Writing-practice composite stroke order for youon (the modal does
  show it; the write screen only shows the base char).
