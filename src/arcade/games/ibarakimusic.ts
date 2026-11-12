/* 🎼 Music for 🏮 Tsunagi and the Legend of Ibaraki-dōji (12 Nov 2026).
   A small Japanese band made in code: koto, shinobue flute, shakuhachi breath, taiko and kane bell.
   Nothing is downloaded (slow school Wi-Fi) and every note is our own, so there is no copyright question.

   Built the same way as 🥁 Beat Chant's band (games/chantmusic.ts): the app's ONE shared audio engine
   (lib/voicepack sharedAudio), notes written onto the audio clock a little ahead of time so the beat stays
   steady on old tablets, and a limiter at the end so a class TV never clips.

   Moods, in the order the game uses them:
   1. forest     gentle and a little mysterious: koto, long flute, a heartbeat taiko far away
   2. suspense   the same forest, but the taiko grows and the flute turns to the darker hira-jōshi scale.
                 setTension(0 … 1) is called as Tsunagi gets closer to the gate.
   3. safe()     a pleasant koto run and a bell on every safe card
   4. hush()     Ibaraki is coming: everything stops at once (the loudest moment in the game is the silence)
   5. oni()      one huge taiko hit
   6. capture()  a funny ending: a sliding flute "whoop", two wood blocks and a little shrug of a phrase
   7. escape()   a matsuri (festival) finish: fast taiko, bells and a happy flute tune

   The volume here is this game's own (🎵 Music in the teacher row) and never touches the app's
   🔊 sound-effects volume in Settings / lib/sfx.ts. */
import { sharedAudio } from "../lib/voicepack";

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/* 🎵 the two scales. yo (D E G A B) is the bright, open one used for the walk and the festival;
   hira-jōshi (D E F A B♭) has the half step that makes the forest feel watched. */
const YO = [62, 64, 67, 69, 71, 74, 76, 79, 81];
const HIRA = [62, 64, 65, 69, 70, 74, 76, 77, 81];
/* the flute phrase over the forest: steps of the scale, 0 = rest, one value per half beat */
const WALK_PHRASE = [5, 0, 4, 0, 3, 0, 0, 0, 4, 0, 5, 0, 6, 0, 0, 0, 3, 0, 2, 0, 1, 0, 0, 0, 2, 0, 1, 0, 0, 0, 0, 0];
/* the festival tune, in 16ths */
const MATSURI = [5, 5, 6, 7, 6, 5, 4, 5, 3, 0, 4, 0, 5, 6, 7, 0, 8, 7, 6, 5, 6, 5, 4, 3, 4, 0, 5, 0, 5, 0, 0, 0];

export type IbMood = "forest" | "suspense";

export type IbBand = {
  /** start the walking music (does nothing if it is already playing) */
  play: (mood?: IbMood) => void;
  /** everything stops at once — the silence before Ibaraki jumps */
  hush: () => void;
  /** stop and forget; call when the game closes */
  stop: () => void;
  setMood: (m: IbMood) => void;
  /** 0 … 1, how near the gate the class is: the taiko grows and the tempo lifts a little */
  setTension: (t: number) => void;
  /** 0 … 1, the teacher's 🎵 Music slider */
  setVolume: (v: number) => void;
  volume: () => number;
  /** a pleasant koto run: one safe card */
  safe: () => void;
  /** one huge taiko hit: Ibaraki jumps out */
  oni: () => void;
  /** the funny little ending after the capture */
  capture: () => void;
  /** the festival finish when the class reaches the gate */
  escape: () => void;
  playing: () => boolean;
};

