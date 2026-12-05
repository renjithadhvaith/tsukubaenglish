/* 🎙️ Natural voice pack (Kokoro-82M, Apache-2.0, made in Google Colab by the Learning Hub voice notebook).
   One voice: public/voice/ = 🎙️ American (Kokoro af_heart): index.json + <pack>.mp3. (The 🧑‍🏫 "Mr. Renjith" voice pack was
   removed in v28: it needed a second set of files and often fell back to American anyway.)
   A line missing from the pack is read by the tablet voice.
   index.json: { v, voice, made, packs: [file names], lines: { key: [pack, startMs, durMs, words?] } }
   words = flat triples [start, end, stress] in ms from the clip start (stress = -1 when the word is weak).
   If the pack is missing, the line is unknown, or anything fails, lib/speech.ts falls back to the tablet voice. */

export type VWord = { s: number; e: number; st: number };
type Line = [number, number, number, number[]?];
type Index = { v: number; voice: string; name?: string; made?: string; packs: string[]; lines: Record<string, Line> };
export type VoiceMode = 'natural' | 'tablet';
type PackId = 'natural';
export type VHandlers = { onWord?: (i: number) => void; onEnd?: () => void; onFail?: () => void };

const PREFIX = 'unitarcade.';
function sget<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(PREFIX + k); return v == null ? d : (JSON.parse(v) as T); } catch { return d; }
}
function sset(k: string, v: unknown) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* storage unavailable */ } }

const BASES: Record<PackId, string> = { natural: '/voice/' };
const PRE = 80; /* ms of the silent gap played before a clip (covers mp3 decoder delay) */
const POST = 120;
const MAX_PACKS = 4; /* decoded packs kept in memory (per voice; each ≈ 7 MB) */
const MAX_RAW = 24; /* v30: downloaded (still compressed) packs kept too (each ≈ 0.5 MB), so a pack is downloaded once, not again and again */
/* a pack slower than this: the tablet voice speaks this time. 6 Dec 2026: 2.5 s → 6 s, because on iPad (school Wi-Fi + slower decoding)
   the iPad's own voice kept cutting in for words the American voice has. */
export const WAIT_MS = 6000;

type VState = { id: PackId; base: string; idx: Index | null; state: 'idle' | 'loading' | 'ok' | 'none'; p: Promise<Index | null> | null;
  bufs: Map<number, AudioBuffer>; order: number[]; pending: Map<number, Promise<AudioBuffer | null>>;
  raw: Map<number, Promise<ArrayBuffer | null>> };
const mk = (id: PackId): VState => ({ id, base: BASES[id], idx: null, state: 'idle', p: null, bufs: new Map(), order: [], pending: new Map(), raw: new Map() });
const V: Record<PackId, VState> = { natural: mk('natural') };
let mode: VoiceMode = 'natural';
let modeRead = false;
const subs = new Set<() => void>();
function emit() { subs.forEach(f => { try { f(); } catch { /* ignore */ } }); }
export function onVoiceChange(f: () => void): () => void { subs.add(f); return () => { subs.delete(f); }; }

export function getVoiceMode(): VoiceMode {
  if (!modeRead) {
    modeRead = true;
    /* v31: 🎙️ American is the default on every device. A 🤖 Tablet choice saved before v31 is reset once
       (many tablets and the TV still had it from the days when the American voice was missing). */
    if (!sget<boolean>('voice.v31', false)) { sset('voice.v31', true); sset('voice.mode', 'natural'); }
    const m = sget<string>('voice.mode', 'natural'); mode = m === 'tablet' ? m : 'natural'; /* an old saved 'me' choice becomes American */
  }
  return mode;
}
/* ⚡ the voice list (≈230 KB) loads once the page has finished loading and the browser is idle, so it never competes
   with Home's first paint (15 Nov 2026). A line spoken before that simply loads it first (speakLine waits for it). */
if (typeof window !== 'undefined') {
  const warm = () => { try { chain().forEach(v => { if (v.state === 'idle') void loadVoiceIndex(v.id); }); } catch { /* ignore */ } };
  const idle = () => { const ric = (window as any).requestIdleCallback; if (ric) ric(warm, { timeout: 2500 }); else setTimeout(warm, 800); };
  if (document.readyState === 'complete') setTimeout(idle, 0); else window.addEventListener('load', () => setTimeout(idle, 0), { once: true });
}
export function setVoiceMode(m: VoiceMode) { mode = m; modeRead = true; sset('voice.mode', m); emit(); }
/** voices to try, best first */
function chain(): VState[] { return getVoiceMode() === 'tablet' ? [] : [V.natural]; }

