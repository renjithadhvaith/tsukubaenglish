// 🎙️ Little Explorer vehicles + Planet telescope (Dec 5 2026): every line the truck games say, for the American
// voice (Kokoro af_heart, existing pipeline). Covers 🚛 Truck Garage, 🧩 Truck Play (all modes, including
// 🛣️ Catch the Truck, 🚦 Stop & Go, 🕳️ Tunnel Guess, 🫧 Car Wash), 🔤 ABC Parade and Planet Kizuna's spots + telescope.
// Run:  bun scripts/voice-trucks.ts   → voice-lines-trucks.tsv (key ⇥ pack ⇥ visible ⇥ speech), skipping lines
// the voice pack already has (public/voice/index.json, same key as the app).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { VEHICLES } from "../src/arcade/games/VehicleGarage";
import { countPhrase } from "../src/arcade/games/VehicleGames";
import { CATCH_SETS, DELIVER, TUNNEL_SETS, WASH, NUM_WORDS } from "../src/arcade/games/MovingTruckGames";
import { ABC_ITEMS } from "../src/arcade/games/VehicleABC";
import { EXPLORE_SPOTS, SKY_TARGETS } from "../src/arcade/components/PlanetExplore360";

const OUT = process.argv[2] || "voice-lines-trucks.tsv";
const INDEX = "public/voice/index.json";
const have = new Set(existsSync(INDEX) ? Object.keys((JSON.parse(readFileSync(INDEX, "utf8")) as { lines: Record<string, unknown> }).lines) : []);
const name = (id: string) => VEHICLES.find((v) => v.id === id)!.name;
const lines: [string, string][] = [];
const add = (pack: string, ...t: string[]) => t.forEach((x) => lines.push([x, pack]));

/* 🚛 Truck Garage + every Truck Play answer (celebrate says the vehicle's name) */
add("trucks", ...VEHICLES.map((v) => v.name));
/* 🔢 Count Trucks: the numbers while tapping, and "3 Dump Trucks" at the end */
add("trucks", "1", "2", "3", "4", "5", ...VEHICLES.flatMap((v) => [1, 2, 3, 4, 5].map((n) => countPhrase(n, v.name))));
/* 🐘 Big or Small */
add("trucks", ...VEHICLES.flatMap((v) => ["Big", "Small"].map((s) => `${s} ${v.name}`)));
/* 🔤 First Letter + ABC Parade */
add("trucks", ...VEHICLES.map((v) => v.name[0]!), ...ABC_ITEMS.flatMap((a) => [a.l, a.word]));
/* 🛣️ Catch the Truck */
add("truck-moving", ...CATCH_SETS.flatMap(([t, ...o]) => [`Tap the ${name(t)}!`, `You caught the ${name(t)}!`, ...[t, ...o].map((x) => `That's the ${name(x)}!`)]));
/* 🚦 Stop & Go */
add("truck-moving", ...DELIVER.flatMap((d) => [`Help the ${name(d)} get home! Tap GO!`, `Home! Great driving, ${name(d)}!`]),
  "Go!", "Stop!", "Oh! Ducks! Tap STOP!", "Wait! The ducks! Tap STOP!", "Red means stop!",
  "Quack quack! Thank you for stopping!", "The ducks are safe. Tap GO!",
  /* Dec 6 2026 (v3): GO turns the light green; GO while the ducks are still crossing */
  "Green light! Go!", "Wait! The ducks are still crossing.");
/* 🚂 Pattern Train parade intro (Dec 6 2026) */
add("trucks", "Watch the parade!", "Let's watch again!", "What comes next?");
/* 🕳️ Tunnel Guess */
add("truck-moving", "Who is in the tunnel? Listen!", "Hmm, listen again!", ...TUNNEL_SETS.map(([h]) => `Yes! It's the ${name(h)}!`));
/* 🫧 Car Wash */
add("truck-moving", ...WASH.flatMap((w) => [`Oh no! The ${name(w)} is muddy! Let's wash it!`, `Squeaky clean ${name(w)}!`]), ...NUM_WORDS.map((n) => `${n}!`));
/* 🪐 Planet Kizuna: tapped spots and the telescope */
add("planet", ...EXPLORE_SPOTS.map((s) => s.en), ...SKY_TARGETS.map((t) => t.en));

const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const [t, pack] of lines) { const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skipped++; continue; } rows.push(voiceRow(t, pack)); }
writeFileSync(OUT, rows.join("\n") + "\n");
console.log(`${rows.length} line(s) to record → ${OUT} (${skipped} already in the pack, ${seen.size} in all)`);
