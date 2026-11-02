// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this game file
/* 🎤 Read Along: karaoke reading with the natural voice pack (lib/voicepack.ts).
   Listen (words light up, the ball bounces on the strong beats) → 👻 Ghost (the words light up with no voice: you read)
   → 🎤 Your turn (the mic checks each word) . Stress dots O/o come from the CMU dictionary (data/phonics.ts). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { KEY_SENTENCES, KEY_PAIRS } from '../data/keySentences';
import { PHON } from '../data/phonics';
import { allEsQuiz } from '../data/esQuiz';
import { speakLine, stopSpeech, canRecognize } from '../lib/speech';
import {
  vpWords, vpPrefetch, estimateWords, getVoiceMode, setVoiceMode, voiceStatus, onVoiceChange, voiceMeMisses, clearVoiceMeMisses,
  loadAllVoices, voiceMisses, clearVoiceMisses, vpKnows, vkey,
} from '../lib/voicepack';
import { useLocks } from '../lib/locks';
import { sfx } from '../lib/sfx';
import './readalong.css';

const shuffle = <T,>(a: T[]): T[] => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; };
const NOT_READABLE = /[_＿\/\[\]()+=…]|\.\.\.|[\u3040-\u30ff\u3400-\u9fff]|\p{Extended_Pictographic}/u;

function routeParts(): string[] {
  try { return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); } catch { return []; }
}
/** complete sentences for this unit (2–14 words, no blanks or slash choices) */
export function readAlongLines(gid: string, sents: string[]): string[] {
  const p = routeParts(); const g = gid || p[0] || ''; const uid = p[0] === g ? (p[1] || '') : '';
  gid = g;
  const keys = uid === 'mix' ? Object.keys(KEY_SENTENCES).filter(k => k.startsWith(gid + '/')) : [gid + '/' + uid];
  const all: string[] = [...(sents || [])];
  keys.forEach(k => { (KEY_SENTENCES[k] || []).forEach(s => all.push(s)); (KEY_PAIRS[k] || []).forEach(([q, a]) => { all.push(q); all.push(a); }); });
  const seen = new Set<string>();
  return all.map(s => String(s).replace(/\s+/g, ' ').trim()).filter(s => {
    const n = s.split(' ').length; const k = vkey(s);
    if (!k || seen.has(k) || NOT_READABLE.test(s) || n < 2 || n > 14 || !/[A-Za-z]/.test(s)) return false;
    seen.add(k); return true;
  });
}

