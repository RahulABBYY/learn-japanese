// Full Hiragana + Katakana data set for JLPT N5.
// `codepoint` is the lower-case hex Unicode code point used to look up the
// KanjiVG stroke-order SVG in /public/stroke-svgs/kana/<codepoint>.svg.
// Youon combos do not have a single code point — their SVG is composed at
// display time from baseChar + smallChar.

import type { KanaScript } from "@/lib/db/schema";

export type KanaRow =
  | "vowel"
  | "k"
  | "s"
  | "t"
  | "n"
  | "h"
  | "m"
  | "y"
  | "r"
  | "w"
  | "n-final"
  | "g"
  | "z"
  | "d"
  | "b"
  | "p";

export type KanaType = "base" | "dakuten" | "handakuten" | "youon";

export interface KanaCharacter {
  char: string;
  romaji: string;
  script: KanaScript;
  type: KanaType;
  row: KanaRow;
  codepoint?: string;
  baseChar?: string;
  smallChar?: string;
}

function hex(ch: string): string {
  return ch.codePointAt(0)!.toString(16).padStart(5, "0");
}

function base(char: string, romaji: string, script: KanaScript, row: KanaRow): KanaCharacter {
  return { char, romaji, script, type: "base", row, codepoint: hex(char) };
}

function dakuten(char: string, romaji: string, script: KanaScript, row: KanaRow): KanaCharacter {
  return { char, romaji, script, type: "dakuten", row, codepoint: hex(char) };
}

function handakuten(char: string, romaji: string, script: KanaScript, row: KanaRow): KanaCharacter {
  return { char, romaji, script, type: "handakuten", row, codepoint: hex(char) };
}

function youon(
  baseChar: string,
  smallChar: string,
  romaji: string,
  script: KanaScript,
  row: KanaRow,
): KanaCharacter {
  return {
    char: baseChar + smallChar,
    romaji,
    script,
    type: "youon",
    row,
    baseChar,
    smallChar,
  };
}

// ---------- Hiragana ----------

const HIRAGANA_BASE: KanaCharacter[] = [
  base("あ", "a", "hiragana", "vowel"),
  base("い", "i", "hiragana", "vowel"),
  base("う", "u", "hiragana", "vowel"),
  base("え", "e", "hiragana", "vowel"),
  base("お", "o", "hiragana", "vowel"),

  base("か", "ka", "hiragana", "k"),
  base("き", "ki", "hiragana", "k"),
  base("く", "ku", "hiragana", "k"),
  base("け", "ke", "hiragana", "k"),
  base("こ", "ko", "hiragana", "k"),

  base("さ", "sa", "hiragana", "s"),
  base("し", "shi", "hiragana", "s"),
  base("す", "su", "hiragana", "s"),
  base("せ", "se", "hiragana", "s"),
  base("そ", "so", "hiragana", "s"),

  base("た", "ta", "hiragana", "t"),
  base("ち", "chi", "hiragana", "t"),
  base("つ", "tsu", "hiragana", "t"),
  base("て", "te", "hiragana", "t"),
  base("と", "to", "hiragana", "t"),

  base("な", "na", "hiragana", "n"),
  base("に", "ni", "hiragana", "n"),
  base("ぬ", "nu", "hiragana", "n"),
  base("ね", "ne", "hiragana", "n"),
  base("の", "no", "hiragana", "n"),

  base("は", "ha", "hiragana", "h"),
  base("ひ", "hi", "hiragana", "h"),
  base("ふ", "fu", "hiragana", "h"),
  base("へ", "he", "hiragana", "h"),
  base("ほ", "ho", "hiragana", "h"),

  base("ま", "ma", "hiragana", "m"),
  base("み", "mi", "hiragana", "m"),
  base("む", "mu", "hiragana", "m"),
  base("め", "me", "hiragana", "m"),
  base("も", "mo", "hiragana", "m"),

  base("や", "ya", "hiragana", "y"),
  base("ゆ", "yu", "hiragana", "y"),
  base("よ", "yo", "hiragana", "y"),

  base("ら", "ra", "hiragana", "r"),
  base("り", "ri", "hiragana", "r"),
  base("る", "ru", "hiragana", "r"),
  base("れ", "re", "hiragana", "r"),
  base("ろ", "ro", "hiragana", "r"),

  base("わ", "wa", "hiragana", "w"),
  base("を", "wo", "hiragana", "w"),

  base("ん", "n", "hiragana", "n-final"),
];

