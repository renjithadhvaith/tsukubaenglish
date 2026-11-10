// @ts-nocheck -- checked in Chromium by the Blunder Radar harness; strict index-signature style skipped like the other game files
/* ⚔️ Radar Sparring (Nov 2026, v8): play a real game against 🐣 Chick, 🦊 Fox or 😈 Nemesis.
   Before each move: 🔎 tap ONE danger and ONE chance (10-second bar). After a mistake you may ↩️ take it back.
   At the end the normal 📊 Blunder Report opens (key moments, coach, dashboard records). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Board, type Move } from './chess';
import { parsePGN } from './pgn';
import { reviewMove, LABEL_INFO, type Review } from './coach';
import { OPENINGS } from './openings';
import { RadarBoard } from './RadarBoard';
import { RapidTimer } from './RadarCheck';
import { MapBar, MapList, overlay } from './RadarMap';
import { SHAPES, mapMarks, type Layer, type Shape } from './dangerMap';
import { BOTS, botMove, gameOver, sparPGN, scanCheck, topShape, type Bot } from './radarTrain';
import { store } from '../lib/core';
import { sfx } from '../lib/sfx';

type Phase = 'setup' | 'scan' | 'move' | 'feedback' | 'bot' | 'over';
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export function SparTab({ K, onPoints, onEnd, onBack }: { K: (k: string) => string; onPoints: (n: number) => void; onEnd: (game: any, you: 'w' | 'b', result: any) => void; onBack: () => void }) {
  const [bot, setBot] = useState<Bot>(() => store.get('radar.spar.bot', 'chick'));
  const [pick, setPick] = useState<'w' | 'b' | 'r'>(() => store.get('radar.spar.color', 'w'));
  const [opening, setOpening] = useState<string>('');
  const [scanOn, setScanOn] = useState<boolean>(() => store.get('radar.spar.scan', true));
  const target: Shape | null = useMemo(() => topShape(store.get<any[]>(K('mistakes'), [])) || 'double', []); // eslint-disable-line react-hooks/exhaustive-deps
  const [you, setYou] = useState<'w' | 'b'>('w');
  const [phase, setPhase] = useState<Phase>('setup');
  const [fens, setFens] = useState<string[]>([new Board().fen()]); const [sans, setSans] = useState<string[]>([]); const [moves, setMoves] = useState<Move[]>([]);
  const [reviews, setReviews] = useState<Record<number, Review>>({}); const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [scans, setScans] = useState({ ok: 0, all: 0 }); const [danger, setDanger] = useState<number | 'none' | null>(null); const [chance, setChance] = useState<number | 'none' | null>(null);
  const [scanRes, setScanRes] = useState<any>(null); const [scanStart, setScanStart] = useState(0);
  const [sel, setSel] = useState<number | null>(null); const [fb, setFb] = useState<{ rev: Review; ply: number } | null>(null);
  const [msg, setMsg] = useState(''); const [over, setOver] = useState<{ result: string; why: string } | null>(null); const [busy, setBusy] = useState('');
  const [layers, setLayers] = useState<Layer[]>([]); const [xray, setXray] = useState(false);
  const live = useRef(true); useEffect(() => () => { live.current = false; }, []);
  const fen = fens[fens.length - 1]; const B = new Board(fen); const ply = sans.length;

  const begin = () => {
    store.set('radar.spar.bot', bot); store.set('radar.spar.color', pick); store.set('radar.spar.scan', scanOn);
    const y = pick === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : pick; setYou(y);
    const F = [new Board().fen()]; const S: string[] = []; const M: Move[] = [];
    const o = OPENINGS.find(x => x.id === opening); if (o) { const C = new Board(); for (const [san] of o.lines[0].moves.slice(0, 8)) { const m = C.parse(san); if (!m) break; S.push(C.san(m)); M.push(m); C.make(m); F.push(C.fen()); } }
    setFens(F); setSans(S); setMoves(M); setReviews({}); setChecked({}); setScans({ ok: 0, all: 0 }); setOver(null); setFb(null);
    setMsg(bot === 'nemesis' ? `😈 Nemesis: I studied your games. You miss ${SHAPES[target!].icon} ${SHAPES[target!].name}s… let’s see!` : bot === 'fox' ? '🦊 Fox: I will take every free piece. Watch out!' : '🐣 Chick: Peep! Let’s play!');
    const turn = new Board(F[F.length - 1]).turn; if (turn === y) toMyTurn(); else setPhase('bot');
  };
  const toMyTurn = () => { setDanger(null); setChance(null); setScanRes(null); setSel(null); setLayers([]); setXray(false); if (scanOn) { setScanStart(Date.now()); setPhase('scan'); } else setPhase('move'); };
  /* the bot moves */
  useEffect(() => {
    if (phase !== 'bot') return undefined;
    const go = async () => {
      setBusy(`${BOTS[bot].icon} thinking…`); await wait(250); if (!live.current) return;
      const g0 = gameOver(fen, sans.length); if (g0.over) { finish(g0); return; }
      const r = botMove(fen, bot, bot === 'nemesis' ? target : null); setBusy(''); if (!r.m || !live.current) return;
      const C = new Board(fen); const san = C.san(r.m); C.make(r.m); sfx.tick();
      setFens(f => [...f, C.fen()]); setSans(s => [...s, san]); setMoves(m => [...m, r.m!]); if (r.taunt) setMsg(r.taunt); else if (bot !== 'nemesis') setMsg('');
      const g = gameOver(C.fen(), sans.length + 1); if (g.over) { finish(g); return; }
      toMyTurn();
    };
    void go(); return undefined;
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const finish = (g: { result: string; why: string }) => { setOver(g); setPhase('over'); setBusy(''); g.result === (you === 'w' ? '1-0' : '0-1') ? sfx.win() : sfx.boing(); };
  /* scan answers */
  const scanTap = (s: number) => { if (danger === null) { setDanger(s); sfx.tick(); } else if (chance === null) { setChance(s); sfx.tick(); grade(danger, s); } };
  const grade = (d: number | 'none', c: number | 'none') => { const R = scanCheck(fen, d, c); setScanRes(R); const n = (R.dangerOk ? 1 : 0) + (R.chanceOk ? 1 : 0); setScans(x => ({ ok: x.ok + n, all: x.all + 2 })); onPoints(n * 5); n === 2 ? sfx.good() : n ? sfx.tick() : sfx.bad(); };
  /* my move */
  const legal = B.moves(); const dots = sel !== null && phase === 'move' ? legal.filter(m => m.from === sel).map(m => m.to) : [];
  const moveTap = (s: number) => {
    if (sel !== null) { const m = legal.find(x => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q')); if (m) { setSel(null); void play(m); return; } }
    setSel(legal.some(m => m.from === s) ? s : null);
  };
  const play = async (m: Move) => {
    setBusy('📡 Checking your move…'); await wait(30); const rev = reviewMove(fen, m); setBusy('');
    const C = new Board(fen); const san = C.san(m); C.make(m); const at = sans.length;
    setFens(f => [...f, C.fen()]); setSans(s => [...s, san]); setMoves(x => [...x, m]); setReviews(r => ({ ...r, [at]: rev })); setChecked(c => ({ ...c, [at]: scanOn && !!scanRes }));
    if (rev.label === 'best' || rev.label === 'good') onPoints(5);
    const g = gameOver(C.fen(), at + 1); if (g.over) { finish(g); return; }
    if (rev.label === 'mistake' || rev.label === 'blunder') { setFb({ rev, ply: at }); setPhase('feedback'); sfx.bad(); return; }
    setPhase('bot');
  };
  const takeBack = () => { if (!fb) return; setFens(f => f.slice(0, -1)); setSans(s => s.slice(0, -1)); setMoves(x => x.slice(0, -1)); setReviews(r => { const n = { ...r }; delete n[fb.ply]; return n; }); setFb(null); setPhase('move'); setMsg('↩️ Taken back. Scan again: King · Lines · Loose → their best reply.'); };
  const report = () => {
    const res = over ? over.result : '*'; const pgn = sparPGN(sans, you, bot, res); const g = parsePGN(pgn)[0]; if (!g || !g.plies.length) { onBack(); return; }
    onEnd(g, you, { reviews, saves: 0, steps: scans, checked, deep: 0 });
  };

  if (phase === 'setup') return (
    <div className="rb-wrap rb-spar">
      <h3 className="u-center">⚔️ Radar Sparring <span lang="ja" className="u-small">レーダー実戦</span></h3>
      <p className="u-center">Play a real game. Before every move: tap <b>one danger</b> and <b>one chance</b>. Then move.</p>
      <div className="rb-modes" role="radiogroup" aria-label="Opponent">{(Object.keys(BOTS) as Bot[]).map(b => <button key={b} role="radio" aria-checked={bot === b} className={'rb-mode' + (bot === b ? ' on' : '')} onClick={() => setBot(b)}><span className="rb-mi">{BOTS[b].icon}</span><b>{BOTS[b].name}</b> <span lang="ja" className="u-small">{BOTS[b].ja}</span><span className="u-small">{BOTS[b].desc}</span>{b === 'nemesis' && target && <span className="u-small">🎯 Your weak shape: {SHAPES[target].icon} {SHAPES[target].name}</span>}</button>)}</div>
      <div className="rb-prof" role="radiogroup" aria-label="Color">{([['w', '⚪ White'], ['b', '⚫ Black'], ['r', '🎲 Random']] as const).map(([c, l]) => <button key={c} role="radio" aria-checked={pick === c} className={'rb-tab' + (pick === c ? ' on' : '')} onClick={() => setPick(c)}>{l}</button>)}</div>
      <label className="rb-sparopt">📖 Start from: <select value={opening} onChange={e => setOpening(e.target.value)}><option value="">The normal start position</option>{OPENINGS.map(o => <option key={o.id} value={o.id}>{o.name} (first moves)</option>)}</select></label>
      <label className="rb-sparopt"><input type="checkbox" checked={scanOn} onChange={e => setScanOn(e.target.checked)} /> 🔎 Scan before every move (recommended)</label>
      <div className="u-row"><button className="u-btn u-main rb-big" onClick={begin}>⚔️ Start the game</button><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );

  /* board marks */
  let hi: any = {}; let arrows: any[] = []; let marks: any; const last = moves.length ? moves[moves.length - 1] : null;
  if (phase === 'scan') { if (typeof danger === 'number') hi[danger] = ['orange']; if (typeof chance === 'number') hi[chance] = [...(hi[chance] || []), 'green'];
    if (scanRes) { const M = mapMarks([scanRes.dItem, scanRes.cItem].filter(Boolean)); hi = M.hi; arrows = M.arrows; marks = M.marks; } }
  if (phase === 'move' && scanRes && (layers.length || xray)) { const M = overlay(scanRes.D, layers, xray, null, fen); hi = M.hi; arrows = M.arrows; marks = M.marks; }
  if (phase === 'feedback' && fb) { arrows = fb.rev.arrows; hi = fb.rev.hi; }
  const onTap = phase === 'scan' && !scanRes ? scanTap : phase === 'move' ? moveTap : undefined;
  const mvList = sans.map((s, i) => (i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ${s}` : s)).join(' ');
  return (
    <div className="rb-wrap rb-spar">
      <div className="rb-hud"><span>⚔️ vs {BOTS[bot].icon} {BOTS[bot].name}</span><span>You: {you === 'w' ? '⚪' : '⚫'}</span><span>🔎 {scans.all ? Math.round(100 * scans.ok / scans.all) : 0}%</span><span>Move {Math.floor(ply / 2) + 1}</span></div>
      {msg && <p className="rb-banner rb-taunt">{msg}</p>}
      <RadarBoard board={(phase === 'feedback' && fb ? new Board(fens[fens.length - 1]) : B).b} flip={you === 'b'} hi={hi} arrows={arrows} marks={marks} last={last} sel={sel} dots={dots} onTap={onTap} label="Sparring board" />
      {busy && <p className="rb-busy">{busy}</p>}
      {phase === 'scan' && <div className="rb-step">
        {!scanRes && <RapidTimer start={scanStart} />}
        <p className="rb-q"><span className="rb-tag">🔎</span> <b>Scan</b><br />{danger === null ? <>① Tap ONE <b className="c-red">danger</b> for you (a loose or attacked piece, a check, a line to your king…)</> : chance === null ? <>② Tap ONE <b className="c-green">chance</b> for you (a loose enemy piece, a check, a double hit…)</> : 'Scan done!'} <span lang="ja" className="u-small">{danger === null ? '自分の危険をひとつタップ' : '自分のチャンスをひとつタップ'}</span></p>
        {!scanRes && <div className="u-row">{danger === null ? <button className="u-btn" onClick={() => { setDanger('none'); sfx.tick(); }}>🙂 No danger</button> : chance === null ? <button className="u-btn" onClick={() => { setChance('none'); grade(danger!, 'none'); }}>😐 No chance</button> : null}</div>}
        {scanRes && <>
          <p className={'rb-res ' + (scanRes.dangerOk ? 'ok' : 'no')}>{scanRes.dangerOk ? '✅' : '❌'} Danger: {scanRes.dItem ? <>{SHAPES[scanRes.dItem.shape].icon} {scanRes.dItem.text}</> : 'nothing big 🙂'}</p>
          <p className={'rb-res ' + (scanRes.chanceOk ? 'ok' : 'no')}>{scanRes.chanceOk ? '✅' : '❌'} Chance: {scanRes.cItem ? <>{SHAPES[scanRes.cItem.shape].icon} {scanRes.cItem.text}</> : 'no clear chance: improve your worst piece.'}</p>
          <div className="u-row"><button className="u-btn u-main rb-snext" onClick={() => setPhase('move')}>♟️ Now make your move ▶</button></div>
        </>}
      </div>}
      {phase === 'move' && <>
        <p className="u-center"><b>Your move.</b> Last question: after it, what is their best check, capture or threat? <span lang="ja" className="u-small">指す前に相手の一番いい返しを考えよう</span></p>
        {scanRes && <MapBar D={scanRes.D} on={layers} setOn={setLayers} xray={xray} setXray={setXray} />}
        {scanRes && <MapList D={scanRes.D} on={layers} xray={xray} fen={fen} />}
      </>}
      {phase === 'feedback' && fb && <div className="rb-step no">
        <p className="rb-res no">{LABEL_INFO[fb.rev.label].icon} {fb.rev.playedSan}: {LABEL_INFO[fb.rev.label].en}!</p>
        {fb.rev.replySan && <p>⚠️ Their best reply: <b className="c-red">{fb.rev.replySan}</b></p>}
        <p>💡 {fb.rev.lesson}</p>
        <div className="u-row"><button className="u-btn u-main" onClick={takeBack}>↩️ Take it back</button><button className="u-btn" onClick={() => { setFb(null); setPhase('bot'); }}>▶ Keep it</button></div>
      </div>}
      {phase === 'over' && over && <div className="rb-pause">
        <p className="u-center"><b>🏁 {over.why} {over.result === (you === 'w' ? '1-0' : '0-1') ? 'You win! 🎉' : over.result === '1/2-1/2' ? 'Draw 🤝' : `${BOTS[bot].icon} ${BOTS[bot].name} wins.`}</b></p>
        <p className="u-center u-small">🔎 Scan: {scans.ok}/{scans.all} right</p>
        <button className="rb-glow" onClick={report}>📊 Open my Blunder Report</button>
        <div className="u-row"><button className="u-btn" onClick={() => setPhase('setup')}>🔁 New game</button></div>
      </div>}
      {phase !== 'over' && <div className="u-row"><button className="u-btn" onClick={() => finish({ result: you === 'w' ? '0-1' : '1-0', why: '🏳️ You resigned.' })} disabled={sans.length < 2}>🏳️ Resign</button>{sans.length >= 4 && <button className="u-btn" onClick={() => finish({ result: '*', why: '⏹ Stopped.' })}>⏹ Stop and see report</button>}</div>}
      {mvList && <p className="u-small rb-pgn">{mvList}</p>}
    </div>
  );
}
