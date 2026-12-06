/* 🛣️ Moving-truck games for 🧩 Truck Play (Dec 5 2026) — for ages 2–4, no timers, no losing.
   🛣️ Catch the Truck: vehicles drive along the road; tap the one Tsunagi asks for (a wrong one just says its name).
   🚦 Stop & Go: tap the traffic light; green = go, red = stop. Stop for the ducks, then bring the truck home.
   🕳️ Tunnel Guess: someone is in the tunnel — listen to the sound and pick who it is; it drives out to say hi.
   Scenery: clay pictures from scripts/colab/Truck_Town_Studio.ipynb (public/tsunagi/vehicles/town/*.webp) when
   present; a simple drawn road, tunnel and house otherwise. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { requiredAt } from '../lib/arrays';
import { VEHICLES, VehicleArt, type VehicleSpec } from './VehicleGarage';
import { playVehicleSfx, type VehicleId } from './vehicleAudio';

const TOWN = '/tsunagi/vehicles/town/';
type Win = (spoken: string, id: VehicleId) => void;

/** is a scenery picture there? (null while checking) */
function usePic(name: string): string | null {
  const [ok, setOk] = useState<string | null>(null);
  useEffect(() => {
    let on = true;
    const im = new Image();
    im.onload = () => { if (on) setOk(TOWN + name); };
    im.onerror = () => { if (on) setOk(''); };
    im.src = TOWN + name;
    return () => { on = false; };
  }, [name]);
  return ok;
}

function byId(id: VehicleId): VehicleSpec {
  return VEHICLES.find((v) => v.id === id) ?? requiredAt(VEHICLES, 0);
}

