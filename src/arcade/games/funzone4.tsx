// @ts-nocheck -- checked by Learning Hub tests; game UI, skip strict type rules for this file
/* 🧱 Block Quest (our own game and drawings, in the spirit of block-building / mining games; nothing copied).
   A small side-view world of blocks. Walk, ⛏️ dig and 🧱 build to finish a short goal:
     ⭐ Climb to the star · 💎 Find 3 gems · 🌉 Cross the gap to the star (the three goals take turns).
   Controls: ⬅️ ➡️ walk (you step up one block by yourself; bump a wall to dig it) · ⬇️ dig down ·
             ⬆️ build up (jump and put a block under you; with a block above you, ⬆️ digs it) · 🧱 build forward (a bridge over a hole, or a step).
   v2 (2026-10-28): 🎓 Learn to play (8 guided steps in a practice world), 💡 hints that say which button to press and why
   (always on in 🧪 Demo; the button glows), a button guide on the start screen, 🎵 music (3 themes, made live with Web Audio,
   faster in the last 15 s), 🟨 sand that falls, 🌳 trees that fall apart when the trunk is cut (Timber! + 🍎 apples),
   ✨ gold ore, confetti for every goal.
   Stage 2: ⏱️ round length 90 s – 20 min (start screen, remembered), 🏠 house goal (dotted outline), 🌙 night worlds with 🟢 slimes,
   💧 water (swim with ⬆️), 🔥 lava in some gem worlds. Engine: bqengine.ts (pure, tested in Node with bots on 900 worlds per goal). */
import { useEffect, useRef, useState } from 'react';
import { Gate, type Hooks, type Q } from './funzone';
import { sfx } from '../lib/sfx';
import { say } from '../lib/speech';
import { store } from '../lib/core';
import { useDemo } from '../lib/demo';
import { BW, BH, BQ_TIME, SUPER_MS, AIR, GRASS, DIRT, STONE, WOOD, LEAF, GEM, BLOCK, ROCK, SAND, GOLD, WATER, LAVA,
  bqLava, bqSlimes, bqAir, underWater, AIR_MAX, houseLeft, bqNew, bqTutorial, bqAct, bqFall, bqSand, bqTree, bqItems, bqDone, bqHint, bqWayTo, solid, BQ_TXT, type BQ, type Hint } from './bqengine';
