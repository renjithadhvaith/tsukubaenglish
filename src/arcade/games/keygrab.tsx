// @ts-nocheck -- checked by Learning Hub tests (tsc on the engine via the bot, build + Chromium); skip strict type rules for this UI file
/* 🔑 Keyword Grab (v34, 2026-11): the classic ALT Keyword Game (akitajet.com/wiki/Keyword_Game), hosted by 🐻 Tsunagi.
   Tsunagi reads the unit words, the class repeats each one and claps twice (👏👏). The moment she says the secret
   KEYWORD, grab the eraser!
     📺 TV host  : real erasers on the desks; the teacher taps the team that grabbed first (+1). Early grab = tap the team (−1).
     📱 Pair duel: one tablet flat between two kids, a big 🧽 at each end. First tap after the keyword wins. Too early = −1.
     🙋 Solo     : reaction time in ms → points (Fun Zone weekly 🏆 trophy stickers).
   Twists: 🪤 sound-alike traps (straw / strawberry, bear / pear), 😜 fake-out (Tsunagi starts the keyword and stops),
   🗣️ hidden keyword inside a key sentence (Grades 5–9), ✌️ two keywords, 🚫 a "don't grab" word.
   The engine (kgWords, soundAlikes, kgRound) is pure and tested by a Node bot. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { allItemsEverywhere, store } from '../lib/core';
import { Pic, Scoreboard, TEAM_NAMES, confetti } from '../components/ui';
import { sfx } from '../lib/sfx';
import { vpWarm, vpWords } from '../lib/voicepack';
import { submitFunScore } from '../lib/trophies';
import { isDemo } from '../lib/demo';
import { Tsunagi, tsuSay, tsuHush } from '../components/tsunagi';
import './keygrab.css';

/* ---------------- engine (pure) ---------------- */
export type KgWord = { w: string; p?: string; j?: string };
export type KgItem = { kind: 'word' | 'key' | 'trap' | 'fake' | 'nogo' | 'sent' | 'ksent'; text: string; it?: KgWord; at?: number };
export type KgOpts = { traps?: boolean; fake?: boolean; sentence?: boolean; two?: boolean; nogo?: boolean; len?: number };
export type KgRound = { keys: KgWord[]; nogo?: KgWord; items: KgItem[]; hit: number; sentence: boolean };
const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();
/** words that work as keywords: real words or short phrases, no single letters, no blanks */
export function kgWords(pool: KgWord[]): KgWord[] {
  const seen = new Set<string>(); const out: KgWord[] = [];
  for (const it of pool || []) {
    const w = String(it && it.w || '').trim(); const n = norm(w);
    if (!/^[A-Za-z][A-Za-z' -]*[A-Za-z]$/.test(w) || n.replace(/[^a-z]/g, '').length < 2 || w.split(' ').length > 3 || seen.has(n)) continue;
    seen.add(n); out.push(it);
  }
  return out;
}
function edit1(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return d + (a.length - i) + (b.length - j) <= 1;
}
/** sound-alike traps for a keyword, best first: one inside the other (straw / strawberry), one letter different (bear / pear), rhymes (cake / lake) */
export function soundAlikes(word: string, cands: string[]): string[] {
  const k = norm(word); if (k.length < 3) return [];
  const sc = new Map<string, number>();
  for (const c0 of cands) {
    const c = norm(c0); if (!c || c === k || c.length < 3 || /\s/.test(c) !== /\s/.test(k) && !(k.startsWith(c) || c.startsWith(k))) continue;
    let s = 0;
    if ((k.startsWith(c) || c.startsWith(k)) && Math.min(c.length, k.length) >= 3) s = 3;
    else if (!/\s/.test(c) && !/\s/.test(k) && edit1(c, k) && c[0] !== k[0]) s = 3;
    else if (!/\s/.test(c) && !/\s/.test(k) && edit1(c, k)) s = 2;
    else if (!/\s/.test(c) && !/\s/.test(k) && c.slice(-3) === k.slice(-3) && Math.abs(c.length - k.length) <= 1 && c[0] !== k[0]) s = 1;
    if (s && (!sc.has(c) || (sc.get(c) || 0) < s)) sc.set(c, s);
  }
  return Array.from(sc.entries()).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
const hasWord = (s: string, w: string) => new RegExp('(^|[^A-Za-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^A-Za-z])', 'i').test(s);
/** complete sentences (no blanks) that are short enough to repeat */
export function kgSentences(sents: string[]): string[] {
  return Array.from(new Set((sents || []).map(s => String(s || '').trim()).filter(s => s && !/_{2,}|＿/.test(s) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(s) && s.split(/\s+/).length >= 3 && s.split(/\s+/).length <= 12)));
}
/** index of the keyword's first word inside the sentence (for the reaction timer) */
export function wordIndex(sentence: string, w: string): number {
  const toks = sentence.split(/\s+/);
  const first = norm(w).split(' ')[0] || '';
  const i = toks.findIndex(t => hasWord(t, first) || hasWord(t, first + 's') || hasWord(t, first + 'es'));
  return i < 0 ? 0 : i;
}
/** keywords that can be the hidden keyword: appear in ≥1 sentence, and ≥2 other sentences do not contain it */
export function sentenceKeys(words: KgWord[], sents: string[]): KgWord[] {
  const ss = kgSentences(sents);
  return words.filter(k => { const n = ss.filter(s => hasWord(s, k.w)).length; return n >= 1 && ss.length - n >= 2; });
}
const pickR = <T,>(a: T[], rnd: () => number): T => a[Math.floor(rnd() * a.length)];
const shuf = <T,>(a: T[], rnd: () => number): T[] => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; };
/** one round: the keyword(s), the list Tsunagi reads, and where the keyword comes (hit). Returns null if the unit is too small. */
export function kgRound(pool: KgWord[], sents: string[], o: KgOpts = {}, rnd: () => number = Math.random, extra: string[] = [], used: Set<string> = new Set()): KgRound | null {
  const words = kgWords(pool); if (words.length < 3) return null;
  const len = Math.max(4, Math.min(12, o.len || 7));
  let sentence = !!o.sentence; const sk = sentence ? sentenceKeys(words, sents) : [];
  if (sentence && !sk.length) sentence = false;
  let cand = (sentence ? sk : words).filter(k => !used.has(norm(k.w)));
  if (!cand.length) cand = sentence ? sk : words;
  const pref = cand.filter(k => norm(k.w).length >= 3); const k1 = pickR(pref.length ? pref : cand, rnd);
  const keys: KgWord[] = [k1];
  if (o.two && !sentence) { const c2 = words.filter(w => norm(w.w) !== norm(k1.w)); if (c2.length >= 3) keys.push(pickR(c2, rnd)); }
  const isKey = (s: string) => keys.some(k => norm(k.w) === norm(s));
  let nogo: KgWord | undefined;
  if (o.nogo && !sentence) { const c3 = words.filter(w => !isKey(w.w)); if (c3.length >= 3) nogo = pickR(c3, rnd); }
  const hitKey = pickR(keys, rnd);
  const nTw = sentence ? 0 : (o.traps ? 2 : 0) + (o.fake ? 1 : 0) + (nogo ? 1 : 0);
  const minHit = Math.min(len - 1, 2 + nTw); /* never the first two, and room for every twist */
  const hit = minHit + Math.floor(rnd() * (len - minHit));
  const items: KgItem[] = [];
  if (sentence) {
    const ss = kgSentences(sents); const fill = shuf(ss.filter(s => !keys.some(k => hasWord(s, k.w))), rnd);
    const ks = pickR(ss.filter(s => hasWord(s, hitKey.w)), rnd);
    const n = Math.min(hit, fill.length);
    for (let i = 0; i < n; i++) items.push({ kind: 'sent', text: fill[i] });
    items.push({ kind: 'ksent', text: ks, it: hitKey, at: wordIndex(ks, hitKey.w) });
    return { keys, items, hit: items.length - 1, sentence: true };
  }
  const fillers = words.filter(w => !isKey(w.w) && !(nogo && norm(w.w) === norm(nogo.w)));
  let last = '';
  for (let i = 0; i < hit; i++) {
    let f = pickR(fillers.length ? fillers : words, rnd); let g = 0;
    while (norm(f.w) === last && g++ < 6) f = pickR(fillers, rnd);
    last = norm(f.w); items.push({ kind: 'word', text: f.w, it: f });
  }
  /* twists go before the keyword (positions 1 … hit−1, never two twists in one slot) */
  const slots = shuf(Array.from({ length: Math.max(0, hit - 1) }, (_, i) => i + 1), rnd);
  const take = () => slots.shift();
  if (o.traps) {
    const pool2 = Array.from(new Set([...words.map(w => w.w), ...extra]));
    const t = soundAlikes(hitKey.w, pool2).filter(x => !isKey(x) && !(nogo && norm(nogo.w) === x)).slice(0, 2);
    t.forEach(x => { const s = take(); if (s != null) items[s] = { kind: 'trap', text: x }; });
  }
  if (o.fake && norm(hitKey.w).length >= 3) { const s = take(); if (s != null) items[s] = { kind: 'fake', text: hitKey.w, it: hitKey }; }
  if (nogo) { const s = take(); if (s != null) items[s] = { kind: 'nogo', text: nogo.w, it: nogo }; }
  items.push({ kind: 'key', text: hitKey.w, it: hitKey });
  return { keys, nogo, items, hit: items.length - 1, sentence: false };
}

/* ---------------- game ---------------- */
type Mode = 'tv' | 'duel' | 'solo';
const TEMPO = { slow: { gap: 1500, clap: 480, rate: 0.78 }, normal: { gap: 1100, clap: 380, rate: 0.85 }, fast: { gap: 800, clap: 300, rate: 0.95 } };
type End = { mode: Mode; points: number; correct: number; rounds: number; title: string };
const LINES = {
  intro: 'Listen for the keyword!', key1: 'The keyword is', key2: 'The keywords are', and: 'and', nogo: "Don't grab on", ready: 'Ready?', go: "Let's go!",
  fast: 'So fast!', nice: 'Nice grab!', early: 'Too early!', trick: 'Gotcha! That was a trick!', slow: 'Too slow!', nogoHit: "That's the don't grab word!", over: 'Game over!',
};
export const KG_LINES = Object.values(LINES);

function KG({ words, sents, grade, tv, onEnd, record }: { words: KgWord[]; sents: string[]; grade: number; tv: boolean; onEnd: (r: End) => void; record?: (w: string, ok: boolean) => void }) {
  const W = useMemo(() => kgWords(words), [words]);
  const canSent = grade >= 5 && sentenceKeys(W, sents).length > 0;
  const extra = useMemo(() => { try { return kgWords(allItemsEverywhere()).map(x => x.w); } catch { return []; } }, []);
  const [mode, setMode] = useState<Mode>(() => store.get<Mode>('kg.mode', tv ? 'tv' : 'duel'));
  const [tw, setTw] = useState<Record<string, boolean>>(() => store.get('kg.tw', {}));
  const [tempo, setTempo] = useState<'slow' | 'normal' | 'fast'>(() => store.get('kg.tempo', grade <= 4 ? 'slow' : 'normal'));
  const [show, setShow] = useState<boolean>(() => store.get('kg.show', grade <= 4));
  const [nRounds, setNRounds] = useState<number>(() => store.get('kg.rounds', 5));
  const [teams, setTeams] = useState<number>(() => store.get('kg.teams', 4));
  const save = (k: string, v: any) => store.set('kg.' + k, v);

  const [phase, setPhase] = useState<'setup' | 'announce' | 'play' | 'judge' | 'armed' | 'reveal'>('setup');
  const [round, setRound] = useState<KgRound | null>(null); const [ri, setRi] = useState(0);
  const [cur, setCur] = useState(-1); const [beat, setBeat] = useState<'' | 'say' | 'repeat' | 'c1' | 'c2'>('');
  const [card, setCard] = useState<KgItem | null>(null);
  const [mood, setMood] = useState<any>('idle'); const [bubble, setBubble] = useState('');
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]); const [msg, setMsg] = useState(''); const [winSide, setWinSide] = useState(-1);
  const [frozen, setFrozen] = useState<boolean[]>([false, false]); const [lastMs, setLastMs] = useState<number | null>(null);
  const [solo, setSolo] = useState({ pts: 0, hits: 0, best: 0 });
  const tok = useRef(0); const armedAt = useRef(0); const decided = useRef(false); const phaseR = useRef(phase); phaseR.current = phase;
  const roundR = useRef(round); roundR.current = round; const curR = useRef(cur); curR.current = cur;
  const used = useRef(new Set<string>()); const riR = useRef(0); const soloR = useRef(solo); soloR.current = solo; const scoresR = useRef(scores); scoresR.current = scores;
  const T = TEMPO[tempo];
  useEffect(() => () => { tok.current++; tsuHush(); }, []);

  const wait = (ms: number, my: number) => new Promise<boolean>(res => setTimeout(() => res(my === tok.current), ms));
  const speak = (text: string, my: number, onWord?: (i: number) => void) => new Promise<boolean>(res => {
    if (my !== tok.current) { res(false); return; }
    tsuSay(text, { rate: T.rate, onWord, onEnd: () => res(my === tok.current) });
  });

  const start = () => {
    save('mode', mode); save('tw', tw); save('tempo', tempo); save('show', show); save('rounds', nRounds); save('teams', teams);
    used.current = new Set(); setRi(0); setSolo({ pts: 0, hits: 0, best: 0 });
    setScores(mode === 'tv' ? Array(teams).fill(0) : [0, 0]);
    newRound(0);
  };
  const newRound = (i: number) => {
    const my = ++tok.current; tsuHush();
    const r = kgRound(W, sents, { traps: tw.traps, fake: tw.fake, sentence: tw.sentence && canSent, two: tw.two, nogo: tw.nogo, len: mode === 'tv' ? 8 : 7 }, Math.random, extra, used.current);
    if (!r) return;
    r.keys.forEach(k => used.current.add(norm(k.w)));
    setRound(r); setRi(i); riR.current = i; armedAt.current = 0; setCur(-1); setCard(null); setMsg(''); setWinSide(-1); setLastMs(null); setBeat(''); decided.current = false; setFrozen([false, false]);
    setPhase('announce'); setMood('idle');
    vpWarm([...r.items.map(x => x.text), ...r.keys.map(k => k.w), ...Object.values(LINES)]);
    void (async () => {
      const lead = r.keys.length > 1 ? LINES.key2 : LINES.key1;
      setBubble(i === 0 ? LINES.intro : lead);
      if (i === 0 && !(await speak(LINES.intro, my))) return;
      setBubble(lead + ' …');
      if (!(await speak(lead, my))) return;
      for (let k = 0; k < r.keys.length; k++) {
        if (k && !(await speak(LINES.and, my))) return;
        if (!(await speak(r.keys[k].w, my))) return;
      }
      if (r.nogo) { if (!(await wait(300, my))) return; setBubble('🚫 ' + LINES.nogo + ' “' + r.nogo.w + '”!'); if (!(await speak(LINES.nogo, my))) return; if (!(await speak(r.nogo.w, my))) return; }
      if (!(await wait(500, my))) return;
      setBubble(LINES.ready); if (!(await speak(LINES.ready, my))) return;
      if (!(await wait(700, my))) return;
      setBubble(''); setPhase('play'); play(r, my);
    })();
  };
  const play = async (r: KgRound, my: number) => {
    for (let i = 0; i < r.items.length; i++) {
      if (my !== tok.current) return;
      const it = r.items[i]; setCur(i); setBeat('say'); setCard(null);
      if (it.kind === 'key' || it.kind === 'ksent') {
        const at = it.kind === 'ksent' ? (it.at || 0) : 0;
        await speak(it.text, my, wi => { if (wi === at && !armedAt.current) arm(my); });
        if (my !== tok.current) return;
        if (!armedAt.current) arm(my); /* no word events (some tablet voices): arm at the end */
        return;
      }
      if (it.kind === 'fake') {
        /* say the start of the keyword, then stop */
        const ws = vpWords(it.text); const dur = ws && ws.length ? (ws[ws.length - 1].e - ws[0].s) : 420;
        const cut = Math.max(170, Math.min(420, dur * 0.45));
        await new Promise<void>(res => {
          let t = 0; let fin = false; const end = () => { if (fin) return; fin = true; clearTimeout(t); clearTimeout(dog); tsuHush(); res(); };
          const dog = window.setTimeout(end, 2600);
          tsuSay(it.text, { rate: T.rate, onWord: wi => { if (wi === 0 && !t) t = window.setTimeout(end, cut); }, onEnd: end });
        });
        if (my !== tok.current) return;
        setMood('think'); setBubble('Hmm… 😜'); if (!(await wait(900, my))) return; setMood('idle'); setBubble('');
        continue;
      }
      if (!(await speak(it.text, my))) return;
      if (show) setCard(it);
      setBeat('repeat');
      const g = it.kind === 'sent' ? Math.max(1800, it.text.split(/\s+/).length * 430) * (T.gap / 1100) : T.gap;
      if (!(await wait(g, my))) return;
      setBeat('c1'); sfx.hat(); sfx.kick(); if (!(await wait(T.clap, my))) return;
      setBeat('c2'); sfx.hat(); sfx.kick(); if (!(await wait(T.clap, my))) return;
    }
  };
  const arm = (my: number) => {
    if (my !== tok.current) return;
    armedAt.current = performance.now(); setBeat('say');
    if (mode === 'tv') { setPhase('judge'); return; }
    setPhase('armed');
    setTimeout(() => { if (my === tok.current && !decided.current) finishRound(-1, null); }, mode === 'solo' ? 3000 : 3500);
  };
  const reveal = async (text: string, good: boolean, my: number, line: string) => {
    setMsg(text); setMood(good ? 'cheer' : 'oops'); setCard(roundR.current ? roundR.current.items[roundR.current.hit] : null);
    await speak(line, my);
    if (!(await wait(1300, my))) return;
    setMood('idle');
    const next = riR.current + 1;
    if (next >= nRounds) { endGame(); return; }
    newRound(next);
  };
  const finishRound = (side: number, ms: number | null) => {
    if (decided.current) return; decided.current = true; armedAt.current = 0;
    const my = ++tok.current; tsuHush(); setPhase('reveal');
    const key = roundR.current ? roundR.current.items[roundR.current.hit] : null; const kw = key && key.it ? key.it.w : '';
    if (mode === 'solo') {
      const ok = side >= 0 && ms != null; if (record && kw) record(kw, ok);
      if (ok) {
        const p = Math.max(100, Math.round(1500 - ms!)); const s = soloR.current;
        setSolo({ pts: s.pts + p, hits: s.hits + 1, best: s.best ? Math.min(s.best, ms!) : ms! }); setLastMs(ms); sfx.good();
        void reveal((ms! < 600 ? '⚡ ' + LINES.fast : '✅ ' + LINES.nice) + ` ${Math.round(ms!)} ms · “${kw}”`, true, my, ms! < 600 ? LINES.fast : LINES.nice);
      } else { sfx.bad(); void reveal('⏰ ' + LINES.slow + ` The keyword was “${kw}”.`, false, my, LINES.slow); }
      return;
    }
    if (side >= 0) { const s = scoresR.current.slice(); s[side] = (s[side] || 0) + 1; setScores(s); setWinSide(side); sfx.good(); }
    else sfx.bad();
    void reveal(side >= 0 ? (mode === 'tv' ? `🎉 ${TEAM_NAMES[side]} team +1!` : `🎉 Player ${side + 1} +1!`) + ` “${kw}”` : `😅 Nobody. The keyword was “${kw}”.`, side >= 0, my, side >= 0 ? LINES.nice : LINES.slow);
  };
  /* a tap on a 🧽 (duel side 0/1, solo side 0) */
  const tap = (side: number) => {
    const ph = phaseR.current;
    if (ph === 'armed') { if (mode === 'duel' && frozen[side]) return; finishRound(side, performance.now() - armedAt.current); return; }
    if (ph !== 'play') return;
    const r = roundR.current; const it = r && curR.current >= 0 ? r.items[curR.current] : null;
    const why = it && it.kind === 'fake' ? LINES.trick : it && it.kind === 'nogo' ? LINES.nogoHit : LINES.early;
    sfx.bad(); setMood('oops'); setTimeout(() => setMood('idle'), 900);
    if (mode === 'solo') { setSolo(s => ({ ...s, pts: Math.max(0, s.pts - 200) })); setMsg('❌ ' + why + ' −200'); }
    else { setScores(s => { const n = s.slice(); n[side] = (n[side] || 0) - 1; return n; }); setMsg(`❌ Player ${side + 1}: ${why} −1`); setFrozen(f => { const n = f.slice(); n[side] = true; return n; }); setTimeout(() => setFrozen(f => { const n = f.slice(); n[side] = false; return n; }), 1500); }
    setTimeout(() => setMsg(m => (m.startsWith('❌') ? '' : m)), 1600);
  };
  /* 📺 teacher taps a team: +1 after the keyword, −1 (early grab) before it */
  const team = (i: number, d: number) => {
    const ph = phaseR.current;
    if (ph === 'judge' && d > 0) { finishRound(i, null); return; }
    if (ph === 'play' || ph === 'announce' || (ph === 'judge' && d < 0)) {
      setScores(s => { const n = s.slice(); n[i] = (n[i] || 0) - 1; return n; }); sfx.bad(); setMood('oops'); setTimeout(() => setMood('idle'), 900);
      const r = roundR.current; const it = r && curR.current >= 0 ? r.items[curR.current] : null;
      setMsg(`❌ ${TEAM_NAMES[i]}: ${it && it.kind === 'fake' ? LINES.trick : it && it.kind === 'nogo' ? LINES.nogoHit : LINES.early} −1`); setTimeout(() => setMsg(''), 1600);
    }
  };
  const endGame = () => {
    tok.current++; tsuHush(); confetti(); setPhase('setup'); setRound(null);
    const s = scoresR.current;
    if (mode === 'solo') { const so = soloR.current; onEnd({ mode, points: so.pts, correct: so.hits, rounds: nRounds, title: `🔑 ${so.pts} points${so.best ? ` · fastest ${Math.round(so.best)} ms` : ''}` }); return; }
    const top = Math.max(...s); const win = s.map((v, i) => [v, i]).filter(x => x[0] === top).map(x => x[1]);
    const names = mode === 'tv' ? win.map(i => TEAM_NAMES[i] + ' team') : win.map(i => 'Player ' + (i + 1));
    const title = (win.length > 1 ? 'It’s a tie: ' + names.join(' & ') : names[0] + ' wins') + ` (${s.join(' – ')})`;
    onEnd({ mode, points: 0, correct: 1, rounds: 1, title: '🔑 ' + title + '!' });
  };

  if (W.length < 3) return <p className="u-msg">This game needs at least 3 words.</p>;
  const keyCard = round && <div className="kg-keys">{round.keys.map(k => <div key={k.w} className="kg-key"><span className="kg-klabel">🔑 KEYWORD</span>{k.p && <Pic p={k.p} w={k.w} />}<b>{k.w}</b></div>)}{round.nogo && <div className="kg-key kg-nogo"><span className="kg-klabel">🚫 DON’T GRAB</span>{round.nogo.p && <Pic p={round.nogo.p} w={round.nogo.w} />}<b>{round.nogo.w}</b></div>}</div>;
  const beatView = <div className={'kg-beat kg-b-' + beat} aria-hidden="true">{beat === 'say' ? '👂' : beat === 'repeat' ? '🗣️ Say it!' : beat === 'c1' ? '👏' : beat === 'c2' ? '👏 👏' : ''}</div>;
  const cardView = card && <div className={'kg-card' + (card.kind === 'key' || card.kind === 'ksent' ? ' kg-hit' : '')}>{card.it && card.it.p && card.kind !== 'sent' && card.kind !== 'ksent' && <Pic p={card.it.p} w={card.it.w} />}<b>{card.text}</b></div>;
  const host = <Tsunagi pose="hero" size={mode === 'duel' ? 96 : tv ? 170 : 130} mood={phase === 'armed' || phase === 'judge' ? 'grab' : mood} bubble={bubble || undefined} always />;

  if (phase === 'setup') {
    const chip = (k: string, label: string, dis?: boolean) => <button key={k} className={'u-chip' + (tw[k] ? ' on' : '')} disabled={dis} aria-pressed={!!tw[k]} onClick={() => setTw(t => ({ ...t, [k]: !t[k] }))}>{label}</button>;
    return (
      <div className="kg kg-setup">
        <Tsunagi pose="teacher" size={tv ? 170 : 130} bubble="Listen for the keyword, then grab the eraser!" ja="キーワードが聞こえたら消しゴムをつかもう！" always />
        <div className="kg-rules u-small">👂 Listen · 🗣️ repeat · 👏👏 clap twice · 🔑 keyword = GRAB! <span lang="ja">聞いて、言って、2回手をたたく。キーワードでつかめ！</span></div>
        <div className="kg-row"><b>Mode</b>{([['tv', '📺 TV host'], ['duel', '📱 Pair duel'], ['solo', '🙋 Solo']] as [Mode, string][]).map(([m, l]) => <button key={m} className={'u-chip' + (mode === m ? ' on' : '')} onClick={() => setMode(m)}>{l}</button>)}</div>
        <p className="u-small kg-mhelp">{mode === 'tv' ? 'Real erasers on the desks. You tap the team that grabbed first. Grabbed too early? Tap that team for −1.' : mode === 'duel' ? 'Put the tablet flat between two players. First tap on 🧽 after the keyword wins. Too early = −1.' : 'Tap 🧽 as fast as you can when you hear the keyword. Faster = more points!'} <span lang="ja">{mode === 'tv' ? '本物の消しゴムで。先生が一番早いチームをタップ。' : mode === 'duel' ? 'タブレットを2人の間に置こう。' : 'キーワードが聞こえたらすばやくタップ！'}</span></p>
        <div className="kg-row"><b>Twists</b>{chip('traps', '🪤 Sound-alikes')}{chip('fake', '😜 Fake-out')}{chip('sentence', '🗣️ In a sentence', !canSent)}{chip('two', '✌️ Two keywords')}{chip('nogo', '🚫 Don’t-grab word')}</div>
        {!canSent && grade >= 5 && <p className="u-small">🗣️ needs sentences that use the unit words. This unit has none yet.</p>}
        <div className="kg-row"><b>Speed</b>{(['slow', 'normal', 'fast'] as const).map(t => <button key={t} className={'u-chip' + (tempo === t ? ' on' : '')} onClick={() => setTempo(t)}>{t === 'slow' ? '🐢 Slow' : t === 'normal' ? '🚶 Normal' : '🏃 Fast'}</button>)}</div>
        <div className="kg-row"><b>Rounds</b>{[3, 5, 8].map(n => <button key={n} className={'u-chip' + (nRounds === n ? ' on' : '')} onClick={() => setNRounds(n)}>{n}</button>)}
          {mode === 'tv' && <><b>Teams</b>{[2, 3, 4, 5, 6].map(n => <button key={n} className={'u-chip' + (teams === n ? ' on' : '')} onClick={() => setTeams(n)}>{n}</button>)}</>}</div>
        <div className="kg-row"><button className={'u-chip' + (show ? ' on' : '')} onClick={() => setShow(s => !s)}>{show ? '👀 Show each word after it is said' : '🙈 Listening only (no words on screen)'}</button></div>
        <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={start}>▶ Start</button></div>
      </div>
    );
  }
  if (mode === 'duel') {
    const side = (p: number) => (
      <button className={'kg-pad' + (p === 0 ? ' kg-flip' : '') + (frozen[p] ? ' kg-frozen' : '') + (winSide === p ? ' kg-win' : '')} onPointerDown={e => { e.preventDefault(); tap(p); }} aria-label={'Player ' + (p + 1) + ' eraser'}>
        <span className="kg-pscore">Player {p + 1}: <b>{scores[p] || 0}</b>{frozen[p] ? ' ❄️' : ''}</span><span className="kg-eraser">🧽</span>
      </button>
    );
    return (
      <div className="kg kg-m-duel">
        {side(0)}
        <div className="kg-mid">{host}<div className="kg-midinfo">{keyCard}{beatView}{cardView}{msg && <div className="kg-msg">{msg}</div>}<span className="u-small">Round {ri + 1} / {nRounds}</span></div></div>
        {side(1)}
      </div>
    );
  }
  return (
    <div className={'kg kg-m-' + mode + (tv ? ' kg-tvbig' : '')}>
      <div className="kg-top"><span className="u-small">Round {ri + 1} / {nRounds}</span>{mode === 'solo' && <span className="kg-solo-score">⭐ {solo.pts}</span>}<button className="u-btn" onClick={() => { tok.current++; tsuHush(); setPhase('setup'); setRound(null); }}>⏹ Stop</button></div>
      {keyCard}
      <div className="kg-stage">{host}<div className="kg-side">{beatView}{cardView}</div></div>
      {msg && <div className="kg-msg">{msg}</div>}
      {mode === 'solo' && <button className={'kg-pad kg-solo' + (phase === 'reveal' && lastMs != null ? ' kg-win' : '')} onPointerDown={e => { e.preventDefault(); tap(0); }} aria-label="Eraser"><span className="kg-eraser">🧽</span><span>{lastMs != null && phase === 'reveal' ? Math.round(lastMs) + ' ms' : 'GRAB!'}</span></button>}
      {mode === 'tv' && <div className="kg-judge">
        <p className="u-small">{phase === 'judge' ? '✋ Who grabbed first? Tap the team (+1).' : 'Grabbed too early? Tap the team (−1).'} <span lang="ja">{phase === 'judge' ? '一番早いチームをタップ！' : 'フライングはタップで−1'}</span></p>
        <Scoreboard scores={scores} onTap={(i, d) => team(i, phase === 'judge' ? d : -1)} />
        {phase === 'judge' && <button className="u-btn" onClick={() => finishRound(-1, null)}>😅 Nobody</button>}
      </div>}
    </div>
  );
}

