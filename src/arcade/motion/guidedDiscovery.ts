// @ts-nocheck -- built on the ts-nocheck chess modules; checked in guidedDiscovery.test.ts and discovery.test.tsx
/* 🔍 GUIDED DISCOVERY — the logic (My Game Cinema, Nov 2026).
   A verified learning event of the student's game (🔵 missed opportunity, 🔴 blunder, 🟡 costly decision) becomes a
   small discovery on the cinema board: Tsunagi shows the idea (a short animation, every hypothetical move labelled),
   then the student must TAP every glowing clue — the key piece, the pieces it hits, the landing square — before the
   replay may continue.

   Nothing is invented:
   - the candidate move, the opponent's reply and the line come from the cinema's Detail (the stored analysis first,
     the Radar engine only fills gaps — the same source the rest of the cinema names). No engine is started here.
   - the TACTIC is recognised by the rules engine on the real position (detectTactic): a fork is a fork only when the
     piece really attacks two valuable pieces from a square it can hold; a pin only when the pieces are really on one
     line; a mate only when it is mate. When nothing can be verified, a simpler explanation is used (key piece + where it
     goes), never a tactical story.
   - every target is checked against its FEN (validateDiscovery): a piece target must stand on its square, an attack
     line must be a real attack in the position it is drawn for. Bad targets are dropped; too few → no discovery.
   - discovery progress is NOT mastery: tapping shows that the student explored the explanation. It is stored in the
     cinema log only (cinemaInsights.ts → disc), never in the Chess Mastery System. */
import { Board, sqName, sqIndex, pieceName, colorOf, val, other, RAYS } from '../games/chess';
import { checkFen, compile, type Ev, type Compiled } from './lessonScript';
import { tagMap, type Tag } from './cinemaStory';

type Side = 'w' | 'b';
/* ---------------- the colour language (the same meaning everywhere in My Game Cinema) ---------------- */
export type GdColor = 'gold' | 'blue' | 'red' | 'cyan' | 'green' | 'purple';
export const GD_HEX: Record<GdColor, string> = { gold: '#f5b301', blue: '#3b82f6', red: '#e5484d', cyan: '#06b6d4', green: '#22b573', purple: '#9b5de5' };
export const GD_MEANING: Record<GdColor, string> = { gold: 'the important opportunity', blue: 'a useful piece or candidate move', red: 'real danger or a tactical threat', cyan: 'an attack between two pieces', green: 'a clue you have found', purple: 'an alternative continuation' };
/** the lesson board's own tones for the demonstration (lessonScript overlays) */
const TONE: Record<GdColor, string> = { gold: 'yellow', blue: 'blue', red: 'red', cyan: 'xray', green: 'green', purple: 'purple' };

/* ---------------- the schema ---------------- */
export type DiscoveryTarget = { id: string; type: 'piece' | 'square' | 'line'; square?: string; from?: string; to?: string; piece?: string; color: GdColor; label: string; explanation: string; required: boolean };
/** rel 'attack': the piece on `from` attacks `to` in `fen`; rel 'xray': the two pieces stand on one line with nothing between */
export type DiscoveryLine = { from: string; to: string; color: GdColor; dash: boolean; fen: string; rel: 'attack' | 'xray' };
export type DiscoveryStage = { id: string; title: string; narration: string; instruction: string; fen: string; view: 'actual' | 'hypo'; viewLabel: string; targets: DiscoveryTarget[]; lines: DiscoveryLine[] };
export type DiscoveryQuestion = { q: string; choices: { label: string; ok: boolean; why: string }[] };
export type PatternId = 'mate' | 'backrank' | 'mating-attack' | 'double-check' | 'discovered-check' | 'discovered-attack' | 'fork' | 'absolute-pin' | 'relative-pin' | 'skewer' | 'overloaded' | 'removing-defender' | 'hanging' | 'winning-capture' | 'promotion' | 'double-attack' | 'material' | 'simple';
export type GuidedDiscovery = {
  eventId: string; eventType: string; mode: 'opportunity' | 'threat'; pattern: PatternId; patternName: string; side: Side;
  positionFen: string; actualMove: string; actualNo: string; candidateMove: string; variation: string[]; reply: string; replyActual: boolean;
  stages: DiscoveryStage[]; demo: Ev[]; question: DiscoveryQuestion | null; source: string; simple: boolean; summary: string;
};
export const DISCOVERY_KINDS = ['missed', 'blunder', 'mistake'];

/* ---------------- small chess helpers ---------------- */
const KRING = (s: number) => { const out: number[] = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { if (!df && !dr) continue; const f = (s & 7) + df, r = (s >> 3) + dr; if (f >= 0 && f < 8 && r >= 0 && r < 8) out.push(r * 8 + f); } return out; };
const nm = (B: Board, s: number) => `${pieceName(B.b[s])} on ${sqName(s)}`;
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const SIDE: Record<Side, string> = { w: 'White', b: 'Black' };
/** the squares strictly between a and b when they share a rank, file or diagonal (else null) */
export function between(a: number, b: number): number[] | null {
  for (let d = 0; d < 8; d++) { const ray = RAYS[a][d]; const k = ray.indexOf(b); if (k >= 0) return ray.slice(0, k); }
  return null;
}
/** a piece the mover really threatens: the king, anything worth more than the mover, or an undefended non-pawn */
const isTarget = (A: Board, x: number, mover: string) => { const q = A.b[x]; if (!q) return false; const t = q.toLowerCase(); if (t === 'k') return true; if (t === 'p') return false; return val(q) > val(mover) || A.attackers(x, colorOf(q)).length === 0; };
/** can the side to move simply win the piece standing on sq? (no legal capture by a cheaper piece, none of an undefended piece) */
export function holdsSquare(A: Board, sq: number): boolean {
  const P = A.b[sq]; if (!P) return false; const us = colorOf(P); const caps = A.moves().filter(x => x.to === sq); if (!caps.length) return true;
  const defended = A.attackers(sq, us).length > 0; return caps.every(c => defended && val(c.piece) >= val(P));
}
/** play SAN moves from a FEN; stops at the first illegal one (returns the legal prefix, normalised SAN) */
export function legalLine(fen: string, sans: string[]): { sans: string[]; fen: string } {
  const B = new Board(fen); const out: string[] = [];
  for (const s of sans || []) { let m = null; try { m = B.parse(s); } catch { m = null; } if (!m) break; out.push(B.san(m)); B.make(m); }
  return { sans: out, fen: B.fen() };
}
const matFor = (B: Board, c: Side) => B.b.reduce((n, p) => n + (p && colorOf(p) === c ? ({ p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 } as any)[p.toLowerCase()] : 0), 0);

