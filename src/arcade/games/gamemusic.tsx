// @ts-nocheck -- like funzone4.tsx: checked by Learning Hub tests; skip strict type rules for this file
/* 🎵 Game music for EVERY game (Nov 2026) — one small live band, made in code with Web Audio (no files, slow
   school Wi-Fi, no copyright questions). The game page mounts <GameMusic game={id} /> in its top bar:
   - every game gets its own tune and mood (TUNES below picks by game id, then by its tab);
   - games with their OWN music keep it (OWN_MUSIC: Beat Chant's band, the Ibaraki forest band, Block Quest's
     three songs) — for those this component draws nothing;
   - 🎙️ Record → Replay stays silent too: music would leak into the student's recording.
   The music starts only after the FIRST TAP anywhere (tablet autoplay rules), pauses while the tab is hidden,
   and ducks softly while a word is spoken (lib/speech dispatches 'ua-speech'), so listening games stay clear.
   Controls: a 🎵/🔇 button and a volume slider, saved on the device (gm.on / gm.vol). The master Sound switch
   in ⚙️ Settings still silences everything.
   Scheduling: the funzone4.tsx look-ahead pattern — notes are booked on the audio clock a little ahead, so the
   beat stays steady on old tablets even when the page is busy. */
import { useEffect, useRef, useState } from 'react';
import { store } from '../lib/core';
import { sharedAudio } from '../lib/voicepack';

/* ---------- which games already make their own music (do not touch them) ---------- */
export const OWN_MUSIC = new Set(['ukiyoe', 'claymuseum', 'beat', 'ibaraki', 'blockquest', 'recrev', 'lanterns', 'arena', 'windowtown', 'paperboat', 'snowball', 'foodstall', 'surf', 'fireflies', 'taikotrain', 'moonlight', 'txrush', 'sentmachine', 'clayk', 'shapes', 'claydiner', 'memalbum', 'moviedir', 'oceanchain', 'clocktower', 'flowerpark', 'rodetect', 'rolab', 'transmission']);

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

/* ---------- the songs ----------
   play(st, bar, t, sd, V): st = 8th-note step 0..7 of this bar, bar counts from 0, t = audio-clock time of the
   step, sd = one step in seconds. V: tone(freq, t, dur, type, gain, cutoffHz?, wet?) · tick(t, g) · kick(t) ·
   snare(t, g) · hat(t, g). Keep gains small: this is a backing band, not the show. */
