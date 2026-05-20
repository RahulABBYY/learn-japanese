// Reads the open-anki-jlpt-decks N5 CSV (cloned at ../../jlpt/src/n5.csv
// relative to this file's grandparent — i.e. C:/Personal/vibe/Japanese/jlpt/src/n5.csv)
// and emits lib/data/vocab-n5.ts: a typed list of N5 vocab cards.
//
// Why a build step instead of fetching at runtime: PWA must work offline,
// and we want strong typing. Run with: `node scripts/build-vocab-deck.mjs`.
//
// Source license: MIT (Jamie Sinclair).

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, "..");
const SRC_CSV = join(REPO_ROOT, "..", "jlpt", "src", "n5.csv");
const OUT_TS = join(REPO_ROOT, "lib", "data", "vocab-n5.ts");

// ---------- CSV parser (RFC 4180 minimal) ----------

function parseCsv(text) {
  const rows = [];
  let i = 0;
  let row = [];
  let cell = "";
  let inQuotes = false;
  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      cell += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === ",") {
      row.push(cell);
      cell = "";
      i += 1;
      continue;
    }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(cell);
      cell = "";
      rows.push(row);
      row = [];
      i += 1;
      continue;
    }
    cell += ch;
    i += 1;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// ---------- Kana → Romaji ----------

const KANA_TO_ROMAJI = {
  あ:"a",い:"i",う:"u",え:"e",お:"o",
  か:"ka",き:"ki",く:"ku",け:"ke",こ:"ko",
  さ:"sa",し:"shi",す:"su",せ:"se",そ:"so",
  た:"ta",ち:"chi",つ:"tsu",て:"te",と:"to",
  な:"na",に:"ni",ぬ:"nu",ね:"ne",の:"no",
  は:"ha",ひ:"hi",ふ:"fu",へ:"he",ほ:"ho",
  ま:"ma",み:"mi",む:"mu",め:"me",も:"mo",
  や:"ya",ゆ:"yu",よ:"yo",
  ら:"ra",り:"ri",る:"ru",れ:"re",ろ:"ro",
  わ:"wa",を:"o",ん:"n",
  が:"ga",ぎ:"gi",ぐ:"gu",げ:"ge",ご:"go",
  ざ:"za",じ:"ji",ず:"zu",ぜ:"ze",ぞ:"zo",
  だ:"da",ぢ:"ji",づ:"zu",で:"de",ど:"do",
  ば:"ba",び:"bi",ぶ:"bu",べ:"be",ぼ:"bo",
  ぱ:"pa",ぴ:"pi",ぷ:"pu",ぺ:"pe",ぽ:"po",
  // long vowel mark for katakana
  ー:"-",
  // punctuation
  "・":" ",
};

const SMALL_Y = { ゃ:"ya", ゅ:"yu", ょ:"yo", ャ:"ya", ュ:"yu", ョ:"yo" };
const SOKUON = new Set(["っ","ッ"]);

function katakanaToHiragana(ch) {
  const code = ch.codePointAt(0);
  if (code >= 0x30a1 && code <= 0x30f6) return String.fromCodePoint(code - 0x60);
  return ch;
}

function toRomaji(reading) {
  let out = "";
  const chars = [...reading];
  for (let i = 0; i < chars.length; i += 1) {
    const cRaw = chars[i];
    const c = katakanaToHiragana(cRaw);
    // small ya/yu/yo combine with previous CONSONANT-i
    if (SMALL_Y[cRaw]) {
      // replace trailing "...i" with the appropriate combo
      const prev = out;
      const m = prev.match(/(ch|sh|j|[kgnhmrbpv])i$/);
      if (m) {
        const stem = prev.slice(0, prev.length - m[0].length);
        const cons = m[1];
        const combo =
          cons === "sh"
            ? "sh" + SMALL_Y[cRaw].slice(1)
            : cons === "ch"
              ? "ch" + SMALL_Y[cRaw].slice(1)
              : cons === "j"
                ? "j" + SMALL_Y[cRaw].slice(1)
                : cons + "y" + SMALL_Y[cRaw].slice(1);
        out = stem + combo;
        continue;
      }
      // fallback
      out += SMALL_Y[cRaw];
      continue;
    }
    if (SOKUON.has(cRaw)) {
      // double the next consonant
      const next = chars[i + 1];
      const nextHiragana = next ? katakanaToHiragana(next) : "";
      const nextRom = KANA_TO_ROMAJI[nextHiragana];
      if (nextRom) out += nextRom[0];
      continue;
    }
    const r = KANA_TO_ROMAJI[c];
    if (r != null) {
      out += r;
      continue;
    }
    // Hyphen/long-vowel mark: lengthen previous vowel
    if (cRaw === "ー") {
      const last = out[out.length - 1];
      if (last && "aeiou".includes(last)) out += last;
      continue;
    }
    // pass through anything we don't recognize (kanji shouldn't appear in `reading` but just in case)
    out += cRaw;
  }
  // Long-vowel collapse "ou" -> "ō" stays as "ou" for clarity at N5
  // Normalize "nn" before another n-row collapse: keep as-is for now.
  return out;
}

// ---------- Topic taxonomy ----------

