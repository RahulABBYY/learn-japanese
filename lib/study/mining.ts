import type { VocabCard } from "@/lib/db/schema";

const GODAN_MASU_MAP: Record<string, string> = {
  "う": "います",
  "く": "きます",
  "ぐ": "ぎます",
  "す": "します",
  "つ": "ちます",
  "ぬ": "にます",
  "ぶ": "びます",
  "む": "みます",
  "る": "ります",
};

export interface MinedSentence {
  jp: string;
  reading: string;
  english: string;
  grammarIds: string[];
}

function stripToPrefix(meaning: string): string {
  return meaning.replace(/^to\s+/i, "").split(",")[0]!.trim();
}

function isLikelyVerb(card: VocabCard): boolean {
  return /^to\s+/i.test(card.meaning) || card.japanese.endsWith("する") || card.reading.endsWith("する");
}

function isLikelyIAdjective(card: VocabCard): boolean {
  if (isLikelyVerb(card)) return false;
  return card.japanese.endsWith("い") || card.reading.endsWith("い");
}

function toMasu(text: string, reading: string) {
  if (text.endsWith("する")) {
    return { jp: `${text.slice(0, -2)}します`, reading: `${reading.slice(0, -2)}します` };
  }
  if (text === "来る" || reading === "くる") {
    return { jp: "来ます", reading: "きます" };
  }
  if (text.endsWith("る")) {
    const ichidan = reading.endsWith("いる") || reading.endsWith("える");
    if (ichidan) {
      return { jp: `${text.slice(0, -1)}ます`, reading: `${reading.slice(0, -1)}ます` };
    }
  }
  const last = text.slice(-1);
  const lastReading = reading.slice(-1);
  const mapped = GODAN_MASU_MAP[last];
  const mappedReading = GODAN_MASU_MAP[lastReading];
  if (mapped && mappedReading) {
    return {
      jp: `${text.slice(0, -1)}${mapped}`,
      reading: `${reading.slice(0, -1)}${mappedReading}`,
    };
  }
  return null;
}

export function buildMinedSentence(card: VocabCard, unlockedGrammar: string[]): MinedSentence | null {
  const unlocked = new Set(unlockedGrammar);
  if (isLikelyVerb(card) && unlocked.has("masu")) {
    const masu = toMasu(card.japanese, card.reading);
    if (!masu) return null;
    return {
      jp: `わたしは まいにち ${masu.jp}。`,
      reading: `わたしは まいにち ${masu.reading}。`,
      english: `I ${stripToPrefix(card.meaning)} every day.`,
      grammarIds: ["wa", "masu"],
    };
  }

  if (isLikelyIAdjective(card) && unlocked.has("desu")) {
    return {
      jp: `この へやは ${card.japanese} です。`,
      reading: `この へやは ${card.reading} です。`,
      english: `This room is ${stripToPrefix(card.meaning)}.`,
      grammarIds: ["wa", "desu"],
    };
  }

  if (unlocked.has("desu")) {
    return {
      jp: `これは ${card.japanese} です。`,
      reading: `これは ${card.reading} です。`,
      english: `This is ${stripToPrefix(card.meaning)}.`,
      grammarIds: ["wa", "desu"],
    };
  }

  return null;
}
