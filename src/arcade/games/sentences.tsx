// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: sentence and thinking games (key sentences from the October sheet).
   Self-contained on purpose: only uses the GameCtx passed in, speech and sound. */
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import type { Item } from '../lib/core';
import { store } from '../lib/core';
import { KEY_SENTENCES, KEY_PAIRS } from '../data/keySentences';
import { say } from '../lib/speech';
import { vpWarm, vpPrefetch } from '../lib/voicepack';
import { sfx } from '../lib/sfx';
import { ClayImg } from './clayart';
import { HowTo, IMG } from './howto';
import './sentences.css';
import { SOUND_GAMES } from './sounds';
import { lazyGame } from './lazyGame';
/* 🕵️ Slip Master and 📖 Paper Peek are big (sentences, drawings): they download when a student opens them (audit D1) */
const SLIP_GAMES = { slips: lazyGame(() => import('./slipmaster').then(m => m.SlipMaster)) };
const PC_GAMES = { papercomic: lazyGame(() => import('./papercomic').then(m => m.PaperComic)) };
const IB_GAMES = { ibaraki: lazyGame(() => import('./ibarakiforest').then(m => m.IbarakiForest)) };
const CC_GAMES = { crisscross: lazyGame(() => import('./crisscrossgame').then(m => m.CrissCross)) };
const ZO_GAMES = { zombie: lazyGame(() => import('./zombiegame').then(m => m.ZombieOutbreak)) };
const g3Act = (act: 'how_many' | 'listen_find' | 'treasure_hunt' | 'fruit_market' | 'missing_number' | 'shape_counter' | 'g3_train' | 'qa_challenge') =>
  lazyGame(() => import('./littlenumberworld').then(m => ({ default: (p: { ctx: GameCtx }) => <m.Grade3CountingActivity ctx={p.ctx} activity={act} /> }).default));
const NW_GAMES = {
  g3howmany: g3Act('how_many'),
  g3listenfind: g3Act('listen_find'),
  g3treasure: g3Act('treasure_hunt'),
  g3fruitmarket: g3Act('fruit_market'),
  g3missingnum: g3Act('missing_number'),
  g3shapes: g3Act('shape_counter'),
  g3train: g3Act('g3_train'),
  g3qa: g3Act('qa_challenge'),
};
const CW_GAMES = { carwash: lazyGame(() => import('./carwash').then(m => m.CarWash)), arena: lazyGame(() => import('./arena/Arena').then(m => m.Arena)) };
const AUDIT_AND_PARTB_GAMES = {
  voicemirror: lazyGame(() => import('./voicemirror').then(m => m.VoiceMirror)),
  teachtsunagi: lazyGame(() => import('./partbClassroom').then(m => m.StudentsTeachTsunagi)),
  treasurejar: lazyGame(() => import('./treasurejar').then(m => m.TreasureJar)),
  silentenglish: lazyGame(() => import('./partbClassroom').then(m => m.SilentEnglish)),
  liedetector: lazyGame(() => import('./partbClassroom').then(m => m.LieDetector)),
  tomo: lazyGame(() => import('./partbClassroom').then(m => m.InvisibleStudentTomo)),
  diary: lazyGame(() => import('./tsunagidiary').then(m => m.TsunagiDiary)),
};
import { ACTIVITY_GAMES } from './activities';
import './drawmode';
import './topbar';
import { startTown } from './townskin';
startTown();
import { startAppMode } from './appmode';
startAppMode();
import { startJuice } from '../lib/juice';
startJuice(); /* ✨ Juice Pack + 🎛️ knob settings (guarded: does nothing on the server) */
import { TYPE_GAMES } from './typegames';
import { GRAMMAR_PLAY_GAMES } from './grammarplay';
import { GRAMMAR_PLAY_GAMES_2 } from './grammarplay2';
import { PRON_GAMES } from './pronstudio';
import { KATAKANA_TRAP_GAMES } from './katakanatraps';
import { CHIN_TAP_GAMES } from './chintap';
import { lazyGame as lazyEcho } from './lazyGame';
import { isJaPic, isTextPic } from '../lib/textpic';
const ECHO_GAMES = { echorunner: lazyEcho(() => import('./echorunner').then(m => m.EchoRunner)), oops: lazyEcho(() => import('./oopstheater').then(m => m.OopsTheater)), soundcheck: lazyEcho(() => import('./soundcheck').then(m => m.SoundCheck)), lanterns: lazyEcho(() => import('./skylantern/SkyLantern').then(m => m.SkyLantern)), matchcut: lazyEcho(() => import('./matchcut').then(m => m.MatchCut)) };
import { GRAMMAR_ROOTS_GAMES } from './grammarroots';
import { BUG_ZOO_GAMES } from './bugzoo';
import { BUILD_TREE_GAMES } from './buildtree';
import { BUG_HUNT_GAMES } from './bughunt';
import { TOM_GAMES } from './tomcase';
/* Fun Zone games are NOT copied in here: pages/play.tsx looks them up in FUN_UNIT_GAMES when a game opens.
   (Copying them while modules load gave an empty list in the published build → "Game not found", Nov 2026.) */
import { CLASSIC_GAMES } from './classics';
import { LiveHost } from './livequiz';
import { LetterTrace, BubbleLetters, PictureLetters, LetterShowdown } from './abc';
import { READALONG_GAMES } from './readalong';
import { RIDE_GAMES } from './ride3d';
import { GM_GAMES } from './grammarmagic';
import { RALLY_GAMES } from './quizrally3d';
import { LW_GAMES } from './livingwords';
import { KG_GAMES } from './keygrab';
import { VocabularyEmoji } from '../components/vocabemoji';
import { CuteLoader } from '../components/CuteLoader';

/* ---------- small helpers ---------- */
function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const clean = (s: string) => s.replace(/___\([^)]*\)/g, '___');
function routeParts(): string[] {
  try { return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); } catch { return []; }
}
function isMixUnit(gid: string, uid: string) { return uid === 'mix' || (gid === 'g6' && uid === 'u9'); }
function unitKeys(gid: string): { sents: string[]; pairs: [string, string][] } {
  const p = routeParts(); const uid = p[0] === gid ? p[1] : '';
  if (!uid) return { sents: [], pairs: [] };
  if (isMixUnit(gid, uid)) {
    const sents: string[] = []; const pairs: [string, string][] = [];
    Object.keys(KEY_SENTENCES).filter(k => k.startsWith(gid + '/')).forEach(k => sents.push(...KEY_SENTENCES[k]));
    Object.keys(KEY_PAIRS).filter(k => k.startsWith(gid + '/')).forEach(k => pairs.push(...KEY_PAIRS[k]));
    return { sents, pairs };
  }
  return { sents: KEY_SENTENCES[gid + '/' + uid] || [], pairs: KEY_PAIRS[gid + '/' + uid] || [] };
}
const uniq = (a: string[]) => Array.from(new Set(a));
/** JHS grades (New Horizon 1–3) are stored as g7, g8, g9. Their "pictures" are Japanese meanings. */
const isJHS = (gid: string) => /^g[789]$/.test(gid || '');
function syncJhsClass() { try { document.documentElement.classList.toggle('ua-jhs', /^#\/g[789](\/|$)/.test(window.location.hash)); } catch { /* ignore */ } }
if (typeof window !== 'undefined') { window.addEventListener('hashchange', syncJhsClass); syncJhsClass(); }
/** Complete sentences (no blanks) from the unit plus the October sheet. */
function completeSentences(ctx: GameCtx): string[] {
  return uniq([...ctx.sents, ...unitKeys(ctx.gid).sents.filter(s => !s.includes('___'))]).filter(s => s.split(/\s+/).length >= 2);
}
function frames(ctx: GameCtx): string[] { return uniq(unitKeys(ctx.gid).sents.filter(s => s.includes('___'))); }
function qaPairs(ctx: GameCtx): [string, string][] {
  const out: [string, string][] = [...unitKeys(ctx.gid).pairs];
  const s = ctx.sents;
  for (let i = 0; i < s.length - 1; i++) if (s[i].endsWith('?') && !s[i + 1].endsWith('?')) out.push([s[i], s[i + 1]]);
  const seen = new Set<string>();
  return out.filter(([q, a]) => { const k = q + '|' + a; if (seen.has(k)) return false; seen.add(k); return true; });
}
const isEmojiPic = (p: string) => !!p && p[0] !== '#' && !isTextPic(p);
const STOP = new Set(['the', 'and', 'you', 'your', 'are', 'for', 'this', 'that', 'what', 'with', 'can', 'has', 'have', 'his', 'her', 'she', 'its', 'it’s', 'i’m', 'is', 'do', 'does', 'not', 'very', 'too', 'how', 'who', 'where', 'when', 'why', 'there', 'they', 'them', 'our', 'was', 'were', 'did', 'yes', 'well', 'oh', 'from', 'about', 'like']);
const wordCore = (t: string) => t.replace(/^[^A-Za-z’']+|[^A-Za-z’']+$/g, '');
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function Pic({ p, w }: { p: string; w?: string }) {
  if (p[0] === '#') return <span className="u-swatch" style={{ background: p }} aria-hidden="true" />;
  return <VocabularyEmoji word={w} p={p} className={'u-pic' + (isTextPic(p) ? ' u-txt' : '') + (isJaPic(p) ? ' u-ja' : '')} />;
}
function useKeys(handler: (e: KeyboardEvent) => void, deps: any[]) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; handler(e); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
function burst() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'sg-burst';
    const em = ['⭐', '✨', '🎉', '💫', '🌟'];
    for (let i = 0; i < 18; i++) { const s = document.createElement('span'); s.textContent = em[i % em.length]; s.style.setProperty('--dx', (Math.random() * 2 - 1) * 260 + 'px'); s.style.setProperty('--dy', -(Math.random() * 260 + 60) + 'px'); box.appendChild(s); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 1200);
  } catch { /* ignore */ }
}
function Choices({ opts, render, onPick, marks, cols = 1 }: { opts: string[]; render?: (s: string) => any; onPick: (i: number) => void; marks: Record<number, 'good' | 'bad' | undefined>; cols?: number }) {
  useKeys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= opts.length) onPick(k - 1); }, [opts, onPick]);
  return (
    <div className="sg-choices" style={{ gridTemplateColumns: `repeat(${cols},1fr)` }}>
      {opts.map((o, i) => (
        <button key={i} className={'sg-choice ' + (marks[i] || '')} onClick={() => onPick(i)}>
          <span className="sg-n" aria-hidden="true">{i + 1}</span>{render ? render(o) : o}
          {marks[i] === 'good' && <span className="sg-mk" aria-hidden="true">✓</span>}{marks[i] === 'bad' && <span className="sg-mk" aria-hidden="true">✗</span>}
        </button>
      ))}
    </div>
  );
}
function Bar({ v }: { v: number }) { return <div className="u-prog"><i style={{ width: Math.min(100, v * 100) + '%' }} /></div>; }
const blankify = (s: string) => clean(s).split(/(___)/).map((part, i) => part === '___' ? <span key={i} className="sg-blank">&nbsp;</span> : <span key={i}>{part}</span>);

/* ---------- need checks (used on the unit page) ---------- */
export function sentenceNeed(id: string, pool: Item[], sents: string[], all?: Item[]): string | null {
  const fake = { gid: routeParts()[0] || '', sents, pool } as unknown as GameCtx;
  if (isJHS(fake.gid) && ['guesswho', 'charades', 'map'].includes(id)) return 'This game is for elementary units (Grades 3–6). For JHS try Gomoku Talk, Scramble Sprint or Sentence Auction!';
  if (id === 'scramble') return completeSentences(fake).filter(s => s.split(/\s+/).length >= 3).length >= 2 ? null : 'This unit needs more sentences.';
  if (id === 'gap') return completeSentences(fake).length >= 2 ? null : 'This unit needs more sentences.';
  if (id === 'emoji') return emojiRounds(fake).length >= 2 ? null : 'Not enough sentences with picture words here.';
  if (id === 'qa') return boardPairs(qaPairs(fake)).length >= 3 ? null : 'This unit needs more questions and answers.';
  if (id === 'slot') return frames(fake).length ? null : 'This unit has no fill-in sentences yet.';
  if (id === 'odd') return oddRounds(pool).length >= 3 ? null : 'Odd One Out needs two or more word groups. Choose “All words”.';
  if (id === 'riddle') return new Set(pool.map(p => p.w.toLowerCase())).size >= 4 ? null : 'This game needs at least 4 words.';
  if (id === 'secret') return secretWords(pool).length ? null : 'This game needs a single word of 3 to 6 letters.';
  if (id === 'gomoku' || id === 'headsup') return pool.length >= 4 ? null : 'This game needs at least 4 words.';
  if (id === 'auction') return completeSentences(fake).filter(s => s.split(/\s+/).length >= 3).length >= 4 ? null : 'This unit needs more sentences.';
  if (id === 'guesswho') return guessSetup(pool) ? null : 'Guess Who needs words you can ask about. Choose “All words”.';
  if (id === 'corners' || id === 'charades') return new Set(pool.map(p => p.p)).size >= 4 ? null : 'This game needs at least 4 different pictures.';
  if (id === 'survey' && isJHS(fake.gid)) return jhsQuestions(fake).length >= 2 ? null : 'This unit needs more questions in its key sentences.';
  if (id === 'truths' && isJHS(fake.gid)) return jhsStatements(fake).length >= 3 ? null : 'This unit needs more “I …” key sentences.';
  if (id === 'survey') { let n = 0; const seen = new Set<string>(); for (const it of pool) { const q = questionFor(it); if (q && !/in your town/.test(q.q) && !seen.has(q.q)) { seen.add(q.q); n++; } if (n >= 2) return null; } return 'This unit needs more words you can ask about. Choose “All words”.'; }
  if (id === 'truths') return pool.map(it => statementFor(it, routeParts()[0] || '')).filter(x => /^I(’m| )/.test(x)).length >= 3 ? null : 'This unit needs more “I …” sentences. Choose “All words”.';
  if (id === 'shark' || id === 'missing' || id === 'shuffle') return new Set(pool.map(p => p.p)).size >= 5 ? null : 'This game needs at least 5 different pictures.';
  if (id === 'map') return (all || pool).filter(i => /town|places/i.test(i.group)).length >= 6 ? null : 'Map Directions is for town units (Grade 4 Unit 8, Grade 5 Unit 5, Grade 6 Units 3–4).';
  if (id === 'pintail') return null;
  if (id === 'battleship') return battleAxes(fake) ? null : 'Sentence Battleship needs fill-in sentences (with ___) in this unit.';
  if (id === 'sushi') return completeSentences(fake).filter(x => x.split(/\s+/).length >= 3 && x.split(/\s+/).length <= 10).length >= 1 ? null : 'This unit needs more sentences.';
  if (id === 'fortune') return fortunesFor(fake).length >= 3 ? null : 'Fortune Teller needs future sentences (will / going to) or jobs. Try JHS 2 Unit 1 or Grade 6 Unit 8!';
  if (id === 'ladder') return qaPairs(fake).filter(([q]) => !/\(name\)/.test(q)).length >= 1 ? null : 'This unit needs more questions and answers.';
  return null;
}

/* ===== 1. Scramble Sprint ===== */
export function Scramble({ ctx }: { ctx: GameCtx }) {
  const list = useMemo(() => shuffle(completeSentences(ctx).filter(s => s.split(/\s+/).length >= 3)), [ctx]);
  const [hard, setHard] = useState(false); const [chunks, setChunks] = useState(ctx.grade <= 4); const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0); const [solved, setSolved] = useState(0); const [combo, setCombo] = useState(0); const [left, setLeft] = useState(60);
  const goal = Math.min(6, list.length);
  const s = list[idx % list.length];
  const build = () => {
    const words = s.split(/\s+/); const parts: string[] = [];
    if (chunks && words.length >= 4) { for (let i = 0; i < words.length; i += 2) parts.push(words.slice(i, i + 2).join(' ')); } else parts.push(...words);
    const toks = parts.map((w, k) => ({ w, k, decoy: false }));
    if (hard) { const words = ctx.pool.map(p => p.w).filter(w => !/\s/.test(w) && !s.toLowerCase().includes(w.toLowerCase())); if (words.length) toks.push({ w: rand(words), k: 99, decoy: true }); }
    let x = toks; let n = 0; do { x = shuffle(toks); n++; } while (n < 12 && x.filter(t => !t.decoy).every((t, i) => t.k === i));
    return x;
  };
  const [bank, setBank] = useState<{ w: string; k: number; decoy: boolean }[]>([]); const [ans, setAns] = useState<{ w: string; k: number; decoy: boolean }[]>([]);
  const [state, setState] = useState<'' | 'good' | 'bad'>('');
  useEffect(() => { if (started) { setBank(build()); setAns([]); setState(''); } }, [idx, started]); // eslint-disable-line react-hooks/exhaustive-deps
  const endRef = useRef(() => { }); endRef.current = () => ctx.finish(Math.min(solved, goal), goal, { title: solved + ' sentences!' });
  useEffect(() => {
    if (!started || ctx.relax) return;
    const t = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t); setTimeout(() => endRef.current(), 0); return 0; } return l - 1; }), 1000);
    return () => clearInterval(t);
  }, [started, ctx.relax]);
  const need = bank.filter(t => !t.decoy).length + ans.filter(t => !t.decoy).length;
  const check = (a: typeof ans) => {
    if (a.map(x => x.w).join(' ') === s) {
      setState('good'); sfx.good(); say(s); const c = combo + 1; setCombo(c); if (c >= 3) burst();
      const n = solved + 1; setSolved(n);
      setTimeout(() => { if (ctx.relax && n >= goal) endRef.current(); else setIdx(i => i + 1); }, 1100);
    } else { setState('bad'); sfx.bad(); setCombo(0); setTimeout(() => setState(''), 450); }
  };
  if (!started) return (
    <div className="u-start"><div className="u-big">🌀</div><p>The words are all mixed up! Put them in order as fast as you can.</p>
      <label className="u-sel"><input type="checkbox" checked={chunks} onChange={e => setChunks(e.target.checked)} /> Chunk mode: words come in pairs (easier)</label>
      <label className="u-sel"><input type="checkbox" checked={hard} onChange={e => setHard(e.target.checked)} /> Hard mode: one extra word sneaks in!</label>
      <button className="u-btn u-main u-big-btn" onClick={() => setStarted(true)}>Start</button></div>
  );
  return (
    <div className="u-sent">
      <div className="u-stats"><span>✅ {solved}</span><span>{combo >= 3 ? '🔥 Combo ' + combo : 'Combo ' + combo}</span><span>{ctx.relax ? `${solved} / ${goal}` : `⏱ ${left}s`}</span></div>
      <div className={'u-slot ' + state} aria-live="polite">
        {ans.map(x => <button key={x.k} className="u-tok in" onClick={() => { if (state === 'good') return; setAns(ans.filter(y => y !== x)); setBank([...bank, x]); }}>{x.w}</button>)}
      </div>
      <div className="u-bank">
        {bank.map(x => <button key={x.k} className="u-tok" onClick={() => { if (state === 'good') return; const na = [...ans, x]; setAns(na); setBank(bank.filter(y => y !== x)); if (na.length === need) check(na); }}>{x.w}</button>)}
      </div>
      <div className="u-row"><button className="u-btn" onClick={() => say(s)}>🔊 Hint: hear it</button><button className="u-btn" onClick={() => { setBank(build()); setAns([]); setCombo(0); }}>Skip</button></div>
      {hard && <p className="u-center u-muted">One word does not belong. Leave it in the box!</p>}
    </div>
  );
}

