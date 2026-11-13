// @ts-nocheck -- game file (like ibarakiforest.tsx): checked by crisscross.test.ts, the screen test and the build
/* ⚔️ CRISS CROSS ATTACK — the screen (13 Nov 2026). The rules are in games/crisscross.ts.
   Made for the classroom TV (the teacher holds the mouse or remote), like Renjith's RED SET slides:
     1. the screen asks a question from this unit (picture → English, 日本語 → English, or "Teacher asks"),
     2. a student answers — the teacher taps that student's seat on the map,
     3. the student says STOP! → P (or the big button): the deck shuffles and one card flips over,
     4. the beams show who stands up or sits down; ✅ Do it! moves the seats. SPACE: next question.
   Class goal: EVERYONE SITS DOWN before the timer runs out. Keys as in the slides: P = pick a card, SPACE = next. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { store, shuffle } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { Pic } from '../components/ui';
import type { GameCtx } from './types';
import { CARD_TYPES, PEOPLE, DECK_KEYS, cleanSettings, buildDeck, draw, targets, apply, needsSeat, standingCount, allStanding, toggleSeat, type Card, type Seat, type Settings } from './crisscross';
import './crisscross.css';

const KEY = 'cc.settings';
/** 4 choices for a question: the answer + 3 other words with different pictures (this unit first, then the whole book) */
export function choicesFor(q: any, pool: any[], all: any[] = []): any[] {
  const seen = new Set([q.w.toLowerCase()]); const pics = new Set([q.p]); const out = [q];
  for (const src of [shuffle(pool), shuffle(all)]) for (const it of src) {
    if (out.length >= 4) break;
    const w = (it.w || '').toLowerCase(); if (!w || seen.has(w) || pics.has(it.p)) continue;
    seen.add(w); pics.add(it.p); out.push(it);
  }
  return shuffle(out);
}
type QMode = 'pic' | 'ja' | 'teacher';
type Phase = 'setup' | 'ask' | 'shuffle' | 'card' | 'won' | 'timeup';
const Q_LABEL: Record<QMode, string> = { pic: '🖼️ Picture → English', ja: '🇯🇵 日本語 → English', teacher: '👩‍🏫 Teacher asks' };

function Logo({ small }: { small?: boolean }) {
  return <div className={'cc-logo' + (small ? ' small' : '')} aria-label="Criss Cross Attack"><span>Criss</span><span>Cross</span><b>ATTACK!</b></div>;
}