export { bqNew, bqAct, bqFall, bqDone, BQ_TXT } from './bqengine';
import { drawSky, drawTerrain, drawAtmos, drawFluids, drawGlints, drawChest, drawStar, drawApple as drawApple3, drawSlime, drawMiner, drawParts, drawNight, fireflies, burstChunks, dust, floatText, confetti, type Part } from './bqart';
const REDUCED = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 🎓 Learn to play: 8 steps in the practice world (bqTutorial) ---------- */
type Step = { ok: (s: BQ) => boolean; hint: (s: BQ) => Hint };
const noBlocks: Hint = { k: 'D', en: '🎒 Your bag is empty. ⬇️ Dig down to get blocks.', ja: '🎒 バッグがからっぽ。⬇️ で下をほってブロックをあつめよう。' };
const TUT: Step[] = [
  { ok: s => s.x >= 3, hint: () => ({ k: 'R', en: '➡️ Press ➡️ to walk right. (On a tablet you can also swipe right.)', ja: '➡️ をおして右へあるこう。（スワイプでもOK）', at: [3, 5] }) },
  { ok: s => s.x >= 4 && s.y <= 3, hint: s => s.x >= 4 ? { k: 'U', en: '⬆️ Press ⬆️ to climb up out of here.', ja: '⬆️ をおして上にのぼろう。' }
      : s.y >= 5 ? { k: 'U', en: '🧗 This wall is 2 blocks tall, too tall to walk up. Press ⬆️ Build up: you jump and put a block under your feet.', ja: '🧗 このかべは2だん。⬆️ でジャンプして、足もとにブロックをおこう。', at: [3, 5] }
      : { k: 'R', en: '👍 Now press ➡️. You step up onto the wall by yourself.', ja: '👍 つぎは ➡️。1だんなら自分でのぼれるよ。', at: [4, 3] } },
  { ok: s => s.x >= 6 && s.y <= 3, hint: () => ({ k: 'R', en: '➡️ Walk to the yellow arrow.', ja: '➡️ 黄色い矢印まであるこう。', at: [6, 3] }) },
  { ok: s => s.y >= 5, hint: () => ({ k: 'D', en: '⬇️ Press ⬇️ to dig down. Do it 2 times. Every block you dig goes into your 🎒 bag (look at 🎒 at the top).', ja: '⬇️ で下をほろう。2回！ほったブロックは🎒バッグに入るよ（上の🎒を見てね）。' }) },
  { ok: s => s.y <= 3, hint: s => s.inv <= 0 ? noBlocks : { k: 'U', en: '🕳️ You are in a hole! Press ⬆️ Build up 2 times to climb out. It uses blocks from your 🎒 bag.', ja: '🕳️ あなの中！⬆️ を2回おして出よう。🎒のブロックをつかうよ。' } },
  { ok: s => s.x >= 11 && s.y <= 3, hint: s => {
      if (s.y > 4) return s.inv > 0 ? { k: 'U', en: '😅 You fell in! ⬆️ Build up to climb out, then try 🧱 Build again.', ja: '😅 おちちゃった！⬆️ でのぼって、もう一度 🧱 Build。' } : noBlocks;
      if (s.x < 7) return { k: 'R', en: '➡️ Walk to the edge of the hole.', ja: '➡️ あなのはしまであるこう。', at: [7, 3] };
      const w = bqWayTo(s, 11);
      if (w.k === 'R' || w.k === 'L') return { k: 'R', en: '➡️ Walk onto your new block. Then press 🧱 Build again for the next block.', ja: '➡️ おいたブロックの上へ。また 🧱 Build でつぎのブロック！' };
      return w; } },
  { ok: s => s.opened >= 1, hint: () => ({ k: 'R', en: '❓ Walk into the ❓ chest and answer the question. Right = ⛏️ super pickaxe!', ja: '❓ 宝箱にさわって問題に答えよう。正解でスーパーつるはし！', at: [12, 3] }) },
  { ok: s => bqDone(s), hint: () => ({ k: 'R', en: '⭐ Walk to the star to finish!', ja: '⭐ ほしまであるいてゴール！', at: [14, 3] }) },
];
const plain = (t: string) => t.replace(/[^\p{L}\p{N}\s.,!?'’()-]/gu, '').replace(/\s+/g, ' ').trim();

/* ---------- 🎵 music: our own short tunes, made live with Web Audio (no files) ---------- */
type Voice = { tone: (f: number, t: number, d: number, type: OscillatorType, g: number, cut?: number, wet?: number) => void; tick: (t: number, g?: number) => void; kick: (t: number) => void };
type Song = { label: string; bpm: number; play: (st: number, bar: number, t: number, sd: number, V: Voice) => void };
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const SONGS: Record<string, Song> = {
  adv: { label: '🎵 Adventure', bpm: 138, play(st, bar, t, sd, V) { // C G Am F, bouncy square-wave tune
    const c = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]][bar % 4];
    const mel = [[72, 0, 76, 79, 76, 0, 74, 72], [74, 0, 71, 74, 79, 0, 0, 0], [72, 0, 76, 81, 79, 76, 74, 72], [77, 0, 76, 74, 72, 0, 0, 0],
      [79, 0, 79, 81, 79, 77, 76, 74], [74, 0, 71, 67, 71, 74, 79, 0], [76, 77, 79, 81, 84, 0, 81, 79], [77, 76, 74, 71, 72, 0, 0, 0]][bar % 8];
    const n = mel[st]; if (n) { let len = 1; while (st + len < 8 && mel[st + len] === 0 && len < 3) len++; V.tone(mtof(n), t, sd * len * 0.9, 'square', 0.04, 2600, 0.15); }
    if (st % 4 === 0) V.tone(mtof(c[0] - 12), t, sd * 1.7, 'triangle', 0.15, 900); if (st % 4 === 2) V.tone(mtof(c[2] - 12), t, sd * 1.5, 'triangle', 0.11, 900);
    if (st % 2 === 1) V.tick(t, 0.025); if (st === 0 || st === 4) V.kick(t);
  } },
  cave: { label: '⛏️ Cave', bpm: 84, play(st, bar, t, sd, V) { // Am F G E, echoing plucks + water drips
    const c = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]][bar % 4];
    const arp = [0, 1, 2, 1, 0, 2, 1, 2]; V.tone(mtof(c[arp[st]] + 12), t, sd * 1.6, 'triangle', 0.05, 1800, 0.5);
    if (st === 0) V.tone(mtof(c[0] - 24), t, sd * 7.5, 'sine', 0.14, 500);
    if (Math.random() < 0.12) V.tone(mtof(84 + Math.floor(Math.random() * 12)), t + sd * 0.5, 0.12, 'sine', 0.03, 6000, 0.7);
  } },
  meadow: { label: '🌤️ Meadow', bpm: 104, play(st, bar, t, sd, V) { // G Em C D, gentle pentatonic
    const c = [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]][bar % 4];
    const P = [67, 69, 71, 74, 76, 79, 81];
    const mel = [[4, 0, 3, 2, 3, 0, 0, 0], [2, 0, 1, 0, 2, 3, 4, 0], [5, 0, 4, 3, 4, 0, 3, 0], [2, 3, 1, 0, 0, 0, 0, 0]][bar % 4];
    const i = mel[st]; if (i || (st === 0 && bar % 4 === 3)) { const n = P[i % P.length] + (bar % 8 >= 4 && i ? 12 : 0); V.tone(mtof(n), t, sd * 1.8, 'triangle', 0.07, 3200, 0.3); }
    if (st === 0 || st === 4) c.forEach(n => V.tone(mtof(n), t, sd * 3.5, 'sine', 0.03, 2000, 0.2));
    if (st === 0) V.tone(mtof(c[0] - 12), t, sd * 3.8, 'triangle', 0.12, 700);
  } },
};
export const BQ_MUSIC = ['off', 'adv', 'cave', 'meadow'];
function musicVol(): number { try { const st = store.get<any>('settings', {}); if (st && st.sound === false) return 0; return typeof st?.volume === 'number' ? st.volume : 0.7; } catch { return 0.7; } }
let MU: { ctx: AudioContext; out: GainNode; delay: DelayNode; id: string; timer: any; next: number; step: number; fast: boolean; duck: boolean } | null = null;
export function bqMusicStop() {
  if (!MU) return; const m = MU; MU = null; clearInterval(m.timer);
  try { m.out.gain.setTargetAtTime(0, m.ctx.currentTime, 0.2); } catch { /* ignore */ }
  setTimeout(() => { try { m.ctx.close(); } catch { /* ignore */ } }, 700);
}
export function bqMusic(id: string, opt: { fast?: boolean; duck?: boolean } = {}) {
  if (typeof window === 'undefined') return;
  const vol = musicVol(); const song = SONGS[id];
  if (!song || vol <= 0 || document.hidden) { bqMusicStop(); return; }
  const level = (o: { duck?: boolean }) => (o.duck ? 0.12 : 0.42) * vol;
  if (MU && MU.id === id) { MU.fast = !!opt.fast; if (MU.duck !== !!opt.duck) { MU.duck = !!opt.duck; try { MU.out.gain.setTargetAtTime(level(opt), MU.ctx.currentTime, 0.25); } catch { /* ignore */ } } if (MU.ctx.state === 'suspended') MU.ctx.resume().catch(() => {}); return; }
  bqMusicStop();
  let ctx: AudioContext; try { const C: any = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return; ctx = new C(); } catch { return; }
  const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); out.gain.setTargetAtTime(level(opt), ctx.currentTime, 0.5);
  const delay = ctx.createDelay(1); delay.delayTime.value = 0.32; const fb = ctx.createGain(); fb.gain.value = 0.32; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
  delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(out);
  const V: Voice = {
    tone(f, t, d, type, g, cut = 2400, wet = 0) {
      const o = ctx.createOscillator(), gn = ctx.createGain(), f2 = ctx.createBiquadFilter(); o.type = type; o.frequency.setValueAtTime(f, t); f2.type = 'lowpass'; f2.frequency.value = cut;
      gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(g, t + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, d));
      o.connect(f2); f2.connect(gn); gn.connect(out); if (wet > 0) { const w = ctx.createGain(); w.gain.value = wet; gn.connect(w); w.connect(delay); }
      o.start(t); o.stop(t + d + 0.05);
    },
    tick(t, g = 0.03) { const n = Math.floor(ctx.sampleRate * 0.03); const b = ctx.createBuffer(1, n, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ctx.createBufferSource(); s.buffer = b; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000; const gn = ctx.createGain(); gn.gain.value = g; s.connect(hp); hp.connect(gn); gn.connect(out); s.start(t); },
    kick(t) { const o = ctx.createOscillator(), gn = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14); gn.gain.setValueAtTime(0.22, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(gn); gn.connect(out); o.start(t); o.stop(t + 0.2); },
  };
  const m = { ctx, out, delay, id, timer: 0 as any, next: ctx.currentTime + 0.1, step: 0, fast: !!opt.fast, duck: !!opt.duck };
  m.timer = setInterval(() => {
    if (MU !== m) return; const sd = 60 / (song.bpm * (m.fast ? 1.25 : 1)) / 2;
    while (m.next < ctx.currentTime + 0.25) { try { song.play(m.step % 8, Math.floor(m.step / 8), m.next, sd, V); } catch { /* ignore */ } m.next += sd; m.step++; }
  }, 60);
  MU = m; if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