/* ======================== 1. recognising the tactic (verified on the board) ======================== */
export type TacticTarget = { sq: number; role: 'king' | 'target' | 'pinned' | 'behind' | 'front' | 'defender' | 'loose' | 'blocker' | 'won'; why: string };
export type Tactic = { pattern: PatternId; name: string; side: Side; from: number; to: number; piece: string; san: string; fenAfter: string; targets: TacticTarget[]; helper: { sq: number; why: string } | null; lines: { from: number; to: number; rel: 'attack' | 'xray'; fen: string }[]; text: string; gain: number; mateIn: number; escape?: { blocked: number[]; covered: number[] } };
const NAMES: Record<PatternId, string> = { mate: 'Checkmate', backrank: 'Back-rank checkmate', 'mating-attack': 'Mating attack', 'double-check': 'Double check', 'discovered-check': 'Discovered check', 'discovered-attack': 'Discovered attack', fork: 'Fork', 'absolute-pin': 'Pin (absolute)', 'relative-pin': 'Pin (relative)', skewer: 'Skewer', overloaded: 'Overloaded defender', 'removing-defender': 'Removing the defender', hanging: 'Hanging piece', 'winning-capture': 'Winning capture', promotion: 'Promotion', 'double-attack': 'Double attack', material: 'Winning material', simple: 'A stronger move' };
export const PATTERN_NAME = NAMES;

/** what the move SAN really does in the position FEN — or null when no pattern can be verified.
    `line` (optional) = the analysis line starting with this move: used only for "leads to mate" / "wins material", and
    only as far as every move of it is legal. */