export const TUNES = {
  sunny: { label: '🌞 Sunny Pop', bpm: 124, play(st, bar, t, sd, V) { // C G Am F: the happy classic
    const c = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]][bar % 4];
    const mel = [[76, 0, 74, 76, 79, 0, 76, 0], [74, 72, 74, 0, 67, 0, 0, 0], [72, 0, 76, 0, 81, 79, 76, 74], [77, 76, 74, 76, 72, 0, 0, 0],
      [76, 0, 79, 0, 84, 0, 81, 79], [81, 0, 79, 76, 74, 0, 72, 0], [72, 74, 76, 79, 81, 0, 84, 0], [79, 0, 77, 74, 72, 0, 0, 0]][bar % 8];
    const n = mel[st]; if (n) V.tone(mtof(n), t, sd * 1.6, 'square', 0.035, 2800, 0.12);
    if (st % 4 === 0) V.tone(mtof(c[0] - 12), t, sd * 1.8, 'triangle', 0.14, 900);
    if (st === 4) V.tone(mtof(c[2] - 12), t, sd * 1.6, 'triangle', 0.1, 900);
    if (st === 0 || st === 4) V.kick(t); if (st === 2 || st === 6) V.hat(t, 0.02); if (st % 2 === 1) V.tick(t, 0.018);
  } },
  bubbles: { label: '🫧 Bubble Bounce', bpm: 128, play(st, bar, t, sd, V) { // F C Dm Bb: boingy and wet, for water games
    const c = [[41, 45, 48], [48, 52, 55], [50, 53, 57], [46, 50, 53]][bar % 4];
    const mel = [[81, 0, 79, 77, 81, 0, 84, 0], [79, 77, 76, 0, 72, 0, 76, 79], [77, 0, 81, 0, 86, 84, 81, 77], [82, 81, 79, 77, 74, 0, 77, 0]][bar % 4];
    const n = mel[st]; if (n) V.tone(mtof(n), t, sd * 1.3, 'sine', 0.07, 4000, 0.3);
    if (st % 2 === 0) V.tone(mtof(c[(st / 2) % 3] - 12), t, sd * 1.4, 'triangle', 0.12, 1100);
    if (st === 0 || st === 4) V.kick(t); if (st === 6) V.snare(t, 0.05);
    if (st === 3 || st === 7) V.tone(mtof(c[2] + 12), t, sd * 0.5, 'sine', 0.03, 6000, 0.5); /* a popping bubble */
  } },
  race: { label: '🏁 Full Speed', bpm: 148, play(st, bar, t, sd, V) { // Am G F E: driving eighths
    const c = [[45, 48, 52], [43, 47, 50], [41, 45, 48], [40, 44, 47]][bar % 4];
    V.tone(mtof(c[0] - 12), t, sd * 0.9, 'sawtooth', st % 2 ? 0.05 : 0.08, 700); /* motor bass on every 8th */
    const mel = [[0, 0, 76, 0, 79, 0, 81, 83], [84, 0, 83, 81, 79, 0, 76, 0], [77, 0, 76, 74, 72, 0, 74, 76], [76, 0, 0, 74, 68, 0, 0, 0]][bar % 4];
    const n = mel[st]; if (n) V.tone(mtof(n), t, sd * 1.2, 'square', 0.035, 3200, 0.15);
    if (st === 0 || st === 4) V.kick(t); if (st === 2 || st === 6) V.snare(t, 0.06); V.hat(t, st % 2 ? 0.02 : 0.012);
  } },
  sneaky: { label: '🕵️ Tip-toe', bpm: 100, play(st, bar, t, sd, V) { // Dm swing: a detective on tip-toe
    const c = [[50, 53, 57], [50, 53, 57], [55, 58, 62], [45, 48, 52]][bar % 4];
    const walk = [38, 0, 45, 0, 50, 0, 45, 41]; const b = walk[st]; if (b) V.tone(mtof(b), t + (st % 2 ? sd * 0.12 : 0), sd * 0.8, 'triangle', 0.13, 650);
    const mel = [[0, 0, 74, 0, 77, 0, 74, 0], [0, 0, 0, 0, 80, 79, 77, 74], [0, 74, 0, 79, 0, 82, 0, 79], [77, 0, 74, 0, 72, 0, 0, 0]][bar % 4];
    const n = mel[st]; if (n) V.tone(mtof(n), t + sd * 0.1, sd * 1.1, 'sine', 0.05, 2400, 0.35);
    if (st === 2 || st === 6) V.hat(t, 0.025); if (st === 0) V.tick(t, 0.03);
  } },
  space: { label: '🚀 Star Drift', bpm: 108, play(st, bar, t, sd, V) { // Am F C G: floating arpeggios
    const c = [[57, 60, 64, 67], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]][bar % 4];
    V.tone(mtof(c[[0, 1, 2, 3, 2, 1, 2, 3][st]] + 12), t, sd * 2.2, 'triangle', 0.045, 2600, 0.55);
    if (st === 0) V.tone(mtof(c[0] - 12), t, sd * 7.5, 'sine', 0.12, 500);
    if (bar % 2 === 1 && st === 4) V.tone(mtof(c[3] + 24), t, sd * 3, 'sine', 0.025, 7000, 0.7); /* a far star */
    if (st === 0 || st === 4) V.kick(t);
  } },
  festival: { label: '🏮 Matsuri', bpm: 116, play(st, bar, t, sd, V) { // D yo-scale: taiko and flute
    if ([0, 3, 4, 6].includes(st)) V.kick(t); if (st === 2 || st === 7) V.tick(t, 0.05); /* taiko: don-doko-don + the rim */
    const F = [74, 0, 76, 79, 0, 81, 79, 76, 74, 0, 71, 69, 71, 0, 74, 0]; /* D E G A B over two bars */
    const n = F[(bar % 2) * 8 + st]; if (n) V.tone(mtof(n), t, sd * 1.4, 'square', 0.03, 2200, 0.25);
    if (st === 0) V.tone(mtof(50 - 12), t, sd * 3.6, 'triangle', 0.12, 700);
  } },
  puzzle: { label: '🧩 Thinking Cap', bpm: 96, play(st, bar, t, sd, V) { // Cmaj7 Am7 Dm7 G7: calm plucks
    const c = [[48, 52, 55, 59], [45, 48, 52, 55], [50, 53, 57, 60], [43, 47, 50, 53]][bar % 4];
    const arp = [0, 2, 1, 3, 2, 0, 3, 1]; if (st % 2 === 0 || bar % 2) V.tone(mtof(c[arp[st]] + 12), t, sd * 1.8, 'triangle', 0.05, 2000, 0.4);
    if (st === 0) V.tone(mtof(c[0] - 12), t, sd * 7, 'sine', 0.1, 480);
    if (st === 4) V.hat(t, 0.012);
  } },
  beach: { label: '🏖️ Easy Waves', bpm: 92, play(st, bar, t, sd, V) { // C Am F G: a little ukulele feel
    const c = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]][bar % 4];
    if ([0, 2, 3, 5, 6].includes(st)) c.forEach((n, i) => V.tone(mtof(n), t + i * 0.012, sd * 0.8, 'triangle', 0.028, 3000, 0.2)); /* strum */
    if (st === 0) V.tone(mtof(c[0] - 24), t, sd * 3.5, 'sine', 0.12, 500);
    if (st === 4) V.tone(mtof(c[0] - 17), t, sd * 3, 'sine', 0.09, 500);
    const mel = [[0, 0, 0, 0, 76, 0, 74, 72], [0, 0, 72, 74, 76, 0, 0, 0], [0, 0, 0, 0, 77, 76, 74, 0], [71, 72, 74, 0, 72, 0, 0, 0]][bar % 4];
    const n = mel[st]; if (n && bar % 8 >= 4) V.tone(mtof(n + 12), t, sd * 1.6, 'sine', 0.045, 3600, 0.3);
  } },
  winter: { label: '❄️ Snow Bells', bpm: 104, play(st, bar, t, sd, V) { // Am Em F G with little bells
    const c = [[57, 60, 64], [52, 55, 59], [53, 57, 60], [55, 59, 62]][bar % 4];
    const bell = [[88, 0, 84, 0, 81, 0, 84, 0], [83, 0, 79, 0, 76, 0, 79, 83], [84, 0, 81, 77, 81, 0, 84, 0], [86, 0, 83, 79, 74, 0, 79, 0]][bar % 4];
    const n = bell[st]; if (n) { V.tone(mtof(n), t, sd * 2, 'sine', 0.045, 8000, 0.55); V.tone(mtof(n) * 2.76, t, sd * 0.7, 'sine', 0.012, 9000, 0.5); } /* bell + its shimmer partial */
    if (st % 4 === 0) V.tone(mtof(c[0] - 12), t, sd * 3.4, 'triangle', 0.1, 650);
    if (st === 2 || st === 6) V.hat(t, 0.015);
  } },
  hero: { label: '🛡️ Brave Quest', bpm: 132, play(st, bar, t, sd, V) { // C F Am G: a little fanfare
    const c = [[48, 52, 55], [41, 45, 48], [45, 48, 52], [43, 47, 50]][bar % 4];
    const mel = [[72, 0, 72, 74, 76, 0, 79, 0], [77, 0, 74, 0, 72, 74, 76, 0], [76, 0, 76, 77, 81, 0, 79, 0], [74, 76, 74, 71, 67, 0, 0, 0]][bar % 4];
    const n = mel[st]; if (n) { V.tone(mtof(n), t, sd * 1.5, 'square', 0.03, 2600, 0.18); V.tone(mtof(n - 12), t, sd * 1.5, 'triangle', 0.025, 1800); }
    if (st % 4 === 0) V.tone(mtof(c[0] - 12), t, sd * 1.8, 'triangle', 0.13, 800);
    if (st === 0 || st === 4) V.kick(t); if (st === 2 || st === 6) V.snare(t, 0.055); if (st % 2 === 1) V.hat(t, 0.015);
  } },
  /* ⚔️ Tsunagi Arena (Dec 2026): its own three-part soundtrack (the game plays these itself, see OWN_MUSIC) */
  arenaMenu: { label: '⚔️ Arena: Choose Your Fighter', bpm: 112, play(st, bar, t, sd, V) { // Am F C G: cool, ready, a little dramatic
    const c = [[45, 48, 52], [41, 45, 48], [48, 52, 55], [43, 47, 50]][bar % 4];
    const arp = [c[0] + 24, c[1] + 24, c[2] + 24, c[1] + 24, c[0] + 36, c[2] + 24, c[1] + 24, c[2] + 24];
    V.tone(mtof(arp[st]), t, sd * 0.9, 'triangle', 0.03, 3600, 0.35);
    if (st === 0) V.tone(mtof(c[0] - 12), t, sd * 7, 'sawtooth', 0.05, 500);
    if (st === 0 || st === 5) V.kick(t); if (st === 4) V.snare(t, 0.04); if (st % 2 === 1) V.hat(t, 0.012);
  } },
  arena: { label: '⚔️ Arena: Battle', bpm: 150, play(st, bar, t, sd, V) { // Em C D B: driving fighting-game riff
    const r = [40, 36, 38, 35][bar % 4];
    const bass = [0, 12, 0, 0, 12, 0, 7, 12]; V.tone(mtof(r + bass[st]), t, sd * 0.85, 'sawtooth', st % 2 ? 0.05 : 0.08, 650);
    const riff = [[76, 0, 79, 76, 83, 0, 81, 79], [79, 0, 76, 0, 72, 74, 76, 0], [78, 0, 81, 78, 86, 0, 83, 81], [83, 0, 81, 0, 78, 0, 75, 0],
      [76, 76, 0, 79, 0, 83, 84, 83], [79, 0, 0, 76, 0, 72, 74, 76], [78, 0, 81, 0, 86, 0, 88, 86], [87, 0, 86, 83, 81, 78, 75, 0]][bar % 8];
    const n = riff[st]; if (n) { V.tone(mtof(n), t, sd * 1.1, 'square', 0.03, 3000, 0.15); V.tone(mtof(n + 7), t, sd * 0.9, 'square', 0.012, 2600); }
    if (st === 0 || st === 3 || st === 4) V.kick(t); if (st === 2 || st === 6) V.snare(t, 0.07); V.hat(t, st % 2 ? 0.022 : 0.012);
    if (st === 7 && bar % 4 === 3) V.snare(t + sd / 2, 0.05); /* fill into the next phrase */
  } },
  arenaFinal: { label: '⚔️ Arena: Final Round!', bpm: 166, play(st, bar, t, sd, V) { // Fm Db Eb C: one step up, faster, urgent
    const r = [41, 37, 39, 36][bar % 4];
    V.tone(mtof(r + (st % 2 ? 12 : 0)), t, sd * 0.8, 'sawtooth', 0.085, 760);
    const riff = [[84, 0, 80, 84, 87, 84, 80, 0], [85, 0, 82, 80, 77, 0, 80, 82], [87, 0, 82, 87, 91, 87, 82, 0], [88, 0, 84, 0, 79, 0, 76, 79]][bar % 4];
    const n = riff[st]; if (n) V.tone(mtof(n), t, sd * 0.9, 'square', 0.03, 3400, 0.12);
    V.kick(t); if (st === 2 || st === 6) V.snare(t, 0.08); V.hat(t, 0.02); V.hat(t + sd / 2, 0.012);
  } },
};

