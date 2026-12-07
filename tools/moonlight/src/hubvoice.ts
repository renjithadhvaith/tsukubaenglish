/* 🎙️ Learning Hub voice (Dec 2026): plays a line from the Hub's American voice pack (../voice/index.json, Kokoro af_heart)
   with the same key rule (vkey) and padding as the Hub's own player; resolves false when the pack doesn't have it, so the
   game uses the tablet voice instead. v2: the audio is unlocked on the first tap (hubUnlock), a context that is still
   suspended counts as "no clip" (tablet voice), and every clip resolves even if the browser never reports its end. */
type Idx = { packs: string[]; lines: Record<string, number[]> };
/* v3 (7 Dec 2026): reads ../voice/trims.json like the Hub's own player: a short clip that starts with a click left by the
   carrier word "Next." skips those ms (only while the line is at the same pack + offset) and fades in over 8 ms. */
let trims: Record<string, number[]> = {};
let idx: Idx | null = null;
let idxP: Promise<unknown> | null = null;
let ctx: AudioContext | null = null;
const packs = new Map<number, Promise<AudioBuffer | null>>();
let src: AudioBufferSourceNode | null = null;
let tok = 0;
let doneNow: ((v: boolean) => void) | null = null;
export const vkey = (t: string): string =>
  String(t || '').trim().replace(/[‘’ʼ`]/g, "'").replace(/[“”"]/g, '').toLowerCase()
    .replace(/[^a-z0-9'?]+/g, ' ').replace(/\s+\?/g, '?').replace(/\s+/g, ' ').trim();
function index(): Promise<unknown> {
  if (!idxP) idxP = fetch('../voice/index.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null))
    .then((j) => { idx = j && j.lines ? j : null; }).catch(() => null);
  void fetch('../voice/trims.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null))
    .then((t) => { if (t && t.trims) trims = t.trims; }).catch(() => null);
  return idxP;
}
void index();
/** Call from a tap / click handler: makes (or wakes) the audio context while the browser allows it. */
export function hubUnlock(): void {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
  } catch { /* ignore */ }
}
// every tap / key press counts as permission to play sound, so the voice is ready before the first sentence
try {
  for (const ev of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(ev, hubUnlock, { capture: true, passive: true });
} catch { /* ignore */ }
async function running(): Promise<AudioContext | null> {
  hubUnlock();
  if (!ctx) return null;
  if (ctx.state !== 'running') {
    await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
  }
  return ctx.state === 'running' ? ctx : null;
}
function pack(a: AudioContext, i: number): Promise<AudioBuffer | null> {
  if (!packs.has(i)) packs.set(i, fetch('../voice/' + idx!.packs[i]).then((r) => r.arrayBuffer())
    .then((b) => a.decodeAudioData(b)).catch(() => null));
  return packs.get(i)!;
}
export function hubStop(): void {
  tok++;
  try { src?.stop(); } catch { /* ignore */ }
  src = null;
  if (doneNow) { const d = doneNow; doneNow = null; d(true); }
}
/** Plays `text`; resolves true when the clip played, false when there is no clip (use the tablet voice). */
export async function hubSay(text: string): Promise<boolean> {
  hubStop();
  const my = tok;
  await index();
  const L = idx && idx.lines[vkey(text)];
  if (!L) return false;
  const a = await running();
  if (!a || my !== tok) return my !== tok;
  const buf = await Promise.race([pack(a, L[0]!), new Promise<null>((r) => setTimeout(() => r(null), 6000))]);
  if (my !== tok) return true;
  if (!buf) return false;
  return new Promise<boolean>((ok) => {
    let settled = false;
    const end = (v: boolean) => { if (settled) return; settled = true; if (doneNow === end) doneNow = null; ok(v); };
    doneNow = end;
    const s = a.createBufferSource(), g = a.createGain();
    const t = trims[vkey(text)];
    const cut = t && t[0] === L[0] && t[1] === L[1] ? t[2]! : 0;
    s.buffer = buf; s.connect(g); g.connect(a.destination);
    s.onended = () => end(true); src = s;
    if (cut) { // skip the click; the 80 ms lead-in becomes a short wait, then an 8 ms fade-in
      const t0 = a.currentTime + 0.08, dur = (L[2]! - cut + 200) / 1000;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1.15, t0 + 0.008);
      s.start(t0, (L[1]! + cut) / 1000, dur);
      setTimeout(() => end(true), (dur + 0.08) * 1000 + 1200);
      return;
    }
    g.gain.value = 1.15;
    const dur = (L[2]! + 200) / 1000;
    s.start(0, Math.max(0, (L[1]! - 80) / 1000), dur);
    setTimeout(() => end(true), dur * 1000 + 1200); // never hang if "ended" is not reported
  });
}