export function detectTactic(fen: string, san: string, line: string[] = []): Tactic | null {
  let B: Board; try { B = new Board(fen); } catch { return null; }
  let m = null; try { m = B.parse(san); } catch { m = null; } if (!m) return null;
  const S = B.san(m); const us = B.turn as Side, them = other(us) as Side;
  const A = new Board(fen); A.make(m); const P = A.b[m.to]; const kT = A.kingSq(them); const fa = A.fen();
  const mk = (pattern: PatternId, o: Partial<Tactic>): Tactic => ({ pattern, name: NAMES[pattern], side: us, from: m.from, to: m.to, piece: m.piece, san: S, fenAfter: fa, targets: [], helper: null, lines: [], text: '', gain: 0, mateIn: 0, ...o });
  const L = (from: number, to: number, rel: 'attack' | 'xray' = 'attack', f = fa) => ({ from, to, rel, fen: f });
  const checkers = A.inCheck() ? A.attackers(kT, us) : [];
  const pc = pieceName(P); const mover = `${pc} on ${sqName(m.to)}`;

  /* 1 · checkmate (and the back-rank kind) */
  if (A.isMate()) {
    const K = new Board(fa); K.b[kT] = ''; const blocked: number[] = [], covered: number[] = [];
    for (const s of KRING(kT)) { const q = A.b[s]; if (q && colorOf(q) === them) blocked.push(s); else if (K.attacked(s, us)) covered.push(s); }
    const back = (kT >> 3) === (them === 'w' ? 0 : 7); const onRank = 'rq'.includes(P.toLowerCase()) && checkers.includes(m.to) && (m.to >> 3) === (kT >> 3);
    const pattern: PatternId = back && onRank && blocked.length >= 2 ? 'backrank' : 'mate';
    const tg: TacticTarget[] = [{ sq: kT, role: 'king', why: `The king on ${sqName(kT)} is in check and has no safe square.` }];
    if (pattern === 'backrank') blocked.filter(s => A.b[s].toLowerCase() === 'p').slice(0, 3).forEach(s => tg.push({ sq: s, role: 'blocker', why: `This ${nm(A, s)} blocks its own king’s escape.` }));
    const disc = checkers.find(c => c !== m.to);
    return mk(pattern, { targets: tg, helper: disc !== undefined ? { sq: disc, why: `The ${nm(A, disc)} gives check too.` } : null, lines: checkers.map(c => L(c, kT)), escape: { blocked, covered },
      text: `${S} is checkmate. The king on ${sqName(kT)} is in check; ${blocked.length ? `${blocked.length} of its squares ${blocked.length === 1 ? 'is' : 'are'} blocked by its own pieces` : 'none of its squares is blocked'}${covered.length ? ` and ${covered.length} ${covered.length === 1 ? 'is' : 'are'} covered by your pieces` : ''}.${pattern === 'backrank' ? ' A back-rank mate: the king is trapped behind its own pawns.' : ''}` });
  }
  /* 2 · double check */
  if (checkers.length >= 2) { const o = checkers.find(c => c !== m.to); return mk('double-check', { targets: [{ sq: kT, role: 'king', why: `The king on ${sqName(kT)} is attacked by two pieces at once — only a king move can help.` }], helper: { sq: o, why: `Moving the ${pc} opened the line of this ${nm(A, o)}.` }, lines: checkers.map(c => L(c, kT)), text: `${S} is a double check: two pieces give check at once, so the king must move.` }); }
  /* 3 · discovered attacks: a line piece of ours that attacks NEW enemy pieces through the square the mover left */
  const revealed: { s: number; x: number }[] = [];
  for (let s = 0; s < 64; s++) {
    const q = A.b[s]; if (!q || colorOf(q) !== us || s === m.to || !'brq'.includes(q.toLowerCase())) continue;
    const before = new Set(new Board(fen).attacksFrom(s));
    for (const x of A.attacksFrom(s)) { if (before.has(x)) continue; const bt = between(s, x); if (!bt || !bt.includes(m.from)) continue; const t = A.b[x]; if (!t || colorOf(t) !== them) continue; if (x === kT || isTarget(A, x, q)) revealed.push({ s, x }); }
  }
  const moverHits = A.attacksFrom(m.to).filter(x => A.b[x] && colorOf(A.b[x]) === them && x !== kT && isTarget(A, x, P)).sort((a, b) => val(A.b[b]) - val(A.b[a]));
  const rc = revealed.find(r => r.x === kT);
  if (rc) {
    const tg: TacticTarget[] = [{ sq: kT, role: 'king', why: `The king on ${sqName(kT)} is in check from the ${nm(A, rc.s)} — a check it did not see coming.` }];
    if (moverHits[0] !== undefined) tg.push({ sq: moverHits[0], role: 'target', why: `While the king escapes, your ${pc} attacks the ${nm(A, moverHits[0])}.` });
    return mk('discovered-check', { targets: tg, helper: { sq: rc.s, why: `The hidden attacker: when the ${pc} moved, this ${nm(A, rc.s)} gave check.` }, lines: [L(rc.s, kT), ...(moverHits[0] !== undefined ? [L(m.to, moverHits[0])] : [])], text: `${S} is a discovered check: the ${pc} steps away and the ${nm(A, rc.s)} checks the king${moverHits[0] !== undefined ? ` — and the ${pc} attacks the ${nm(A, moverHits[0])} at the same time` : ''}.` });
  }
  /* 4 · forks: one piece, two (or more) real targets, from a square it can hold */
  const hits = A.attacksFrom(m.to).filter(x => A.b[x] && colorOf(A.b[x]) === them && isTarget(A, x, P)).sort((a, b) => (A.b[b].toLowerCase() === 'k' ? 9999 : val(A.b[b])) - (A.b[a].toLowerCase() === 'k' ? 9999 : val(A.b[a])));
  if (hits.length >= 2 && holdsSquare(A, m.to)) {
    return mk('fork', { name: `${cap(pc)} fork`, targets: hits.map(x => ({ sq: x, role: x === kT ? 'king' : 'target', why: x === kT ? `The king on ${sqName(x)} is in check, so it must be answered first.` : `The ${nm(A, x)} is attacked by the ${pc}${A.attackers(x, them).length ? ` and is worth more than it` : ' and nothing defends it'}.` })), lines: hits.map(x => L(m.to, x)),
      text: `${S}: the ${pc} on ${sqName(m.to)} attacks ${hits.map(x => `the ${nm(A, x)}`).join(' and ')} at the same time${hits.includes(kT) ? ' — with check' : ''}. ${them === 'w' ? 'White' : 'Black'} cannot save everything.` });
  }
  /* 5 · pins and skewers made by a line piece */
  const t = P.toLowerCase();
  if ('brq'.includes(t) && holdsSquare(A, m.to)) {
    const dirs = t === 'r' ? [0, 1, 2, 3] : t === 'b' ? [4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7]; const found: any[] = [];
    for (const d of dirs) {
      let x1 = -1, x2 = -1; for (const x of RAYS[m.to][d]) { if (!A.b[x]) continue; if (x1 < 0) { x1 = x; continue; } x2 = x; break; }
      if (x1 < 0 || x2 < 0) continue; const p1 = A.b[x1], p2 = A.b[x2]; if (colorOf(p1) !== them || colorOf(p2) !== them) continue;
      const k1 = p1.toLowerCase() === 'k', k2 = p2.toLowerCase() === 'k';
      if (k2 && !k1) { const seg = between(m.to, kT) || []; const stuck = A.moves().filter(mv => mv.from === x1).every(mv => mv.to === m.to || seg.includes(mv.to)); if (stuck) found.push({ kind: 'absolute-pin', x1, x2, w: 100 }); }
      else if (k1 && !k2 && val(p2) >= 300 && A.moves().every(mv => mv.piece.toLowerCase() === 'k')) found.push({ kind: 'skewer', x1, x2, w: 90 });
      else if (!k1 && !k2 && p1.toLowerCase() !== 'p' && val(p2) > val(p1) + 100 && val(p2) >= 500) found.push({ kind: 'relative-pin', x1, x2, w: 50 });
      else if (!k1 && !k2 && val(p1) > val(p2) + 100 && p2.toLowerCase() !== 'p' && (val(p2) >= 300 || !A.attackers(x2, them).length)) found.push({ kind: 'skewer', x1, x2, w: 70 });
    }
    const f = found.sort((a, b) => b.w - a.w)[0];
    if (f && (f.kind === 'absolute-pin' || f.kind === 'skewer')) return pinOrSkewer(f);
    if (f) { const later = laterPatterns(); return later || pinOrSkewer(f); }
  }
  return laterPatterns();

  function pinOrSkewer(f: any): Tactic {
    if (f.kind === 'skewer') return mk('skewer', { targets: [{ sq: f.x1, role: 'front', why: `The ${nm(A, f.x1)} is attacked first${A.b[f.x1].toLowerCase() === 'k' ? ' — it is check, so the king must step aside' : ' and is worth more, so it must move'}.` }, { sq: f.x2, role: 'behind', why: `Behind it stands the ${nm(A, f.x2)}: when the front piece moves, the ${pc} can take it.` }], lines: [L(m.to, f.x1), L(f.x1, f.x2, 'xray')], text: `${S} is a skewer: the ${pc} attacks the ${nm(A, f.x1)}, and behind it on the same line stands the ${nm(A, f.x2)}.` });
    const abs = f.kind === 'absolute-pin';
    return mk(f.kind, { targets: [{ sq: f.x1, role: 'pinned', why: abs ? `The ${nm(A, f.x1)} is pinned: moving it off the line would expose its king — that is not allowed.` : `The ${nm(A, f.x1)} is pinned: if it moves, the ${pieceName(A.b[f.x2])} behind it can be taken.` }, { sq: f.x2, role: 'behind', why: `The ${nm(A, f.x2)} stands behind it on the same line.` }], lines: [L(m.to, f.x1), L(f.x1, f.x2, 'xray')],
      text: `${S} pins the ${nm(A, f.x1)} to the ${abs ? 'king' : pieceName(A.b[f.x2])} on ${sqName(f.x2)}${abs ? ': it cannot move off the line at all' : ''}.` });
  }
  function laterPatterns(): Tactic | null {
    /* 3b · a discovered attack on a piece (no check) */
    const ra = revealed.filter(r => r.x !== kT).sort((a, b) => val(A.b[b.x]) - val(A.b[a.x]))[0];
    if (ra) { const tg: TacticTarget[] = [{ sq: ra.x, role: 'target', why: `The ${nm(A, ra.x)} is suddenly attacked by the ${nm(A, ra.s)}.` }]; if (moverHits[0] !== undefined && moverHits[0] !== ra.x) tg.push({ sq: moverHits[0], role: 'target', why: `And the ${pc} itself attacks the ${nm(A, moverHits[0])}: two threats at once.` });
      return mk('discovered-attack', { targets: tg, helper: { sq: ra.s, why: `The hidden attacker: this ${nm(A, ra.s)} attacks through the square the ${pc} left.` }, lines: tg.map(x => (x.sq === ra.x ? L(ra.s, ra.x) : L(m.to, x.sq))), text: `${S} is a discovered attack: the ${pc} moves out of the way and the ${nm(A, ra.s)} attacks the ${nm(A, ra.x)}${tg.length > 1 ? `, while the ${pc} attacks the ${nm(A, tg[1].sq)}` : ''}.` }); }
    /* 6 · captures: overloaded defender, removing the defender, winning captures, hanging pieces */
    if (m.captured && m.flag !== 'ep') {
      const B0 = new Board(fen); const X = m.captured; const defs = B0.attackers(m.to, them);
      if (defs.length === 1) {
        const D = defs[0];
        for (let y = 0; y < 64; y++) {
          const q = B0.b[y]; if (!q || colorOf(q) !== them || y === m.to || q.toLowerCase() === 'k' || val(q) < 300) continue;
          const dy = B0.attackers(y, them); if (dy.length !== 1 || dy[0] !== D || !B0.attackers(y, us).length) continue;
          const re = A.moves().find(mv => mv.from === D && mv.to === m.to); if (!re) continue; const A2 = new Board(fa); A2.make(re);
          if (A2.attackers(y, them).length === 0 && A2.attackers(y, us).length > 0) return mk('overloaded', { targets: [{ sq: D, role: 'defender', why: `The ${nm(B0, D)} is the only defender of two pieces — too much work for one piece.` }, { sq: y, role: 'loose', why: `It also has to guard the ${nm(B0, y)}. If it takes back on ${sqName(m.to)}, this piece is left alone.` }], lines: [L(D, m.to, 'attack', fen), L(D, y, 'attack', fen)], text: `${S} attacks an overloaded defender: the ${nm(B0, D)} guards both ${sqName(m.to)} and ${sqName(y)}, and it cannot do both jobs.` });
        }
      }
      for (let y = 0; y < 64; y++) {
        const q = B0.b[y]; if (!q || colorOf(q) !== them || y === m.to || q.toLowerCase() === 'k' || val(q) < 300) continue;
        if (!B0.attacksFrom(m.to).includes(y) || !B0.attackers(y, them).includes(m.to)) continue;
        if (A.attackers(y, them).length === 0 && A.attackers(y, us).length > 0) return mk('removing-defender', { targets: [{ sq: m.to, role: 'defender', why: `This ${pieceName(X)} on ${sqName(m.to)} was defending the ${nm(B0, y)}. Take it away!` }, { sq: y, role: 'loose', why: `Without its defender, the ${nm(B0, y)} is attacked and unprotected.` }], lines: [L(m.to, y, 'attack', fen)], text: `${S} removes the defender: the ${pieceName(X)} on ${sqName(m.to)} was guarding the ${nm(B0, y)}, which is now left undefended.` });
      }
      if (m.piece.toLowerCase() !== 'k' && val(X) > val(m.piece) + 50) return mk('winning-capture', { targets: [{ sq: m.to, role: 'won', why: `The ${pieceName(X)} on ${sqName(m.to)} is worth more than your ${pieceName(m.piece)} — the trade wins material.` }], lines: [], text: `${S} wins material: your ${pieceName(m.piece)} takes a ${pieceName(X)}, which is worth more${defs.length ? ', even if it is taken back' : ''}.` });
      if (!defs.length) return mk('hanging', { targets: [{ sq: m.to, role: 'won', why: `Nothing defends the ${pieceName(X)} on ${sqName(m.to)}: it was hanging.` }], lines: [], text: `${S} takes a hanging ${pieceName(X)}: nothing defended it.` });
    }
    /* 7 · promotion */
    if (m.promo) return mk('promotion', { targets: A.inCheck() ? [{ sq: kT, role: 'king', why: `The new ${pieceName(m.promo)} gives check to the king on ${sqName(kT)}.` }] : [], lines: A.inCheck() ? [L(m.to, kT)] : [], text: `${S}: the pawn reaches the last rank and becomes a ${pieceName(m.promo)}.` });
    /* 8 · check + attack (double attack) */
    if (A.inCheck() && moverHits.length && holdsSquare(A, m.to)) return mk('double-attack', { targets: [{ sq: kT, role: 'king', why: `Check! The king on ${sqName(kT)} must be answered first.` }, { sq: moverHits[0], role: 'target', why: `At the same time the ${pc} attacks the ${nm(A, moverHits[0])}.` }], lines: [L(m.to, kT), L(m.to, moverHits[0])], text: `${S} is a double attack: check to the king and an attack on the ${nm(A, moverHits[0])} with the same move.` });
    /* 9 · what the analysis line does (only as far as it is legal): mate, or material */
    const ln = legalLine(fen, line && line.length && legalLine(fen, [line[0]]).sans[0] === S ? line : [S, ...(line || [])]);
    if (ln.sans.length >= 2) {
      const E = new Board(ln.fen);
      if (E.isMate() && E.turn === them) { const n = Math.ceil(ln.sans.length / 2); return mk('mating-attack', { targets: [{ sq: kT, role: 'king', why: `This king is the target: the line ends in checkmate.` }], lines: [], mateIn: n, text: `${S} starts a mating attack: in the analysis line (${ln.sans.join(' ')}) it is checkmate in ${n} move${n === 1 ? '' : 's'}. A hypothetical line — it was not played.` }); }
      const gain = (matFor(E, us) - matFor(E, them)) - (matFor(new Board(fen), us) - matFor(new Board(fen), them));
      if (gain >= 2) {
        /* the first enemy piece we capture in the line, if it stands on that square now */
        const R = new Board(fen); let won = -1; for (const s of ln.sans) { const mv = R.parse(s); if (R.turn === us && mv.captured && mv.captured.toLowerCase() !== 'p' && new Board(fen).b[mv.to] === mv.captured) { won = mv.to; break; } R.make(mv); }
        return mk('material', { gain, targets: won >= 0 ? [{ sq: won, role: 'won', why: `In the line, this ${nm(new Board(fen), won)} is won.` }] : [], lines: [], text: `${S} wins material: by the end of the analysis line (${ln.sans.join(' ')}) you are ${gain} point${gain === 1 ? '' : 's'} better off. A hypothetical line — it was not played.` });
      }
    }
    return null;
  }
}