/* ---------- drawing: see bqart.ts (v3 clay art) ---------- */
function drawArrow(x: CanvasRenderingContext2D, tx: number, ty: number, t: number, now: number) { // a bouncing yellow arrow over the tile to use
  const cx = (tx + 0.5) * t, by = ty * t - t * 0.1 - Math.abs(Math.sin(now / 220)) * t * 0.3;
  x.fillStyle = '#FFD23F'; x.strokeStyle = '#16203F'; x.lineWidth = Math.max(2, t / 14);
  x.beginPath(); x.moveTo(cx, by); x.lineTo(cx - t * 0.32, by - t * 0.38); x.lineTo(cx - t * 0.13, by - t * 0.38); x.lineTo(cx - t * 0.13, by - t * 0.72); x.lineTo(cx + t * 0.13, by - t * 0.72); x.lineTo(cx + t * 0.13, by - t * 0.38); x.lineTo(cx + t * 0.32, by - t * 0.38); x.closePath(); x.fill(); x.stroke();
}
function fitTile(box: HTMLElement): number {
  const play = box.parentElement as HTMLElement | null; const side = play ? play.querySelector('.bq-side') as HTMLElement | null : null;
  const pcs = play ? getComputedStyle(play) : null; const row = !!pcs && pcs.display === 'flex' && pcs.flexDirection === 'row';
  const zone = box.closest('.fz-zone') as HTMLElement | null; const fixed = !!zone && getComputedStyle(zone).position === 'fixed';
  const top = box.getBoundingClientRect().top + (fixed && zone ? zone.scrollTop : window.scrollY);
  const availW = (row && play ? play.clientWidth - (side ? side.offsetWidth : 0) - 40 : (play ? play.clientWidth : box.clientWidth)) - 10;
  // 🔎 Fit (CSS zoom on the stage): rects are in screen pixels, sizes inside the stage are in CSS pixels → divide by the zoom
  const z = box.offsetWidth ? Math.max(0.3, Math.min(2, box.getBoundingClientRect().width / box.offsetWidth)) : 1;
  const availH = Math.max(200, (window.innerHeight - top) / z - (row ? 18 : (side ? side.offsetHeight : 170) + 24)) - 10;
  return Math.max(16, Math.min(54, Math.floor(Math.min(availW / BW, availH / BH))));
}