const HIRAGANA_DAKUTEN: KanaCharacter[] = [
  dakuten("が", "ga", "hiragana", "g"),
  dakuten("ぎ", "gi", "hiragana", "g"),
  dakuten("ぐ", "gu", "hiragana", "g"),
  dakuten("げ", "ge", "hiragana", "g"),
  dakuten("ご", "go", "hiragana", "g"),

  dakuten("ざ", "za", "hiragana", "z"),
  dakuten("じ", "ji", "hiragana", "z"),
  dakuten("ず", "zu", "hiragana", "z"),
  dakuten("ぜ", "ze", "hiragana", "z"),
  dakuten("ぞ", "zo", "hiragana", "z"),

  dakuten("だ", "da", "hiragana", "d"),
  dakuten("ぢ", "ji", "hiragana", "d"),
  dakuten("づ", "zu", "hiragana", "d"),
  dakuten("で", "de", "hiragana", "d"),
  dakuten("ど", "do", "hiragana", "d"),

  dakuten("ば", "ba", "hiragana", "b"),
  dakuten("び", "bi", "hiragana", "b"),
  dakuten("ぶ", "bu", "hiragana", "b"),
  dakuten("べ", "be", "hiragana", "b"),
  dakuten("ぼ", "bo", "hiragana", "b"),
];

const HIRAGANA_HANDAKUTEN: KanaCharacter[] = [
  handakuten("ぱ", "pa", "hiragana", "p"),
  handakuten("ぴ", "pi", "hiragana", "p"),
  handakuten("ぷ", "pu", "hiragana", "p"),
  handakuten("ぺ", "pe", "hiragana", "p"),
  handakuten("ぽ", "po", "hiragana", "p"),
];

const HIRAGANA_YOUON: KanaCharacter[] = [
  youon("き", "ゃ", "kya", "hiragana", "k"),
  youon("き", "ゅ", "kyu", "hiragana", "k"),
  youon("き", "ょ", "kyo", "hiragana", "k"),
  youon("し", "ゃ", "sha", "hiragana", "s"),
  youon("し", "ゅ", "shu", "hiragana", "s"),
  youon("し", "ょ", "sho", "hiragana", "s"),
  youon("ち", "ゃ", "cha", "hiragana", "t"),
  youon("ち", "ゅ", "chu", "hiragana", "t"),
  youon("ち", "ょ", "cho", "hiragana", "t"),
  youon("に", "ゃ", "nya", "hiragana", "n"),
  youon("に", "ゅ", "nyu", "hiragana", "n"),
  youon("に", "ょ", "nyo", "hiragana", "n"),
  youon("ひ", "ゃ", "hya", "hiragana", "h"),
  youon("ひ", "ゅ", "hyu", "hiragana", "h"),
  youon("ひ", "ょ", "hyo", "hiragana", "h"),
  youon("み", "ゃ", "mya", "hiragana", "m"),
  youon("み", "ゅ", "myu", "hiragana", "m"),
  youon("み", "ょ", "myo", "hiragana", "m"),
  youon("り", "ゃ", "rya", "hiragana", "r"),
  youon("り", "ゅ", "ryu", "hiragana", "r"),
  youon("り", "ょ", "ryo", "hiragana", "r"),
  youon("ぎ", "ゃ", "gya", "hiragana", "g"),
  youon("ぎ", "ゅ", "gyu", "hiragana", "g"),
  youon("ぎ", "ょ", "gyo", "hiragana", "g"),
  youon("じ", "ゃ", "ja", "hiragana", "z"),
  youon("じ", "ゅ", "ju", "hiragana", "z"),
  youon("じ", "ょ", "jo", "hiragana", "z"),
  youon("び", "ゃ", "bya", "hiragana", "b"),
  youon("び", "ゅ", "byu", "hiragana", "b"),
  youon("び", "ょ", "byo", "hiragana", "b"),
  youon("ぴ", "ゃ", "pya", "hiragana", "p"),
  youon("ぴ", "ゅ", "pyu", "hiragana", "p"),
  youon("ぴ", "ょ", "pyo", "hiragana", "p"),
];

// ---------- Katakana ----------

