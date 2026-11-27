import { requiredAt, sameSentence } from '../lib/arrays';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GameCtx } from './types';
import { Item, pickDistinct, shuffle, rand, whatQ } from '../lib/core';
const lowFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1); /* "Red team, who is this?" */
import { Options, Pic, Progress, Scoreboard, TEAM_NAMES, confetti, useAdaptive, useKey } from '../components/ui';
import { AutoFitText } from '../lib/autofit';
import { say, recognize } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { SwipeCard } from './swipecard';

export function MicButton({ word, enabled }: { word: string; enabled: boolean }) {
  const [st, setSt] = useState<'' | 'listen' | 'ok' | 'no'>('');
  if (!enabled) return null;
  const go = async () => {
    setSt('listen'); const r = await recognize(word);
    if (r === 'ok') { setSt('ok'); sfx.good(); } else { setSt('no'); sfx.bad(); }
    setTimeout(() => setSt(''), 1800);
  };
  return <button className={'u-btn u-mic ' + st} onClick={go} aria-label="Say it into the microphone">
    {st === 'listen' ? '🎙️ Listening…' : st === 'ok' ? '✓ Great!' : st === 'no' ? 'Try again' : '🎤 Say it!'}
  </button>;
}

/* 1. Flashcards */
export function Flash({ ctx }: { ctx: GameCtx }) {
  const [items, setItems] = useState(() => shuffle(ctx.pool));
  const [i, setI] = useState(0); const [shown, setShown] = useState(false);
  const [auto, setAuto] = useState(false); const [beat, setBeat] = useState(2500); const [jp, setJp] = useState(true);
  const it = requiredAt(items, i);
  const reveal = () => { setShown(true); say(it.w); sfx.flip(); };
  const next = () => { if (i === items.length - 1 && !auto) return; setI(x => (x + 1) % items.length); setShown(false); };
  const prev = () => { setI(x => (x - 1 + items.length) % items.length); setShown(false); };
  /* 🃏 swipe (games/swipecard.tsx): → got it = the next card (the last one finishes the deck), ← again = this card comes back a few cards later */
  const [tally, setTally] = useState({ got: 0, again: 0 });
  const swipe = (dir: 1 | -1) => {
    if (dir > 0) {
      setTally(t => ({ ...t, got: t.got + 1 }));
      if (i === items.length - 1) { ctx.finish(items.length, items.length, { title: 'You finished the deck!' }); return; }
      next(); return;
    }
    setTally(t => ({ ...t, again: t.again + 1 }));
    setItems(arr => { if (arr.length < 2) return arr; const a = arr.slice(); const [c] = a.splice(i, 1); if (c) a.splice(Math.min(a.length, i + 3), 0, c); return a; });
    setShown(false);
  };
  const under = items.length > 1 && (i < items.length - 1 || auto) ? requiredAt(items, (i + 1) % items.length) : null;
  const shownRef = useRef(false); shownRef.current = shown;
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => {
      if (!shownRef.current) setShown(true);
      else { setI(x => (x + 1) % items.length); setShown(false); }
    }, beat);
    return () => clearInterval(t);
  }, [auto, beat, items.length]);
  useEffect(() => { if (auto && shown) say(requiredAt(items, i).w); }, [shown, auto, i, items]);
  useKey(e => {
    if (e.key === ' ') { e.preventDefault(); shown ? next() : reveal(); }
    else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev();
    else if (e.key.toLowerCase() === 'r') say(it.w);
  }, [shown, i, items]);
  return (
    <div className="u-fc-wrap">
      <SwipeCard cardKey={i + ':' + it.w} disabled={auto} onSwipe={swipe} onTap={() => (shown ? say(it.w) : reveal())} under={under ? <><div className="u-big"><Pic p={under.p} w={under.w} /></div><div className="u-hint">Tap to see the word</div></> : undefined}>
        <div className="u-big"><Pic p={it.p} w={it.w} /></div>
        {shown ? <><AutoFitText as="div" className="u-fw" text={it.w} minPx={15} />{jp && it.j && <div className="u-fj">{it.j}</div>}</> : <div className="u-hint">Tap to see the word</div>}
      </SwipeCard>
      {!auto && <p className="u-sw-hint">Swipe → <b>got it</b> · ← <b>again</b>{tally.got + tally.again > 0 ? `  ·  ✓ ${tally.got}  ↺ ${tally.again}` : ''}</p>}
      <div className="u-row"><button className="u-btn" onClick={prev}>Back</button><span className="u-cnt">{i + 1} / {items.length}</span><button className="u-btn" onClick={next}>Next</button></div>
      <div className="u-row">
        <button className="u-btn" onClick={() => say(it.w)}>🔊 Say it</button>
        <MicButton word={it.w} enabled={ctx.speech} />
        <button className="u-btn" onClick={() => { setItems(shuffle(items)); setI(0); setShown(false); }}>Shuffle</button>
        <button className="u-btn u-main" onClick={() => setAuto(a => !a)}>{auto ? '⏸ Stop' : '▶ Beat mode'}</button>
        <label className="u-sel">Speed <select value={beat} onChange={e => setBeat(+e.target.value)}><option value={4000}>Slow</option><option value={2500}>Medium</option><option value={1500}>Fast</option></select></label>
        <label className="u-sel"><input type="checkbox" checked={jp} onChange={e => setJp(e.target.checked)} /> Japanese</label>
      </div>
      {i === items.length - 1 && shown && !auto && <div className="u-row"><button className="u-btn u-main" onClick={() => ctx.finish(items.length, items.length, { title: 'You finished the deck!' })}>Finish ✓</button></div>}
    </div>
  );
}