/* ---------- which tune for which game: by id first, then by its tab ---------- */
export const GAME_TUNE = {
  /* 🎮 Fun Zone + big games */
  carwash: 'bubbles', lily: 'bubbles', wave: 'bubbles', turtles: 'beach', shop: 'beach', orderup: 'beach',
  snake: 'race', monkey: 'race', quizrally: 'space', ride3d: 'race', firefly: 'space', skyfour: 'hero',
  catapult: 'hero', arena: 'arena', slicer: 'race', paint: 'race', snowfort: 'winter', swapsquad: 'puzzle', checkmate: 'puzzle',
  radar: 'puzzle', n2048: 'puzzle', sudoku: 'puzzle', reels: 'festival', wheel: 'festival', gacha: 'festival',
  fortune: 'festival', corners: 'festival', bomb: 'race', karuta: 'festival', bingo: 'sunny', whack: 'race',
  balloon: 'bubbles', mystery: 'sneaky', secret: 'sneaky', riddle: 'sneaky', guesswho: 'sneaky', spyfall: 'sneaky',
  alibi: 'sneaky', strike: 'sneaky', zoom: 'sneaky', haunted: 'sneaky', escape: 'sneaky', mewo: 'sneaky',
  battleship: 'hero', shark: 'hero', gomoku: 'hero', auction: 'festival', quiz: 'hero', livequiz: 'hero',
  crisscross: 'hero', sushi: 'festival', pintail: 'sneaky', memory: 'puzzle', sent: 'puzzle', spell: 'puzzle',
  scramble: 'race', gap: 'puzzle', emoji: 'sneaky', qa: 'sunny', slot: 'festival', odd: 'puzzle', ladder: 'sunny',
  headsup: 'race', truths: 'sneaky', charades: 'festival', survey: 'sunny', missing: 'sneaky', shuffle: 'sneaky',
  grammarmagic: 'puzzle', slips: 'sneaky', papercomic: 'beach', livingwords: 'sunny', keygrab: 'race',
  flash: 'sunny', listen: 'sunny', readalong: 'beach', trace: 'puzzle', bubbles: 'bubbles', picletters: 'puzzle',
  showdown: 'hero', halfhalf: 'puzzle', echo: 'sunny', gapglimpse: 'sneaky', blinktype: 'race', twin: 'sunny',
  /* 🔉 Sounds tab: gentle, quiet tunes under careful listening */
  vgarden: 'beach', pairs: 'puzzle', mouth: 'puzzle', stress: 'festival', beats: 'festival', mochi: 'beach',
  tongue: 'puzzle', air: 'puzzle', ninja: 'sneaky', puff: 'bubbles', bottles: 'winter', ghost: 'sneaky',
  robot: 'space', shift: 'puzzle', heartbeat: 'beach', onsetrime: 'space', flutter: 'beach', pron: 'beach', chintap: 'space', echorunner: 'sneaky', matchcut: 'puzzle', oops: 'puzzle', soundcheck: 'beach', directions: 'beach', ghostbust: 'sneaky', customs: 'puzzle', sushi: 'beach', statue: 'puzzle', dominoes: 'puzzle', roots: 'beach', buildtree: 'beach', bugzoo: 'sneaky', bughunt: 'sneaky', tomstreet: 'sneaky', detective: 'sneaky', timetrain: 'space', politemeter: 'puzzle', doer: 'sneaky', courier: 'beach', soundlab: 'space',
};
const TAB_TUNE = { 'Warm up': 'sunny', 'Listen': 'sunny', 'Sounds': 'puzzle', 'Speak': 'beach', 'Read & Write': 'puzzle', 'Sentences': 'sunny', 'Think!': 'puzzle', 'Team': 'hero', 'Activities': 'sunny', 'Fun': 'race' };
export function tuneFor(game, tab) {
  if (!game || OWN_MUSIC.has(game)) return null;
  return TUNES[GAME_TUNE[game]] ? GAME_TUNE[game] : (TAB_TUNE[tab] || 'sunny');
}

