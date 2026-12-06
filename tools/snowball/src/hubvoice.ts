/* 🎙️ Learning Hub voice (Dec 2026): plays a line from the Hub's American voice pack (../voice/index.json, Kokoro af_heart)
   with the same key rule (vkey) and padding as the Hub's own player; resolves false when the pack doesn't have it. */
type Idx = { packs: string[]; lines: Record<string, number[]> };
let idx: Idx | null = null;
let idxP: Promise<unknown> | null = null;
let ctx: AudioContext | null = null;
const packs = new Map<number, Promise<AudioBuffer | null>>();
let src: AudioBufferSourceNode | null = null;
let tok = 0;
export const vkey = (t: string): string =>
  String(t || '').trim().replace(/[‘’ʼ`]/g, "'").replace(/[“”"]/g, '').toLowerCase()
    .replace(/[^a-z0-9'?]+/g, ' ').replace(/\s+\?/g, '?').replace(/\s+/g, ' ').trim();
function index(): Promise<unknown> {
  if (!idxP) idxP = fetch('../voice/index.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null))
    .then((j) => { idx = j && j.lines ? j : null; }).catch(() => null);
  return idxP;
}
void index();
function ac(): AudioContext | null {
  try { if (!ctx) ctx = new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); return ctx; } catch { return null; }
}
function pack(i: number): Promise<AudioBuffer | null> {
  if (!packs.has(i)) packs.set(i, fetch('../voice/' + idx!.packs[i]).then((r) => r.arrayBuffer())
    .then((b) => ac()!.decodeAudioData(b)).catch(() => null));
  return packs.get(i)!;
}
export function hubStop(): void { tok++; try { src?.stop(); } catch { /* ignore */ } src = null; }
/** Plays `text`; resolves true when the clip played to the end, false when the pack has no clip (use the tablet voice). */
export async function hubSay(text: string): Promise<boolean> {
  hubStop();
  const my = tok;
  await index();
  const L = idx && idx.lines[vkey(text)];
  const a = ac();
  if (!L || !a) return false;
  const buf = await Promise.race([pack(L[0]!), new Promise<null>((r) => setTimeout(() => r(null), 6000))]);
  if (!buf || my !== tok) return my !== tok;
  return new Promise<boolean>((ok) => {
    const s = a.createBufferSource(), g = a.createGain();
    s.buffer = buf; g.gain.value = 1.15; s.connect(g); g.connect(a.destination);
    s.onended = () => ok(true); src = s;
    s.start(0, Math.max(0, (L[1]! - 80) / 1000), (L[2]! + 200) / 1000);
  });
}