const TOPIC_RULES = [
  ["family", /家族|父|母|兄|姉|弟|妹|子供|父さん|母さん|お父さん|お母さん|主人|奥さん|親/],
  ["body", /体|頭|顔|目|耳|鼻|口|歯|手|足|首|背|お腹|髪/],
  ["color", /色|赤|青|白|黒|黄|緑|紫|茶|ピンク/],
  ["food", /食|飲|肉|魚|野菜|果物|ご飯|パン|麺|寿司|お茶|コーヒー|ジュース|水|牛乳|ビール|酒|料理|レストラン|喫茶店|店/],
  ["number", /^一$|^二$|^三$|^四$|^五$|^六$|^七$|^八$|^九$|^十$|^百$|^千$|^万$|^零$|つ$|個$|人$|本$|枚$|回$|台$|匹$|歳$|時$|分$|円$/],
  ["time", /時|日|月|曜日|週|年|今日|明日|昨日|朝|昼|夜|晩|分|秒|半|前|後|間/],
  ["travel", /駅|電車|バス|タクシー|車|飛行機|船|地下鉄|新幹線|切符|空港|ホテル|旅|旅行|地図|道|交番|郵便|病院|銀行|大使館|国/],
  ["place", /家|部屋|店|学校|会社|教室|玄関|台所|風呂|庭|公園|本屋|デパート|スーパー|花屋|肉屋|魚屋|八百屋|公衆|建物|所/],
  ["weather", /天気|雨|雪|風|晴|曇|暑|寒|涼|暖/],
  ["clothes", /服|シャツ|セーター|ズボン|スカート|帽子|靴|靴下|ハンカチ|眼鏡|ネクタイ|背広|コート/],
  ["school", /学校|学生|先生|授業|宿題|試験|勉強|本|辞書|鉛筆|消しゴム|ノート|大学|高校|中学|小学/],
  ["nature", /山|川|海|空|星|月|花|木|草|池|湖|犬|猫|鳥|魚|動物/],
  ["greeting", /おはよう|こんにちは|こんばんは|さようなら|お休み|ありがとう|すみません|どうも|失礼|お元気/],
  ["question", /何|誰|どこ|いつ|どう|どれ|どちら|どの|なぜ|いくら|いくつ/],
  ["pronoun", /私|あなた|彼|彼女|これ|それ|あれ|此処|そこ|あそこ|此/],
];

function detectTopic(expression, meaning) {
  for (const [name, re] of TOPIC_RULES) {
    if (re.test(expression) || re.test(meaning)) return name;
  }
  return null;
}

// ---------- Study week assignment ----------

function assignStudyWeek(index, total, totalWeeks = 20) {
  // Distribute roughly evenly across totalWeeks (excluding the buffer phase).
  const per = Math.ceil(total / totalWeeks);
  return Math.min(totalWeeks, Math.floor(index / per) + 1);
}

// ---------- Main ----------

async function main() {
  console.log("Reading", SRC_CSV);
  const text = await readFile(SRC_CSV, "utf8");
  const rows = parseCsv(text);
  const header = rows[0];
  const body = rows.slice(1).filter((r) => r.length >= 4 && r[0]);

  const colIdx = {
    expression: header.indexOf("expression"),
    reading: header.indexOf("reading"),
    meaning: header.indexOf("meaning"),
    tags: header.indexOf("tags"),
  };
  for (const [k, v] of Object.entries(colIdx)) {
    if (v < 0) throw new Error(`Missing column: ${k}`);
  }

  // De-duplicate by expression+reading
  const seen = new Set();
  const cards = [];
  for (const r of body) {
    const expression = r[colIdx.expression].trim();
    const reading = r[colIdx.reading].trim();
    const meaning = r[colIdx.meaning].trim();
    const tagsRaw = r[colIdx.tags].trim();
    if (!expression || !reading || !meaning) continue;
    const key = `${expression}|${reading}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const tagSet = new Set(
      tagsRaw
        .split(/\s+/)
        .filter(Boolean)
        .map((t) => t.replace(/_/g, "-").toLowerCase()),
    );
    // Keep only useful tags — strip the "jlpt-jlpt_5" duplicates etc.
    const finalTags = [...tagSet].filter(
      (t) =>
        !t.startsWith("jlpt-jlpt-") &&
        t !== "jlpt" &&
        t !== "jlpt-5" &&
        t !== "jlpt-4" &&
        t !== "jlpt-3" &&
        t !== "jlpt-2" &&
        t !== "jlpt-1" &&
        t !== "jlpt-n5",
    );

    const romaji = toRomaji(reading);
    const topic = detectTopic(expression, meaning);

    cards.push({ expression, reading, romaji, meaning, tags: finalTags, topic });
  }

  // Assign jlptWeek using order.
  cards.forEach((c, i) => {
    c.jlptWeek = assignStudyWeek(i, cards.length, 20);
  });

  // Sort: untopicked last so common categories appear earlier.
  // Actually keep input order — it's alphabetical by reading from the upstream
  // and we want week 1 = "a-row" words first.

  const tsBody = `// Auto-generated by scripts/build-vocab-deck.mjs from open-anki-jlpt-decks (MIT).
// DO NOT EDIT BY HAND — re-run the script to regenerate.
// Source: https://github.com/jamsinclair/open-anki-jlpt-decks (n5.csv)

export interface SeedVocab {
  expression: string;
  reading: string;
  romaji: string;
  meaning: string;
  tags: string[];
  topic: string | null;
  jlptWeek: number;
}

export const VOCAB_N5: readonly SeedVocab[] = ${JSON.stringify(cards, null, 2)};

export const VOCAB_N5_COUNT = ${cards.length};
`;

  await mkdir(dirname(OUT_TS), { recursive: true });
  await writeFile(OUT_TS, tsBody, "utf8");

  const byTopic = new Map();
  for (const c of cards) {
    const k = c.topic ?? "(none)";
    byTopic.set(k, (byTopic.get(k) ?? 0) + 1);
  }
  console.log(`Wrote ${cards.length} cards to ${OUT_TS}`);
  console.log("By topic:");
  for (const [k, v] of [...byTopic.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${k.padEnd(12)} ${v}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