/* ===== 2. Missing Word (cloze) ===== */
export function Gap({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => {
    const poolWords = ctx.pool.map(p => p.w.toLowerCase());
    const all = completeSentences(ctx);
    const allContent = uniq(all.flatMap(s => s.split(/\s+/).map(wordCore)).filter(w => w.length >= 3 && !STOP.has(w.toLowerCase())));
    return shuffle(all).slice(0, 8).map(s => {
      const toks = s.split(/\s+/);
      const cand = toks.map((t, i) => ({ i, c: wordCore(t) })).filter(x => x.c.length >= 3 && !STOP.has(x.c.toLowerCase()));
      if (!cand.length) return null;
      const pref = cand.filter(x => poolWords.includes(x.c.toLowerCase()));
      const pick = rand(pref.length ? pref : cand);
      /* a hint makes exactly one option right: the word's picture / meaning, or its first letter */
      const item = pref.length ? ctx.pool.find(p => p.w.toLowerCase() === pick.c.toLowerCase()) : undefined;
      const first = pick.c[0].toLowerCase();
      const src = pref.length ? ctx.pool.filter(p => !/\s/.test(p.w) && (!item || p.p !== item.p)).map(p => p.w) : allContent.filter(w => w[0].toLowerCase() !== first);
      const wrong = shuffle(uniq(src.filter(w => w.toLowerCase() !== pick.c.toLowerCase()))).slice(0, 3);
      if (wrong.length < 2) return null;
      const hint = item ? (isEmojiPic(item.p) ? item.p : (item.j || item.p || '')) : '';
      return { s, toks, i: pick.i, word: pick.c, opts: shuffle([pick.c, ...wrong]), hint, first: item && hint ? '' : pick.c[0] };
    }).filter(Boolean) as { s: string; toks: string[]; i: number; word: string; opts: string[]; hint: string; first: string }[];
  }, [ctx]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, any>>({}); const [first, setFirst] = useState(true); const [done, setDone] = useState(false);
  useEffect(() => { if (r === 0 && rounds[0]) vpPrefetch([rounds[0].s]); vpWarm(rounds.slice(r, r + 3).map(x => x.s)); }, [r, rounds]); /* v30: voice ready before the sentence is read */
  const cur = rounds[r];
  if (!cur) return <p className="u-msg">Not enough sentences here. Try another unit or “All words”.</p>;
  const pick = (k: number) => {
    if (done) return;
    if (cur.opts[k] === cur.word) {
      setDone(true); setMarks({ [k]: 'good' }); sfx.good(); say(cur.s); ctx.record(cur.word, first); const ns = score + (first ? 1 : 0); setScore(ns);
      setTimeout(() => { if (r + 1 >= rounds.length) ctx.finish(ns, rounds.length); else { setR(r + 1); setMarks({}); setFirst(true); setDone(false); } }, 1500);
    } else { setFirst(false); setMarks({ ...marks, [k]: 'bad' }); sfx.bad(); }
  };
  return (
    <div className="u-sent">
      <Bar v={r / rounds.length} />
      <p className="u-cnt u-center">Sentence {r + 1} of {rounds.length}</p>
      <p className="sg-sentence" aria-live="polite">
        {cur.toks.map((t, i) => i === cur.i
          ? <span key={i} className={'sg-hole' + (done ? ' filled' : '')}>{done ? t : t.replace(cur.word, (cur.first || '') + '\u00a0'.repeat(Math.max(4, cur.word.length)))}</span>
          : <span key={i}>{t} </span>)}
      </p>
      {cur.hint && <p className="u-center sg-gaphint" aria-label="Hint"><Pic p={cur.hint} w={cur.word} /></p>}
      {!cur.hint && cur.first && <p className="u-center u-small">Hint: it starts with “{cur.first}”. <span lang="ja">（ヒント：最初の文字）</span></p>}
      <Choices opts={cur.opts} onPick={pick} marks={marks} cols={2} render={o => <span className="sg-word">{o}</span>} />
      <div className="u-row"><button className="u-btn" onClick={() => say(cur.s)}>🔊 Hear the sentence</button></div>
    </div>
  );
}

/* ===== 3. Emoji Decoder ===== */
type ERound = { emojiParts: (string | { p: string; w: string })[]; answer: string; opts: string[] };
function emojiRounds(ctx: GameCtx): ERound[] {
  const items = ctx.pool.filter(i => isEmojiPic(i.p)).sort((a, b) => b.w.length - a.w.length);
  const out: ERound[] = [];
  for (const s of shuffle(completeSentences(ctx))) {
    if (out.length >= 8) break;
    const hit = items.find(it => new RegExp('\\b' + escapeRe(it.w) + '(s|es)?\\b', 'i').test(s));
    if (!hit) continue;
    const re = new RegExp('\\b(' + escapeRe(hit.w) + '(?:s|es)?)\\b', 'i');
    const m = s.match(re); if (!m || m.index === undefined) continue;
    const before = s.slice(0, m.index), after = s.slice(m.index + m[1].length);
    const swaps = shuffle(ctx.pool.filter(x => x.w.toLowerCase() !== hit.w.toLowerCase() && x.p !== hit.p && (x.group === hit.group || Math.random() < 0.3))).slice(0, 2);
    if (swaps.length < 2) continue;
    const plural = m[1].length > hit.w.length ? m[1].slice(hit.w.length) : '';
    const opts = shuffle([s, ...swaps.map(x => before + x.w + plural + after)]);
    out.push({ emojiParts: [before, { p: hit.p, w: hit.w }, after], answer: s, opts });
  }
  return out;
}
export function Emoji({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => emojiRounds(ctx), [ctx]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, any>>({}); const [first, setFirst] = useState(true); const [done, setDone] = useState(false);
  const cur = rounds[r];
  if (!cur) return <p className="u-msg">Not enough sentences with picture words here.</p>;
  const pick = (k: number) => {
    if (done) return;
    if (cur.opts[k] === cur.answer) {
      setDone(true); setMarks({ [k]: 'good' }); sfx.good(); say(cur.answer); const ns = score + (first ? 1 : 0); setScore(ns);
      setTimeout(() => { if (r + 1 >= rounds.length) ctx.finish(ns, rounds.length); else { setR(r + 1); setMarks({}); setFirst(true); setDone(false); } }, 1500);
    } else { setFirst(false); setMarks({ ...marks, [k]: 'bad' }); sfx.bad(); }
  };
  return (
    <div className="u-sent">
      <Bar v={r / rounds.length} />
      <p className="u-center u-muted">Decode the secret message! Which sentence is it?</p>
      <div className="sg-code">{cur.emojiParts.map((x, i) => typeof x === 'string' ? <span key={i}>{x}</span> : <span key={i} className="sg-codepic"><Pic p={x.p} w={x.w} /></span>)}</div>
      <Choices opts={cur.opts} onPick={pick} marks={marks} render={o => <span className="sg-line">{o}</span>} />
      <div className="u-row"><button className="u-btn" onClick={() => setMarks({})}>Read them again</button></div>
    </div>
  );
}

/* ===== 4. Q&A Match ===== */
function boardPairs(pairs: [string, string][]): [string, string][] {
  const qs = new Set<string>(), as = new Set<string>(); const out: [string, string][] = [];
  for (const [q, a] of shuffle(pairs)) { const cq = clean(q), ca = clean(a); if (qs.has(cq) || as.has(ca)) continue; qs.add(cq); as.add(ca); out.push([q, a]); }
  return out;
}
export function QA({ ctx }: { ctx: GameCtx }) {
  const boards = useMemo(() => { const p = boardPairs(qaPairs(ctx)); const b: [string, string][][] = []; for (let i = 0; i < p.length && b.length < 3; i += 4) if (p.slice(i, i + 4).length >= 3) b.push(p.slice(i, i + 4)); return b; }, [ctx]);
  const [bi, setBi] = useState(0); const [selQ, setSelQ] = useState<number | null>(null); const [matched, setMatched] = useState<number[]>([]); const [wrong, setWrong] = useState<number | null>(null);
  const [misses, setMisses] = useState(0); const [total, setTotal] = useState(0);
  const board = boards[bi] || [];
  const answers = useMemo(() => shuffle(board.map((_, i) => i)), [bi, boards]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!board.length) return <p className="u-msg">This unit needs more questions and answers.</p>;
  const tapA = (ai: number) => {
    if (selQ === null || matched.includes(ai)) return;
    if (ai === selQ) {
      sfx.good(); say(clean(board[selQ][0]).replace(/___/g, 'blank') + ' ' + clean(board[ai][1]).replace(/___/g, 'blank'), 0.95);
      const m = [...matched, ai]; setMatched(m); setSelQ(null);
      if (m.length === board.length) {
        burst(); const t = total + board.length; setTotal(t);
        setTimeout(() => { if (bi + 1 >= boards.length) ctx.finish(Math.max(0, t - misses), t, { title: 'Great conversations!' }); else { setBi(bi + 1); setMatched([]); } }, 1200);
      }
    } else { sfx.bad(); setWrong(ai); setMisses(x => x + 1); setTimeout(() => setWrong(null), 450); }
  };
  return (
    <div>
      <p className="u-center u-muted">Tap a question, then tap its answer. ({bi + 1} / {boards.length})</p>
      <div className="sg-qa">
        <div className="sg-col">{board.map(([q], i) => (
          <button key={i} className={'sg-q' + (selQ === i ? ' sel' : '') + (matched.includes(i) ? ' done' : '')} onClick={() => { if (!matched.includes(i)) { setSelQ(i); say(clean(q).replace(/___/g, 'blank')); } }}>💬 {blankify(q)}</button>
        ))}</div>
        <div className="sg-col">{answers.map(ai => (
          <button key={ai} className={'sg-a' + (matched.includes(ai) ? ' done' : '') + (wrong === ai ? ' u-shake bad' : '')} onClick={() => tapA(ai)}>🗨️ {blankify(board[ai][1])}</button>
        ))}</div>
      </div>
      <p className="u-center u-muted">Then practise: ask a friend the question and answer it together!</p>
    </div>
  );
}

/* ===== 5. Sentence Slot Machine ===== */
const NAMES = ['Ken', 'Mia', 'Sophia', 'Taro', 'Yui', 'Brian', 'Hana', 'Leo'];
const ADVERBS = ['well', 'very well', 'fast', 'slowly', 'high'];
const ADJ = ['big', 'small', 'cute', 'cool', 'fun', 'beautiful', 'delicious', 'exciting', 'funny', 'kind', 'sweet', 'spicy', 'famous', 'popular'];
const TIMES = ['6:00', '6:30', '7:00', '7:30', '8:00', '3 p.m.', '5 p.m.', '9 p.m.'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ORD = ['1st', '2nd', '3rd', '5th', '10th', '12th', '19th', '21st', '25th', '30th'];
function reelSource(hint: string, before: string, ctx: GameCtx): string[] {
  const h = hint.toLowerCase(); const unitWords = ctx.pool.map(p => p.w).filter(w => w.length < 22);
  if (/name/.test(h)) return NAMES;
  if (/adverb/.test(h)) return ADVERBS;
  if (/month|date/.test(h)) return MONTHS.map(m => m + ' ' + rand(ORD));
  if (/adjective|feeling|taste/.test(h)) { const a = ctx.pool.filter(p => /how was|personality|feelings|taste|size|adjective/i.test(p.group)).map(p => p.w); return a.length >= 4 ? a : ADJ; }
  if (/\bat\s*$/i.test(before)) return TIMES;
  return unitWords.length ? unitWords : ADJ;
}
export function Slot({ ctx }: { ctx: GameCtx }) {
  const list = useMemo(() => shuffle(frames(ctx)), [ctx]);
  const [fi, setFi] = useState(0); const [spinning, setSpinning] = useState(false); const [vals, setVals] = useState<string[]>([]); const [hold, setHold] = useState<boolean[]>([]);
  const [spins, setSpins] = useState(0); const [votes, setVotes] = useState({ silly: 0, true: 0 });
  const f = list[fi % list.length] || '';
  const parts = useMemo(() => { const out: { text: string; hint: string }[] = []; const re = /___(\(([^)]*)\))?/g; let last = 0; let m; while ((m = re.exec(f))) { out.push({ text: f.slice(last, m.index), hint: m[2] || '' }); last = m.index + m[0].length; } out.push({ text: f.slice(last), hint: '' }); return out; }, [f]);
  const blanks = parts.length - 1;
  useEffect(() => { setVals(Array(blanks).fill('?')); setHold(Array(blanks).fill(false)); }, [fi, blanks]);
  const sentence = parts.map((p, i) => p.text + (i < blanks ? vals[i] || '' : '')).join('').replace(/\s+/g, ' ');
  const spin = () => {
    if (spinning) return; setSpinning(true); sfx.roll(1.1); let n = 0;
    const t = setInterval(() => {
      n++;
      setVals(v => v.map((x, i) => (hold[i] && x !== '?' ? x : rand(reelSource(parts[i].hint, parts[i].text, ctx)))));
      if (n > 11) { clearInterval(t); setSpinning(false); sfx.coin(); setSpins(s => s + 1); }
    }, 90);
  };
  useEffect(() => { if (!spinning && spins > 0) { const t = setTimeout(() => say(sentence), 150); return () => clearTimeout(t); } }, [spinning]); // eslint-disable-line react-hooks/exhaustive-deps
  useKeys(e => { if (e.key === ' ') { e.preventDefault(); spin(); } }, [spinning, hold, fi]);
  if (!f) return <p className="u-msg">This unit has no fill-in sentences yet.</p>;
  return (
    <div className="sg-slotgame">
      <p className="u-center u-muted">Spin the reels, then read the sentence aloud. Is it true for you, or totally silly? 😂</p>
      <div className="sg-machine">
        <div className="sg-frame">{parts.map((p, i) => (
          <span key={i}>{p.text}{i < blanks && (
            <span className={'sg-reel' + (spinning && !hold[i] ? ' spin' : '') + (hold[i] ? ' held' : '')}>
              <b>{vals[i] || '?'}</b>
              {p.hint && <em>{p.hint}</em>}
              <button className="sg-hold" onClick={() => setHold(h => h.map((x, k) => (k === i ? !x : x)))} aria-pressed={!!hold[i]}>{hold[i] ? '🔒 Held' : 'Hold'}</button>
            </span>
          )}</span>
        ))}</div>
        <button className="sg-lever" onClick={spin} disabled={spinning} aria-label="Spin">🎰 SPIN</button>
      </div>
      <div className="u-row">
        <button className="u-btn" onClick={() => say(sentence)} disabled={spinning || vals.includes('?')}>🔊 Read it</button>
        <button className="u-btn" onClick={() => { setVotes(v => ({ ...v, true: v.true + 1 })); sfx.good(); }}>👍 True for me! ({votes.true})</button>
        <button className="u-btn" onClick={() => { setVotes(v => ({ ...v, silly: v.silly + 1 })); sfx.boing(); }}>😂 So silly! ({votes.silly})</button>
      </div>
      <div className="u-row">
        <button className="u-btn" onClick={() => setFi(i => i + 1)}>Next sentence ➜</button>
        <button className="u-btn u-main" onClick={() => ctx.finish(Math.min(spins, 8), 8, { title: spins + ' spins! Great speaking!' })} disabled={spins < 1}>Finish</button>
      </div>
      <p className="u-center u-small">Tip: Hold a reel you like, then spin the others. Make the sentence true for you!</p>
    </div>
  );
}

/* ===== 6. Odd One Out ===== */
type ORound = { items: Item[]; odd: Item; group: string };
function oddRounds(pool: Item[]): ORound[] {
  const by: Record<string, Item[]> = {};
  pool.forEach(i => { (by[i.group] = by[i.group] || []).push(i); });
  const groups = Object.keys(by);
  const big = groups.filter(g => new Set(by[g].map(x => x.p)).size >= 3);
  if (groups.length < 2 || !big.length) return [];
  const out: ORound[] = [];
  for (let k = 0; k < 24 && out.length < 8; k++) {
    const g = rand(big); const others = groups.filter(x => x !== g); const og = rand(others);
    const three: Item[] = []; const pics = new Set<string>();
    for (const it of shuffle(by[g])) { if (three.length >= 3) break; if (!pics.has(it.p)) { pics.add(it.p); three.push(it); } }
    const odd = shuffle(by[og]).find(x => !pics.has(x.p) && !three.some(t => t.w.toLowerCase() === x.w.toLowerCase()));
    if (three.length < 3 || !odd) continue;
    out.push({ items: shuffle([...three, odd]), odd, group: g });
  }
  return out;
}
export function Odd({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => oddRounds(ctx.pool), [ctx]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, any>>({}); const [first, setFirst] = useState(true); const [why, setWhy] = useState(false);
  const cur = rounds[r];
  if (!cur) return <p className="u-msg">Odd One Out needs two or more word groups. Choose “All words”.</p>;
  const pick = (k: number) => {
    if (why) return; const it = cur.items[k]; say(it.w);
    if (it === cur.odd) { setMarks({ [k]: 'good' }); setWhy(true); sfx.good(); ctx.record(cur.odd.w, first); if (first) setScore(s => s + 1); }
    else { setFirst(false); setMarks({ ...marks, [k]: 'bad' }); sfx.bad(); }
  };
  const next = () => { if (r + 1 >= rounds.length) ctx.finish(score, rounds.length); else { setR(r + 1); setMarks({}); setFirst(true); setWhy(false); } };
  return (
    <div>
      <Bar v={r / rounds.length} />
      <h2 className="u-center sg-title">Which one doesn’t belong? 🤔</h2>
      <Choices opts={cur.items.map(i => i.w)} onPick={pick} marks={marks} cols={2}
        render={o => { const it = cur.items.find(x => x.w === o)!; return <span className="sg-oddcard"><Pic p={it.p} w={it.w} /><span>{it.w}</span></span>; }} />
      {why && <div className="sg-why"><p>🧠 The others are all <b>“{cur.group}”</b>. <b>{cur.odd.w}</b> is <b>“{cur.odd.group}”</b>!</p>
        <p className="u-small">Can you think of another reason? Say it in English or Japanese!</p>
        <button className="u-btn u-main u-big-btn" onClick={next}>Next ➜</button></div>}
    </div>
  );
}

/* ===== 7. Who am I? (riddle clues) ===== */
export function Riddle({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => {
    const seen = new Set<string>(); const items = shuffle(ctx.pool).filter(i => { const k = i.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
    return items.slice(0, 6).map(it => {
      const wrong = shuffle(items.filter(x => x !== it && x.p !== it.p)).slice(0, 3);
      return { it, opts: shuffle([it.w, ...wrong.map(w => w.w)]) };
    });
  }, [ctx]);
  const [r, setR] = useState(0); const [shown, setShown] = useState(1); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, any>>({}); const [solved, setSolved] = useState(false);
  const cur = rounds[r];
  const clues = useMemo(() => {
    if (!cur) return [] as any[];
    const w = cur.it.w; const letters = w.replace(/[^A-Za-z]/g, '').length;
    const c: any[] = [`I’m in the “${cur.it.group}” group.`, `I have ${letters} letters.`, `I start with “${w[0]}”.`];
    if (cur.it.j && cur.it.j.toLowerCase() !== w.toLowerCase()) c.push(<span lang="ja">In Japanese: {cur.it.j}</span>);
    c.push(<span>Here I am: <span className="sg-cluepic"><Pic p={cur.it.p} w={cur.it.w} /></span></span>);
    return c;
  }, [cur]);
  if (!cur) return null;
  const pts = Math.max(1, clues.length + 1 - shown);
  const pick = (k: number) => {
    if (solved) return;
    if (cur.opts[k] === cur.it.w) { setSolved(true); setMarks({ [k]: 'good' }); sfx.good(); say(cur.it.w); ctx.record(cur.it.w, Object.keys(marks).length === 0); setScore(s => s + pts); if (shown <= 2) burst(); }
    else { setMarks({ ...marks, [k]: 'bad' }); sfx.bad(); setShown(s => Math.min(clues.length, s + 1)); }
  };
  const next = () => { if (r + 1 >= rounds.length) ctx.finish(score, rounds.length * clues.length, { title: score + ' riddle points!' }); else { setR(r + 1); setShown(1); setMarks({}); setSolved(false); } };
  return (
    <div className="u-sent">
      <div className="u-stats"><span>Riddle {r + 1} / {rounds.length}</span><span>⭐ {score}</span><span>Worth now: {pts}</span></div>
      <div className="sg-riddle">
        <h2>❓ Who am I?</h2>
        <ol>{clues.slice(0, shown).map((c, i) => <li key={i}>{c}</li>)}</ol>
        {!solved && shown < clues.length && <button className="u-btn" onClick={() => { setShown(s => s + 1); sfx.flip(); }}>Next clue (−1 point)</button>}
      </div>
      <Choices opts={cur.opts} onPick={pick} marks={marks} cols={2} render={o => <span className="sg-word">{o}</span>} />
      {solved && <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={next}>Next riddle ➜</button></div>}
      <p className="u-center u-small">Class mode: read the clues aloud and let teams shout the answer!</p>
    </div>
  );
}

/* ===== 8. Secret Word (guess the word, letter colors) ===== */
function secretWords(pool: Item[]): Item[] { return pool.filter(i => /^[A-Za-z]{3,6}$/.test(i.w)); }
function score(guess: string, target: string): ('ok' | 'near' | 'no')[] {
  const res: ('ok' | 'near' | 'no')[] = Array(guess.length).fill('no'); const left: Record<string, number> = {};
  for (let i = 0; i < target.length; i++) { if (guess[i] === target[i]) res[i] = 'ok'; else left[target[i]] = (left[target[i]] || 0) + 1; }
  for (let i = 0; i < guess.length; i++) if (res[i] !== 'ok' && left[guess[i]]) { res[i] = 'near'; left[guess[i]]--; }
  return res;
}
export function Secret({ ctx }: { ctx: GameCtx }) {
  const target = useMemo(() => rand(secretWords(ctx.pool)), [ctx]);
  const t = target.w.toLowerCase(); const L = t.length;
  const [rows, setRows] = useState<string[]>([]); const [cur, setCur] = useState(''); const [shake, setShake] = useState(false); const [over, setOver] = useState<'' | 'win' | 'lose'>('');
  const showPic = rows.length >= 3 || over !== '';
  const known: Record<string, 'ok' | 'near' | 'no'> = {};
  const rank = { no: 0, near: 1, ok: 2 };
  rows.forEach(g => score(g, t).forEach((s, i) => { const c = g[i]; if (!known[c] || rank[s] > rank[known[c]]) known[c] = s; }));
  const submit = () => {
    if (over) return;
    if (cur.length !== L) { setShake(true); sfx.bad(); setTimeout(() => setShake(false), 400); return; }
    const nr = [...rows, cur]; setRows(nr); setCur(''); sfx.flip();
    if (cur === t) { ctx.record(target.w, true); setOver('win'); sfx.win(); burst(); say(target.w); setTimeout(() => ctx.finish(Math.max(1, 7 - nr.length), 6, { title: 'You found “' + target.w + '” in ' + nr.length + '!' }), 1800); }
    else if (nr.length >= 6) { ctx.record(target.w, false); setOver('lose'); say(target.w); setTimeout(() => ctx.finish(0, 6, { title: 'The word was “' + target.w + '”' }), 2200); }
  };
  const press = (k: string) => {
    if (over) return;
    if (k === 'enter') submit(); else if (k === 'del') setCur(c => c.slice(0, -1)); else if (cur.length < L) setCur(c => c + k);
  };
  useKeys(e => { const k = e.key.toLowerCase(); if (k === 'enter') press('enter'); else if (k === 'backspace') press('del'); else if (/^[a-z]$/.test(k)) press(k); }, [cur, rows, over]);
  const grid = Array.from({ length: 6 }, (_, r) => r < rows.length ? rows[r] : r === rows.length ? cur : '');
  return (
    <div className="sg-secret">
      <p className="u-center u-muted">Guess the secret {L}-letter word from this unit! 🟩 right place, 🟨 in the word, ⬜ not in the word.</p>
      <div className="sg-hintpic">{showPic ? <><Pic p={target.p} w={target.w} /><span className="u-small">Picture hint!</span></> : <span className="u-small">Picture hint after 3 guesses…</span>}</div>
      <div className={'sg-grid' + (shake ? ' u-shake' : '')} style={{ gridTemplateColumns: `repeat(${L},1fr)` }}>
        {grid.map((g, r) => Array.from({ length: L }, (_, i) => {
          const done = r < rows.length; const s = done ? score(rows[r], t)[i] : '';
          return <span key={r + '-' + i} className={'sg-cell ' + s} aria-label={done ? `${g[i]} ${s === 'ok' ? 'right place' : s === 'near' ? 'in the word' : 'not in the word'}` : undefined}>{g[i] || ''}{s === 'ok' ? <i>✓</i> : s === 'near' ? <i>•</i> : null}</span>;
        }))}
      </div>
      <div className="sg-kb">
        {['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((row, ri) => (
          <div key={ri} className="sg-kbrow">
            {ri === 2 && <button className="sg-k wide" onClick={() => press('enter')}>Enter</button>}
            {row.split('').map(k => <button key={k} className={'sg-k ' + (known[k] || '')} onClick={() => press(k)}>{k}</button>)}
            {ri === 2 && <button className="sg-k wide" onClick={() => press('del')} aria-label="Delete">⌫</button>}
          </div>
        ))}
      </div>
      {over === 'lose' && <p className="u-center u-q">The word was “{target.w}”. Next time!</p>}
    </div>
  );
}

/* ---------- shared helpers for the talk games ---------- */
const TEAM_COL = ['#FF5C6C', '#3FA7FF', '#36C27A', '#FFC83D'];
const TEAM_NM = ['Red', 'Blue', 'Green', 'Yellow'];
const FACES = ['🧒', '👧', '👦', '🧑', '👩‍🦰', '👨‍🦱', '👱‍♀️', '🧔'];
/** Fill every blank in a frame with a sensible random word. */
function fillFrame(frame: string, ctx: GameCtx): string {
  const re = /___(\(([^)]*)\))?/g; let out = ''; let last = 0; let m;
  while ((m = re.exec(frame))) { const before = frame.slice(last, m.index); out += before + rand(reelSource(m[2] || '', out + before, ctx)); last = m.index + m[0].length; }
  return (out + frame.slice(last)).replace(/\s+/g, ' ').replace(/\ba ([aeiou])/gi, 'an $1');
}
const COUNTABLE = new Set(['board game', 'donut', 'hamburger', 'sandwich', 'pancake', 'hot dog', 'sausage', 'pie', 'cookie', 'rice ball', 'cream puff', 'apple', 'banana', 'strawberry', 'peach', 'lemon', 'melon', 'cherry', 'orange', 'tomato', 'carrot', 'potato', 'onion', 'cucumber', 'egg', 'mushroom', 'pineapple', 'watermelon', 'kiwi fruit', 'eggplant', 'green pepper']);
const UNCOUNT = new Set(['broccoli', 'spinach', 'lettuce', 'cabbage', 'corn', 'fish', 'rice', 'bread', 'meat', 'beef', 'pork', 'bacon', 'ham', 'cheese', 'salmon', 'jellyfish']);
const NO_THE = new Set(['Big Ben', 'Machu Picchu', 'Niagara Falls', 'Mt. Fuji']);
const pluralLast = (w: string) => { if (IRREG[w]) return IRREG[w]; const t = w.split(' '); const last = t.pop()!; return [...t, UNCOUNT.has(last) ? last : plural2(last)].join(' '); };
const plural2 = (w: string) => (/o$/.test(w) && !/(radio|piano|photo)$/.test(w) ? w + 'es' : plural(w));
const an = (w: string) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
const PAST_OBJ: Record<string, string> = { went: 'went to the park', ate: 'ate curry', saw: 'saw a movie', had: 'had lunch', made: 'made a cake', enjoyed: 'enjoyed the festival', played: 'played soccer', watched: 'watched TV' };
const GOOD_VERBS = new Set(['swim', 'run', 'dance', 'jump', 'sing', 'cook', 'fly', 'walk', 'ski', 'skate', 'draw']);
const DO_SPORTS = new Set(['judo', 'kendo', 'sumo', 'gymnastics', 'track and field', 'karate']);
const VERB_SENT: Record<string, string> = { spell: 'I can spell my name.', like: 'I like English.', listen: 'I listen to music.', want: 'I want a new bike.', play: 'I play soccer.', catch: 'I can catch a ball.', have: 'I have a dog.', go: 'I go to school.', turn: 'Turn right.', see: 'I can see Mt. Fuji.', look: 'Look at me.', drink: 'I drink milk.', eat: 'I eat rice.', buy: 'I want to buy a cake.', speak: 'I can speak English.', live: 'I live in Tsukuba.', make: 'I can make a cake.', wear: 'I wear a cap.', talk: 'I talk with my friends.', watch: 'I watch TV.', read: 'I read books.', help: 'I help my mother.', practice: 'I practice the piano.', clean: 'I clean my room.', enjoy: 'I enjoy soccer.', visit: 'I want to visit Kyoto.', ride: 'I can ride a bike.', come: 'Come here, please.', get: 'I get up at six.', save: 'Let’s save the animals.', stop: 'Stop!', study: 'I study English.', join: 'I want to join the art club.', work: 'I want to work in Australia.' };
const DIR_SENT: Record<string, string> = { go: 'Go straight.', straight: 'Go straight.', turn: 'Turn left.', right: 'Turn right.', left: 'Turn left.', see: 'You can see it on your left.', up: 'Go up.', down: 'Go down.', block: 'Go straight for two blocks.', corner: 'Turn right at the corner.' };
/** A short, correct example sentence for one word, based on its word group. */
function statementFor(it: Item, gid: string): string {
  const g = it.group.toLowerCase(); const w = it.w; const uid = routeParts()[1] || '';
  if (isJHS(gid)) {
    const re = new RegExp('\\b' + escapeRe(w) + '\\b', 'i');
    const hit = shuffle(uniq([...(KEY_SENTENCES[gid + '/' + uid] || []), ...Object.keys(KEY_SENTENCES).filter(k => k.startsWith(gid + '/')).flatMap(k => KEY_SENTENCES[k] || [])])).find(x => !x.includes('___') && re.test(x));
    return hit || `Use “${w}” in a sentence.`;
  }
  if (/[?.!]$/.test(w)) return w;
  if (/talk|greeting/.test(g)) return w.endsWith('.') ? w : w + '.';
  if (/^[a-z] to [a-z]$/.test(g)) return `This is ${w}.`;
  if (/personality|feelings/.test(g)) return `I’m ${w}.`;
  if (/job/.test(g)) return `I want to be ${an(w)}.`;
  if (/instrument/.test(g)) return `I can play the ${w}.`;
  if (/action/.test(g)) return GOOD_VERBS.has(w) ? `I can ${w} well.` : VERB_SENT[w] || `I can ${w}.`;
  if (/sport/.test(g)) return DO_SPORTS.has(w) ? `I do ${w}.` : /ing$/.test(w) ? `I like ${w}.` : `I can play ${w}.`;
  if (/^games$/.test(g)) return `Let’s play ${w}.`;
  if (/past/.test(g)) return `I ${PAST_OBJ[w] || w + ' it'} last weekend.`;
  if (/daily|routine/.test(g)) return `I ${w} at ${rand(['six', 'seven', 'eight', 'nine'])}.`;
  if (/how often/.test(g)) return `I ${w} walk my dog.`;
  if (/time of day/.test(g)) return w === 'night' ? 'I read books at night.' : `I study in the ${w}.`;
  if (/o’clock/.test(g)) return `It’s ${w}.`;
  if (/^months$/.test(g)) return `My birthday is in ${w}.`;
  if (/^dates$/.test(g)) return `My birthday is May ${it.p}.`;
  if (/^days$/.test(g)) return `I like ${w}s.`;
  if (/number|1 to|11 to/.test(g)) return w === 'one' ? 'I have one cat.' : w === 'zero' ? 'I have zero homework!' : `I have ${w} pencils.`;
  if (/price/.test(g)) return `It’s ${w}.`;
  if (/food|drink|dessert|sweets|japanese food|fruit and vegetables|ingredients/.test(g)) return w === 'bean' ? 'Beans, please.' : COUNTABLE.has(w) ? `${cap(an(w))}, please.` : `${cap(w)}, please.`;
  if (/fruit|animals|sea animals|bugs|zoo/.test(g)) { if (gid === 'g3' && uid === 'u9') return `I’m ${an(w)}.`; return `I like ${UNCOUNT.has(w) || /s$/.test(w) ? w : pluralLast(w)}.`; }
  if (/color/.test(g)) return `I like ${w}.`;
  if (/shape/.test(g)) return `I like ${plural(w)}.`;
  if (/subject/.test(g)) return `I like ${w}.`;
  if (/club/.test(g)) return `I want to join the ${w}.`;
  if (/school events/.test(g)) return w === 'memory' ? 'This is my best memory.' : `My best memory is our ${w}.`;
  if (/events of the year/.test(g)) return `I like ${w}.`;
  if (/^events$/.test(g)) return `My best memory is the ${w}.`;
  if (/weather/.test(g)) return `It’s ${w} today.`;
  if (/season/.test(g)) return `I like ${w}.`;
  if (/how was|impression/.test(g)) return w === 'favorite' ? 'It’s my favorite.' : /famous|popular|colorful|international/.test(w) ? `It’s ${w}.` : `It was ${w}.`;
  if (/size|taste/.test(g)) return `It’s ${w}.`;
  if (/direction/.test(g)) return DIR_SENT[w.toLowerCase()] || cap(w) + '.';
  if (/position/.test(g)) return `It’s ${w} the chair.`;
  if (/vehicle/.test(g)) return `I go to school by ${w}.`;
  if (/school places/.test(g)) return `This is the ${w}. It’s my favorite place.`;
  if (/japan places/.test(g)) return `I want to go to ${w}.`;
  if (/landmark/.test(g)) return NO_THE.has(w) ? `I want to see ${w}.` : `I want to see the ${w}.`;
  if (w === 'house') return 'This is my house.';
  if (/town|places/.test(g)) return `Let’s go to the ${w}.`;
  if (/countr|world/.test(g)) return /^(north|south|east|west)$/.test(w) ? `Go ${w}.` : gid === 'g3' || gid === 'g4' ? `I’m from ${w}.` : `I want to go to ${w}.`;
  if (/saving nature/.test(g)) return /loss|warming|plastic/.test(w) ? `${cap(w)} is a big problem.` : ({ reduce: 'We can reduce plastic.', reuse: 'We can reuse bags.', recycle: 'We can recycle cans.', refuse: 'We can refuse plastic bags.' } as Record<string, string>)[w] || `We can ${w}.`;
  if (/nature/.test(g)) return `Animals live in the ${w}.`;
  if (/clothes/.test(g)) return /s$/.test(w) ? `These are my ${w}.` : `This is my ${w}.`;
  if (/stationery|school supplies|my things|objects|presents|gifts|things/.test(g)) return /s$/.test(w) && w !== 'glass' ? `I want new ${w}.` : `I want ${an('new ' + w).replace(/^a new/, 'a new')}.`;
  if (/family/.test(g)) return /s$/.test(w) ? `These are my ${w}.` : `This is my ${w}.`;
  if (/body/.test(g)) return w === 'teeth' ? 'These are my teeth.' : `This is my ${w}.`;
  if (/people/.test(g)) return `This is my friend.`;
  if (/meals/.test(g)) return `Let’s eat ${w}.`;
  if (/fun and play|hobbies/.test(g)) return `I like ${w}.`;
  if (/now and future/.test(g)) return w === 'future' ? 'I want to be a pilot in the future.' : 'I am a student now.';
  if (/shapes|culture/.test(g)) return `I like ${w}.`;
  return `I like ${w}.`;
}
/* ===== 9. Gomoku Talk (4 in a row; say the sentence to place a stone) ===== */
export function Gomoku({ ctx }: { ctx: GameCtx }) {
  const N = 6;
  const cells = useMemo(() => { const base = shuffle(ctx.pool); const out: Item[] = []; while (out.length < N * N) out.push(...shuffle(base)); return out.slice(0, N * N); }, [ctx]);
  const [own, setOwn] = useState<(number | null)[]>(Array(N * N).fill(null)); const [turn, setTurn] = useState(0);
  const [ask, setAsk] = useState<{ i: number; s: string } | null>(null); const [winner, setWinner] = useState<number | null>(null);
  const line = (b: (number | null)[], t: number) => {
    const at = (r: number, c: number) => r >= 0 && c >= 0 && r < N && c < N && b[r * N + c] === t;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      let k = 0; while (k < 4 && at(r + dr * k, c + dc * k)) k++; if (k === 4) return true;
    }
    return false;
  };
  const open = (i: number) => { if (own[i] !== null || winner !== null) return; const s = statementFor(cells[i], ctx.gid); setAsk({ i, s }); sfx.flip(); };
  const said = (ok: boolean) => {
    if (!ask) return;
    if (ok) {
      const b = own.slice(); b[ask.i] = turn; setOwn(b); sfx.good();
      if (line(b, turn)) { setWinner(turn); burst(); setTimeout(() => ctx.finish(1, 1, { title: TEAM_NM[turn] + ' team wins with 4 in a row!' }), 1600); }
      else if (b.every(x => x !== null)) setTimeout(() => ctx.finish(1, 1, { title: 'It’s a draw!' }), 800);
    } else sfx.bad();
    setAsk(null); setTurn(t => (t + 1) % 2);
  };
  return (
    <div>
      <div className="u-row"><span className="sg-turn" style={{ background: TEAM_COL[turn] }}>{TEAM_NM[turn]} team’s turn</span><span className="u-muted">Say the sentence to win the square. Get 4 in a row!</span></div>
      <div className="sg-board" style={{ gridTemplateColumns: `repeat(${N},1fr)` }}>
        {cells.map((it, i) => (
          <button key={i} className={'sg-gcell' + (own[i] !== null ? ' taken' : '')} style={own[i] !== null ? { background: TEAM_COL[own[i]!] } : undefined} onClick={() => open(i)} aria-label={own[i] !== null ? TEAM_NM[own[i]!] + ' stone' : it.w}>
            {own[i] !== null ? <span className="sg-stone">{own[i] === 0 ? '⭕' : '✖️'}</span> : <Pic p={it.p} w={it.w} />}
          </button>
        ))}
      </div>
      {ask && (
        <div className="u-veil" onClick={e => { if (e.target === e.currentTarget) setAsk(null); }}>
          <div className="u-dlg sg-say">
            <div className="u-big"><Pic p={cells[ask.i].p} w={cells[ask.i].w} /></div>
            <p className="sg-sentence">{ask.s}</p>
            <div className="u-row"><button className="u-btn" onClick={() => say(ask.s)}>🔊 Listen</button></div>
            <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => said(true)}>✓ We said it!</button><button className="u-btn" onClick={() => said(false)}>✗ Not yet</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== 10. Heads Up! (guesser can’t see the screen; class gives clues) ===== */
export function HeadsUp({ ctx }: { ctx: GameCtx }) {
  const deck = useMemo(() => shuffle(ctx.pool), [ctx]);
  const [started, setStarted] = useState(false); const [i, setI] = useState(0); const [got, setGot] = useState<string[]>([]); const [left, setLeft] = useState(60); const [flashC, setFlashC] = useState('');
  const goal = Math.min(12, deck.length);
  const it = deck[i % deck.length];
  const endRef = useRef(() => { }); endRef.current = () => ctx.finish(Math.min(got.length, goal), goal, { title: got.length + ' words guessed!' });
  useEffect(() => {
    if (!started || ctx.relax) return;
    const t = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t); setTimeout(() => endRef.current(), 0); return 0; } if (l <= 6) sfx.tick(); return l - 1; }), 1000);
    return () => clearInterval(t);
  }, [started, ctx.relax]);
  const next = (ok: boolean) => {
    if (ok) { sfx.good(); const g = [...got, it.w]; setGot(g); setFlashC('ok'); if (ctx.relax && g.length >= goal) { setTimeout(() => endRef.current(), 300); return; } }
    else { sfx.whoosh(); setFlashC('pass'); }
    setTimeout(() => setFlashC(''), 300); setI(x => x + 1);
  };
  useKeys(e => { if (!started) return; if (e.key === 'ArrowRight') next(true); else if (e.key === 'ArrowLeft') next(false); }, [started, i, got]);
  const clues = [`It’s in the “${it.group}” group.`, `It starts with “${it.w[0]}”.`, it.w.split(' ').length === 1 ? `It has ${it.w.length} letters.` : `It has ${it.w.split(' ').length} words.`];
  if (!started) return (
    <div className="u-start"><div className="u-big">🙆</div>
      <p>One student holds the tablet on their forehead (or faces away from the TV). Classmates give English clues. Guess as many as you can!</p>
      <p className="u-muted">Clue ideas: “It’s a fruit.” “It’s red.” “You can eat it.” “You can swim.”</p>
      <button className="u-btn u-main u-big-btn" onClick={() => setStarted(true)}>Start</button></div>
  );
  return (
    <div className={'sg-heads ' + flashC}>
      <div className="u-stats"><span>✅ {got.length}</span><span>{ctx.relax ? `${got.length} / ${goal}` : `⏱ ${left}s`}</span></div>
      <div className="sg-hcard"><div className="u-big"><Pic p={it.p} w={it.w} /></div><div className="sg-hword">{it.w}</div>
        <ul className="sg-hclues">{clues.map((c, k) => <li key={k}>{c}</li>)}</ul></div>
      <div className="sg-hbtns"><button className="sg-hpass" onClick={() => next(false)}>⏭ Pass</button><button className="sg-hok" onClick={() => next(true)}>✓ Got it!</button></div>
    </div>
  );
}

