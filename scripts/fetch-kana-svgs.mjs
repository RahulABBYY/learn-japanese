// Downloads KanjiVG stroke-order SVGs for every kana we use into
// public/stroke-svgs/kana/<lowercase-hex>.svg.
//
// Source: https://github.com/KanjiVG/kanjivg
// License: CC BY-SA 3.0 (Ulrich Apel) — attribution included in
//          public/stroke-svgs/kana/LICENSE.txt
//
// Idempotent: skips files that already exist. Pass --force to redownload.

import { mkdir, writeFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "public", "stroke-svgs", "kana");
const BASE_URL = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji";

const HIRAGANA = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽゃゅょっ";
const KATAKANA = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポャュョッ";

function hex(ch) {
  return ch.codePointAt(0).toString(16).padStart(5, "0");
}

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function fetchOne(char, force) {
  const code = hex(char);
  const outPath = join(OUT_DIR, `${code}.svg`);
  if (!force && (await exists(outPath))) {
    return { char, code, status: "skipped" };
  }
  const url = `${BASE_URL}/${code}.svg`;
  const res = await fetch(url);
  if (!res.ok) {
    return { char, code, status: "failed", error: `${res.status} ${res.statusText}` };
  }
  const svg = await res.text();
  await writeFile(outPath, svg, "utf8");
  return { char, code, status: "ok" };
}

async function main() {
  const force = process.argv.includes("--force");
  await mkdir(OUT_DIR, { recursive: true });

  const chars = [...new Set([...HIRAGANA, ...KATAKANA])];
  console.log(`Fetching ${chars.length} kana SVGs to ${OUT_DIR}…`);

  // Limit concurrency to be polite to GitHub.
  const CONCURRENCY = 8;
  const queue = [...chars];
  const results = [];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) {
        const ch = queue.shift();
        if (!ch) break;
        const r = await fetchOne(ch, force);
        results.push(r);
        const tag = r.status === "ok" ? "+" : r.status === "skipped" ? "·" : "x";
        process.stdout.write(`${tag} ${r.char}(${r.code})${r.error ? " " + r.error : ""}\n`);
      }
    }),
  );

  const ok = results.filter((r) => r.status === "ok").length;
  const skipped = results.filter((r) => r.status === "skipped").length;
  const failed = results.filter((r) => r.status === "failed");

  const license = `KanjiVG stroke-order SVGs
Source: https://github.com/KanjiVG/kanjivg
Copyright (C) 2009-2024 Ulrich Apel.
Licensed under Creative Commons Attribution-Share Alike 3.0 (CC BY-SA 3.0)
https://creativecommons.org/licenses/by-sa/3.0/

This bundled subset (kana only) is shipped in nihongo-n5 to support
offline-capable stroke-order display.
`;
  await writeFile(join(OUT_DIR, "LICENSE.txt"), license, "utf8");

  console.log(`\nDone: ${ok} downloaded, ${skipped} skipped, ${failed.length} failed.`);
  if (failed.length) {
    console.error("Failed:");
    failed.forEach((f) => console.error(`  ${f.char} (${f.code}): ${f.error}`));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