/* ---------- the player (one at a time) ---------- */
let M = null; /* { ctx, out, duckG, delay, timer, id, next, step, vol } */
const masterVol = () => { try { const st = store.get('settings', {}); if (st && st.sound === false) return 0; return typeof st?.volume === 'number' ? st.volume : 0.7; } catch { return 0.7; } };
export function musicStop() {
  if (!M) return;
  try { clearTimeout(M.timer); const { ctx, out } = M; out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1); const old = M; setTimeout(() => { try { old.nodes.forEach(n => n.disconnect()); } catch { /* fine */ } }, 500); } catch { /* fine */ }
  M = null;
}
export function musicPlay(id, vol) {
  const song = TUNES[id]; const v = vol * masterVol();
  if (!song || v <= 0 || (typeof document !== 'undefined' && document.hidden)) { musicStop(); return; }
  if (M && M.id === id) { M.vol = v; try { M.out.gain.setTargetAtTime(0.16 * v, M.ctx.currentTime, 0.1); } catch { /* fine */ } return; }
  musicStop();
  const ctx = sharedAudio(); if (!ctx) return;
  try { if (ctx.state !== 'running') ctx.resume().catch(() => { /* needs a tap */ }); } catch { /* fine */ }
  const out = ctx.createGain(); out.gain.value = 0.0001;
  const duckG = ctx.createGain(); duckG.gain.value = 1;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.14;
  const delay = ctx.createDelay(0.6); delay.delayTime.value = 60 / song.bpm * 0.75; const fb = ctx.createGain(); fb.gain.value = 0.22; const wetG = ctx.createGain(); wetG.gain.value = 0.5;
  delay.connect(fb); fb.connect(delay); delay.connect(wetG); wetG.connect(duckG);
  duckG.connect(comp); comp.connect(out); out.connect(ctx.destination);
  out.gain.setTargetAtTime(0.16 * vol * masterVol(), ctx.currentTime, 0.4);
  M = { ctx, out, duckG, delay, timer: 0, id, next: ctx.currentTime + 0.06, step: 0, vol: vol * masterVol(), nodes: [out, duckG, comp, delay, fb, wetG] };
  const V = {
    tone(f, t, dur, type = 'sine', g = 0.05, cut = 3000, wet = 0) {
      if (t < 0) return;
      try {
        const o = ctx.createOscillator(), gn = ctx.createGain(), fl = ctx.createBiquadFilter();
        o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = cut;
        gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(fl); fl.connect(gn); gn.connect(duckG); if (wet) { const w = ctx.createGain(); w.gain.value = wet; gn.connect(w); w.connect(delay); }
        o.start(t); o.stop(t + dur + 0.05);
      } catch { /* fine */ }
    },
    tick(t, g = 0.03) { V.tone(1600, t, 0.03, 'square', g, 6000); },
    kick(t) { if (t < 0) return; try { const o = ctx.createOscillator(), gn = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.12); gn.gain.setValueAtTime(0.16, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(gn); gn.connect(duckG); o.start(t); o.stop(t + 0.2); } catch { /* fine */ } },
    snare(t, g = 0.06) { if (t < 0) return; try { const b = ctx.createBuffer(1, ctx.sampleRate * 0.1 | 0, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; const gn = ctx.createGain(); gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); s.connect(f); f.connect(gn); gn.connect(duckG); s.start(t); } catch { /* fine */ } },
    hat(t, g = 0.02) { if (t < 0) return; try { const b = ctx.createBuffer(1, ctx.sampleRate * 0.04 | 0, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const gn = ctx.createGain(); gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.04); s.connect(f); f.connect(gn); gn.connect(duckG); s.start(t); } catch { /* fine */ } },
  };
  const sd = (60 / song.bpm) / 2; /* one 8th note */
  const loop = () => {
    const me = M; if (!me || me.id !== id) return;
    try {
      while (me.next < ctx.currentTime + 0.3) {
        const bar = Math.floor(me.step / 8), st = me.step % 8;
        song.play(st, bar, me.next, sd, V);
        me.step++; me.next += sd;
      }
    } catch { /* keep looping */ }
    me.timer = setTimeout(loop, 90);
  };
  loop();
}
/** softer for a moment while a word is spoken */
export function musicDuck(sec = 2.2) {
  if (!M) return;
  try { const t = M.ctx.currentTime; M.duckG.gain.cancelScheduledValues(t); M.duckG.gain.setTargetAtTime(0.25, t, 0.06); M.duckG.gain.setTargetAtTime(1, t + sec, 0.4); } catch { /* fine */ }
}

