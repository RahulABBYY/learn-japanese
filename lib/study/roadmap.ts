import { todayIso, TOTAL_PREP_DAYS } from "@/lib/date";
import { GRAMMAR_BY_ID } from "@/lib/data/grammar-n5";
import { getDb } from "@/lib/db/schema";

const LESSON_SEQUENCE = [
  "wa",
  "desu",
  "masu",
  "wo",
  "ni",
  "de",
  "ga",
  "te-form",
  "tai",
  "kara-made",
  "counters",
] as const;

const KANA_BLOCKS = [
  "Hiragana vowels",
  "Hiragana k-row",
  "Hiragana s-row",
  "Hiragana t-row",
  "Hiragana n-row",
  "Hiragana h-row",
  "Hiragana m/y/r rows",
  "Hiragana w + n",
  "Katakana vowels",
  "Katakana k-row",
  "Katakana s-row",
  "Katakana t-row",
  "Katakana n-row",
  "Katakana h-row",
  "Katakana m/y/r rows",
  "Katakana w + n",
  "Dakuten set",
  "Handakuten + youon",
] as const;

const LISTENING_ROTATION = [
  "station timing",
  "konbini checkout",
  "ryokan check-in",
  "restaurant order",
  "weather forecast",
  "lost-wallet help",
] as const;

const READING_ROTATION = [
  "short email",
  "menu board",
  "train sign",
  "weather card",
  "notice board",
  "travel receipt",
] as const;

const PHRASE_ROTATION = [
  "arrival",
  "JR / Shinkansen",
  "hotel",
  "restaurant",
  "taxi",
  "temple etiquette",
] as const;

export interface DailyTask {
  id: string;
  title: string;
  blurb: string;
  href: string;
  badge: string;
}

export interface DailyPlan {
  day: number;
  week: number;
  phase: string;
  headline: string;
  focus: string;
  tasks: DailyTask[];
}

function clampDay(day: number): number {
  if (!Number.isFinite(day)) return 1;
  return Math.min(TOTAL_PREP_DAYS, Math.max(1, Math.floor(day)));
}

function lessonForWeek(week: number) {
  if (week > LESSON_SEQUENCE.length) return null;
  const id = LESSON_SEQUENCE[Math.min(Math.max(week - 1, 0), LESSON_SEQUENCE.length - 1)];
  return GRAMMAR_BY_ID.get(id) ?? null;
}

function phaseForWeek(week: number): string {
  if (week <= LESSON_SEQUENCE.length) return "Build the base";
  if (week <= 18) return "Comprehension ramp";
  return "Exam polish";
}

export function unlockedGrammarIdsForDay(day: number): string[] {
  const week = Math.ceil(clampDay(day) / 7);
  const unlocked = Math.min(week, LESSON_SEQUENCE.length);
  return [...LESSON_SEQUENCE.slice(0, unlocked)];
}

