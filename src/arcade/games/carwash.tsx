// @ts-nocheck -- like funzone.tsx: checked by Learning Hub tests; skip strict type rules for this game file
/* 🚗 Colour Car Wash (Nov 2026) — ES Grade 3 colours (Let's Try 1 Unit 4), good for every ES grade.
   A dirty grey toy car drives in from the left. Tsunagi's voice says a colour (or the word is shown): tap the
   paint bucket with that colour! Right → the sponge scrubs, soap bubbles fly, the car is washed in that colour,
   it honks and drives off to the right (confetti on a first-try answer). Wrong → the wheels wobble, try again.
   10 rounds, then the app's own star screen (ctx.finish).
   Sound: honk / splash / chime / buzz are made live with Web Audio (lib/sfx + a honk here; no files).
   Music: the shared game music (gamemusic.tsx, mounted by the game page) gives this game its own tune, with the
   🎵 mute button and volume slider; it starts only after the first tap (tablet autoplay rules).
   Art: carwashArt.tsx (original toy vehicles). Animation is CSS transforms only (cheap on school tablets). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { vpWarm } from '../lib/voicepack';
import { sfx } from '../lib/sfx';
import { sharedAudio } from '../lib/voicepack';
import { confetti } from '../components/ui';
import { store } from '../lib/core';
import { PaperDefs, Paper, Vehicle, VEHICLES, BucketArt, SpongeArt, SkyBits, Hills, Bushes } from './carwashArt';
import './carwash.css';

export const CW_ROUNDS = 10;
export const CW_COLOURS = [
  { w: 'red', hex: '#E5383B', ja: 'あか' },
  { w: 'blue', hex: '#2F7BEA', ja: 'あお' },
  { w: 'yellow', hex: '#FFD23F', ja: 'きいろ' },
  { w: 'green', hex: '#2DB35D', ja: 'みどり' },
  { w: 'orange', hex: '#FF8A1F', ja: 'オレンジ' },
  { w: 'purple', hex: '#8E5BD6', ja: 'むらさき' },
  { w: 'pink', hex: '#FF8FB8', ja: 'ピンク' },
  { w: 'black', hex: '#3A3A3E', ja: 'くろ' }, /* a toy-paint black: pure #000 would swallow the ink lines */
  { w: 'white', hex: '#F4F1E8', ja: 'しろ' },
  { w: 'brown', hex: '#8B5A2B', ja: 'ちゃいろ' },
];
const DIRTY = '#9AA0A6';

/** the 10 rounds: every colour exactly once, in a shuffled order, on a rotating set of vehicles */
export function cwPlan(rnd = Math.random) {
  const cols = CW_COLOURS.slice();
  for (let i = cols.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]]; }
  const v0 = Math.floor(rnd() * VEHICLES.length);
  return cols.map((c, i) => ({ colour: c, vehicle: VEHICLES[(v0 + i) % VEHICLES.length].id }));
}