export function createIbarakiBand(): IbBand {
  let a: AudioContext | null = null;
  let master: GainNode | null = null;
  let bus: GainNode | null = null;
  let noiseBuf: AudioBuffer | null = null;
  let vol = 0.55;
  let mood: IbMood = "forest";
  let tension = 0;
  let on = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let step = 0;
  let next = 0;

  const bpm = () => 70 + Math.round(tension * 14); /* 70 … 84: it walks a little faster near the gate */
  const sixteenth = () => 60 / bpm() / 4;

  const ctx = (): AudioContext | null => {
    if (a) return a;
    a = sharedAudio();
    if (!a) return null;
    try {
      const lim = a.createDynamicsCompressor();
      lim.threshold.value = -10;
      lim.ratio.value = 8;
      lim.attack.value = 0.003;
      lim.release.value = 0.12;
      bus = a.createGain();
      bus.gain.value = 1;
      master = a.createGain();
      master.gain.value = vol * 0.5;
      master.connect(bus);
      bus.connect(lim);
      lim.connect(a.destination);
      noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.5), a.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch {
      /* a very old browser: the game runs, just without music */
    }
    return a;
  };
  /** the moment to write a one-off sound onto the audio clock.
      hush() leaves the band turned right down, so this also brings the volume back up: without it the
      drum hit after the silence would itself be silent. */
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
        master.gain.setValueAtTime(Math.max(0.0002, vol * 0.5), t);
      } catch {
        /* ignore */
      }
    }
    return t;
  };

  /* ---------- the instruments: a few short-lived nodes each ---------- */
  const env = (t: number, peak: number, dur: number, attack = 0.004): GainNode | null => {
    if (!a || !master) return null;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    return g;
  };
  const envHold = (t: number, peak: number, dur: number): GainNode | null => {
    if (!a || !master) return null;
    const p = Math.max(0.0002, peak);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(p, t + 0.05); /* a flute starts with breath, not a click */
    g.gain.setValueAtTime(p, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    return g;
  };
  const noise = (t: number, dur: number, peak: number, type: BiquadFilterType, freq: number, q = 0.8) => {
    if (!a || !noiseBuf) return;
    const g = env(t, peak, dur, 0.002);
    if (!g) return;
    const s = a.createBufferSource();
    s.buffer = noiseBuf;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    s.connect(f);
    f.connect(g);
    s.start(t);
    s.stop(t + dur + 0.03);
  };
  /** 🎸 koto: a plucked string — two detuned saw partials through a quick-closing filter */
  const koto = (t: number, m: number, peak = 0.17, dur = 1.1) => {
    if (!a) return;
    const g = env(t, peak, dur, 0.003);
    if (!g) return;
    const lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(4200, t);
    lp.frequency.exponentialRampToValueAtTime(700, t + dur * 0.8);
    lp.connect(g);
    for (const [type, det, lvl] of [
      ["sawtooth", 0, 1],
      ["triangle", 4, 0.5],
    ] as [OscillatorType, number, number][]) {
      const o = a.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(midi(m) * (1 + det / 1200), t);
      const og = a.createGain();
      og.gain.value = lvl;
      o.connect(og);
      og.connect(lp);
      o.start(t);
      o.stop(t + dur + 0.03);
    }
    noise(t, 0.03, peak * 0.5, "bandpass", 2600, 2); /* the nail on the string */
  };
  /** 🎵 shinobue: a clear sine with a little vibrato and breath */
  const flute = (t: number, m: number, dur: number, peak = 0.15) => {
    if (!a) return;
    const g = envHold(t, peak, dur);
    if (!g) return;
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(midi(m), t);
    const lfo = a.createOscillator();
    const lg = a.createGain();
    lfo.frequency.value = 5.2;
    lg.gain.value = midi(m) * 0.011;
    lfo.connect(lg);
    lg.connect(o.frequency);
    const air = a.createOscillator(); /* a quiet octave above makes it reedy, not a test tone */
    air.type = "triangle";
    air.frequency.setValueAtTime(midi(m + 12), t);
    const ag = a.createGain();
    ag.gain.value = 0.16;
    air.connect(ag);
    ag.connect(g);
    o.connect(g);
    o.start(t);
    air.start(t);
    lfo.start(t);
    o.stop(t + dur + 0.03);
    air.stop(t + dur + 0.03);
    lfo.stop(t + dur + 0.03);
    noise(t, Math.min(0.25, dur), peak * 0.18, "bandpass", 2200, 1.2);
  };
  /** 🎐 shakuhachi breath: air with almost no note in it, for the mist */
  const breath = (t: number, dur = 1.6, peak = 0.05) => noise(t, dur, peak, "bandpass", 900, 0.7);
  /** 🥁 taiko: don (the middle of the skin) and ka (the rim) */
  const don = (t: number, big = 1) => {
    if (!a) return;
    const g = env(t, 0.6 * big, 0.5, 0.002);
    if (!g) return;
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(128 * (big > 1.3 ? 0.8 : 1), t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.42);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.55);
    noise(t, 0.08, 0.22 * big, "lowpass", 420);
  };
  const ka = (t: number, peak = 0.14) => {
    noise(t, 0.035, peak, "highpass", 3200);
    if (!a) return;
    const g = env(t, peak * 0.6, 0.04, 0.002);
    if (!g) return;
    const o = a.createOscillator();
    o.type = "square";
    o.frequency.setValueAtTime(1150, t);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.07);
  };
  /** 🔔 kane: the little hand bell of a festival */
  const kane = (t: number, m = 86, peak = 0.1) => {
    if (!a) return;
    for (const [mul, lvl, dur] of [
      [1, 1, 0.8],
      [2.76, 0.4, 0.6],
      [5.4, 0.18, 0.4],
    ] as [number, number, number][]) {
      const g = env(t, peak * lvl, dur, 0.002);
      if (!g) continue;
      const o = a.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(Math.min(11000, midi(m) * mul), t);
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.03);
    }
  };

  /* ---------- the song: one 16th step at a time ---------- */
  const scale = () => (mood === "suspense" ? HIRA : YO);
  const note = (deg: number, oct = 0) => {
    const s = scale();
    const v = s[Math.max(0, Math.min(s.length - 1, deg - 1))];
    return (v ?? 62) + oct * 12;
  };
  const play = (s: number, t: number) => {
    const bar = Math.floor(s / 16);
    const i = s % 16;
    const six = sixteenth();
    const dark = mood === "suspense";
    /* 🥁 the heartbeat. In the forest it is one soft beat a bar; the nearer the gate, the more it drums. */
    if (i === 0) don(t, dark ? 0.5 : 0.34);
    if (tension > 0.3 && i === 8) don(t, 0.3 + tension * 0.3);
    if (tension > 0.55 && (i === 4 || i === 12)) ka(t, 0.07 + tension * 0.06);
    if (tension > 0.8 && (i === 6 || i === 14)) ka(t, 0.06);
    /* 🎸 koto: a low root on the first beat, then a few plucks that fall through the scale */
    if (i === 0) koto(t, note(1, -1), 0.2, 1.8);
    if (i === 6) koto(t, note(bar % 2 ? 3 : 5), 0.12, 1.1);
    if (i === 10) koto(t, note(bar % 2 ? 2 : 4), 0.1, 1);
    if (i === 13 && bar % 2 === 1) koto(t, note(6), 0.09, 0.9);
    /* 🎵 the flute phrase, two bars long */
    const ph = WALK_PHRASE[(bar % 2) * 16 + i];
    if (ph) flute(t, note(ph), six * (dark ? 2.4 : 3.2), dark ? 0.12 : 0.15);
    /* 🎐 breath over the top of every second bar */
    if (i === 0 && bar % 2 === 0) breath(t, six * 10, dark ? 0.06 : 0.045);
  };

  const tick = () => {
    if (!on || !a) return;
    const ahead = 0.16;
    while (next < a.currentTime + ahead) {
      play(step, next);
      next += sixteenth();
      step++;
    }
    timer = setTimeout(tick, 25);
  };
  const silence = () => {
    on = false;
    if (timer) clearTimeout(timer);
    timer = null;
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
      if (master) {
        master.gain.cancelScheduledValues(c.currentTime);
        master.gain.setValueAtTime(vol * 0.5, c.currentTime);
      }
      on = true;
      step = 0;
      next = c.currentTime + 0.1;
      if (timer) clearTimeout(timer);
      tick();
    },
    hush() {
      silence();
      if (a && master) {
        try {
          master.gain.setTargetAtTime(0.0001, a.currentTime, 0.02);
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
          master.gain.setTargetAtTime(0.0001, a.currentTime, 0.05);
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
          master.gain.setTargetAtTime(on ? vol * 0.5 : 0.0001, a.currentTime, 0.03);
        } catch {
          /* ignore */
        }
      }
    },
    volume: () => vol,
    safe() {
      const t = now();
      if (t === null) return;
      /* the music keeps playing, so the run is written straight onto the clock over the top of it */
      [1, 3, 5, 6].forEach((deg, k) => koto(t + k * 0.07, note(deg, k === 3 ? 1 : 0), 0.19, 1.1));
      kane(t + 0.26, 86, 0.08);
    },
    oni() {
      const t = now();
      if (t === null) return;
      don(t, 1.6);
      don(t + 0.02, 1.2);
      noise(t, 0.5, 0.3, "highpass", 2400); /* the crash of the leaves */
      flute(t + 0.04, 77, 0.5, 0.18);
    },
    capture() {
      const t = now();
      if (t === null) return;
      /* a funny shrug: the flute slides down, two wood blocks, then a cheeky little turn */
      if (a) {
        const g = env(t, 0.16, 0.75, 0.01);
        if (g) {
          const o = a.createOscillator();
          o.type = "sine";
          o.frequency.setValueAtTime(midi(76), t);
          o.frequency.exponentialRampToValueAtTime(midi(57), t + 0.7);
          o.connect(g);
          o.start(t);
          o.stop(t + 0.8);
        }
      }
      ka(t + 0.78, 0.16);
      ka(t + 0.92, 0.16);
      [65, 64, 62].forEach((m, k) => koto(t + 1.08 + k * 0.16, m, 0.15, 0.8));
      kane(t + 1.62, 74, 0.07);
    },
    escape() {
      const t = now();
      if (t === null) return;
      const six = 60 / 132 / 4;
      for (let s = 0; s < 32; s++) {
        const at = t + s * six;
        if (s % 4 === 0) don(at, s === 0 ? 1.3 : 0.75);
        if (s % 2 === 1) ka(at, 0.1);
        if (s % 8 === 0) kane(at, 86, 0.12);
        const m = MATSURI[s];
        if (m) flute(at, (YO[Math.min(YO.length - 1, m - 1)] ?? 69) + 12, six * 2.2, 0.16);
        if (s % 4 === 0) koto(at, (YO[s % 5] ?? 62) - 12, 0.18, 0.9);
      }
      kane(t + 32 * six, 93, 0.14);
      don(t + 32 * six, 1.2);
    },
    playing: () => on,
  };
}