export function buildDailyPlan(opts: {
  day: number;
  dailyNewCards: number;
}): DailyPlan {
  const day = clampDay(opts.day);
  const week = Math.ceil(day / 7);
  const weekday = (day - 1) % 7;
  const lesson = lessonForWeek(week);
  const kanaFocus = KANA_BLOCKS[(day - 1) % KANA_BLOCKS.length]!;
  const listeningFocus = LISTENING_ROTATION[(day - 1) % LISTENING_ROTATION.length]!;
  const readingFocus = READING_ROTATION[(day - 1) % READING_ROTATION.length]!;
  const phraseFocus = PHRASE_ROTATION[(day - 1) % PHRASE_ROTATION.length]!;
  const vocabGoal = Math.max(5, opts.dailyNewCards);

  const lessonTask: DailyTask = lesson
    ? {
        id: `lesson-${lesson.id}`,
        title: weekday === 0 ? lesson.title : `Practice ${lesson.title}`,
        blurb:
          weekday === 0
            ? `Read the lesson and do the first pass on ${lesson.pattern}.`
            : `Reinforce ${lesson.summary.toLowerCase()}`,
        href: weekday === 0 ? `/quiz/grammar/${lesson.id}` : "/quiz/practice",
        badge: weekday === 0 ? "Lesson" : "Practice",
      }
    : {
        id: `review-${week}`,
        title: "Grammar review loop",
        blurb: "Revisit past lessons and clean up anything that still feels fuzzy.",
        href: "/quiz/review",
        badge: "Review",
      };

  const coreVocabTask: DailyTask = {
    id: `vocab-${day}`,
    title: `${vocabGoal} new vocab + due reviews`,
    blurb: "Keep the FSRS queue warm so each new week has enough words in play.",
    href: "/flashcards",
    badge: "Vocab",
  };

  const matrix: DailyTask[][] = [
    [
      lessonTask,
      coreVocabTask,
      {
        id: `kana-${day}`,
        title: kanaFocus,
        blurb: "Stroke order first, then one speed pass.",
        href: "/kana",
        badge: "Kana",
      },
    ],
    [
      lessonTask,
      coreVocabTask,
      {
        id: `listening-${day}`,
        title: `Listening drill: ${listeningFocus}`,
        blurb: "Play the clip, answer the MCQ, then tag anything that felt shaky.",
        href: "/quiz/listening",
        badge: "Listening",
      },
    ],
    [
      coreVocabTask,
      {
        id: `sentence-${day}`,
        title: "Sentence mining reps",
        blurb: "Flip through vocab in-context using only grammar you've already unlocked.",
        href: "/flashcards",
        badge: "Mining",
      },
      {
        id: `shadowing-${day}`,
        title: `Shadowing: ${phraseFocus}`,
        blurb: "Run slow TTS, then record yourself and compare back-to-back.",
        href: "/phrases",
        badge: "Shadow",
      },
    ],
    [
      lessonTask,
      coreVocabTask,
      {
        id: `reading-${day}`,
        title: `Reading passage: ${readingFocus}`,
        blurb: "Short N5 text plus comprehension check.",
        href: "/quiz/reading",
        badge: "Reading",
      },
    ],
    [
      coreVocabTask,
      {
        id: `trip-${day}`,
        title: `Trip-mode phrases: ${phraseFocus}`,
        blurb: "Pin the phrases you'll need next and rehearse them with one-tap TTS.",
        href: "/phrases",
        badge: "Trip mode",
      },
      {
        id: `listen-replay-${day}`,
        title: "Replay one listening set",
        blurb: "Run it once at normal speed and once slower for clean comprehension.",
        href: "/quiz/listening",
        badge: "Replay",
      },
    ],
    [
      {
        id: `mixed-${day}`,
        title: "Mixed quiz set",
        blurb: "10 quick questions across vocab, grammar, and kana.",
        href: "/quiz/practice",
        badge: "Quiz",
      },
      {
        id: `weak-${day}`,
        title: "Weak points cleanup",
        blurb: "Skim misses, journal a shaky spot, and close one loop before bed.",
        href: "/quiz/review",
        badge: "Review",
      },
      coreVocabTask,
    ],
    [
      {
        id: `recovery-${day}`,
        title: "Recovery stack",
        blurb: "Clear due cards, finish one unfinished block, and leave tomorrow lighter.",
        href: "/",
        badge: "Reset",
      },
      {
        id: `journal-${day}`,
        title: "Journal one mistake",
        blurb: "Log a wrong answer or a shaky moment so it surfaces again later.",
        href: "/quiz/review",
        badge: "Journal",
      },
      {
        id: `backup-${day}`,
        title: "Export backup",
        blurb: "Cheap insurance against Safari deciding to wipe your progress.",
        href: "/settings",
        badge: "Backup",
      },
    ],
  ];

  return {
    day,
    week,
    phase: phaseForWeek(week),
    headline: `Day ${day} of ${TOTAL_PREP_DAYS}`,
    focus: lesson
      ? `Week ${week} focus: ${lesson.title}`
      : `Week ${week} focus: timed practice and travel-ready recall`,
    tasks: matrix[weekday]!,
  };
}

export async function getTaskCompletionMap(date = todayIso()): Promise<Map<string, number>> {
  const rows = await getDb().dailyTaskProgress.where("date").equals(date).toArray();
  return new Map(rows.map((row) => [row.taskId, row.completedAt]));
}

export async function toggleDailyTask(task: DailyTask, opts?: { date?: string; day?: number }) {
  const date = opts?.date ?? todayIso();
  const day = opts?.day ?? 1;
  const db = getDb();
  const existing = await db.dailyTaskProgress.where("[date+taskId]").equals([date, task.id]).first();
  if (existing) {
    await db.dailyTaskProgress.delete(existing.id!);
    return false;
  }
  await db.dailyTaskProgress.add({
    date,
    taskId: task.id,
    dayNumber: day,
    title: task.title,
    href: task.href,
    completedAt: Date.now(),
  });
  return true;
}
