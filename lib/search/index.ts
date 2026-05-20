import { GRAMMAR_N5 } from "@/lib/data/grammar-n5";
import { HIRAGANA, KATAKANA } from "@/lib/data/kana";
import { PHRASES, SCENARIOS } from "@/lib/data/phrases";
import type { VocabCard } from "@/lib/db/schema";

export type SearchEntryKind = "kana" | "vocab" | "grammar" | "phrase";

export interface SearchEntry {
  id: string;
  kind: SearchEntryKind;
  title: string;
  subtitle: string;
  href: string;
  keywords: string[];
}

function norm(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function buildSearchEntries(vocabCards: VocabCard[]): SearchEntry[] {
  const kanaEntries = [...HIRAGANA, ...KATAKANA].map((kana) => ({
    id: `kana-${kana.script}-${kana.char}`,
    kind: "kana" as const,
    title: `${kana.char} · ${kana.romaji}`,
    subtitle: `${kana.script} · ${kana.type}`,
    href: `/kana?q=${encodeURIComponent(kana.char)}`,
    keywords: [kana.char, kana.romaji, kana.script, kana.type],
  }));

  const vocabEntries = vocabCards.map((card) => ({
    id: `vocab-${card.id ?? `${card.japanese}-${card.reading}`}`,
    kind: "vocab" as const,
    title: `${card.japanese} · ${card.reading}`,
    subtitle: card.meaning,
    href: `/flashcards/browse?q=${encodeURIComponent(card.japanese)}`,
    keywords: [card.japanese, card.reading, card.romaji, card.meaning, ...(card.tags ?? [])],
  }));

  const grammarEntries = GRAMMAR_N5.map((grammar) => ({
    id: `grammar-${grammar.id}`,
    kind: "grammar" as const,
    title: grammar.title,
    subtitle: grammar.summary,
    href: `/quiz/grammar/${grammar.id}`,
    keywords: [grammar.title, grammar.pattern, grammar.summary, ...grammar.tags],
  }));

  const scenarioMap = new Map(SCENARIOS.map((scenario) => [scenario.id, scenario.title]));
  const phraseEntries = PHRASES.map((phrase) => ({
    id: `phrase-${phrase.id}`,
    kind: "phrase" as const,
    title: phrase.jp,
    subtitle: `${phrase.english} · ${scenarioMap.get(phrase.scenarioId) ?? "Phrase"}`,
    href: `/phrases?q=${encodeURIComponent(phrase.jp)}`,
    keywords: [phrase.jp, phrase.reading ?? "", phrase.romaji, phrase.english, phrase.note ?? ""],
  }));

  return [...kanaEntries, ...vocabEntries, ...grammarEntries, ...phraseEntries];
}

export function searchEntries(entries: SearchEntry[], query: string, limit = 16): SearchEntry[] {
  const needle = norm(query);
  if (!needle) {
    return [
      ...entries.filter((entry) => entry.kind === "grammar").slice(0, 4),
      ...entries.filter((entry) => entry.kind === "vocab").slice(0, 6),
      ...entries.filter((entry) => entry.kind === "phrase").slice(0, 4),
      ...entries.filter((entry) => entry.kind === "kana").slice(0, 4),
    ].slice(0, limit);
  }

  return entries
    .map((entry) => {
      const haystack = norm(`${entry.title} ${entry.subtitle} ${entry.keywords.join(" ")}`);
      const index = haystack.indexOf(needle);
      const bonus = entry.title.toLowerCase().startsWith(query.toLowerCase()) ? -2 : 0;
      return { entry, score: index === -1 ? Number.POSITIVE_INFINITY : index + bonus };
    })
    .filter((item) => Number.isFinite(item.score))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((item) => item.entry);
}
