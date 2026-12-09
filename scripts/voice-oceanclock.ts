// 🎙️ 9 Dec 2026: every line Clay Ocean Chain (public/oceanchain) and Clay Clock Tower Day (public/clocktower) speak, for Kokoro af_heart.
// Run: npx tsx scripts/voice-oceanclock.ts scripts/colab/voice-batches/oceanclock.tsv
//   or: bun scripts/voice-oceanclock.ts scripts/colab/voice-batches/oceanclock.tsv
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";

const OUT = process.argv[2] || "scripts/colab/voice-batches/oceanclock.tsv";
const have = new Set(
  existsSync("public/voice/index.json")
    ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines)
    : []
);

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const L: string[] = [];

// ---------- Clay Ocean Chain (public/oceanchain/index.html) ----------
const CREATURES: Record<string, string> = {
  plankton: "plankton",
  krill: "krill",
  fish: "small fish",
  jellyfish: "jellyfish",
  crab: "crabs",
  squid: "squid",
  octopus: "octopuses",
  turtle: "sea turtles",
  penguin: "penguins",
  dolphin: "dolphins",
  seal: "seals",
  shark: "sharks",
  orca: "orcas",
};
const FACTS: [string, string][] = [
  ["fish", "plankton"], ["jellyfish", "plankton"], ["krill", "plankton"],
  ["turtle", "jellyfish"], ["turtle", "crab"],
  ["squid", "fish"], ["octopus", "crab"],
  ["dolphin", "fish"], ["dolphin", "squid"],
  ["penguin", "krill"], ["penguin", "fish"],
  ["seal", "fish"], ["seal", "penguin"], ["seal", "squid"],
  ["shark", "seal"], ["shark", "squid"],
  ["orca", "seal"], ["orca", "penguin"],
];
const isFact = (e: string, f: string) => FACTS.some(([a, b]) => a === e && b === f);

L.push(
  "Wait! Is it a jellyfish?",
  "No! It’s plastic!",
  "Plastic is a big problem.",
  "What can we do for the sea turtles?",
  "We can start from the 4Rs.",
  "We can refuse plastic bags.",
  "We can reduce plastic waste.",
  "We can reuse bags.",
  "We can recycle bottles.",
  "Thank you! The ocean is clean!",
  "We all live on the Earth.",
  "No way! Try again!",
  "Listen carefully!"
);
for (const plural of Object.values(CREATURES)) {
  L.push(`${cap(plural)} live in the sea.`);
  L.push(`What do ${plural} eat?`);
  L.push(`${cap(plural)} live in the sea. What do ${plural} eat?`);
}
for (const [e, f] of FACTS) {
  L.push(`${cap(CREATURES[e]!)} eat ${CREATURES[f]!}.`);
}
for (const e of Object.keys(CREATURES)) {
  for (const f of Object.keys(CREATURES)) {
    if (e !== f && !isFact(e, f)) {
      L.push(`${cap(CREATURES[e]!)} don’t eat ${CREATURES[f]!}!`);
    }
  }
}

// ---------- Clay Clock Tower Day (public/clocktower/index.html) ----------
const HOUR_WORDS = [
  "twelve", "one", "two", "three", "four", "five", "six",
  "seven", "eight", "nine", "ten", "eleven", "twelve",
];
L.push(
  "What time is it?",
  "How about you?",
  "Good morning!",
  "Good night!",
  "Great job! What a nice day!",
  "Hmm, try again!",
  "It’s breakfast time!",
  "It’s time to go!",
  "It’s study time!",
  "It’s lunch time!",
  "It’s snack time!",
  "It’s homework time!",
  "It’s bath time!",
  "It’s bedtime!"
);
for (let h = 1; h <= 12; h++) {
  L.push(`It’s ${HOUR_WORDS[h]} o’clock.`);
  L.push(`It’s ${HOUR_WORDS[h]} thirty.`);
}

const seen = new Set<string>();
const rows: string[] = [];
let skip = 0;
for (const t of L) {
  const k = vkey(t);
  if (!k || seen.has(k)) continue;
  seen.add(k);
  if (have.has(k)) {
    skip++;
    continue;
  }
  rows.push(voiceRow(t, "oceanclock"));
}
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} lines: ${rows.length} to record (${skip} already in the pack) → ${OUT}`);