/** the road and sky behind every game */
function Road({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const bg = usePic('road.webp');
  return (
    <div className={`mtg-road ${bg ? 'has-pic' : 'is-drawn'} ${className}`} style={bg ? { backgroundImage: `url("${bg}")` } : undefined}>
      <div className="mtg-drawn" aria-hidden="true">
        {!bg && (
          <>
            <span className="mtg-sun" /><span className="mtg-cloud c1" /><span className="mtg-cloud c2" />
            <span className="mtg-hill h1" /><span className="mtg-hill h2" />
          </>
        )}
        <span className="mtg-asphalt"><span className="mtg-lines" /></span>
      </div>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- 🛣️ Catch the Truck */
export const CATCH_SETS: [VehicleId, VehicleId, VehicleId][] = [
  ['fire-truck', 'school-bus', 'garbage-truck'],
  ['police-car', 'dump-truck', 'tow-truck'],
  ['ambulance', 'monster-truck', 'school-bus'],
  ['garbage-truck', 'police-car', 'excavator'],
  ['school-bus', 'fire-truck', 'bulldozer'],
  ['monster-truck', 'ambulance', 'crane'],
  ['tow-truck', 'garbage-truck', 'police-car'],
  ['dump-truck', 'fire-truck', 'ambulance'],
];

export function CatchTheTruck({ seed, onWin }: { seed: number; onWin: Win }) {
  const set = requiredAt(CATCH_SETS, seed % CATCH_SETS.length);
  const target = byId(set[0]);
  const order = [0, 1, 2].map((k) => requiredAt(set, (k + seed) % 3));
  const [caught, setCaught] = useState<VehicleId | null>(null);
  const [nope, setNope] = useState<VehicleId | null>(null);
  useEffect(() => {
    setCaught(null);
    setNope(null);
    const t = window.setTimeout(() => { try { say(`Tap the ${target.name}!`); } catch { /* ignore */ } }, 300);
    return () => window.clearTimeout(t);
  }, [seed, target.name]);

  const tap = (id: VehicleId) => {
    if (caught) return;
    if (id === target.id) {
      setCaught(id);
      onWin(`You caught the ${target.name}!`, id);
    } else {
      setNope(id);
      playVehicleSfx(id);
      try { say(`That's the ${byId(id).name}!`); } catch { /* ignore */ }
      window.setTimeout(() => setNope((n) => (n === id ? null : n)), 900);
    }
  };

  return (
    <>
      <div className="vgm-prompt">
        <h2>🛣️ Tap the {target.name}!</h2>
        <p lang="ja">{target.ja} を タップしよう！</p>
      </div>
      <Road className="mtg-catch">
        {order.map((id, k) => (
          <button
            key={id + seed}
            type="button"
            data-testid={`mtg-car-${id}`}
            className={`mtg-car${caught === id ? ' is-caught' : ''}${nope === id ? ' is-nope' : ''}${caught && caught !== id ? ' is-gone' : ''}`}
            style={{ animationDelay: `${-k * 3}s` }}
            onClick={() => tap(id)}
            aria-label={byId(id).name}
          >
            <VehicleArt id={id} size="thumb" acting={caught === id} />
          </button>
        ))}
      </Road>
    </>
  );
}

/* ---------------------------------------------------------------- 🚦 Stop & Go */
/* Dec 5 2026 (v2, after classroom feedback "is it automatic? how does the truck go?"): two big buttons,
   🟢 GO and 🔴 STOP, under the road (the traffic light on the road shows the same colour and can be tapped too).
   A pulsing hint always shows which button to press next, with a line of words to read.
   Steps: GO → the truck drives → ducks come → STOP → the ducks cross → GO → the truck parks at the house → ⭐.
   Never stuck: if a child keeps driving, the truck brakes by itself before the ducks and the light turns red.
   Dec 6 2026 (v3, after "GO didn't turn the light green" + "the ducks crossed before STOP"): the duck family is on the
   grass from the start, waddling back and forth by the zebra crossing; when the truck comes they hop at the kerb and WAIT;
   only after STOP (red light) do they walk across one by one. The light's green lamp glows softly while GO is wanted,
   GO always says "Green light! Go!", and GO while the ducks are still crossing says "Wait!" and flashes the red lamp.
   Dec 6 2026 evening (v4, classroom check): the traffic light shows ONLY its real colour (the soft "green glow" hint read as
   green while the light was red: removed; the pulsing GO button is the hint). Once the ducks have crossed they are gone
   for the rest of the round (they used to come back on the grass and sit over the truck on the drive home). The ducks
   are drawn (SVG) with orange legs that really walk; they sit behind the truck.
   Dec 6 2026 night (v5, Renjith: "when the light is red, how can a vehicle go? It should turn green, then you press GO"):
   the TRAFFIC LIGHT LEADS and the child follows it, like a real road. The child never changes the light.
     start: red → turns GREEN by itself → "Tap GO" → GO drives → the ducks come → the light turns YELLOW, then RED, and the
     vehicle brakes by itself at the stop line (tapping STOP is welcome, not needed) → the ducks cross → the light turns
     GREEN again → GO → home ⭐.  GO on red only says "Red means stop!" (or "Wait! The ducks…") and flashes the red lamp;
     STOP while driving on green just stops the vehicle (GO goes on). */
export const DELIVER: VehicleId[] = ['dump-truck', 'school-bus', 'garbage-truck', 'fire-truck', 'tow-truck', 'police-car', 'ambulance', 'monster-truck'];
type Light = 'red' | 'yellow' | 'green';
type Step = 'start' | 'ready' | 'driving' | 'paused' | 'braking' | 'crossing' | 'safe' | 'home';
/* positions are the truck's FRONT bumper, in % of the road (the truck is drawn to the left of it) */
const START_AT = 24;
const DUCKS_AT = 33; /* the ducks step out when the front passes here */
const CROSS_AT = 53; /* stop line, just before the zebra crossing */
const HOME_AT = 80; /* parked at the house */
const CROSS_MS = 4200; /* the three ducks' walk across (CSS: 3 s each, 0.5 s apart) + a moment */

export const STEP_TEXT: Record<Step, [string, string]> = {
  start: ['Wait for the green light…', 'あお に なるまで まってね…'],
  ready: ['Green light! Tap 🟢 GO!', 'あお！ 🟢 GO を タップ！'],
  driving: ['Vroom! Green means GO!', 'あお は すすめ！'],
  paused: ['You stopped. Green light: tap 🟢 GO!', 'とまったね。あお だよ。🟢 GO を タップ！'],
  braking: ['Ducks! Red light: STOP!', 'アヒルさん！ あか は とまれ！'],
  crossing: ['Red means STOP. The ducks are crossing…', 'あか は とまれ。アヒルさんが わたっているよ'],
  safe: ['Green light again! Tap 🟢 GO!', 'また あお に なったよ！ 🟢 GO を タップ！'],
  home: ['Home! Great driving!', 'おうちに ついた！ じょうず！'],
};

/* 🦆 a mother duck and two ducklings, side view facing right, with legs that step (CSS mtg-leg) */
const DUCK_LINE: { kind: 'mother' | 'chick'; x: string }[] = [
  { kind: 'mother', x: '0em' },
  { kind: 'chick', x: '1.5em' },
  { kind: 'chick', x: '2.45em' },
];
export function DuckArt({ kind }: { kind: 'mother' | 'chick' }) {
  const m = kind === 'mother';
  const g = `duck-${kind}`;
  return (
    <svg className="mtg-duck-svg" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={`${g}-body`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor={m ? '#F5F0E6' : '#FFF59D'} />
          <stop offset="100%" stopColor={m ? '#B9A58C' : '#F5B700'} />
        </radialGradient>
        <radialGradient id={`${g}-head`} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor={m ? '#4ADE80' : '#FFF59D'} />
          <stop offset="100%" stopColor={m ? '#166534' : '#F5B700'} />
        </radialGradient>
      </defs>
      {/* legs first, so the body sits on top; each leg swings from the hip */}
      <g className="mtg-leg l1"><path d="M27 46 L26 57" stroke="#EA7A0C" strokeWidth="3.2" strokeLinecap="round" /><path d="M21 58 Q26 55 31 58 Z" fill="#F59E0B" stroke="#EA7A0C" strokeWidth="1.5" strokeLinejoin="round" /></g>
      <g className="mtg-leg l2"><path d="M35 46 L34 57" stroke="#EA7A0C" strokeWidth="3.2" strokeLinecap="round" /><path d="M29 58 Q34 55 39 58 Z" fill="#F59E0B" stroke="#EA7A0C" strokeWidth="1.5" strokeLinejoin="round" /></g>
      <path d="M10 33 L3 26 L8 38 Z" fill={m ? '#8B7355' : '#F5B700'} />
      <ellipse cx="29" cy="38" rx="21" ry="13" fill={`url(#${g}-body)`} />
      {m && <path d="M38 30 Q46 33 47 42 Q42 46 37 42 Z" fill="#8B5A3C" opacity="0.9" />}
      <ellipse cx="26" cy="37" rx="11" ry="7" fill={m ? '#9C8466' : '#F2A900'} transform="rotate(-12 26 37)" />
      {m && <ellipse cx="45" cy="29" rx="6.5" ry="2" fill="#fff" />}
      <circle cx="46" cy="21" r="10" fill={`url(#${g}-head)`} />
      <ellipse cx="57" cy="23.5" rx="6.5" ry="3.2" fill="#F59E0B" stroke="#EA7A0C" strokeWidth="1" />
      <circle cx="49" cy="18.5" r="2.4" fill="#1F2937" /><circle cx="49.8" cy="17.7" r="0.8" fill="#fff" />
    </svg>
  );
}

export function StopAndGo({ seed, onWin }: { seed: number; onWin: Win }) {
  const id = requiredAt(DELIVER, seed % DELIVER.length);
  const v = byId(id);
  const house = usePic('house.webp');
  const [light, setLight] = useState<Light>('red');
  const [x, setX] = useState(START_AT); /* front bumper, % along the road */
  const [step, setStep] = useState<Step>('start');
  const [nudge, setNudge] = useState(0); /* flashes the red lamp when GO is tapped on red */
  const [ducksGone, setDucksGone] = useState(false); /* true once the family has crossed: they never come back this round */
  /* the game's own state, kept in step with React state by the setters below (the animation frame reads it) */
  const st = useRef({ light: 'red' as Light, x: START_AT, step: 'start' as Step, ducksGone: false, crossing: false });
  const winRef = useRef(onWin);
  winRef.current = onWin;
  const timers = useRef<number[]>([]);
  const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
  const talk = (t: string) => { try { say(t); } catch { /* ignore */ } };
  const toStep = (s2: Step) => { st.current.step = s2; setStep(s2); };
  const toLight = (l: Light) => { st.current.light = l; setLight(l); };

  useEffect(() => {
    st.current = { light: 'red', x: START_AT, step: 'start', ducksGone: false, crossing: false };
    setLight('red'); setX(START_AT); setStep('start'); setDucksGone(false); setNudge(0);
    /* the light turns green by itself; only then is the child asked to tap GO */
    later(1200, () => { toLight('green'); toStep('ready'); sfx.pop(); talk(`Help the ${v.name} get home! Tap GO!`); });
    return () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  }, [seed, v.name]); // eslint-disable-line react-hooks/exhaustive-deps

  /* the vehicle has stopped at the line on red: the duck family walks across one by one (~4 s), then green again */
  const ducksCross = () => {
    st.current.crossing = true;
    toStep('crossing');
    later(700, () => talk('Quack quack! Thank you for stopping!'));
    later(CROSS_MS, () => {
      st.current.ducksGone = true; setDucksGone(true);
      toLight('green'); toStep('safe'); sfx.pop();
      talk('The ducks are safe. Tap GO!');
    });
  };

  const go = () => {
    const s = st.current;
    if (s.step === 'home' || s.step === 'driving') return;
    if (s.light !== 'green') {
      /* a vehicle never goes on red (or yellow) */
      talk(s.step === 'crossing' ? 'Wait! The ducks are still crossing.' : 'Red means stop!');
      sfx.bad(); setNudge((n) => n + 1); later(1100, () => setNudge(0));
      return;
    }
    sfx.pop();
    toStep('driving');
    talk('Green light! Go!');
    playVehicleSfx(id);
  };
  const stop = () => {
    const s = st.current;
    if (s.step === 'driving') { sfx.pop(); toStep('paused'); talk('Stop!'); return; }
    if (s.step === 'braking') { sfx.pop(); talk('Stop!'); }
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let stoppedFor = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = st.current;
      let nx = s.x;
      if (s.step === 'driving') {
        nx = s.x + 11 * dt;
        /* the ducks come to the kerb: the light goes yellow, then red, and the vehicle brakes by itself */
        if (!s.ducksGone && nx > DUCKS_AT && nx < CROSS_AT - 2) {
          toStep('braking'); toLight('yellow'); sfx.pop();
          talk('Oh! Ducks! Tap STOP!');
          later(900, () => toLight('red'));
        }
        if (nx >= HOME_AT) {
          nx = HOME_AT;
          toStep('home');
          winRef.current(`Home! Great driving, ${v.name}!`, id);
        }
      } else if (s.step === 'braking') {
        /* slow down smoothly and stop exactly at the line before the zebra crossing */
        const speed = Math.max(3, Math.min(11, 3 * (CROSS_AT - s.x)));
        nx = Math.min(CROSS_AT, s.x + speed * dt);
        if (nx >= CROSS_AT && s.light === 'red' && !s.crossing) {
          stoppedFor += dt;
          if (stoppedFor > 0.35) { stoppedFor = 0; ducksCross(); }
        }
      } else stoppedFor = 0;
      if (nx !== s.x) { st.current.x = nx; setX(nx); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [id, v.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const want: 'go' | 'stop' | null =
    step === 'ready' || step === 'paused' || step === 'safe' ? 'go' : step === 'braking' ? 'stop' : null;
  const [en, ja] = STEP_TEXT[step];
  return (
    <>
      <div className="vgm-prompt">
        <h2>🚦 Stop &amp; Go! Drive the {v.name} home</h2>
        <p lang="ja">{v.ja} を おうちまで うんてんしよう！</p>
      </div>
      <Road className="mtg-stopgo">
        <div className={`mtg-house${house ? ' has-pic' : ''}`} aria-hidden="true">
          {house ? <img src={house} alt="" draggable={false} /> : <span className="mtg-house-drawn">🏠</span>}
        </div>
        <div className="mtg-crossing" aria-hidden="true" />
        {!ducksGone && (
          <div
            data-testid="mtg-ducks"
            className={`mtg-ducks ${step === 'crossing' ? 'is-crossing' : step === 'braking' ? 'is-waiting' : 'is-pacing'}`}
            aria-hidden="true"
          >
            {DUCK_LINE.map((d, i) => (
              <span key={i} className={`mtg-duck is-${d.kind}`} style={{ '--i': i, '--x': d.x } as CSSProperties}>
                <DuckArt kind={d.kind} />
              </span>
            ))}
          </div>
        )}
        <div className={`mtg-mover${step === 'driving' || step === 'braking' ? ' is-going' : ''}`} style={{ left: `${x}%` }}>
          <VehicleArt id={id} size="thumb" acting={step === 'home'} />
        </div>
        <div
          data-testid="mtg-light"
          key={`light-${nudge}`}
          className={`mtg-light is-${light}${nudge ? ' is-nudge' : ''}`}
          role="img"
          aria-label={`Traffic light: ${light}`}
        >
          <span className="l-red" /><span className="l-yellow" /><span className="l-green" />
        </div>
      </Road>
      <p className={`mtg-hint is-${step}`} role="status" aria-live="polite" data-testid="mtg-hint">
        <b>{en}</b> <span lang="ja">{ja}</span>
      </p>
      <div className="mtg-pedals">
        <button type="button" data-testid="mtg-go" className={`mtg-pedal is-go${want === 'go' ? ' is-want' : ''}`} onClick={go}>
          <span aria-hidden="true">🟢</span> GO <small lang="ja">すすめ</small>
        </button>
        <button type="button" data-testid="mtg-stop" className={`mtg-pedal is-stop${want === 'stop' ? ' is-want' : ''}`} onClick={stop}>
          <span aria-hidden="true">🔴</span> STOP <small lang="ja">とまれ</small>
        </button>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 🕳️ Tunnel Guess */
/* three vehicles with very different sounds in every round */
export const TUNNEL_SETS: [VehicleId, VehicleId, VehicleId][] = [
  ['police-car', 'train', 'garbage-truck'],
  ['ambulance', 'monster-truck', 'crane'],
  ['fire-truck', 'school-bus', 'helicopter'],
  ['train', 'tow-truck', 'ambulance'],
  ['garbage-truck', 'police-car', 'rocket'],
  ['school-bus', 'excavator', 'fire-truck'],
  ['tow-truck', 'police-car', 'monster-truck'],
  ['helicopter', 'ambulance', 'dump-truck'],
];

export function TunnelGuess({ seed, onWin }: { seed: number; onWin: Win }) {
  const set = requiredAt(TUNNEL_SETS, seed % TUNNEL_SETS.length);
  const hidden = set[0];
  const choices = [0, 1, 2].map((k) => byId(requiredAt(set, (k + seed * 2) % 3)));
  const tunnel = usePic('tunnel.webp');
  const [out, setOut] = useState(false);
  const [bad, setBad] = useState<VehicleId | null>(null);

  const listen = () => {
    if (out) return;
    playVehicleSfx(hidden);
  };
  useEffect(() => {
    setOut(false);
    setBad(null);
    const t1 = window.setTimeout(() => { try { say('Who is in the tunnel? Listen!'); } catch { /* ignore */ } }, 300);
    const t2 = window.setTimeout(() => playVehicleSfx(hidden), 2200);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [seed, hidden]);

  const pick = (c: VehicleSpec) => {
    if (out) return;
    if (c.id === hidden) {
      setOut(true);
      onWin(`Yes! It's the ${c.name}!`, c.id);
    } else {
      setBad(c.id);
      sfx.bad();
      try { say('Hmm, listen again!'); } catch { /* ignore */ }
      window.setTimeout(() => playVehicleSfx(hidden), 1100);
    }
  };

  return (
    <>
      <div className="vgm-prompt">
        <h2>🕳️ Who is in the tunnel? Listen!</h2>
        <p lang="ja">トンネルの なかに いるのは だれ？ きいてみよう！</p>
      </div>
      <Road className="mtg-tunnel">
        <div className={`mtg-tunnel-hill${tunnel ? ' has-pic' : ''}`} aria-hidden="true">
          {tunnel ? <img src={tunnel} alt="" draggable={false} /> : <span className="mtg-tunnel-drawn"><span className="mtg-arch" /></span>}
        </div>
        {!out && <span className="mtg-notes" aria-hidden="true">🎵</span>}
        {out && (
          <div className="mtg-mover is-out" aria-hidden="true">
            <VehicleArt id={hidden} size="thumb" acting />
          </div>
        )}
        <button type="button" className="mtg-listen u-btn" data-testid="mtg-listen" onClick={listen}>🔊 Listen again</button>
      </Road>
      <div className="vgm-choices">
        {choices.map((c) => (
          <button
            key={c.id}
            type="button"
            data-testid={`vgm-choice-${c.id}`}
            className={`vgm-choice${bad === c.id ? ' is-bad' : ''}${out && c.id === hidden ? ' is-win' : ''}`}
            onClick={() => pick(c)}
          >
            <VehicleArt id={c.id} size="thumb" acting={out && c.id === hidden} />
            <b>{c.name}</b>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 🫧 Car Wash */
/* Dec 5 2026: a muddy truck drives in; tap (or rub) each mud spot to scrub it off with bubbles, counting out loud
   "One! Two! Three!…" — English numbers with every scrub. All clean: it sparkles, honks and drives off. */
export const WASH: VehicleId[] = ['monster-truck', 'dump-truck', 'garbage-truck', 'school-bus', 'fire-truck', 'tow-truck', 'police-car', 'excavator', 'ambulance', 'bulldozer'];
export const NUM_WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
/* how many mud spots: shuffled so the same number never comes twice in a row */
export const MUD_COUNTS = [4, 2, 5, 3, 6, 2, 4, 3, 5, 2, 6, 3, 4, 5, 3, 6];

export function CarWash({ seed, onWin }: { seed: number; onWin: Win }) {
  const id = requiredAt(WASH, seed % WASH.length);
  const v = byId(id);
  const n = requiredAt(MUD_COUNTS, seed % MUD_COUNTS.length);
  /* spots spread over the truck's body (seeded, so a round looks the same until it is won) */
  const spots = Array.from({ length: n }, (_, i) => {
    const a = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    const r = a - Math.floor(a);
    const col = i % 3;
    return { left: 28 + col * 21 + r * 7, top: 36 + Math.floor(i / 3) * 24 + ((r * 100) % 8), size: 22 + (r * 100 % 10) }; /* on the truck's body */
  });
  const [clean, setClean] = useState<number[]>([]);
  const [down, setDown] = useState(false);
  const done = clean.length >= n;
  const winRef = useRef(onWin);
  winRef.current = onWin;

  useEffect(() => {
    setClean([]);
    const t = window.setTimeout(() => { try { say(`Oh no! The ${v.name} is muddy! Let's wash it!`); } catch { /* ignore */ } }, 300);
    return () => window.clearTimeout(t);
  }, [seed, v.name]);

  const scrub = (i: number) => {
    if (clean.includes(i) || done) return;
    const next = [...clean, i];
    setClean(next);
    sfx.pop();
    try { say(requiredAt(NUM_WORDS, next.length - 1) + '!'); } catch { /* ignore */ }
    if (next.length >= n) {
      window.setTimeout(() => winRef.current(`Squeaky clean ${v.name}!`, id), 700);
    }
  };

  return (
    <>
      <div className="vgm-prompt">
        <h2>🫧 Car Wash! Scrub the mud and count!</h2>
        <p lang="ja">どろを タップして あらおう！ かぞえてね</p>
      </div>
      <div
        className={`mtg-wash${done ? ' is-clean' : ''}`}
        onPointerDown={() => setDown(true)}
        onPointerUp={() => setDown(false)}
        onPointerLeave={() => setDown(false)}
      >
        <div className="mtg-wash-truck">
          <VehicleArt id={id} acting={done} />
          {spots.map((p, i) => (
            <button
              key={i + '-' + seed}
              type="button"
              data-testid={`mtg-mud-${i}`}
              className={`mtg-mud${clean.includes(i) ? ' is-clean' : ''}`}
              style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size * 2, height: p.size * 1.6 }}
              onClick={() => scrub(i)}
              onPointerEnter={() => { if (down) scrub(i); }}
              aria-label={`Mud spot ${i + 1}`}
              disabled={clean.includes(i)}
            >
              {clean.includes(i) && <span className="mtg-bubbles" aria-hidden="true">🫧</span>}
            </button>
          ))}
        </div>
        {done && <span className="mtg-sparkle" aria-hidden="true">✨</span>}
      </div>
      <p className="mtg-hint" role="status" aria-live="polite">
        <b>{done ? `Squeaky clean! ${n} spots!` : `${clean.length} / ${n}`}</b>
      </p>
    </>
  );
}
