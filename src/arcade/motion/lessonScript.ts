// @ts-nocheck -- built on chess.ts (also ts-nocheck); every lesson is compiled and checked in lessonScript.test.ts + lessons.test.ts
/* 🎭 Chess Lesson Theatre: the lesson script and its ONE timeline (Nov 2026).
   A lesson is a list of events (say this, light these squares, play this move, ask the student…). compile() plays the
   whole script through the Blunder Radar rules engine (chess.ts) BEFORE anything is shown:
     - every FEN is checked (one king each, no pawn on the first/last rank, the side not to move is not in check);
     - every move is parsed against the legal moves of the real position (an illegal move stops the compile);
     - `expect` claims are verified on the real position (check, checkmate, "this knight attacks a8 and e8",
       "the pinned knight has no legal move", "only king moves", a capture…);
     - every answer to a question (a move, a square, a choice) is validated.
   The result is a fixed schedule (start/end of every event, in ms) and the positions between them. frameAt(t) turns a
   time into what the board shows — piece positions (interpolated on the glide curve), captures fading, castling rooks,
   promotions, overlays and their fades, the caption and Tsunagi's reaction. It is a pure function: pausing, replaying,
   stepping backwards or seeking into the middle of a move always shows the same picture, and the animation can never
   change the chess: the compiled positions are the truth, the frame is only a drawing of them. */
import { Board, sqIndex, sqName, uci, pieceName, colorOf } from '../games/chess';
import { MOTION, readMs, glide, fadeIn } from './motionConfig';

export type Tone = 'red' | 'orange' | 'blue' | 'yellow' | 'green' | 'purple' | 'xray';
export type Reaction = 'idle' | 'intro' | 'think' | 'look' | 'point' | 'explain' | 'warn' | 'surprised' | 'encourage' | 'celebrate' | 'ask' | 'comfort' | 'detective' | 'trophy' | 'idea';
/** claims about the position AFTER a move (or of a scene) that compile() verifies with the rules engine */
export type Expect = { check?: boolean; mate?: boolean; capture?: boolean; attacks?: string[]; noMoves?: string; canMove?: string; onlyKing?: boolean; promo?: boolean; castle?: boolean; ep?: boolean; only?: string };
export type Choice = { label: string; ok: boolean; why: string };
export type Ask = {
  id: string; kind: 'choice' | 'square' | 'move'; q: string; ja?: string;
  choices?: Choice[]; sol?: string[]; all?: boolean; grade?: 'exact' | 'engine';
  hints: string[]; hintSq?: string[]; ok?: string; skill?: string;
};
type Base = { board?: number; par?: boolean; ms?: number };
export type Ev = Base & (
  | { t: 'scene'; fen: string; moves?: string[]; label?: string; expect?: Expect }
  | { t: 'say'; text: string; ja?: string; tsu?: Reaction; key?: string[] }
  | { t: 'hi'; sq: string[]; c: Tone }
  | { t: 'arrow'; from: string; to: string; c: Tone; dash?: boolean }
  | { t: 'move'; m: string; key?: boolean; slow?: boolean; expect?: Expect; tsu?: Reaction }
  | { t: 'react'; sq: string[] }
  | { t: 'ghost'; sq: string[] }
  | { t: 'focus'; sq: string[] }
  | { t: 'mark'; sq: string; icon: string }
  | { t: 'clear' }
  | { t: 'wait' }
  | { t: 'tsu'; r: Reaction }
  | { t: 'ask'; ask: Ask }
);
export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Lesson = {
  id: string; n: number; icon: string; title: string; ja: string; concept: string; blurb: string; level: Level; tags: string[];
  /** Chess Mastery skill ids (radarMastery.ts) this lesson teaches */
  skills: string[]; goals: string[];
  /** watch = a demonstration with questions; build = every step is the student's move (lesson 15); tool = an interactive screen */
  mode: 'watch' | 'build' | 'tool'; tool?: 'timelines' | 'danger' | 'lab';
  boards?: number; script: Ev[];
};

