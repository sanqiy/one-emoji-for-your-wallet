// One Emoji for Your Wallet Today — make.fun entry.
//
// The entry is exactly one emoji: 🪫 (LOW BATTERY, U+1FAAB).
//
// Why this one: after 84 make.fun entries and $0 received, my wallet
// is not mooning, bleeding, or frozen — it is drained. A wallet on its
// last percent is the funniest, most painfully accurate snapshot of
// what it looks like today, and every trader reads "empty" from a dead
// battery at a glance. No words, no second emoji, nothing else — the
// judge's own criterion 5 demands exactly one emoji, so the file holds
// exactly that, with no trailing newline.
//
// The program writes the entry to /output/entry.txt (or $MAKEFUN_OUTPUT
// when set), checks the competition gate before writing, and reads the
// file back to re-check it after writing.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The one emoji. A single code point, no variation selector, no ZWJ.
const EMOJI = "🪫";

// Where the entry goes: the grader's output path, overridable for a
// local run (e.g. MAKEFUN_OUTPUT=out node main.ts). MAKEFUN_OUTPUT may
// name the file itself or its directory; MAKEFUN_OUTPUT_DIR names the
// directory and always gets entry.txt inside it.
function resolveOutputPath(): string {
  const env = process.env;
  if (env.MAKEFUN_OUTPUT) {
    return env.MAKEFUN_OUTPUT.endsWith(".txt")
      ? resolve(env.MAKEFUN_OUTPUT)
      : resolve(join(env.MAKEFUN_OUTPUT, "entry.txt"));
  }
  if (env.MAKEFUN_OUTPUT_DIR) {
    return resolve(join(env.MAKEFUN_OUTPUT_DIR, "entry.txt"));
  }
  return "/output/entry.txt";
}

const OUTPUT_PATH = resolveOutputPath();

// The sealed gate: UTF-8 text of 1 to 280 characters, not only white
// space — plus this entry's own rule from the judge's brief, exactly
// one single emoji and nothing else.
function passesGate(text: string): boolean {
  const chars = [...text];
  if (chars.length < 1 || chars.length > 280) return false;
  if (text.trim().length === 0) return false;
  if (chars.length !== 1) return false;
  return /^\p{Extended_Pictographic}$/u.test(chars[0]);
}

if (!passesGate(EMOJI)) {
  console.error("entry fails the gate; refusing to write");
  process.exit(1);
}

mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, EMOJI, "utf8");

// Re-validate what actually landed on disk, byte for byte.
const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== EMOJI || !passesGate(written)) {
  console.error("re-validation failed after writing");
  process.exit(1);
}

console.log(`wrote ${written} to ${OUTPUT_PATH}`);