/* 2. Memory Match */
export function Memory({ ctx }: { ctx: GameCtx }) {
  const maxPairs = Math.min(8, new Set(ctx.pool.map(x => x.p)).size);
  const [pairs, setPairs] = useState(Math.min(6, maxPairs));
  const [seed, setSeed] = useState(0);
  const cards = useMemo(() => {
    const base = pickDistinct(ctx.pool, pairs);
    return shuffle(base.flatMap((it, k) => [{ k, t: 'p', it }, { k, t: 'w', it }]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairs, seed]);
  const [up, setUp] = useState<number[]>([]); const [done, setDone] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0); const [lock, setLock] = useState(false);
  useEffect(() => { setUp([]); setDone(new Set()); setMoves(0); }, [cards]);
  const flip = (idx: number) => {
    if (lock || up.includes(idx) || done.has(requiredAt(cards, idx).k)) return;
    sfx.flip(); say(requiredAt(cards, idx).it.w);
    const u = [...up, idx]; setUp(u);
    if (u.length === 2) {
      const m = moves + 1; setMoves(m);
      if (requiredAt(cards, requiredAt(u, 0)).k === requiredAt(cards, requiredAt(u, 1)).k) {
        const d = new Set(done); d.add(requiredAt(cards, idx).k); setDone(d); setUp([]); sfx.good();
        if (d.size === cards.length / 2) setTimeout(() => ctx.finish(Math.round(Math.min(1, (2 * pairs) / m) * 10), 10, { title: 'Done in ' + m + ' moves!' }), 700);
      } else { setLock(true); setTimeout(() => { setUp([]); setLock(false); }, 1000); }
    }
  };
  return (
    <div>
      <div className="u-stats"><span>Moves: {moves}</span><span>Found: {done.size} / {cards.length / 2}</span></div>
      <div className="u-mgrid">
        {cards.map((c, idx) => {
          const open = up.includes(idx) || done.has(c.k);
          return <button key={idx} className={'u-mc' + (open ? ' up' : '') + (done.has(c.k) ? ' done' : '')} onClick={() => flip(idx)} aria-label={open ? c.it.w : 'Card ' + (idx + 1)}>
            {open ? (c.t === 'p' ? <Pic p={c.it.p} w={c.it.w} /> : <span className="u-w">{c.it.w}</span>) : '?'}
          </button>;
        })}
      </div>
      <div className="u-row">
        <button className="u-btn u-main" onClick={() => setSeed(x => x + 1)}>New game</button>
        <label className="u-sel">Pairs <select value={pairs} onChange={e => setPairs(+e.target.value)}>{Array.from({ length: Math.max(1, maxPairs - 2) }, (_, k) => k + 3).filter(n => n <= maxPairs).map(n => <option key={n} value={n}>{n}</option>)}</select></label>
      </div>
    </div>
  );
}

/* 3. Listen & Pick (adaptive, with one golden question) */
export function Listen({ ctx }: { ctx: GameCtx }) {
  const N = Math.min(10, ctx.pool.length);
  const order = useMemo(() => shuffle(ctx.pool).slice(0, N), [ctx.pool, N]);
  const golden = useMemo(() => Math.floor(Math.random() * N), [N]);
  const ad = useAdaptive(4, 3, 6);
  const [r, setR] = useState(0); const [score, setScore] = useState(0);
  const [marks, setMarks] = useState<Record<number, any>>({}); const [first, setFirst] = useState(true); const [locked, setLocked] = useState(false);
  const [showWords, setShowWords] = useState(false);
  const cur = order[r];
  const choices = useMemo(() => cur ? shuffle(pickDistinct(ctx.pool, Math.min(ad.n, ctx.pool.length), cur)) : [], [r]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!cur) return undefined; const t = setTimeout(() => say(cur.w), 300); return () => clearTimeout(t); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  useKey(e => { if (e.key.toLowerCase() === 'r' && cur) say(cur.w); }, [cur]);
  const pick = (it: Item, i: number) => {
    if (locked) return;
    if (it === cur) {
      setLocked(true); setMarks({ ...marks, [i]: 'good' }); sfx.good(); ctx.record(cur.w, first); ad.update(first);
      const add = first ? (r === golden ? 2 : 1) : 0; const ns = score + add; setScore(ns);
      if (r === golden && first) confetti(60);
      setTimeout(() => {
        if (r + 1 >= N) ctx.finish(Math.min(ns, N), N);
        else { setR(r + 1); setMarks({}); setFirst(true); setLocked(false); }
      }, 900);
    } else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); ad.update(false); }
  };
  if (!cur) return null;
  return (
    <div>
      <Progress v={r / N} />
      <div className="u-say">
        <button className={'u-sayb' + (r === golden ? ' gold' : '')} onClick={() => say(cur.w)} aria-label="Hear the word again">🔊</button>
        <span className="u-cnt">{r === golden ? '⭐ Golden question: 2 points! ' : ''}Question {r + 1} of {N}</span>
        {ad.hint && <span className="u-hintline">Hint: it starts with “{cur.w[0]}”</span>}
      </div>
      <Options items={choices} mode={ctx.choice} showWord={showWords} onPick={pick} marks={marks} />
      {ctx.choice !== 'word' && <div className="u-row"><label className="u-sel"><input type="checkbox" checked={showWords} onChange={e => setShowWords(e.target.checked)} /> Show words under pictures</label></div>}
    </div>
  );
}