/* ---------- compiled form ---------- */
type State = { scene: number; pos: Record<string, number>; letter: Record<string, string>; at: (string | null)[]; fen: string };
export type MoveInfo = { id: string; from: number; to: number; letter: string; promo: string; capId: string | null; capSq: number; rook: { id: string; from: number; to: number } | null; san: string; uci: string; check: boolean; mate: boolean };
export type Key = { kind: 'scene' | 'move'; t0: number; t1: number; before: State | null; after: State; mv?: MoveInfo };
export type Overlay = { id: number; board: number; kind: 'hi' | 'arrow' | 'ring' | 'focus' | 'mark' | 'last' | 'check' | 'mate'; sq: number[]; from?: number; to?: number; c: string; dash?: boolean; icon?: string; t0: number; fade: number; tEnd: number };
export type Caption = { t: number; text: string; ja?: string; key?: string[]; ask?: string };
export type AskAt = { at: number; ask: Ask; fen: string; board: number; legal: string[] };
export type Compiled = {
  id: string; boards: number; dur: number; keys: Key[][]; overlays: Overlay[]; captions: Caption[]; reactions: { t: number; r: Reaction }[];
  asks: AskAt[]; stops: number[]; pieces: { id: string; board: number; letters: string[] }[];
  ghosts: { board: number; ids: string[]; t0: number; fade: number; tEnd: number }[]; shakes: { ids: string[]; t0: number; t1: number }[];
  moves: { board: number; t0: number; t1: number; san: string; fenBefore: string; fenAfter: string }[]; fens: string[];
};

const OPEN = 1e12;
const SQ_RE = /^[a-h][1-8]$/;
const sqi = (s: string, where: string): number => { if (!SQ_RE.test(String(s))) throw new Error(`${where}: "${s}" is not a square`); return sqIndex(s); };

/** a FEN that the rules engine and a real game could both have: '' when fine, else the reason */
export function checkFen(fen: string): string {
  const parts = String(fen || '').trim().split(/\s+/);
  if (parts.length < 2) return 'a FEN needs at least the board and the side to move';
  const rows = parts[0].split('/'); if (rows.length !== 8) return 'the board needs 8 rows';
  for (const r of rows) { let n = 0; for (const ch of r) { if (/[1-8]/.test(ch)) n += +ch; else if (/[pnbrqkPNBRQK]/.test(ch)) n++; else return `bad character "${ch}"`; } if (n !== 8) return `row "${r}" is not 8 squares`; }
  if (!/^[wb]$/.test(parts[1])) return 'side to move must be w or b';
  let B: Board; try { B = new Board(fen); } catch (e) { return String(e && e.message || e); }
  const wk = B.b.filter(p => p === 'K').length, bk = B.b.filter(p => p === 'k').length; if (wk !== 1 || bk !== 1) return 'each side needs exactly one king';
  for (let f = 0; f < 8; f++) { if ((B.b[f] || '').toLowerCase() === 'p' || (B.b[56 + f] || '').toLowerCase() === 'p') return 'a pawn cannot stand on the first or last rank'; }
  const notToMove = B.turn === 'w' ? 'b' : 'w'; if (B.inCheck(notToMove)) return 'the side NOT to move is in check (impossible position)';
  if (B.castle) { const ok = { K: B.b[4] === 'K' && B.b[7] === 'R', Q: B.b[4] === 'K' && B.b[0] === 'R', k: B.b[60] === 'k' && B.b[63] === 'r', q: B.b[60] === 'k' && B.b[56] === 'r' }; for (const c of B.castle) if (!ok[c]) return `castling right "${c}" without the king and rook at home`; }
  return '';
}