/* ---------- the control in the game bar ---------- */
export function GameMusic({ game, tab }) {
  const tune = tuneFor(game, tab);
  const [on, setOn] = useState(() => store.get('gm.on', true));
  const [vol, setVol] = useState(() => store.get('gm.vol', 0.5));
  const [slider, setSlider] = useState(false);
  const armed = useRef(false);
  useEffect(() => {
    if (!tune) return undefined;
    const want = () => { if (on && !document.hidden) musicPlay(tune, vol); else musicStop(); };
    /* tablet autoplay rules: wait for the first tap anywhere, then keep following the switch */
    const arm = () => { armed.current = true; want(); };
    if (armed.current) want(); else window.addEventListener('pointerdown', arm, { once: true, capture: true });
    const vis = () => { if (armed.current) want(); };
    const duck = (e) => musicDuck(Math.min(4, Math.max(1.2, (e.detail && e.detail.sec) || 2.2)));
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('ua-speech', duck);
    return () => { window.removeEventListener('pointerdown', arm, true); document.removeEventListener('visibilitychange', vis); window.removeEventListener('ua-speech', duck); musicStop(); };
  }, [tune, on, vol]);
  if (!tune) return null;
  return (
    <span className="u-sel" style={{ display: 'inline-flex', alignItems: 'center', gap: '.3rem' }}>
      <button className="u-btn" aria-pressed={on} title={TUNES[tune].label}
        onClick={() => { setOn(v => { store.set('gm.on', !v); return !v; }); }}>
        {on ? '🎵' : '🔇'}
      </button>
      {on && <button className="u-btn" aria-label="Music volume" aria-expanded={slider} onClick={() => setSlider(s => !s)}>🔉</button>}
      {on && slider && <input type="range" min={0} max={1} step={0.05} value={vol} aria-label="Music volume"
        style={{ width: 90 }} onChange={e => { const v = +e.target.value; setVol(v); store.set('gm.vol', v); }} />}
    </span>
  );
}
