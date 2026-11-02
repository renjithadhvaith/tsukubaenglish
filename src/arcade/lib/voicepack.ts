/* 🎙️ Natural voice pack (Kokoro-82M, Apache-2.0, made in Google Colab by the Learning Hub voice notebook).
   Two voices: public/voice/ = 🎙️ American (Kokoro af_heart), public/voice-me/ = 🧑‍🏫 the teacher's own voice
   (Kokoro American speech converted to the teacher's voice with CosyVoice). Each folder: index.json + <pack>.mp3.
   A line missing from the teacher pack is read by the American pack, then by the tablet voice.
   index.json: { v, voice, made, packs: [file names], lines: { key: [pack, startMs, durMs, words?] } }
   words = flat triples [start, end, stress] in ms from the clip start (stress = -1 when the word is weak).
   If the pack is missing, the line is unknown, or anything fails, lib/speech.ts falls back to the tablet voice. */

export type VWord = { s: number; e: number; st: number };
type Line = [number, number, number, number[]?];
type Index = { v: number; voice: string; name?: string; made?: string; packs: string[]; lines: Record<string, Line> };
export type VoiceMode = 'natural' | 'me' | 'tablet';
type PackId = 'natural' | 'me';
export type VHandlers = { onWord?: (i: number) => void; onEnd?: () => void; onFail?: () => void };

const PREFIX = 'unitarcade.';
function sget<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(PREFIX + k); return v == null ? d : (JSON.parse(v) as T); } catch { return d; }
}
function sset(k: string, v: unknown) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* storage unavailable */ } }

const BASES: Record<PackId, string> = { natural: '/voice/', me: '/voice-me/' };
const PRE = 80; /* ms of the silent gap played before a clip (covers mp3 decoder delay) */
const POST = 120;
const MAX_PACKS = 4; /* decoded packs kept in memory (per voice; each ≈ 7 MB) */
const WAIT_MS = 2500; /* a pack slower than this: the next voice speaks this time */
const WAIT_ME_MS = 9000; /* the teacher's own voice was chosen on purpose: wait longer for it (big packs on 4G) */

type VState = { id: PackId; base: string; idx: Index | null; state: 'idle' | 'loading' | 'ok' | 'none'; p: Promise<Index | null> | null;
  bufs: Map<number, AudioBuffer>; order: number[]; pending: Map<number, Promise<AudioBuffer | null>> };
const mk = (id: PackId): VState => ({ id, base: BASES[id], idx: null, state: 'idle', p: null, bufs: new Map(), order: [], pending: new Map() });
const V: Record<PackId, VState> = { natural: mk('natural'), me: mk('me') };
let mode: VoiceMode = 'natural';
let modeRead = false;
const subs = new Set<() => void>();
function emit() { subs.forEach(f => { try { f(); } catch { /* ignore */ } }); }
export function onVoiceChange(f: () => void): () => void { subs.add(f); return () => { subs.delete(f); }; }

export function getVoiceMode(): VoiceMode {
  if (!modeRead) {
    modeRead = true;
    /* v28: open the app once with ?voice=me (Mr. Renjith), ?voice=american or ?voice=tablet to set this device without signing in as teacher */
    try { const q = (new URLSearchParams(window.location.search).get('voice') || '').toLowerCase(); const map: Record<string, VoiceMode> = { me: 'me', american: 'natural', natural: 'natural', tablet: 'tablet' }; if (map[q]) sset('voice.mode', map[q]); } catch { /* ignore */ }
    const m = sget<string>('voice.mode', 'natural'); mode = m === 'tablet' || m === 'me' ? m : 'natural'; }
  return mode;
}
if (typeof window !== 'undefined') setTimeout(() => { try { chain().forEach(v => { if (v.state === 'idle') void loadVoiceIndex(v.id); }); } catch { /* ignore */ } }, 0);
export function setVoiceMode(m: VoiceMode) { mode = m; modeRead = true; sset('voice.mode', m); emit(); if (m === 'me') void loadVoiceIndex('me'); }
/** voices to try, best first */
function chain(): VState[] { const m = getVoiceMode(); return m === 'tablet' ? [] : m === 'me' ? [V.me, V.natural] : [V.natural]; }