/* ======================== 2. building the discovery ======================== */
type Ctx = { eventId: string; fen: string; view: 'actual' | 'hypo'; viewLabel: string };
const target = (ctx: Ctx, stage: number, type: 'piece' | 'square', sq: number, B: Board, color: GdColor, label: string, explanation: string): DiscoveryTarget =>
  ({ id: `${ctx.eventId}:${stage}:${type}:${sqName(sq)}`, type, square: sqName(sq), piece: type === 'piece' ? B.b[sq] : undefined, color, label, explanation, required: true });
const lineOf = (l: { from: number; to: number; rel: 'attack' | 'xray'; fen: string }, color: GdColor = 'cyan'): DiscoveryLine => ({ from: sqName(l.from), to: sqName(l.to), color, dash: true, fen: l.fen, rel: l.rel });

/** the stages of an OPPORTUNITY (the student's better move): key piece → what it hits → where it lands */
function opportunityStages(ctx: Ctx, tac: Tactic | null, fen: string, best: string, landColor: GdColor = 'gold'): DiscoveryStage[] {
  const B = new Board(fen); const m = B.parse(best); if (!m) return [];
  const pc = pieceName(m.piece); const st: DiscoveryStage[] = []; const name = tac ? tac.name.toLowerCase() : 'idea';
  const lines = tac ? tac.lines.map(l => lineOf(l)) : [];
  const S = (title: string, narration: string, instruction: string, tg: DiscoveryTarget[], ls: DiscoveryLine[] = []) => st.push({ id: `${ctx.eventId}:s${st.length}`, title, narration, instruction, fen, view: ctx.view, viewLabel: ctx.viewLabel, targets: tg, lines: ls });
  S('Find the key piece', `Look at your ${pc} on ${sqName(m.from)}. It can create the ${name}.`, `Tap the ${pc} that creates the ${name}.`, [target(ctx, 0, 'piece', m.from, B, 'blue', `Your ${pc} (${sqName(m.from)})`, `Exactly! This ${pc} is the key to the idea.`)]);
  if (tac && tac.helper && B.b[tac.helper.sq] && colorOf(B.b[tac.helper.sq]) === B.turn) S('Find the hidden attacker', `Now look behind the ${pc}. Which of your pieces is waiting on the same line?`, 'Tap the hidden attacker behind it.', [target(ctx, st.length, 'piece', tac.helper.sq, B, 'blue', `Hidden attacker (${sqName(tac.helper.sq)})`, `Yes! ${tac.helper.why}`)], lines.filter(l => l.from === sqName(tac.helper.sq)));
  const tg = tac ? tac.targets.filter(x => B.b[x.sq] || x.role === 'won') : [];
  const role = (x: TacticTarget) => ({ king: 'The king', pinned: 'Pinned piece', behind: 'The piece behind', front: 'Front piece', defender: 'The defender', loose: 'Left unprotected', blocker: 'Blocking its own king', won: 'The prize', target: 'Under attack' } as any)[x.role] || 'Clue';
  const instr = (x: TacticTarget, first: boolean) => {
    const P = tac.pattern;
    if (P === 'fork' || P === 'double-attack') return first ? `Tap the first valuable piece the ${pc} would attack.` : 'Now find the other target.';
    if (P === 'mate' || P === 'backrank' || P === 'mating-attack') return x.role === 'king' ? 'Tap the king that would be checkmated.' : 'Tap the pawns that block their own king’s escape.';
    if (P === 'absolute-pin' || P === 'relative-pin') return x.role === 'pinned' ? 'Tap the piece that would be pinned.' : 'Tap the piece hiding behind it on the same line.';
    if (P === 'skewer') return x.role === 'front' ? 'Tap the piece in front.' : 'Tap the piece behind it on the same line.';
    if (P === 'overloaded') return x.role === 'defender' ? 'Tap the defender that has too much work.' : 'Tap the other piece it has to guard.';
    if (P === 'removing-defender') return x.role === 'defender' ? 'Tap the defender you can remove.' : 'Tap the piece that loses its protection.';
    if (P === 'hanging' || P === 'winning-capture' || P === 'material') return 'Tap the piece you can win.';
    if (P === 'discovered-check' || P === 'discovered-attack' || P === 'double-check') return x.role === 'king' ? 'Tap the king that is suddenly in check.' : 'Tap the piece that is suddenly attacked.';
    if (P === 'promotion') return 'Tap the king the new queen would check.';
    return 'Tap the piece under attack.';
  };
  /* the narration asks — it never names the answer before the student has tapped it */
  const ask = (): string => { const to = sqName(m.to); switch (tac.pattern) {
    case 'fork': return `Imagine the ${pc} on ${to}. Which pieces would it attack at the same time?`;
    case 'double-attack': return `${best} does two things at once. Find both targets.`;
    case 'mate': case 'backrank': case 'mating-attack': case 'promotion': return `After ${best}, look at the enemy king. Can it escape?`;
    case 'absolute-pin': case 'relative-pin': return `Look along the line from ${to}. Which enemy piece would be stuck?`;
    case 'skewer': return `Look along the line from ${to}: two enemy pieces stand on it.`;
    case 'discovered-check': case 'discovered-attack': case 'double-check': return `When the ${pc} moves away, what does the hidden attacker hit?`;
    case 'overloaded': return 'One enemy defender is guarding two things. Find it.';
    case 'removing-defender': return 'Which enemy piece is doing an important defending job?';
    default: return 'Which enemy piece can you win?'; } };
  if (tg.length) {
    const first = tg[0]; const rest = tg.slice(1);
    S(tac.pattern === 'fork' ? 'Find the first target' : 'Find what it hits', ask(), instr(first, true), [target(ctx, st.length, 'piece', first.sq, B, 'red', `${role(first)} (${sqName(first.sq)})`, first.why)], lines.filter(l => l.to === sqName(first.sq) || l.from === sqName(first.sq)));
    if (rest.length) { const k = st.length; S(tac.pattern === 'fork' ? 'Find the second target' : 'Find the next clue', rest.length > 1 ? `There ${rest.length === 1 ? 'is one more' : `are ${rest.length} more`} to find.` : (tac.pattern === 'fork' ? `Good observation. The ${pc} attacks more than one piece.` : 'Good observation. One more piece belongs to this idea.'), instr(rest[0], false), rest.map(x => target(ctx, k, 'piece', x.sq, B, 'red', `${role(x)} (${sqName(x.sq)})`, x.why)), lines.filter(l => rest.some(x => l.to === sqName(x.sq) || l.from === sqName(x.sq)))); }
  }
  const capturePattern = tac && ['hanging', 'winning-capture', 'removing-defender'].includes(tac.pattern);
  if (!capturePattern) {
    const why = tac ? `Yes — ${best} lands here. ${tac.text}` : `Yes — ${best} goes here. This is the move the analysis prefers.`;
    S('Find the landing square', tac && tac.pattern === 'promotion' ? 'The pawn is one step from the last rank.' : `Where does the ${pc} need to go?`, tac && tac.pattern === 'promotion' ? 'Tap the square where the pawn becomes a new piece.' : `Tap the square where the ${pc} needs to land.`, [target(ctx, st.length, 'square', m.to, B, landColor, `Landing square (${sqName(m.to)})`, why)], lines);
  }
  return st;
}

