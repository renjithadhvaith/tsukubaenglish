// @ts-nocheck -- checked by radar.test.ts (perft, PGN, coach); strict index-signature style is skipped like the other game files
/* ♟️ Blunder Radar chess rules (2026-11). Written for the Learning Hub, no packages (keeps the bundle light, no GPL code).
   Board: 64 strings, index = rank * 8 + file (a1 = 0, h8 = 63). 'P N B R Q K' = white, 'p n b r q k' = black, '' = empty.
   Checked by radar.test.ts with the standard perft counts (start position, Kiwipete, en passant / promotion positions). */

export type Color = 'w' | 'b';
export type Move = { from: number; to: number; piece: string; captured: string; promo: string; flag: '' | 'k' | 'q' | 'ep' | '2' };
type Undo = { m: Move; castle: string; ep: number; half: number };

export const FILES = 'abcdefgh';
export const sqName = (i: number) => FILES[i & 7] + ((i >> 3) + 1);
export const sqIndex = (s: string) => (s.charCodeAt(1) - 49) * 8 + (s.charCodeAt(0) - 97);
export const isWhite = (p: string) => p !== '' && p === p.toUpperCase();
export const colorOf = (p: string): Color | '' => (p ? (isWhite(p) ? 'w' : 'b') : '');
export const other = (c: Color): Color => (c === 'w' ? 'b' : 'w');
export const VALUE: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
export const val = (p: string) => VALUE[p.toLowerCase()] || 0;
export const uci = (m: Move) => sqName(m.from) + sqName(m.to) + (m.promo ? m.promo.toLowerCase() : '');
export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const NAME: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const pieceName = (p: string) => NAME[p.toLowerCase()] || 'piece';

/* ---- move tables (made once) ---- */
const inB = (f: number, r: number) => f >= 0 && f < 8 && r >= 0 && r < 8;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]; // 0-3 rook, 4-7 bishop
export const RAYS: number[][][] = []; const KN: number[][] = []; const KG: number[][] = [];
for (let s = 0; s < 64; s++) {
  const f = s & 7, r = s >> 3;
  RAYS[s] = DIRS.map(([df, dr]) => { const out: number[] = []; let ff = f + df, rr = r + dr; while (inB(ff, rr)) { out.push(rr * 8 + ff); ff += df; rr += dr; } return out; });
  KN[s] = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]].filter(([df, dr]) => inB(f + df, r + dr)).map(([df, dr]) => (r + dr) * 8 + f + df);
  KG[s] = DIRS.filter(([df, dr]) => inB(f + df, r + dr)).map(([df, dr]) => (r + dr) * 8 + f + df);
}

export class Board {
  b: string[] = new Array(64).fill('');
  turn: Color = 'w'; castle = 'KQkq'; ep = -1; half = 0; full = 1;
  private hist: Undo[] = [];

  constructor(fen: string = START_FEN) { this.load(fen); }
  clone(): Board { const n = new Board(this.fen()); return n; }

  load(fen: string) {
    const [pos, turn, castle, ep, half, full] = fen.trim().split(/\s+/);
    const rows = (pos || '').split('/'); if (rows.length !== 8) throw new Error('Bad FEN');
    this.b = new Array(64).fill('');
    rows.forEach((row, i) => { let f = 0; const r = 7 - i; for (const ch of row) { if (/\d/.test(ch)) f += +ch; else { this.b[r * 8 + f] = ch; f++; } } });
    this.turn = turn === 'b' ? 'b' : 'w'; this.castle = castle && castle !== '-' ? castle : '';
    this.ep = ep && ep !== '-' ? sqIndex(ep) : -1; this.half = +(half || 0); this.full = +(full || 1); this.hist = [];
  }
  fen(): string {
    const rows: string[] = [];
    for (let r = 7; r >= 0; r--) { let row = '', e = 0; for (let f = 0; f < 8; f++) { const p = this.b[r * 8 + f]; if (!p) e++; else { if (e) { row += e; e = 0; } row += p; } } if (e) row += e; rows.push(row); }
    return `${rows.join('/')} ${this.turn} ${this.castle || '-'} ${this.ep >= 0 ? sqName(this.ep) : '-'} ${this.half} ${this.full}`;
  }
  /** position key without the move counters (for repeats / caches) */
  key(): string { return this.fen().split(' ').slice(0, 4).join(' '); }