/* ===== 11. Sentence Auction (bid on sentences; some are broken) ===== */
const SMALL = ['a', 'an', 'the', 'is', 'to', 'at', 'in', 'my', 'do', 'are'];
function breakSentence(s: string): string | null {
  const t = s.split(/\s+/); if (t.length < 3) return null;
  const tries = shuffle(['swap', 'drop', 'swap2']);
  for (const how of tries) {
    const x = t.slice();
    if (how === 'drop') { const k = x.findIndex((w, i) => i > 0 && SMALL.includes(w.toLowerCase())); if (k < 0) continue; x.splice(k, 1); }
    else { const i = 1 + Math.floor(Math.random() * (x.length - 2)); if (i + 1 >= x.length) continue; const a = x[i], b = x[i + 1]; if (/[.?!,]$/.test(b)) { x[i] = b.replace(/[.?!,]$/, ''); x[i + 1] = a + b.slice(-1); } else { x[i] = b; x[i + 1] = a; } }
    const out = x.join(' '); if (out !== s) return out;
  }
  return null;
}
export function Auction({ ctx }: { ctx: GameCtx }) {
  const [teams, setTeams] = useState(0);
  const lots = useMemo(() => {
    const all = completeSentences(ctx).filter(s => s.split(/\s+/).length >= 3);
    return shuffle(all).slice(0, 8).map((s, k) => { const broken = k % 2 === 1 ? breakSentence(s) : null; return { show: broken || s, fix: s, ok: !broken }; }).sort(() => Math.random() - 0.5);
  }, [ctx]);
  const [lot, setLot] = useState(0); const [money, setMoney] = useState([1000, 1000, 1000, 1000]); const [bids, setBids] = useState([0, 0, 0, 0]); const [reveal, setReveal] = useState<null | { delta: number[]; ok: boolean }>(null); /* delta[t] = points team t won or lost on this sentence */
  if (!teams) return (
    <div className="u-start"><div className="u-big">🔨</div><p>Each team has 1000 points. <b>Every team</b> can bid on every sentence. Bid on sentences you think are <b>correct</b>: a correct one earns your bid, a broken one loses your bid. No bid = no risk!</p>
      <div className="u-row">{[2, 3, 4].map(n => <button key={n} className="u-btn u-main u-big-btn" onClick={() => setTeams(n)}>{n} teams</button>)}</div></div>
  );
  const cur = lots[lot];
  if (!cur) return <p className="u-msg">This unit needs more sentences.</p>;
  const setBid = (t: number, d: number) => setBids(b => b.map((x, k) => (k === t ? Math.max(0, Math.min(money[t], x + d)) : x)));
  const sold = () => {
    /* every team that bid plays: a correct sentence pays each bidding team its own bid, a broken one costs each its own bid (no single "winner") */
    const delta = bids.map((b, t) => (t < teams && b > 0 ? (cur.ok ? b : -b) : 0));
    if (delta.every(d => d === 0)) { setReveal({ delta, ok: cur.ok }); return; }
    setMoney(money.map((m, t) => Math.max(0, m + delta[t])));
    setReveal({ delta, ok: cur.ok }); if (cur.ok) sfx.coin(); else sfx.bad(); say(cur.fix);
  };
  const next = () => {
    if (lot + 1 >= lots.length) { const best = Math.max(...money.slice(0, teams)); const w = TEAM_NM.slice(0, teams).filter((_, k) => money[k] === best); burst(); ctx.finish(1, 1, { title: (w.length > 1 ? 'Tie: ' + w.join(' & ') : w[0] + ' team wins') + ' with ' + best + ' points!' }); return; }
    setLot(lot + 1); setBids([0, 0, 0, 0]); setReveal(null);
  };
  return (
    <div>
      <p className="u-center u-muted">Sentence {lot + 1} of {lots.length}. Is it correct English?</p>
      <p className={'sg-sentence sg-lot' + (reveal ? (cur.ok ? ' good' : ' bad') : '')}>{cur.show}</p>
      {reveal && <div className="sg-why">{cur.ok ? <p>✅ Correct sentence!</p> : <p>❌ Broken! The right way: <b>{cur.fix}</b></p>}
        {reveal.delta.every(d => d === 0) ? <p>Nobody bid.</p> : reveal.delta.map((d, t) => d !== 0 && <p key={t} style={{ color: TEAM_COL[t] }}><b>{TEAM_NM[t]} team {d > 0 ? 'earns' : 'loses'} {Math.abs(d)} points.</b></p>)}
        <button className="u-btn u-main u-big-btn" onClick={next}>Next sentence ➜</button></div>}
      <div className="sg-bids">
        {Array.from({ length: teams }, (_, t) => (
          <div key={t} className="sg-bid" style={{ borderColor: TEAM_COL[t] }}>
            <b style={{ color: TEAM_COL[t] }}>{TEAM_NM[t]}</b><span>💰 {money[t]}</span>
            {!reveal && <div className="sg-bidrow"><button className="u-btn" onClick={() => setBid(t, -100)}>−100</button><span className="sg-bidv">{bids[t]}</span><button className="u-btn" onClick={() => setBid(t, 100)}>+100</button></div>}
          </div>
        ))}
      </div>
      {!reveal && <div className="u-row"><button className="u-btn" onClick={() => say(cur.show)}>🔊 Read it</button><button className="u-btn u-main u-big-btn" onClick={sold}>🔨 Sold!</button></div>}
    </div>
  );
}

