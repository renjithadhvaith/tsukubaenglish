// 🎙️ 9 Dec 2026: every line The Clay Diner (public/claydiner) and My Best Memory Album (public/memalbum) speak, for Kokoro af_heart.
// Run: bun scripts/voice-claywork56.ts scripts/colab/voice-batches/claywork56.tsv
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
const OUT = process.argv[2] || "scripts/colab/voice-batches/claywork56.tsv";
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const L: string[] = [];
const food: [string, string, number, string][] = [['beefbowl', 'a beef bowl', 380, 'beef bowl'], ['curry', 'curry and rice', 490, 'curry and rice'], ['ramen', 'ramen', 480, 'ramen'], ['sushi', 'sushi', 400, 'sushi'], ['hamburger', 'a hamburger', 340, 'hamburger'], ['pizza', 'pizza', 500, 'pizza'], ['spaghetti', 'spaghetti', 560, 'spaghetti'],
  ['juice', 'orange juice', 200, 'orange juice'], ['greentea', 'green tea', 150, 'green tea'], ['icecream', 'ice cream', 220, 'ice cream'], ['cake', 'cake', 250, 'cake']];
const mains = food.slice(0, 7), drinks = food.slice(7, 9), desserts = food.slice(9);
const yen = (n: number) => n.toLocaleString('en-US') + ' yen';
const prices = new Set<number>();
for (const m of mains) for (const d of drinks) { L.push(`I’d like ${m[1]} and ${d[1]}, please.`); prices.add(m[2] + d[2]);
  for (const s of desserts) { L.push(`I’d like ${m[1]}, ${d[1]} and ${s[1]}, please.`); prices.add(m[2] + d[2] + s[2]); } }
for (const p of [...prices]) for (const d of [-200, -150, -100, -50, 0, 50, 100, 150, 200]) if (p + d > 0) prices.add(p + d);
for (let p = 50; p <= 1400; p += 10) if ([...prices].includes(p)) L.push(`It’s ${yen(p)}.`);
for (const f of food) L.push(f[3][0]!.toUpperCase() + f[3].slice(1) + ', please.');
L.push('Hello! What would you like?', 'What would you like?', 'Here you are.', 'How much is it?', 'I have it already.', 'Sorry, no thank you.', 'Hmm. Let’s add it again.', 'Thank you! Itadakimasu!', 'It’s delicious!', 'Great job, chef!', 'That’s enough!');
// album
const ev = ['our school trip', 'our sports day', 'our summer camp', 'our music festival', 'our field trip'];
for (const e of ev) L.push(`My best memory is ${e}.`);
L.push('We went to Kyoto.', 'It was in October.', 'We went to the mountains.', 'It was in the gym.', 'We went to the aquarium.',
  'We saw many temples.', 'We saw deer in Nara.', 'We ate matcha ice cream.', 'We enjoyed the relay.', 'We cheered for our team.', 'We played tug of war.', 'We slept in a tent.', 'We saw many stars.', 'We made curry.',
  'We sang a song together.', 'I played the recorder.', 'I played the drum.', 'We saw a dolphin show.', 'We saw cute penguins.', 'We saw jellyfish.');
for (const f of ['fantastic', 'fun', 'exciting', 'beautiful', 'delicious', 'interesting']) L.push(`It was ${f}.`);
L.push('What’s your best memory?', 'What did you do?', 'How was it?', 'Listen again!', 'My memory album!', 'Hello, everyone.', 'Thank you.');
const seen = new Set<string>(); const rows: string[] = []; let skip = 0;
for (const t of L) { const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skip++; continue; } rows.push(voiceRow(t, "clay56")); }
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} lines: ${rows.length} to record (${skip} already in the pack) → ${OUT}`);