const KATAKANA_BASE: KanaCharacter[] = [
  base("ア", "a", "katakana", "vowel"),
  base("イ", "i", "katakana", "vowel"),
  base("ウ", "u", "katakana", "vowel"),
  base("エ", "e", "katakana", "vowel"),
  base("オ", "o", "katakana", "vowel"),

  base("カ", "ka", "katakana", "k"),
  base("キ", "ki", "katakana", "k"),
  base("ク", "ku", "katakana", "k"),
  base("ケ", "ke", "katakana", "k"),
  base("コ", "ko", "katakana", "k"),

  base("サ", "sa", "katakana", "s"),
  base("シ", "shi", "katakana", "s"),
  base("ス", "su", "katakana", "s"),
  base("セ", "se", "katakana", "s"),
  base("ソ", "so", "katakana", "s"),

  base("タ", "ta", "katakana", "t"),
  base("チ", "chi", "katakana", "t"),
  base("ツ", "tsu", "katakana", "t"),
  base("テ", "te", "katakana", "t"),
  base("ト", "to", "katakana", "t"),

  base("ナ", "na", "katakana", "n"),
  base("ニ", "ni", "katakana", "n"),
  base("ヌ", "nu", "katakana", "n"),
  base("ネ", "ne", "katakana", "n"),
  base("ノ", "no", "katakana", "n"),

  base("ハ", "ha", "katakana", "h"),
  base("ヒ", "hi", "katakana", "h"),
  base("フ", "fu", "katakana", "h"),
  base("ヘ", "he", "katakana", "h"),
  base("ホ", "ho", "katakana", "h"),

  base("マ", "ma", "katakana", "m"),
  base("ミ", "mi", "katakana", "m"),
  base("ム", "mu", "katakana", "m"),
  base("メ", "me", "katakana", "m"),
  base("モ", "mo", "katakana", "m"),

  base("ヤ", "ya", "katakana", "y"),
  base("ユ", "yu", "katakana", "y"),
  base("ヨ", "yo", "katakana", "y"),

  base("ラ", "ra", "katakana", "r"),
  base("リ", "ri", "katakana", "r"),
  base("ル", "ru", "katakana", "r"),
  base("レ", "re", "katakana", "r"),
  base("ロ", "ro", "katakana", "r"),

  base("ワ", "wa", "katakana", "w"),
  base("ヲ", "wo", "katakana", "w"),

  base("ン", "n", "katakana", "n-final"),
];

const KATAKANA_DAKUTEN: KanaCharacter[] = [
  dakuten("ガ", "ga", "katakana", "g"),
  dakuten("ギ", "gi", "katakana", "g"),
  dakuten("グ", "gu", "katakana", "g"),
  dakuten("ゲ", "ge", "katakana", "g"),
  dakuten("ゴ", "go", "katakana", "g"),

  dakuten("ザ", "za", "katakana", "z"),
  dakuten("ジ", "ji", "katakana", "z"),
  dakuten("ズ", "zu", "katakana", "z"),
  dakuten("ゼ", "ze", "katakana", "z"),
  dakuten("ゾ", "zo", "katakana", "z"),

  dakuten("ダ", "da", "katakana", "d"),
  dakuten("ヂ", "ji", "katakana", "d"),
  dakuten("ヅ", "zu", "katakana", "d"),
  dakuten("デ", "de", "katakana", "d"),
  dakuten("ド", "do", "katakana", "d"),

  dakuten("バ", "ba", "katakana", "b"),
  dakuten("ビ", "bi", "katakana", "b"),
  dakuten("ブ", "bu", "katakana", "b"),
  dakuten("ベ", "be", "katakana", "b"),
  dakuten("ボ", "bo", "katakana", "b"),
];

const KATAKANA_HANDAKUTEN: KanaCharacter[] = [
  handakuten("パ", "pa", "katakana", "p"),
  handakuten("ピ", "pi", "katakana", "p"),
  handakuten("プ", "pu", "katakana", "p"),
  handakuten("ペ", "pe", "katakana", "p"),
  handakuten("ポ", "po", "katakana", "p"),
];