/* ===== 12. Guess Who? (ask yes/no questions to find the mystery friend) ===== */
const IRREG: Record<string, string> = { mouse: 'mice', child: 'children', person: 'people', bean: 'beans', 'board game': 'board games' };
function plural(w: string) { if (IRREG[w]) return IRREG[w]; if (/(s|sh|ch|x)$/.test(w) || /fish|sheep|deer/.test(w)) return /fish|sheep|deer/.test(w) ? w : w + 'es'; if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies'; return w + 's'; }
type QF = { it: Item; q: string; yes: string; no: string };
function questionFor(it: Item): QF | null {
  const g = it.group.toLowerCase(); const w = it.w;
  if (isJHS(routeParts()[0] || '')) return null;
  const YD = { yes: 'Yes, I do.', no: 'No, I don’t.' }; const YC = { yes: 'Yes, I can.', no: 'No, I can’t.' }; const YA = { yes: 'Yes, I am.', no: 'No, I’m not.' };
  if (/[?.!]/.test(w) || w.length > 22) return null;
  if (/past|how often|time of day|talk|direction|position|how was|size|taste|weather|month|date|^days$|number|\d+ to \d+|people|family|body|alphabet|^[a-z] to [a-z]$|greeting|o’clock|price|nature|now and future|saving/.test(g)) return null;
  if (/personality|feelings/.test(g)) return { it, q: `Are you ${w}?`, ...YA };
  if (/job/.test(g)) return { it, q: `Are you ${an(w)}?`, ...YA };
  if (/instrument/.test(g)) return { it, q: `Can you play the ${w}?`, ...YC };
  if (/action/.test(g)) return GOOD_VERBS.has(w) ? { it, q: `Can you ${w}?`, ...YC } : null;
  if (/daily|routine/.test(g)) return /\bmy\b/.test(w) ? { it, q: `Do you ${w.replace(/\bmy\b/, 'your')} every day?`, ...YD } : { it, q: `Do you usually ${w}?`, ...YD };
  if (/sport/.test(g)) return DO_SPORTS.has(w) ? { it, q: `Do you do ${w}?`, ...YD } : /ing$/.test(w) ? { it, q: `Do you like ${w}?`, ...YD } : { it, q: `Can you play ${w}?`, ...YC };
  if (/club/.test(g)) return { it, q: `Do you want to join the ${w}?`, ...YD };
  if (/stationery|school supplies|my things|objects|presents|gifts|things|clothes/.test(g)) return /s$/.test(w) && w !== 'glass' ? { it, q: `Do you have ${w}?`, ...YD } : { it, q: `Do you have ${an(w)}?`, ...YD };
  if (/school places/.test(g) || w === 'house' || /^(north|south|east|west)$/.test(w)) return null;
  if (/japan places|countr|world/.test(g)) return { it, q: `Do you want to go to ${w}?`, ...YD };
  if (/school events/.test(g)) return w === 'memory' ? null : { it, q: `Did you enjoy the ${w}?`, yes: 'Yes, I did.', no: 'No, I didn’t.' };
  if (/town|places/.test(g)) return { it, q: `Do you have ${an(w)} in your town?`, yes: 'Yes, we do.', no: 'No, we don’t.' };
  if (/landmark/.test(g)) return { it, q: NO_THE.has(w) ? `Do you want to see ${w}?` : `Do you want to see the ${w}?`, ...YD };
  if (/shape/.test(g)) return { it, q: `Do you like ${plural(w)}?`, ...YD };
  if (/fruit|animal|vegetable|bugs|sea|zoo/.test(g)) return { it, q: `Do you like ${UNCOUNT.has(w) || /s$/.test(w) ? w : pluralLast(w)}?`, ...YD };
  if (COUNTABLE.has(w)) return { it, q: `Do you like ${pluralLast(w)}?`, ...YD };
  return { it, q: `Do you like ${w}?`, ...YD };
}
function guessSetup(pool: Item[]) {
  const qs: QF[] = []; const pics = new Set<string>();
  for (const it of shuffle(pool)) { if (qs.length >= 4) break; const q = questionFor(it); if (q && !pics.has(it.p)) { pics.add(it.p); qs.push(q); } }
  if (qs.length < 3) return null;
  const combos: number[][] = []; const n = qs.length;
  for (let m = 1; m < (1 << n); m++) { const s = []; for (let k = 0; k < n; k++) if (m & (1 << k)) s.push(k); if (s.length >= 1 && s.length <= 2) combos.push(s); }
  const people = shuffle(combos).slice(0, 8).map((c, k) => ({ name: NAMES[k], face: FACES[k], has: c }));
  return { qs, people, secret: Math.floor(Math.random() * people.length) };
}
export function GuessWho({ ctx }: { ctx: GameCtx }) {
  const setup = useMemo(() => guessSetup(ctx.pool), [ctx]);
  const [down, setDown] = useState<number[]>([]); const [asked, setAsked] = useState<Record<number, boolean>>({}); const [guessMode, setGuessMode] = useState(false); const [over, setOver] = useState(false); const [last, setLast] = useState('');
  if (!setup) return <p className="u-msg">Guess Who needs words you can ask about. Choose “All words”.</p>;
  const { qs, people, secret } = setup;
  const ask = (k: number) => {
    if (over || asked[k] !== undefined) return;
    const yes = people[secret].has.includes(k); setAsked({ ...asked, [k]: yes });
    const ans = yes ? qs[k].yes : qs[k].no; setLast(qs[k].q + ' → ' + ans); say(qs[k].q); setTimeout(() => say(ans), 1500); sfx.flip();
  };
  const tapPerson = (i: number) => {
    if (over) return;
    if (!guessMode) { setDown(d => (d.includes(i) ? d.filter(x => x !== i) : [...d, i])); sfx.flip(); return; }
    const n = Object.keys(asked).length;
    if (i === secret) { setOver(true); sfx.win(); burst(); say('Yes! I’m ' + people[i].name + '!'); setTimeout(() => ctx.finish(Math.max(1, 6 - n), 5, { title: 'You found ' + people[i].name + ' with ' + n + ' questions!' }), 1700); }
    else { sfx.bad(); say('No, I’m not ' + people[i].name + '.'); setDown(d => [...d, i]); setGuessMode(false); }
  };
  return (
    <div>
      <p className="u-center u-muted">A mystery friend is hiding! Ask questions, then flip down the friends it can’t be. Fewer questions = more stars.</p>
      <div className="sg-people">
        {people.map((p, i) => (
          <button key={i} className={'sg-person' + (down.includes(i) ? ' down' : '') + (guessMode ? ' guessing' : '') + (over && i === secret ? ' found' : '')} onClick={() => tapPerson(i)} aria-label={p.name}>
            <span className="sg-face">{p.face}</span><b>{p.name}</b>
            <span className="sg-likes">{p.has.map(k => <span key={k}><Pic p={qs[k].it.p} w={qs[k].it.w} /></span>)}</span>
          </button>
        ))}
      </div>
      <div className="sg-qbtns">
        {qs.map((q, k) => <button key={k} className={'u-btn' + (asked[k] === true ? ' sg-yes' : asked[k] === false ? ' sg-no' : '')} onClick={() => ask(k)}>{q.q}{asked[k] === undefined ? '' : asked[k] ? ' ✓' : ' ✗'}</button>)}
      </div>
      {last && <p className="u-center sg-last" aria-live="polite">{last}</p>}
      <div className="u-row"><button className={'u-btn u-main u-big-btn' + (guessMode ? ' sg-armed' : '')} onClick={() => setGuessMode(g => !g)}>{guessMode ? 'Tap the friend: “Are you ___?”' : '🎯 I know who it is!'}</button></div>
      <p className="u-center u-small">Each friend’s pictures show what they like or can do. Pairs: one student can be the mystery friend and answer instead!</p>
    </div>
  );
}

/* ===== 13. Talk Ladder (put a small-talk conversation in order) ===== */
function makeTalks(ctx: GameCtx) {
  const pairs = qaPairs(ctx).filter(([q]) => !/\(name\)/.test(q));
  const reacts = ['Oh, that’s nice!', 'Really? Cool!', 'Wow, great!', 'Oh, I see.', 'Me, too!'];
  return shuffle(pairs).slice(0, 3).map(([q, a], k) => {
    const A = NAMES[(k * 2) % NAMES.length], B = NAMES[(k * 2 + 1) % NAMES.length];
    const qq = fillFrame(q, ctx), aa = fillFrame(a, ctx);
    return [
      { who: 'A', t: `Hello, ${B}! How are you?` },
      { who: 'B', t: `I’m good, thanks. How about you?` },
      { who: 'A', t: `I’m great! ${qq}` },
      { who: 'B', t: aa },
      { who: 'A', t: rand(reacts) },
      { who: 'B', t: `Nice talking to you, ${A}.` },
    ];
  });
}
export function TalkLadder({ ctx }: { ctx: GameCtx }) {
  const talks = useMemo(() => makeTalks(ctx), [ctx]);
  const [ti, setTi] = useState(0); const [placed, setPlaced] = useState<number[]>([]); const [shake, setShake] = useState(-1); const [misses, setMisses] = useState(0); const [score, setScore] = useState(0);
  const lines = talks[ti] || [];
  const order = useMemo(() => shuffle(lines.map((_, i) => i)), [ti, talks]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!lines.length) return <p className="u-msg">This unit needs more questions and answers.</p>;
  const done = placed.length === lines.length;
  const tap = (i: number) => {
    if (done || placed.includes(i)) return;
    if (i === placed.length) { const np = [...placed, i]; setPlaced(np); sfx.good(); say(lines[i].t, 0.95); if (np.length === lines.length) { burst(); if (!misses) setScore(s => s + 1); } }
    else { setShake(i); sfx.bad(); setMisses(m => m + 1); setTimeout(() => setShake(-1), 400); }
  };
  const next = () => { if (ti + 1 >= talks.length) ctx.finish(score, talks.length, { title: 'Great conversations!' }); else { setTi(ti + 1); setPlaced([]); setMisses(0); } };
  return (
    <div className="u-sent">
      <p className="u-center u-muted">Build the conversation! Tap the lines in the right order. ({ti + 1} / {talks.length})</p>
      <div className="sg-chat">
        {placed.map(i => <div key={i} className={'sg-bubble ' + lines[i].who}><b>{lines[i].who}</b> {lines[i].t}</div>)}
        {!done && <div className="sg-bubble ghost">…</div>}
      </div>
      {!done ? (
        <div className="sg-col">{order.filter(i => !placed.includes(i)).map(i => (
          <button key={i} className={'sg-a' + (shake === i ? ' u-shake bad' : '')} onClick={() => tap(i)}><b>{lines[i].who}:</b> {lines[i].t}</button>
        ))}</div>
      ) : (
        <div className="u-center"><p className="u-q">Now read it with a partner: one is A, one is B! 🗣️</p>
          <div className="u-row"><button className="u-btn" onClick={() => say(lines.map(l => l.t).join(' '), 0.95)}>🔊 Hear it all</button><button className="u-btn u-main u-big-btn" onClick={next}>Next conversation ➜</button></div></div>
      )}
    </div>
  );
}

/* ===== 14. Four Corners Bomb (TV: everyone moves to a corner and says its word) ===== */
export function Corners({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = 8;
  const [r, setR] = useState(0); const [phase, setPhase] = useState<'go' | 'boom'>('go'); const [left, setLeft] = useState(10); const [bomb, setBomb] = useState(-1); const [gold, setGold] = useState(-1); const [sent, setSent] = useState(false);
  const corners = useMemo(() => { const out: Item[] = []; const pics = new Set<string>(); for (const it of shuffle(ctx.pool)) { if (out.length >= 4) break; if (!pics.has(it.p)) { pics.add(it.p); out.push(it); } } return out; }, [r, ctx]); // eslint-disable-line react-hooks/exhaustive-deps
  const explode = () => { const b = Math.floor(Math.random() * 4); let g = Math.floor(Math.random() * 4); if (g === b) g = (g + 1) % 4; setBomb(b); setGold(Math.random() < 0.5 ? g : -1); setPhase('boom'); sfx.boom(); burst(); };
  useEffect(() => {
    if (phase !== 'go' || ctx.relax) return;
    setLeft(10);
    const t = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t); setTimeout(explode, 0); return 0; } sfx.tick(); return l - 1; }), 1000);
    return () => clearInterval(t);
  }, [phase, r, ctx.relax]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => { if (r + 1 >= ROUNDS) ctx.finish(ROUNDS, ROUNDS, { title: 'Survivors! Great speaking!' }); else { setR(r + 1); setPhase('go'); setBomb(-1); setGold(-1); } };
  const CC = ['#FF5C6C', '#3FA7FF', '#36C27A', '#FFC83D'];
  return (
    <div>
      <div className="u-stats"><span>Round {r + 1} / {ROUNDS}</span>{phase === 'go' && <span className="sg-count">{ctx.relax ? 'Ready?' : '⏱ ' + left}</span>}</div>
      <p className="u-center u-q">{phase === 'go' ? 'Go to a corner and say its word' + (sent ? ' in a sentence' : '') + '!' : 'Who survived? 🎉'}</p>
      <div className="sg-corners">
        {corners.map((it, i) => (
          <div key={i} className={'sg-corner' + (phase === 'boom' && i === bomb ? ' boom' : '') + (phase === 'boom' && i === gold ? ' gold' : '')} style={{ background: CC[i] }}>
            <span className="sg-cnum">{['🔴', '🔵', '🟢', '🟡'][i]}</span>
            {phase === 'boom' && i === bomb ? <span className="sg-cbig">💥</span> : <Pic p={it.p} w={it.w} />}
            <b>{it.w}</b>{sent && <small>{statementFor(it, ctx.gid)}</small>}
            {phase === 'boom' && <em>{i === bomb ? 'BOOM! Sit down 😵' : i === gold ? '⭐ Double points!' : 'Safe!'}</em>}
          </div>
        ))}
      </div>
      <div className="u-row">
        {phase === 'go' ? <><button className="u-btn" onClick={() => corners.forEach((c, k) => setTimeout(() => say(c.w), k * 900))}>🔊 Say the corners</button><button className="u-btn u-main u-big-btn" onClick={explode}>💣 Drop the bomb!</button></> : <button className="u-btn u-main u-big-btn" onClick={next}>Next round ➜</button>}
        <label className="u-sel"><input type="checkbox" checked={sent} onChange={e => setSent(e.target.checked)} /> Sentence mode</label>
      </div>
    </div>
  );
}