/** the stages of a THREAT (what the student's move allowed), then the better move as an alternative */
function threatStages(ctx: Ctx, tac: Tactic | null, fenAfter: string, reply: string): DiscoveryStage[] {
  const A = new Board(fenAfter); const r = A.parse(reply); if (!r) return [];
  const pc = pieceName(r.piece); const st: DiscoveryStage[] = []; const lines = tac ? tac.lines.map(l => lineOf(l, 'red')) : [];
  const S = (title: string, narration: string, instruction: string, tg: DiscoveryTarget[], ls: DiscoveryLine[] = []) => st.push({ id: `${ctx.eventId}:t${st.length}`, title, narration, instruction, fen: fenAfter, view: ctx.view, viewLabel: ctx.viewLabel, targets: tg, lines: ls });
  S('Find the dangerous piece', `After your move, look at the opponent’s ${pc} on ${sqName(r.from)}.`, `Tap the enemy ${pc} that can punish your move.`, [target(ctx, 0, 'piece', r.from, A, 'red', `Their ${pc} (${sqName(r.from)})`, `Exactly! This ${pc} is the danger: its strongest reply is ${reply}.`)]);
  /* the student's pieces in danger, named on the board as it is NOW (a captured piece still stands on the landing square) */
  const me = other(A.turn) as Side; const mine = (tac ? tac.targets.filter(x => A.b[x.sq] && colorOf(A.b[x.sq]) === me) : []).map(x => ({ sq: x.sq, why: x.sq === r.to ? `Your ${nm(A, x.sq)} can be taken: ${reply}.` : x.why.replace(/^The /, 'Your ') }));
  if (r.captured && !mine.some(x => x.sq === r.to)) mine.unshift({ sq: r.to, why: `Your ${nm(A, r.to)} can be taken: ${reply}.` });
  if (mine.length) { const k = st.length; S('Find what is in danger', `If they play ${reply}, which of your pieces is in trouble?`, mine.length > 1 ? 'Tap every one of your pieces that is in danger.' : (A.b[mine[0].sq].toLowerCase() === 'k' ? 'Tap your king that is in danger.' : 'Tap your piece that is in danger.'), mine.map(x => target(ctx, k, 'piece', x.sq, A, 'red', `In danger: your ${pieceName(A.b[x.sq])} (${sqName(x.sq)})`, x.why)), lines.filter(l => mine.some(x => l.to === sqName(x.sq)))); }
  if (mine.some(x => x.sq === r.to)) return st; /* a capture: the piece in danger IS the landing square */
  const landWhy = tac ? `Yes — ${reply} lands here. ${tac.text}` : `Yes — ${reply} lands here${r.captured ? ` and takes your ${pieceName(r.captured)}` : ''}. This is the reply the analysis found.`;
  S('Find where the danger lands', `Where would the ${pc} go?`, `Tap the square where their ${pc} would land.`, [target(ctx, st.length, 'square', r.to, A, 'red', `Their landing square (${sqName(r.to)})`, landWhy)], lines);
  return st;
}

