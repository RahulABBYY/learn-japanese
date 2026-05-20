import { GRAMMAR_N5, type GrammarQuestion } from "@/lib/data/grammar-n5";
import { HIRAGANA, KATAKANA, type KanaCharacter } from "@/lib/data/kana";
import type { KanaScript, VocabCard } from "@/lib/db/schema";
import { shuffled } from "@/lib/kana/scope";
import type { Question } from "./types";

// ---------- Grammar ----------

export function grammarQuestions(): Question[] {
  const out: Question[] = [];
  for (const g of GRAMMAR_N5) {
    for (const q of g.practice) {
      out.push(grammarToQuestion(g.id, q));
    }
  }
  return out;
}

function grammarToQuestion(grammarId: string, q: GrammarQuestion): Question {
  return {
    id: q.id,
    type: q.type,
    section: "grammar",
    prompt: q.prompt,
    correctAnswer: q.correctAnswer,
    options: q.options,
    explanation: q.explanation,
    sourceId: grammarId,
    tags: ["grammar", grammarId],
  };
}

// ---------- Vocab ----------

function pickDistinct<T>(arr: T[], n: number, equal: (a: T, b: T) => boolean): T[] {
  const out: T[] = [];
  for (const item of shuffled(arr)) {
    if (out.length >= n) break;
    if (!out.some((existing) => equal(existing, item))) out.push(item);
  }
  return out;
}

export function vocabMeaningQuestion(card: VocabCard, pool: VocabCard[]): Question {
  const distractors = pickDistinct(
    pool.filter((c) => c.id !== card.id),
    3,
    (a, b) => a.meaning === b.meaning,
  );
  const options = shuffled([card.meaning, ...distractors.map((d) => d.meaning)]);
  return {
    id: `vocab-meaning-${card.id}`,
    type: "mcq",
    section: "vocab",
    prompt: `What does “${card.japanese}” (${card.reading}) mean?`,
    correctAnswer: card.meaning,
    options,
    sourceId: String(card.id),
    tags: ["vocab", "meaning", ...(card.topic ? [card.topic] : [])],
  };
}

export function vocabReadingQuestion(card: VocabCard, pool: VocabCard[]): Question {
  // Only meaningful when expression has kanji that differs from reading.
  if (card.japanese === card.reading) return vocabMeaningQuestion(card, pool);
  const distractors = pickDistinct(
    pool.filter((c) => c.id !== card.id && c.reading !== card.reading),
    3,
    (a, b) => a.reading === b.reading,
  );
  const options = shuffled([card.reading, ...distractors.map((d) => d.reading)]);
  return {
    id: `vocab-reading-${card.id}`,
    type: "mcq",
    section: "vocab",
    prompt: `How is “${card.japanese}” read?`,
    correctAnswer: card.reading,
    options,
    sourceId: String(card.id),
    tags: ["vocab", "reading"],
  };
}

export function vocabFromEnglishQuestion(card: VocabCard, pool: VocabCard[]): Question {
  const distractors = pickDistinct(
    pool.filter((c) => c.id !== card.id),
    3,
    (a, b) => a.japanese === b.japanese,
  );
  const options = shuffled([card.japanese, ...distractors.map((d) => d.japanese)]);
  return {
    id: `vocab-english-${card.id}`,
    type: "mcq",
    section: "vocab",
    prompt: `Pick the Japanese for: “${card.meaning}”`,
    correctAnswer: card.japanese,
    options,
    sourceId: String(card.id),
    tags: ["vocab", "english"],
  };
}

// ---------- Kana ----------

function kanaCharFor(script?: KanaScript): KanaCharacter[] {
  if (script === "hiragana") return [...HIRAGANA].filter((k) => k.type === "base");
  if (script === "katakana") return [...KATAKANA].filter((k) => k.type === "base");
  return [...HIRAGANA, ...KATAKANA].filter((k) => k.type === "base");
}

export function kanaReadingQuestion(script?: KanaScript): Question {
  const pool = kanaCharFor(script);
  const pick = pool[Math.floor(Math.random() * pool.length)]!;
  const distractors = pickDistinct(
    pool.filter((k) => k.romaji !== pick.romaji),
    3,
    (a, b) => a.romaji === b.romaji,
  );
  const options = shuffled([pick.romaji, ...distractors.map((d) => d.romaji)]);
  return {
    id: `kana-${pick.script}-${pick.char}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type: "mcq",
    section: "kana",
    prompt: `What romaji is “${pick.char}”?`,
    correctAnswer: pick.romaji,
    options,
    tags: ["kana", pick.script],
  };
}

// ---------- Mock test composition ----------

export interface MockComposition {
  vocab: number;
  grammar: number;
  kana: number;
}

export function buildPracticeSet(opts: {
  vocab: VocabCard[];
  count: number;
  composition?: MockComposition;
}): Question[] {
  const { vocab, count, composition } = opts;
  const comp = composition ?? {
    vocab: Math.floor(count * 0.5),
    grammar: Math.floor(count * 0.3),
    kana: Math.max(1, count - Math.floor(count * 0.5) - Math.floor(count * 0.3)),
  };

  const result: Question[] = [];

  // Grammar — sample from the precomputed bank.
  const gramBank = shuffled(grammarQuestions());
  result.push(...gramBank.slice(0, comp.grammar));

  // Vocab — alternate between meaning, reading, and english→jp.
  if (vocab.length > 0) {
    const vocabPool = shuffled(vocab).slice(0, comp.vocab * 2);
    for (let i = 0; i < comp.vocab; i += 1) {
      const card = vocabPool[i % vocabPool.length]!;
      const r = i % 3;
      const q =
        r === 0
          ? vocabMeaningQuestion(card, vocab)
          : r === 1
            ? vocabReadingQuestion(card, vocab)
            : vocabFromEnglishQuestion(card, vocab);
      result.push(q);
    }
  }

  // Kana — generated on the fly.
  for (let i = 0; i < comp.kana; i += 1) {
    result.push(kanaReadingQuestion());
  }

  return shuffled(result);
}