  kingSq(c: Color): number { const k = c === 'w' ? 'K' : 'k'; return this.b.indexOf(k); }

  /** squares of `by` pieces that attack square s (pins are ignored, as in normal chess talk) */
  attackers(s: number, by: Color): number[] {
    const out: number[] = []; const b = this.b; const w = by === 'w';
    const P = w ? 'P' : 'p', N = w ? 'N' : 'n', B = w ? 'B' : 'b', R = w ? 'R' : 'r', Q = w ? 'Q' : 'q', K = w ? 'K' : 'k';
    const f = s & 7, r = s >> 3, pr = w ? r - 1 : r + 1;
    if (pr >= 0 && pr < 8) { if (f > 0 && b[pr * 8 + f - 1] === P) out.push(pr * 8 + f - 1); if (f < 7 && b[pr * 8 + f + 1] === P) out.push(pr * 8 + f + 1); }
    for (const t of KN[s]) if (b[t] === N) out.push(t);
    for (const t of KG[s]) if (b[t] === K) out.push(t);
    for (let d = 0; d < 8; d++) { const ray = RAYS[s][d]; for (const t of ray) { const p = b[t]; if (!p) continue; if (p === Q || p === (d < 4 ? R : B)) out.push(t); break; } }
    return out;
  }
  attacked(s: number, by: Color): boolean {
    const b = this.b; const w = by === 'w';
    const P = w ? 'P' : 'p', N = w ? 'N' : 'n', B = w ? 'B' : 'b', R = w ? 'R' : 'r', Q = w ? 'Q' : 'q', K = w ? 'K' : 'k';
    const f = s & 7, r = s >> 3, pr = w ? r - 1 : r + 1;
    if (pr >= 0 && pr < 8) { if (f > 0 && b[pr * 8 + f - 1] === P) return true; if (f < 7 && b[pr * 8 + f + 1] === P) return true; }
    for (const t of KN[s]) if (b[t] === N) return true;
    for (const t of KG[s]) if (b[t] === K) return true;
    for (let d = 0; d < 8; d++) { for (const t of RAYS[s][d]) { const p = b[t]; if (!p) continue; if (p === Q || p === (d < 4 ? R : B)) return true; break; } }
    return false;
  }
  inCheck(c: Color = this.turn): boolean { const k = this.kingSq(c); return k >= 0 && this.attacked(k, other(c)); }