/** 🔑 inside a unit (Listen tab) */
export function KeyGrab({ ctx }: { ctx: GameCtx }) {
  const words = ctx.pool.length >= 4 ? ctx.pool : ctx.all;
  return <KG words={words} sents={ctx.sents} grade={ctx.grade} tv={ctx.tv} record={ctx.record} onEnd={r => {
    if (r.mode === 'solo') { if (!isDemo()) void submitFunScore('keygrab', ctx.gid, r.points, { name: 'Keyword Grab', emoji: '🔑' }); ctx.finish(r.correct, r.rounds, { title: r.title }); }
    else ctx.finish(1, 1, { title: r.title });
  }} />;
}
/** 🔑 in the Fun Zone (Home): the solo score goes to Best scores and the weekly 🏆 trophies */
export function KeyGrabFZ({ hooks, grade, items, sents }: { hooks: any; grade?: number; items?: KgWord[]; sents?: string[] }) {
  const [over, setOver] = useState<string>(''); const [k, setK] = useState(0);
  if (!items || kgWords(items).length < 3) return <p className="u-msg">Not enough words for this grade yet.</p>;
  if (over) return <div className="fz-res"><p className="act-report">{over}</p><div className="u-row"><button className="u-btn u-main" onClick={() => { setOver(''); setK(x => x + 1); }}>🔄 Play again</button></div></div>;
  return <KG key={k} words={items} sents={sents || []} grade={grade || 5} tv={false} record={hooks.record} onEnd={r => { if (r.mode === 'solo') hooks.done(r.points, r.correct, r.rounds); else setOver(r.title); }} />;
}
export const KG_GAMES = { keygrab: KeyGrab };