/* 📣 the honk: two happy saw-tooth notes, like a toy horn (no files) */
function honk() {
  try {
    const a = sharedAudio(); if (!a) return sfx.coin();
    const vol = (() => { try { const st = store.get('settings', {}); return st && st.sound === false ? 0 : (typeof st?.volume === 'number' ? st.volume : 0.7); } catch { return 0.7; } })();
    if (vol <= 0) return;
    const t = a.currentTime;
    [[392, 0, 0.16], [523, 0.13, 0.22]].forEach(([f, at, dur]) => {
      const o = a.createOscillator(), g = a.createGain(), flt = a.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = f; flt.type = 'lowpass'; flt.frequency.value = 1800;
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(0.3 * vol, t + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
      o.connect(flt); flt.connect(g); g.connect(a.destination); o.start(t + at); o.stop(t + at + dur + 0.05);
    });
  } catch { sfx.coin(); }
}

const BUBBLES = Array.from({ length: 14 }, (_, i) => ({ l: 18 + ((i * 53) % 64), d: (i % 7) * 0.16, s: 10 + ((i * 29) % 18), dx: ((i * 37) % 30) - 15 }));

export function CarWash({ ctx }: { ctx: GameCtx }) {
  const plan = useMemo(() => cwPlan(), []);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('in'); /* in · ask · wash · out */
  const [score, setScore] = useState(0);
  const [first, setFirst] = useState(true);
  const [wrongAt, setWrongAt] = useState(null); /* which bucket wobbled (for a ✗ mark) */
  const [showWord, setShowWord] = useState(() => store.get('cw.word', false));
  const [wobble, setWobble] = useState(0);
  const timers = useRef([]); const busy = useRef(false); const washedRound = useRef(-1);
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cur = plan[round]; const done = round >= CW_ROUNDS;

  const after = (ms, f) => { timers.current.push(window.setTimeout(f, reduce ? Math.min(ms, 250) : ms)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); stopSpeech(); }, []);
  useEffect(() => { vpWarm(CW_COLOURS.map(c => c.w)); }, []);

  /* each round: drive in, then ask */
  useEffect(() => {
    if (done) return undefined;
    busy.current = false; setFirst(true); setWrongAt(null); setPhase('in');
    const t1 = window.setTimeout(() => setPhase('ask'), reduce ? 200 : 1100);
    const t2 = window.setTimeout(() => say(plan[round].colour.w), reduce ? 400 : 1300);
    timers.current.push(t1, t2);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (c, i) => {
    if (busy.current || phase !== 'ask' || done) return;
    if (c.w === cur.colour.w) {
      busy.current = true; setWrongAt(null);
      const point = first; if (point) setScore(s => s + 1);
      ctx.record(cur.colour.w, point);
      washedRound.current = round; setPhase('wash'); sfx.splash();
      after(900, () => sfx.good());
      after(1500, () => { honk(); if (point && !reduce) confetti(36); setPhase('out'); say(cur.colour.w); });
      after(2600, () => {
        if (round + 1 >= CW_ROUNDS) { setRound(CW_ROUNDS); ctx.finish((point ? score + 1 : score), CW_ROUNDS); }
        else { setPhase('in'); setWrongAt(null); setRound(r => r + 1); } /* same render: the new car must never appear with phase 'out' (that painted it its ANSWER colour for a frame, then faded to grey) */
      });
    } else {
      setFirst(false); setWrongAt(i); ctx.record(cur.colour.w, false);
      sfx.bad(); setWobble(w => w + 1);
      after(900, () => say(cur.colour.w));
    }
  };

  if (done || !cur) return null; /* the game page shows the star screen */
  const washed = (phase === 'wash' || phase === 'out') && washedRound.current === round; /* belt and braces: only the car that was really washed shows paint */
  const paint = washed ? cur.colour.hex : DIRTY;
  const moving = phase === 'in' || phase === 'out';
  return (
    <div className={'cw' + (ctx.tv ? ' cw-tv' : '')}>
      <div className="cw-bar">
        <p className="cw-q" aria-live="polite">
          {phase === 'ask' ? <>👂 {showWord ? <b className="cw-word">{cur.colour.w}</b> : 'What colour?'} <span lang="ja">なにいろ？</span></>
            : washed ? <><b className="cw-word" style={{ color: cur.colour.w === 'white' ? '#8d8673' : cur.colour.hex }}>{cur.colour.w}</b>! <span lang="ja">きれいになった！</span></>
              : <>🚗 Here it comes… <span lang="ja">きたよ…</span></>}
        </p>
        <span className="cw-count">{Math.min(round + 1, CW_ROUNDS)} / {CW_ROUNDS}</span>
        <button className="u-btn" onClick={() => say(cur.colour.w)} disabled={phase !== 'ask'} aria-label="Hear the colour again">🔊</button>
        <button className="u-btn" aria-pressed={showWord} onClick={() => { setShowWord(v => { store.set('cw.word', !v); return !v; }); }}>👀 <span className="cw-btn-t">Word</span></button>
      </div>

      <div className={'cw-scene cw-' + phase + (moving && !reduce ? ' cw-moving' : '')}>
        <svg viewBox="0 0 800 450" className="cw-svg" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
          <PaperDefs />
          {/* sky */}
          <rect x={0} y={0} width={800} height={450} fill="#CDEBF7" />
          <SkyBits />
          {/* parallax: each strip is drawn twice and slides left while the car moves */}
          <g className="cw-par cw-par-far" transform="translate(0 210)"><g><Hills /></g><g transform="translate(800 0)"><Hills /></g></g>
          <g className="cw-par cw-par-near" transform="translate(0 300)"><g><Bushes /></g><g transform="translate(800 0)"><Bushes /></g></g>
          {/* road */}
          <rect x={0} y={352} width={800} height={98} fill="#8C86A8" />
          <rect x={0} y={352} width={800} height={8} fill="#7A749A" />
          <g className="cw-par cw-par-road">{[0, 110, 220, 330, 440, 550, 660, 770, 880, 990, 1100, 1210, 1320, 1430, 1540].map(x => <rect key={x} x={x} y={398} width={54} height={9} rx={4.5} fill="#FFF7DF" />)}</g>
          {/* the wash arch: wide enough for every toy car to roll through */}
          <g className="cw-arch">
            <path d="M246 368 v-200 q0 -30 30 -30 h248 q30 0 30 30 v200" fill="none" stroke="#FFFFFF" strokeWidth={32} />
            <path d="M246 368 v-200 q0 -30 30 -30 h248 q30 0 30 30 v200" fill="none" stroke="#5FB6E8" strokeWidth={20} />
            <rect x={296} y={110} width={208} height={50} rx={25} fill="#FFFFFF" />
            <rect x={302} y={116} width={196} height={38} rx={19} fill="#FF8FB8" />
            <text x={400} y={143} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF" style={{ fontFamily: 'var(--u-display, sans-serif)' }}>CAR WASH</text>
            {/* hanging wash strips */}
            {[300, 334, 368, 402, 436, 470, 504].map((x, i) => <path key={x} className="cw-strip" style={{ animationDelay: (i * 0.3) + 's' }} d={`M${x} 158 v64`} stroke={i % 2 ? '#8ED8C6' : '#CDEFFF'} strokeWidth={13} strokeLinecap="round" />)}
          </g>
          {/* the car */}
          <g className={'cw-carpos'}>
            <g className="cw-bounce" key={'c' + round + wobble} style={{ ['--cw-paint']: paint }}>
              <g className={wrongAt !== null && phase === 'ask' ? 'cw-wob' : ''}>
                <ellipse cx={160} cy={200} rx={140} ry={12} fill="#1A2350" opacity={0.14} />
                <g className={washed ? 'cw-washed' : ''}><Vehicle kind={cur.vehicle} dirty /></g>
                {/* smoke puffs from the exhaust while it moves */}
                {moving && !reduce && <g className="cw-smoke">{[0, 1, 2].map(i => <circle key={i} className="cw-puff" style={{ animationDelay: (i * 0.4) + 's' }} cx={-14} cy={158} r={9} fill="#E9E4F2" />)}</g>}
              </g>
            </g>
            {/* sponge + bubbles during the wash */}
            {phase === 'wash' && <g className="cw-washfx">
              <g className="cw-sponge"><SpongeArt /></g>
              {BUBBLES.map((b, i) => <circle key={i} className="cw-bub" style={{ animationDelay: b.d + 's', ['--bx']: b.dx + 'px' }} cx={40 + b.l * 3.4} cy={150} r={b.s} fill="#EFFBFF" stroke="#BFE8F7" strokeWidth={3} opacity={0.9} />)}
            </g>}
          </g>
          <Paper />
        </svg>
      </div>

      {/* the ten paint buckets */}
      <div className="cw-buckets" role="group" aria-label="Paint buckets">
        {CW_COLOURS.map((c, i) => (
          <button key={c.w} className={'cw-bucket' + (wrongAt === i ? ' bad' : '') + (washed && c.w === cur.colour.w ? ' good' : '')}
            onClick={() => pick(c, i)} disabled={phase !== 'ask'} aria-label={c.w}>
            <BucketArt hex={c.hex} light={c.w === 'white' || c.w === 'yellow'} />
            <span className="cw-bucket-w">{showWord || washed ? c.w : ' '}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