export function CrissCross({ ctx }: { ctx: GameCtx }) {
  const [S, setS] = useState<Settings>(() => cleanSettings(store.get('cc.settings', null)));
  const save = (n: Settings) => { const c = cleanSettings(n); setS(c); store.set(KEY, c); };
  const [qmode, setQmode] = useState<QMode>(() => (ctx.pool.length ? store.get<QMode>('cc.q', 'pic') : 'teacher'));
  const [phase, setPhase] = useState<Phase>('setup');
  const deck = useMemo(() => buildDeck(S), [S]);
  const [bag, setBag] = useState<string[]>([]); const [lastId, setLastId] = useState('');
  const [stand, setStand] = useState<boolean[][]>(() => allStanding(S.rows, S.cols));
  const [at, setAt] = useState<Seat | null>(null);
  const [card, setCard] = useState<Card | null>(null); const [extra, setExtra] = useState(0); /* cards still to draw (PICK 3) */
  const [done, setDone] = useState(false); /* the card has been applied */
  const [tapMode, setTapMode] = useState(false);
  const [q, setQ] = useState<any>(null); const [shown, setShown] = useState(false); const qbag = useRef<any[]>([]);
  const [opts, setOpts] = useState<any[]>([]); const [wrong, setWrong] = useState<string[]>([]); /* the 4 answer choices */
  const [asked, setAsked] = useState(0); const [moves, setMoves] = useState(0);
  const [left, setLeft] = useState(0); const [paused, setPaused] = useState(false); const t0 = useRef(0);
  const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const nextQ = () => {
    if (qmode === 'teacher' || !ctx.pool.length) { setQ(null); return; }
    if (!qbag.current.length) qbag.current = shuffle(ctx.pool.filter(it => qmode === 'ja' ? !!it.j : true));
    const nq = qbag.current.shift() || null; setQ(nq); setShown(false); setWrong([]);
    setOpts(nq ? choicesFor(nq, ctx.pool, ctx.all) : []);
  };
  const answer = (it: any) => {
    if (!q || shown) return;
    if (it.w === q.w) { setShown(true); say(q.w); sfx.good(); try { ctx.record(q.w, wrong.length === 0); } catch { /* ignore */ } }
    else { setWrong(x => (x.includes(it.w) ? x : [...x, it.w])); sfx.bad(); }
  };
  const start = () => {
    setStand(allStanding(S.rows, S.cols)); setAt(null); setCard(null); setDone(false); setExtra(0); setBag([]); setAsked(1); setMoves(0);
    setLeft(S.minutes * 60); setPaused(false); t0.current = Date.now(); qbag.current = []; nextQ(); setPhase('ask'); sfx.coin();
  };
  /* the timer (pauses while the PAUSE button is on, stops at the end) */
  useEffect(() => {
    if (!S.minutes || paused || phase === 'setup' || phase === 'won' || phase === 'timeup') return undefined;
    const id = setInterval(() => setLeft(x => { if (x <= 1) { clearInterval(id); setPhase('timeup'); sfx.boom(); return 0; } if (x <= 11) sfx.tick(); return x - 1; }), 1000);
    return () => clearInterval(id);
  }, [S.minutes, paused, phase]);

  const pick = () => {
    if (!deck.length || phase === 'shuffle') return;
    const r = draw(deck, bag, Math.random, lastId); setBag(r.bag); setLastId(r.card.id);
    setPhase('shuffle'); setDone(false); setTapMode(false); sfx.flip();
    setTimeout(() => { setCard(r.card); setPhase('card'); sfx.pop(); if (r.card.shape === 'pick3') { setExtra(3); } }, reduced ? 60 : 1100);
  };
  const doIt = () => {
    if (!card || done) return;
    if (card.shape === 'janken' || card.shape === 'pick3') return;
    setStand(apply(stand, card, at)); setDone(true); setMoves(m => m + 1); sfx.good();
  };
  /* the class wins the moment nobody is standing (after a card, or after the teacher taps the last seats) */
  useEffect(() => {
    if (!S.map || (phase !== 'ask' && phase !== 'card') || standingCount(stand) > 0) return undefined;
    const id = setTimeout(() => { setPhase('won'); sfx.win(); }, reduced ? 50 : 900); return () => clearTimeout(id);
  }, [stand, phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const jankenWin = () => { const rev = CARD_TYPES.find(t => t.shape === 'reverse')!; const C: Card = { id: 'janken-reverse', shape: 'reverse', en: rev.en, ja: rev.ja, sub: rev.sub, icon: rev.icon, weight: 1 }; setCard(C); setDone(false); sfx.coin(); };
  const afterCard = () => { if (extra > 1) { setExtra(e => e - 1); pick(); return; } if (extra === 1) setExtra(0); setCard(null); setAt(null); setDone(false); setAsked(n => n + 1); nextQ(); setPhase('ask'); };
  /* keys from the slides: P = pick a card, SPACE = next question */
  useEffect(() => {
    if (phase === 'setup') return undefined;
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (t && /input|textarea|select/i.test(t.tagName)) return;
      if ((e.key === 'p' || e.key === 'P') && phase === 'ask') { e.preventDefault(); pick(); }
      else if (e.key === ' ' && phase === 'card' && canNext) { e.preventDefault(); afterCard(); }
      else if (e.key === 'Enter' && phase === 'card' && card && !done) { e.preventDefault(); doIt(); }
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });

  /* a seat tap: before the card (or while a card still needs it) = "this student answered";
     after a card is done, on a "people who…" card, or with ✋ Fix by hand = stand ⇄ sit for that one student.
     (13 Nov 2026 bug: when STOP came before a seat was chosen, the card asked for a seat but ignored the tap) */
  const tapSeat = (r: number, c: number) => {
    const me = !!at && at.r === r && at.c === c;
    if (phase === 'ask' || (phase === 'card' && card && !done && !tapMode && card.shape !== 'people')) { setAt(me && phase === 'ask' ? null : { r, c }); sfx.tick(); return; }
    if (phase === 'card' && card && (tapMode || done || card.shape === 'people')) { setStand(st => toggleSeat(st, { r, c })); sfx.tick(); }
  };
  const n = standingCount(stand); const total = S.rows * S.cols;
  const canNext = !!card && card.shape !== 'janken' && card.shape !== 'pick3' && (done || !S.map || card.shape === 'shield' || card.shape === 'people');
  const T = card && phase === 'card' && S.map && card.shape !== 'people' ? targets(card.shape, at, S.rows, S.cols) : [];
  const hit = (r: number, c: number) => T.some(s => s.r === r && s.c === c);
  const finish = () => ctx.finish(Math.max(0, total - n), total, { title: 'Criss Cross Attack' });

  /* ---------------- setup ---------------- */
  if (phase === 'setup') {
    const toggle = (k: string) => save({ ...S, off: S.off.includes(k) ? S.off.filter(x => x !== k) : [...S.off, k] });
    const person = (k: string) => save({ ...S, people: S.people.includes(k) ? S.people.filter(x => x !== k) : [...S.people, k] });
    return (
      <div className="cc cc-setup">
        <div className="cc-hero"><Logo /><div>
          <h2>How to play <span lang="ja">あそびかた</span></h2>
          <ol className="cc-how">
            <li><b>1.</b> Everybody stands up. Start the timer. <span lang="ja">全員起立！</span></li>
            <li><b>2.</b> Teacher asks a question. Hands up! One student answers. <span lang="ja">手をあげて答えよう</span></li>
            <li><b>3.</b> The student says <b className="cc-red">STOP!</b> Press <kbd>P</kbd> to pick a card. Follow the card! <span lang="ja">カードの指示にしたがおう</span></li>
            <li><b>4.</b> Press <kbd>SPACE</kbd> for the next question. <b>Goal: the whole class sits down!</b> <span lang="ja">全員すわったら勝ち！</span></li>
          </ol></div></div>
        <div className="cc-grid2">
          <section className="cc-box"><h3>🪑 The classroom</h3>
            <label className="cc-step">Rows (front → back) <button onClick={() => save({ ...S, rows: S.rows - 1 })} aria-label="Fewer rows">−</button><b>{S.rows}</b><button onClick={() => save({ ...S, rows: S.rows + 1 })} aria-label="More rows">+</button></label>
            <label className="cc-step">Lines (left → right) <button onClick={() => save({ ...S, cols: S.cols - 1 })} aria-label="Fewer lines">−</button><b>{S.cols}</b><button onClick={() => save({ ...S, cols: S.cols + 1 })} aria-label="More lines">+</button></label>
            <label className="cc-step">⏱️ Time limit <button onClick={() => save({ ...S, minutes: S.minutes - 1 })} aria-label="Less time">−</button><b>{S.minutes ? S.minutes + ' min' : 'none'}</b><button onClick={() => save({ ...S, minutes: S.minutes + 1 })} aria-label="More time">+</button></label>
            <label className="cc-check"><input type="checkbox" checked={S.map} onChange={e => save({ ...S, map: e.target.checked })} /> Show the seat map (tap who answered; the cards move the seats)</label>
            <div className="cc-mini" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${S.cols},1fr)` }}>{Array.from({ length: S.rows * S.cols }, (_, i) => <i key={i} />)}</div>
            <h3>❓ Questions</h3>
            <div className="cc-seg" role="radiogroup">{(['pic', 'ja', 'teacher'] as QMode[]).map(m => <button key={m} role="radio" aria-checked={qmode === m} className={qmode === m ? 'on' : ''} disabled={m !== 'teacher' && !ctx.pool.length} onClick={() => { setQmode(m); store.set('cc.q', m); }}>{Q_LABEL[m]}</button>)}</div>
            {qmode !== 'teacher' && <p className="cc-note">{ctx.pool.length} words from this unit.</p>}
          </section>
          <section className="cc-box"><h3>🃏 The deck</h3><p className="cc-note">{deck.length} cards — tap a type to turn it off or on.</p>
            <div className="cc-types">{CARD_TYPES.map(t => <button key={t.key} className={'cc-type' + (S.off.includes(t.key) ? ' off' : '')} aria-pressed={!S.off.includes(t.key)} onClick={() => toggle(t.key)}><span>{t.icon}</span><b>{t.en}</b>{t.isNew && <i>NEW</i>}</button>)}
              <button className={'cc-type' + (S.off.includes('people') ? ' off' : '')} aria-pressed={!S.off.includes('people')} onClick={() => toggle('people')}><span>🙋</span><b>PEOPLE WHO…</b></button></div>
            {!S.off.includes('people') && <details className="cc-people"><summary>🙋 “People who …” cards ({S.people.length + S.custom.length})</summary>
              <div className="cc-plist">{PEOPLE.map(p => <label key={p.key}><input type="checkbox" checked={S.people.includes(p.key)} onChange={() => person(p.key)} /> {p.icon} {p.en}</label>)}</div>
              <CustomCards S={S} save={save} /></details>}
          </section>
        </div>
        <div className="u-row"><button className="u-btn u-main u-big-btn cc-start" onClick={start} disabled={!deck.length}>⚔️ Everybody stand up — START!</button></div>
      </div>
    );
  }

  /* ---------------- the end ---------------- */
  if (phase === 'won' || phase === 'timeup') {
    const used = Math.round((Date.now() - t0.current) / 1000);
    return (
      <div className={'cc cc-end ' + phase}>
        {phase === 'won' && !reduced && <div className="cc-confetti" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: (i * 97) % 100 + '%', animationDelay: (i % 10) * 0.12 + 's', background: ['#ff4d4d', '#ffd23f', '#3fd5ff', '#7cff6b', '#ff8ad8'][i % 5] }} />)}</div>}
        <Logo small />
        <h2>{phase === 'won' ? '🎉 Everybody sat down! You win!' : '⏰ Time!'}</h2>
        <p className="cc-endline" lang="ja">{phase === 'won' ? '全員すわった！クラスの勝ち！' : `まだ ${n} 人立っています`}</p>
        <div className="cc-stats"><div><b>{asked}</b><span>questions</span></div><div><b>{moves}</b><span>cards played</span></div>{S.map && <div><b>{total - n}/{total}</b><span>sitting</span></div>}<div><b>{Math.floor(used / 60)}:{String(used % 60).padStart(2, '0')}</b><span>time</span></div></div>
        <div className="u-row"><button className="u-btn u-main" onClick={start}>🔁 Play again</button><button className="u-btn" onClick={() => setPhase('setup')}>⚙️ Settings</button><button className="u-btn" onClick={finish}>🏁 Finish</button></div>
      </div>
    );
  }

  /* ---------------- the game ---------------- */
  const cardBox = card && phase === 'card' && <CardFace card={card} />;
  return (
    <div className={'cc cc-play' + (S.map ? '' : ' nomap')}>
      <div className="cc-bar">
        <Logo small />
        {S.minutes > 0 && <span className={'cc-timer' + (left <= 10 ? ' hot' : '')} role="timer">⏱️ {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
        {S.map && <span className="cc-count" aria-live="polite">🧍 <b>{n}</b> standing · 🪑 {total - n} sitting</span>}
        <span className="cc-spacer" />
        {S.minutes > 0 && <button className="u-btn" onClick={() => setPaused(p => !p)}>{paused ? '▶ Go on' : '⏸ Pause'}</button>}
        <button className="u-btn" onClick={() => { if (S.map && standingCount(stand) === 0) setPhase('won'); else setPhase('timeup'); }}>🏁 End</button>
      </div>
      <div className="cc-stage">
        {S.map && <div className="cc-room">
          <p className="cc-front">⬆ FRONT <span lang="ja">黒板</span></p>
          <div className="cc-seats" style={{ gridTemplateColumns: `repeat(${S.cols}, 1fr)` }} role="grid" aria-label="Seat map">
            {stand.map((row, r) => row.map((up, c) => {
              const me = at && at.r === r && at.c === c; const h = hit(r, c);
              const would = h && card && !done ? (card.shape === 'reverse' ? (up ? 'sit' : 'stand') : card.act) : '';
              return <button key={r + '-' + c} className={'cc-seat' + (up ? ' up' : ' down') + (me ? ' me' : '') + (h && !done ? ' hit ' + would : '')}
                style={{ ['--d' as any]: (Math.abs(r - (at ? at.r : 0)) + Math.abs(c - (at ? at.c : 0))) * 0.06 + 's' }}
                aria-label={`Row ${r + 1}, line ${c + 1}: ${up ? 'standing' : 'sitting'}${me ? ', answered' : ''}`}
                onClick={() => tapSeat(r, c)}>
                <span className="cc-kid" aria-hidden="true"><i className="cc-head" /><i className="cc-body" /></span><span className="cc-desk" aria-hidden="true" />{me && <span className="cc-star" aria-hidden="true">★</span>}
              </button>;
            }))}
          </div>
          {phase === 'ask' && <p className="cc-hint">{at ? `✓ Row ${at.r + 1}, line ${at.c + 1} answered.` : '👆 Who answered? Tap their seat.'} <span lang="ja">{at ? '' : '答えた人の席をタップ'}</span></p>}
        </div>}
        <div className="cc-side">
          {phase === 'ask' && <div className="cc-q">
            {q ? <>
              <p className="cc-qh">{qmode === 'pic' ? 'What’s this in English?' : 'Say it in English!'} <span lang="ja">{qmode === 'pic' ? 'これは英語で？' : '英語で言うと？'}</span></p>
              <div className="cc-qpic">{qmode === 'pic' ? <Pic p={q.p} w={q.w} /> : <span className="cc-qja" lang="ja">{q.j}</span>}</div>
              {opts.length >= 2 && <div className="cc-opts" role="group" aria-label="Answer choices">{opts.map((o, i) => {
                const st = shown && o.w === q.w ? ' ok' : wrong.includes(o.w) ? ' no' : '';
                return <button key={o.w} className={'cc-opt' + st} onClick={() => answer(o)} disabled={shown || wrong.includes(o.w)}><span className="cc-optn" aria-hidden="true">{'ABCD'[i]}</span>{o.w}</button>; })}</div>}
              {shown ? <p className="cc-ans">✅ {q.w} <button className="rb-say" onClick={() => say(q.w)} aria-label="Listen">🔊</button></p> : <button className="u-btn cc-tiny" onClick={() => { setShown(true); say(q.w); }}>👀 Show the answer</button>}
            </> : <p className="cc-qh big">👩‍🏫 Teacher asks a question! <span lang="ja">先生が質問します</span></p>}
            <button className="cc-stop" onClick={pick} aria-label="STOP! Pick a card (P)"><span>✋ STOP!</span><small>Press P to pick a card!</small></button>
          </div>}
          {phase === 'shuffle' && <div className="cc-deckwrap" aria-live="polite"><div className={'cc-deck' + (reduced ? '' : ' go')}>{Array.from({ length: 5 }, (_, i) => <div key={i} className="cc-back" style={{ ['--i' as any]: i }}><Logo small /></div>)}</div><p className="cc-which">Which card will you get? <span lang="ja">どのカードかな？</span></p></div>}
          {phase === 'card' && card && <div className="cc-cardwrap">
            {cardBox}
            {extra > 0 && card.shape !== 'pick3' && <p className="cc-note cc-light">🃏 Card {4 - extra} of 3</p>}
            <div className="cc-actions">
              {card.shape === 'janken' && <><button className="u-btn u-main" onClick={jankenWin}>🙌 Students win → REVERSE</button><button className="u-btn" onClick={() => { setCard(null); pick(); }}>👩‍🏫 Sensei wins → one more card</button></>}
              {card.shape === 'pick3' && <button className="u-btn u-main" onClick={() => { setExtra(3); setCard(null); pick(); }}>🃏 Pick card 1 of 3</button>}
              {needsSeat(card) && S.map && !at && !done && <p className="cc-warn">👆 Tap the seat of the student who answered, then press ✅.</p>}
              {S.map && card.shape !== 'janken' && card.shape !== 'pick3' && card.shape !== 'shield' && card.shape !== 'people' && !done && <button className="u-btn u-main cc-do" onClick={doIt} disabled={needsSeat(card) && !at}>✅ Do it! <small>(Enter)</small></button>}
              {S.map && card.shape === 'people' && <p className="cc-note cc-light">👀 Those students {card.act === 'stand' ? 'stand up' : 'sit down'}. Tap their seats on the map.</p>}
              {canNext && <button className="u-btn cc-next" onClick={afterCard}>{extra > 1 ? '🃏 Next card' : '❓ Next question'} <small>(SPACE)</small></button>}
              {S.map && done && <button className="u-btn cc-tiny" onClick={() => setTapMode(m => !m)} aria-pressed={tapMode}>✋ Fix a seat by hand</button>}
            </div>
          </div>}
        </div>
      </div>
    </div>
  );
}

/** the card, in the RED SET style: what to do, for whom, in English and Japanese, with the big arrows */
function CardFace({ card }: { card: Card }) {
  const act = card.shape === 'reverse' ? 'swap' : card.act || '';
  return (
    <div className={'cc-card s-' + card.shape + ' a-' + act} role="status" aria-live="assertive">
      {act === 'stand' || act === 'sit' ? <><Arrow act={act} side="l" /><Arrow act={act} side="r" /></> : null}
      <p className="cc-your">Your card is… <span lang="ja">あなたのカードは…</span></p>
      <div className="cc-face">
        <span className="cc-icon" aria-hidden="true">{card.icon}</span>
        <p className="cc-title">{card.en}</p>
        {card.sub && <p className="cc-sub">{card.shape === 'people' ? '' : card.sub}</p>}
        {(act === 'stand' || act === 'sit') && <p className={'cc-pill ' + act}>{act === 'stand' ? '⬆ Stand up! ⬆' : '⬇ Sit down! ⬇'}</p>}
        <p className={'cc-ja' + (card.shape === 'row' || card.shape === 'line' || card.shape === 'cross' || card.shape === 'diag' ? ' huge' : '')} lang="ja">{card.ja}</p>
      </div>
    </div>
  );
}
function Arrow({ act, side }: { act: 'stand' | 'sit'; side: 'l' | 'r' }) {
  return <div className={'cc-arrow ' + act + ' ' + side} aria-hidden="true"><span>{act === 'stand' ? 'STAND UP!' : 'SIT DOWN!'}</span></div>;
}
function CustomCards({ S, save }: { S: Settings; save: (s: Settings) => void }) {
  const [en, setEn] = useState(''); const [ja, setJa] = useState('');
  return <div className="cc-custom">
    {S.custom.map((c, i) => <p key={i}>📝 {c.en} <span lang="ja">{c.ja}</span> <button className="u-btn cc-tiny" onClick={() => save({ ...S, custom: S.custom.filter((_, k) => k !== i) })} aria-label={'Remove ' + c.en}>🗑️</button></p>)}
    <div className="cc-addrow"><input value={en} onChange={e => setEn(e.target.value)} placeholder="Your own card: Person who has a birthday this month" aria-label="Your own card (English)" maxLength={80} />
      <input value={ja} onChange={e => setJa(e.target.value)} placeholder="日本語（なくてもOK）" aria-label="Your own card (Japanese)" maxLength={80} lang="ja" />
      <button className="u-btn" disabled={!en.trim() || S.custom.length >= 12} onClick={() => { save({ ...S, custom: [...S.custom, { en, ja }] }); setEn(''); setJa(''); }}>➕ Add</button></div>
  </div>;
}
void DECK_KEYS;