/** The lookup key for a spoken line. Same rule in the line extractor, so keep it in one place. */
export function vkey(text: string): string {
  const t = String(text == null ? '' : text).trim();
  if (/^[A-Za-z][.!]?$/.test(t)) return 'letter:' + t.charAt(0).toUpperCase();
  return t.replace(/[\u2018\u2019\u02BC`]/g, "'").replace(/[\u201C\u201D"]/g, '').toLowerCase()
    .replace(/[^a-z0-9'?]+/g, ' ').replace(/\s+\?/g, '?').replace(/\s+/g, ' ').trim();
}

/* ✂️ Dec 2026: some short clips start with a click left over from the carrier word "Next." ("t-hotel").
   trims.json says how many ms to skip; it applies only while the line is still at the same pack + offset. */
let TRIMS: Record<string, [number, number, number]> = {};
export function trimOf(text: string, L: Line): number { const t = TRIMS[vkey(text)]; return t && t[0] === L[0] && t[1] === L[1] ? t[2] : 0; }
export function loadVoiceIndex(id: PackId = 'natural'): Promise<Index | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return Promise.resolve(null);
  const v = V[id];
  if (v.p) return v.p;
  v.state = 'loading';
  v.p = fetch(v.base + 'index.json', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : null))
    .then((j: unknown) => {
      const x = j as Index | null;
      if (x && typeof x === 'object' && x.lines && Array.isArray(x.packs)) { v.idx = x; v.state = 'ok'; } else v.state = 'none';
      if (v.state === 'ok') void fetch(v.base + 'trims.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).then((t: any) => { if (t && t.trims) TRIMS = t.trims; }).catch(() => { /* no trims */ });
      emit(); return v.idx;
    })
    .catch(() => { v.state = 'none'; emit(); return null; });
  return v.p;
}
/** the voice index (for the voice card) */
export function loadAllVoices(): Promise<unknown> { return loadVoiceIndex('natural'); }

export function voiceStatus(id: PackId = 'natural'): { state: 'idle' | 'loading' | 'ok' | 'none'; lines: number; voice: string; name: string; made: string } {
  const x = V[id].idx;
  return { state: V[id].state, lines: x ? Object.keys(x.lines).length : 0, voice: x ? x.voice : '', name: x && x.name ? x.name : '', made: x && x.made ? x.made : '' };
}

/* ---------- audio ---------- */
let ac: AudioContext | null = null;
/** the one AudioContext of the app (the game sounds in lib/sfx.ts use it too: one audio engine instead of two) */
export function sharedAudio(): AudioContext | null { return typeof window === 'undefined' ? null : getAC(); }
function getAC(): AudioContext | null {
  if (ac) return ac;
  try {
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const C = w.AudioContext || w.webkitAudioContext;
    if (!C) return null;
    /* 🛠️ 27 Nov 2026: use the device's own sample rate. A forced 24 kHz context makes iPhone/iPad Safari play the
       voice clips too fast and high (the "fast frog" bug), especially after the mic or another sound used the audio. */
    ac = new C();
  } catch { ac = null; }
  return ac;
}
let sessionSet = false;
function playbackSession() {
  /* iPad: play the voice even when the silent switch is on (like the tablet voice did) */
  if (sessionSet) return; sessionSet = true;
  try { const n = navigator as unknown as { audioSession?: { type: string } }; if (n.audioSession) n.audioSession.type = 'playback'; } catch { /* ignore */ }
}
if (typeof window !== 'undefined') {
  const unlock = () => { const c = getAC(); if (c && c.state !== 'running') c.resume().catch(() => { /* needs a tap */ }); };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  /* back from another app: the audio was suspended (iPad: "interrupted"); stop any half line and try to wake it */
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (ac && ac.state !== 'running') ac.resume().catch(() => { /* the next tap wakes it */ }); } else vpStop(); });
  /* load the small index a moment after start, so the first word is already natural */
  window.setTimeout(() => { chain().forEach(v => { void loadVoiceIndex(v.id); }); }, 1200);
}

function touch(v: VState, i: number) { const k = v.order.indexOf(i); if (k >= 0) v.order.splice(k, 1); v.order.push(i); }
function loadPack(v: VState, i: number): Promise<AudioBuffer | null> {
  const have = v.bufs.get(i); if (have) { touch(v, i); return Promise.resolve(have); }
  const wait = v.pending.get(i); if (wait) return wait;
  const c = getAC();
  if (!c) return Promise.resolve(null);
  const bytes = fetchRaw(v, i); if (!bytes) return Promise.resolve(null);
  const p = bytes
    .then(ab => { if (!ab) throw new Error('pack'); return ab.slice(0); }) /* decoding empties the buffer: decode a copy, keep the download */
    .then(ab => new Promise<AudioBuffer>((res, rej) => {
      const r = c.decodeAudioData(ab, res, rej) as unknown as Promise<AudioBuffer> | undefined;
      if (r && typeof r.then === 'function') r.then(res, rej);
    }))
    .then(buf => {
      v.bufs.set(i, buf); touch(v, i);
      while (v.order.length > MAX_PACKS) { const old = v.order.shift(); if (old != null) v.bufs.delete(old); }
      return buf;
    })
    .catch(() => null)
    .finally(() => { v.pending.delete(i); });
  v.pending.set(i, p);
  return p;
}

/** download a pack (once; kept compressed in memory) */
function fetchRaw(v: VState, i: number): Promise<ArrayBuffer | null> | null {
  const name = v.idx ? v.idx.packs[i] : undefined; if (!name) return null;
  const have = v.raw.get(i);
  if (have) { v.raw.delete(i); v.raw.set(i, have); return have; } /* newest last */
  const p = fetch(v.base + name).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  p.then(ab => { if (!ab && v.raw.get(i) === p) v.raw.delete(i); }); /* failed: try again next time */
  v.raw.set(i, p);
  while (v.raw.size > MAX_RAW) { const old = v.raw.keys().next().value; if (old == null) break; v.raw.delete(old); }
  return p;
}
/** Download (not decode) the packs for these lines now, so the voice is ready when the line comes. Cheap: call it per round. */
export function vpWarm(texts: string[]) {
  if (typeof window === 'undefined') return;
  const vs = chain(); if (!vs.length) return;
  void Promise.all(vs.map(v => loadVoiceIndex(v.id))).then(() => {
    texts.forEach(t => { const g = pick(t); if (g) void fetchRaw(g.v, g.L[0]); });
  });
}
/** A line the American voice really has (for the 🎛️ Knobs test button). */
export function vpSampleLine(): string | null {
  const x = V.natural.idx; if (!x) return null;
  const want = ['hello everyone', "let's enjoy english", 'nice to meet you', 'how are you', 'good morning'];
  for (const w of want) { const k = Object.keys(x.lines).find(q => q.startsWith(w)); if (k) return k; }
  return Object.keys(x.lines).find(k => k.split(' ').length >= 4 && !k.startsWith('letter:')) || null;
}

function lineIn(v: VState, text: string): Line | null {
  if (!v.idx) return null;
  const L = v.idx.lines[vkey(text)];
  return L && L.length >= 3 ? L : null;
}
/** the voice (and line) that will read this text now */
function pick(text: string): { v: VState; L: Line } | null {
  for (const v of chain()) { const L = lineIn(v, text); if (L) return { v, L }; }
  /* v31: a cheer the pack doesn't have yet ("Great job!", "Well done!") → a cheer it does have, still in the American voice */
  const alts = CHEER[vkey(text)];
  if (alts) for (const v of chain()) for (const a of alts) { const L = lineIn(v, a); if (L) return { v, L }; }
  return null;
}
const CHEERS = ['good job', 'great', 'amazing', 'perfect', 'fantastic', 'wonderful', 'nice', 'wow', 'cool', 'good'];
const CHEER: Record<string, string[]> = {};
['great job', 'well done', 'nice job', 'excellent', 'awesome', 'super', 'very good', 'you did it', 'you win', 'nice work', 'good work',
  'great job you can play now', 'you found the way out', 'four in a row', 'checkmate', 'splat', 'what a nice house', 'yay', 'hooray',
  'great', 'amazing', 'perfect', 'fantastic', 'wonderful', 'good job', 'nice', 'cool', 'wow', 'good']
  .forEach(k => { CHEER[k] = CHEERS.filter(c => c !== k); });
/** cheers used by the games that the voice notebook should make next time (shown in the 🎤 Read Along teacher list) */
export const CHEER_LINES = ['Great job!', 'Well done!', 'Nice job!', 'Excellent!', 'Awesome!', 'Super!', 'You did it!', 'You win!', 'Checkmate!',
  'Four in a row!', 'You found the way out!', 'Great job! You can play now!', 'What a nice house!', 'Splat!', 'Double!', 'Triple!', 'Super combo!'];
/** Word timings of a line (ms from the clip start), or an even estimate when the pack has none. */
export function vpWords(text: string): VWord[] | null {
  const got = pick(text); if (!got) return null;
  const L = got.L;
  const n = String(text).trim().split(/\s+/).filter(Boolean).length;
  const f = L[3];
  if (f && f.length === n * 3) {
    const out: VWord[] = [];
    for (let i = 0; i < n; i++) out.push({ s: f[i * 3] ?? 0, e: f[i * 3 + 1] ?? 0, st: f[i * 3 + 2] ?? -1 });
    return out;
  }
  return estimateWords(text, L[2]);
}
export function estimateWords(text: string, durMs: number): VWord[] {
  const ws = String(text).trim().split(/\s+/).filter(Boolean);
  const weight = ws.map(w => Math.max(1, w.replace(/[^A-Za-z0-9]/g, '').length) + 2);
  const tot = weight.reduce((a, b) => a + b, 0) || 1;
  let t = 0;
  return ws.map((_w, i) => { const d = (durMs * (weight[i] ?? 1)) / tot; const s = t; t += d; return { s, e: t, st: -1 }; });
}
export function vpHas(text: string): boolean { return !!pick(text); }
/** Start decoding the packs for these lines (a game can call this on its start screen). */
export function vpPrefetch(texts: string[]) {
  if (typeof window === 'undefined') return;
  const vs = chain();
  void Promise.all(vs.map(v => loadVoiceIndex(v.id))).then(() => {
    const want = new Map<VState, Set<number>>();
    texts.forEach(t => { const g = pick(t); if (g) { const s0 = want.get(g.v) || new Set<number>(); s0.add(g.L[0]); want.set(g.v, s0); } });
    want.forEach((set, v) => { Array.from(set).slice(0, MAX_PACKS - 1).forEach(i => { void loadPack(v, i); }); });
  });
}

/* ---------- lines the pack does not have yet (for the next notebook run) ---------- */
const MISS = 'voice.miss';
let miss: Record<string, string> | null = null;
function logMiss(k: string, text: string) {
  if (!/[a-z]/.test(k) || text.length > 220 || /[\u3040-\u30ff\u3400-\u9fff]/.test(text)) return;
  if (!miss) miss = sget<Record<string, string>>(MISS, {});
  if (miss[k] != null || Object.keys(miss).length >= 600) return;
  miss[k] = text; sset(MISS, miss);
}
export function voiceMisses(): Record<string, string> { if (!miss) miss = sget<Record<string, string>>(MISS, {}); return miss; }
export function clearVoiceMisses() { miss = {}; sset(MISS, {}); emit(); }
/** Keys the pack already has (to check lists like teacher quiz questions). */
export function vpKnows(text: string): boolean { return !!lineIn(V.natural, text); }
/** every key the American voice list has (for the teacher's short-word fix list, lib/shortfix.ts) */
export function voiceKeys(): string[] { const x = V.natural.idx; return x ? Object.keys(x.lines) : []; }

/* ---------- play ---------- */
/** Locked pronunciation rate: Kokoro American clips ALWAYS play at native 1.0x speed. */
export const PRONUNCIATION_RATE = 1.0 as const;
let tok = 0;
let loadingTok = 0;
let src: AudioBufferSourceNode | null = null;
let timers: number[] = [];
/** is a voice-pack line playing or loading right now? */
export function vpBusy(): boolean { return !!(src || (loadingTok !== 0 && loadingTok === tok)); }
export function vpStop() {
  tok++;
  loadingTok = 0;
  timers.forEach(t => clearTimeout(t)); timers = [];
  if (src) { try { src.onended = null; src.stop(); } catch { /* already stopped */ } src = null; }
}

/** Extract the raw PCM slice and word timings of a Kokoro line for Voice Mirror waveform / stress analysis. */
export async function vpSlicePCM(text: string): Promise<{ sampleRate: number; pcm: Float32Array; durationMs: number; words: VWord[] | null } | null> {
  if (typeof window === 'undefined') return null;
  await loadVoiceIndex('natural');
  const got = pick(text);
  if (!got) return null;
  const buf = await loadPack(got.v, got.L[0]);
  if (!buf) return null;
  const cut = trimOf(text, got.L);
  const off = Math.max(0, (got.L[1] + cut) / 1000);
  const dur = Math.max(0.05, Math.min((got.L[2] - cut) / 1000, buf.duration - off));
  const sr = buf.sampleRate;
  const ch = buf.getChannelData(0);
  const startIdx = Math.max(0, Math.floor(off * sr));
  const endIdx = Math.min(ch.length, startIdx + Math.floor(dur * sr));
  const pcm = ch.slice(startIdx, endIdx);
  return { sampleRate: sr, pcm, durationMs: dur * 1000, words: vpWords(text) };
}

/** Play a line from the pack at locked 1.0 rate. Returns false when the pack can't do it (then use the tablet voice now).
    When it returns true, it may still call onFail later (pack failed or too slow): use the tablet voice then. */
export function vpPlay(text: string, _rate: number = PRONUNCIATION_RATE, h: VHandlers = {}): boolean {
  if (typeof window === 'undefined') return false;
  const vs = chain(); if (!vs.length) return false;
  if (vs.some(v => v.state === 'idle')) vs.forEach(v => { void loadVoiceIndex(v.id); });
  const k = vkey(text); if (!k) return false;
  /* the list is still loading (the first taps after opening): wait for it, rather than letting the tablet voice speak */
  const nat = V.natural;
  if (!pick(text) && (nat.state === 'idle' || nat.state === 'loading') && nat.p) {
    const my = ++tok; loadingTok = my; const t0 = Date.now();
    void nat.p.then(() => {
      if (my !== tok) return;
      loadingTok = 0;
      if (Date.now() - t0 > WAIT_MS || !vpPlayNow(text, h)) { if (h.onFail) h.onFail(); }
    });
    return true;
  }
  return vpPlayNow(text, h);
}
function vpPlayNow(text: string, h: VHandlers): boolean {
  const k = vkey(text); if (!k) return false;
  const got = pick(text);
  if (!got) { if (V.natural.state === 'ok') logMiss(k, String(text)); return false; }
  vpStop();
  const my = ++tok; loadingTok = my; const t0 = Date.now();
  playbackSession();
  const tryVoice = (g: { v: VState; L: Line }) => {
    void loadPack(g.v, g.L[0]).then(buf => {
      if (my !== tok) return;
      loadingTok = 0;
      if (buf && Date.now() - t0 <= WAIT_MS) { begin(buf, g.L, text, my, h); return; }
      if (h.onFail) h.onFail(); /* pack failed or too slow: the tablet voice speaks */
    });
  };
  tryVoice(got);
  return true;
}

function begin(buf: AudioBuffer, L: Line, text: string, my: number, h: VHandlers) {
  const c = getAC();
  if (!c) { if (h.onFail) h.onFail(); return; }
  const cut = trimOf(text, L); /* a trimmed clip starts after the click, after the same PRE pause, with a short fade-in */
  const off = cut ? (L[1] + cut) / 1000 : Math.max(0, (L[1] - PRE) / 1000);
  const dur = Math.max(0.05, Math.min((L[2] - cut + (cut ? 0 : PRE) + POST) / 1000, buf.duration - off));
  const words = h.onWord ? vpWords(text) : null;
  const sched = () => {
    const fn = h.onWord; if (!fn || !words) return;
    words.forEach((w, i) => { timers.push(window.setTimeout(() => { if (my === tok) fn(i); }, PRE + Math.max(0, w.s - cut))); });
  };
  if (my !== tok) return;
  const go = () => {
    if (my !== tok) return;
    try {
      const s = c.createBufferSource();
      s.buffer = buf;
      s.playbackRate.value = PRONUNCIATION_RATE; /* Locked 1.0 — never sped up or slowed down */
      if (cut) { const g = c.createGain(); const t0 = c.currentTime + PRE / 1000; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + .008); s.connect(g); g.connect(c.destination); }
      else s.connect(c.destination);
      s.onended = () => { if (my === tok) { src = null; if (h.onEnd) h.onEnd(); } };
      src = s; if (cut) s.start(c.currentTime + PRE / 1000, off, dur); else s.start(0, off, dur); sched();
    } catch { if (h.onFail) h.onFail(); }
  };
  if (c.state === 'running') go();
  else {
    /* iPad: a context "interrupted" by another app can leave resume() pending for ever, so the word was silent; give it 1.5 s */
    let settled = false;
    const fail = () => { if (settled) return; settled = true; if (my === tok && h.onFail) h.onFail(); };
    const t = window.setTimeout(() => { if (c.state === 'running') { settled = true; go(); } else fail(); }, 1500);
    c.resume().then(() => { if (settled) return; settled = true; clearTimeout(t); go(); }).catch(() => { clearTimeout(t); fail(); });
  }
}
