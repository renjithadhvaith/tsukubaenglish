/* 🛣️ Moving-truck games for 🧩 Truck Play (Dec 5 2026) — for ages 2–4, no timers, no losing.
   🛣️ Catch the Truck: vehicles drive along the road; tap the one Tsunagi asks for (a wrong one just says its name).
   🚦 Stop & Go: tap the traffic light; green = go, red = stop. Stop for the ducks, then bring the truck home.
   🕳️ Tunnel Guess: someone is in the tunnel — listen to the sound and pick who it is; it drives out to say hi.
   Scenery: clay pictures from scripts/colab/Truck_Town_Studio.ipynb (public/tsunagi/vehicles/town/*.webp) when
   present; a simple drawn road, tunnel and house otherwise. */
import { useEffect, useRef, useState } from 'react';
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
const CATCH_SETS: [VehicleId, VehicleId, VehicleId][] = [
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
const DELIVER: VehicleId[] = ['dump-truck', 'school-bus', 'garbage-truck', 'fire-truck', 'tow-truck', 'police-car', 'ambulance', 'monster-truck'];
type Light = 'red' | 'yellow' | 'green';

export function StopAndGo({ seed, onWin }: { seed: number; onWin: Win }) {
  const id = requiredAt(DELIVER, seed % DELIVER.length);
  const v = byId(id);
  const house = usePic('house.webp');
  const [light, setLight] = useState<Light>('red');
  const [x, setX] = useState(0); /* 0 … 100: how far along the road */
  const [ducks, setDucks] = useState<'none' | 'waiting' | 'crossing' | 'gone'>('none');
  const [done, setDone] = useState(false);
  const st = useRef({ light, x, ducks, done, braked: false });
  st.current = { ...st.current, light, x, ducks, done: st.current.done || done };
  const winRef = useRef(onWin);
  winRef.current = onWin;

  useEffect(() => {
    setLight('red'); setX(0); setDucks('none'); setDone(false); st.current.braked = false; st.current.done = false;
    const t = window.setTimeout(() => { try { say(`Help the ${v.name} get home! Green means go!`); } catch { /* ignore */ } }, 300);
    return () => window.clearTimeout(t);
  }, [seed, v.name]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = st.current;
      if (!s.done) {
        /* the ducks walk out when the truck is about a third of the way */
        if (s.ducks === 'none' && s.x > 22) {
          setDucks('waiting');
          sfx.pop();
          try { say('Oh! Ducks! Tap red to stop!'); } catch { /* ignore */ }
        }
        const speed = s.light === 'green' ? 13 : s.light === 'yellow' ? 6 : 0;
        let nx = s.x + speed * dt;
        /* never run into the ducks: brake gently just before the crossing */
        if ((s.ducks === 'waiting' || s.ducks === 'crossing') && nx > 40) {
          nx = Math.min(nx, 40);
          if (s.light !== 'red' && !s.braked) {
            st.current.braked = true;
            try { say('Stop! Red means stop!'); } catch { /* ignore */ }
          }
        }
        if (nx !== s.x) setX(nx);
        if (nx >= 92) {
          st.current.done = true;
          setDone(true);
          winRef.current(`Home! Great driving, ${v.name}!`, id);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [id, v.name]);

  /* the ducks cross once the truck has stopped (red), then waddle off */
  useEffect(() => {
    if (ducks === 'waiting' && light === 'red') {
      setDucks('crossing');
      try { say('Quack quack! Thank you for stopping!'); } catch { /* ignore */ }
      const t = window.setTimeout(() => {
        setDucks('gone');
        try { say('The ducks are safe. Green means go!'); } catch { /* ignore */ }
      }, 3200);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [ducks, light]);

  const tapLight = () => {
    if (done) return;
    sfx.pop();
    if (light === 'red') {
      setLight('green');
      try { say('Go!'); } catch { /* ignore */ }
    } else {
      setLight('yellow');
      try { say('Slow down… stop!'); } catch { /* ignore */ }
      window.setTimeout(() => setLight((l) => (l === 'yellow' ? 'red' : l)), 900);
    }
  };

  return (
    <>
      <div className="vgm-prompt">
        <h2>🚦 Stop &amp; Go! Drive the {v.name} home</h2>
        <p lang="ja">しんごうを タップ！ あお＝すすめ、あか＝とまれ</p>
      </div>
      <Road className="mtg-stopgo">
        <div className={`mtg-house${house ? ' has-pic' : ''}`} aria-hidden="true">
          {house ? <img src={house} alt="" draggable={false} /> : <span className="mtg-house-drawn">🏠</span>}
        </div>
        <div className="mtg-crossing" aria-hidden="true" />
        {(ducks === 'waiting' || ducks === 'crossing') && (
          <div className={`mtg-ducks${ducks === 'crossing' ? ' is-crossing' : ''}`} aria-hidden="true">
            <span>🦆</span><span>🐥</span><span>🐥</span>
          </div>
        )}
        <div className={`mtg-mover${light === 'green' ? ' is-going' : ''}`} style={{ left: `${x}%` }}>
          <VehicleArt id={id} size="thumb" acting={done} />
        </div>
        <button
          type="button"
          data-testid="mtg-light"
          className={`mtg-light is-${light}`}
          onClick={tapLight}
          aria-label={`Traffic light: ${light}. Tap to change`}
        >
          <span className="l-red" /><span className="l-yellow" /><span className="l-green" />
        </button>
      </Road>
    </>
  );
}

/* ---------------------------------------------------------------- 🕳️ Tunnel Guess */
/* three vehicles with very different sounds in every round */
const TUNNEL_SETS: [VehicleId, VehicleId, VehicleId][] = [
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