/* ===== 15. Gesture Charades (performer peeks, class asks in English) ===== */
function guessQuestion(it: Item): string {
  const g = it.group.toLowerCase(); const w = it.w;
  if (/job/.test(g)) return `Are you ${an(w)}?`;
  if (/animal|zoo|sea|bugs/.test(g)) return `Are you ${an(w)}?`;
  if (/personality|feelings/.test(g)) return `Are you ${w}?`;
  if (/instrument/.test(g)) return `Can you play the ${w}?`;
  if (/sport/.test(g)) return DO_SPORTS.has(w) || /ing$/.test(w) ? `Is it ${w}?` : `Can you play ${w}?`;
  if (/action/.test(g)) return `Can you ${w}?`;
  if (/daily|routine/.test(g)) return `Do you ${w.replace(/\bmy\b/, 'your')}?`;
  return `Is it ${/s$/.test(w) || /^[A-Z]/.test(w) ? w : an(w)}?`;
}
export function Charades({ ctx }: { ctx: GameCtx }) {
  const deck = useMemo(() => { const pref = ctx.pool.filter(i => /job|animal|zoo|sea|bugs|personality|feelings|instrument|sport|action|daily|routine|fun and play/i.test(i.group)); return shuffle(pref.length >= 6 ? pref : ctx.pool); }, [ctx]);
  const [i, setI] = useState(0); const [peek, setPeek] = useState(false); const [shown, setShown] = useState(false); const [done, setDone] = useState(0);
  const it = deck[i % deck.length];
  const doPeek = () => { setPeek(true); sfx.flip(); setTimeout(() => setPeek(false), 2500); };
  const next = (ok: boolean) => { if (ok) { setDone(d => d + 1); sfx.good(); burst(); } setI(x => x + 1); setShown(false); setPeek(false); };
  return (
    <div className="u-sent">
      <p className="u-center u-muted">The performer peeks and acts it out with no words. Everyone else guesses in English!</p>
      <div className="sg-hcard">
        {peek || shown ? <><div className="u-big"><Pic p={it.p} w={it.w} /></div><div className="sg-hword">{it.w}</div></> : <button className="u-btn u-main u-big-btn" onClick={doPeek}>👀 Performer: tap to peek</button>}
      </div>
      <p className="u-center u-q">Guess like this: “{guessQuestion(it)}”</p>
      <p className="u-center u-small">Answer: “Yes, I am. / Yes, I can. / Yes, it is.” or “No…”</p>
      <div className="u-row">
        <button className="u-btn" onClick={() => { setShown(true); say(it.w); }}>Show the answer</button>
        <button className="u-btn u-main" onClick={() => next(true)}>✓ Guessed it!</button>
        <button className="u-btn" onClick={() => next(false)}>Skip</button>
        <button className="u-btn" onClick={() => ctx.finish(Math.min(done, 8), 8, { title: done + ' guessed!' })}>Finish</button>
      </div>
    </div>
  );
}

/* JHS: questions and “I …” sentences come straight from the unit’s key sentences */
function jhsQuestions(ctx: GameCtx): string[] {
  const done = completeSentences(ctx).filter(x => x.endsWith('?') && x.split(/\s+/).length >= 3);
  return uniq(done).filter(x => !/\b(he|she)\/(she|he)\b/i.test(x));
}
function jhsStatements(ctx: GameCtx): string[] {
  const done = completeSentences(ctx).filter(x => /^I(’m| )/.test(x) && !x.endsWith('?'));
  return uniq(done).filter(x => x.length < 70);
}
/* ===== 16. Survey Reporter (ask classmates, count, then report with numbers) ===== */
const NUM_W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one', 'thirty-two', 'thirty-three', 'thirty-four', 'thirty-five', 'thirty-six', 'thirty-seven', 'thirty-eight', 'thirty-nine', 'forty'];
function reportFor(q: string, n: number): string {
  const who = (n === 1 ? 'One student' : cap(NUM_W[n] || String(n)) + ' students');
  const v = (base: string, third: string) => (n === 1 ? third : base);
  let m;
  if ((m = q.match(/^Can you (.+)\?$/))) return `${who} can ${m[1]}.`;
  if ((m = q.match(/^Are you (.+)\?$/))) return `${who} ${v('are', 'is')} ${n === 1 ? m[1] : m[1].replace(/^an? /, '') + (/^an? /.test(m[1]) ? 's' : '')}.`;
  if ((m = q.match(/^Do you usually (.+)\?$/))) return `${who} usually ${n === 1 ? m[1].replace(/^(\w+)/, (x: string) => x === 'have' ? 'has' : x === 'go' ? 'goes' : x === 'do' ? 'does' : x + 's') : m[1]}.`;
  if ((m = q.match(/^Did you (.+)\?$/))) return `${who} ${m[1].replace(/^enjoy/, 'enjoyed')}.`;
  if ((m = q.match(/^Do you (want to|have|like|do) (.+)\?$/))) { const verb = m[1]; const third = verb === 'want to' ? 'wants to' : verb === 'have' ? 'has' : verb === 'do' ? 'does' : 'likes'; return `${who} ${v(verb, third)} ${m[2].replace(/\byour\b/g, 'their')}.`; }
  return `${who} said “Yes” to: ${q}`;
}
export function Survey({ ctx }: { ctx: GameCtx }) {
  const qs = useMemo(() => { if (isJHS(ctx.gid)) return shuffle(jhsQuestions(ctx)).slice(0, 3); const out: string[] = []; for (const it of shuffle(ctx.pool)) { if (out.length >= 3) break; const q = questionFor(it); if (q && !/in your town/.test(q.q) && !out.includes(q.q)) out.push(q.q); } return out; }, [ctx]);
  const [yes, setYes] = useState<number[]>([0, 0, 0]); const [no, setNo] = useState<number[]>([0, 0, 0]); const [report, setReport] = useState(false);
  if (qs.length < 2) return <p className="u-msg">This unit needs more words you can ask about. Choose “All words”.</p>;
  const bump = (arr: number[], set: (x: number[]) => void, k: number, d: number) => { const a = arr.slice(); a[k] = Math.max(0, Math.min(40, a[k] + d)); set(a); if (d > 0) sfx.tick(); };
  if (report) return (
    <div className="u-sent">
      <HowTo id="survey" grade={ctx.grade} />
      <ClayImg className="sv-pic" src={IMG.survey('chart')} e="📊" />
      <h2 className="u-center sg-title">📊 Our class survey</h2>
      {qs.map((q, k) => { const total = yes[k] + no[k] || 1; return (
        <div key={k} className="sg-rep">
          <p className="u-muted">{q}</p>
          <div className="sg-barrow"><span>Yes</span><i style={{ width: (yes[k] / total * 100) + '%' }} className="y" /><b>{yes[k]}</b></div>
          <div className="sg-barrow"><span>No</span><i style={{ width: (no[k] / total * 100) + '%' }} className="n" /><b>{no[k]}</b></div>
          <p className="sg-sentence sg-small">{reportFor(q, yes[k])}</p>
          <button className="u-btn" onClick={() => say(reportFor(q, yes[k]))}>🔊 Read the report</button>
        </div>); })}
      <p className="u-center u-q">Now stand up and report to the class! 🎤</p>
      <div className="u-row"><button className="u-btn" onClick={() => setReport(false)}>Back to counting</button><button className="u-btn u-main u-big-btn" onClick={() => ctx.finish(1, 1, { title: 'Great reporting!' })}>Finish</button></div>
    </div>
  );
  return (
    <div className="u-sent">
      <HowTo id="survey" grade={ctx.grade} />
      <ClayImg className="sv-pic" src={IMG.survey('clipboard')} e="📋" />
      <p className="u-center u-muted">Walk around and ask your classmates. Tap Yes or No for each answer. (Teacher on TV: count hands!)</p>
      {qs.map((q, k) => (
        <div key={k} className="sg-survey">
          <div className="sg-sq"><button className="u-btn" onClick={() => say(q)} aria-label="Hear the question">🔊</button><b>{q}</b></div>
          <div className="sg-tally">
            <button className="sg-ty" onClick={() => bump(yes, setYes, k, 1)}>👍 Yes <b>{yes[k]}</b></button>
            <button className="sg-tn" onClick={() => bump(no, setNo, k, 1)}>👎 No <b>{no[k]}</b></button>
            <button className="u-btn" onClick={() => { bump(yes, setYes, k, 0); setYes(y => y.map((x, i) => (i === k ? 0 : x))); setNo(n => n.map((x, i) => (i === k ? 0 : x))); }} aria-label="Reset this question">↺</button>
          </div>
        </div>
      ))}
      <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => { setReport(true); sfx.win(); }}>📊 Make our report</button></div>
    </div>
  );
}