const KATAKANA_YOUON: KanaCharacter[] = [
  youon("キ", "ャ", "kya", "katakana", "k"),
  youon("キ", "ュ", "kyu", "katakana", "k"),
  youon("キ", "ョ", "kyo", "katakana", "k"),
  youon("シ", "ャ", "sha", "katakana", "s"),
  youon("シ", "ュ", "shu", "katakana", "s"),
  youon("シ", "ョ", "sho", "katakana", "s"),
  youon("チ", "ャ", "cha", "katakana", "t"),
  youon("チ", "ュ", "chu", "katakana", "t"),
  youon("チ", "ョ", "cho", "katakana", "t"),
  youon("ニ", "ャ", "nya", "katakana", "n"),
  youon("ニ", "ュ", "nyu", "katakana", "n"),
  youon("ニ", "ョ", "nyo", "katakana", "n"),
  youon("ヒ", "ャ", "hya", "katakana", "h"),
  youon("ヒ", "ュ", "hyu", "katakana", "h"),
  youon("ヒ", "ョ", "hyo", "katakana", "h"),
  youon("ミ", "ャ", "mya", "katakana", "m"),
  youon("ミ", "ュ", "myu", "katakana", "m"),
  youon("ミ", "ョ", "myo", "katakana", "m"),
  youon("リ", "ャ", "rya", "katakana", "r"),
  youon("リ", "ュ", "ryu", "katakana", "r"),
  youon("リ", "ョ", "ryo", "katakana", "r"),
  youon("ギ", "ャ", "gya", "katakana", "g"),
  youon("ギ", "ュ", "gyu", "katakana", "g"),
  youon("ギ", "ョ", "gyo", "katakana", "g"),
  youon("ジ", "ャ", "ja", "katakana", "z"),
  youon("ジ", "ュ", "ju", "katakana", "z"),
  youon("ジ", "ョ", "jo", "katakana", "z"),
  youon("ビ", "ャ", "bya", "katakana", "b"),
  youon("ビ", "ュ", "byu", "katakana", "b"),
  youon("ビ", "ョ", "byo", "katakana", "b"),
  youon("ピ", "ャ", "pya", "katakana", "p"),
  youon("ピ", "ュ", "pyu", "katakana", "p"),
  youon("ピ", "ョ", "pyo", "katakana", "p"),
];

export const HIRAGANA: readonly KanaCharacter[] = [
  ...HIRAGANA_BASE,
  ...HIRAGANA_DAKUTEN,
  ...HIRAGANA_HANDAKUTEN,
  ...HIRAGANA_YOUON,
];

export const KATAKANA: readonly KanaCharacter[] = [
  ...KATAKANA_BASE,
  ...KATAKANA_DAKUTEN,
  ...KATAKANA_HANDAKUTEN,
  ...KATAKANA_YOUON,
];

export const ALL_KANA: readonly KanaCharacter[] = [...HIRAGANA, ...KATAKANA];

export function kanaByScript(script: KanaScript): readonly KanaCharacter[] {
  return script === "hiragana" ? HIRAGANA : KATAKANA;
}

export function kanaByScriptAndType(
  script: KanaScript,
  types: readonly KanaType[],
): KanaCharacter[] {
  const set = new Set(types);
  return kanaByScript(script).filter((k) => set.has(k.type));
}

// Group base kana into the gojuuon grid for the heatmap view.
export const HIRAGANA_GOJUUON_ROWS: ReadonlyArray<readonly KanaCharacter[]> = [
  HIRAGANA_BASE.filter((k) => k.row === "vowel"),
  HIRAGANA_BASE.filter((k) => k.row === "k"),
  HIRAGANA_BASE.filter((k) => k.row === "s"),
  HIRAGANA_BASE.filter((k) => k.row === "t"),
  HIRAGANA_BASE.filter((k) => k.row === "n"),
  HIRAGANA_BASE.filter((k) => k.row === "h"),
  HIRAGANA_BASE.filter((k) => k.row === "m"),
  HIRAGANA_BASE.filter((k) => k.row === "y"),
  HIRAGANA_BASE.filter((k) => k.row === "r"),
  HIRAGANA_BASE.filter((k) => k.row === "w"),
  HIRAGANA_BASE.filter((k) => k.row === "n-final"),
];

export const KATAKANA_GOJUUON_ROWS: ReadonlyArray<readonly KanaCharacter[]> = [
  KATAKANA_BASE.filter((k) => k.row === "vowel"),
  KATAKANA_BASE.filter((k) => k.row === "k"),
  KATAKANA_BASE.filter((k) => k.row === "s"),
  KATAKANA_BASE.filter((k) => k.row === "t"),
  KATAKANA_BASE.filter((k) => k.row === "n"),
  KATAKANA_BASE.filter((k) => k.row === "h"),
  KATAKANA_BASE.filter((k) => k.row === "m"),
  KATAKANA_BASE.filter((k) => k.row === "y"),
  KATAKANA_BASE.filter((k) => k.row === "r"),
  KATAKANA_BASE.filter((k) => k.row === "w"),
  KATAKANA_BASE.filter((k) => k.row === "n-final"),
];

export const ROW_LABELS: Record<KanaRow, string> = {
  vowel: "a",
  k: "k",
  s: "s",
  t: "t",
  n: "n",
  h: "h",
  m: "m",
  y: "y",
  r: "r",
  w: "w",
  "n-final": "n",
  g: "g",
  z: "z",
  d: "d",
  b: "b",
  p: "p",
};