/** which of my pieces are loose (can be won) after a move — used to say what the better move keeps safe */
const looseAfter = (fen: string, san: string, me: Side) => { const B = new Board(fen); const m = B.parse(san); if (!m) return []; B.make(m); const out: number[] = []; for (let s = 0; s < 64; s++) { const p = B.b[s]; if (!p || colorOf(p) !== me || p.toLowerCase() === 'k') continue; const at = B.attackers(s, other(me)); if (!at.length) continue; if (!B.attackers(s, me).length || Math.min(...at.map(a => val(B.b[a]))) < val(p)) out.push(s); } return out; };

/* ---------------- the understanding check (one short question, built from the verified facts) ---------------- */
const others = (B: Board, side: Side, not: number[]) => { const out: number[] = []; for (let s = 0; s < 64; s++) { const p = B.b[s]; if (p && colorOf(p) === side && !not.includes(s) && p.toLowerCase() !== 'k') out.push(s); } return out.sort((a, b) => val(B.b[b]) - val(B.b[a]) || a - b); };
const rot = <T,>(xs: T[], k: number) => xs.slice(k % xs.length).concat(xs.slice(0, k % xs.length));
function questionFor(tac: Tactic | null, mode: 'opportunity' | 'threat', fen: string, best: string, actual: string): DiscoveryQuestion | null {
  if (!tac) return null; const B = new Board(fen); const A = new Board(tac.fenAfter); const k = (tac.from + tac.to) % 3;
  const pick = (q: string, right: number, side: Side, explain: string, bd = B) => { const pool = others(bd, side, [right]).filter(s => bd.b[s].toLowerCase() !== 'p').concat(others(bd, side, [right]).filter(s => bd.b[s].toLowerCase() === 'p')).slice(0, 2); if (pool.length < 2) return null; return { q, choices: rot([{ label: cap(nm(bd, right)), ok: true, why: explain }, ...pool.map(s => ({ label: cap(nm(bd, s)), ok: false, why: `Not the ${nm(bd, s)} — look at the glowing clues again.` }))], k) }; };
  if (mode === 'threat') { /* fen = the position right after the student's move (before the reply) */ const me = other(B.turn) as Side; const t = tac.targets.find(x => x.role !== 'king' && B.b[x.sq] && colorOf(B.b[x.sq]) === me) || (B.b[tac.to] && colorOf(B.b[tac.to]) === me ? { sq: tac.to, why: `${tac.san} takes it.` } : null); if (tac.pattern === 'mate' || tac.pattern === 'backrank') return { q: `What did ${actual} allow?`, choices: rot([{ label: `Checkmate (${tac.san})`, ok: true, why: tac.text }, { label: 'Nothing — it was safe', ok: false, why: `It was not safe: ${tac.san} is checkmate.` }, { label: 'Only a check', ok: false, why: `More than a check: ${tac.san} is checkmate.` }], k) }; return t ? pick(`Which of your pieces was in danger after ${actual}?`, t.sq, me, t.why, B) : null; }
  switch (tac.pattern) {
    case 'mate': case 'backrank': return { q: `After ${best}, how many safe squares does the king have?`, choices: rot([{ label: '0', ok: true, why: tac.text }, { label: '1', ok: false, why: 'Count again: every square is blocked or covered — that is checkmate.' }, { label: '2', ok: false, why: 'Count again: every square is blocked or covered — that is checkmate.' }], k) };
    case 'fork': { const ts = tac.targets.slice(0, 2).map(x => x.sq); const other2 = others(A, other(tac.side), ts).filter(s => !A.attacksFrom(tac.to).includes(s)).slice(0, 2); if (other2.length < 2) return null; const lbl = (xs: number[]) => xs.map(s => `the ${nm(A, s)}`).join(' and ');
      return { q: `Which two pieces would the ${pieceName(tac.piece)} attack at the same time?`, choices: rot([{ label: cap(lbl(ts)), ok: true, why: tac.text }, { label: cap(lbl([ts[0], other2[0]])), ok: false, why: `The ${nm(A, other2[0])} is not attacked by the ${pieceName(tac.piece)}.` }, { label: cap(lbl([other2[1], ts[1]])), ok: false, why: `The ${nm(A, other2[1])} is not attacked by the ${pieceName(tac.piece)}.` }], k) }; }
    case 'absolute-pin': case 'relative-pin': { const p = tac.targets.find(x => x.role === 'pinned'); return p ? pick('Which enemy piece would be pinned?', p.sq, colorOf(B.b[p.sq]), p.why) : null; }
    case 'skewer': { const p = tac.targets.find(x => x.role === 'behind'); return p ? pick('Which piece could be won behind the front piece?', p.sq, colorOf(B.b[p.sq]), p.why) : null; }
    case 'discovered-check': case 'discovered-attack': case 'double-check': return tac.helper ? pick('Which of your pieces made the hidden attack?', tac.helper.sq, tac.side, tac.helper.why) : null;
    case 'overloaded': case 'removing-defender': { const p = tac.targets.find(x => x.role === 'defender'); return p && B.b[p.sq] ? pick(tac.pattern === 'overloaded' ? 'Which enemy piece had too much work?' : 'Which defender did the move remove?', p.sq, colorOf(B.b[p.sq]), p.why) : null; }
    case 'hanging': case 'winning-capture': return pick('What was the opponent unable to defend?', tac.to, other(tac.side), tac.targets[0] ? tac.targets[0].why : tac.text);
    case 'promotion': { const pr = pieceName(new Board(fen).parse(best).promo || 'q'); const all = ['queen', 'rook', 'knight'].filter(x => x !== pr); return { q: `What does the pawn become in ${best}?`, choices: rot([{ label: cap(pr), ok: true, why: tac.text }, ...all.slice(0, 2).map(x => ({ label: cap(x), ok: false, why: `In ${best} it becomes a ${pr}.` }))], k) }; }
    default: return pick(`Which piece makes the stronger move ${best}?`, tac.from, tac.side, `${best} is played by the ${nm(B, tac.from)}.`);
  }
}

