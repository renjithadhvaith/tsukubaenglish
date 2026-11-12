/* 🎼 Music for 🏮 Tsunagi and the Legend of Ibaraki-dōji — second band (12 Nov 2026).
   The first band was thin: buzzy saw-wave "koto", a test-tone flute and no room around them. This one is a
   real little ensemble, still made entirely in code (nothing downloaded, every note our own):

   - 🎸 koto: a TRUE plucked string (Karplus–Strong). Each pitch is "plucked" once into a tiny buffer the first
     time it is needed and then simply replayed, so it costs an old tablet almost nothing.
   - 🎵 shinobue / shakuhachi: a breathy flute that slides up into each note and only starts to vibrate after
     it has settled, the way a player does it.
   - 🌫️ shō: a soft organ-like chord underneath, so the forest has air and harmony instead of silence.
   - 🥁 taiko (don / ka), 🪵 tsuzumi "pon" for Tsunagi's footsteps, 🔔 kane bell.
   - 🏯 one shared hall (a reverb made from decaying noise) that every instrument sits in.

   The tune is an 8-bar melody in the bright yō scale (D E G A B). In "suspense" the very same tune is played
   in the darker in scale (G → F, B → B♭), so the class hears the forest change around a melody it knows.
   setTension(0 … 1) lifts the tempo (84 → 100) and brings in more drums as Tsunagi gets near the gate.

   Same public API as before (games/ibarakiforest.tsx does not change how it calls the band). The volume here
   is this game's own (🎵 Music in the teacher row); it never touches the app's 🔊 sound-effects volume. */
import { sharedAudio } from "../lib/voicepack";

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/* ---------- the tune ----------
   [midi note (0 = rest), length in 16ths] per bar; 8 bars, 16 sixteenths each. Written in yō on D. */
const TUNE: [number, number][][] = [
  [[69, 6], [71, 2], [74, 8]],
  [[76, 4], [74, 4], [71, 8]],
  [[69, 6], [67, 2], [69, 4], [71, 4]],
  [[64, 12], [0, 4]],
  [[67, 4], [69, 4], [71, 4], [74, 4]],
  [[76, 6], [79, 2], [76, 4], [74, 4]],
  [[71, 6], [69, 2], [67, 4], [64, 4]],
  [[62, 12], [0, 4]],
];
/* the koto's chord for each bar (low → high) */
const CHORDS: number[][] = [
  [50, 57, 62, 64],
  [52, 59, 64, 67],
  [43, 50, 55, 57],
  [45, 52, 57, 59],
  [43, 50, 55, 59],
  [52, 59, 64, 67],
  [45, 52, 57, 64],
  [50, 57, 62, 69],
];
/* which of the 4 chord notes the koto plucks on each 16th (-1 = nothing): a gentle rolling pattern */
const ROLL = [0, -1, -1, 1, -1, -1, 2, -1, 3, -1, 2, -1, 1, -1, 2, -1];

/* the festival tune for the escape, 4 bars of 16ths in yō, one octave up */
const MATSURI = [
  74, 74, 76, 79, 76, 74, 71, 74, 69, 0, 71, 0, 74, 76, 79, 0,
  81, 79, 76, 74, 76, 74, 71, 69, 71, 0, 74, 0, 74, 0, 0, 0,
  74, 74, 76, 79, 81, 79, 76, 79, 81, 0, 83, 0, 81, 79, 76, 0,
  79, 76, 74, 71, 74, 76, 79, 76, 74, 0, 0, 0, 86, 0, 0, 0,
];

/** yō → in: the same melody, darker (G → F, B → B♭) */
const darken = (m: number) => {
  const pc = ((m % 12) + 12) % 12;
  if (pc === 7) return m - 2;
  if (pc === 11) return m - 1;
  return m;
};

export type IbMood = "forest" | "suspense" | "chase";