/** The lookup key for a spoken line. Same rule in the line extractor, so keep it in one place. */
export function vkey(text: string): string {
  const t = String(text == null ? '' : text).trim();
  if (/^[A-Za-z][.!]?$/.test(t)) return 'letter:' + t.charAt(0).toUpperCase();
  return t.replace(/[\u2018\u2019\u02BC`]/g, "'").replace(/[\u201C\u201D"]/g, '').toLowerCase()
    .replace(/[^a-z0-9'?]+/g, ' ').replace(/\s+\?/g, '?').replace(/\s+/g, ' ').trim();
}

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
      emit(); return v.idx;
    })
    .catch(() => { v.state = 'none'; emit(); return null; });
  return v.p;
}
/** v28: how the two voices compare (needs both lists loaded): sizes, and how many lines only one of them has */
export function voiceGap(): { american: number; me: number; diff: number; onlyAmerican: number; onlyMe: number } | null {
  const a = V.natural.idx, m = V.me.idx; if (!a || !m) return null;
  const ak = Object.keys(a.lines), mk = Object.keys(m.lines);
  return { american: ak.length, me: mk.length, diff: ak.length - mk.length, onlyAmerican: ak.filter(k => !(k in m.lines)).length, onlyMe: mk.filter(k => !(k in a.lines)).length };
}
/** both voice indexes (for the voice card) */
export function loadAllVoices(): Promise<unknown> { return Promise.all([loadVoiceIndex('natural'), loadVoiceIndex('me')]); }

export function voiceStatus(id: PackId = 'natural'): { state: 'idle' | 'loading' | 'ok' | 'none'; lines: number; voice: string; name: string; made: string } {
  const x = V[id].idx;
  return { state: V[id].state, lines: x ? Object.keys(x.lines).length : 0, voice: x ? x.voice : '', name: x && x.name ? x.name : '', made: x && x.made ? x.made : '' };
}

/* ---------- audio ---------- */
let ac: AudioContext | null = null;
function getAC(): AudioContext | null {
  if (ac) return ac;
  try {
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const C = w.AudioContext || w.webkitAudioContext;
    if (!C) return null;
    try { ac = new C({ sampleRate: 24000 }); } catch { ac = new C(); } /* 24 kHz = half the memory of 48 kHz */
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

/* v27: audio files (packs) that failed to download, so the teacher can see "the file is missing" instead of just hearing the American voice */
const badPacks = new Set<string>();
export function voiceBadPacks(id: PackId = 'me'): string[] { return Array.from(badPacks).filter(x => x.startsWith(id + ':')).map(x => x.slice(id.length + 1)); }
/** Ask the server for every audio file named in the voice list (one tiny request each) and report the ones that are not there. */
export async function checkVoiceFiles(id: PackId = 'me'): Promise<{ total: number; missing: string[]; error?: string }> {
  const x = await loadVoiceIndex(id);
  if (!x) return { total: 0, missing: [], error: 'The voice list (index.json) was not found.' };
  const v = V[id]; const missing: string[] = []; let k = 0;
  const one = async () => {
    while (k < x.packs.length) {
      const name = x.packs[k++]; if (!name) continue;
      try {
        let r = await fetch(v.base + name, { method: 'HEAD', cache: 'no-cache' });
        if (r.status === 405 || r.status === 501) r = await fetch(v.base + name, { headers: { Range: 'bytes=0-0' }, cache: 'no-cache' });
        if (!r.ok) missing.push(name); else badPacks.delete(id + ':' + name);
      } catch { missing.push(name); }
    }
  };
  await Promise.all([one(), one(), one(), one(), one(), one()]);
  missing.forEach(n => badPacks.add(id + ':' + n)); emit();
  return { total: x.packs.length, missing: missing.sort() };
}

function touch(v: VState, i: number) { const k = v.order.indexOf(i); if (k >= 0) v.order.splice(k, 1); v.order.push(i); }
function loadPack(v: VState, i: number): Promise<AudioBuffer | null> {
  const have = v.bufs.get(i); if (have) { touch(v, i); return Promise.resolve(have); }
  const wait = v.pending.get(i); if (wait) return wait;
  const c = getAC(); const name = v.idx ? v.idx.packs[i] : undefined;
  if (!c || !name) return Promise.resolve(null);
  const p = fetch(v.base + name)
    .then(r => { if (!r.ok) throw new Error('pack ' + r.status); return r.arrayBuffer(); })
    .then(ab => new Promise<AudioBuffer>((res, rej) => {
      const r = c.decodeAudioData(ab, res, rej) as unknown as Promise<AudioBuffer> | undefined;
      if (r && typeof r.then === 'function') r.then(res, rej);
    }))
    .then(buf => {
      v.bufs.set(i, buf); touch(v, i);
      while (v.order.length > MAX_PACKS) { const old = v.order.shift(); if (old != null) v.bufs.delete(old); }
      return buf;
    })
    .catch(() => { badPacks.add(v.id + ':' + name); return null; })
    .finally(() => { v.pending.delete(i); });
  v.pending.set(i, p);
  return p;
}

function lineIn(v: VState, text: string): Line | null {
  if (!v.idx) return null;
  const L = v.idx.lines[vkey(text)];
  return L && L.length >= 3 ? L : null;
}
/** the voice (and line) that will read this text now */
function pick(text: string): { v: VState; L: Line } | null {
  for (const v of chain()) { const L = lineIn(v, text); if (L) return { v, L }; }
  return null;
}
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
/* lines the teacher's own voice does not have yet (read by the American voice instead) */
const MISS_ME = 'voice.miss.me';
let missMe: Record<string, string> | null = null;
function logMeMiss(k: string, text: string) {
  if (!/[a-z]/.test(k) || text.length > 220 || /[\u3040-\u30ff\u3400-\u9fff]/.test(text)) return;
  if (!missMe) missMe = sget<Record<string, string>>(MISS_ME, {});
  if (missMe[k] != null || Object.keys(missMe).length >= 1500) return;
  missMe[k] = text; sset(MISS_ME, missMe); emit();
}
export function voiceMeMisses(): Record<string, string> { if (!missMe) missMe = sget<Record<string, string>>(MISS_ME, {}); return missMe; }
export function clearVoiceMeMisses() { missMe = {}; sset(MISS_ME, {}); emit(); }
/** a small note when the American voice reads instead of the teacher's own voice (at most every 25 s) */
let noteAt = 0;
function fallbackNote(why: 'line' | 'file' = 'line') {
  if (typeof document === 'undefined' || Date.now() - noteAt < 25000) return; noteAt = Date.now();
  const nm = (V.me.idx && V.me.idx.name) || 'my voice';
  const d = document.createElement('div'); d.setAttribute('role', 'status');
  d.textContent = why === 'file' ? '🎙️ American voice: ' + nm + '’s audio file could not be loaded (Knobs → Check audio files)' : '🎙️ American voice: this sentence is not recorded in ' + nm + ' yet';
  d.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2000;max-width:92vw;padding:.45rem .8rem;border-radius:14px;background:#1F2547;color:#fff;font:700 14px/1.3 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);opacity:0;transition:opacity .25s';
  document.body.appendChild(d); requestAnimationFrame(() => { d.style.opacity = '1'; });
  setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 300); }, 3200);
}
export function voiceMisses(): Record<string, string> { if (!miss) miss = sget<Record<string, string>>(MISS, {}); return miss; }
export function clearVoiceMisses() { miss = {}; sset(MISS, {}); emit(); }
/** Keys the pack already has (to check lists like teacher quiz questions). */
export function vpKnows(text: string): boolean { return !!lineIn(V.natural, text); }

/* ---------- play ---------- */
let tok = 0;
let src: AudioBufferSourceNode | null = null;
let el: HTMLAudioElement | null = null;
let timers: number[] = [];
export function vpStop() {
  tok++;
  timers.forEach(t => clearTimeout(t)); timers = [];
  if (src) { try { src.onended = null; src.stop(); } catch { /* already stopped */ } src = null; }
  if (el) { try { el.onended = null; el.pause(); } catch { /* ignore */ } el = null; }
}

function wavBlob(buf: AudioBuffer, offS: number, durS: number): Blob {
  const rate = buf.sampleRate; const ch = buf.getChannelData(0);
  const a = Math.max(0, Math.floor(offS * rate)); const b = Math.min(ch.length, a + Math.floor(durS * rate));
  const n = Math.max(0, b - a);
  const out = new DataView(new ArrayBuffer(44 + n * 2));
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); out.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, rate, true); out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true);
  str(36, 'data'); out.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, ch[a + i] ?? 0)); out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
  return new Blob([out.buffer], { type: 'audio/wav' });
}

/** Play a line from the pack. Returns false when the pack can't do it (then use the tablet voice now).
    When it returns true, it may still call onFail later (pack failed or too slow): use the tablet voice then. */
export function vpPlay(text: string, rate: number, h: VHandlers = {}): boolean {
  if (typeof window === 'undefined') return false;
  const vs = chain(); if (!vs.length) return false;
  if (vs.some(v => v.state === 'idle')) vs.forEach(v => { void loadVoiceIndex(v.id); });
  const k = vkey(text); if (!k) return false;
  /* 🧑‍🏫 the teacher's voice was chosen but its list is still loading: wait for it (before, the American voice
     read these lines at once — "I chose my voice but the American voice played", Nov 2026) */
  if (getVoiceMode() === 'me' && V.me.state === 'loading' && V.me.p) {
    const my0 = ++tok; const t00 = Date.now();
    void V.me.p.then(() => { if (my0 !== tok) return; if (Date.now() - t00 > WAIT_ME_MS || !vpPlayNow(text, rate, h)) { if (h.onFail) h.onFail(); } });
    return true;
  }
  return vpPlayNow(text, rate, h);
}
function vpPlayNow(text: string, rate: number, h: VHandlers): boolean {
  const k = vkey(text); if (!k) return false;
  const got = pick(text);
  if (!got) { if (V.natural.state === 'ok') logMiss(k, String(text)); return false; }
  if (getVoiceMode() === 'me' && got.v.id !== 'me') { logMeMiss(k, String(text)); fallbackNote(); }
  vpStop();
  const my = ++tok; const t0 = Date.now();
  playbackSession();
  const tryVoice = (g: { v: VState; L: Line }) => {
    void loadPack(g.v, g.L[0]).then(buf => {
      if (my !== tok) return;
      if (buf && Date.now() - t0 <= (g.v.id === 'me' ? WAIT_ME_MS : WAIT_MS)) { begin(buf, g.L, text, rate, my, h); return; }
      /* teacher pack failed: try the American pack before the tablet voice */
      const L2 = g.v.id === 'me' ? lineIn(V.natural, text) : null;
      if (L2 && Date.now() - t0 <= WAIT_ME_MS) { fallbackNote('file'); tryVoice({ v: V.natural, L: L2 }); }
      else if (h.onFail) h.onFail();
    });
  };
  tryVoice(got);
  return true;
}

function begin(buf: AudioBuffer, L: Line, text: string, rate: number, my: number, h: VHandlers) {
  const c = getAC();
  if (!c) { if (h.onFail) h.onFail(); return; }
  const off = Math.max(0, (L[1] - PRE) / 1000);
  const dur = Math.max(0.05, Math.min((L[2] + PRE + POST) / 1000, buf.duration - off));
  const words = h.onWord ? vpWords(text) : null;
  const sched = (pr: number) => {
    const fn = h.onWord; if (!fn || !words) return;
    words.forEach((w, i) => { timers.push(window.setTimeout(() => { if (my === tok) fn(i); }, (PRE + w.s) / pr)); });
  };
  const viaNode = () => {
    if (my !== tok) return;
    const go = () => {
      if (my !== tok) return;
      try {
        const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination);
        s.onended = () => { if (my === tok) { src = null; if (h.onEnd) h.onEnd(); } };
        src = s; s.start(0, off, dur); sched(1);
      } catch { if (h.onFail) h.onFail(); }
    };
    if (c.state === 'running') go();
    else c.resume().then(go).catch(() => { if (my === tok && h.onFail) h.onFail(); });
  };
  /* 🐢 slow / 🐇 fast: an <audio> copy of the clip that keeps the pitch (Web Audio would make it deep or squeaky) */
  const want = rate / 0.85;
  if (want < 0.88 || want > 1.1) {
    try {
      const pr = Math.max(0.6, Math.min(1.3, want));
      const url = URL.createObjectURL(wavBlob(buf, off, dur));
      const a = new Audio(url);
      const pa = a as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean; mozPreservesPitch?: boolean };
      pa.preservesPitch = true; pa.webkitPreservesPitch = true; pa.mozPreservesPitch = true;
      a.playbackRate = pr;
      a.onended = () => { URL.revokeObjectURL(url); if (my === tok) { el = null; if (h.onEnd) h.onEnd(); } };
      el = a;
      a.play().then(() => { if (my === tok) sched(pr); }).catch(() => { URL.revokeObjectURL(url); if (my === tok) { el = null; viaNode(); } });
      return;
    } catch { /* fall through to normal speed */ }
  }
  viaNode();
}