/* ===== 17. Two Truths and a Lie (personal sentences; class finds the lie) ===== */
export function TwoTruths({ ctx }: { ctx: GameCtx }) {
  const make = () => isJHS(ctx.gid) ? shuffle(jhsStatements(ctx)) : shuffle(ctx.pool).map(it => statementFor(it, ctx.gid)).filter(x => /^I(’m| )/.test(x) && x.length < 60);
  const [cands, setCands] = useState<string[]>(() => uniq(make()).slice(0, 6));
  const [pick, setPick] = useState<string[]>([]); const [lie, setLie] = useState(-1); const [phase, setPhase] = useState<'build' | 'show' | 'reveal'>('build'); const [votes, setVotes] = useState([0, 0, 0]); const [rounds, setRounds] = useState(0);
  const toggle = (c: string) => { setPick(p => (p.includes(c) ? p.filter(x => x !== c) : p.length < 3 ? [...p, c] : p)); sfx.flip(); };
  if (cands.length < 3) return <p className="u-msg">This unit needs more “I …” sentences. Choose “All words”.</p>;
  if (phase === 'build') return (
    <div className="u-sent">
      <p className="u-center u-muted">Player: choose 3 sentences. Make 2 true for you and 1 a lie. Then mark the lie 🤥 (don’t let anyone see!).</p>
      <div className="sg-col">{cands.map(c => <button key={c} className={'sg-a' + (pick.includes(c) ? ' done' : '')} onClick={() => toggle(c)}>{pick.includes(c) ? '✓ ' : ''}{c}</button>)}</div>
      <div className="u-row"><button className="u-btn" onClick={() => { setCands(uniq(make()).slice(0, 6)); setPick([]); }}>🔄 New sentences</button></div>
      {pick.length === 3 && <>
        <p className="u-center u-q">Which one is your lie?</p>
        <div className="sg-col">{pick.map((c, k) => <button key={k} className={'sg-q' + (lie === k ? ' sel' : '')} onClick={() => setLie(k)}>{lie === k ? '🤥 ' : ''}{c}</button>)}</div>
        <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={lie < 0} onClick={() => { setPhase('show'); setVotes([0, 0, 0]); }}>Show the class ➜</button></div>
      </>}
    </div>
  );
  return (
    <div className="u-sent">
      <h2 className="u-center sg-title">{phase === 'show' ? 'Two are true. One is a lie. Which one? 🤔' : 'The lie was…'}</h2>
      <div className="sg-col">{pick.map((c, k) => (
        <div key={k} className={'sg-tt' + (phase === 'reveal' ? (k === lie ? ' lie' : ' truth') : '')}>
          <span className="sg-ttl">{'ABC'[k]}</span><span className="sg-ttx">{c}</span>
          {phase === 'show' ? <button className="u-btn" onClick={() => { setVotes(v => v.map((x, i) => (i === k ? x + 1 : x))); sfx.tick(); }}>Vote ({votes[k]})</button> : <b>{k === lie ? '🤥 Lie!' : '✅ True'}</b>}
        </div>
      ))}</div>
      <div className="u-row">
        {phase === 'show' ? <><button className="u-btn" onClick={() => pick.forEach((c, k) => setTimeout(() => say(c), k * 2200))}>🔊 Read them</button><button className="u-btn u-main u-big-btn" onClick={() => { setPhase('reveal'); sfx.win(); burst(); say(pick[lie]); }}>Reveal the lie!</button></>
          : <><button className="u-btn u-main u-big-btn" onClick={() => { setRounds(n => n + 1); setPick([]); setLie(-1); setCands(uniq(make()).slice(0, 6)); setPhase('build'); }}>Next player ➜</button><button className="u-btn" onClick={() => ctx.finish(1, 1, { title: (rounds + 1) + ' players played!' })}>Finish</button></>}
      </div>
    </div>
  );
}

/* ===== 18. Sharknado (teams flip cards: points, a shark or a tornado!) ===== */
type SCard = { it: Item; fx: 'points' | 'shark' | 'tornado'; pts: number; open: boolean };
export function Sharknado({ ctx }: { ctx: GameCtx }) {
  const [teams, setTeams] = useState(0);
  const deck = useMemo<SCard[]>(() => {
    const items: Item[] = []; const pics = new Set<string>(); for (const it of shuffle(ctx.pool)) { if (items.length >= 12) break; if (!pics.has(it.p)) { pics.add(it.p); items.push(it); } }
    while (items.length < 12) items.push(rand(ctx.pool));
    const fx = shuffle(['shark', 'shark', 'tornado', ...Array(9).fill('points')]) as SCard['fx'][];
    return items.map((it, i) => ({ it, fx: fx[i], pts: (1 + Math.floor(Math.random() * 5)) * 10, open: false }));
  }, [ctx]);
  const [cards, setCards] = useState<SCard[]>(deck); const [scores, setScores] = useState([0, 0, 0, 0]); const [turn, setTurn] = useState(0); const [ask, setAsk] = useState<number | null>(null); const [fx, setFx] = useState<string>('');
  if (!teams) return (
    <div className="u-start"><div className="u-big">🦈🌪️</div><p>Choose a card and say the word. Then flip it! Points are good… but watch out for the <b>shark</b> (lose all your points) and the <b>tornado</b> (all teams swap points)!</p>
      <div className="u-row">{[2, 3, 4].map(n => <button key={n} className="u-btn u-main u-big-btn" onClick={() => setTeams(n)}>{n} teams</button>)}</div></div>
  );
  const flip = (ok: boolean) => {
    if (ask === null) return; const card = cards[ask]; const sc = scores.slice();
    if (!ok) { sfx.bad(); setAsk(null); setTurn(t => (t + 1) % teams); return; }
    const nc = cards.map((x, i) => (i === ask ? { ...x, open: true } : x)); setCards(nc);
    if (card.fx === 'points') { sc[turn] += card.pts; sfx.coin(); setFx(`+${card.pts}!`); }
    else if (card.fx === 'shark') { sc[turn] = 0; sfx.boom(); setFx('🦈 CHOMP! ' + TEAM_NM[turn] + ' loses all points!'); }
    else { const vals = shuffle(sc.slice(0, teams)); vals.forEach((v, i) => { sc[i] = v; }); sfx.whoosh(); setFx('🌪️ TORNADO! Points are mixed up!'); }
    setScores(sc); setAsk(null);
    setTimeout(() => {
      setFx('');
      if (nc.every(x => x.open)) { const best = Math.max(...sc.slice(0, teams)); const w = TEAM_NM.slice(0, teams).filter((_, k) => sc[k] === best); burst(); ctx.finish(1, 1, { title: (w.length > 1 ? 'Tie: ' + w.join(' & ') : w[0] + ' team wins') + ' with ' + best + '!' }); }
      else setTurn(t => (t + 1) % teams);
    }, 1600);
  };
  return (
    <div>
      <div className="sg-bids">{Array.from({ length: teams }, (_, t) => <div key={t} className={'sg-bid' + (t === turn ? ' sg-on' : '')} style={{ borderColor: TEAM_COL[t] }}><b style={{ color: TEAM_COL[t] }}>{TEAM_NM[t]}</b><span className="sg-bidv">{scores[t]}</span></div>)}</div>
      {fx && <p className="u-center sg-fx">{fx}</p>}
      <div className="sg-shark">{cards.map((cd, i) => (
        <button key={i} className={'sg-scard' + (cd.open ? ' open ' + cd.fx : '')} onClick={() => !cd.open && !fx && setAsk(i)} aria-label={cd.open ? cd.fx : cd.it.w}>
          {cd.open ? (cd.fx === 'points' ? <b>+{cd.pts}</b> : <span>{cd.fx === 'shark' ? '🦈' : '🌪️'}</span>) : <><Pic p={cd.it.p} w={cd.it.w} /><small>{cd.it.w}</small></>}
        </button>
      ))}</div>
      {ask !== null && (
        <div className="u-veil" onClick={e => { if (e.target === e.currentTarget) setAsk(null); }}>
          <div className="u-dlg sg-say"><div className="u-big"><Pic p={cards[ask].it.p} w={cards[ask].it.w} /></div><p className="sg-sentence">{TEAM_NM[turn]} team, say: <b>{cards[ask].it.w}</b></p>
            <div className="u-row"><button className="u-btn" onClick={() => say(cards[ask].it.w)}>🔊</button><button className="u-btn u-main u-big-btn" onClick={() => flip(true)}>✓ Said it, flip!</button><button className="u-btn" onClick={() => flip(false)}>✗ Not yet</button></div></div>
        </div>
      )}
    </div>
  );
}