function verify(B: Board, ex: Expect | undefined, mv: any, where: string) {
  if (!ex) return;
  const fail = (what: string) => { throw new Error(`${where}: expected ${what} — the real position says otherwise (${B.fen()})`); };
  if (ex.check !== undefined && B.inCheck() !== ex.check) fail(ex.check ? 'check' : 'no check');
  if (ex.mate !== undefined && B.isMate() !== ex.mate) fail(ex.mate ? 'checkmate' : 'no checkmate');
  if (ex.capture !== undefined && !!(mv && mv.captured) !== ex.capture) fail(ex.capture ? 'a capture' : 'no capture');
  if (ex.promo && !(mv && mv.promo)) fail('a promotion');
  if (ex.castle && !(mv && (mv.flag === 'k' || mv.flag === 'q'))) fail('castling');
  if (ex.ep && !(mv && mv.flag === 'ep')) fail('en passant');
  if (ex.attacks) { const from = mv ? mv.to : -1; const hits = from >= 0 ? B.attacksFrom(from) : []; for (const s of ex.attacks) if (!hits.includes(sqi(s, where))) fail(`the ${pieceName(B.b[from] || '')} on ${sqName(from)} to attack ${s}`); }
  if (ex.noMoves) { const s = sqi(ex.noMoves, where); if (B.moves().some(m => m.from === s)) fail(`no legal move for the piece on ${ex.noMoves}`); }
  if (ex.canMove) { const s = sqi(ex.canMove, where); if (!B.moves().some(m => m.from === s)) fail(`a legal move for the piece on ${ex.canMove}`); }
  if (ex.only) { const ms = B.moves(); if (ms.length !== 1 || B.san(ms[0]).replace(/[+#]$/, '') !== ex.only.replace(/[+#]$/, '')) fail(`${ex.only} to be the only legal move (legal: ${ms.map(m => B.san(m)).join(' ')})`); }
  if (ex.onlyKing) { const ms = B.moves(); if (!ms.length || ms.some(m => m.piece.toLowerCase() !== 'k')) fail('only king moves (double check)'); }
}

/** compile a script into its timeline. Throws an Error naming the event when anything is illegal or untrue. */
export function compile(id: string, script: Ev[]): Compiled {
  const boards = Math.max(1, ...script.map(e => (e.board || 0) + 1));
  const keys: Key[][] = Array.from({ length: boards }, () => []);
  const B: (Board | null)[] = Array.from({ length: boards }, () => null);
  const S: (State | null)[] = Array.from({ length: boards }, () => null);
  const sceneN = new Array(boards).fill(-1);
  const overlays: Overlay[] = []; const captions: Caption[] = []; const reactions: { t: number; r: Reaction }[] = []; const asks: AskAt[] = [];
  const ghosts: Compiled['ghosts'] = []; const shakes: Compiled['shakes'] = []; const moves: Compiled['moves'] = []; const fens: string[] = [];
  const pieces = new Map<string, { id: string; board: number; letters: string[] }>(); const stops = new Set<number>([0]);
  let cursor = 0, prevStart = 0;
  const addOv = (o: Omit<Overlay, 'id'>) => { const x = { ...o, id: overlays.length } as Overlay; overlays.push(x); return x; };
  const closeAll = (b: number, at: number, kinds?: string[]) => { for (const o of overlays) if (o.board === b && o.tEnd === OPEN && (!kinds || kinds.includes(o.kind))) o.tEnd = at; if (!kinds) for (const g of ghosts) if (g.board === b && g.tEnd === OPEN) g.tEnd = at; };
  const snap = (b: number): State => { const s = S[b]!; return { scene: s.scene, pos: { ...s.pos }, letter: { ...s.letter }, at: s.at.slice(), fen: B[b]!.fen() }; };
  const idsAt = (b: number, sqs: string[], where: string) => { const s = S[b]; if (!s) throw new Error(`${where}: no position on board ${b} yet`); return sqs.map(q => s.at[sqi(q, where)]).filter(Boolean) as string[]; };

  script.forEach((ev, i) => {
    const where = `[${id}] event ${i + 1} (${ev.t})`; const b = ev.board || 0;
    if (ev.t !== 'scene' && ev.t !== 'say' && ev.t !== 'wait' && ev.t !== 'tsu' && !B[b]) throw new Error(`${where}: the board has no position yet (start with a scene)`);
    const start = ev.par ? prevStart : cursor; let dur = 0;
    switch (ev.t) {
      case 'scene': {
        const err = checkFen(ev.fen); if (err) throw new Error(`${where}: bad FEN — ${err}`);
        const nb = new Board(ev.fen);
        for (const mvTxt of ev.moves || []) { const m = nb.parse(mvTxt); if (!m) throw new Error(`${where}: setup move "${mvTxt}" is illegal in ${nb.fen()}`); nb.make(m); }
        verify(nb, ev.expect, null, where);
        dur = ev.ms ?? (S[b] ? MOTION.scene : 0); const before = S[b] ? snap(b) : null;
        sceneN[b]++; const at: (string | null)[] = new Array(64).fill(null); const pos: Record<string, number> = {}; const letter: Record<string, string> = {};
        nb.b.forEach((p, s) => { if (!p) return; const pid = `${b}.${sceneN[b]}.${s}`; at[s] = pid; pos[pid] = s; letter[pid] = p; pieces.set(pid, { id: pid, board: b, letters: [p] }); });
        B[b] = nb; S[b] = { scene: sceneN[b], pos, letter, at, fen: nb.fen() };
        closeAll(b, start); keys[b].push({ kind: 'scene', t0: start, t1: start + dur, before, after: snap(b) }); fens.push(nb.fen());
        break;
      }
      case 'move': {
        const bd = B[b]!; const st = S[b]!; const fenBefore = bd.fen(); const lastK = keys[b][keys[b].length - 1];
        if (lastK && lastK.t1 > start) throw new Error(`${where}: starts before the previous move on this board has finished`);
        const m = bd.parse(ev.m); if (!m) throw new Error(`${where}: "${ev.m}" is not a legal move in ${fenBefore} (${bd.turn === 'w' ? 'White' : 'Black'} to move)`);
        const san = bd.san(m); const pid = st.at[m.from]!; const capSq = m.flag === 'ep' ? m.to + (colorOf(m.piece) === 'w' ? -8 : 8) : m.captured ? m.to : -1;
        const capId = capSq >= 0 ? st.at[capSq] : null;
        let rook: MoveInfo['rook'] = null;
        if (m.flag === 'k') rook = { id: st.at[m.to + 1]!, from: m.to + 1, to: m.to - 1 }; if (m.flag === 'q') rook = { id: st.at[m.to - 2]!, from: m.to - 2, to: m.to + 1 };
        const before = snap(b); bd.make(m);
        for (const g of ghosts) if (g.board === b && g.tEnd === OPEN && (g.ids.includes(pid) || (capId && g.ids.includes(capId)))) g.tEnd = start; /* a blocker that moves is no longer see-through */
        const check = bd.inCheck(), mate = bd.isMate();
        verify(bd, ev.expect, m, where);
        /* the new state */
        if (capId) { delete st.pos[capId]; st.at[capSq] = null; }
        st.at[m.from] = null; st.at[m.to] = pid; st.pos[pid] = m.to;
        if (rook) { st.at[rook.from] = null; st.at[rook.to] = rook.id; st.pos[rook.id] = rook.to; }
        if (m.promo) { st.letter[pid] = m.promo; const P = pieces.get(pid)!; if (!P.letters.includes(m.promo)) P.letters.push(m.promo); }
        st.fen = bd.fen();
        const moveMs = ev.ms ?? Math.round((ev.key ? MOTION.keyMove : MOTION.move) * (ev.slow ? MOTION.slow : 1));
        const impact = check || !!m.captured ? MOTION.afterImpact : 0; dur = moveMs + impact;
        const mv: MoveInfo = { id: pid, from: m.from, to: m.to, letter: m.piece, promo: m.promo || '', capId, capSq, rook, san, uci: uci(m), check, mate };
        keys[b].push({ kind: 'move', t0: start, t1: start + moveMs, before, after: snap(b), mv });
        moves.push({ board: b, t0: start, t1: start + moveMs, san, fenBefore, fenAfter: bd.fen() }); fens.push(bd.fen());
        /* the board marks the move and any check by itself: they come from the position, never from the script */
        closeAll(b, start, ['last', 'check', 'mate']);
        addOv({ board: b, kind: 'last', sq: [m.from, m.to], c: 'yellow', t0: start + moveMs, fade: 120, tEnd: OPEN });
        const ks = bd.kingSq(bd.turn);
        if (mate) addOv({ board: b, kind: 'mate', sq: [ks], c: 'red', icon: '#', t0: start + moveMs, fade: 200, tEnd: OPEN });
        else if (check) addOv({ board: b, kind: 'check', sq: [ks], c: 'red', t0: start + moveMs, fade: 150, tEnd: OPEN });
        if (ev.tsu) reactions.push({ t: start + moveMs, r: ev.tsu });
        break;
      }
      case 'say': dur = ev.ms ?? readMs(ev.text); captions.push({ t: start, text: ev.text, ja: ev.ja, key: ev.key }); if (ev.tsu) reactions.push({ t: start, r: ev.tsu }); break;
      case 'hi': dur = ev.ms ?? MOTION.highlight; addOv({ board: b, kind: 'hi', sq: ev.sq.map(q => sqi(q, where)), c: ev.c, t0: start, fade: dur, tEnd: OPEN }); break;
      case 'arrow': dur = ev.ms ?? MOTION.arrow; addOv({ board: b, kind: 'arrow', sq: [], from: sqi(ev.from, where), to: sqi(ev.to, where), c: ev.c, dash: !!ev.dash, t0: start, fade: dur, tEnd: OPEN }); break;
      case 'react': { dur = ev.ms ?? MOTION.react; const ids = idsAt(b, ev.sq, where); if (!ids.length) throw new Error(`${where}: no piece on ${ev.sq.join(', ')} to react`); shakes.push({ ids, t0: start, t1: start + dur }); addOv({ board: b, kind: 'ring', sq: ev.sq.map(q => sqi(q, where)), c: 'red', t0: start, fade: 160, tEnd: OPEN }); break; }
      case 'ghost': { dur = ev.ms ?? MOTION.ghost; const ids = idsAt(b, ev.sq, where); if (!ids.length) throw new Error(`${where}: no piece on ${ev.sq.join(', ')} to make transparent`); ghosts.push({ board: b, ids, t0: start, fade: dur, tEnd: OPEN }); break; }
      case 'focus': dur = ev.ms ?? MOTION.focus; addOv({ board: b, kind: 'focus', sq: ev.sq.map(q => sqi(q, where)), c: '#000', t0: start, fade: dur, tEnd: OPEN }); break;
      case 'mark': dur = ev.ms ?? 200; addOv({ board: b, kind: 'mark', sq: [sqi(ev.sq, where)], c: '', icon: ev.icon, t0: start, fade: dur, tEnd: OPEN }); break;
      case 'clear': dur = ev.ms ?? MOTION.clear; for (const o of overlays) if (o.board === b && o.tEnd === OPEN && !['last', 'check', 'mate'].includes(o.kind)) o.tEnd = start; for (const g of ghosts) if (g.board === b && g.tEnd === OPEN) g.tEnd = start; break;
      case 'wait': dur = ev.ms ?? 700; break;
      case 'tsu': dur = ev.ms ?? 0; reactions.push({ t: start, r: ev.r }); break;
      case 'ask': {
        const a = ev.ask; const bd = B[b]!; const legal = bd.moves().map(uci);
        if (!a.id) throw new Error(`${where}: the question needs an id`);
        if (!a.hints || !a.hints.length) throw new Error(`${where}: the question needs at least one hint`);
        if (a.kind === 'move') {
          if ((!a.sol || !a.sol.length) && a.grade !== 'engine') throw new Error(`${where}: a move question needs its answer(s)`);
          for (const s of a.sol || []) { const m = bd.parse(s); if (!m) throw new Error(`${where}: the answer "${s}" is not legal in ${bd.fen()}`); }
        } else if (a.kind === 'square') { if (!a.sol || !a.sol.length) throw new Error(`${where}: a square question needs its answer(s)`); a.sol.forEach(s => sqi(s, where)); }
        else if (a.kind === 'choice') { if (!a.choices || !a.choices.some(c => c.ok)) throw new Error(`${where}: a choice question needs a right answer`); }
        (a.hintSq || []).forEach(s => sqi(s, where));
        asks.push({ at: start, ask: { ...a, sol: a.kind === 'move' ? (a.sol || []).map(s => uci(bd.parse(s))) : a.sol }, fen: bd.fen(), board: b, legal });
        captions.push({ t: start, text: a.q, ja: a.ja, ask: a.id }); reactions.push({ t: start, r: 'ask' }); dur = 0; stops.add(start);
        break;
      }
      default: throw new Error(`${where}: unknown event`);
    }
    const end = start + dur;
    if (ev.t === 'say' || ev.t === 'move' || ev.t === 'scene' || ev.t === 'wait') stops.add(end);
    cursor = ev.par ? Math.max(cursor, end) : end; prevStart = start;
  });
  for (let b = 0; b < boards; b++) if (!keys[b].length) throw new Error(`[${id}] board ${b} never gets a position`);
  const dur = cursor + 300; stops.add(dur);
  captions.sort((a, b) => a.t - b.t); reactions.sort((a, b) => a.t - b.t);
  return { id, boards, dur, keys, overlays, captions, reactions, asks, stops: [...stops].sort((a, b) => a - b), pieces: [...pieces.values()], ghosts, shakes, moves, fens };
}

/* ---------- what the board shows at time t ---------- */
export type PieceFrame = { id: string; f: number; r: number; o: number; letter: string; z: number; dx: number };
export type Frame = { t: number; boards: PieceFrame[][]; ov: number[]; caption: number; reaction: { r: Reaction; t0: number } };
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
function keyAt(keys: Key[], t: number): Key | null { let k: Key | null = null; for (const x of keys) { if (x.t0 <= t) k = x; else break; } return k; }

export function piecesAt(C: Compiled, b: number, t: number, reduced = false): PieceFrame[] {
  const k = keyAt(C.keys[b], t); if (!k) return [];
  const out: PieceFrame[] = []; const push = (st: State, o: number) => { for (const id of Object.keys(st.pos)) { const s = st.pos[id]; out.push({ id, f: s & 7, r: s >> 3, o, letter: st.letter[id], z: 1, dx: 0 }); } };
  const live = t < k.t1;
  if (!live) push(k.after, 1);
  else if (k.kind === 'scene') { const s = reduced ? 1 : clamp01((t - k.t0) / (k.t1 - k.t0)); if (k.before) push(k.before, clamp01(1 - s * 2)); push(k.after, clamp01(s * 2 - 1)); }
  else {
    const mv = k.mv!; const u = reduced ? 1 : glide((t - k.t0) / (k.t1 - k.t0)); const before = k.before!;
    for (const id of Object.keys(before.pos)) {
      const s = before.pos[id]; let f = s & 7, r = s >> 3, o = 1, z = 1, letter = before.letter[id];
      if (id === mv.id) { f += ((mv.to & 7) - f) * u; r += ((mv.to >> 3) - r) * u; z = 3; if (mv.promo && u >= 0.85) letter = mv.promo; }
      else if (mv.rook && id === mv.rook.id) { f += ((mv.rook.to & 7) - f) * u; r += ((mv.rook.to >> 3) - r) * u; z = 2; }
      else if (id === mv.capId) { o = clamp01(1 - (u - 0.55) / 0.45); }
      out.push({ id, f, r, o, letter, z, dx: 0 });
    }
  }
  /* x-ray ghosts and threatened-piece shakes, both from the same clock */
  for (const g of C.ghosts) if (g.board === b && t >= g.t0) { const on = fadeIn(t, g.t0, g.fade) * (t < g.tEnd ? 1 : clamp01(1 - (t - g.tEnd) / MOTION.clear)); if (on > 0) for (const p of out) if (g.ids.includes(p.id)) p.o *= 1 - 0.72 * on; }
  if (!reduced) for (const sh of C.shakes) if (t >= sh.t0 && t < sh.t1) { const p = (t - sh.t0) / (sh.t1 - sh.t0); const dx = Math.sin((t - sh.t0) / 38) * 0.07 * (1 - p); for (const q of out) if (sh.ids.includes(q.id)) q.dx = dx; }
  return out;
}
export function overlayOpacity(o: Overlay, t: number): number {
  if (t < o.t0) return 0; const a = fadeIn(t, o.t0, o.fade); if (t < o.tEnd) return a; return a * clamp01(1 - (t - o.tEnd) / MOTION.clear);
}
export function frameAt(C: Compiled, t: number, reduced = false): Frame {
  const boards = Array.from({ length: C.boards }, (_, b) => piecesAt(C, b, t, reduced));
  const ov = C.overlays.map(o => overlayOpacity(o, t));
  let caption = -1; C.captions.forEach((c, i) => { if (c.t <= t) caption = i; });
  let reaction = { r: 'idle' as Reaction, t0: 0 }; for (const r of C.reactions) { if (r.t <= t) reaction = { r: r.r, t0: r.t }; else break; }
  return { t, boards, ov, caption, reaction };
}
/** the exact position (FEN) of a board at time t: the last finished move or scene (a move still gliding counts as not played) */
export function fenAt(C: Compiled, b: number, t: number): string {
  const ks = C.keys[b] || []; let fen = ks[0] ? ks[0].after.fen : '';
  for (const k of ks) { if (k.t0 > t) break; fen = t >= k.t1 ? k.after.fen : k.before ? k.before.fen : k.after.fen; }
  return fen;
}
/** the moves played so far on a board (SAN), for the move list under the board */
export const playedAt = (C: Compiled, b: number, t: number) => C.moves.filter(m => m.board === b && m.t1 <= t).map(m => m.san);