/* ---------- stress: strong words and their beats ---------- */
const WEAK = new Set('a an the and but or so of to in on at for from with by as is am are was were be been do does did have has had can could will would shall should may might must i me my you your he him his she her it its we us our they them their this that these those there not just than then if'.split(' '));
const expand = (w: string) => w.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z']/g, '');
function strongWord(w: string): boolean {
  const x = expand(w);
  if (!x) return false;
  if (/n't$/.test(x) || /^(what|where|who|when|why|how|which|whose|no|yes)$/.test(x)) return true;
  return !WEAK.has(x.replace(/'(m|s|re|ve|ll|d)$/, ''));
}
/** beats of a word: true = the strong (stressed) syllable */
function beatsOf(w: string, strong: boolean): boolean[] {
  const x = expand(w).replace(/'.*$/, '');
  const ph = PHON[x];
  let marks: string[] = [];
  if (ph) marks = (ph.split('|')[1] || '').split(' ').filter(p => /[012]$/.test(p)).map(p => p.slice(-1));
  if (!marks.length) { const n = Math.max(1, (x.match(/[aeiouy]+/g) || []).length - (/[^aeiou]e$/.test(x) && x.length > 3 ? 1 : 0)); marks = Array.from({ length: n }, (_v, i) => (i ? '0' : '1')); }
  const one = marks.indexOf('1') >= 0 ? marks.indexOf('1') : 0;
  return marks.map((_m, i) => strong && i === one);
}

/* ---------- mic ---------- */
const CONTR: Record<string, string> = { "i'm": 'i am', "it's": 'it is', "what's": 'what is', "that's": 'that is', "he's": 'he is', "she's": 'she is', "there's": 'there is', "where's": 'where is', "let's": 'let us', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'can not', "cannot": 'can not', "isn't": 'is not', "aren't": 'are not', "won't": 'will not', "i'd": 'i would', "i'll": 'i will', "you're": 'you are', "we're": 'we are', "they're": 'they are', "i've": 'i have', "how's": 'how is', "who's": 'who is' };
function normWords(s: string): string[] {
  return String(s).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean).flatMap(w => (CONTR[w] || w).split(' '));
}
function listenOnce(): Promise<string[] | null> {
  return new Promise(resolve => {
    try {
      const W: any = window; const R = W.SpeechRecognition || W.webkitSpeechRecognition;
      if (!R) { resolve(null); return; }
      const r = new R(); r.lang = 'en-US'; r.maxAlternatives = 5; r.interimResults = false;
      let done = false; const fin = (v: string[] | null) => { if (!done) { done = true; resolve(v); } };
      r.onresult = (e: any) => { const alts: string[] = []; for (let i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript); fin(alts); };
      r.onerror = () => fin(null); r.onend = () => fin([]);
      r.start(); setTimeout(() => { try { r.stop(); } catch { /* ignore */ } }, 9000);
    } catch { resolve(null); }
  });
}
/** which display words were heard (best alternative wins) */
function checkWords(target: string, alts: string[]): boolean[] {
  const words = target.split(/\s+/);
  let best: boolean[] = words.map(() => false); let bestN = -1;
  alts.forEach(a => {
    const heard = new Set(normWords(a));
    const ok = words.map(w => { const p = normWords(w); return p.length > 0 && p.every(x => heard.has(x)); });
    const n = ok.filter(Boolean).length; if (n > bestN) { bestN = n; best = ok; }
  });
  return best;
}

/* ---------- 🎙️ voice card (everyone: switch; teacher: lines still without a voice) ---------- */
export function VoiceCard() {
  const L = useLocks(); const [, setT] = useState(0); const [copied, setCopied] = useState('');
  useEffect(() => { const off = onVoiceChange(() => setT(t => t + 1)); void loadAllVoices().then(() => setT(t => t + 1)); return off; }, []);
  const st = voiceStatus('natural'); const me = voiceStatus('me'); const mode = getVoiceMode();
  const meName = me.name || 'My voice';
  const missing = useMemo(() => {
    if (!L.teacher || st.state !== 'ok') return [] as [string, string][];
    const m = new Map<string, string>(Object.entries(voiceMisses()));
    try {
      allEsQuiz().forEach(q => [q.q, q.a].forEach(t => {
        const s = String(t || '').trim(); const k = vkey(s);
        if (k && !NOT_READABLE.test(s) && /[A-Za-z]/.test(s) && !vpKnows(s)) m.set(k, s);
      }));
    } catch { /* quiz not loaded */ }
    return Array.from(m.entries()).filter(([k, t]) => !vpKnows(t) && k);
  }, [L.teacher, st.state, st.lines, copied]);
  const copy = async () => {
    const tsv = missing.map(([k, t]) => k + '\t' + t.replace(/\t/g, ' ')).join('\n');
    try { await navigator.clipboard.writeText(tsv); setCopied('✅ Copied ' + missing.length + ' lines. Paste them into step 3 of the voice notebook.'); }
    catch { setCopied('Copy failed: select the box below and copy by hand.'); }
  };
  return (
    <div className="ra-voice u-small">
      <div className="ra-voice-row"><b>🎙️ Voice</b>
        <button className={'ra-chip' + (mode === 'natural' ? ' on' : '')} onClick={() => setVoiceMode('natural')}>🎙️ American</button>
        {(me.state === 'ok' || mode === 'me') && <button className={'ra-chip' + (mode === 'me' ? ' on' : '')} onClick={() => setVoiceMode('me')}>🧑‍🏫 {meName}</button>}
        <button className={'ra-chip' + (mode === 'tablet' ? ' on' : '')} onClick={() => setVoiceMode('tablet')}>🤖 Tablet</button>
      </div>
      <div className="ra-voice-st">{mode === 'tablet' ? 'The tablet’s own voice reads.'
        : mode === 'me' ? (me.state === 'ok' ? '✅ ' + meName + ' · ' + me.lines.toLocaleString() + (me.lines === 1 ? ' line' : ' lines') + ' (others: American voice)' : me.state === 'none' ? 'No teacher voice on the site yet: the American voice reads.' : 'Loading the teacher voice…')
        : st.state === 'ok' ? '✅ Natural voice ready · ' + st.lines.toLocaleString() + ' lines' + (st.made ? ' · made ' + st.made : '')
        : st.state === 'none' ? 'No natural voice on the site yet: the tablet voice reads.' : 'Loading the natural voice…'}</div>
      {L.teacher && mode === 'me' && (() => { const mm = Object.entries(voiceMeMisses()); return <div className="ra-voice-t">
        🧑‍🏫 Lines the American voice read because they are not in {meName} yet: <b>{mm.length}</b>
        {mm.length > 0 && <><button className="ra-chip" onClick={async () => { try { await navigator.clipboard.writeText(mm.map(([k, t]) => k + '\t' + t.replace(/\t/g, ' ')).join('\n')); setCopied('✅ Copied ' + mm.length + ' lines for the my-voice notebook (ONLY_NEW_LINES).'); } catch { setCopied('Copy failed.'); } }}>📋 Copy for the my-voice notebook</button>
          <button className="ra-chip" onClick={() => { clearVoiceMeMisses(); setCopied(''); }}>🧹 Clear list</button></>}
      </div>; })()}
      {L.teacher && st.state === 'ok' && mode !== 'tablet' && <div className="ra-voice-t">
        🧑‍🏫 Lines with no natural voice yet: <b>{missing.length}</b>
        {missing.length > 0 && <><button className="ra-chip" onClick={copy}>📋 Copy for the voice notebook</button>
          <button className="ra-chip" onClick={() => { clearVoiceMisses(); setCopied(''); }}>🧹 Clear list</button></>}
        {copied && <div>{copied}</div>}
        {copied.startsWith('Copy failed') && <textarea readOnly className="ra-tsv" value={missing.map(([k, t]) => k + '\t' + t).join('\n')} />}
      </div>}
    </div>
  );
}

/* ---------- the game ---------- */
type Phase = 'listen' | 'ghost' | 'mic' | 'done';
export function ReadAlong({ ctx }: { ctx: GameCtx }) {
  const pool = useMemo(() => readAlongLines(ctx.gid, ctx.sents), [ctx.gid, ctx.sents]);
  const ROUND = Math.min(ctx.tv ? 5 : 6, pool.length);
  const [list, setList] = useState<string[]>([]);
  const [i, setI] = useState(-1);
  const [lit, setLit] = useState(-1);
  const [hop, setHop] = useState(0);
  const [phase, setPhase] = useState<Phase>('listen');
  const [busy, setBusy] = useState(false);
  const [heard, setHeard] = useState<boolean[] | null>(null);
  const [stars, setStars] = useState<number[]>([]);
  const [msg, setMsg] = useState('');
  const timers = useRef<number[]>([]);
  const alive = useRef(true);
  const mic = !ctx.tv && ctx.speech !== false && canRecognize();
  const clear = () => { timers.current.forEach(t => clearTimeout(t)); timers.current = []; };
  useEffect(() => { alive.current = true; vpPrefetch(pool); return () => { alive.current = false; clear(); stopSpeech(); }; }, []);

  const cur = i >= 0 ? list[i] : '';
  const words = cur ? cur.split(/\s+/) : [];
  const strong = useMemo(() => {
    const t = cur ? vpWords(cur) : null;
    if (t && t.some(w => w.st >= 0)) return t.map(w => w.st >= 0);
    return words.map(strongWord);
  }, [cur]);
  const beats = useMemo(() => words.map((w, k) => beatsOf(w, !!strong[k])), [cur, strong]);

  const light = (k: number, tick = false) => { if (!alive.current) return; setLit(k); setHop(h => h + 1); if (tick && strong[k]) sfx.tick(); };
  const play = (rate = 0.85) => {
    clear(); setBusy(true); setHeard(null); setLit(-1); setMsg('');
    speakLine(cur, rate, { onWord: light, onEnd: () => { if (!alive.current) return; timers.current.push(window.setTimeout(() => { if (alive.current) { setLit(-1); setBusy(false); } }, 350)); } });
  };
  const ghost = () => {
    stopSpeech(); clear(); setPhase('ghost'); setBusy(true); setHeard(null); setLit(-1); setMsg('👻 No voice! Read each word when it lights up.');
    const t = vpWords(cur) || estimateWords(cur, Math.max(900, words.length * 420));
    const slow = 1.25; const start = 900; /* a short "ready…" */
    t.forEach((w, k) => timers.current.push(window.setTimeout(() => light(k, true), start + w.s * slow)));
    const end = t.length ? t[t.length - 1].e : 1000;
    timers.current.push(window.setTimeout(() => { if (!alive.current) return; setLit(-1); setBusy(false); setMsg(ctx.tv ? '👏 Great reading, everyone!' : '👏 Nice! Try 🎤 Your turn.'); }, start + end * slow + 700));
  };
  const yourTurn = async () => {
    stopSpeech(); clear(); setPhase('mic'); setBusy(true); setLit(-1); setHeard(null); setMsg('🎤 Read the sentence now…');
    const alts = await listenOnce();
    if (!alive.current) return;
    setBusy(false);
    if (!alts) { setMsg('The mic did not start. Read it aloud, then tap ✅ Next.'); return; }
    const ok = checkWords(cur, alts); setHeard(ok);
    const share = ok.filter(Boolean).length / Math.max(1, ok.length);
    const s = share >= 0.9 ? 3 : share >= 0.6 ? 2 : share > 0 ? 1 : 0;
    setStars(a => { const b = a.slice(); b[i] = Math.max(b[i] || 0, s); return b; });
    if (s >= 2) sfx.good(); else sfx.bad();
    setMsg(s === 3 ? '🌟 Perfect reading!' : s === 2 ? '👍 Good! Red words: try them again.' : s === 1 ? '💪 Listen once more and try again.' : 'I didn’t hear it. Try again, a little louder!');
  };
  const go = (k: number) => {
    stopSpeech(); clear(); setLit(-1); setHeard(null); setMsg(''); setPhase('listen');
    if (k >= list.length) {
      setI(k); setPhase('done'); sfx.win();
      /* reading practice never punishes the mic: a sentence you listened to and read counts ⭐⭐, a good mic try ⭐⭐⭐ */
      const got = list.map((_s, n) => (mic ? Math.max(2, stars[n] ?? 0) : 3)).reduce((a, b) => a + b, 0);
      ctx.finish(got, list.length * 3, { title: 'Read Along' }); return;
    }
    setI(k);
  };
  useEffect(() => { if (i >= 0 && i < list.length && phase === 'listen') { const t = window.setTimeout(() => play(), 450); return () => clearTimeout(t); } }, [i]);
  const next = () => {
    if (!mic) setStars(a => { const b = a.slice(); b[i] = b[i] ?? 3; return b; });
    go(i + 1);
  };

  if (!pool.length) return <div className="u-start"><div className="u-big">🎤</div><p>This unit has no complete sentences to read yet.</p><VoiceCard /></div>;
  if (i < 0) return (
    <div className="u-start ra-start">
      <div className="u-big">🎤</div>
      <p><b>Read Along</b>: listen and watch the words light up. The ball jumps on the <b>STRONG</b> beats.</p>
      <p>Then 👻 <b>Ghost</b>: the words light up with no voice. You read!{mic ? <> Then 🎤 <b>Your turn</b>: the tablet checks each word.</> : null}</p>
      <p className="u-small">耳で聞いて、光る単語を目で追おう。ボールが跳ねるところが強く読むところ！</p>
      <button className="u-btn u-main u-big-btn" onClick={() => { setList(shuffle(pool).slice(0, ROUND)); setStars([]); setI(0); }}>Start</button>
      <VoiceCard />
    </div>
  );
  if (phase === 'done' || i >= list.length) return null;

  return (
    <div className={'ra-wrap' + (ctx.tv ? ' ra-tv' : '')}>
      <div className="ra-top u-small">Sentence {i + 1} / {list.length} {stars[i] ? '· ' + '⭐'.repeat(stars[i]) : ''}</div>
      <div className="ra-line" aria-live="polite">
        {words.map((w, k) => (
          <span key={k} className={'ra-w' + (strong[k] ? ' strong' : '') + (k === lit ? ' lit' : '') + (k < lit ? ' past' : '') + (heard ? (heard[k] ? ' ok' : ' miss') : '')}>
            <span className="ra-beats" aria-hidden="true">{beats[k].map((b, n) => <i key={n} className={b ? 'big' : ''} />)}</span>
            {k === lit && <span key={'b' + hop} className={'ra-ball' + (strong[k] ? ' big' : '')} aria-hidden="true" />}
            {w}
          </span>
        ))}
      </div>
      <div className="ra-msg">{msg || (phase === 'listen' ? (busy ? '👂 Listen and follow the words…' : 'What next?') : '')}</div>
      <div className="u-row ra-btns">
        <button className="u-btn" disabled={busy && phase !== 'mic'} onClick={() => { setPhase('listen'); play(); }}>🔊 Again</button>
        <button className="u-btn" disabled={busy && phase !== 'mic'} onClick={() => { setPhase('listen'); play(0.55); }}>🐢 Slow</button>
        <button className="u-btn" disabled={busy} onClick={ghost}>👻 Ghost</button>
        {mic && <button className="u-btn" disabled={busy} onClick={yourTurn}>🎤 Your turn</button>}
        <button className="u-btn u-main" disabled={busy && phase === 'mic'} onClick={next}>{i + 1 < list.length ? '✅ Next' : '🏁 Finish'}</button>
      </div>
    </div>
  );
}

export const READALONG_GAMES = { readalong: ReadAlong };
