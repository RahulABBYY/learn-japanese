# Phase 4 — Test Plan

Phase 4 ships grammar lessons + a quiz engine with MCQ and fill-in
question types, a 30-minute mock test, and a weak-points review.

## /quiz — Lessons tab

1. Navigate to `/quiz`. Tab bar: Lessons / Practice / Mock / Weak points.
2. Lessons grid lists 10 core N5 grammar points:
   `desu`, `masu`, `wa`, `ga`, `wo`, `ni`, `de`, `te-form`, `tai`,
   `kara-made`. Each card shows: title, pattern, summary, tags, and
   counts (examples / practice).
3. Tap any lesson → lesson detail page.

## /quiz/grammar/[id] — Lesson detail

1. Header: title + pattern badge + summary.
2. **Explanation** card: multi-line text (newlines preserved).
3. **Examples** card: 3-5 examples in the standard 4-line format
   (Japanese / Romaji / English / Grammar note).
4. **Practice** section: 5 questions inline using the QuizRunner.
   - Mix of MCQ (4 options) and fill-in (text input).
   - Pick / type → immediate feedback (green for correct, red for wrong,
     with the correct answer + explanation revealed).
   - Next button advances. Finish on last → results card with sectional
     score and missed list.
5. Back link "All lessons" returns to /quiz.

## /quiz/practice

1. Idle card: pick Focus (mixed / grammar / vocab / kana) + Questions
   (5 / 10 / 15 / 20) → Start.
2. If vocab deck is empty and Focus includes vocab, a yellow warning
   shows; Start still works but skips vocab questions.
3. Runner cycles through questions. Score logged to `quizAttempts`.
4. Result screen: by-section score breakdown + missed-list at bottom.

## /quiz/mock — N5 Mock test

1. Idle card explains: 30 questions, 30 minutes, composition
   (15 vocab / 10 grammar / 5 kana).
2. If vocab deck has <30 cards, a yellow warning suggests seeding.
3. Start → timer counts down top-right (mm:ss). Each question shows
   `N / 30`.
4. At 0:00 the test auto-finishes and shows results.
5. End-of-test card: total + per-section breakdown.

## /quiz/review — Weak points

1. After running any quiz with misses, navigate here.
2. List shows up to 50 unique wrong-answer prompts, most recent first.
3. Each card: prompt, your answer (red badge), correct answer (green
   badge), timestamp.
4. Re-running practice/mock will surface new misses here.

## Cross-cutting

- All quiz attempts log to `quizAttempts`. Settings → Export JSON now
  includes them.
- Lessons are SSG (pre-rendered at build time) — no network needed for
  any lesson page.
- Dark mode: feedback colours adapt.
- Keyboard: in MCQ, tap; in fill-in, type then Enter.

## Known limits / deferred

- 10 grammar points (the absolute essentials). The remaining ~17 N5
  points (counters, ある/いる, comparison, でしょう, ましょう, ながら,
  たり, etc.) can be appended to `lib/data/grammar-n5.ts` without code
  changes. Stub-and-fill, not engine work.
- No reorder question type yet — engine is wired for it but no bank
  produces them.
- No reading-comprehension passages yet.
- Mock test does not yet split into separate "Vocab section / Grammar
  section" the way the real JLPT N5 does; questions are interleaved.
- "Re-run only weak points" mode is not implemented — Phase 5 can wire
  this up by piping `recentWrongAnswers` back into the runner.