/* ---------------- the demonstration (played on the cinema board; hypothetical moves tagged 'h') ---------------- */
const G_ = (e: any): Ev => ({ ...e, tag: 'g' }) as Ev; const H_ = (e: any): Ev => ({ ...e, tag: 'h' }) as Ev;
const SAY = (text: string, tsu?: string): Ev => ({ t: 'say', text, tsu }) as Ev;
function tacticOverlays(tac: Tactic | null, landTone: string, danger = false): Ev[] {
  if (!tac) return [];
  const ev: Ev[] = [{ t: 'hi', sq: [sqName(tac.to)], c: landTone } as Ev];
  const tg = tac.targets.map(x => sqName(x.sq)); if (tg.length) ev.push({ t: 'hi', sq: tg, c: 'red', par: true } as Ev);
  if (tac.helper) ev.push({ t: 'hi', sq: [sqName(tac.helper.sq)], c: 'blue', par: true } as Ev);
  tac.lines.filter(l => l.fen === tac.fenAfter).forEach(l => ev.push({ t: 'arrow', from: sqName(l.from), to: sqName(l.to), c: danger ? 'red' : 'xray', dash: l.rel === 'xray', par: true } as Ev));
  return ev;
}
function opportunityDemo(G: { you: Side }, fen: string, actual: string, best: string, variation: string[], tac: Tactic | null): Ev[] {
  const B = new Board(fen); const m = B.parse(best); const pc = pieceName(m.piece);
  const ev: Ev[] = [G_({ t: 'scene', fen }), SAY('Wait! There was something important in this position.', 'surprised'), SAY(`Look carefully: ${SIDE[B.turn]} to move. There was a stronger possibility than ${actual}.`, 'look'),
    { t: 'hi', sq: [sqName(m.from)], c: 'blue' } as Ev, SAY(`This ${pc} on ${sqName(m.from)} is the key piece.`, 'point'), { t: 'clear' } as Ev,
    H_({ t: 'move', m: best, key: true, tsu: 'idea' }), ...tacticOverlays(tac, TONE.gold), SAY(tac ? tac.text : `${best} — the move the analysis prefers here.`, 'explain'), { t: 'clear' } as Ev];
  const rest = variation.slice(1, 4);
  if (rest.length) { ev.push(SAY(`What could happen next (analysis line — hypothetical, not played): ${rest.join(' ')}.`, 'explain')); rest.forEach(s => ev.push(H_({ t: 'move', m: s }))); }
  const E = new Board(legalLine(fen, variation).fen); const gain = (matFor(E, B.turn) - matFor(E, other(B.turn))) - (matFor(B, B.turn) - matFor(B, other(B.turn)));
  if (E.isMate()) ev.push(SAY('That line ends in checkmate.', 'celebrate')); else if (gain > 0 && variation.length > 1) ev.push(SAY(`At the end of that line you would be ${gain} point${gain === 1 ? '' : 's'} of material better off.`, 'idea'));
  ev.push({ t: 'clear' } as Ev, SAY('Now back to the actual game.', 'encourage'), G_({ t: 'scene', fen }), SAY(`In the game, ${actual} was played instead. Now it is your turn to find the clues.`, 'ask'));
  return ev;
}
function threatDemo(fen: string, actual: string, fenAfter: string, reply: string, replyActual: boolean, punish: string[], tac: Tactic | null, best: string, keeps: string): Ev[] {
  const B = new Board(fen); const am = B.parse(actual);
  const ev: Ev[] = [G_({ t: 'scene', fen }), SAY('Wait! This move needs a closer look.', 'surprised'), { t: 'hi', sq: [sqName(am.from)], c: 'blue' } as Ev, SAY(`In the game you played ${actual}.`, 'point'), { t: 'clear' } as Ev, G_({ t: 'move', m: actual, key: true }),
    SAY(`Now look at your opponent’s strongest reply${replyActual ? ' — they found it in the game' : ' (analysis — hypothetical, not played)'}.`, 'look'), (replyActual ? G_ : H_)({ t: 'move', m: reply, key: true, tsu: 'warn' }), ...tacticOverlays(tac, TONE.red, true), SAY(tac ? tac.text : `${reply}: the reply the analysis found.`, 'warn'), { t: 'clear' } as Ev];
  const more = punish.slice(0, 2); if (more.length && !new Board(legalLine(fenAfter, [reply]).fen).isMate()) { ev.push(SAY(`A likely continuation (analysis line — hypothetical): ${more.join(' ')}.`, 'explain')); more.forEach(s => ev.push(H_({ t: 'move', m: s }))); ev.push({ t: 'clear' } as Ev); }
  if (best) { const bm = B.parse(best); ev.push(SAY('Rewind. The same position — another choice.', 'encourage'), G_({ t: 'scene', fen }), { t: 'hi', sq: [sqName(bm.from)], c: 'blue' } as Ev, H_({ t: 'move', m: best, key: true }), { t: 'hi', sq: [sqName(bm.to)], c: TONE.purple, par: true } as Ev, SAY(`${best} instead of ${actual}${keeps ? ` — ${keeps}` : ''}. A hypothetical move: it was not played.`, 'explain'), { t: 'clear' } as Ev); }
  ev.push(SAY('Now back to the actual game, right after your move. Your turn to find the clues.', 'ask'), G_({ t: 'scene', fen: fenAfter }));
  return ev;
}

/** one verified discovery for a cinema moment, or null when the analysis does not support one */
export function buildDiscovery(G: any, m: any, d: any): GuidedDiscovery | null {
  if (!G || !m || !d || !DISCOVERY_KINDS.includes(m.kind) || m.side !== G.you) return null;
  const p = G.plies[m.ply]; if (!p) return null; const fen = p.fenBefore; const src = d.bestSrc === 'stored' ? G.engName : d.bestSrc === 'radar' ? 'the Radar engine (checked now)' : G.engName;
  const best = d.best && d.best !== p.san && legalLine(fen, [d.best]).sans[0] ? legalLine(fen, [d.best]).sans[0] : '';
  const variation = best ? legalLine(fen, d.lineBest && d.lineBest[0] === best ? d.lineBest : [best]).sans : [];
  const reply = d.reply ? legalLine(p.fenAfter, [d.reply]).sans[0] || '' : '';
  const base = { eventId: m.id, eventType: m.kind, side: G.you, positionFen: fen, actualMove: p.san, actualNo: p.no, candidateMove: best, variation, reply, replyActual: !!d.replyActual && reply === d.actualNext, source: src };
  let gd: GuidedDiscovery | null = null;
  if ((m.kind === 'blunder' || m.kind === 'mistake') && reply) {
    const punish = legalLine(p.fenAfter, (d.linePunish || []).slice(1)).sans; const tac = detectTactic(p.fenAfter, reply, punish);
    const ctx: Ctx = { eventId: m.id, fen: p.fenAfter, view: 'actual', viewLabel: `🎬 ACTUAL GAME · after ${p.no} ${p.san}` };
    const stages = threatStages(ctx, tac, p.fenAfter, reply);
    let keeps = ''; if (best) { const a = looseAfter(fen, p.san, G.you), b = new Set(looseAfter(fen, best, G.you)); const saved = a.filter(s => !b.has(s) && s !== new Board(fen).parse(best).from).map(s => nm(new Board(fen), s)); keeps = saved.length ? `your ${saved.join(' and ')} would not be left loose` : ''; if (tac && (tac.pattern === 'mate' || tac.pattern === 'backrank') && !new Board(legalLine(legalLine(fen, [best]).fen, [reply]).fen).isMate()) keeps = keeps ? `${keeps}, and ${reply} would not be checkmate` : `${reply} would no longer be checkmate`; }
    if (best) { const bctx: Ctx = { eventId: m.id, fen, view: 'actual', viewLabel: `🎬 ACTUAL GAME · before ${p.no} ${p.san}` }; const B = new Board(fen); const bm = B.parse(best);
      stages.push({ id: `${m.id}:alt`, title: 'Find the better choice', narration: `Back to the position before ${p.san}. The analysis (${src}) prefers ${best}${keeps ? ` — ${keeps}` : ''}.`, instruction: `Tap your ${pieceName(bm.piece)} for the better move, then the square it goes to.`, fen, view: 'actual', viewLabel: bctx.viewLabel,
        targets: [target(bctx, 9, 'piece', bm.from, B, 'blue', `Your ${pieceName(bm.piece)} (${sqName(bm.from)})`, `Yes — this ${pieceName(bm.piece)} makes the better move.`), target(bctx, 9, 'square', bm.to, B, 'purple', `Better move ${best} (${sqName(bm.to)})`, `${best}: the alternative continuation${keeps ? ` — ${keeps}` : ''}.`)], lines: [] }); }
    gd = { ...base, mode: 'threat', pattern: tac ? tac.pattern : 'simple', patternName: tac ? tac.name : 'The opponent’s strongest reply', stages, demo: threatDemo(fen, p.san, p.fenAfter, reply, base.replyActual, punish.slice(1), tac, best, keeps), question: questionFor(tac, 'threat', p.fenAfter, best, p.san), simple: !tac, summary: tac ? tac.text : `${p.san} allowed ${reply} (analysis: ${src}).` };
  } else if (best) {
    const tac = detectTactic(fen, best, variation); const ctx: Ctx = { eventId: m.id, fen, view: 'actual', viewLabel: `🎬 ACTUAL GAME · before ${p.no} ${p.san}` };
    gd = { ...base, mode: 'opportunity', pattern: tac ? tac.pattern : 'simple', patternName: tac ? tac.name : PATTERN_NAME.simple, stages: opportunityStages(ctx, tac, fen, best), demo: opportunityDemo(G, fen, p.san, best, variation, tac), question: questionFor(tac, 'opportunity', fen, best, p.san), simple: !tac, summary: tac ? tac.text : `${best} was stronger than ${p.san} (analysis: ${src}).` };
  }
  return gd ? sanitizeDiscovery(gd) : null;
}
export function buildDiscoveries(G: any, M: any[], D: Record<number, any>): Record<string, GuidedDiscovery> {
  const out: Record<string, GuidedDiscovery> = {};
  for (const m of M || []) { try { const gd = buildDiscovery(G, m, D && D[m.ply]); if (gd) out[m.id] = gd; } catch { /* a moment that cannot be verified simply has no discovery */ } }
  return out;
}