export type IbBand = {
  /** start the walking music (does nothing if it is already playing) */
  play: (mood?: IbMood) => void;
  /** everything stops at once — the silence before Ibaraki jumps */
  hush: () => void;
  /** stop and forget; call when the game closes */
  stop: () => void;
  setMood: (m: IbMood) => void;
  /** 0 … 1, how near the gate the class is: the drums grow and the tempo lifts a little */
  setTension: (t: number) => void;
  /** 0 … 1, the teacher's 🎵 Music slider */
  setVolume: (v: number) => void;
  volume: () => number;
  /** a bright koto run and a bell: one safe card */
  safe: () => void;
  /** the huge taiko hit: Ibaraki jumps out */
  oni: () => void;
  /** the funny little ending after the capture */
  capture: () => void;
  /** 👹 Ibaraki-dōji's big, deep demon laugh: "HA HA HA HAAA!" */
  laugh: () => void;
  /** the festival finish when the class reaches the gate */
  escape: () => void;
  playing: () => boolean;
};

export function createIbarakiBand(): IbBand {
  let a: AudioContext | null = null;
  let master: GainNode | null = null;
  let hall: GainNode | null = null; /* the send into the reverb */
  let noiseBuf: AudioBuffer | null = null;
  const strings = new Map<number, AudioBuffer>();
  let vol = 0.55;
  let mood: IbMood = "forest";
  let tension = 0;
  let on = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let step = 0;
  let next = 0;

  const bpm = () => (mood === "chase" ? 152 : 84 + Math.round(tension * 16));
  const sixteenth = () => 60 / bpm() / 4;
  const LEVEL = 0.62; /* master level for vol = 1 */

  /* ---------- the room ---------- */
  const makeHall = (c: AudioContext): ConvolverNode | null => {
    try {
      const len = Math.floor(c.sampleRate * 2.4);
      const ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45; /* a darker, wooden room rather than a tiled one */
          d[i] = lp * Math.pow(1 - t, 2.6) * (i < c.sampleRate * 0.012 ? i / (c.sampleRate * 0.012) : 1);
        }
      }
      const cv = c.createConvolver();
      cv.buffer = ir;
      return cv;
    } catch {
      return null;
    }
  };

  const ctx = (): AudioContext | null => {
    if (a) return a;
    a = sharedAudio();
    if (!a) return null;
    try {
      const lim = a.createDynamicsCompressor();
      lim.threshold.value = -12;
      lim.knee.value = 6;
      lim.ratio.value = 10;
      lim.attack.value = 0.003;
      lim.release.value = 0.18;
      master = a.createGain();
      master.gain.value = vol * LEVEL;
      master.connect(lim);
      lim.connect(a.destination);
      const cv = makeHall(a);
      if (cv) {
        hall = a.createGain();
        hall.gain.value = 1;
        const wet = a.createGain();
        wet.gain.value = 0.32;
        hall.connect(cv);
        cv.connect(wet);
        wet.connect(master);
      }
      noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 1.2), a.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch {
      /* a very old browser: the game runs, just without music */
    }
    return a;
  };

  /** the moment to write a one-off sound onto the audio clock. hush() leaves the band turned right down,
      so this also brings the volume back up — otherwise the drum hit after the silence would be silent. */
  const now = (): number | null => {
    const c = ctx();
    if (!c) return null;
    try {
      if (c.state !== "running") void c.resume();
    } catch {
      /* needs a tap first */
    }
    const t = c.currentTime + 0.02;
    if (master) {
      try {
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(Math.max(0.0002, vol * LEVEL), t);
      } catch {
        /* ignore */
      }
    }
    return t;
  };

  /* ---------- routing helpers ---------- */
  /** a voice's own gain → (pan) → master, plus a share sent into the hall */
  const out = (wet: number, pan = 0): GainNode | null => {
    if (!a || !master) return null;
    const g = a.createGain();
    let tail: AudioNode = g;
    try {
      if (pan && a.createStereoPanner) {
        const p = a.createStereoPanner();
        p.pan.value = pan;
        g.connect(p);
        tail = p;
      }
    } catch {
      /* no panner: centre */
    }
    tail.connect(master);
    if (hall && wet > 0) {
      const s = a.createGain();
      s.gain.value = wet;
      tail.connect(s);
      s.connect(hall);
    }
    return g;
  };
  const decay = (g: GainNode, t: number, peak: number, dur: number, attack = 0.004) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  };
  const noise = (t: number, dur: number, peak: number, type: BiquadFilterType, freq: number, q = 0.8, wet = 0.15, pan = 0) => {
    if (!a || !noiseBuf) return;
    const g = out(wet, pan);
    if (!g) return;
    decay(g, t, peak, dur, 0.002);
    const s = a.createBufferSource();
    s.buffer = noiseBuf;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    s.connect(f);
    f.connect(g);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  };

  /* ---------- 🎸 koto: a real plucked string ---------- */
  const string = (m: number): AudioBuffer | null => {
    if (!a) return null;
    const have = strings.get(m);
    if (have) return have;
    try {
      const sr = a.sampleRate;
      const f = midi(m);
      const len = Math.floor(sr * (m < 55 ? 2.6 : 2));
      const buf = a.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      const N = Math.max(2, Math.round(sr / f));
      /* the pluck: a burst of noise, softened a little so it sounds like a nail on silk, not a wire */
      let prev = 0;
      for (let i = 0; i < N && i < len; i++) {
        const r = Math.random() * 2 - 1;
        prev = prev * 0.35 + r * 0.65;
        d[i] = prev;
      }
      /* how fast the string rings out: low strings ring longer */
      const ring = Math.pow(0.001, 1 / (sr * (m < 55 ? 2.2 : m < 67 ? 1.5 : 1.0) / N));
      for (let i = N; i < len; i++) {
        const x = d[i - N] ?? 0;
        const y = d[i - N + 1] ?? 0;
        d[i] = ring * 0.5 * (x + y);
      }
      /* normalise so every pitch is equally loud */
      let peak = 0;
      for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i] ?? 0));
      if (peak > 0) for (let i = 0; i < len; i++) d[i] = (d[i] ?? 0) / peak;
      strings.set(m, buf);
      return buf;
    } catch {
      return null;
    }
  };
  const koto = (t: number, m: number, peak = 0.22, pan = 0, wet = 0.35) => {
    if (!a) return;
    const buf = string(m);
    if (!buf) return;
    const g = out(wet, pan);
    if (!g) return;
    g.gain.setValueAtTime(peak, t);
    const s = a.createBufferSource();
    s.buffer = buf;
    const tone = a.createBiquadFilter(); /* a wooden body: take the edge off the very top */
    tone.type = "lowpass";
    tone.frequency.value = 3400;
    s.connect(tone);
    tone.connect(g);
    s.start(t);
    s.stop(t + buf.duration);
  };

  /* ---------- 🎵 flute ---------- */
  const flute = (t: number, m: number, dur: number, peak = 0.13, bend = true) => {
    if (!a) return;
    const g = out(0.5, 0.12);
    if (!g) return;
    const p = Math.max(0.0002, peak);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(p, t + Math.min(0.09, dur * 0.3)); /* breath first, then the note */
    g.gain.setValueAtTime(p, t + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
    const f = midi(m);
    const o = a.createOscillator();
    o.type = "sine";
    /* the player slides up into the note (meri → kari) */
    o.frequency.setValueAtTime(bend ? f * 0.965 : f, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.09);
    /* vibrato that only starts once the note has settled */
    const lfo = a.createOscillator();
    const lg = a.createGain();
    lfo.frequency.value = 5.4;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(0, t + Math.min(0.35, dur * 0.4));
    lg.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.75, dur * 0.85));
    lfo.connect(lg);
    lg.connect(o.frequency);
    /* a little reed: a soft 2nd and 3rd harmonic */
    const h = a.createOscillator();
    h.type = "triangle";
    h.frequency.setValueAtTime(f * 2, t);
    const hg = a.createGain();
    hg.gain.value = 0.09;
    h.connect(hg);
    hg.connect(g);
    o.connect(g);
    [o, h, lfo].forEach((x) => {
      x.start(t);
      x.stop(t + dur + 0.12);
    });
    /* the breath in it */
    noise(t, Math.min(0.32, dur), p * 0.22, "bandpass", f * 2, 2.2, 0.3, 0.12);
  };

  /* ---------- 🌫️ shō: the soft chord underneath ---------- */
  const sho = (t: number, notes: number[], dur: number, peak = 0.035) => {
    if (!a) return;
    const g = out(0.6, -0.1);
    if (!g) return;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + Math.min(1.2, dur * 0.4));
    g.gain.setValueAtTime(peak, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4);
    const lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1800;
    lp.connect(g);
    notes.forEach((m, k) => {
      if (!a) return;
      const o = a.createOscillator();
      o.type = "triangle";
      o.frequency.value = midi(m) * (1 + (k % 2 ? 0.0015 : -0.0015)); /* a slow, gentle beating */
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 0.5);
    });
  };

  /* ---------- 🥁 drums and bell ---------- */
  const don = (t: number, big = 1) => {
    if (!a) return;
    const g = out(0.45);
    if (!g) return;
    decay(g, t, 0.55 * big, 0.75 + big * 0.2, 0.003);
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(big > 1.3 ? 92 : 112, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.5);
    o.connect(g);
    o.start(t);
    o.stop(t + 1.2);
    noise(t, 0.12, 0.25 * big, "lowpass", 380, 0.7, 0.3); /* the stick on the skin */
  };
  const ka = (t: number, peak = 0.12, pan = 0.25) => {
    noise(t, 0.04, peak, "bandpass", 1900, 3, 0.2, pan); /* the rim */
  };
  /** 🪵 tsuzumi "pon": a round little shoulder-drum note — Tsunagi's footsteps */
  const pon = (t: number, peak = 0.12, hi = false) => {
    if (!a) return;
    const g = out(0.35, -0.2);
    if (!g) return;
    decay(g, t, peak, 0.28, 0.002);
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(hi ? 520 : 400, t);
    o.frequency.exponentialRampToValueAtTime(hi ? 380 : 290, t + 0.2);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.32);
  };
  const kane = (t: number, m = 86, peak = 0.09) => {
    if (!a) return;
    for (const [mul, lvl, dur] of [
      [1, 1, 1.4],
      [2.76, 0.45, 0.9],
      [5.4, 0.2, 0.5],
    ] as [number, number, number][]) {
      const g = out(0.5, 0.3);
      if (!g) continue;
      decay(g, t, peak * lvl, dur, 0.002);
      const o = a.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(Math.min(11000, midi(m) * mul), t);
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  };

  /* ---------- the song, one 16th at a time ---------- */
  const pitch = (m: number) => (mood === "suspense" ? darken(m) : m);
  /** where each bar's notes start: [16th, midi, length] */
  const starts = TUNE.map((bar) => {
    const list: [number, number, number][] = [];
    let at = 0;
    for (const [m, len] of bar) {
      if (m) list.push([at, m, len]);
      at += len;
    }
    return list;
  });

  /* 🏃 the chase round the tree: a quick, cheeky in-scale run (tag, not terror) */
  const CHASE_KOTO = [50, 53, 57, 58, 57, 53, 52, 53];
  const CHASE_FLUTE = [74, 0, 77, 0, 76, 74, 0, 0, 81, 0, 77, 0, 76, 0, 74, 0];
  const chaseStep = (s: number, t: number) => {
    const i = s % 16;
    const six = sixteenth();
    if (i % 2 === 0) koto(t, CHASE_KOTO[(i / 2) % 8] ?? 50, i % 8 === 0 ? 0.22 : 0.14, (i % 4) - 1.5 > 0 ? 0.25 : -0.25, 0.25);
    if (i === 0 || i === 8) don(t, 0.7);
    if (i === 6 || i === 14) don(t, 0.45);
    if (i % 4 === 2) ka(t, 0.09);
    const f = CHASE_FLUTE[i] ?? 0;
    if (f && Math.floor(s / 16) % 2 === 1) flute(t, f, six * 1.6, 0.11, false);
    if (i === 0 && Math.floor(s / 16) % 4 === 3) kane(t, 86, 0.05);
  };

  const play = (s: number, t: number) => {
    if (mood === "chase") {
      chaseStep(s, t);
      return;
    }
    const bar = Math.floor(s / 16) % 8;
    const i = s % 16;
    const six = sixteenth();
    const dark = mood === "suspense";
    const chord = CHORDS[bar] ?? CHORDS[0] ?? [50, 57, 62, 64];

    /* 🌫️ a soft chord at the start of every bar */
    if (i === 0) sho(t, chord.slice(1).map((m) => pitch(m) + 12), six * 16, dark ? 0.04 : 0.032);

    /* 🎸 the rolling koto */
    const k = ROLL[i] ?? -1;
    if (k >= 0) {
      const m = chord[k];
      if (m !== undefined) koto(t, pitch(m), k === 0 ? 0.26 : 0.15, k === 0 ? -0.25 : (k - 1.5) * 0.3);
    }
    /* near the gate in the dark forest: a nervous koto tremolo on the root */
    if (dark && tension > 0.5 && i % 2 === 1) koto(t, pitch((chord[0] ?? 50) + 12), 0.05 + tension * 0.04, -0.3, 0.2);

    /* 🎵 the tune — every second time round the flute rests for 4 bars and the koto sings it instead */
    const round = Math.floor(s / 128) % 2;
    for (const [at, m, len] of starts[bar] ?? []) {
      if (at !== i) continue;
      if (round === 0 || bar >= 4) flute(t, pitch(m), six * len * 0.94, dark ? 0.11 : 0.13);
      else koto(t, pitch(m) + 12, 0.2, 0.15, 0.45);
    }

    /* 🪵 Tsunagi's footsteps: a soft pon on every beat, brighter on the off-beat */
    if (i === 0 || i === 8) pon(t, 0.07, false);
    if (i === 4 || i === 12) pon(t, 0.045, true);

    /* 🥁 the heartbeat. Far away in the forest; louder and busier the nearer the gate. */
    if (i === 0) don(t, dark ? 0.55 : 0.32);
    if (tension > 0.25 && i === 10) don(t, 0.25 + tension * 0.3);
    if (tension > 0.5 && (i === 6 || i === 14)) ka(t, 0.05 + tension * 0.06);
    if (tension > 0.75 && (i === 3 || i === 11)) ka(t, 0.05, -0.25);
    /* the end of the 8-bar tune: a bell */
    if (bar === 7 && i === 0) kane(t, dark ? 85 : 86, 0.06);
  };

  const tick = () => {
    if (!on || !a) return;
    const ahead = 0.2;
    while (next < a.currentTime + ahead) {
      play(step, next);
      next += sixteenth();
      step++;
    }
    timer = setTimeout(tick, 30);
  };
  const silence = () => {
    on = false;
    if (timer) clearTimeout(timer);
    timer = null;
  };
  /** pluck every string once in the background, so the first bar has no hiccup */
  const warm = () => {
    const all = new Set<number>();
    CHORDS.flat().forEach((m) => {
      all.add(m);
      all.add(darken(m));
      all.add(m + 12);
    });
    TUNE.flat().forEach(([m]) => {
      if (m) {
        all.add(m + 12);
        all.add(darken(m) + 12);
        all.add(m);
      }
    });
    [...all].forEach((m) => string(m));
  };

  /** 👹 one deep, rough "HA": a growling voice (saw + sub-octave, roughened) through the formants of an open "ah" */
  const ha = (t: number, f0: number, dur: number, peak: number) => {
    if (!a) return;
    const g = out(0.5, 0.05);
    if (!g) return;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.025);
    g.gain.setValueAtTime(peak, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    /* the mouth: two "ah" formants and a little air on top */
    const f1 = a.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = 700;
    f1.Q.value = 4;
    const f2 = a.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.value = 1150;
    f2.Q.value = 5;
    const f2g = a.createGain();
    f2g.gain.value = 0.6;
    const body = a.createBiquadFilter(); /* the big chest */
    body.type = "lowpass";
    body.frequency.value = 420;
    const bg = a.createGain();
    bg.gain.value = 0.55;
    f1.connect(g);
    f2.connect(f2g);
    f2g.connect(g);
    body.connect(bg);
    bg.connect(g);
    /* the throat: rough, so it growls (a fast wobble in the pitch and a soft distortion) */
    const rough = a.createWaveShaper();
    const curve = new Float32Array(256);
    for (let k = 0; k < 256; k++) {
      const x = (k / 255) * 2 - 1;
      curve[k] = Math.tanh(x * 3);
    }
    rough.curve = curve;
    rough.connect(f1);
    rough.connect(f2);
    rough.connect(body);
    const pre = a.createGain();
    pre.gain.value = 0.7;
    pre.connect(rough);
    const wob = a.createOscillator();
    const wg = a.createGain();
    wob.frequency.value = 31;
    wg.gain.value = f0 * 0.06;
    wob.connect(wg);
    for (const [type, mul, lvl] of [
      ["sawtooth", 1, 1],
      ["square", 0.5, 0.6],
    ] as [OscillatorType, number, number][]) {
      const o = a.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f0 * mul * 1.08, t);
      o.frequency.exponentialRampToValueAtTime(f0 * mul * 0.86, t + dur);
      wg.connect(o.frequency);
      const og = a.createGain();
      og.gain.value = lvl;
      o.connect(og);
      og.connect(pre);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
    wob.start(t);
    wob.stop(t + dur + 0.05);
    /* the "H": a breath before the voice */
    noise(Math.max(0, t - 0.03), 0.07, peak * 0.5, "bandpass", 1400, 1.2, 0.4, 0.05);
  };

  return {
    play(m) {
      const c = ctx();
      if (m) mood = m;
      if (!c || on) return;
      try {
        if (c.state !== "running") void c.resume();
      } catch {
        /* needs a tap first */
      }
      warm();
      if (master) {
        master.gain.cancelScheduledValues(c.currentTime);
        master.gain.setValueAtTime(vol * LEVEL, c.currentTime);
      }
      on = true;
      step = 0;
      next = c.currentTime + 0.12;
      if (timer) clearTimeout(timer);
      tick();
    },
    hush() {
      silence();
      if (a && master) {
        try {
          master.gain.cancelScheduledValues(a.currentTime);
          master.gain.setTargetAtTime(0.0001, a.currentTime, 0.03);
        } catch {
          /* ignore */
        }
      }
    },
    stop() {
      silence();
      mood = "forest";
      tension = 0;
      if (a && master) {
        try {
          master.gain.cancelScheduledValues(a.currentTime);
          master.gain.setTargetAtTime(0.0001, a.currentTime, 0.08);
        } catch {
          /* ignore */
        }
      }
    },
    setMood(m) {
      mood = m;
    },
    setTension(t) {
      tension = Math.max(0, Math.min(1, t));
    },
    setVolume(v) {
      vol = Math.max(0, Math.min(1, v));
      if (a && master) {
        try {
          master.gain.setTargetAtTime(on ? vol * LEVEL : 0.0001, a.currentTime, 0.03);
        } catch {
          /* ignore */
        }
      }
    },
    volume: () => vol,
    safe() {
      const t = now();
      if (t === null) return;
      /* a bright koto glissando up the scale, a pon and a bell: "one step nearer!" */
      [62, 64, 67, 69, 71, 74].forEach((m, k) => koto(t + k * 0.055, pitch(m) + 12, 0.17, -0.4 + k * 0.16, 0.4));
      pon(t, 0.12, true);
      kane(t + 0.34, 91, 0.075);
    },
    oni() {
      const t = now();
      if (t === null) return;
      don(t, 1.7);
      don(t + 0.025, 1.3);
      noise(t, 0.7, 0.28, "highpass", 2200, 0.7, 0.5); /* the crash of the leaves */
      /* a low, wrong koto cluster and a shriek of a flute sliding up */
      [38, 39, 45].forEach((m) => koto(t + 0.01, m, 0.3, -0.2, 0.5));
      if (a) {
        const g = out(0.55, 0.2);
        if (g) {
          decay(g, t + 0.05, 0.13, 0.9, 0.04);
          const o = a.createOscillator();
          o.type = "sine";
          o.frequency.setValueAtTime(midi(72), t + 0.05);
          o.frequency.exponentialRampToValueAtTime(midi(84), t + 0.45);
          o.connect(g);
          o.start(t + 0.05);
          o.stop(t + 1);
        }
      }
    },
    capture() {
      const t = now();
      if (t === null) return;
      /* a funny shrug: the flute slides all the way down, two wood blocks, then a cheeky little turn */
      if (a) {
        const g = out(0.4, 0.1);
        if (g) {
          decay(g, t, 0.15, 0.8, 0.02);
          const o = a.createOscillator();
          o.type = "sine";
          o.frequency.setValueAtTime(midi(77), t);
          o.frequency.exponentialRampToValueAtTime(midi(58), t + 0.75);
          o.connect(g);
          o.start(t);
          o.stop(t + 0.85);
        }
      }
      ka(t + 0.82, 0.16, -0.3);
      ka(t + 0.98, 0.16, 0.3);
      [65, 64, 62, 57].forEach((m, k) => koto(t + 1.15 + k * 0.15, m, 0.2, -0.3 + k * 0.2));
      pon(t + 1.8, 0.1, false);
      kane(t + 1.82, 74, 0.06);
    },
    escape() {
      const t = now();
      if (t === null) return;
      const six = 60 / 138 / 4;
      const steps = MATSURI.length;
      for (let s = 0; s < steps; s++) {
        const at = t + s * six;
        /* don-don ka-ka: the festival drum */
        if (s % 8 === 0 || s % 8 === 3) don(at, s % 16 === 0 ? 1.1 : 0.7);
        if (s % 4 === 2) ka(at, 0.11, 0.25);
        if (s % 2 === 1) ka(at, 0.05, -0.25);
        if (s % 8 === 4) kane(at, 86, 0.07);
        const m = MATSURI[s];
        if (m) flute(at, m, six * 1.9, 0.14, false);
        if (s % 4 === 0) {
          const ch = CHORDS[[0, 4, 1, 7][Math.floor(s / 16)] ?? 0] ?? [50, 57, 62, 64];
          ch.forEach((n, k) => koto(at + k * 0.02, n + 12, 0.12, -0.3 + k * 0.2, 0.3));
        }
      }
      const end = t + steps * six;
      don(end, 1.3);
      kane(end, 93, 0.13);
      [62, 69, 74, 76, 81].forEach((m, k) => koto(end + k * 0.04, m, 0.15, -0.4 + k * 0.2, 0.5));
    },
    laugh() {
      const t = now();
      if (t === null) return;
      /* HA · HA · HA · HAAAA — each one a little lower, the last one long */
      const fs = [98, 92, 86, 74];
      fs.forEach((f, k) => ha(t + k * 0.24, f, k === 3 ? 0.9 : 0.19, 0.5));
      don(t + 0.72, 0.5);
    },
    playing: () => on,
  };
}