/* ⏱️ round length choices (seconds) */
export const BQ_TIMES = [90, 180, 300, 600, 1200];
const tLabel = (sec: number) => sec < 120 ? sec + ' s' : sec / 60 + ' min';
const clock = (ms: number) => { const t = Math.max(0, Math.ceil(ms / 1000)); return t < 60 ? String(t) : Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const nightNext = (level: number) => level >= 3 && Math.random() < 0.35; // 🌙 some worlds after the first three
/* the button guide on the start screen: what each button does, and when to use it */
const GUIDE: [string, string, string, string][] = [
  ['⬅️ ➡️', 'Walk', 'You step up 1 block by yourself. Walk into a wall to dig it.', 'あるく。1だんは自分でのぼれる。かべに向かうとほれる。'],
  ['⬇️', 'Dig down', 'Dig the block under you. 💎 gems are deep in the grey stone.', '下をほる。💎は下の石の中。'],
  ['⬆️', 'Build up', 'Jump and put a block under your feet. Use it for a tall wall, or to get out of a hole.', 'ジャンプして足もとにブロック。高いかべやあなから出るときに。'],
  ['🧱', 'Build', 'Put a block in front of you. At a hole: 🧱, walk ➡️, 🧱 again… a bridge!', '前にブロックをおく。あなの前で 🧱→➡️→🧱…はしになる！'],
  ['⛏️', 'Dig', 'Dig the block in front of you.', '前のブロックをほる。'],
  ['❓', 'Chest', 'Walk into it and answer. Right = ⛏️ super pickaxe (20 s) + 4 blocks.', 'さわって答えよう。正解でスーパーつるはし＋ブロック4こ。'],
  ['🟨 🌳', 'Watch out', 'Sand falls! Cut a tree trunk and the tree falls apart (Timber!). ✨ Gold = +30, 🍎 = +1 block.', '砂はおちる！木のみきをほると木がくずれる。✨金は+30、🍎はブロック+1。'],
  ['🏠', 'House goal', 'Put a block on every dotted spot. Bottom row first, then up. Don’t walk into your house (that digs it): climb over it.', '点線の所に全部ブロックをおこう。下から上へ。家に向かってあるくとこわれるので、上をこえよう。'],
  ['🌙 🟢', 'Night', 'Slimes hop around. Walk into a slime to bonk it (+20). If a slime bumps you, it takes 2 blocks.', 'スライムがはねるよ。向かってあるくとやっつけられる（+20）。ぶつかられるとブロック−2。'],
  ['💧 🔥', 'Water, lava', 'Water: you sink slowly, ⬆️ swims up. You can walk on the bottom, but watch your 🫧 air (about 7 s): no air = back to the start. Better: 🧱 build a bridge over it! Lava: too hot! Back to the start. Cover lava with 🧱.', '水：ゆっくりしずむ、⬆️ でおよぐ。そこをあるけるけど 🫧 いきは7びょうくらい。なくなるとスタートにもどる。🧱 ではしを作ろう！マグマ：あつい！スタートにもどる。🧱 でふさげるよ。'],
];

export function BlockQuest({ hooks }: { hooks: Hooks }) {
  const S = useRef<BQ>(bqNew(0)); const cv = useRef<HTMLCanvasElement | null>(null); const wrap = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'start' | 'play' | 'tut' | 'tutdone' | 'over'>('start'); const [q, setQ] = useState<Q | null>(null);
  const [, force] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 }); const [msg, setMsg] = useState('');
  const [banner, setBanner] = useState<{ k: number; t: string } | null>(null); /* 🎉 big goal banner */
  useEffect(() => { if (!banner) return; const h = setTimeout(() => setBanner(null), 1700); return () => clearTimeout(h); }, [banner]);
  const demo = useDemo();
  const [hintsOn, setHintsOn] = useState<boolean>(() => store.get('bq.hints', true));
  const [song, setSong] = useState<string>(() => store.get('bq.music', 'off'));
  const [secs, setSecs] = useState<number>(() => { const v = store.get('bq.time', BQ_TIME); return BQ_TIMES.includes(v) ? v : BQ_TIME; });
  const pickTime = (v: number) => { setSecs(v); store.set('bq.time', v); };
  const G = useRef({ left: BQ_TIME * 1000, last: 0, running: false, score: 0, done: 0, queue: [] as string[], fallAt: 0, actAt: 0, walkAt: 0, treeAt: 0, treeVer: -1, slimeAt: 0, hurtAt: 0,
    P: [] as Part[], pops: [] as { x: number; y: number; t: number }[], rx: null as number | null, ry: 0, fallingY: null as number | null, squashAt: 0, swingAt: 0, shakeAt: 0, holdT: 0 as any, step: 0, said: -1 });
  const PH = useRef(phase); PH.current = phase; const HR = useRef(true); HR.current = hintsOn || demo;
  const touch = useRef<[number, number, number] | null>(null);
  const low = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4;
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 2400); return () => clearTimeout(t); }, [msg]);
  const goalMsg = (s: BQ) => setMsg(BQ_TXT[s.goal][0]);
  const reset = () => { G.current = { ...G.current, left: secs * 1000, last: 0, running: true, score: 0, done: 0, queue: [], P: [], pops: [], rx: null, step: 0, said: -1, treeVer: -1 }; setStats({ c: 0, a: 0 }); };
  const start = () => { const s = bqNew(0); S.current = s; reset(); setPhase('play'); goalMsg(s); say(BQ_TXT[s.goal][0].replace(/^\S+ /, '')); sfx.flip(); };
  const learn = () => { S.current = bqTutorial(); reset(); setPhase('tut'); sfx.flip(); };
  const finish = () => { const g = G.current; g.running = false; setPhase('over'); g.score > 0 ? sfx.win() : sfx.good(); };
  const act = (a: string) => { const g = G.current; if (g.running && g.queue.length < 3) g.queue.push(a); };
  const gateDone = (ok: boolean) => {
    const s = S.current; const g = G.current; hooks.record(q!.word, ok); setStats(t => ({ c: t.c + (ok ? 1 : 0), a: t.a + 1 })); setQ(null);
    if (ok) { s.superTil = Date.now() + SUPER_MS; s.inv += 4; g.score += 100; setMsg('⛏️ Super pickaxe for 20 s! +4 blocks'); sfx.win(); }
    else { s.inv += 2; setMsg('+2 blocks. Keep going!'); }
    g.last = 0; g.running = true;
  };
  /* 🎵 music follows the game: on while playing (quieter during a question, faster in the last 15 s), off otherwise */
  const playing = phase === 'play' || phase === 'tut';
  const fast = phase === 'play' && G.current.left < 15000;
  useEffect(() => { if (playing && song !== 'off') bqMusic(song, { fast, duck: !!q }); else bqMusicStop(); }, [playing, song, fast, !!q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = () => { if (document.hidden) bqMusicStop(); else if ((PH.current === 'play' || PH.current === 'tut') && song !== 'off') bqMusic(song); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, [song]);
  useEffect(() => () => bqMusicStop(), []);
  const nextSong = () => { const i = BQ_MUSIC.indexOf(song); const n = BQ_MUSIC[(i + 1) % BQ_MUSIC.length]; setSong(n); store.set('bq.music', n); };
  const toggleHints = () => { setHintsOn(!hintsOn); store.set('bq.hints', !hintsOn); };
  /* keys */
  useEffect(() => {
    const K: Record<string, string> = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowDown: 'D', s: 'D', S: 'D', ArrowUp: 'U', w: 'U', W: 'U', ' ': 'B', b: 'B', B: 'B', x: 'Dig', X: 'Dig', Enter: 'Dig' };
    const f = (e: KeyboardEvent) => { const a = K[e.key]; if (a && (phase === 'play' || phase === 'tut') && !q) { e.preventDefault(); act(a); } };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [phase, q]);
  /* game loop: actions every 110 ms, falling every 90 ms, trees every 160 ms, drawing ~30 fps */
  useEffect(() => {
    let raf = 0; let alive = true; let lastDraw = 0; let hudAt = 0; let fitT = 0; let fitN = 0; let bg: HTMLCanvasElement | null = null; let bgVer = -1; let bgT = 0; let sky: HTMLCanvasElement | null = null; let skyKey = '';
    const loop = (ts: number) => {
      if (!alive) return; raf = requestAnimationFrame(loop);
      const g = G.current; const now = Date.now(); let s = S.current; const ph = PH.current; const tut = ph === 'tut';
      if (g.running && !document.hidden && (ph === 'play' || tut)) {
        const dt = g.last ? Math.min(100, now - g.last) : 0; g.last = now; if (!tut) g.left -= dt;
        if (now - g.fallAt > 90) {
          g.fallAt = now; bqFall(s); bqSand(s);
          if (bqLava(s)) { g.shakeAt = now; sfx.bad(); setMsg('🔥 Too hot! Back to the start (−2 blocks).'); g.queue = []; }
          for (const it of bqItems(s)) { s.inv = Math.min(99, s.inv + 1); g.score += 20; sfx.coin(); floatText(g.P, '+20', it.x ?? s.x, (it.y ?? s.y) - 0.4, now, '#FF8FA0'); setMsg('🍎 Apple! +1 block, +20'); }
        }
        if (now - (g.airAt || 0) > 700) { g.airAt = now; // 🫧 air under water
          const a = bqAir(s);
          if (a === 'drown') { sfx.bad(); setMsg('😵 Out of air! Back to the start (−2 blocks).'); g.queue = []; }
          else if (a === 'low') { sfx.tick(); setMsg('🫧 Air is low! ⬆️ Swim up!'); }
        }
        if (s.slimes && s.slimes.length && now - g.slimeAt > 600) {
          g.slimeAt = now; const was = s.inv; const cool = now - g.hurtAt <= 1200;
          if (bqSlimes(s) === 'hurt') { if (cool) s.inv = was; else { g.hurtAt = now; sfx.bad(); setMsg('🟢 A slime bumped you! −2 blocks. Walk into slimes to bonk them!'); } }
        }
        if (now - g.treeAt > 160 && g.treeVer !== s.ver) {
          g.treeAt = now; const r = bqTree(s);
          if (!r) g.treeVer = s.ver;
          else { burstChunks(g.P, r.k === 'log' ? WOOD : LEAF, r.x, r.y, now, low); if (r.k === 'log') { sfx.pop(); setMsg('🌳 Timber! The log goes in your 🎒 bag.'); } }
        }
        if (g.queue.length && now - g.actAt > 110) {
          g.actAt = now; const a = g.queue.shift()!;
          /* remember the blocks around the hero, so we can see what was dug (chunks fly) or built (it pops in) */
          const near = [[s.x, s.y], [s.x - 1, s.y], [s.x + 1, s.y], [s.x, s.y + 1], [s.x, s.y - 1], [s.x - 1, s.y - 1], [s.x + 1, s.y - 1]].map(([qx, qy]) => [qx, qy, qx >= 0 && qx < BW && qy >= 0 && qy < BH ? s.t[qy][qx] : -1]);
          const r = bqAct(s, a, now);
          near.forEach(([qx, qy, v0]) => { if (v0 < 0) return; const v1 = s.t[qy][qx]; if (v0 && v0 !== WATER && v0 !== LAVA && !v1) burstChunks(g.P, v0, qx, qy, now, low); else if (!v0 && v1 === BLOCK) g.pops.push({ x: qx, y: qy, t: now }); });
          if (r === 'walk' || r === 'step') g.walkAt = now;
          if (r === 'dig' || r === 'gem' || r === 'hit' || r === 'gold' || r === 'log') { (r === 'gem' || r === 'gold' ? sfx.coin : r === 'hit' ? sfx.tick : sfx.pop)(); g.swingAt = now; if (r !== 'hit') g.shakeAt = now; }
          if (r === 'gem') { g.score += 50; floatText(g.P, '+50', s.x, s.y - 0.5, now, '#5CF2DF'); setMsg(`💎 ${s.gems} / ${s.need}`); }
          if (r === 'gold') { g.score += 30; floatText(g.P, '+30', s.x, s.y - 0.5, now, '#FFD34D'); setMsg('✨ Gold! +30'); }
          if (r === 'bonk') { g.score += 20; floatText(g.P, '+20', s.x + s.face, s.y - 0.4, now, '#7CF29B'); sfx.boing(); setMsg('🟢 Bonk! +20'); }
          if (r === 'swim') sfx.flip();
          if (r === 'build') sfx.roll(0.3); if (r === 'nobag') setMsg('🎒 No blocks! Dig ⛏️ to get more.'); if (r === 'rock') setMsg('That rock is too hard!');
        }
        const ci = s.chests.findIndex(c => c[0] === s.x && c[1] === s.y);
        if (ci >= 0) { s.chests.splice(ci, 1); s.opened++; s.ver++; sfx.coin(); const nq = hooks.ask(); if (nq) { g.running = false; g.queue = []; setQ(nq); } else { s.inv += 2; } }
        const party = () => { confetti(g.P, s.x + 0.5, s.y, now, low ? 24 : 60); };
        if (tut) {
          const st = TUT[g.step];
          if (st && st.ok(s)) { g.step++; sfx.good(); if (g.step >= TUT.length) { party(); sfx.win(); say('Great job! You can play now!'); g.running = false; setPhase('tutdone'); } }
          const nst = TUT[g.step]; if (nst && g.said !== g.step) { g.said = g.step; say(plain(nst.hint(s).en)); }
        } else if (bqDone(s)) {
          g.done++; const bonus = 300 + Math.ceil(Math.min(g.left, 90000) / 1000) * 2; g.score += bonus; sfx.win(); say(s.goal === 'house' ? 'What a nice house!' : 'Great job!'); party(); floatText(g.P, '+' + bonus, s.x, s.y - 0.8, now);
          setBanner({ k: now, t: s.goal === 'house' ? '🏠 What a house!' : s.goal === 'gems' ? '💎 Gems found!' : s.goal === 'star' ? '⭐ You made it!' : '🌉 Crossed!' });
          const nl = s.level + 1; s = bqNew(nl, undefined, nightNext(nl)); s.superTil = S.current.superTil; S.current = s; g.queue = []; goalMsg(s);
        }
        if (!tut && g.left <= 0) { g.left = 0; finish(); }
        if (ts - hudAt > 250) { hudAt = ts; force(z => z + 1); }
      } else g.last = 0;
      if (ts - lastDraw < 32) return; lastDraw = ts;
      const c = cv.current, box = wrap.current; if (!c || !box) return;
      if (!fitT || ++fitN % 15 === 0) fitT = fitTile(box); const t = fitT;
      const cw = t * BW, ch = t * BH; const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== cw * dpr || c.height !== ch * dpr) { c.width = cw * dpr; c.height = ch * dpr; c.style.width = cw + 'px'; c.style.height = ch + 'px'; }
      (c as any).__bq = s; (c as any).__bqg = g; // lets the kit's browser test read the world
      if (!(c as any).__bqSet) (c as any).__bqSet = (lv: number, goal: string, night: boolean) => { const n = bqNew(lv, goal, night); S.current = n; }; // test hook: jump to a world
      // 🎨 v3 art (bqart.ts): sky + hills (cached), clouds or stars (live), clay terrain (cached, redrawn when a block changes), then live things
      const skyId = (s.night ? 'n' : 'd') + t + ':' + cw + ':' + dpr;
      if (!sky || skyKey !== skyId) { sky = sky || document.createElement('canvas'); sky.width = cw * dpr; sky.height = ch * dpr; const k = sky.getContext('2d')!; k.setTransform(dpr, 0, 0, dpr, 0, 0); drawSky(k, s, t, cw, ch); skyKey = skyId; }
      if (!bg || bgVer !== s.ver || bgT !== t || bg.width !== cw * dpr) {
        bg = bg || document.createElement('canvas'); bg.width = cw * dpr; bg.height = ch * dpr; bgVer = s.ver; bgT = t;
        const b = bg.getContext('2d')!; b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, cw, ch);
        if (s.house) houseLeft(s).forEach(([hx, hy]) => { b.save(); b.strokeStyle = s.night ? '#FFE58A' : '#7A522A'; b.lineWidth = Math.max(2, t / 12); b.setLineDash([t / 6, t / 8]); b.strokeRect(hx * t + 3, hy * t + 3, t - 6, t - 6); b.fillStyle = s.night ? 'rgba(255,229,138,.12)' : 'rgba(255,255,255,.28)'; b.fillRect(hx * t + 3, hy * t + 3, t - 6, t - 6); b.restore(); });
        drawTerrain(b, s, t);
      }
      const x = c.getContext('2d'); if (!x) return;
      const shk = !REDUCED && now - g.shakeAt < 150 ? t * 0.07 : 0; const ox = shk ? (Math.random() - .5) * shk : 0, oy = shk ? (Math.random() - .5) * shk : 0;
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(sky, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawAtmos(x, s, t, cw, ch, now, low);
      x.translate(ox, oy); x.drawImage(bg, 0, 0, cw, ch);
      drawFluids(x, s, t, now); if (!low) drawGlints(x, s, t, now);
      g.pops = g.pops.filter(p => now - p.t < 260); g.pops.forEach(p => { const k = (now - p.t) / 260; const e = t * 0.14 * (1 - k); x.fillStyle = `rgba(255,255,255,${0.75 * (1 - k)})`; x.fillRect(p.x * t - e, p.y * t - e, t + e * 2, t + e * 2); });
      for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) if (s.hp[yy][xx] > 0) { x.strokeStyle = '#16203F'; x.lineWidth = 2; x.beginPath(); x.moveTo(xx * t + t * .2, yy * t + t * .3); x.lineTo(xx * t + t * .5, yy * t + t * .55); x.lineTo(xx * t + t * .8, yy * t + t * .4); if (s.hp[yy][xx] > 1) { x.moveTo(xx * t + t * .5, yy * t + t * .55); x.lineTo(xx * t + t * .45, yy * t + t * .85); } x.stroke(); }
      s.chests.forEach(([cx, cy]) => drawChest(x, cx, cy, t, now));
      s.items.forEach(it => drawApple3(x, it.x, it.y, t, now));
      if (s.star) drawStar(x, s.star[0], s.star[1], t, now);
      if (s.slimes) s.slimes.forEach(m => drawSlime(x, m, t, now));
      /* the hero glides from tile to tile, squashes when it lands, swings the pickaxe when it digs */
      if (g.rx == null || Math.abs(g.rx - s.x) > 2.5 || Math.abs(g.ry - s.y) > 2.5) { g.rx = s.x; g.ry = s.y; }
      g.rx += (s.x - g.rx) * 0.4; g.ry += (s.y - g.ry) * 0.4; if (Math.abs(s.x - g.rx) < 0.02) g.rx = s.x; if (Math.abs(s.y - g.ry) < 0.02) g.ry = s.y;
      const grounded = solid(s, s.x, s.y + 1);
      if (grounded && g.fallingY != null && s.y > g.fallingY) { g.squashAt = now; dust(g.P, s.x, s.y, now); }
      g.fallingY = grounded ? null : (g.fallingY == null ? s.y : Math.min(g.fallingY, s.y));
      const sq = !REDUCED && now - g.squashAt < 220 ? Math.sin(((now - g.squashAt) / 220) * Math.PI) : 0;
      const sw = now - g.swingAt < 200 ? Math.sin(((now - g.swingAt) / 200) * Math.PI) : 0;
      drawMiner(x, (g.rx + .5) * t, (g.ry + .5) * t, t, { face: s.face, now, sup: now < s.superTil, walk: now - g.walkAt < 200 || Math.abs(g.rx - s.x) > 0.05, swing: sw, squash: sq, night: !!s.night, swim: underWater(s), grounded });
      if (underWater(s)) { x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = Math.max(1.5, t / 18); // 🫧 bubbles rising from the hero
        for (let i = 0; i < 3; i++) { const k = ((now / 900) + i / 3) % 1; x.beginPath(); x.arc((g.rx + .5 + s.face * .25 + Math.sin(k * 6 + i) * .08) * t, (g.ry + .1 - k * .9) * t, t * (.06 + .03 * i), 0, 7); x.stroke(); } }
      if (s.night) { drawNight(x, s, t, cw, ch, dpr, (g.rx + .5) * t + ox, (g.ry + .4) * t + oy, now); if (!low) fireflies(x, t, cw, now);
        if (s.slimes) s.slimes.forEach(m => { x.fillStyle = 'rgba(124,242,155,.95)'; x.beginPath(); x.arc((m.x + .33) * t, (m.y + .62) * t, t * .06, 0, 7); x.arc((m.x + .67) * t, (m.y + .62) * t, t * .06, 0, 7); x.fill(); }); }
      drawParts(x, g.P, t, now);
      // 💡 the yellow arrow shows where to go / what to use
      const ph2 = PH.current; const hon = ph2 === 'tut' || (ph2 === 'play' && HR.current);
      if (hon && !document.querySelector('.fz-block .fz-gate')) { const h = ph2 === 'tut' ? (TUT[g.step] ? TUT[g.step].hint(s) : null) : bqHint(s); if (h && h.at) drawArrow(x, h.at[0], h.at[1], t, now); }
    };
    raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const s = S.current; const g = G.current; const sup = Date.now() < s.superTil; const tut = phase === 'tut';
  const goal = tut ? `🎓 ${Math.min(g.step + 1, TUT.length)}/${TUT.length}` : s.goal === 'gems' ? `💎 ${s.gems}/${s.need}` : s.goal === 'house' ? `🏠 ${(s.house || []).length - houseLeft(s).length}/${(s.house || []).length}` : s.goal === 'star' ? '⭐ Climb!' : '🌉 Cross!';
  const showHint = tut || (phase === 'play' && (hintsOn || demo));
  const hint: Hint | null = showHint && !q ? (tut ? (TUT[g.step] ? TUT[g.step].hint(s) : null) : bqHint(s)) : null;
  const glow = (k: string) => (hint && hint.k === k ? ' bq-glow' : '');
  /* hold a button = keep doing it */
  const hold = (a: string) => ({
    onPointerDown: (e: any) => { e.preventDefault(); act(a); clearInterval(G.current.holdT); G.current.holdT = setInterval(() => act(a), 170); },
    onPointerUp: () => clearInterval(G.current.holdT), onPointerLeave: () => clearInterval(G.current.holdT), onPointerCancel: () => clearInterval(G.current.holdT),
  });
  useEffect(() => () => clearInterval(G.current.holdT), []);
  return (
    <div className="fz-game fz-block">
      <style>{CSS}</style>
      <div className="fz-hud">{!tut && <span>⏱️ {clock(g.left)}</span>}{s.night && !tut && <span title="Night">🌙</span>}<span>🎯 {goal}</span><span className="bq-pop" key={'inv' + s.inv}>🎒 {s.inv}</span>{!tut && <span>🏁 {g.done}</span>}{!tut && <span className="bq-pop bq-gold" key={'sc' + g.score}>⭐ {g.score}</span>}{sup && <span>⛏️✨</span>}{underWater(s) && <span className="bq-air" title="Air" aria-label={'Air ' + (s.air ?? AIR_MAX)}>{'🫧'.repeat(Math.max(0, Math.ceil((s.air ?? AIR_MAX) / 2)))}</span>}
        {(phase === 'play' || tut) && <span className="bq-chips">{!tut && <button className="u-btn bq-chip" aria-pressed={hintsOn || demo} disabled={demo} onClick={toggleHints} title={demo ? 'Hints are always on in the demo' : 'Show what to press'}>💡 {hintsOn || demo ? 'Hints on' : 'Hints off'}</button>}
          <button className="u-btn bq-chip" onClick={nextSong} aria-label="Music">{song === 'off' ? '🔇 Music off' : SONGS[song].label}</button></span>}</div>
      {hint && hint.en ? <p className={'bq-hint' + (tut ? ' tut' : '')} aria-live="polite"><b>{tut ? '🎓' : '💡'}</b> {hint.en} <span lang="ja">{hint.ja}</span></p>
        : <p className="u-center u-small bq-help">⬅️➡️ walk · ⬇️ dig down · ⬆️ build up (climb) · 🧱 build in front (bridge). Open ❓ chests for a super pickaxe! <span lang="ja">あるく・ほる・つむ！❓で正解するとスーパーつるはし！</span></p>}
      <div className="bq-play">
        <div className="bq-wrap" ref={wrap}
          onTouchStart={e => { const t = e.touches[0]; touch.current = [t.clientX, t.clientY, Date.now()]; }}
          onTouchEnd={e => { const s0 = touch.current; touch.current = null; if (!s0 || !(phase === 'play' || phase === 'tut')) return; const t = e.changedTouches[0]; const dx = t.clientX - s0[0], dy = t.clientY - s0[1];
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) { act('B'); return; }
            act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }}>
          <canvas ref={cv} className="bq-canvas" aria-label="Block world" />
          {banner && <div className="bq-banner" key={banner.k} aria-live="polite"><span>{banner.t}</span></div>}
          {msg && (phase === 'play' || tut) && <p className="fz-msg bq-msg" aria-live="polite">{msg}</p>}
          {phase === 'start' && <div className="bq-over bq-start"><p className="bq-logo" aria-label="Block Quest">{Array.from('Block Quest').map((ch, i) => ch === ' ' ? <i key={i} className="bq-gap" /> : <span key={i} style={{ ['--i' as any]: i }}>{ch}</span>)}</p>
            <p>Goals: ⭐ climb to the star · 💎 find 3 gems · 🌉 cross the gap · 🏠 build a house</p>
            <label className="bq-time">⏱️ Round <select value={secs} onChange={e => pickTime(+e.target.value)} aria-label="Round length">{BQ_TIMES.map(v => <option key={v} value={v}>{tLabel(v)}</option>)}</select></label>
            <p lang="ja" className="u-small">ほって、つんで、ゴールをめざそう！</p>
            {demo && <p className="bq-demonote">🧪 Demo: try <b>🎓 Learn to play</b> first. It shows every button, step by step. 💡 Hints stay on in the demo.</p>}
            <div className="u-row">{demo ? <><button className="u-btn u-main" onClick={learn}>🎓 Learn to play</button><button className="u-btn" onClick={start}>▶ Start</button></>
              : <><button className="u-btn u-main" onClick={start}>▶ Start</button><button className="u-btn" onClick={learn}>🎓 Learn to play</button></>}</div></div>}
          {phase === 'tutdone' && <div className="bq-over">
            <p className="bq-big">🎉 You can play!</p>
            <p>⬆️ <b>Build up</b> = climb · 🧱 <b>Build</b> = bridge · ⬇️ dig down</p>
            <p className="u-small">🟨 Sand falls! 🌳 Cut a tree trunk: Timber! ✨ Gold +30 · 🍎 +1 block</p>
            <p lang="ja" className="u-small">⬆️ のぼる・🧱 はし・⬇️ ほる。砂はおちるよ！</p>
            <div className="u-row"><button className="u-btn u-main" onClick={start}>▶ Start the game</button><button className="u-btn" onClick={learn}>🔁 Practise again</button></div>
          </div>}
          {phase === 'over' && <div className="bq-over">
            <p className="bq-big">{g.done ? '🏆 Great building!' : '⏱️ Time’s up!'}</p>
            <p>🏁 Goals done: <b>{g.done}</b> · 💎 gems: <b>{s.gems}</b></p>
            <p><b>⭐ {g.score}</b> points <span className="u-small">({tLabel(secs)})</span></p>
            <label className="bq-time">⏱️ Next round <select value={secs} onChange={e => pickTime(+e.target.value)} aria-label="Round length">{BQ_TIMES.map(v => <option key={v} value={v}>{tLabel(v)}</option>)}</select></label>
            <div className="u-row"><button className="u-btn u-main" onClick={start}>🔁 Play again</button><button className="u-btn" onClick={() => hooks.done(g.score, stats.c, stats.a)}>🏁 Finish</button></div>
          </div>}
        </div>
        {(phase === 'play' || tut) && <div className="bq-side">
          <div className="fz-swpad bq-pad">
            <span /><button className={'u-btn' + glow('U')} {...hold('U')} aria-label="Build up">⬆️<small>build up</small></button><span />
            <button className={'u-btn' + glow('L')} {...hold('L')} aria-label="Left">⬅️<small>walk</small></button><span /><button className={'u-btn' + glow('R')} {...hold('R')} aria-label="Right">➡️<small>walk</small></button>
            <span /><button className={'u-btn' + glow('D')} {...hold('D')} aria-label="Dig down">⬇️<small>dig down</small></button><span />
          </div>
          <div className="u-row"><button className={'u-btn bq-act' + glow('Dig')} {...hold('Dig')}>⛏️ Dig<small>in front</small></button><button className={'u-btn bq-act build' + glow('B')} {...hold('B')}>🧱 Build<small>in front</small></button></div>
          <div className="u-row bq-tools">
            {!tut && <button className="u-btn" onClick={() => { const n = bqNew(S.current.level, S.current.goal, !!S.current.night); n.superTil = S.current.superTil; n.inv = Math.max(n.goal === 'house' ? 8 : 3, S.current.inv); S.current = n; goalMsg(n); }}>🔄 New world</button>}
            {tut ? <button className="u-btn" onClick={() => { G.current.running = false; setPhase('start'); }}>✕ Stop practice</button> : <button className="u-btn" onClick={finish}>🏁 Finish</button>}
          </div>
        </div>}
      </div>
      {phase === 'start' && <div className="bq-guide" aria-label="How to play">
        <p className="bq-gtitle">🎮 What the buttons do <span lang="ja">（ボタンのつかいかた）</span></p>
        {GUIDE.map(([k, n, en, ja]) => <div key={n} className="bq-grow"><span className="bq-gkey">{k}</span><span><b>{n}</b>: {en}<br /><span lang="ja" className="u-small">{ja}</span></span></div>)}
        <p className="u-small bq-gfoot">Keyboard: arrows (or W A S D) · Space = 🧱 Build · X = ⛏️ Dig. Tablet: swipe to walk / dig / build up, tap the world = 🧱 Build. Hold a button to keep going.</p>
      </div>}
      {q && <Gate q={q} title="❓ Answer for a super pickaxe!" ja="正解するとスーパーつるはし！" onDone={gateDone} />}
    </div>
  );
}