/* ======================== 3. validation: every target against its real position ======================== */
export function validateDiscovery(gd: GuidedDiscovery): string[] {
  const err: string[] = []; const e = (x: string) => err.push(x);
  if (checkFen(gd.positionFen)) e(`position: ${checkFen(gd.positionFen)}`);
  if (legalLine(gd.positionFen, [gd.actualMove]).sans.length !== 1) e(`actual move ${gd.actualMove} is not legal`);
  if (gd.variation.length && legalLine(gd.positionFen, gd.variation).sans.length !== gd.variation.length) e('variation is not legal');
  if (gd.candidateMove && gd.candidateMove === gd.actualMove) e('candidate equals the actual move');
  for (const st of gd.stages) {
    if (checkFen(st.fen)) { e(`${st.id}: bad FEN`); continue; } const B = new Board(st.fen); const seen = new Set<string>();
    for (const t of st.targets) {
      if (t.type === 'line') continue;
      if (!t.square || !/^[a-h][1-8]$/.test(t.square)) { e(`${t.id}: no square`); continue; }
      if (t.required && seen.has(t.square)) e(`${t.id}: two clues on ${t.square} in one stage`); seen.add(t.square);
      if (t.type === 'piece' && B.b[sqIndex(t.square)] !== t.piece) e(`${t.id}: expected ${t.piece} on ${t.square}, found ${B.b[sqIndex(t.square)] || 'nothing'}`);
    }
    for (const l of st.lines) {
      let L: Board; try { L = new Board(l.fen); } catch { e(`${st.id}: bad line FEN`); continue; } const a = sqIndex(l.from), b = sqIndex(l.to);
      if (l.rel === 'attack' && !L.attacksFrom(a).includes(b)) e(`${st.id}: ${l.from} does not attack ${l.to}`);
      if (l.rel === 'xray') { const bt = between(a, b); if (!bt || bt.some(s => L.b[s]) || !L.b[a] || !L.b[b]) e(`${st.id}: ${l.from}–${l.to} is not one open line`); }
    }
  }
  return err;
}
/** drop what cannot be verified; a discovery needs at least two required clues to be worth locking the replay */
export function sanitizeDiscovery(gd: GuidedDiscovery): GuidedDiscovery | null {
  const ok = (st: DiscoveryStage) => { const B = new Board(st.fen); return { ...st, targets: st.targets.filter(t => t.type === 'line' || (t.square && (t.type !== 'piece' || B.b[sqIndex(t.square)] === t.piece))).filter((t, i, a) => a.findIndex(x => x.square === t.square && x.type !== 'line') === i), lines: st.lines.filter(l => { try { const L = new Board(l.fen); const a = sqIndex(l.from), b = sqIndex(l.to); if (l.rel === 'attack') return L.attacksFrom(a).includes(b); const bt = between(a, b); return !!bt && !bt.some(s => L.b[s]); } catch { return false; } }) }; };
  const stages = gd.stages.map(ok).filter(st => st.targets.some(t => t.required));
  const out = { ...gd, stages };
  if (requiredTargets(out).length < 2 || validateDiscovery(out).length) return null;
  try { compile('gd-' + gd.eventId, gd.demo); } catch { return null; } /* the demonstration must be legal too */
  return out;
}
export const requiredTargets = (gd: GuidedDiscovery) => gd.stages.flatMap(s => s.targets.filter(t => t.required));
/** the stage the student is working on (the first with a clue still to find), or -1 when all are found */
export const stageIndex = (gd: GuidedDiscovery, found: string[]) => gd.stages.findIndex(s => s.targets.some(t => t.required && !found.includes(t.id)));
export const allFound = (gd: GuidedDiscovery, found: string[]) => requiredTargets(gd).every(t => found.includes(t.id));
/** a tap on square s during stage k: the clue it acknowledges, 'again' (already found), or null (not a clue) */
export function tapTarget(gd: GuidedDiscovery, found: string[], s: string): DiscoveryTarget | 'again' | null {
  const k = stageIndex(gd, found); if (k < 0) return null; const st = gd.stages[k];
  const t = st.targets.find(x => x.type !== 'line' && x.square === s && !found.includes(x.id)); if (t) return t;
  return gd.stages.slice(0, k + 1).some(x => x.fen === st.fen && x.targets.some(y => y.square === s && found.includes(y.id))) ? 'again' : null;
}
/** the demonstration compiled with its honesty tags (actual / hypothetical) */
export function compileDemo(gd: GuidedDiscovery): { C: Compiled | null; tags: Tag[][] } {
  try { return { C: compile('gd-demo-' + gd.eventId, gd.demo), tags: tagMap(gd.demo) }; } catch { return { C: null, tags: [] }; }
}
