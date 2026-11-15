// @ts-nocheck -- checked by Learning Hub tests; realtime UI, skip strict type rules for this file
/* 🏆 Live Quiz (Kahoot-style). The TV (teacher, inside a unit's Team tab) hosts; tablets join from Home with a
   6-digit room number. Uses Lovable Cloud realtime *broadcast* channels (no database table): the TV keeps
   all scores in memory and sends the state; tablets send "join" and "answer". If the TV page is closed the game ends.
   Message budget: the TV sends at most ~1 state per second (+ a heartbeat every 2.5 s), so a class of 40 stays far
   below the realtime limits. Our own idea and code (the format is a common classroom quiz style).
   v2: the teacher chooses / swaps the questions before opening the room (with 💡 level hints); bonus games after a
   right answer (🎁 treasure boxes, 🎡 lucky spin: the TV draws the prize, so tablets cannot cheat); 🚀 rocket-race
   leaderboard; 💡 Japanese hint on the tablet for −100 points (sent only to the player who asks). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { getClient } from '../lib/tracking';
import { useLocks } from '../lib/locks';
import { store } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { confetti } from '../components/ui';
import { makeBank } from './funzone';
import { esQuizFor } from '../data/esQuiz';
import { refreshCustom } from '../lib/quizbank';
import { levelHints } from '../lib/level';
import { VocabularyEmoji } from '../components/vocabemoji';

const SHAPES = ['▲', '◆', '●', '■']; const COLORS = ['#E5484D', '#1F6FEB', '#D4A017', '#2E9E5B'];
type LQ = { p: string; ja?: string; pic?: string; o: string[]; a: number; tips?: string[] };
const ch = (pin: string) => 'lq-' + pin;
const now = () => Date.now();
const clean = (s: string) => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);

/* 🧪 demo rooms run on this screen only: a tiny in-page message bus with the same send/close shape as a channel */
const LOCAL = new Map<string, Set<(ev: string, p: any) => void>>();
function localChannel(pin: string, on: (ev: string, p: any) => void) {
  const set = LOCAL.get(pin) || new Set(); LOCAL.set(pin, set); set.add(on);
  return { send: (ev: string, p: any) => { const copy = JSON.parse(JSON.stringify(p ?? null)); setTimeout(() => (LOCAL.get(pin) || new Set()).forEach(f => { if (f !== on) { try { f(ev, copy); } catch { /* ignore */ } } }), 30); },
    close: () => { set.delete(on); if (!set.size) LOCAL.delete(pin); } };
}
const DEMO_PINS = new Set<string>();
async function openChannel(pin: string, on: (ev: string, p: any) => void): Promise<{ send: (ev: string, p: any) => void; close: () => void } | string> {
  if (DEMO_PINS.has(pin)) return localChannel(pin, on);
  const c = await getClient(); if (!c || !c.channel) return 'Lovable Cloud is not connected, so a live quiz cannot start on this device.';
  const chan = c.channel(ch(pin), { config: { broadcast: { self: false, ack: false } } });
  ['state', 'join', 'answer', 'leave', 'hint', 'hintans', 'bonus', 'pw', 'target', 'guess'].forEach(ev => chan.on('broadcast', { event: ev }, (m: any) => on(ev, m?.payload)));
  const ok = await new Promise<string | null>(res => {
    const t = setTimeout(() => res('The live connection did not answer (timed out).'), 9000);
    chan.subscribe((st: string) => { if (st === 'SUBSCRIBED') { clearTimeout(t); res(null); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { clearTimeout(t); res('The live connection was refused (' + st + ').'); } });
  });
  if (ok) { try { c.removeChannel(chan); } catch { /* ignore */ } return ok; }
  return { send: (ev, p) => { try { chan.send({ type: 'broadcast', event: ev, payload: p }); } catch { /* ignore */ } }, close: () => { try { c.removeChannel(chan); } catch { /* ignore */ } } };
}

/* ======================================================= TV / host ======================================================= */
function pickQuestions(ctx: GameCtx, n: number, avoid: Set<string> = new Set()): LQ[] {
  const uid = typeof location !== 'undefined' ? (location.hash.replace(/^#\/?/, '').split('/')[1] || '') : '';
  const jhs = ctx.grade >= 7;
  const curated = makeBank([], [], jhs, esQuizFor(ctx.gid, uid));
  const words = makeBank(ctx.pool.length >= 4 ? ctx.pool : ctx.all, ctx.sents.filter(s => !s.includes('___')), jhs);
  const out: LQ[] = []; const seen = new Set<string>(avoid);
  for (let tries = 0; out.length < n && tries < n * 14; tries++) {
    const useCur = curated.ok && (out.length % 5 !== 2 || !words.ok); // mostly hand-written questions, some word questions
    const q = (useCur ? curated.next() : words.next()) || words.next() || curated.next(); if (!q) break;
    const k = qKey(q.prompt, q.answer, q.pic); if (seen.has(k) || q.options.length < 2) continue; seen.add(k);
    const o = q.options.slice(0, 4); if (!o.includes(q.answer)) continue;
    const a = o.indexOf(q.answer);
    out.push({ p: q.prompt, ja: q.ja, pic: q.pic, o, a, tips: levelHints({ q: q.prompt, a: q.answer, x: o.filter((_, i) => i !== a) }, ctx.gid) });
  }
  return out;
}
const qKey = (p: string, a: string, pic?: string) => p + '|' + a + '|' + (pic || '');
const lqKey = (q: LQ) => qKey(q.p, q.o[q.a], q.pic);

/* bonus prizes: the TV draws them (weights add up to 100) */
const PRIZES: [string, number, number][] = [['+100', 100, 34], ['+200', 200, 28], ['+300', 300, 20], ['+500', 500, 10], ['×2', 0, 8]];
function drawPrize(lastPts: number): [string, number] {
  let r = Math.random() * 100;
  for (const [label, pts, w] of PRIZES) { if ((r -= w) < 0) return [label, label === '×2' ? Math.max(100, lastPts) : pts]; }
  return ['+100', 100];
}
const HINT_COST = 100;

/* 🎮 game modes (our own versions of popular class quiz games) */
type Mode = 'classic' | 'treasure' | 'hack' | 'lava';
export const MODES: [Mode, string, string][] = [
  ['classic', '🏆 Classic quiz', 'Fast right answers get points, then a bonus game.'],
  ['treasure', '💰 Treasure Thief', 'A right answer opens a chest: gold, ×2… or take gold from a classmate!'],
  ['hack', '💻 Code Breakers', 'Everyone has a secret password. A right answer = ⛏️ mine coins or 💻 hack a classmate.'],
  ['lava', '🌋 Lava Tower', 'Team game! The whole class builds one tower. Stay above the rising lava!'],
];
export const PW_WORDS = ['🍎 apple', '🐶 dog', '⭐ star', '🎸 guitar', '🍕 pizza', '🚀 rocket', '🐱 cat', '⚽ soccer', '🌈 rainbow', '🍦 ice cream', '🐼 panda', '🎈 balloon', '🍩 donut', '🦁 lion', '🌸 flower'];
const pick3 = <T,>(a: T[], not: T[] = []): T[] => { const b = a.filter(x => !not.includes(x)).sort(() => Math.random() - 0.5); return b.slice(0, 3); };
type Chest = { label: string; kind: 'gold' | 'x2' | 'steal' | 'swap' | 'lose' | 'none'; v: number };
/** what is inside a 💰 chest (the TV draws it; kind mode = no taking or swapping) */
export function drawChest(qi: number, kind: boolean): Chest {
  const base = 10 + qi * 5; const r = Math.random() * 100;
  const w: [number, Chest][] = [
    [30, { label: '+' + base + ' gold', kind: 'gold', v: base }], [20, { label: '+' + base * 2 + ' gold', kind: 'gold', v: base * 2 }],
    [10, { label: '+' + base * 4 + ' gold!', kind: 'gold', v: base * 4 }], [10, { label: '×2 gold!', kind: 'x2', v: 0 }],
    [kind ? 0 : 15, { label: '🦝 Swipe!', kind: 'steal', v: 0 }], [kind ? 0 : 5, { label: '🔀 Swap!', kind: 'swap', v: 0 }],
    [6, { label: '😢 Lost 25%', kind: 'lose', v: 0 }], [4, { label: '💨 Empty!', kind: 'none', v: 0 }]];
  const total = w.reduce((t, [n]) => t + n, 0); let x = r * total / 100;
  for (const [n, c] of w) { if ((x -= n) < 0) return c; }
  return w[0][1];
}
const mineCoins = (qi: number) => { const v = (8 + qi * 4) * (1 + Math.floor(Math.random() * 3)); return Math.random() < 0.1 ? { label: '💎 Jackpot! +' + v * 3, v: v * 3 } : { label: '⛏️ +' + v + ' coins', v }; };
const BLOCK_COLORS = ['#E5484D', '#1F6FEB', '#D4A017', '#2E9E5B', '#8E4EC6', '#F08C1A', '#0EA5A4', '#DB2777'];

type P = { id: string; name: string; score: number; streak: number; last?: [boolean, number, boolean] };
export function LiveHost({ ctx }: { ctx: GameCtx }) {
  const L = useLocks();
  const [phase, setPhase] = useState<'setup' | 'lobby' | 'question' | 'reveal' | 'final'>('setup');
  const [n, setN] = useState(() => store.get<number>('lq.n', 10)); const [secs, setSecs] = useState(() => store.get<number>('lq.secs', 20));
  const [bonus, setBonus] = useState<'off' | 'boxes' | 'spin'>(() => store.get('lq.bonus', 'boxes'));
  const [mode, setMode] = useState<Mode>(() => store.get('lq.mode', 'classic')); const [kind, setKind] = useState<boolean>(() => store.get('lq.kind', false));
  const [board, setBoard] = useState<'top' | 'race'>(() => store.get('lq.board', 'race'));
  const [jaTv, setJaTv] = useState<boolean>(() => store.get('lq.jatv', false));
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [, force] = useState(0); const rerender = () => force(x => x + 1);
  /* 📝 the question list the teacher checks before opening the room */
  const [chosen, setChosen] = useState<LQ[]>([]); const spare = useRef<LQ[]>([]);
  const fresh = (count: number) => { const qs = pickQuestions(ctx, count + 30); setChosen(qs.slice(0, count)); spare.current = qs.slice(count); };
  useEffect(() => { void refreshCustom().then(() => fresh(n)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const resize = (count: number) => {
    setN(count);
    setChosen(c => { if (c.length > count) { spare.current = c.slice(count).concat(spare.current); return c.slice(0, count); }
      const add = spare.current.splice(0, count - c.length); return c.concat(add); });
  };
  const nextSpare = (have: LQ[]): LQ | null => {
    const used = new Set(have.map(lqKey));
    let i = spare.current.findIndex(q => !used.has(lqKey(q)));
    if (i < 0) { spare.current = pickQuestions(ctx, 30, used); i = spare.current.findIndex(q => !used.has(lqKey(q))); }
    return i < 0 ? null : spare.current.splice(i, 1)[0];
  };
  const swap = (i: number) => setChosen(c => { const q = nextSpare(c); if (!q) return c; const out = c.slice(); out[i] = q; return out; });
  const drop = (i: number) => setChosen(c => c.filter((_, j) => j !== i));
  const addOne = () => setChosen(c => { const q = nextSpare(c); return q ? c.concat(q) : c; });

  const S = useRef({ players: new Map<string, P>(), kicked: new Set<string>(), qs: [] as LQ[], qi: 0, endsAt: 0, answers: new Map<string, { c: number; t: number }>(), phase: 'setup', dist: [0, 0, 0, 0], secs: 20,
    hints: new Set<string>(), bon: new Map<string, any[]>(), bonusMode: 'boxes', jaTv: false,
    mode: 'classic' as Mode, kind: false, pw: new Map<string, string>(), hackOpt: new Map<string, { victim: string; real: string }>(), feed: [] as { t: number; txt: string; a: string; v: string }[],
    tower: [] as number[], lava: 0, lives: 3, melt: '' });
  const link = useRef<any>(null); const lastPush = useRef(0); const pend = useRef(0);
  const [demo, setDemoRoom] = useState(false); const bots = useRef<{ close: () => void }[]>([]);

  const ranked = () => [...S.current.players.values()].sort((a, b) => b.score - a.score);
  const rankOf = (list: P[], p: P) => 1 + list.filter(o => o.score > p.score).length; // ties share a rank
  const state = () => {
    const s = S.current; const q = s.qs[s.qi]; const r = ranked();
    const base: any = { v: 2, phase: s.phase, qi: s.qi, total: s.qs.length, ids: [...s.players.keys()], kicked: [...s.kicked], top: r.slice(0, 5).map(p => [p.name, p.score]), bonus: s.bonusMode, mode: s.mode, kind: s.kind,
      feed: s.feed.slice(-6).map(f => [f.t, f.txt, f.a, f.v]) };
    if (s.mode === 'lava') { base.tower = s.tower.length; base.lava = s.lava; base.lives = s.lives; base.melt = s.melt; }
    if (s.phase === 'reveal' && (s.mode === 'treasure' || s.mode === 'hack')) base.glist = r.map(p => [p.id, p.name, p.score]);
    if ((s.phase === 'question' || s.phase === 'reveal') && q) base.q = { p: q.p, pic: q.pic, o: q.o, j: !!q.ja };
    if (s.phase === 'question' && q) { base.left = Math.max(0, s.endsAt - now()); base.ans = [...s.answers.keys()]; }
    if (s.phase === 'reveal' && q) { base.a = q.a; base.dist = s.dist; base.bon = Object.fromEntries(s.bon); }
    if (s.phase === 'reveal' || s.phase === 'final') { base.res = {}; s.players.forEach(p => { base.res[p.id] = [p.last ? p.last[0] : false, p.last ? p.last[1] : 0, p.score, rankOf(r, p), p.last ? p.last[2] : false]; }); }
    return base;
  };
  /* at most one state message per second; urgent ones (phase changes) go at once */
  const push = (urgent = false) => {
    if (!link.current) return; const wait = urgent ? 0 : Math.max(0, 1000 - (now() - lastPush.current));
    if (pend.current) { if (!urgent) return; clearTimeout(pend.current); }
    pend.current = setTimeout(() => { pend.current = 0; lastPush.current = now(); link.current?.send('state', state()); }, wait) as any;
  };

  const onMsg = (ev: string, p: any) => {
    const s = S.current; if (!p || typeof p.id !== 'string' || p.id.length > 40) return;
    if (ev === 'join') {
      if (s.kicked.has(p.id)) { push(); return; }
      const name = clean(p.name) || 'Player'; const had = s.players.get(p.id);
      if (!had && s.players.size >= 60) return;
      s.players.set(p.id, had ? { ...had, name } : { id: p.id, name, score: 0, streak: 0 }); rerender(); push();
    } else if (ev === 'answer') {
      if (s.phase !== 'question' || p.qi !== s.qi || !s.players.has(p.id) || s.answers.has(p.id)) { push(); return; }
      const c = Number(p.c); if (!(c >= 0 && c < (s.qs[s.qi]?.o.length || 0))) return;
      s.answers.set(p.id, { c, t: Math.max(0, s.endsAt - now()) }); rerender(); push();
      if (s.answers.size >= s.players.size) setTimeout(reveal, 600);
    } else if (ev === 'hint') {
      const q = s.qs[s.qi]; if (s.phase !== 'question' || p.qi !== s.qi || !s.players.has(p.id) || !q || !q.ja) return;
      s.hints.add(p.id); link.current?.send('hintans', { to: p.id, qi: s.qi, ja: q.ja });
    } else if (ev === 'pw') {
      if (s.players.has(p.id) && PW_WORDS.includes(p.pw)) { s.pw.set(p.id, p.pw); push(); }
    } else if (ev === 'bonus') {
      const pl = s.players.get(p.id);
      if (s.phase !== 'reveal' || p.qi !== s.qi || !pl || !pl.last || !pl.last[0]) return;
      if (!s.bon.has(p.id)) {
        const pick = Number(p.pick) || 0;
        if (s.mode === 'classic') { if (s.bonusMode === 'off') return; const [label, pts] = drawPrize(pl.last[1]); pl.score += pts; s.bon.set(p.id, [label, pts, pick, 'done']); }
        else if (s.mode === 'treasure') {
          const c = drawChest(s.qi, s.kind); let v = c.v; let label = c.label;
          if (c.kind === 'gold') pl.score += v;
          else if (c.kind === 'x2') { v = Math.max(10, pl.score); pl.score += v; label = '×2! +' + v + ' gold'; }
          else if (c.kind === 'lose') { v = -Math.round(pl.score * 0.25); pl.score += v; label = '😢 Lost ' + -v + ' gold'; }
          const others = [...s.players.values()].filter(o => o.id !== pl.id && (c.kind === 'swap' || o.score > 0));
          if ((c.kind === 'steal' || c.kind === 'swap') && others.length && s.qi > 0) s.bon.set(p.id, [label, 0, pick, 'choose', c.kind]);
          else if (c.kind === 'steal' || c.kind === 'swap') { v = 10 + s.qi * 5; pl.score += v; s.bon.set(p.id, ['+' + v + ' gold', v, pick, 'done', 'gold']); } // nobody has gold yet: just gold
          else s.bon.set(p.id, [label, v, pick, 'done', c.kind]);
          if (c.kind === 'x2' || (c.kind === 'gold' && v >= (10 + s.qi * 5) * 4)) s.feed.push({ t: now(), txt: '💰 ' + pl.name + ' found ' + label, a: pl.id, v: '' });
        } else if (s.mode === 'hack') {
          if (pick === 1 && [...s.players.values()].some(o => o.id !== pl.id && o.score > 0)) s.bon.set(p.id, ['💻 Hack', 0, 1, 'choose', 'hack']);
          else { const m = mineCoins(s.qi); pl.score += m.v; s.bon.set(p.id, [m.label, m.v, 0, 'done', 'mine']); }
        } else if (s.mode === 'lava') {
          const q = Math.max(1, Math.min(3, Math.round(pick) || 1)); const ci = [...s.players.keys()].indexOf(pl.id) % BLOCK_COLORS.length;
          for (let k = 0; k < q; k++) s.tower.push(ci); pl.score += q * 100; s.bon.set(p.id, ['+' + q + ' 🧱', q * 100, q, 'done', 'block']);
        }
        rerender();
      }
      push();
    } else if (ev === 'target') {
      const pl = s.players.get(p.id); const vi = s.players.get(String(p.victim || '')); const b = s.bon.get(p.id);
      if (s.phase !== 'reveal' || p.qi !== s.qi || !pl || !vi || vi.id === pl.id || !b || b[3] !== 'choose') { push(); return; }
      if (b[4] === 'steal') { if (vi.score <= 0) { push(); return; } const v = Math.min(vi.score, Math.max(5, Math.round(vi.score * 0.25))); vi.score -= v; pl.score += v; s.bon.set(p.id, ['🦝 +' + v + ' from ' + vi.name, v, b[2], 'done', 'steal']); s.feed.push({ t: now(), txt: '🦝 ' + pl.name + ' took ' + v + ' gold from ' + vi.name, a: pl.id, v: vi.id }); sfx.coin(); }
      else if (b[4] === 'swap') { const t = vi.score; vi.score = pl.score; pl.score = t; s.bon.set(p.id, ['🔀 Swapped with ' + vi.name, 0, b[2], 'done', 'swap']); s.feed.push({ t: now(), txt: '🔀 ' + pl.name + ' swapped gold with ' + vi.name, a: pl.id, v: vi.id }); sfx.flip(); }
      else if (b[4] === 'hack') {
        if (!s.pw.has(vi.id)) s.pw.set(vi.id, PW_WORDS[Math.floor(Math.random() * PW_WORDS.length)]);
        const real = s.pw.get(vi.id)!; const opts = [real, ...pick3(PW_WORDS, [real]).slice(0, 2)].sort(() => Math.random() - 0.5);
        s.hackOpt.set(pl.id, { victim: vi.id, real }); s.bon.set(p.id, ['💻 Hacking ' + vi.name + '…', 0, 1, 'guess', 'hack', opts, vi.name]);
      }
      rerender(); push();
    } else if (ev === 'guess') {
      const pl = s.players.get(p.id); const b = s.bon.get(p.id); const h = s.hackOpt.get(p.id);
      if (s.phase !== 'reveal' || p.qi !== s.qi || !pl || !b || b[3] !== 'guess' || !h) { push(); return; }
      const vi = s.players.get(h.victim); if (!vi) return;
      if (vi.score <= 0 && p.g === h.real) { s.bon.set(p.id, ['🔓 Hacked ' + vi.name + ', but they had 0 coins!', 0, 1, 'done', 'hack']); rerender(); push(); return; }
      if (p.g === h.real) { const v = Math.min(vi.score, Math.max(5, Math.round(vi.score * 0.2))); vi.score -= v; pl.score += v; s.bon.set(p.id, ['🔓 Hacked ' + vi.name + '! +' + v, v, 1, 'done', 'hack']); s.feed.push({ t: now(), txt: '💻 ' + pl.name + ' hacked ' + vi.name + '! −' + v, a: pl.id, v: vi.id }); sfx.coin(); }
      else { s.bon.set(p.id, ['🔒 Wrong password!', 0, 1, 'done', 'hack']); s.feed.push({ t: now(), txt: '🛡️ ' + vi.name + ' blocked a hack from ' + pl.name, a: pl.id, v: vi.id }); }
      rerender(); push();
    } else if (ev === 'leave') { if (s.phase === 'lobby') { s.players.delete(p.id); rerender(); push(); } }
  };

  const open = async () => {
    setErr(''); store.set('lq.n', chosen.length); store.set('lq.secs', secs); store.set('lq.bonus', bonus); store.set('lq.board', board); store.set('lq.jatv', jaTv); store.set('lq.mode', mode); store.set('lq.kind', kind);
    if (chosen.length < 3) { setErr('Choose at least 3 questions.'); return; }
    const p = String(100000 + Math.floor(Math.random() * 900000));
    const r = await openChannel(p, onMsg); if (typeof r === 'string') { setErr(r + ' If this keeps happening, Realtime may be switched off in Lovable Cloud.'); return; }
    link.current = r; const s = S.current; s.players.clear(); s.kicked.clear(); s.qs = chosen.slice(); s.qi = 0; s.phase = 'lobby'; s.secs = secs; s.bonusMode = bonus; s.jaTv = jaTv;
    s.mode = mode; s.kind = kind; s.pw.clear(); s.feed = []; s.tower = [8, 8, 8]; s.lava = 0; s.lives = 3; s.melt = '';
    setPin(p); setPhase('lobby'); push(true);
  };
  /* 🧪 Try it first: the same room, but only on this screen, with 3 robot players and a student tablet beside the TV */
  const stopBots = () => { bots.current.forEach(b => b.close()); bots.current = []; };
  const startBots = (p: string) => {
    stopBots();
    [['bot1', '🤖 Robo'], ['bot2', '🤖 Beep'], ['bot3', '🤖 Zippy']].forEach(([id, name], k) => {
      let joined = false; let lastQ = -1; let lastBon = -1; let pwSent = false; const timers: any[] = [];
      const ch = localChannel(p, (ev, st) => {
        if (ev !== 'state' || !st) return;
        if (st.phase === 'closed') return;
        const inRoom = Array.isArray(st.ids) && st.ids.includes(id);
        if (!inRoom && st.phase === 'lobby' && !joined) { joined = true; timers.push(setTimeout(() => ch.send('join', { id, name }), 600 + k * 700)); }
        if (st.mode === 'hack' && inRoom && !pwSent) { pwSent = true; ch.send('pw', { id, pw: PW_WORDS[(k * 4) % PW_WORDS.length] }); }
        if (st.phase === 'question' && inRoom && st.qi !== lastQ) {
          lastQ = st.qi; const qq = S.current.qs[st.qi]; if (!qq) return;
          const right = Math.random() < 0.7; const wrong = qq.o.map((_, j) => j).filter(j => j !== qq.a);
          const c = right ? qq.a : wrong[Math.floor(Math.random() * wrong.length)];
          const wait = 1500 + Math.random() * Math.min(8000, S.current.secs * 600);
          timers.push(setTimeout(() => ch.send('answer', { id, qi: st.qi, c }), wait));
        }
        if (st.phase === 'reveal' && inRoom && st.qi !== lastBon && st.mode !== 'hack') { lastBon = st.qi; timers.push(setTimeout(() => ch.send('bonus', { id, qi: st.qi, pick: Math.floor(Math.random() * 3) }), 1200 + k * 500)); }
      });
      bots.current.push({ close: () => { timers.forEach(clearTimeout); ch.close(); } });
    });
  };
  const openDemo = async () => {
    setErr(''); if (chosen.length < 3) { setErr('Choose at least 3 questions.'); return; }
    let p = ''; do { p = String(100000 + Math.floor(Math.random() * 900000)); } while (DEMO_PINS.has(p)); DEMO_PINS.add(p);
    const r = localChannel(p, onMsg);
    link.current = r; const s = S.current; s.players.clear(); s.kicked.clear(); s.qs = chosen.slice(); s.qi = 0; s.phase = 'lobby'; s.secs = secs; s.bonusMode = bonus; s.jaTv = jaTv;
    s.mode = mode; s.kind = kind; s.pw.clear(); s.feed = []; s.tower = [8, 8, 8]; s.lava = 0; s.lives = 3; s.melt = '';
    setDemoRoom(true); setPin(p); setPhase('lobby'); startBots(p); push(true);
  };
  /** end the demo and open the real room with the same questions and settings */
  const realRoom = () => { link.current?.send('state', { v: 2, phase: 'closed', ids: [] }); const old = link.current; setTimeout(() => old?.close(), 300); link.current = null; stopBots(); DEMO_PINS.delete(pin); setDemoRoom(false); setPin(''); void open(); };
  const ask = (i: number) => {
    const s = S.current; s.qi = i; s.answers.clear(); s.hints.clear(); s.bon.clear(); s.hackOpt.clear(); s.dist = [0, 0, 0, 0]; s.endsAt = now() + s.secs * 1000; s.phase = 'question';
    setPhase('question'); push(true); const q = s.qs[i]; if (q && ctx.speech !== false) setTimeout(() => say(q.p.replace(/_{2,}/g, 'blank')), 400);
  };
  const reveal = () => {
    const s = S.current; if (s.phase !== 'question') return; const q = s.qs[s.qi];
    s.players.forEach(p => {
      const a = s.answers.get(p.id); const ok = !!a && a.c === q.a; const hint = s.hints.has(p.id);
      if (a) s.dist[a.c] = (s.dist[a.c] || 0) + 1;
      if (ok && s.mode === 'classic') { p.streak++; const pts = Math.round(500 + 500 * (a!.t / (s.secs * 1000))) + Math.min(p.streak - 1, 3) * 100; p.score += pts; p.last = [true, pts, hint]; }
      else if (ok) { p.streak++; p.last = [true, 0, hint]; } // the chest / mine / block comes next, on the tablet
      else { p.streak = 0; p.last = [false, 0, hint]; }
      if (hint) p.score = Math.max(0, p.score - (s.mode === 'treasure' || s.mode === 'hack' ? 10 : HINT_COST));
    });
    s.phase = 'reveal'; setPhase('reveal'); push(true); sfx.good(); say(q.o[q.a]);
  };
  /* 🌋 the lava rises after every question; if it reaches the top, the class loses a ❤️ and rain cools it a little */
  const riseLava = () => {
    const s = S.current; if (s.mode !== 'lava') return; s.melt = '';
    s.lava += Math.max(2, s.players.size); // about one block per player: a class that answers well stays ahead
    if (s.lava >= s.tower.length) { s.lives--; s.lava = Math.max(0, s.tower.length - 3); s.melt = s.lives > 0 ? '🔥 The lava reached the top! −❤️ Then rain cooled it a little.' : '🔥 The lava reached the top!'; sfx.bad(); }
  };
  const next = () => {
    const s = S.current; riseLava();
    const lost = s.mode === 'lava' && s.lives <= 0;
    if (!lost && s.qi + 1 < s.qs.length) ask(s.qi + 1);
    else { s.phase = 'final'; setPhase('final'); push(true); if (s.mode === 'lava' && lost) sfx.bad(); else { sfx.win(); confetti(160); } }
  };
  const close = () => { link.current?.send('state', { v: 2, phase: 'closed', ids: [] }); const old = link.current; setTimeout(() => { old?.close(); if (link.current === old) link.current = null; }, 300); stopBots(); if (demo) { DEMO_PINS.delete(pin); setDemoRoom(false); } S.current.phase = 'setup'; setPhase('setup'); setPin(''); fresh(chosen.length || n); };
  const again = () => { const s = S.current; const qs = pickQuestions(ctx, s.qs.length, new Set(s.qs.map(lqKey))); if (qs.length < 3) return; s.qs = qs; s.qi = 0; s.players.forEach(p => { p.score = 0; p.streak = 0; p.last = undefined; }); s.feed = []; s.tower = [8, 8, 8]; s.lava = 0; s.lives = 3; s.melt = ''; s.phase = 'lobby'; setPhase('lobby'); push(true); };
  const kick = (id: string) => { const s = S.current; s.players.delete(id); s.kicked.add(id); rerender(); push(true); };

  /* heartbeat (late joiners, lost messages) + timer */
  useEffect(() => {
    const hb = setInterval(() => { if (link.current && S.current.phase !== 'setup') push(); }, 2500);
    const tm = setInterval(() => { const s = S.current; if (s.phase === 'question') { rerender(); if (now() >= s.endsAt) reveal(); } }, 250);
    return () => { clearInterval(hb); clearInterval(tm); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { try { link.current?.send('state', { v: 2, phase: 'closed', ids: [] }); link.current?.close(); } catch { /* ignore */ } bots.current.forEach(b => b.close()); }, []);

  if (!L.teacher) return (
    <div className="lq lq-card u-center"><h2>🏆 Live Quiz</h2><p>Only the teacher can start a live quiz on the TV.</p><p><b>To join:</b> go to <b>Home → 🏆 Join live quiz</b> and type the number on the TV.</p><p lang="ja" className="u-small">参加するには：ホーム → 🏆 Join live quiz で、テレビの番号を入れよう。</p></div>
  );
  const s = S.current; const q = s.qs[s.qi]; const players = [...s.players.values()]; const rk = ranked();
  const site = typeof location !== 'undefined' ? location.host : 'tsukubaenglish.lovable.app';
  const tough = chosen.filter(x => x.tips && x.tips.length).length;

  const unit = s.mode === 'hack' ? '🪙' : '💰';
  const Feed = () => s.feed.length ? <ul className="lq-feed">{s.feed.slice(-5).reverse().map(f => <li key={f.t + f.txt}>{f.txt}</li>)}</ul> : null;
  const GoldBoard = () => (
    <div className="lq-gold"><div className="lq-board"><h3>{unit} {s.mode === 'hack' ? 'Coins' : 'Gold'}</h3><ol>{rk.slice(0, 8).map(p => { const bx = s.bon.get(p.id); return <li key={p.id}><b><em>{rankOf(rk, p)}.</em> {p.name}</b><span>{unit} {p.score}{bx && bx[3] === 'done' ? <i className="lq-bxi"> {bx[0]}</i> : bx ? <i className="lq-bxi"> …</i> : null}</span></li>; })}</ol></div><Feed /></div>
  );
  const LavaBoard = () => { const H = Math.max(s.tower.length, s.lava + 4, 12); const cell = Math.max(8, Math.min(26, Math.floor(300 / H))); return (
    <div className="lq-lavab">
      <div className="lq-tower" style={{ height: H * cell + 'px' }} aria-label={'Tower ' + s.tower.length + ' blocks, lava ' + s.lava}>
        {s.tower.map((c, i) => <i key={i} style={{ bottom: i * cell + 'px', height: cell - 2 + 'px', background: c >= BLOCK_COLORS.length ? '#8D8A99' : BLOCK_COLORS[c], left: (i % 2 ? 6 : 0) + 'px' }} />)}
        <b className="lq-lava" style={{ height: s.lava * cell + 'px' }} />
        <span className="lq-climber" style={{ bottom: s.tower.length * cell + 'px' }}>🧗</span>
      </div>
      <div className="lq-lavainfo"><p className="lq-big2">🧱 {s.tower.length} <span>vs</span> 🌋 {s.lava}</p><p>Class lives: {'❤️'.repeat(Math.max(0, s.lives))}</p>
        <p className="u-small">Next lava rise: +{Math.max(2, s.players.size)}</p>{s.melt && <p className="u-msg">{s.melt}</p>}
        <h3>🧱 Top builders</h3><ol className="lq-mini2">{rk.slice(0, 5).map(p => <li key={p.id}>{p.name} · {Math.round(p.score / 100)} 🧱</li>)}</ol></div>
    </div>); };
  const Board = () => s.mode === 'lava' ? <LavaBoard /> : (s.mode === 'treasure' || s.mode === 'hack') ? <GoldBoard /> : board === 'race' ? (
    <div className="lq-race" aria-label="Rocket race">
      <h3>🚀 Rocket race</h3>
      {rk.slice(0, 8).map((p, i) => { const max = Math.max(1, rk[0]?.score || 1); const bx = s.bon.get(p.id); return (
        <div key={p.id} className="lq-lane"><span className="lq-lname"><em>{rankOf(rk, p)}.</em> {p.name}</span>
          <span className="lq-track"><span className="lq-rocket" style={{ left: Math.round(78 * p.score / max) + '%' }}>🚀{bx ? <b className="lq-bx">{bx[0]}</b> : null}</span></span>
          <span className="lq-lscore">{p.score}</span></div>); })}
    </div>
  ) : (
    <div className="lq-board"><h3>🏅 Top 5</h3><ol>{rk.slice(0, 5).map(p => { const bx = s.bon.get(p.id); return <li key={p.id}><b><em>{rankOf(rk, p)}.</em> {p.name}</b><span>{p.score}{p.last && p.last[0] ? <i> +{p.last[1]}</i> : null}{bx ? <i className="lq-bxi"> 🎁{bx[0]}</i> : null}</span></li>; })}</ol></div>
  );

  return (
    <div className={'lq lq-host' + (demo ? ' lq-hostdemo' : '')}>
      <style>{CSS}</style>
      {demo && <div className="lq-demobar">🧪 <b>Demo</b> · nothing is saved · <button className="u-btn" onClick={realRoom}>📡 Open the real room</button><button className="u-btn" onClick={close}>✕ End demo</button></div>}
      <div className="lq-hostmain">
      {phase === 'setup' && (
        <div className="lq-card">
          <h2 className="u-center">🏆 Live Quiz</h2>
          <p className="u-center">The TV shows the questions. Every tablet answers. Fast right answers get more points!</p>
          <p lang="ja" className="u-small u-center">テレビに問題が出て、みんなはタブレットで答えます。はやく正解すると点数が高い！</p>
          <div className="lq-modes" role="radiogroup" aria-label="Game">{MODES.map(([id, name, desc]) => (
            <button key={id} role="radio" aria-checked={mode === id} className={'lq-mode' + (mode === id ? ' on' : '')} onClick={() => setMode(id)}><b>{name}</b><span>{desc}</span></button>))}</div>
          <div className="u-row lq-opts1">
            <label>Questions <select value={n} onChange={e => resize(+e.target.value)}>{[5, 10, 15, 20].map(x => <option key={x} value={x}>{x}</option>)}</select></label>
            <label>Seconds <select value={secs} onChange={e => setSecs(+e.target.value)}>{[10, 15, 20, 30, 45].map(x => <option key={x} value={x}>{x}</option>)}</select></label>
            {mode === 'classic' && <label>🎮 Bonus game <select value={bonus} onChange={e => setBonus(e.target.value as any)}><option value="boxes">🎁 Treasure boxes</option><option value="spin">🎡 Lucky spin</option><option value="off">Off</option></select></label>}
            {mode === 'classic' && <label>Scores <select value={board} onChange={e => setBoard(e.target.value as any)}><option value="race">🚀 Rocket race</option><option value="top">🏅 Top 5</option></select></label>}
          </div>
          {mode === 'treasure' && <label className="lq-check"><input type="checkbox" checked={kind} onChange={e => setKind(e.target.checked)} /> 🕊️ Kind mode: no taking or swapping gold (only gold, ×2 and empty chests)</label>}
          <p className="u-small u-center">{mode === 'classic' ? '🎮 After a right answer, the tablet gets a bonus game (+100 to +500, or ×2). ' : mode === 'lava' ? '🧱 After a right answer, each tablet drops blocks on the class tower (good timing = 2 or 3 blocks). The lava rises after every question. 3 ❤️ for the class. ' : '🎁 Only right answers open a ' + (mode === 'hack' ? 'mine or a hack.' : 'chest.') + ' '}💡 Players can see the Japanese on their tablet for −{mode === 'treasure' || mode === 'hack' ? '10 ' + (mode === 'hack' ? 'coins' : 'gold') : HINT_COST + ' points'}.
            <label className="lq-check"><input type="checkbox" checked={jaTv} onChange={e => setJaTv(e.target.checked)} /> Also show the Japanese on the TV (free for everyone)</label></p>
          <div className="lq-pick">
            <div className="lq-pickhead"><b>📝 Questions ({chosen.length})</b>{tough > 0 && <span className="lq-toughn">💡 {tough} may be hard</span>}
              <span className="lq-pickbtns"><button className="u-btn" onClick={addOne}>➕ Add one</button><button className="u-btn" onClick={() => fresh(n)}>🔀 New set</button></span></div>
            <p className="u-small">Check them before you open the room. ✕ removes a question, 🔄 swaps it for another. 💡 = a word or sentence that may be hard for this grade.</p>
            <ol className="lq-qlist">{chosen.map((x, i) => (
              <li key={lqKey(x) + i} className={x.tips && x.tips.length ? 'tough' : ''}>
                <span className="lq-qn">{i + 1}</span>
                <div className="lq-qbody"><b>{x.pic} {x.p}</b>{x.ja && <span className="u-small" lang="ja"> · {x.ja}</span>}
                  <div className="u-small">✅ {x.o[x.a]} · ❌ {x.o.filter((_, j) => j !== x.a).join(' · ')}</div>
                  {x.tips && x.tips.length > 0 && <div className="lq-tip">💡 {x.tips.join(' ')}</div>}</div>
                <span className="lq-qact"><button className="u-btn" onClick={() => swap(i)} aria-label={'Swap question ' + (i + 1)} title="Swap for another question">🔄</button><button className="u-btn" onClick={() => drop(i)} aria-label={'Remove question ' + (i + 1)} title="Remove">✕</button></span>
              </li>))}</ol>
            {!chosen.length && <p className="u-msg">Getting questions…</p>}
          </div>
          <div className="u-row"><button className="u-btn lq-big lq-demob" disabled={chosen.length < 3} onClick={openDemo}>🧪 Try it first (demo)</button><button className="u-btn u-main lq-big" disabled={chosen.length < 3} onClick={open}>📡 Open the room ({chosen.length} questions)</button></div>
          <p className="u-small u-center">🧪 Demo = the whole quiz on this screen with 3 🤖 robot players and a 📱 student tablet beside the TV. No link or number for students yet. <span lang="ja">デモ：ロボット3人と生徒の画面で、先に試せます。</span></p>
          {err && <p className="u-msg">⚠️ {err}</p>}
        </div>
      )}
      {phase === 'lobby' && (
        <div className="lq-card u-center">
          <p className="lq-modename">{MODES.find(m => m[0] === mode)?.[1]}</p>
          {demo ? <p className="lq-demonote">🧪 <b>Demo room</b>: only the 🤖 robots and the 📱 tablet beside the TV can join. Students cannot join this number. <button className="u-btn u-main" onClick={realRoom}>📡 Open the real room</button></p>
            : <p className="lq-join">On your tablet: <b>{site}</b> → <b>🏆 Join live quiz</b></p>}
          <p lang="ja" className="u-small">タブレットで {site} を開いて「🏆 Join live quiz」をタップ</p>
          <div className="lq-pin" aria-label={'Room number ' + pin.split('').join(' ')}>{pin.slice(0, 3)} {pin.slice(3)}</div>
          <p className="lq-count">👥 {players.length} joined</p>
          <div className="lq-chips">{players.map(p => <span key={p.id} className="lq-chip">{p.name}<button onClick={() => kick(p.id)} aria-label={'Remove ' + p.name} title="Remove">✕</button></span>)}</div>
          <div className="u-row"><button className="u-btn u-main lq-big" disabled={!players.length} onClick={() => ask(0)}>▶ Start ({s.qs.length} questions)</button><button className="u-btn" onClick={close}>✕ Close room</button></div>
        </div>
      )}
      {(phase === 'question' || phase === 'reveal') && q && (
        <div className="lq-play">
          <div className="lq-top"><b>Question {s.qi + 1} / {s.qs.length}</b>
            {phase === 'question' ? <span className="lq-timer">⏱️ {Math.ceil(Math.max(0, s.endsAt - now()) / 1000)}</span> : <span>✅ Answer</span>}
            <span>👥 {phase === 'question' ? s.answers.size + ' / ' + players.length + ' answered' : players.length + ' players'}</span>
            {s.mode === 'lava' && <span>🧱 {s.tower.length} · 🌋 {s.lava} · {'❤️'.repeat(Math.max(0, s.lives))}</span>}
            {phase === 'question' && s.hints.size > 0 && <span>💡 {s.hints.size} hint{s.hints.size > 1 ? 's' : ''}</span>}
            {phase === 'reveal' && (s.mode !== 'classic' || s.bonusMode !== 'off') && <span>🎮 {s.bon.size} {s.mode === 'lava' ? 'built' : s.mode === 'classic' ? 'bonus' + (s.bon.size === 1 ? '' : 'es') : 'opened'}</span>}
            <span className="lq-pinsm">Room {pin}</span></div>
          {phase === 'question' && <div className="lq-bar"><i style={{ width: (100 * Math.max(0, s.endsAt - now()) / (s.secs * 1000)) + '%' }} /></div>}
          {q.pic && <VocabularyEmoji word={q.o?.[q.a]} p={q.pic} className="lq-pic" as="div" />}
          <h2 className="lq-q">{q.p}</h2>{q.ja && (s.jaTv || phase === 'reveal') && <p className="lq-ja" lang="ja">{q.ja}</p>}
          <div className="lq-opts">{q.o.map((o, i) => (
            <div key={i} className={'lq-opt' + (phase === 'reveal' ? (i === q.a ? ' ok' : ' dim') : '')} style={{ background: COLORS[i] }}>
              <span className="lq-shape">{SHAPES[i]}</span><span className="lq-otext">{o}</span>{phase === 'reveal' && <span className="lq-n">{i === q.a ? '✅ ' : ''}{s.dist[i] || 0}</span>}
            </div>))}</div>
          {phase === 'question' ? <div className="u-row"><button className="u-btn" onClick={reveal}>⏭ Show the answer now</button></div> : (
            <><Board /><div className="u-row"><button className="u-btn u-main lq-big" onClick={next}>{s.qi + 1 < s.qs.length ? '▶ Next question' : '🏆 Show the winners'}</button></div></>)}
        </div>
      )}
      {phase === 'final' && (
        <div className="lq-card u-center">
          {s.mode === 'lava' && <div className={'lq-lavaend ' + (s.lives > 0 ? 'win' : 'lose')}><p className="lq-bigemoji">{s.lives > 0 ? '🎉🧗' : '🌋'}</p><h2>{s.lives > 0 ? 'We escaped the lava!' : 'The lava won this time!'}</h2><p>🧱 {s.tower.length} blocks · 🌋 {s.lava} · {s.lives > 0 ? 'Great teamwork!' : 'Try again: more right answers = more blocks!'}</p><LavaBoard /></div>}
          <h2>{s.mode === 'lava' ? '🧱 Best builders' : s.mode === 'treasure' ? '💰 Richest players' : s.mode === 'hack' ? '🪙 Top coders' : '🏆 Winners!'}</h2>
          <div className="lq-podium">{[1, 0, 2].map(i => rk[i] ? <div key={i} className={'lq-step s' + (i + 1)}><b>{rk[i].name}</b><span>{rk[i].score}</span><div>{['🥇', '🥈', '🥉'][i]}</div></div> : <div key={i} className="lq-step empty" />)}</div>
          <ol className="lq-all">{rk.slice(3).map(p => <li key={p.id}>{rankOf(rk, p)}. {p.name} · {p.score}</li>)}</ol>
          <div className="u-row"><button className="u-btn u-main" onClick={again}>🔁 Play again (same players, new questions)</button><button className="u-btn" onClick={close}>✕ Close room</button></div>
        </div>
      )}
      </div>
      {demo && pin && phase !== 'setup' && <div className="lq-demotab"><p className="u-small u-center">📱 What a student sees <span lang="ja">生徒の画面</span></p><LivePlayer key={pin} onClose={() => { /* stays open in the demo */ }} embed presetPin={pin} presetName="Teacher" /></div>}
    </div>
  );
}
/* ======================================================= tablet / player ======================================================= */
/** one id per browser tab (kept through a reload), so two tabs or a shared tablet count as different players */
function myId() {
  const fresh = () => 'p' + Math.random().toString(36).slice(2, 10) + now().toString(36).slice(-4);
  try { let id = sessionStorage.getItem('unitarcade.lq.id') || ''; if (!id) { id = fresh(); sessionStorage.setItem('unitarcade.lq.id', id); } return id; } catch { return fresh(); }
}

export function LiveJoin() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <style>{CSS}</style>
      <div className="lq-joinbar"><button className="u-btn lq-joinbtn" onClick={() => setOpen(true)}>🏆 Join live quiz <span lang="ja" className="u-small">ライブクイズに参加</span></button></div>
      {open && <LivePlayer onClose={() => setOpen(false)} />}
    </>
  );
}

/** the student's live quiz window with its styles (Home's Join bar loads this on demand: games/homecards.tsx) */
export function LiveJoinPlayer({ onClose }: { onClose: () => void }) {
  return <><style>{CSS}</style><LivePlayer onClose={onClose} /></>;
}

function LivePlayer({ onClose, embed, presetPin, presetName }: { onClose: () => void; embed?: boolean; presetPin?: string; presetName?: string }) {
  const [pin, setPin] = useState(presetPin || ''); const [name, setName] = useState(() => presetName || store.get<string>('lq.name', ''));
  const [st, setSt] = useState<any>(null); const [status, setStatus] = useState<'form' | 'connecting' | 'in' | 'notfound' | 'error' | 'kicked' | 'closed'>('form');
  const [err, setErr] = useState(''); const [mine, setMine] = useState<{ qi: number; c: number } | null>(null); const [, tick] = useState(0);
  const [hint, setHint] = useState<{ qi: number; ja: string | null } | null>(null); const [pick, setPick] = useState<{ qi: number; i: number } | null>(null);
  const shownPrize = useRef(''); const [myPw, setMyPw] = useState(''); const pwChoices = useMemo(() => pick3(PW_WORDS), []); const [alert, setAlert] = useState(''); const seenFeed = useRef(new Set<string>()); const pwSent = useRef(0);
  const link = useRef<any>(null); const id = useMemo(myId, []); const got = useRef(0); const gotAt = useRef(0); const joinTimer = useRef(0); const lastPhase = useRef('');

  const onMsg = (ev: string, p: any) => {
    if (ev === 'hintans' && p && p.to === id) { setHint(h => (h && h.qi === p.qi ? { qi: p.qi, ja: String(p.ja || '') } : h)); return; }
    if (ev !== 'state' || !p) return;
    got.current = now(); gotAt.current = now();
    if (p.phase === 'closed') { setStatus('closed'); return; }
    if (Array.isArray(p.kicked) && p.kicked.includes(id)) { setStatus('kicked'); return; }
    if (Array.isArray(p.ids) && p.ids.includes(id)) { setStatus('in'); }
    const key = p.phase + ':' + p.qi;
    if (key !== lastPhase.current) {
      if (p.phase === 'reveal' && p.res && p.res[id]) { if (p.res[id][0]) sfx.good(); else sfx.bad(); }
      if (p.phase === 'final') { const r = p.res?.[id]; if (r && r[2] > 0 && r[3] <= 3) confetti(120); }
      lastPhase.current = key;
    }
    if (Array.isArray(p.feed)) p.feed.forEach((f: any[]) => { const k = f[0] + f[1]; if (seenFeed.current.has(k)) return; seenFeed.current.add(k); if (f[3] === id) { setAlert(String(f[1])); sfx.bad(); setTimeout(() => setAlert(''), 4000); } });
    if (p.mode === 'hack' && myPwRef.current && pwSent.current < 3 && link.current) { pwSent.current++; link.current.send('pw', { id, pw: myPwRef.current }); }
    const mineBon = p.phase === 'reveal' && p.bon ? p.bon[id] : null;
    if (mineBon && shownPrize.current !== p.qi + ':' + mineBon[0]) { shownPrize.current = p.qi + ':' + mineBon[0]; setTimeout(() => { sfx.good(); if (mineBon[1] >= 300) confetti(90); }, p.bonus === 'spin' ? 2600 : 500); }
    setSt(p);
  };
  const join = async () => {
    const pn = pin.replace(/\D/g, ''); const nm = clean(name);
    if (pn.length !== 6) { setErr('The room number has 6 numbers.'); return; } if (!nm) { setErr('Type your name.'); return; }
    setErr(''); if (!embed) store.set('lq.name', nm); setStatus('connecting');
    const r = await openChannel(pn, onMsg); if (typeof r === 'string') { setStatus('error'); setErr(r); return; }
    link.current = r; got.current = 0; const started = now();
    const send = () => r.send('join', { id, name: nm });
    send(); joinTimer.current = setInterval(() => {
      if (statusRef.current === 'in') { clearInterval(joinTimer.current); return; }
      if (now() - started > 8000 && !got.current) { clearInterval(joinTimer.current); setStatus('notfound'); r.close(); link.current = null; return; }
      send();
    }, 2000) as any;
  };
  const statusRef = useRef(status); statusRef.current = status;
  const answer = (c: number) => {
    if (!st || st.phase !== 'question' || mine?.qi === st.qi) return;
    setMine({ qi: st.qi, c }); link.current?.send('answer', { id, qi: st.qi, c });
    setTimeout(() => { if (link.current && !(stRef.current?.ans || []).includes(id) && stRef.current?.phase === 'question') link.current.send('answer', { id, qi: st.qi, c }); }, 2500);
  };
  const stRef = useRef(st); stRef.current = st;
  const myPwRef = useRef(''); myPwRef.current = myPw;
  const choosePw = (w: string) => { setMyPw(w); myPwRef.current = w; pwSent.current = 1; link.current?.send('pw', { id, pw: w }); };
  const later = (ev: string, payload: any, stage: string) => setTimeout(() => { const b = (stRef.current?.bon || {})[id]; if (link.current && stRef.current?.phase === 'reveal' && stRef.current?.qi === payload.qi && (!b || b[3] === stage)) link.current.send(ev, payload); }, 2500);
  const target = (victim: string) => { if (!st) return; const pl = { id, qi: st.qi, victim }; link.current?.send('target', pl); later('target', pl, 'choose'); };
  const guess = (g: string) => { if (!st) return; const pl = { id, qi: st.qi, g }; link.current?.send('guess', pl); later('guess', pl, 'guess'); };
  const askHint = () => {
    if (!st || st.phase !== 'question' || (hint && hint.qi === st.qi)) return; const qi = st.qi;
    setHint({ qi, ja: null }); link.current?.send('hint', { id, qi });
    setTimeout(() => { if (link.current && stRef.current?.qi === qi) setHint(h => { if (h && h.qi === qi && h.ja === null) link.current.send('hint', { id, qi }); return h; }); }, 2500);
  };
  const choose = (i: number) => {
    if (!st || st.phase !== 'reveal' || (pick && pick.qi === st.qi)) return; const qi = st.qi;
    setPick({ qi, i }); link.current?.send('bonus', { id, qi, pick: i });
    setTimeout(() => { if (link.current && stRef.current?.phase === 'reveal' && stRef.current?.qi === qi && !(stRef.current?.bon || {})[id]) link.current.send('bonus', { id, qi, pick: i }); }, 2500);
  };
  const leave = () => { try { link.current?.send('leave', { id }); link.current?.close(); } catch { /* ignore */ } link.current = null; clearInterval(joinTimer.current); onClose(); };
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 250); return () => { clearInterval(t); clearInterval(joinTimer.current); try { link.current?.close(); } catch { /* ignore */ } }; }, []);
  useEffect(() => { if (embed) return undefined; document.documentElement.classList.add('lq-open'); return () => document.documentElement.classList.remove('lq-open'); }, []);
  useEffect(() => { if (!presetPin) return undefined; const t = setTimeout(() => { void join(); }, 400); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const p = st; const res = p?.res?.[id]; const quiet = got.current && now() - got.current > 9000;
  const left = p && p.phase === 'question' ? Math.max(0, (p.left || 0) - (now() - gotAt.current)) : 0;
  const answered = p && mine && mine.qi === p.qi;
  return (
    <div className={'lq lq-over' + (embed ? ' lq-embed' : '')} role={embed ? 'region' : 'dialog'} aria-modal={embed ? undefined : true} aria-label="Live quiz">
      <div className="lq-overtop"><b>🏆 Live Quiz</b>{status === 'in' && <span>{clean(name)}</span>}<button className="u-btn" onClick={leave}>✕ Exit</button></div>
      <div className="lq-overbody">
        {(status === 'form' || status === 'notfound' || status === 'error' || status === 'kicked' || status === 'closed') && (
          <div className="lq-card lq-form">
            {status === 'notfound' && <p className="u-msg">No quiz with this number. Look at the TV and try again. <span lang="ja">番号をもう一度見てね。</span></p>}
            {status === 'kicked' && <p className="u-msg">The teacher removed you from this quiz. Ask the teacher.</p>}
            {status === 'closed' && <p className="u-msg">The quiz has finished. Thank you for playing! <span lang="ja">おつかれさま！</span></p>}
            <label>Room number <span lang="ja" className="u-small">テレビの番号</span><input inputMode="numeric" autoComplete="off" maxLength={7} value={pin} onChange={e => setPin(e.target.value.replace(/[^\d ]/g, ''))} placeholder="123 456" className="lq-pinin" /></label>
            <label>Your name <span lang="ja" className="u-small">なまえ（英語で）</span><input value={name} maxLength={14} onChange={e => setName(e.target.value)} placeholder="Ken" autoComplete="off" /></label>
            {err && <p className="u-msg">⚠️ {err}</p>}
            <button className="u-btn u-main lq-big" onClick={join}>▶ Join</button>
          </div>
        )}
        {status === 'connecting' && <div className="lq-card u-center"><div className="lq-spin">📡</div><p>Joining room {pin}… <span lang="ja">参加中…</span></p></div>}
        {status === 'in' && p && (
          <>
            {quiet && <p className="u-msg">Waiting for the TV… <span lang="ja">テレビを待っています</span></p>}
            {alert && <p className="lq-alert" role="alert">{alert}</p>}
            {p.mode === 'hack' && !myPw && (p.phase === 'lobby' || p.phase === 'reveal') && <div className="lq-card u-center lq-pwpick"><h2>🔐 Pick your secret password</h2><p>Don’t tell anyone! Classmates will try to guess it.</p><p lang="ja" className="u-small">ひみつのパスワードを選ぼう。だれにも言わないでね！</p><div className="lq-pwbtns">{pwChoices.map(w => <button key={w} className="u-btn" onClick={() => choosePw(w)}>{w}</button>)}</div></div>}
            {p.mode === 'hack' && myPw && p.phase === 'lobby' && <p className="lq-mypw">🔐 Your password: <b>{myPw}</b> (secret!)</p>}
            {p.phase === 'lobby' && <div className="lq-card u-center"><div className="lq-bigemoji">✅</div><h2>You’re in, {clean(name)}!</h2><p>Look at the TV. The quiz starts soon. <span lang="ja">テレビを見てね！</span></p><p className="u-small">👥 {p.ids.length} players</p></div>}
            {p.phase === 'question' && p.q && (answered
              ? <div className="lq-card u-center"><div className="lq-bigemoji" style={{ color: COLORS[mine!.c] }}>{SHAPES[mine!.c]}</div><h2>Answer sent!</h2><p>Look at the TV. <span lang="ja">テレビを見てね</span></p><p className="u-small">⏱️ {Math.ceil(left / 1000)}</p></div>
              : <div className="lq-ans">
                  <p className="lq-anstop"><b>Question {p.qi + 1} / {p.total}</b><span>⏱️ {Math.ceil(left / 1000)}</span></p>
                  <p className="lq-mini">{p.q.p}</p>
                  {p.q.j && (hint && hint.qi === p.qi
                    ? <p className="lq-hintja" lang="ja">💡 {hint.ja === null ? '…' : hint.ja} <span className="u-small">(−100)</span></p>
                    : <button className="u-btn lq-hintbtn" onClick={askHint}>💡 Japanese hint <span className="u-small">(−100 points)</span></button>)}
                  <div className="lq-btns">{p.q.o.map((o: string, i: number) => <button key={i} className="lq-abtn" style={{ background: COLORS[i] }} onClick={() => answer(i)} disabled={left <= 0}><span className="lq-shape">{SHAPES[i]}</span><span>{o}</span></button>)}</div>
                </div>)}
            {p.phase === 'reveal' && <div className={'lq-card u-center lq-res ' + (res && res[0] ? 'good' : 'bad')}><div className="lq-bigemoji">{res && res[0] ? '🎉' : mine?.qi === p.qi ? '😅' : '⏰'}</div>
              <h2>{res && res[0] ? (p.mode && p.mode !== 'classic' ? 'Correct!' : 'Correct! +' + res[1]) : mine?.qi === p.qi ? 'Not this time' : 'Time’s up!'}</h2>
              <p>Answer: <b>{p.q?.o[p.a]}</b></p>{res && res[4] && <p className="u-small">💡 Hint used: −100</p>}
              {res && res[0] && (!p.mode || p.mode === 'classic') && p.bonus && p.bonus !== 'off' && <BonusGame mode={p.bonus} prize={p.bon ? p.bon[id] : null} picked={pick && pick.qi === p.qi ? pick.i : -1} onPick={choose} />}
              {res && res[0] && p.mode === 'treasure' && <ChestGame b={p.bon ? p.bon[id] : null} picked={pick && pick.qi === p.qi ? pick.i : -1} onPick={choose} others={(p.glist || []).filter((g: any[]) => g[0] !== id)} onTarget={target} />}
              {res && res[0] && p.mode === 'hack' && <HackGame b={p.bon ? p.bon[id] : null} picked={pick && pick.qi === p.qi ? pick.i : -1} onPick={choose} others={(p.glist || []).filter((g: any[]) => g[0] !== id)} onTarget={target} onGuess={guess} />}
              {res && res[0] && p.mode === 'lava' && <StackGame b={p.bon ? p.bon[id] : null} picked={pick && pick.qi === p.qi ? pick.i : -1} onDrop={choose} />}
              {p.mode === 'lava' && typeof p.tower === 'number' && <p className="u-small">🧱 Class tower {p.tower} · 🌋 lava {p.lava} · {'❤️'.repeat(Math.max(0, p.lives || 0))}</p>}
              {res && <p className="lq-rank">{p.mode === 'treasure' ? '💰' : p.mode === 'hack' ? '🪙' : '⭐'} {res[2]} {p.mode === 'treasure' ? 'gold' : p.mode === 'hack' ? 'coins' : 'points'} · #{res[3]}</p>}</div>}
            {p.phase === 'final' && <div className="lq-card u-center"><div className="lq-bigemoji">{res && res[2] > 0 && res[3] <= 3 ? ['🥇', '🥈', '🥉'][res[3] - 1] : '🏁'}</div><h2>{res ? 'You are #' + res[3] + '!' : 'Finished!'}</h2>{res && <p className="lq-rank">{p.mode === 'treasure' ? '💰' : p.mode === 'hack' ? '🪙' : '⭐'} {res[2]} {p.mode === 'treasure' ? 'gold' : p.mode === 'hack' ? 'coins' : 'points'}</p>}{p.mode === 'lava' && <p className="lq-rank">{(p.lives || 0) > 0 ? '🎉 Your class escaped the lava!' : '🌋 The lava won. Next time!'}</p>}<p>Great job! <span lang="ja">よくがんばったね！</span></p></div>}
          </>
        )}
        {status === 'in' && !p && <div className="lq-card u-center"><div className="lq-spin">📡</div><p>Joined. Waiting for the TV…</p></div>}
      </div>
    </div>
  );
}


/** 💰 Treasure Thief: pick a chest; 🦝/🔀 then choose a classmate */
function ChestGame({ b, picked, onPick, others, onTarget }: { b: any[] | null; picked: number; onPick: (i: number) => void; others: any[][]; onTarget: (id: string) => void }) {
  if (b && b[3] === 'choose') return (
    <div className="lq-bonus"><p className="lq-btitle">{b[4] === 'swap' ? '🔀 Swap gold with…' : '🦝 Take gold from…'}</p>
      <div className="lq-plist">{others.filter(g => b[4] === 'swap' || g[2] > 0).slice(0, 12).map(g => <button key={g[0]} className="u-btn" onClick={() => onTarget(g[0])}>{g[1]} <span>💰 {g[2]}</span></button>)}</div></div>);
  return (
    <div className="lq-bonus">
      <p className="lq-btitle">{picked < 0 ? '💰 Pick a chest!' : b && b[3] === 'done' ? b[0] : '…'}</p>
      <div className="lq-boxes">{[0, 1, 2].map(i => (
        <button key={i} className={'lq-box lq-chest' + (picked === i ? (b && b[3] === 'done' ? ' open' : ' shake') : picked >= 0 ? ' dim' : '')} disabled={picked >= 0} onClick={() => onPick(i)} aria-label={'Chest ' + (i + 1)}>
          {picked === i && b && b[3] === 'done' ? <b>{b[4] === 'gold' || b[4] === 'x2' ? '💰' : b[4] === 'lose' ? '😢' : b[4] === 'none' ? '💨' : b[4] === 'steal' ? '🦝' : '🔀'}</b> : '🧰'}
        </button>))}</div>
    </div>);
}
/** 💻 Code Breakers: mine or hack; hacking = pick a classmate, then guess their password */
function HackGame({ b, picked, onPick, others, onTarget, onGuess }: { b: any[] | null; picked: number; onPick: (i: number) => void; others: any[][]; onTarget: (id: string) => void; onGuess: (g: string) => void }) {
  if (!b && picked < 0) return (
    <div className="lq-bonus"><p className="lq-btitle">What will you do?</p>
      <div className="lq-hackbtns"><button className="u-btn u-main" onClick={() => onPick(0)}>⛏️ Mine coins<span className="u-small"> safe</span></button><button className="u-btn lq-hackb" onClick={() => onPick(1)}>💻 Hack someone<span className="u-small"> risky!</span></button></div></div>);
  if (b && b[3] === 'choose') return (
    <div className="lq-bonus"><p className="lq-btitle">💻 Who will you hack?</p>
      <div className="lq-plist">{others.filter(g => g[2] > 0).slice(0, 12).map(g => <button key={g[0]} className="u-btn" onClick={() => onTarget(g[0])}>{g[1]} <span>🪙 {g[2]}</span></button>)}</div></div>);
  if (b && b[3] === 'guess') return (
    <div className="lq-bonus lq-term"><p className="lq-btitle">💻 Guess {b[6]}’s password</p>
      <div className="lq-pwbtns">{(b[5] || []).map((w: string) => <button key={w} className="u-btn" onClick={() => onGuess(w)}>{w}</button>)}</div></div>);
  return <div className="lq-bonus"><p className="lq-prize">{b && b[3] === 'done' ? b[0] : '…'}</p></div>;
}
/** 🌋 Lava Tower: a block swings; tap Drop when it is over the tower (middle = 3 blocks) */
function StackGame({ b, picked, onDrop }: { b: any[] | null; picked: number; onDrop: (q: number) => void }) {
  const [x, setX] = useState(0); const pos = useRef(0);
  useEffect(() => { if (picked >= 0) return; let raf = 0; const t0 = performance.now(); const f = (t: number) => { pos.current = Math.sin((t - t0) / 380); setX(pos.current); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [picked]);
  const drop = () => { const d = Math.abs(pos.current); onDrop(d < 0.16 ? 3 : d < 0.42 ? 2 : 1); };
  return (
    <div className="lq-bonus">
      <p className="lq-btitle">{picked < 0 ? '🧱 Drop your block on the tower!' : b && b[3] === 'done' ? (b[2] === 3 ? '🎯 Perfect! ' : b[2] === 2 ? '👍 Good! ' : '🙂 OK! ') + b[0] : '…'}</p>
      <div className="lq-stack"><span className="lq-swing" style={{ left: (50 + x * 38) + '%', opacity: picked >= 0 ? 0 : 1 }}>🧱</span><i className="lq-target" /><span className="lq-tow">🧱<br />🧱</span></div>
      {picked < 0 && <button className="u-btn u-main lq-big" onClick={drop}>⬇️ Drop!</button>}
    </div>);
}

const WHEEL = ['+100', '+200', '+300', '+500', '×2'];
/** 🎁 / 🎡 bonus after a right answer. The TV draws the prize; this only shows it. */
function BonusGame({ mode, prize, picked, onPick }: { mode: string; prize: [string, number, number] | null; picked: number; onPick: (i: number) => void }) {
  const [show, setShow] = useState(false);
  useEffect(() => { if (!prize) { setShow(false); return; } const t = setTimeout(() => setShow(true), mode === 'spin' ? 2500 : 450); return () => clearTimeout(t); }, [prize ? prize[0] : '', mode]);
  if (mode === 'spin') {
    const seg = prize ? Math.max(0, WHEEL.indexOf(prize[0])) : 0; const turn = prize ? 1800 + (360 - (seg * 72 + 36)) : 0;
    return (
      <div className="lq-bonus">
        <p className="lq-btitle">🎡 Bonus spin!</p>
        <div className="lq-wheelwrap"><span className="lq-pointer">▼</span>
          <div className={'lq-wheel' + (picked >= 0 && !prize ? ' spinning' : '')} style={prize ? { transform: 'rotate(' + turn + 'deg)' } : undefined}>
            {WHEEL.map((w, i) => <span key={w} style={{ transform: 'rotate(' + (i * 72 + 36) + 'deg) translateY(calc(var(--r) * -0.62))' }}>{w}</span>)}</div></div>
        {picked < 0 ? <button className="u-btn u-main lq-big" onClick={() => onPick(0)}>🎡 Spin!</button>
          : show && prize ? <p className="lq-prize">{prize[0] === '×2' ? '×2! +' + prize[1] : prize[0] + '!'}</p> : <p className="lq-btitle">…</p>}
      </div>
    );
  }
  return (
    <div className="lq-bonus">
      <p className="lq-btitle">{picked < 0 ? '🎁 Pick a treasure box!' : show && prize ? '🎉 You got it!' : '…'}</p>
      <div className="lq-boxes">{[0, 1, 2].map(i => (
        <button key={i} className={'lq-box' + (picked === i ? (show && prize ? ' open' : ' shake') : picked >= 0 ? ' dim' : '')} disabled={picked >= 0} onClick={() => onPick(i)} aria-label={'Box ' + (i + 1)}>
          {picked === i && show && prize ? <b>{prize[0] === '×2' ? '×2 +' + prize[1] : prize[0]}</b> : '🎁'}
        </button>))}</div>
    </div>
  );
}

const CSS = `
.lq-hostdemo{ display:grid; grid-template-columns:minmax(0,1fr); gap:.8rem; }
@media (min-width:1000px){ .lq-hostdemo{ grid-template-columns:minmax(0,1fr) 380px; align-items:start; } .lq-hostdemo .lq-demobar{ grid-column:1 / -1; } }
.lq-demobar{ display:flex; flex-wrap:wrap; gap:.5rem; align-items:center; justify-content:center; background:#7C3AED; color:#fff; border-radius:14px; padding:.35rem .7rem; }
.lq-demobar .u-btn, .lq-demonote .u-btn{ color:var(--u-ink); }
.lq-demob{ background:#EDE4FF!important; color:#3B1A86!important; }
.lq-demonote{ background:#EDE4FF; color:#3B1A86; border-radius:12px; padding:.5rem .8rem; }
.lq-demotab{ position:sticky; top:.5rem; }
.lq-over.lq-embed{ position:relative; inset:auto; z-index:auto; height:min(78vh,640px); border:6px solid #16203F; border-radius:26px; overflow:hidden; max-width:380px; margin:0 auto; }
.lq-over.lq-embed .lq-overbody{ overflow:auto; min-height:0; flex:1; justify-content:flex-start; }
.lq-over.lq-embed .lq-abtn{ font-size:1.05rem!important; min-height:0!important; padding:.6rem .4rem!important; }
.lq-over.lq-embed .lq-overtop .u-btn{ display:none; }
.lq-joinbar{ margin:.6rem 0; }
.lq-joinbtn{ width:100%; font-size:1.15rem!important; padding:.8rem 1rem!important; background:linear-gradient(90deg,#FFC83D,#FF8A3D)!important; color:#16203F!important; }
.lq-joinbtn .u-small{ margin-left:.4rem; opacity:.85; }
.lq .lq-card{ box-sizing:border-box; width:100%; background:var(--u-card); color:var(--u-ink); border:4px solid var(--u-line); border-radius:22px; box-shadow:0 6px 0 var(--u-shade); padding:1.2rem; margin:.6rem auto; max-width:900px; }
.lq label{ font-weight:800; display:inline-flex; gap:.4rem; align-items:center; margin:.3rem .6rem; }
.lq select{ font:inherit; padding:.3rem .5rem; border:3px solid var(--u-line); border-radius:10px; background:var(--u-card); color:var(--u-ink); }
.lq .lq-big{ font-size:1.3rem!important; padding:.8rem 1.4rem!important; }
.lq .lq-join{ font-size:1.3rem; margin:.2rem 0; }
.lq .lq-pin{ font-family:var(--u-display); font-size:clamp(3rem,12vw,7rem); letter-spacing:.08em; line-height:1.1; margin:.3rem 0; }
.lq .lq-count{ font-weight:800; font-size:1.2rem; }
.lq .lq-chips{ display:flex; flex-wrap:wrap; gap:.4rem; justify-content:center; margin:.6rem 0 1rem; }
.lq .lq-chip{ background:var(--u-soft); border:3px solid var(--u-line); border-radius:999px; padding:.25rem .3rem .25rem .8rem; font-weight:800; display:inline-flex; gap:.3rem; align-items:center; animation:lq-pop .3s ease-out; }
.lq .lq-chip button{ all:unset; cursor:pointer; padding:0 .35rem; border-radius:50%; opacity:.6; } .lq .lq-chip button:hover{ opacity:1; }
@keyframes lq-pop{ from{ transform:scale(.4); opacity:0 } to{ transform:none; opacity:1 } }
.lq .lq-play{ max-width:1100px; margin:0 auto; text-align:center; }
.lq .lq-top{ display:flex; flex-wrap:wrap; gap:.6rem 1.2rem; justify-content:space-between; align-items:center; font-weight:800; font-size:1.1rem; }
.lq .lq-timer{ font-size:1.6rem; font-family:var(--u-display); }
.lq .lq-pinsm{ opacity:.7; }
.lq .lq-bar{ height:12px; border-radius:99px; background:var(--u-soft); border:2px solid var(--u-line); overflow:hidden; margin:.4rem 0; } .lq .lq-bar i{ display:block; height:100%; background:#FFC83D; transition:width .25s linear; }
.lq .lq-pic{ font-size:clamp(3rem,9vw,5rem); line-height:1.1; }
.lq .lq-q{ font-family:var(--u-display); font-size:clamp(1.6rem,4.4vw,2.8rem); margin:.4rem 0 .2rem; }
.lq .lq-ja{ opacity:.8; margin:0 0 .6rem; }
.lq .lq-opts{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.7rem; margin:.6rem 0; }
.lq .lq-opt{ color:#fff; border-radius:16px; padding:1rem; font-weight:800; font-size:clamp(1.2rem,3vw,1.9rem); display:flex; align-items:center; gap:.8rem; text-align:left; border:4px solid rgba(0,0,0,.25); box-shadow:0 5px 0 rgba(0,0,0,.25); transition:opacity .3s, transform .3s; }
.lq .lq-opt.dim{ opacity:.35; } .lq .lq-opt.ok{ transform:scale(1.03); outline:5px solid #fff; outline-offset:-9px; }
.lq .lq-shape{ font-size:1.4em; line-height:1; flex:none; } .lq .lq-otext{ flex:1; } .lq .lq-n{ font-size:1.2em; }
.lq .lq-board{ max-width:560px; margin:.6rem auto; text-align:left; } .lq .lq-board h3{ text-align:center; margin:.2rem 0; }
.lq .lq-board ol{ margin:0; padding-left:1.6rem; } .lq .lq-board li{ font-size:1.25rem; padding:.2rem 0; } .lq .lq-board li span{ float:right; font-weight:800; } .lq .lq-board li i{ color:#2E9E5B; font-style:normal; margin-left:.3rem; }
.lq .lq-podium{ display:flex; gap:.6rem; align-items:flex-end; justify-content:center; margin:1rem 0; }
.lq .lq-step{ width:min(30%,180px); border:4px solid var(--u-line); border-radius:16px 16px 0 0; background:var(--u-soft); padding:.6rem .3rem; display:flex; flex-direction:column; gap:.2rem; font-weight:800; animation:lq-rise .8s ease-out both; }
.lq .lq-step b{ font-size:1.3rem; word-break:break-word; } .lq .lq-step div{ font-size:2.4rem; }
.lq .lq-step.s1{ min-height:220px; background:#FFE9A8; animation-delay:.9s; } .lq .lq-step.s2{ min-height:170px; animation-delay:.5s; } .lq .lq-step.s3{ min-height:130px; animation-delay:.2s; } .lq .lq-step.empty{ visibility:hidden; }
@keyframes lq-rise{ from{ transform:translateY(60px); opacity:0 } to{ transform:none; opacity:1 } }
.lq .lq-all{ columns:2; text-align:left; max-width:520px; margin:.4rem auto 1rem; font-weight:700; } .lq .lq-all li{ break-inside:avoid; }
html.lq-open body{ overflow:hidden; }
.lq-over{ position:fixed; inset:0; z-index:60; background:var(--u-paper); color:var(--u-ink); display:flex; flex-direction:column; padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px); font-family:var(--u-body); }
.lq-over .lq-overtop{ display:flex; gap:.6rem; align-items:center; justify-content:space-between; padding:.5rem .8rem; background:var(--u-card); border-bottom:3px solid var(--u-line); }
.lq-over .lq-overtop .u-btn{ color:var(--u-ink); }
.lq-over .lq-overbody{ flex:1; overflow:auto; padding:.6rem; display:flex; flex-direction:column; justify-content:center; }
.lq-over .lq-form{ max-width:460px; width:100%; } .lq-over .lq-form label{ display:block; margin:.6rem 0; }
.lq-over input{ display:block; width:100%; box-sizing:border-box; margin-top:.25rem; font:inherit; font-weight:800; font-size:1.3rem; padding:.6rem .7rem; border:3px solid var(--u-line); border-radius:14px; background:var(--u-card); color:var(--u-ink); }
.lq-over .lq-pinin{ font-size:2rem; letter-spacing:.15em; text-align:center; }
.lq-over .lq-big{ width:100%; margin-top:.4rem; }
.lq-over .lq-bigemoji{ font-size:5rem; line-height:1.1; }
.lq-over .lq-spin{ font-size:3rem; animation:lq-pulse 1s ease-in-out infinite alternate; } @keyframes lq-pulse{ to{ transform:scale(1.25); } }
.lq-over .lq-ans{ display:flex; flex-direction:column; height:100%; gap:.5rem; }
.lq-over .lq-anstop{ display:flex; justify-content:space-between; font-size:1.3rem; margin:0; } .lq-over .lq-mini{ text-align:center; font-weight:800; font-size:1.15rem; margin:0; }
.lq-over .lq-btns{ flex:1; display:grid; grid-template-columns:1fr 1fr; gap:.6rem; min-height:260px; }
.lq-over .lq-abtn{ all:unset; box-sizing:border-box; cursor:pointer; color:#fff; border-radius:18px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.3rem; padding:.6rem; font-weight:800; font-size:clamp(1.35rem,6vw,2.2rem); line-height:1.2; word-break:break-word; text-align:center; border:4px solid rgba(0,0,0,.25); box-shadow:0 6px 0 rgba(0,0,0,.25); -webkit-tap-highlight-color:transparent; }
.lq-over .lq-abtn:active{ transform:translateY(3px); box-shadow:0 3px 0 rgba(0,0,0,.25); } .lq-over .lq-abtn .lq-shape{ font-size:2.4rem; }
.lq-over .lq-abtn:disabled{ opacity:.5; }
.lq .lq-opts1{ flex-wrap:wrap; justify-content:center; } .lq .lq-check{ display:flex; justify-content:center; font-weight:700; margin-top:.3rem; } .lq .lq-check input{ width:auto; margin:0 .4rem 0 0; }
.lq .lq-pick{ border:3px solid var(--u-line); border-radius:16px; padding:.6rem .8rem; margin:.6rem 0; background:var(--u-soft); }
.lq .lq-pickhead{ display:flex; flex-wrap:wrap; gap:.5rem; align-items:center; } .lq .lq-pickbtns{ margin-left:auto; display:flex; gap:.4rem; } .lq .lq-pickbtns .u-btn{ color:var(--u-ink); }
.lq .lq-toughn{ background:#FFF0B8; color:#6B4A00; border-radius:99px; padding:.1rem .6rem; font-weight:800; }
.lq .lq-qlist{ list-style:none; padding:0; margin:.4rem 0 0; max-height:min(52vh,560px); overflow:auto; }
.lq .lq-qlist li{ display:flex; gap:.6rem; align-items:flex-start; padding:.45rem .2rem; border-bottom:2px solid var(--u-card); }
.lq .lq-qlist li.tough{ background:rgba(255,200,61,.18); } .lq .lq-qn{ font-weight:800; min-width:1.6rem; text-align:right; opacity:.7; }
.lq .lq-qbody{ flex:1; min-width:0; } .lq .lq-tip{ color:#8A5A00; font-weight:800; font-size:.85rem; }
.lq .lq-qact{ display:flex; gap:.3rem; flex:none; } .lq .lq-qact .u-btn{ padding:.25rem .55rem; color:var(--u-ink); }
.lq .lq-race{ max-width:760px; margin:.6rem auto; } .lq .lq-race h3{ text-align:center; margin:.2rem 0; }
.lq .lq-lane{ display:flex; align-items:center; gap:.6rem; margin:.25rem 0; }
.lq .lq-lname{ width:9rem; text-align:right; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .lq .lq-lname em{ font-style:normal; opacity:.6; }
.lq .lq-track{ flex:1; position:relative; height:2.2rem; background:repeating-linear-gradient(90deg,var(--u-soft) 0 18px,transparent 18px 24px); border:2px solid var(--u-line); border-radius:99px; }
.lq .lq-rocket{ position:absolute; top:50%; transform:translateY(-50%); font-size:1.6rem; transition:left 1.2s cubic-bezier(.2,.8,.2,1); white-space:nowrap; }
.lq .lq-bx{ font-size:.8rem; background:#FFC83D; color:#16203F; border-radius:99px; padding:0 .35rem; margin-left:.2rem; vertical-align:middle; animation:lq-pop .3s; }
.lq .lq-lscore{ width:4rem; font-weight:800; } .lq .lq-bxi{ color:#B7791F!important; }
.lq-over .lq-hintbtn{ align-self:center; color:var(--u-ink); font-size:1rem!important; }
.lq-over .lq-hintja{ text-align:center; font-weight:800; font-size:1.2rem; margin:0; background:#FFF0B8; color:#16203F; border-radius:12px; padding:.3rem .6rem; }
.lq-over .lq-bonus{ margin:.6rem 0; } .lq-over .lq-btitle{ font-weight:800; font-size:1.3rem; }
.lq-over .lq-boxes{ display:flex; gap:.7rem; justify-content:center; }
.lq-over .lq-box{ all:unset; box-sizing:border-box; cursor:pointer; width:min(28vw,120px); height:min(28vw,120px); font-size:3.2rem; display:grid; place-items:center; border-radius:18px; background:#FFE9A8; border:4px solid var(--u-line); box-shadow:0 5px 0 var(--u-shade); -webkit-tap-highlight-color:transparent; }
.lq-over .lq-box.dim{ opacity:.35; } .lq-over .lq-box.shake{ animation:lq-shake .35s infinite; } .lq-over .lq-box.open{ background:#D4F5DD; animation:lq-pop .4s; } .lq-over .lq-box b{ font-size:1.6rem; }
@keyframes lq-shake{ 0%,100%{ transform:rotate(0) } 25%{ transform:rotate(-8deg) } 75%{ transform:rotate(8deg) } }
.lq-over .lq-wheelwrap{ position:relative; width:min(62vw,240px); height:min(62vw,240px); margin:.4rem auto; --r:min(31vw,120px); }
.lq-over .lq-pointer{ position:absolute; top:-.9rem; left:50%; transform:translateX(-50%); font-size:1.6rem; z-index:2; color:var(--u-ink); }
.lq-over .lq-wheel{ width:100%; height:100%; border-radius:50%; border:5px solid var(--u-line); position:relative; transition:transform 2.4s cubic-bezier(.15,.9,.2,1);
  background:conic-gradient(#E5484D 0 72deg,#1F6FEB 72deg 144deg,#D4A017 144deg 216deg,#2E9E5B 216deg 288deg,#8E4EC6 288deg 360deg); }
.lq-over .lq-wheel.spinning{ animation:lq-spin .6s linear infinite; transition:none; } @keyframes lq-spin{ to{ transform:rotate(360deg) } }
.lq-over .lq-wheel span{ position:absolute; left:50%; top:50%; width:3.4rem; margin:-.7rem 0 0 -1.7rem; text-align:center; color:#fff; font-weight:800; font-size:1.05rem; transform-origin:50% 50%; text-shadow:0 1px 2px rgba(0,0,0,.5); }
.lq-over .lq-prize{ font-family:var(--u-display); font-size:2.2rem; margin:.2rem 0; animation:lq-pop .4s; }
.lq .lq-modes{ display:grid; grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); gap:.5rem; margin:.6rem 0; }
.lq .lq-mode{ all:unset; box-sizing:border-box; cursor:pointer; border:3px solid var(--u-line); border-radius:16px; padding:.6rem .7rem; background:var(--u-card); color:var(--u-ink); display:flex; flex-direction:column; gap:.2rem; box-shadow:0 4px 0 var(--u-shade); }
.lq .lq-mode b{ font-size:1.1rem; } .lq .lq-mode span{ font-size:.85rem; opacity:.85; } .lq .lq-mode.on{ background:#FFE9A8; color:#16203F; outline:3px solid #D4A017; } .lq .lq-mode:focus-visible{ outline:3px solid var(--u-ink); }
.lq .lq-modename{ font-family:var(--u-display); font-size:1.6rem; margin:0; }
.lq .lq-gold{ display:flex; flex-wrap:wrap; gap:1rem; justify-content:center; align-items:flex-start; } .lq .lq-gold .lq-board{ min-width:300px; margin:.4rem 0; }
.lq .lq-feed{ list-style:none; padding:.5rem .8rem; margin:.4rem 0; border:3px solid var(--u-line); border-radius:14px; background:var(--u-soft); max-width:380px; text-align:left; font-weight:700; }
.lq .lq-feed li{ padding:.15rem 0; animation:lq-pop .3s; }
.lq .lq-lavab{ display:flex; gap:1.2rem; justify-content:center; align-items:flex-end; flex-wrap:wrap; margin:.5rem auto; }
.lq .lq-tower{ position:relative; width:110px; border-bottom:4px solid var(--u-line); background:linear-gradient(#DCEBFF,#FFF3E0); border-radius:12px 12px 0 0; overflow:hidden; }
.lq .lq-tower i{ position:absolute; width:96px; border-radius:4px; border:2px solid rgba(0,0,0,.25); box-sizing:border-box; animation:lq-drop .35s ease-out; }
@keyframes lq-drop{ from{ transform:translateY(-40px); opacity:0; } to{ transform:none; opacity:1; } }
.lq .lq-lava{ position:absolute; left:0; right:0; bottom:0; background:linear-gradient(#FF8A3D,#E5484D 60%,#9B1C1C); opacity:.9; transition:height 1.2s ease-in-out; box-shadow:0 -6px 14px rgba(255,120,40,.7); }
.lq .lq-climber{ position:absolute; left:50%; transform:translateX(-50%); font-size:1.5rem; transition:bottom .6s; }
.lq .lq-lavainfo{ text-align:left; } .lq .lq-big2{ font-family:var(--u-display); font-size:2rem; margin:0; } .lq .lq-big2 span{ font-size:1rem; opacity:.6; }
.lq .lq-mini2{ list-style:none; padding:0; margin:.2rem 0; font-weight:700; }
.lq .lq-lavaend.win{ color:#14532D; } .lq .lq-lavaend.lose{ color:#9B1C1C; }
.lq-over .lq-alert{ background:#FFD6D6; color:#8A1C1C; border:3px solid #8A1C1C; border-radius:14px; padding:.5rem .7rem; font-weight:800; text-align:center; animation:lq-pop .3s; margin:.3rem 0; }
.lq-over .lq-pwbtns{ display:flex; flex-wrap:wrap; gap:.5rem; justify-content:center; } .lq-over .lq-pwbtns .u-btn{ font-size:1.2rem!important; padding:.6rem .9rem!important; color:var(--u-ink); }
.lq-over .lq-mypw{ text-align:center; font-size:1.1rem; margin:.2rem 0; }
.lq-over .lq-plist{ display:grid; grid-template-columns:1fr 1fr; gap:.4rem; } .lq-over .lq-plist .u-btn{ color:var(--u-ink); display:flex; flex-direction:column; padding:.5rem!important; } .lq-over .lq-plist span{ font-size:.85rem; opacity:.8; }
.lq-over .lq-hackbtns{ display:grid; grid-template-columns:1fr 1fr; gap:.5rem; } .lq-over .lq-hackbtns .u-btn{ display:flex; flex-direction:column; padding:.8rem .5rem!important; font-size:1.15rem!important; }
.lq-over .lq-hackb{ background:#16203F!important; color:#7CFFB2!important; }
.lq-over .lq-term{ background:#0B1220; color:#7CFFB2; border-radius:14px; padding:.5rem; font-family:ui-monospace,Menlo,monospace; }
.lq-over .lq-chest{ background:#F3D9A4; }
.lq-over .lq-stack{ position:relative; height:150px; margin:.3rem auto; max-width:320px; border-bottom:4px solid var(--u-line); }
.lq-over .lq-swing{ position:absolute; top:6px; transform:translateX(-50%); font-size:2.6rem; }
.lq-over .lq-target{ position:absolute; left:50%; top:0; bottom:0; width:2px; background:repeating-linear-gradient(var(--u-line) 0 6px,transparent 6px 12px); opacity:.4; }
.lq-over .lq-tow{ position:absolute; left:50%; bottom:0; transform:translateX(-50%); font-size:2.2rem; line-height:.9; text-align:center; }
.lq-over .lq-res.good{ border-color:#2E9E5B; } .lq-over .lq-res.bad{ border-color:#E5484D; }
.lq-over .lq-rank{ font-size:1.5rem; font-weight:800; }
.lq-over .lq-card h2{ font-size:clamp(1.6rem,7vw,2.4rem); margin:.3rem 0; } .lq-over .lq-card p{ font-size:1.15rem; }
.lq .lq-board em{ font-style:normal; opacity:.6; margin-right:.2rem; } .lq .lq-board ol, .lq .lq-all{ list-style:none; padding-left:0; }
`;