const CSS = `
.fz-block .bq-help{ margin:.2rem 0!important; }
.fz-block .bq-hint{ margin:.25rem auto!important; max-width:880px; padding:.3rem .7rem; border:3px solid #16203F; border-radius:12px; background:#FFF6CF; color:#16203F; font-weight:700; line-height:1.35; text-align:center; font-size:.95rem; }
.fz-block .bq-hint.tut{ background:#E7F0FF; }
.fz-block .bq-hint [lang=ja]{ display:block; font-weight:600; font-size:.85em; opacity:.85; }
@media (min-width:900px){ .fz-block .bq-hint{ font-size:.9rem; padding:.2rem .7rem; } .fz-block .bq-hint [lang=ja]{ display:inline; margin-left:.4rem; } }
.fz-block .bq-play{ display:flex; flex-direction:column; align-items:center; }
.fz-block .bq-wrap{ position:relative; width:min(100%, 880px); display:flex; justify-content:center; touch-action:none; user-select:none; -webkit-user-select:none; margin:.3rem auto; }
.fz-block .bq-canvas{ display:block; border:4px solid var(--u-line); border-radius:14px; box-shadow:0 5px 0 var(--u-shade); background:#8FD3FF; }
.fz-block .bq-msg{ position:absolute; left:50%; top:.5rem; transform:translateX(-50%); margin:0!important; width:max-content; max-width:88%; padding:.2rem .6rem; border-radius:10px; background:rgba(255,255,255,.93); color:#16203F; border:2px solid #16203F; pointer-events:none; font-size:.9rem; }
.fz-block .bq-over{ position:absolute; inset:4px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.25rem; background:rgba(255,255,255,.92); border-radius:12px; text-align:center; padding:.6rem; color:#16203F; overflow:auto; }
.fz-block .bq-over p{ margin:.12rem 0!important; }
.fz-block .bq-time{ font-weight:700; font-size:.9rem; display:inline-flex; gap:.35rem; align-items:center; }
.fz-block .bq-time select{ font:inherit; padding:.1rem .35rem; border:2px solid #16203F; border-radius:8px; background:#fff; color:#16203F; }
.fz-block .bq-demonote{ background:#EFE6FF; border:2px solid #7C3AED; border-radius:10px; padding:.2rem .5rem; font-size:.85rem; }
.fz-block .bq-big{ font-family:var(--u-display); font-size:clamp(1.6rem,5vw,2.4rem); margin:.2rem 0!important; }
.fz-block .bq-side{ display:flex; flex-direction:column; align-items:center; gap:.3rem; }
.fz-block .bq-side .fz-swpad{ margin:.2rem auto; } .fz-block .bq-side .u-btn{ touch-action:none; -webkit-user-select:none; user-select:none; color:var(--u-ink); }
.fz-block .bq-pad .u-btn, .fz-block .bq-act{ display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1.05; }
.fz-block .bq-side small{ display:block; font-size:.62rem; font-weight:800; letter-spacing:.01em; opacity:.8; margin-top:.1rem; white-space:nowrap; }
.fz-block .bq-act{ min-width:6.5rem; font-size:1.1rem; padding:.4rem .8rem; }
.fz-block .bq-act.build{ background:#E7C07A!important; border-color:#B8904C!important; color:#16203F!important; }
.fz-block .bq-tools{ flex-wrap:wrap; justify-content:center; gap:.35rem; } .fz-block .bq-tools .u-btn{ font-size:.85rem; padding:.3rem .6rem; }
.fz-block .fz-hud{ align-items:center; }
.fz-block .bq-chips{ display:inline-flex; gap:.35rem; flex-wrap:wrap; justify-content:center; }
.fz-block .bq-chip{ font-size:.8rem; padding:.2rem .55rem; margin:0; color:var(--u-ink); box-shadow:0 3px 0 var(--u-shade); }
.fz-block .bq-chip[aria-pressed="true"]{ background:#FFF6CF!important; } .fz-block .bq-chip:disabled{ opacity:1; }
.fz-block .bq-glow{ position:relative; z-index:1; box-shadow:0 0 0 4px #FFD23F, 0 0 14px 4px rgba(255,210,63,.9)!important; animation:bqglow 1s ease-in-out infinite; }
@keyframes bqglow{ 50%{ transform:scale(1.07); } }
@media (prefers-reduced-motion:reduce){ .fz-block .bq-glow{ animation:none; } }
.fz-block .bq-guide{ max-width:720px; margin:.4rem auto 0; padding:.5rem .7rem; border:3px solid var(--u-line); border-radius:14px; background:var(--u-card); color:var(--u-ink); }
.fz-block .bq-gtitle{ font-weight:800; margin:.1rem 0 .3rem!important; text-align:center; }
.fz-block .bq-grow{ display:flex; gap:.6rem; align-items:flex-start; padding:.3rem 0; border-top:1px dashed var(--u-line); line-height:1.35; font-weight:500; font-size:.95rem; }
.fz-block .bq-gkey{ flex:0 0 3.6rem; text-align:center; font-size:1.25rem; background:var(--u-soft, #EEF3FF); border:2px solid var(--u-line); border-radius:10px; padding:.1rem 0; }
.fz-block .bq-gfoot{ margin:.3rem 0 0!important; text-align:center; font-weight:500; }
@media (max-width:520px){ .fz-block .bq-over{ font-size:.82rem; gap:.1rem; padding:.3rem; } .fz-block .bq-big{ font-size:1.35rem!important; margin:0!important; } .fz-block .bq-over .u-btn{ padding:.35rem .9rem; } .fz-block .bq-hint{ font-size:.82rem; padding:.25rem .5rem; } .fz-block .bq-demonote{ font-size:.75rem; } }
@media (min-width:700px) and (min-aspect-ratio:5/4){ .fz-block .bq-play{ flex-direction:row; justify-content:center; gap:1.2rem; } .fz-block .bq-wrap{ width:auto; flex:0 1 auto; } .fz-block .bq-side .fz-swpad{ grid-template-columns:repeat(3,3.6rem); } .fz-block .bq-pad .u-btn{ font-size:1.3rem; padding:.3rem 0; } .fz-block .bq-side small{ font-size:.56rem; } .fz-block .bq-act{ padding:.3rem .7rem; } }

/* ===== v3 look (2026-11): clay blocks + springy motion (transitions.dev tokens) ===== */
.fz-block{ --bq-ink:#1F2547; --bq-fast:250ms; --bq-emph:500ms; --bq-smooth:cubic-bezier(.22,1,.36,1); --bq-bounce:cubic-bezier(.34,1.36,.64,1); --bq-gold:#FFC93C; }
.fz-block .bq-canvas{ border:5px solid var(--bq-ink); border-radius:22px; box-shadow:0 8px 0 rgba(31,37,71,.85), 0 18px 34px -12px rgba(31,37,71,.55); background:#BDE6FF; }
.fz-block .fz-hud{ gap:.4rem; flex-wrap:wrap; justify-content:center; }
.fz-block .fz-hud > span:not(.bq-chips){ display:inline-flex; align-items:center; gap:.25rem; padding:.18rem .7rem; border-radius:999px; background:#fff; color:var(--bq-ink); font-weight:800;
  border:3px solid var(--bq-ink); box-shadow:0 3px 0 var(--bq-ink), inset 0 -3px 0 rgba(31,37,71,.08); font-variant-numeric:tabular-nums; }
.fz-block .fz-hud > span.bq-gold{ background:linear-gradient(#FFF1B8,#FFD45E); }
.fz-block .bq-pop{ animation:bqPop var(--bq-emph) var(--bq-bounce); }
@keyframes bqPop{ 0%{ transform:scale(.82); } 55%{ transform:scale(1.12); } 100%{ transform:scale(1); } }
.fz-block .bq-msg{ border:3px solid var(--bq-ink)!important; border-radius:14px!important; box-shadow:0 4px 0 var(--bq-ink); font-weight:800; animation:bqToast var(--bq-fast) var(--bq-smooth); }
@keyframes bqToast{ from{ opacity:0; transform:translate(-50%,-8px); filter:blur(2px); } to{ opacity:1; transform:translate(-50%,0); filter:blur(0); } }
.fz-block .bq-banner{ position:absolute; inset:0; display:grid; place-items:center; pointer-events:none; z-index:3; }
.fz-block .bq-banner span{ font:900 clamp(1.8rem,6vw,3.4rem)/1 var(--u-display,"Fredoka",system-ui); color:#fff; padding:.35em .7em; border-radius:22px;
  background:linear-gradient(#FFB938,#FF7A1A); border:5px solid var(--bq-ink); box-shadow:0 7px 0 var(--bq-ink); -webkit-text-stroke:2px var(--bq-ink); paint-order:stroke fill;
  animation:bqBanner 1.7s var(--bq-bounce) both; }
@keyframes bqBanner{ 0%{ transform:scale(.3) rotate(-8deg); opacity:0; } 18%{ transform:scale(1.08) rotate(2deg); opacity:1; } 28%{ transform:scale(1) rotate(0); } 82%{ transform:scale(1); opacity:1; } 100%{ transform:scale(.9) translateY(-14px); opacity:0; } }
.fz-block .bq-over{ background:linear-gradient(160deg,rgba(255,255,255,.86),rgba(234,246,255,.86)); -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); border-radius:18px; }
.fz-block .bq-over .u-btn{ border-radius:16px; transition:transform 200ms var(--bq-bounce), box-shadow 200ms var(--bq-smooth); }
.fz-block .bq-logo{ display:flex; gap:.18rem; justify-content:center; flex-wrap:wrap; margin:.1rem 0 .4rem!important; }
.fz-block .bq-logo span{ --c1:#8EE36B; --c2:#43A84D; display:grid; place-items:center; width:clamp(1.9rem,6vw,2.9rem); aspect-ratio:1; border-radius:10px;
  font:900 clamp(1.2rem,4vw,1.9rem)/1 var(--u-display,"Fredoka",system-ui); color:#fff; -webkit-text-stroke:1.5px var(--bq-ink); paint-order:stroke fill;
  background:linear-gradient(var(--c1) 0 38%, #B98552 38% 100%); border:3px solid var(--bq-ink); box-shadow:0 4px 0 var(--bq-ink), inset 0 3px 0 rgba(255,255,255,.4);
  animation:bqDrop var(--bq-emph) var(--bq-bounce) both; animation-delay:calc(var(--i) * 40ms); }
.fz-block .bq-logo span:nth-child(3n+2){ background:linear-gradient(#CDD3DE,#949CAF); }
.fz-block .bq-logo span:nth-child(4n+3){ background:linear-gradient(#FFE27A,#F6B73C); }
.fz-block .bq-logo .bq-gap{ width:.5rem; }
@keyframes bqDrop{ 0%{ transform:translateY(-60px) rotate(-10deg); opacity:0; } 70%{ opacity:1; } 100%{ transform:translateY(0) rotate(0); opacity:1; } }
.fz-block .bq-side .u-btn{ border-radius:18px; border-width:3px; box-shadow:0 5px 0 var(--bq-ink); transition:transform 120ms var(--bq-smooth), box-shadow 120ms var(--bq-smooth); }
.fz-block .bq-side .u-btn:active{ transform:translateY(4px) scale(.97); box-shadow:0 1px 0 var(--bq-ink); }
.fz-block .bq-pad .u-btn{ background:linear-gradient(#FFFFFF,#E9F1FF)!important; }
.fz-block .bq-act{ background:linear-gradient(#DDE3EE,#B4BBCA)!important; }
.fz-block .bq-act.build{ background:linear-gradient(#FFE2B0,#F2B868)!important; border-color:var(--bq-ink)!important; }
.fz-block .bq-hint{ border-radius:16px!important; box-shadow:0 4px 0 var(--bq-ink); animation:bqIn var(--bq-fast) var(--bq-smooth); }
@keyframes bqIn{ from{ opacity:0; transform:translateY(-8px); filter:blur(2px); } to{ opacity:1; transform:none; filter:blur(0); } }
@media (prefers-reduced-motion:reduce){ .fz-block .bq-pop, .fz-block .bq-msg, .fz-block .bq-banner span, .fz-block .bq-logo span, .fz-block .bq-hint{ animation:none!important; } }
`;