  /** squares a piece on s attacks (for "what does this piece hit") */
  attacksFrom(s: number): number[] {
    const p = this.b[s]; if (!p) return []; const t = p.toLowerCase(); const out: number[] = [];
    if (t === 'p') { const f = s & 7, r = s >> 3, nr = isWhite(p) ? r + 1 : r - 1; if (nr >= 0 && nr < 8) { if (f > 0) out.push(nr * 8 + f - 1); if (f < 7) out.push(nr * 8 + f + 1); } return out; }
    if (t === 'n') return KN[s].slice(); if (t === 'k') return KG[s].slice();
    const ds = t === 'r' ? [0, 1, 2, 3] : t === 'b' ? [4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
    for (const d of ds) for (const x of RAYS[s][d]) { out.push(x); if (this.b[x]) break; }
    return out;
  }

  pseudo(capturesOnly = false): Move[] {
    const out: Move[] = []; const b = this.b; const c = this.turn; const w = c === 'w';
    const add = (from: number, to: number, flag: Move['flag'] = '', promo = '') => out.push({ from, to, piece: b[from], captured: flag === 'ep' ? (w ? 'p' : 'P') : b[to], promo, flag });
    for (let s = 0; s < 64; s++) {
      const p = b[s]; if (!p || isWhite(p) !== w) continue; const t = p.toLowerCase();
      if (t === 'p') {
        const up = w ? 8 : -8, r = s >> 3, f = s & 7, last = w ? 6 : 1, startR = w ? 1 : 6;
        const promos = w ? ['Q', 'R', 'B', 'N'] : ['q', 'r', 'b', 'n'];
        const one = s + up;
        if (!capturesOnly || r === last) {
          if (one >= 0 && one < 64 && !b[one]) {
            if (r === last) promos.forEach(q => add(s, one, '', q)); else { add(s, one); if (r === startR && !b[one + up]) add(s, one + up, '2'); }
          }
        }
        for (const df of [-1, 1]) {
          if (f + df < 0 || f + df > 7) continue; const to = one + df; if (to < 0 || to > 63) continue;
          if (b[to] && isWhite(b[to]) !== w) { if (r === last) promos.forEach(q => add(s, to, '', q)); else add(s, to); }
          else if (to === this.ep) add(s, to, 'ep');
        }
        continue;
      }
      const targets = t === 'n' ? KN[s] : t === 'k' ? KG[s] : null;
      if (targets) { for (const to of targets) { const q = b[to]; if (q ? isWhite(q) !== w : !capturesOnly) add(s, to); } }
      else {
        const ds = t === 'r' ? [0, 1, 2, 3] : t === 'b' ? [4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
        for (const d of ds) for (const to of RAYS[s][d]) { const q = b[to]; if (!q) { if (!capturesOnly) add(s, to); continue; } if (isWhite(q) !== w) add(s, to); break; }
      }
      if (t === 'k' && !capturesOnly) {
        const home = w ? 4 : 60; const o = other(c);
        if (s === home && !this.attacked(home, o)) {
          if (this.castle.includes(w ? 'K' : 'k') && !b[home + 1] && !b[home + 2] && b[home + 3] === (w ? 'R' : 'r') && !this.attacked(home + 1, o) && !this.attacked(home + 2, o)) add(s, home + 2, 'k');
          if (this.castle.includes(w ? 'Q' : 'q') && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (w ? 'R' : 'r') && !this.attacked(home - 1, o) && !this.attacked(home - 2, o)) add(s, home - 2, 'q');
        }
      }
    }
    return out;
  }

  make(m: Move) {
    const b = this.b; this.hist.push({ m, castle: this.castle, ep: this.ep, half: this.half });
    const w = isWhite(m.piece);
    b[m.to] = m.promo || m.piece; b[m.from] = '';
    if (m.flag === 'ep') b[m.to + (w ? -8 : 8)] = '';
    if (m.flag === 'k') { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = ''; }
    if (m.flag === 'q') { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = ''; }
    if (this.castle) {
      let c = this.castle; const drop = (x: string) => { c = c.replace(x, ''); };
      if (m.piece === 'K') { drop('K'); drop('Q'); } if (m.piece === 'k') { drop('k'); drop('q'); }
      for (const s of [m.from, m.to]) { if (s === 7) drop('K'); if (s === 0) drop('Q'); if (s === 63) drop('k'); if (s === 56) drop('q'); }
      this.castle = c;
    }
    this.ep = m.flag === '2' ? (m.from + m.to) >> 1 : -1;
    this.half = m.piece.toLowerCase() === 'p' || m.captured ? 0 : this.half + 1;
    if (!w) this.full++;
    this.turn = other(this.turn);
  }
  unmake() {
    const u = this.hist.pop(); if (!u) return; const { m } = u; const b = this.b; const w = isWhite(m.piece);
    this.turn = other(this.turn); if (!w) this.full--;
    b[m.from] = m.piece; b[m.to] = m.flag === 'ep' ? '' : m.captured;
    if (m.flag === 'ep') b[m.to + (w ? -8 : 8)] = m.captured;
    if (m.flag === 'k') { b[m.to + 1] = b[m.to - 1]; b[m.to - 1] = ''; }
    if (m.flag === 'q') { b[m.to - 2] = b[m.to + 1]; b[m.to + 1] = ''; }
    this.castle = u.castle; this.ep = u.ep; this.half = u.half;
  }
  /** pass the turn (to ask "what could my opponent do if it were their move?"). Undo with unmakeNull(). */
  makeNull() { this.hist.push({ m: { from: -1, to: -1, piece: '', captured: '', promo: '', flag: '' }, castle: this.castle, ep: this.ep, half: this.half }); this.ep = -1; this.turn = other(this.turn); }
  unmakeNull() { const u = this.hist.pop(); if (!u) return; this.turn = other(this.turn); this.ep = u.ep; this.castle = u.castle; this.half = u.half; }

  moves(capturesOnly = false): Move[] {
    const me = this.turn; const out: Move[] = [];
    for (const m of this.pseudo(capturesOnly)) { this.make(m); if (!this.inCheck(me)) out.push(m); this.unmake(); }
    return out;
  }
  isMate() { return this.inCheck() && this.moves().length === 0; }
  isStalemate() { return !this.inCheck() && this.moves().length === 0; }

  san(m: Move): string {
    let s: string;
    if (m.flag === 'k') s = 'O-O'; else if (m.flag === 'q') s = 'O-O-O';
    else {
      const t = m.piece.toUpperCase();
      if (t === 'P') s = (m.captured ? FILES[m.from & 7] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
      else {
        const rivals = this.moves().filter(x => x.piece === m.piece && x.to === m.to && x.from !== m.from);
        let dis = '';
        if (rivals.length) {
          const sameF = rivals.some(x => (x.from & 7) === (m.from & 7)), sameR = rivals.some(x => (x.from >> 3) === (m.from >> 3));
          dis = !sameF ? FILES[m.from & 7] : !sameR ? String((m.from >> 3) + 1) : sqName(m.from);
        }
        s = t + dis + (m.captured ? 'x' : '') + sqName(m.to);
      }
    }
    this.make(m); if (this.inCheck()) s += this.moves().length ? '+' : '#'; this.unmake();
    return s;
  }
  /** a legal move from SAN ("Nf3", "exd5", "O-O", "e8=Q+", "0-0") or UCI ("g1f3", "e7e8q"); null if not legal */
  parse(txt: string): Move | null {
    let t = (txt || '').trim().replace(/[!?]+$/, '').replace(/[+#]+$/, '').replace(/e\.p\.$/, '').replace(/0/g, 'O');
    const legal = this.moves();
    if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(t)) { const f = sqIndex(t.slice(0, 2)), to = sqIndex(t.slice(2, 4)), pr = t[4] || ''; return legal.find(m => m.from === f && m.to === to && (!m.promo || m.promo.toLowerCase() === (pr || 'q'))) || null; }
    t = t.replace(/^([a-h](?:x[a-h])?[18])([QRBN])$/, '$1=$2'); // e8Q → e8=Q
    for (const m of legal) if (this.san(m).replace(/[+#]$/, '') === t) return m;
    return null;
  }
}

/** a short readable description of a piece on a square: "your bishop on c4" */
export const pieceOn = (b: Board, s: number) => `${pieceName(b.b[s])} on ${sqName(s)}`;

/** a move in spoken English: "Nxf7+" → "Knight takes f7, check" (for 🔊 buttons: chess English practice) */
export function sanWords(san: string): string {
  if (!san) return '';
  const end = /#$/.test(san) ? ', checkmate!' : /\+$/.test(san) ? ', check' : '';
  const s = san.replace(/[+#!?]+$/, '');
  if (s === 'O-O') return 'Castles kingside' + end;
  if (s === 'O-O-O') return 'Castles queenside' + end;
  const m = /^([NBRQK])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=([NBRQ]))?$/.exec(s); if (!m) return san;
  const P: Record<string, string> = { N: 'Knight', B: 'Bishop', R: 'Rook', Q: 'Queen', K: 'King' };
  const who = m[1] ? P[m[1]] + (m[2] && m[3] ? ` from ${m[2]}${m[3]}` : m[2] ? ` on the ${m[2]}-file` : m[3] ? ` on rank ${m[3]}` : '') : (m[4] ? `${m[2]} pawn` : 'Pawn');
  return `${who} ${m[4] ? 'takes' : 'to'} ${m[5]}${m[6] ? `, becomes a ${P[m[6]].toLowerCase()}` : ''}${end}`;
}