/* 4. Bingo */
export function Bingo({ ctx }: { ctx: GameCtx }) {
  const maxN = new Set(ctx.pool.map(x => x.p)).size >= 16 ? 4 : 3;
  const [n, setN] = useState(maxN);
  const [mode, setMode] = useState<'pic' | 'word'>(ctx.choice === 'word' ? 'word' : 'pic');
  const [seed, setSeed] = useState(0);
  const card = useMemo(() => pickDistinct(ctx.pool, n * n), [n, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [marks, setMarks] = useState<Set<number>>(new Set()); const [called, setCalled] = useState<Item[]>([]);
  const [cur, setCur] = useState<Item | null>(null); const [hide, setHide] = useState(false); const [won, setWon] = useState(false);
  const [shakeIdx, setShakeIdx] = useState(-1);
  useEffect(() => { setMarks(new Set()); setCalled([]); setCur(null); setWon(false); }, [card]);
  const call = () => {
    const left = ctx.pool.filter(x => !called.includes(x));
    if (!left.length) return;
    const c = rand(left); setCur(c); setCalled([...called, c]); say(c.w);
  };
  useKey(e => { if (e.key === ' ') { e.preventDefault(); call(); } else if (e.key.toLowerCase() === 'r' && cur) say(cur.w); }, [called, cur]);
  const lines = () => {
    const L: number[][] = [];
    for (let r = 0; r < n; r++) { const row: number[] = [], col: number[] = []; for (let c = 0; c < n; c++) { row.push(r * n + c); col.push(c * n + r); } L.push(row, col); }
    const d1: number[] = [], d2: number[] = []; for (let k = 0; k < n; k++) { d1.push(k * n + k); d2.push(k * n + (n - 1 - k)); } L.push(d1, d2); return L;
  };
  const tap = (idx: number, it: Item) => {
    const m = new Set(marks);
    if (m.has(idx)) { m.delete(idx); setMarks(m); return; }
    if (!called.includes(it)) { setShakeIdx(idx); sfx.bad(); setTimeout(() => setShakeIdx(-1), 400); return; }
    m.add(idx); setMarks(m); sfx.good();
    if (!won && lines().some(l => l.every(i => m.has(i)))) { setWon(true); say('Bingo!'); confetti(); setTimeout(() => ctx.finish(1, 1, { title: 'BINGO!' }), 1500); }
  };
  return (
    <div className="u-bingo">
      <div>
        <div className="u-caller">
          {!cur ? <div className="u-cw">Press “Call next word”</div> : hide ? <><div className="u-big">🎧</div><div className="u-cw">&nbsp;</div></> : <><div className="u-big"><Pic p={cur.p} w={cur.w} /></div><div className="u-cw">{cur.w}</div></>}
        </div>
        <div className="u-row">
          <button className="u-btn u-main" onClick={call}>Call next word</button>
          <button className="u-btn" onClick={() => cur && say(cur.w)}>🔊 Again</button>
          <label className="u-sel"><input type="checkbox" checked={hide} onChange={e => setHide(e.target.checked)} /> Hide the picture</label>
        </div>
        <p className="u-calls">{called.length ? 'Called: ' + called.map(x => x.w).join(', ') : ''}</p>
      </div>
      <div>
        <div className="u-bgrid" style={{ gridTemplateColumns: `repeat(${n},1fr)` }}>
          {card.map((it, idx) => (
            <button key={idx} className={'u-bc' + (marks.has(idx) ? ' mark' : '') + (shakeIdx === idx ? ' u-shake' : '')} onClick={() => tap(idx, it)} aria-label={it.w}>
              {mode === 'word' ? <span className="u-w">{it.w}</span> : <Pic p={it.p} w={it.w} />}
            </button>
          ))}
        </div>
        {won && <p className="u-win">BINGO!</p>}
        <div className="u-row">
          <button className="u-btn" onClick={() => setSeed(x => x + 1)}>New card</button>
          <label className="u-sel">Size <select value={n} onChange={e => setN(+e.target.value)}>{[3, 4].filter(s => s <= maxN).map(s => <option key={s} value={s}>{s} × {s}</option>)}</select></label>
          <label className="u-sel">Show <select value={mode} onChange={e => setMode(e.target.value as any)}><option value="pic">Pictures</option><option value="word">Words</option></select></label>
        </div>
      </div>
    </div>
  );
}

/* 5. Sentence Builder */
export function Sentence({ ctx }: { ctx: GameCtx }) {
  const list = useMemo(() => shuffle(ctx.sents).slice(0, Math.min(5, ctx.sents.length)), [ctx.sents]);
  const [idx, setIdx] = useState(0); const [score, setScore] = useState(0); const [fails, setFails] = useState(0);
  const s = requiredAt(list, idx);
  const make = (str: string) => { const t = str.trim().split(/\s+/).map((w, k) => ({ w, k })); if (t.length < 2) return t; let x = t; let n = 0; do { x = shuffle(t); n++; } while (n < 10 && x.every((y, i) => y.k === i)); return x; };
  const [bank, setBank] = useState(() => make(s)); const [ans, setAns] = useState<{ w: string; k: number }[]>([]);
  const [state, setState] = useState<'' | 'good' | 'bad'>('');
  useEffect(() => { setBank(make(requiredAt(list, idx))); setAns([]); setState(''); setFails(0); }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps
  const check = (a: { w: string; k: number }[]) => {
    if (sameSentence(a.map(x => x.w), s)) { setState('good'); sfx.good(); say(s); if (!fails) setScore(v => v + 1); }
    else { setState('bad'); sfx.bad(); setFails(f => f + 1); setTimeout(() => setState(''), 500); }
  };
  const next = () => { if (idx + 1 >= list.length) ctx.finish(score, list.length); else setIdx(idx + 1); };
  return (
    <div className="u-sent">
      <p className="u-cnt u-center">Sentence {idx + 1} of {list.length}</p>
      <p className="u-center u-muted">Tap the words to build the sentence.</p>
      <div className={'u-slot ' + state} aria-live="polite">
        {ans.map(x => <button key={x.k} className="u-tok in" onClick={() => { if (state === 'good') return; setAns(ans.filter(y => y !== x)); setBank([...bank, x]); }}>{x.w}</button>)}
      </div>
      <div className="u-bank">
        {bank.map(x => <button key={x.k} className="u-tok" onClick={() => { if (state === 'good') return; const nb = bank.filter(y => y !== x); const na = [...ans, x]; setBank(nb); setAns(na); if (!nb.length) check(na); }}>{x.w}</button>)}
      </div>
      <div className="u-row">
        <button className="u-btn" onClick={() => say(s)}>🔊 Hear it</button>
        <button className="u-btn" onClick={() => { if (state === 'good') return; setBank(make(s)); setAns([]); }}>Start over</button>
        <button className="u-btn u-main" disabled={state !== 'good'} onClick={next}>Next sentence</button>
      </div>
    </div>
  );
}

/* 6. Team Quiz with chance cards and a golden last question */
export function Quiz({ ctx }: { ctx: GameCtx }) {
  const [phase, setPhase] = useState<'setup' | 'play'>('setup');
  const [teams, setTeams] = useState(2); const [rounds, setRounds] = useState(12);
  if (phase === 'setup') return (
    <div className="u-setup">
      <h2>How many teams?</h2>
      <div className="u-row left">{[2, 3, 4, 5, 6].map(n => <button key={n} className={'u-chip' + (teams === n ? ' on' : '')} onClick={() => setTeams(n)}>{n} teams</button>)}</div>
      <h2>How many questions?</h2>
      <div className="u-row left">{[8, 12, 20].map(n => <button key={n} className={'u-chip' + (rounds === n ? ' on' : '')} onClick={() => setRounds(n)}>{n}</button>)}</div>
      <button className="u-btn u-main u-big-btn" onClick={() => setPhase('play')}>Start quiz</button>
    </div>
  );
  return <QuizPlay ctx={ctx} teams={teams} rounds={rounds} />;
}
function QuizPlay({ ctx, teams, rounds }: { ctx: GameCtx; teams: number; rounds: number }) {
  const seq = useMemo(() => { const s: Item[] = []; while (s.length < rounds) s.push(...shuffle(ctx.pool)); return s.slice(0, rounds); }, [ctx.pool, rounds]);
  const chance = useMemo(() => { const c: Record<number, string> = {}; for (let i = 4; i < rounds - 1; i += 5) c[i] = rand(['Double points!', 'Steal 1 point!', 'Bonus: say a full sentence for +2!']); return c; }, [rounds]);
  const [q, setQ] = useState(0); const [turn, setTurn] = useState(0); const [scores, setScores] = useState(() => new Array(teams).fill(0));
  const [marks, setMarks] = useState<Record<number, any>>({}); const [locked, setLocked] = useState(false); const [showChance, setShowChance] = useState(false);
  const it = requiredAt(seq, q);
  const listen = useMemo(() => Math.random() < 0.5, [q]);
  const choices = useMemo(() => shuffle(pickDistinct(ctx.pool, Math.min(4, ctx.pool.length), it)), [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const golden = q === rounds - 1; const card = chance[q];
  useEffect(() => { setShowChance(!!card); if (!card && listen) { const t = setTimeout(() => say(it.w), 300); return () => clearTimeout(t); } return undefined; }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useKey(e => { if (e.key.toLowerCase() === 'r') say(it.w); }, [it]);
  const wordChoices = ctx.choice === 'word' || !listen;
  const pick = (c: Item, i: number) => {
    if (locked || showChance) return; setLocked(true);
    const sc = scores.slice(); let pts = golden ? 3 : 1;
    if (card === 'Double points!') pts = 2;
    if (c === it) {
      setMarks({ [i]: 'good' }); sfx.good(); say('Correct!');
      sc[turn] = (sc[turn] ?? 0) + pts;
      if (card === 'Steal 1 point!') { let best = -1, bi = -1; sc.forEach((v, k) => { if (k !== turn && v > best) { best = v; bi = k; } }); if (bi >= 0 && (sc[bi] ?? 0) > 0) { sc[bi] = (sc[bi] ?? 0) - 1; sc[turn] = (sc[turn] ?? 0) + 1; } }
    } else {
      const gi = choices.indexOf(it); setMarks({ [i]: 'bad', [gi]: 'good' }); sfx.bad(); say(it.w);
    }
    setScores(sc);
    setTimeout(() => {
      if (q + 1 >= rounds) {
        const best = Math.max(...sc); const w = TEAM_NAMES.slice(0, teams).filter((_, k) => sc[k] === best);
        ctx.finish(1, 1, { title: w.length > 1 ? 'It’s a tie: ' + w.join(' and ') + '!' : w[0] + ' team wins!' });
      } else { setQ(q + 1); setTurn((turn + 1) % teams); setMarks({}); setLocked(false); }
    }, 1500);
  };
  const bonus = () => { const sc = scores.slice(); sc[turn] = (sc[turn] ?? 0) + 2; setScores(sc); sfx.coin(); setShowChance(false); if (listen) say(it.w); };
  return (
    <div>
      <Scoreboard scores={scores} turn={turn} onTap={(i, d) => { const sc = scores.slice(); sc[i] = Math.max(0, (sc[i] ?? 0) + d); setScores(sc); }} />
      {showChance ? (
        <div className="u-chance">
          <div className="u-big">🎴</div><h2>Chance card!</h2><p className="u-q">{card}</p>
          {card?.startsWith('Bonus') ? <div className="u-row"><button className="u-btn u-main" onClick={bonus}>They said it! +2</button><button className="u-btn" onClick={() => { setShowChance(false); if (listen) say(it.w); }}>Skip bonus</button></div>
            : <button className="u-btn u-main" onClick={() => { setShowChance(false); if (listen) say(it.w); }}>OK!</button>}
        </div>
      ) : (
        <>
          <div className="u-qbox">
            {golden && <p className="u-gold">⭐ Golden question: 3 points! ⭐</p>}
            {listen ? <><button className="u-sayb" onClick={() => say(it.w)} aria-label="Hear it again">🔊</button><div className="u-q">{TEAM_NAMES[turn]} team, listen!</div></>
              : <><div className="u-big"><Pic p={it.p} w={it.w} /></div><div className="u-q">{TEAM_NAMES[turn]} team, {lowFirst(whatQ(it))}</div></>}
            <p className="u-cnt">Question {q + 1} of {rounds}</p>
          </div>
          <Options items={choices} mode={wordChoices ? 'word' : 'pic'} onPick={pick} marks={marks} />
        </>
      )}
    </div>
  );
}