/* ===== 19. What’s Missing? (memorise the cards, one disappears) ===== */
export function Missing({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = 6;
  const [r, setR] = useState(0); const [n, setN] = useState(6); const [phase, setPhase] = useState<'look' | 'dark' | 'guess' | 'done'>('look'); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, any>>({}); const [first, setFirst] = useState(true);
  const set = useMemo(() => { const out: Item[] = []; const pics = new Set<string>(); for (const it of shuffle(ctx.pool)) { if (out.length >= Math.min(n, 8)) break; if (!pics.has(it.p)) { pics.add(it.p); out.push(it); } } return out; }, [r, n, ctx]); // eslint-disable-line react-hooks/exhaustive-deps
  const gone = useMemo(() => Math.floor(Math.random() * set.length), [set]);
  const rest = useMemo(() => shuffle(set.filter((_, i) => i !== gone)), [set, gone]);
  const opts = useMemo(() => shuffle([set[gone], ...shuffle(ctx.pool.filter(x => x.p !== set[gone]?.p && !rest.some(y => y.p === x.p))).slice(0, 2), ...shuffle(rest).slice(0, 1)]).filter(Boolean), [set, gone, rest, ctx]);
  useEffect(() => { setPhase('look'); setMarks({}); setFirst(true); }, [r]);
  const hide = () => { setPhase('dark'); sfx.whoosh(); setTimeout(() => setPhase('guess'), 1600); };
  const pick = (k: number) => {
    if (phase !== 'guess') return; const it = opts[k];
    if (it === set[gone]) { setMarks({ [k]: 'good' }); sfx.good(); say(it.w); ctx.record(it.w, first); if (first) setScore(s => s + 1); setPhase('done'); burst(); }
    else { setFirst(false); setMarks({ ...marks, [k]: 'bad' }); sfx.bad(); }
  };
  const next = () => { if (r + 1 >= ROUNDS) ctx.finish(score, ROUNDS); else setR(r + 1); };
  return (
    <div>
      <div className="u-stats"><span>Round {r + 1} / {ROUNDS}</span><label className="u-sel">Cards <select value={n} onChange={e => setN(+e.target.value)} disabled={phase !== 'look'}>{[4, 5, 6, 7, 8].map(x => <option key={x}>{x}</option>)}</select></label></div>
      {phase === 'dark' ? <div className="sg-dark">🙈 Close your eyes!<br /><span lang="ja">目をとじて！</span></div> : (
        <div className="sg-mgrid">{(phase === 'look' ? set : rest).map((it, i) => <div key={it.w + i} className="sg-mcard"><Pic p={it.p} w={it.w} /><span>{it.w}</span></div>)}{phase !== 'look' && <div className="sg-mcard q">?</div>}</div>
      )}
      {phase === 'look' && <div className="u-row"><button className="u-btn" onClick={() => set.forEach((it, k) => setTimeout(() => say(it.w), k * 900))}>🔊 Say them all</button><button className="u-btn u-main u-big-btn" onClick={hide}>Ready! Hide one ➜</button></div>}
      {(phase === 'guess' || phase === 'done') && <>
        <p className="u-center u-q">What’s missing?</p>
        <Choices opts={opts.map(o => o.w)} onPick={pick} marks={marks} cols={2} render={o => { const it = opts.find(x => x.w === o)!; return <span className="sg-oddcard"><Pic p={it.p} w={it.w} /><span>{it.w}</span></span>; }} />
        {phase === 'done' && <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={next}>Next round ➜</button></div>}
      </>}
    </div>
  );
}

/* ===== 20. Shell Shuffle (watch the cards move, find the word) ===== */
export function ShellShuffle({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = 6;
  const [r, setR] = useState(0); const [n, setN] = useState(4); const [speed, setSpeed] = useState<'easy' | 'fast' | 'crazy'>('easy');
  const [phase, setPhase] = useState<'show' | 'shuffle' | 'guess' | 'done'>('show'); const [pos, setPos] = useState<number[]>([]); const [score, setScore] = useState(0); const [reveal, setReveal] = useState<number | null>(null);
  const cards = useMemo(() => { const out: Item[] = []; const pics = new Set<string>(); for (const it of shuffle(ctx.pool)) { if (out.length >= n) break; if (!pics.has(it.p)) { pics.add(it.p); out.push(it); } } return out; }, [r, n, ctx]); // eslint-disable-line react-hooks/exhaustive-deps
  const target = useMemo(() => Math.floor(Math.random() * cards.length), [cards]);
  useEffect(() => { setPos(cards.map((_, i) => i)); setPhase('show'); setReveal(null); }, [cards]);
  const go = () => {
    setPhase('shuffle'); sfx.flip();
    const swaps = speed === 'easy' ? 5 : speed === 'fast' ? 9 : 14; const ms = speed === 'easy' ? 650 : speed === 'fast' ? 380 : 220; let k = 0;
    const t = setInterval(() => {
      setPos(p => { const a = Math.floor(Math.random() * p.length); let b = Math.floor(Math.random() * p.length); if (a === b) b = (b + 1) % p.length; const q = p.slice(); const ia = q.indexOf(a), ib = q.indexOf(b); q[ia] = b; q[ib] = a; return q; });
      sfx.tick(); k++; if (k >= swaps) { clearInterval(t); setTimeout(() => { setPhase('guess'); say('Where is the ' + cards[target].w + '?'); }, ms); }
    }, ms);
  };
  const tap = (i: number) => {
    if (phase !== 'guess') return; setReveal(i); setPhase('done');
    const ok = i === target; ctx.record(cards[target].w, ok); if (ok) { setScore(s => s + 1); sfx.win(); burst(); } else sfx.bad(); say(cards[i].w);
  };
  const next = () => { if (r + 1 >= ROUNDS) ctx.finish(score, ROUNDS); else setR(r + 1); };
  const ms = speed === 'easy' ? 600 : speed === 'fast' ? 340 : 200;
  return (
    <div>
      <div className="u-stats"><span>Round {r + 1} / {ROUNDS}</span><span>⭐ {score}</span>
        <label className="u-sel">Cards <select value={n} onChange={e => setN(+e.target.value)} disabled={phase !== 'show'}>{[3, 4, 5].map(x => <option key={x}>{x}</option>)}</select></label>
        <label className="u-sel">Speed <select value={speed} onChange={e => setSpeed(e.target.value as any)} disabled={phase !== 'show'}><option value="easy">Easy</option><option value="fast">Fast</option><option value="crazy">Crazy!</option></select></label></div>
      <p className="u-center u-q">{phase === 'show' ? `Remember where the ${cards[target]?.w} is!` : phase === 'shuffle' ? 'Watch carefully… 👀' : phase === 'guess' ? `Where is the ${cards[target]?.w}?` : reveal === target ? 'You found it! 🎉' : 'Oh no! Here it is.'}</p>
      <div className="sg-shell" style={{ height: '11rem' }}>
        {cards.map((it, i) => (
          <button key={i} className={'sg-shellcard' + (phase === 'show' || phase === 'done' && (i === reveal || i === target) ? ' up' : '') + (phase === 'done' && i === target ? ' hit' : '')} style={{ ['--cw' as any]: `min(7rem, calc(${100 / cards.length}% - .5rem))`, width: 'var(--cw)', left: `calc(${(pos[i] ?? i) * (100 / cards.length)}% + ${50 / cards.length}% - var(--cw) / 2)`, transition: `left ${ms}ms ease-in-out` }} onClick={() => tap(i)} aria-label={phase === 'show' || phase === 'done' ? it.w : 'Card'}>
            {phase === 'show' || phase === 'done' && (i === reveal || i === target) ? <><Pic p={it.p} w={it.w} /><span>{it.w}</span></> : '❓'}
          </button>
        ))}
      </div>
      <div className="u-row">{phase === 'show' && <button className="u-btn u-main u-big-btn" onClick={go}>🔀 Shuffle!</button>}{phase === 'done' && <button className="u-btn u-main u-big-btn" onClick={next}>Next round ➜</button>}</div>
    </div>
  );
}

/* ===== 21. Map Directions (Go straight, turn left/right; find the place) ===== */
const DEFAULT_TOWN: Item[] = [['park', '🌳'], ['school', '🏫'], ['station', '🚉'], ['hospital', '🏥'], ['library', '📚'], ['zoo', '🦁'], ['post office', '🏤'], ['supermarket', '🛒'], ['bookstore', '📖'], ['restaurant', '🍴'], ['museum', '🏛️'], ['bank', '🏦']].map(([w, p]) => ({ w, p, j: '', group: 'Town' }));
const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left (row, col)
const NUMW = ['zero', 'one', 'two', 'three', 'four'];
export function MapGame({ ctx }: { ctx: GameCtx }) {
  const G = 5;
  const places = useMemo(() => { const t = ctx.all.filter(i => /town|places/i.test(i.group) && isEmojiPic(i.p) && i.w !== 'house'); const out: Item[] = []; const pics = new Set<string>(); for (const it of shuffle(t.length >= 6 ? t : DEFAULT_TOWN)) { if (out.length >= 10) break; if (!pics.has(it.p)) { pics.add(it.p); out.push(it); } } return out; }, [ctx]);
  const [round, setRound] = useState(0); const [mode, setMode] = useState<'listen' | 'guide'>('listen');
  const layout = useMemo(() => { const cells = shuffle(Array.from({ length: G * G }, (_, i) => i).filter(i => i !== (G - 1) * G + 2)); const m: Record<number, Item> = {}; places.forEach((p, k) => { m[cells[k]] = p; }); return m; }, [places, round]);
  const start = { r: G - 1, c: 2, d: 0 };
  const route = useMemo(() => {
    for (let tries = 0; tries < 60; tries++) {
      let r = start.r, c = start.c, d = 0; const steps: string[] = [];
      const legs = 1 + Math.floor(Math.random() * 2);
      let ok = true;
      for (let L = 0; L <= legs; L++) {
        if (L > 0) { const turn = Math.random() < 0.5 ? 'left' : 'right'; d = (d + (turn === 'right' ? 1 : 3)) % 4; steps.push(`Turn ${turn}.`); }
        const n = 1 + Math.floor(Math.random() * 2); const nr = r + DIRS[d][0] * n, nc = c + DIRS[d][1] * n;
        if (nr < 0 || nc < 0 || nr >= G || nc >= G) { ok = false; break; }
        r = nr; c = nc; steps.push(`Go straight for ${NUMW[n]} block${n > 1 ? 's' : ''}.`);
      }
      const ci = r * G + c;
      if (ok && layout[ci]) return { steps: [...steps, 'Stop! Where are you?'], target: ci };
    }
    return null;
  }, [layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const [me, setMe] = useState(start); const [result, setResult] = useState<'' | 'good' | 'bad'>(''); const [score, setScore] = useState(0); const [guideTarget, setGuideTarget] = useState<number>(-1); const [moves, setMoves] = useState(0);
  useEffect(() => { setMe(start); setResult(''); setMoves(0); const keys = Object.keys(layout).map(Number); setGuideTarget(rand(keys)); }, [layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const speak = () => route && route.steps.forEach((s2, k) => setTimeout(() => say(s2, 0.85), k * 2300));
  useEffect(() => { if (mode === 'listen' && route) { const t = setTimeout(speak, 500); return () => clearTimeout(t); } }, [route, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const ROUNDS = 5;
  const next = (ok: boolean) => { const ns = score + (ok ? 1 : 0); setScore(ns); setTimeout(() => { if (round + 1 >= ROUNDS) ctx.finish(ns, ROUNDS, { title: 'Great directions!' }); else setRound(round + 1); }, 1400); };
  const tapCell = (i: number) => {
    if (mode !== 'listen' || !route || result) return;
    const ok = i === route.target; setResult(ok ? 'good' : 'bad'); ctx.record(layout[route.target].w, ok); if (ok) { sfx.win(); burst(); say('Yes! It’s the ' + layout[i].w + '.'); } else { sfx.bad(); say('No. It’s the ' + layout[route.target].w + '.'); } next(ok);
  };
  const move = (a: 'go' | 'left' | 'right') => {
    if (result) return; setMoves(m => m + 1);
    if (a === 'go') { const nr = me.r + DIRS[me.d][0], nc = me.c + DIRS[me.d][1]; if (nr < 0 || nc < 0 || nr >= G || nc >= G) { sfx.bad(); return; } setMe({ ...me, r: nr, c: nc }); say('Go straight.'); sfx.tick();
      if (nr * G + nc === guideTarget) { setResult('good'); sfx.win(); burst(); say('You can see the ' + layout[guideTarget].w + '!'); next(true); } }
    else { setMe({ ...me, d: (me.d + (a === 'right' ? 1 : 3)) % 4 }); say(a === 'right' ? 'Turn right.' : 'Turn left.'); sfx.flip(); }
  };
  if (!route) return <p className="u-msg">Could not make a map. Try again.</p>;
  const arrow = ['⬆️', '➡️', '⬇️', '⬅️'][me.d];
  return (
    <div>
      <div className="u-row"><button className={'u-chip' + (mode === 'listen' ? ' on' : '')} onClick={() => setMode('listen')}>👂 Listen & find</button><button className={'u-chip' + (mode === 'guide' ? ' on' : '')} onClick={() => setMode('guide')}>🗣️ Give directions</button><span className="u-muted">Map {round + 1} / {ROUNDS}</span></div>
      <p className="u-center u-q">{mode === 'listen' ? 'Start at 🧒. Listen to the directions. Where do you arrive?' : <>Partner says the directions to the <b>{layout[guideTarget]?.w}</b>. You press the buttons!</>}</p>
      {mode === 'listen' && <div className="sg-steps">{route.steps.map((s2, k) => <span key={k} className="sg-step">{k + 1}. {s2}</span>)}</div>}
      <div className="sg-map" style={{ gridTemplateColumns: `repeat(${G},minmax(0,1fr))` }}>
        {Array.from({ length: G * G }, (_, i) => {
          const r = Math.floor(i / G), c = i % G; const here = mode === 'guide' ? me.r === r && me.c === c : start.r === r && start.c === c; const pl = layout[i];
          return <button key={i} className={'sg-mcell' + (pl ? ' place' : '') + (mode === 'guide' && i === guideTarget ? ' goal' : '') + (result && route && mode === 'listen' && i === route.target ? ' ' + 'hit' : '')} onClick={() => tapCell(i)} aria-label={pl ? pl.w : here ? 'You' : 'Road'}>
            {here ? <span className="sg-me">🧒<i>{mode === 'guide' ? arrow : '⬆️'}</i></span> : pl ? <><Pic p={pl.p} w={pl.w} /><small>{pl.w}</small></> : null}
          </button>;
        })}
      </div>
      <div className="u-row">
        {mode === 'listen' ? <button className="u-btn" onClick={speak}>🔊 Hear the directions again</button>
          : <><button className="u-btn u-big-btn" onClick={() => move('left')}>↩️ Turn left</button><button className="u-btn u-main u-big-btn" onClick={() => move('go')}>⬆️ Go straight</button><button className="u-btn u-big-btn" onClick={() => move('right')}>↪️ Turn right</button></>}
      </div>
      {mode === 'guide' && <p className="u-center u-small">Moves: {moves}. “Turn left” and “Turn right” are from the walker’s point of view (look at the arrow).</p>}
    </div>
  );
}

/* ===== 22. Pin the Tail on the Black Cat (directions; the mover can’t see the screen) ===== */
/* Our own black cat, drawn in SVG: it has NO tail (the tail is a separate drawing that flies in and sticks on).
   The 3D picture of the cat had a tail built in, and the joined emoji shows as "cat + black square" on many PCs. */
const CAT_INK = '#1F1B33', CAT_EDGE = '#6A61A8';
function BlackCat({ cls, mood = 'plain' }: { cls: string; mood?: 'plain' | 'sad' | 'happy' }) {
  return (
    <svg className={cls + ' sg-cat-' + mood} viewBox="0 0 100 100" role="img" aria-label="black cat without a tail" draggable={false}>
      <g stroke={CAT_EDGE} strokeWidth="2" strokeLinejoin="round" fill={CAT_INK}>
        <ellipse cx="48" cy="74" rx="24" ry="22" />
        <circle cx="72" cy="80" r="4.5" />{/* the little stump where the tail goes */}
        <polygon points="30,32 30,8 46,21" /><polygon points="66,32 66,8 50,21" />
        <ellipse cx="48" cy="38" rx="20" ry="18" />
        <ellipse cx="38" cy="93" rx="8" ry="5" /><ellipse cx="58" cy="93" rx="8" ry="5" />
      </g>
      <polygon points="33,26 33,15 41,22" fill="#7C5A8E" /><polygon points="63,26 63,15 55,22" fill="#7C5A8E" />
      {mood === 'happy'
        ? <g fill="none" stroke="#FFD84D" strokeWidth="3" strokeLinecap="round"><path d="M35 40 Q40 33 45 40" /><path d="M51 40 Q56 33 61 40" /></g>
        : <g><ellipse cx="40" cy="39" rx="4.5" ry="5" fill="#FFD84D" /><ellipse cx="56" cy="39" rx="4.5" ry="5" fill="#FFD84D" />
          <ellipse cx="40" cy="39.5" rx="1.8" ry="4" fill="#111" /><ellipse cx="56" cy="39.5" rx="1.8" ry="4" fill="#111" /></g>}
      {mood === 'sad' && <g fill="none" stroke="#B9B2F0" strokeWidth="2" strokeLinecap="round"><path d="M34 30 L45 33" /><path d="M62 30 L51 33" /></g>}
      {mood === 'sad' && <ellipse className="sg-tear" cx="35" cy="47" rx="2.2" ry="3.2" fill="#6FC3FF" />}
      <path d="M46 46 L50 46 L48 49 Z" fill="#FF8FB1" />
      {mood === 'happy' ? <path d="M43 49 Q48 58 53 49 Z" fill="#E0506A" stroke="#E0506A" strokeWidth="1.5" strokeLinejoin="round" />
        : mood === 'sad' ? <path d="M44 53 Q48 49 52 53" fill="none" stroke="#B9B2F0" strokeWidth="2" strokeLinecap="round" />
        : <path d="M44 50 Q48 54 52 50" fill="none" stroke="#B9B2F0" strokeWidth="2" strokeLinecap="round" />}
      <g stroke="#B9B2F0" strokeWidth="1.2" strokeLinecap="round"><path d="M30 47 L17 44" /><path d="M30 51 L17 53" /><path d="M66 47 L79 44" /><path d="M66 51 L79 53" /></g>
    </svg>
  );
}
/* the tail: same 100×100 frame as the cat, so when it sits at (0,0) it joins the stump exactly */
function CatTail({ cls, style }: { cls: string; style?: any }) {
  const d = 'M72 80 C92 84 98 62 86 48 C82 43 85 36 90 37';
  return (
    <svg className={cls} viewBox="0 0 100 100" style={style} aria-hidden="true">
      <path d={d} fill="none" stroke={CAT_EDGE} strokeWidth="11" strokeLinecap="round" />
      <path d={d} fill="none" stroke={CAT_INK} strokeWidth="7.5" strokeLinecap="round" />
    </svg>
  );
}
const PinTail3DLazy = lazy(() => import('./pintail3d').then(m => ({ default: m.PinTail3D })));
export function PinTail({ ctx }: { ctx: GameCtx }) {
  const G = 7; const START = { r: G - 1, c: 3 };
  const [teams, setTeams] = useState(0); const [turn, setTurn] = useState(0); const [scores, setScores] = useState([0, 0, 0, 0]); const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'spin' | 'move' | 'pinned'>('ready'); const [me, setMe] = useState({ r: START.r, c: START.c, d: 0 }); const [bumps, setBumps] = useState(0); const [last, setLast] = useState('');
  const [peek, setPeek] = useState(false);
  const [view3d, setView3d] = useState<boolean>(() => store.get<boolean>('pt.3d', true)); const [bumpKey, setBumpKey] = useState(0); const [hit, setHit] = useState(-1);
  const set3d = (v: boolean) => { setView3d(v); store.set('pt.3d', v); };
  const timers = useRef<any[]>([]); const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  const target = useMemo(() => { const opts: { r: number; c: number }[] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < G; c++) opts.push({ r, c }); return rand(opts); }, [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const pumpkins = useMemo(() => { const out = new Set<number>(); while (out.size < 5) { const r = 1 + Math.floor(Math.random() * (G - 2)), c = Math.floor(Math.random() * G); const i = r * G + c; if (i !== target.r * G + target.c && i !== START.r * G + START.c) out.add(i); } return out; }, [round, target]); // eslint-disable-line react-hooks/exhaustive-deps
  const ROUNDS_PER_TEAM = 2; const total = teams * ROUNDS_PER_TEAM;
  /* every new round the cat tells the class what happened */
  useEffect(() => { if (teams && phase === 'ready') { const t = setTimeout(() => say('I lost my tail.'), 400); return () => clearTimeout(t); } }, [teams, round, phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const spin = () => { setPhase('spin'); sfx.roll(1.4); setTimeout(() => { const d = Math.floor(Math.random() * 4); setMe({ r: START.r, c: START.c, d }); setPhase('move'); say('Ready! Go!'); }, 1500); };
  const cmd = (a: 'go' | 'left' | 'right' | 'pin') => {
    if (phase !== 'move') return;
    if (a === 'pin') { setPhase('pinned'); return pinIt(); }
    if (a === 'go') {
      const nr = me.r + DIRS[me.d]![0], nc = me.c + DIRS[me.d]![1];
      if (nr < 0 || nc < 0 || nr >= G || nc >= G) { sfx.bad(); setHit(-1); setBumpKey(k => k + 1); setLast('Bump! That’s the wall.'); say('Oops!'); return; }
      if (pumpkins.has(nr * G + nc)) { sfx.boing(); setHit(nr * G + nc); setBumpKey(k => k + 1); setBumps(b => b + 1); setLast('🎃 Bump! You hit a pumpkin. Try another way!'); say('Oops! A pumpkin!'); return; }
      setMe({ ...me, r: nr, c: nc }); sfx.tick(); setLast('Go straight.'); say('Go straight.', 1);
    } else { setMe({ ...me, d: (me.d + (a === 'right' ? 1 : 3)) % 4 }); sfx.flip(); setLast(a === 'right' ? 'Turn right.' : 'Turn left.'); say(a === 'right' ? 'Turn right.' : 'Turn left.', 1); }
  };
  const pinIt = () => {
    const dist = Math.abs(me.r - target.r) + Math.abs(me.c - target.c);
    const pts = Math.max(0, (dist === 0 ? 3 : dist === 1 ? 2 : dist === 2 ? 1 : 0) - (bumps >= 3 ? 1 : 0));
    const sc = scores.slice(); sc[turn] = (sc[turn] ?? 0) + pts; setScores(sc);
    /* the tail glides to the cat (right away if you pinned the ❌), sticks on, and the cat meows */
    const stuck = dist === 0 ? 450 : 1050;
    if (pts >= 2) { sfx.win(); burst(); } else sfx.good();
    later(() => sfx.meow(), stuck);
    later(() => say('I am happy.'), stuck + 450);
    setLast(dist === 0 ? `🎯 Perfect! +${pts}` : `${dist} step${dist > 1 ? 's' : ''} away: +${pts}`);
  };
  const next = () => {
    timers.current.forEach(clearTimeout); timers.current = [];
    const n = round + 1;
    if (n >= total) { const best = Math.max(...scores.slice(0, teams)); const w = TEAM_NM.slice(0, teams).filter((_, k) => scores[k] === best); ctx.finish(1, 1, { title: (w.length > 1 ? 'Tie: ' + w.join(' & ') : w[0] + ' team wins') + ' with ' + best + ' points!' }); return; }
    setRound(n); setTurn(t => (t + 1) % teams); setPhase('ready'); setMe({ r: START.r, c: START.c, d: 0 }); setBumps(0); setLast(''); setPeek(false);
  };
  useKeys(e => { const k = e.key; if (k === 'ArrowUp') cmd('go'); else if (k === 'ArrowLeft') cmd('left'); else if (k === 'ArrowRight') cmd('right'); else if (k === 'Enter') cmd('pin'); }, [phase, me, bumps]);
  if (!teams) return (
    <div className="u-start"><div className="u-big"><BlackCat cls="sg-catbig" mood="sad" /></div>
      <p>The black cat lost its tail! One student is the <b>mover</b>: they turn their back to the screen (or close their eyes). Teammates shout directions in English. The mover repeats each one loudly, and a helper taps the button.</p>
      <p className="u-muted">Go straight · Turn left · Turn right · Stop! · Pin it!</p>
      <div className="u-row">{[2, 3, 4].map(n => <button key={n} className="u-btn u-main u-big-btn" onClick={() => setTeams(n)}>{n} teams</button>)}</div></div>
  );
  const arrow = ['⬆️', '➡️', '⬇️', '⬅️'][me.d];
  const blind = phase === 'move' && !peek;
  return (
    <div>
      <div className="sg-bids">{Array.from({ length: teams }, (_, t) => <div key={t} className={'sg-bid' + (t === turn ? ' sg-on' : '')} style={{ borderColor: TEAM_COL[t] }}><b style={{ color: TEAM_COL[t] }}>{TEAM_NM[t]}</b><span className="sg-bidv">{scores[t]}</span></div>)}</div>
      <p className="u-center u-q">{phase === 'ready' ? `${TEAM_NM[turn]} team: choose your mover!` : phase === 'spin' ? '🌀 Spin around 3 times…' : phase === 'move' ? `${TEAM_NM[turn]} team: guide the tail to the cat!` : last}</p>
      <div className="u-row"><span className="sg-viewsw"><button className={view3d ? 'on' : ''} onClick={() => set3d(true)}>🧊 3D room</button><button className={!view3d ? 'on' : ''} onClick={() => set3d(false)}>🟪 2D board</button></span></div>
      {view3d && <Suspense fallback={<div className="pt3-host"><CuteLoader icon="party" emoji="🎉" label="Building the party room…" ja="パーティーの へやを つくっているよ…" small /></div>}>
        <PinTail3DLazy G={G} me={me} target={target} pumpkins={pumpkins} phase={phase} blind={blind} round={round} bumpKey={bumpKey} hit={hit} dist={Math.abs(me.r - target.r) + Math.abs(me.c - target.c)} onFail={() => set3d(false)} />
        {(phase === 'ready' || phase === 'spin' || phase === 'pinned') && <p className="pt3-bubble" key={phase + round}>🐈‍⬛ {phase === 'pinned' ? 'Meow! I am happy.' : 'I lost my tail.'}</p>}
      </Suspense>}
      {!view3d && <div className={'sg-cat' + (blind ? ' blind' : '')} style={{ gridTemplateColumns: `repeat(${G},minmax(0,1fr))` }}>
        {Array.from({ length: G * G }, (_, i) => {
          const r = Math.floor(i / G), c = i % G; const here = me.r === r && me.c === c && phase !== 'ready';
          const isT = target.r === r && target.c === c;
          /* the tailless black cat sits IN the target cell; the ❌ is on its stump, where the tail goes */
          const pinned = phase === 'pinned'; const dx = me.c - target.c, dy = me.r - target.r;
          return <div key={i} className={'sg-ccell' + (isT ? ' tgt' : '') + (pumpkins.has(i) ? ' pk' : '')}>
            {isT && <BlackCat key={pinned ? 'happy' : 'sad' + round} cls="sg-catimg" mood={pinned ? 'happy' : 'sad'} />}
            {isT && !pinned && <span className="sg-spot">❌</span>}
            {isT && pinned && <CatTail key={'tail' + round} cls={'sg-catimg sg-tailfly' + (dx === 0 && dy === 0 ? ' near' : '')} style={{ '--dx': dx, '--dy': dy }} />}
            {isT && pinned && <span className="sg-spark" style={{ animationDelay: (dx === 0 && dy === 0 ? 0.45 : 1.05) + 's' }}>✨</span>}
            {isT && (phase === 'ready' || phase === 'spin' || pinned) && <span key={'b' + phase + round} className={'sg-cbub ' + (target.c <= 1 ? 'l' : target.c >= G - 2 ? 'r' : 'c') + (target.r === 0 ? ' dn' : ' up') + (pinned ? ' glad' : '')} style={pinned ? { animationDelay: (dx === 0 && dy === 0 ? 0.45 : 1.05) + 's' } : undefined}>{pinned ? 'Meow! I am happy.' : 'I lost my tail.'}</span>}
            {here && !pinned && <span className="sg-tail">〰️<i>{arrow}</i></span>}
            {!here && !isT && pumpkins.has(i) ? '🎃' : null}
          </div>;
        })}
      </div>}
      {last && phase === 'move' && <p className="u-center sg-last">{last}</p>}
      <div className="u-row">
        {phase === 'ready' && <button className="u-btn u-main u-big-btn" onClick={spin}>🌀 Spin the mover!</button>}
        {phase === 'move' && <>
          <button className="u-btn u-big-btn" onClick={() => cmd('left')}>↩️ Turn left</button>
          <button className="u-btn u-main u-big-btn" onClick={() => cmd('go')}>⬆️ Go straight</button>
          <button className="u-btn u-big-btn" onClick={() => cmd('right')}>↪️ Turn right</button>
          <button className="u-btn u-big-btn sg-pin" onClick={() => cmd('pin')}>📌 Stop! Pin it!</button>
        </>}
        {phase === 'pinned' && <button className="u-btn u-main u-big-btn" onClick={next}>Next mover ➜</button>}
      </div>
      {phase === 'move' && <div className="u-row"><label className="u-sel"><input type="checkbox" checked={peek} onChange={e => setPeek(e.target.checked)} /> Show the board (practice mode)</label><span className="u-small">Arrow keys + Enter also work.</span></div>}
      <p className="u-center u-small">The board hides while the mover moves, so only teammates watching the arrow on the tail know the way. Score: on the ❌ = 3, one step away = 2, two steps = 1. Three pumpkin bumps = −1.</p>
    </div>
  );
}

/* ===== 23. Sentence Battleship (say the sentence to fire) ===== */
function battleAxes(ctx: GameCtx): { rows: string[]; cols: string[] } | null {
  const fs = frames(ctx).filter(f => (f.match(/___/g) || []).length === 1 && !/\(name\)/.test(f) && f.length < 60);
  const verbish = (f: string) => /(\bto|will|can|can’t|let’s|don’t|didn’t|did you|does|do you|^I|^You|^We|^They) ___/i.test(f.replace(/___\([^)]*\)/g, '___'));
  const vRows = fs.filter(verbish), nRows = fs.filter(f => !verbish(f));
  const useVerb = vRows.length >= nRows.length;
  const rows = shuffle(useVerb ? vRows : nRows).slice(0, 4);
  if (rows.length < 2) return null;
  const ok = (w: string) => w.length < 18 && !/[?.!]/.test(w);
  let src: string[];
  if (isJHS(ctx.gid)) src = ctx.pool.filter(p => (useVerb ? p.group === 'Verbs' : p.group === 'Nouns')).map(p => p.w);
  else src = ctx.pool.filter(p => (useVerb ? /action/i.test(p.group) : !/action|past|daily|how often|direction|position|feelings|personality|talk|greeting|time of day|o’clock|size|taste|how was|weather/i.test(p.group))).map(p => p.w);
  const cols = shuffle(uniq(src.filter(ok))).slice(0, 4);
  if (cols.length < 3) return null;
  return { rows, cols };
}
export function Battleship({ ctx }: { ctx: GameCtx }) {
  const axes = useMemo(() => battleAxes(ctx), [ctx]);
  const [teams] = useState(2); const [turn, setTurn] = useState(0); const [scores, setScores] = useState([0, 0]);
  const R = axes ? axes.rows.length : 0, C = axes ? axes.cols.length : 0;
  const ships = useMemo(() => { const out = new Set<number>(); while (R && out.size < Math.min(5, Math.floor(R * C / 3))) out.add(Math.floor(Math.random() * R * C)); return out; }, [R, C]);
  const [shot, setShot] = useState<Record<number, 'hit' | 'miss'>>({}); const [ask, setAsk] = useState<number | null>(null);
  if (!axes) return <p className="u-msg">This unit needs more fill-in sentences (with ___).</p>;
  const sentenceAt = (i: number) => axes.rows[Math.floor(i / C)]!.replace(/___(\([^)]*\))?/, axes.cols[i % C]!).replace(/\ba ([aeiou])/gi, 'an $1');
  const fire = (ok: boolean) => {
    if (ask === null) return;
    if (!ok) { sfx.bad(); setAsk(null); setTurn(t => (t + 1) % teams); return; }
    const hit = ships.has(ask); const ns = { ...shot, [ask]: hit ? 'hit' as const : 'miss' as const }; setShot(ns); setAsk(null);
    const sc = scores.slice(); if (hit) { sc[turn] = (sc[turn] ?? 0) + 1; sfx.boom(); burst(); say('Hit!'); } else { sfx.whoosh(); say('Miss!'); }
    setScores(sc);
    const hitsLeft = Array.from(ships).filter(x => ns[x] !== 'hit').length;
    if (!hitsLeft) { const best = Math.max(...sc); const w = TEAM_NM.slice(0, teams).filter((_, k) => sc[k] === best); setTimeout(() => ctx.finish(1, 1, { title: (w.length > 1 ? 'Tie!' : w[0] + ' team sank the most ships!') }), 1300); return; }
    if (!hit) setTurn(t => (t + 1) % teams);
  };
  return (
    <div>
      <div className="sg-bids">{[0, 1].map(t => <div key={t} className={'sg-bid' + (t === turn ? ' sg-on' : '')} style={{ borderColor: TEAM_COL[t] }}><b style={{ color: TEAM_COL[t] }}>{TEAM_NM[t]}</b><span className="sg-bidv">{scores[t]} 🚢</span></div>)}</div>
      <p className="u-center u-muted">Pick a square. Say the full sentence (row + column) to fire! A hit = shoot again. {ships.size} ships are hiding.</p>
      <div className="sg-bscroll">
        <table className="sg-bship">
          <thead><tr><th></th>{axes.cols.map((c, k) => <th key={k}>{c}</th>)}</tr></thead>
          <tbody>{axes.rows.map((r, ri) => <tr key={ri}><th>{blankify(r)}</th>{axes.cols.map((_, ci) => { const i = ri * C + ci; const st = shot[i]; return <td key={ci}><button className={'sg-bcell ' + (st || '')} onClick={() => !st && setAsk(i)} aria-label={st ? st : sentenceAt(i)}>{st === 'hit' ? '💥' : st === 'miss' ? '🌊' : '·'}</button></td>; })}</tr>)}</tbody>
        </table>
      </div>
      {ask !== null && (
        <div className="u-veil" onClick={e => { if (e.target === e.currentTarget) setAsk(null); }}>
          <div className="u-dlg sg-say"><p className="u-muted">{TEAM_NM[turn]} team, say it!</p><p className="sg-sentence">{sentenceAt(ask)}</p>
            <div className="u-row"><button className="u-btn" onClick={() => say(sentenceAt(ask))}>🔊 Listen</button><button className="u-btn u-main u-big-btn" onClick={() => fire(true)}>🎯 We said it, fire!</button><button className="u-btn" onClick={() => fire(false)}>✗ Not yet</button></div>
            <p className="u-small">Silly sentences are OK. Is it true for you? Say “Yes, it’s true!” or “No way!”</p></div>
        </div>
      )}
    </div>
  );
}

/* ===== 24. Sushi Train (catch the sentence pieces in order) ===== */
type Plate = { id: number; w: string; k: number; x: number; decoy: boolean };
export function Sushi({ ctx }: { ctx: GameCtx }) {
  const list = useMemo(() => shuffle(completeSentences(ctx).filter(s => s.split(/\s+/).length >= 3 && s.split(/\s+/).length <= 10)).slice(0, 6), [ctx]);
  const [started, setStarted] = useState(false); const [si, setSi] = useState(0); const [got, setGot] = useState<string[]>([]); const [plates, setPlates] = useState<Plate[]>([]); const [score, setScore] = useState(0); const [miss, setMiss] = useState(0); const [flash, setFlash] = useState('');
  const s = list[si] || ''; const toks = s.split(/\s+/);
  const idRef = useRef(0); const nextK = useRef(0); nextK.current = got.length;
  const toksRef = useRef(toks); toksRef.current = toks;
  useEffect(() => {
    if (!started || !s) return;
    const decoys = ctx.pool.map(p => p.w).filter(w => !/\s/.test(w) && !toks.map(t => wordCore(t).toLowerCase()).includes(w.toLowerCase()));
    const spawn = setInterval(() => {
      setPlates(ps => {
        const need = nextK.current; const t = toksRef.current;
        if (need >= t.length) return ps;
        const onBelt = ps.some(p => p.k === need && !p.decoy);
        let pl: Plate;
        if (!onBelt && Math.random() < 0.7) pl = { id: idRef.current++, w: t[need]!, k: need, x: -12, decoy: false };
        else if (Math.random() < 0.5 && decoys.length) pl = { id: idRef.current++, w: rand(decoys), k: -1, x: -12, decoy: true };
        else { const k = need + Math.floor(Math.random() * (t.length - need)); pl = { id: idRef.current++, w: t[k]!, k, x: -12, decoy: false }; }
        return [...ps, pl];
      });
    }, ctx.relax ? 1700 : 1150);
    let raf = 0; const step = () => { setPlates(ps => ps.map(p => ({ ...p, x: p.x + (ctx.relax ? 0.16 : 0.24) })).filter(p => p.x < 108)); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => { clearInterval(spawn); cancelAnimationFrame(raf); };
  }, [started, si]); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = (p: Plate) => {
    if (p.decoy || p.w !== toks[got.length]) { sfx.bad(); setMiss(m => m + 1); setFlash('✗'); setTimeout(() => setFlash(''), 300); setPlates(ps => ps.filter(x => x.id !== p.id)); return; }
    sfx.pop(); const g = [...got, p.w]; setGot(g); setPlates(ps => ps.filter(x => x.id !== p.id));
    if (g.length === toks.length) {
      sfx.win(); say(s); burst(); setScore(sc => sc + 1);
      setTimeout(() => { if (si + 1 >= list.length) ctx.finish(score + 1, list.length, { title: 'Itadakimasu! ' + (score + 1) + ' sentences!' }); else { setSi(si + 1); setGot([]); setPlates([]); } }, 1500);
    }
  };
  if (list.length < 1) return <p className="u-msg">This unit needs more sentences.</p>;
  if (!started) return <div className="u-start"><div className="u-big">🍣</div><p>Sentence pieces ride the sushi train! Tap them <b>in order</b> to build the sentence. Watch out for tricky extra plates!</p><button className="u-btn u-main u-big-btn" onClick={() => setStarted(true)}>Start the train</button></div>;
  return (
    <div className="u-sent">
      <div className="u-stats"><span>🍣 {score} / {list.length}</span><span>Misses: {miss}</span><button className="u-btn" onClick={() => say(s)}>🔊 Hint</button></div>
      <div className={'u-slot' + (flash ? ' bad' : '')}>{got.map((w, i) => <span key={i} className="u-tok in">{w}</span>)}<span className="sg-next">{got.length < toks.length ? '…' : ''}</span></div>
      <div className="sg-belt">
        {plates.map(p => <button key={p.id} className={'sg-plate' + (p.decoy ? ' decoy' : '')} style={{ left: p.x + '%' }} onClick={() => tap(p)}><span>{p.w}</span></button>)}
      </div>
      <p className="u-center u-small">Next piece: word {Math.min(got.length + 1, toks.length)} of {toks.length}</p>
    </div>
  );
}

/* ===== 25. Fortune Teller (future sentences: will / be going to) ===== */
const LUCK = ['大吉 Great luck!', '中吉 Good luck!', '小吉 A little luck', '吉 Luck', '末吉 Luck later'];
function toYou(x: string) { return x.replace(/^I am\b/, 'You are').replace(/^I’m\b/, 'You’re').replace(/^I\b/, 'You').replace(/\bmy\b/g, 'your'); }
function fortunesFor(ctx: GameCtx): string[] {
  const out: string[] = [];
  completeSentences(ctx).filter(x => /^I(’m| )/.test(x) && /\b(will|going to)\b/i.test(x) && !x.endsWith('?')).forEach(x => out.push(toYou(x)));
  ctx.pool.filter(p => /job/i.test(p.group)).forEach(p => out.push(`In the future, you will be ${an(p.w)}.`));
  const when = ['tomorrow', 'next week', 'this weekend', 'next year', 'soon'];
  if (isJHS(ctx.gid)) {
    ctx.pool.filter(p => p.group === 'Adjectives' && /^[a-z]{3,14}$/.test(p.w)).slice(0, 14).forEach(p => out.push(`You will be ${p.w} ${rand(when)}.`, `You are going to be ${p.w} ${rand(when)}.`));
    ctx.pool.filter(p => p.group === 'Nouns' && /^[a-z]{3,14}$/.test(p.w)).slice(0, 10).forEach(p => out.push(`Your lucky word ${rand(['today', 'this week'])} is “${p.w}”. Use it three times!`));
  } else {
    ctx.pool.filter(p => /things|stationery|presents|gifts|objects|clothes|animals/i.test(p.group) && /^[a-z][a-z ]{2,16}$/.test(p.w) && !/s$/.test(p.w)).slice(0, 10).forEach(p => out.push(`Your lucky item ${rand(['today', 'this week'])} is ${an(p.w)}.`, `You will find ${an(p.w)} ${rand(when)}!`));
    ctx.pool.filter(p => /feelings|personality|how was/i.test(p.group) && /^[a-z]{3,14}$/.test(p.w)).slice(0, 8).forEach(p => out.push(`You will be ${p.w} ${rand(when)}.`));
  }
  return uniq(out);
}
export function Fortune({ ctx }: { ctx: GameCtx }) {
  const all = useMemo(() => fortunesFor(ctx), [ctx]);
  const [cur, setCur] = useState<{ luck: string; f: string } | null>(null); const [shaking, setShaking] = useState(false); const [n, setN] = useState(0);
  if (all.length < 3) return <p className="u-msg">Fortune Teller needs future sentences (will / going to) or jobs. Try JHS 2 Unit 1 or Grade 6 Unit 8!</p>;
  const draw = () => {
    if (shaking) return; setShaking(true); setCur(null); sfx.roll(1.3);
    setTimeout(() => { const c = { luck: rand(LUCK), f: rand(all) }; setCur(c); setShaking(false); setN(x => x + 1); sfx.coin(); if (c.luck.startsWith('大吉')) burst(); say(c.f); }, 1400);
  };
  return (
    <div className="u-sent">
      <p className="u-center u-muted">Shake the omikuji box and read your fortune aloud! Your partner reacts: “Really? That’s nice!” / “Oh no!”</p>
      <div className="u-center"><button className={'sg-omikuji' + (shaking ? ' shake' : '')} onClick={draw} aria-label="Draw a fortune">🎋<span>おみくじ</span></button></div>
      {cur && <div className="sg-fortune"><b>{cur.luck}</b><p className="sg-sentence">{cur.f}</p>
        <div className="u-row"><button className="u-btn" onClick={() => say(cur.f)}>🔊 Read it</button><button className="u-btn" onClick={() => say('Really? That’s nice!')}>😄 “Really? That’s nice!”</button><button className="u-btn" onClick={() => say('Oh no!')}>😱 “Oh no!”</button></div>
        <p className="u-small">Challenge: change it to a question. “Will I …?” / “Am I going to …?”</p></div>}
      <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={draw} disabled={shaking}>🎋 Draw a fortune</button><button className="u-btn" disabled={n < 1} onClick={() => ctx.finish(Math.min(n, 8), 8, { title: n + ' fortunes read!' })}>Finish</button></div>
    </div>
  );
}

export const SENTENCE_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = {
  scramble: Scramble, gap: Gap, emoji: Emoji, qa: QA, slot: Slot, odd: Odd, riddle: Riddle, secret: Secret,
  gomoku: Gomoku, headsup: HeadsUp, auction: Auction, guesswho: GuessWho, ladder: TalkLadder,
  corners: Corners, charades: Charades, survey: Survey, truths: TwoTruths,
  shark: Sharknado, missing: Missing, shuffle: ShellShuffle, map: MapGame,
  pintail: PinTail, battleship: Battleship, sushi: Sushi, fortune: Fortune,
  ...SOUND_GAMES,
  ...SLIP_GAMES,
  ...ACTIVITY_GAMES,
  ...TYPE_GAMES,
  ...GRAMMAR_PLAY_GAMES,
  ...GRAMMAR_PLAY_GAMES_2,
  ...PRON_GAMES,
  ...KATAKANA_TRAP_GAMES,
  ...CHIN_TAP_GAMES,
  ...ECHO_GAMES,
  ...GRAMMAR_ROOTS_GAMES,
  ...BUG_ZOO_GAMES,
  ...BUILD_TREE_GAMES,
  ...BUG_HUNT_GAMES,
  ...TOM_GAMES,
  ...CLASSIC_GAMES,
  livequiz: LiveHost,
  trace: LetterTrace, bubbles: BubbleLetters, picletters: PictureLetters, showdown: LetterShowdown,
  ...READALONG_GAMES,
  ...RIDE_GAMES,
  ...GM_GAMES,
  ...RALLY_GAMES,
  ...LW_GAMES,
  ...KG_GAMES,
  ...PC_GAMES,
  ...IB_GAMES,
  ...CC_GAMES,
  ...ZO_GAMES,
  ...NW_GAMES,
  ...CW_GAMES,
  ...AUDIT_AND_PARTB_GAMES,
};
