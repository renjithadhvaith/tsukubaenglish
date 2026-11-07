// @ts-nocheck -- checked by Learning Hub tests (tsc build + Chromium); skip strict type rules for this game file
/* 💃 Living Words: every word acts out its meaning. "jump" jumps, "big" grows, "slow" crawls, "cold" shivers and snows,
   "windy" blows its letters away… Three ways to play:
   👀 Watch  – the word (and its 3D picture) acts, the voice says it; the class copies the move.
   🙋 Act first – the word stands still: everyone acts it out in 3-2-1, then the word shows how.
   🤔 Guess  – Mochi (our blob friend) acts a word with no letters. Which word is it? 8 rounds, stars.
   Pure Web Animations (built into the browser): no library, nothing extra to download. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { Pic } from '../components/ui';
import { speakLine, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './livingwords.css';
import { vocabArtFor } from '../data/vocabEmoji';

type Step = [t: 'A' | 'L' | 'W' | 'P', kf: any[] | ((i: number, n: number) => any[]), dur: number, o?: { st?: number; it?: number; ez?: string; d?: number }];
type Fx = [e: string, mode: 'rise' | 'fall' | 'burst' | 'trail' | 'drop' | 'big' | 'across' | 'orbit', n: number, d?: number];
type Act = { tint?: string; steps: Step[]; fx?: Fx[]; cue: string };

const up = (y: string) => [{ transform: 'translateY(0)' }, { transform: `translateY(${y})`, offset: 0.4 }, { transform: 'translateY(0)' }];
const shake = (px: number) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => ({ transform: `translateX(${k === 8 ? 0 : (k % 2 ? -px : px)}px)` }));
const scaleTo = (s: string, hold = 0.75) => [{ transform: 'scale(1)' }, { transform: `scale(${s})`, offset: 0.35 }, { transform: `scale(${s})`, offset: hold }, { transform: 'scale(1)' }];

/* the acting book: one entry per meaning; cue = what the class does (said on screen) */
export const ACTS: Record<string, Act> = {
  jump: { cue: 'Jump!', steps: [['L', up('-70%'), 700, { st: 70, it: 2, ez: 'cubic-bezier(.3,1.6,.5,1)' }], ['P', up('-45%'), 700, { it: 2 }]], fx: [['✨', 'burst', 6, 500]] },
  run: { cue: 'Run on the spot!', steps: [['A', [{ transform: 'translateX(0) skewX(0)' }, { transform: 'translateX(-6%) skewX(12deg)', offset: 0.15 }, { transform: 'translateX(140%) skewX(-18deg)', offset: 0.45 }, { transform: 'translateX(-140%) skewX(-18deg)', offset: 0.46 }, { transform: 'translateX(0) skewX(0)' }], 1700, { ez: 'ease-in-out' }]], fx: [['💨', 'trail', 5]] },
  walk: { cue: 'Walk on the spot!', steps: [['A', [{ transform: 'translateX(-18%)' }, { transform: 'translateX(18%)' }], 2200, { ez: 'linear' }], ['L', (i) => [{ transform: 'translateY(0)' }, { transform: `translateY(${i % 2 ? -14 : 0}%)` }, { transform: 'translateY(0)' }, { transform: `translateY(${i % 2 ? 0 : -14}%)` }, { transform: 'translateY(0)' }], 550, { it: 4 }]], fx: [['👣', 'trail', 4]] },
  swim: { cue: 'Swim with your arms!', tint: '#1e88e5', steps: [['L', [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-22%) rotate(-8deg)' }, { transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(22%) rotate(8deg)' }, { transform: 'translateY(0) rotate(0)' }], 900, { st: 90, it: 2 }], ['A', [{ transform: 'translateX(-10%)' }, { transform: 'translateX(10%)' }], 1800]], fx: [['🫧', 'rise', 8], ['🌊', 'big', 1]] },
  fly: { cue: 'Flap your wings!', steps: [['A', [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-20%,-30%) rotate(-6deg)', offset: 0.3 }, { transform: 'translate(20%,-55%) rotate(6deg)', offset: 0.65 }, { transform: 'translate(0,0) rotate(0)' }], 2400, { ez: 'ease-in-out' }], ['L', [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.75)' }, { transform: 'scaleY(1)' }], 300, { it: 7 }]], fx: [['☁️', 'across', 3], ['🪶', 'fall', 3]] },
  sing: { cue: 'Sing “La la la!”', steps: [['L', up('-25%'), 480, { st: 60, it: 4 }], ['A', [{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-4deg)' }], 960, { it: 2 }]], fx: [['🎵', 'rise', 5], ['🎶', 'rise', 4, 400]] },
  dance: { cue: 'Dance!', tint: '#d63384', steps: [['L', (i) => [{ transform: 'rotate(0) translateY(0)' }, { transform: `rotate(${i % 2 ? 18 : -18}deg) translateY(-20%)` }, { transform: 'rotate(0) translateY(0)' }, { transform: `rotate(${i % 2 ? -18 : 18}deg) translateY(-20%)` }, { transform: 'rotate(0) translateY(0)' }], 900, { it: 2 }], ['A', [{ filter: 'hue-rotate(0deg)' }, { filter: 'hue-rotate(360deg)' }], 1800]], fx: [['✨', 'orbit', 6], ['🪩', 'drop', 1]] },
  sleep: { cue: 'Sleep… shh!', tint: '#6c5ce7', steps: [['A', [{ transform: 'rotate(0) translateY(0)' }, { transform: 'rotate(-14deg) translateY(10%)', offset: 0.3 }, { transform: 'rotate(-14deg) translateY(10%)', offset: 0.85 }, { transform: 'rotate(0) translateY(0)' }], 2600], ['L', (i, n) => [{ transform: 'translateY(0)' }, { transform: `translateY(${8 + (i / n) * 18}%)`, offset: 0.35 }, { transform: `translateY(${8 + (i / n) * 18}%)`, offset: 0.85 }, { transform: 'translateY(0)' }], 2600, { st: 40 }]], fx: [['💤', 'rise', 4]] },
  tired: { cue: 'Show you are tired. Phew…', tint: '#7a7f99', steps: [['L', (i) => [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${18 + i * 4}%) rotate(${i % 2 ? 10 : -10}deg)`, offset: 0.4 }, { transform: `translateY(${18 + i * 4}%) rotate(${i % 2 ? 10 : -10}deg)`, offset: 0.85 }, { transform: 'translateY(0) rotate(0)' }], 2600, { st: 140, ez: 'ease-out' }]], fx: [['💦', 'drop', 1], ['😮‍💨', 'trail', 2]] },
  eat: { cue: 'Eat! Yum yum!', steps: [['L', [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0)', opacity: 0, offset: 0.25 }, { transform: 'scale(0)', opacity: 0, offset: 0.7 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.85 }, { transform: 'scale(1)', opacity: 1 }], 2600, { st: -160 }]], fx: [['😋', 'big', 1], ['✨', 'burst', 5, 1900]] },
  hungry: { cue: 'Rub your tummy. I’m hungry!', tint: '#e67e22', steps: [['A', shake(6), 450, { it: 3, d: 200 }], ['L', [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.8)' }, { transform: 'scaleX(1)' }], 600, { it: 3, st: 30 }]], fx: [['🍙', 'big', 1], ['💭', 'rise', 2]] },
  drink: { cue: 'Drink! Gulp gulp!', tint: '#0b8ce9', steps: [['A', [{ transform: 'rotate(0)' }, { transform: 'rotate(-20deg)', offset: 0.3 }, { transform: 'rotate(-20deg)', offset: 0.8 }, { transform: 'rotate(0)' }], 2200], ['L', up('-12%'), 420, { it: 4, st: 20 }]], fx: [['💧', 'rise', 6]] },
  thirsty: { cue: 'Show you are thirsty!', tint: '#c0392b', steps: [['L', [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.7) translateY(20%)', offset: 0.5 }, { transform: 'scaleY(1)' }], 1600, { st: 60 }]], fx: [['🥤', 'big', 1], ['☀️', 'drop', 1]] },
  big: { cue: 'Make yourself BIG!', steps: [['A', scaleTo('1.9'), 2400, { ez: 'cubic-bezier(.3,1.4,.5,1)' }]], fx: [['💥', 'burst', 4, 600]] },
  tall: { cue: 'Stand up tall!', steps: [['A', [{ transform: 'scaleY(1)' }, { transform: 'scaleY(2.1)', offset: 0.35 }, { transform: 'scaleY(2.1)', offset: 0.75 }, { transform: 'scaleY(1)' }], 2400, { ez: 'cubic-bezier(.3,1.4,.5,1)' }]] },
  small: { cue: 'Make yourself small!', steps: [['A', scaleTo('.4'), 2400]], fx: [['🔍', 'drop', 1]] },
  short: { cue: 'Squat down. Short!', steps: [['A', [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.45)', offset: 0.35 }, { transform: 'scaleY(.45)', offset: 0.75 }, { transform: 'scaleY(1)' }], 2400, { ez: 'cubic-bezier(.3,1.4,.5,1)' }]] },
  long: { cue: 'Stretch your arms out. Looong!', steps: [['A', [{ transform: 'scaleX(1)' }, { transform: 'scaleX(2.1)', offset: 0.4 }, { transform: 'scaleX(2.1)', offset: 0.75 }, { transform: 'scaleX(1)' }], 2600, { ez: 'ease-in-out' }]] },
  high: { cue: 'Reach up high!', steps: [['A', [{ transform: 'translateY(0)' }, { transform: 'translateY(-60%)', offset: 0.35 }, { transform: 'translateY(-60%)', offset: 0.75 }, { transform: 'translateY(0)' }], 2400, { ez: 'cubic-bezier(.3,1.3,.5,1)' }]], fx: [['☁️', 'across', 2]] },
  low: { cue: 'Go down low!', steps: [['A', [{ transform: 'translateY(0)' }, { transform: 'translateY(55%) scale(.85)', offset: 0.35 }, { transform: 'translateY(55%) scale(.85)', offset: 0.75 }, { transform: 'translateY(0)' }], 2400]] },
  fast: { cue: 'Run fast on the spot!', steps: [['A', [{ transform: 'translateX(0)', filter: 'blur(0)' }, { transform: 'translateX(160%)', filter: 'blur(4px)', offset: 0.18 }, { transform: 'translateX(-160%)', filter: 'blur(4px)', offset: 0.19 }, { transform: 'translateX(160%)', filter: 'blur(4px)', offset: 0.42 }, { transform: 'translateX(-160%)', filter: 'blur(4px)', offset: 0.43 }, { transform: 'translateX(0)', filter: 'blur(0)', offset: 0.6 }, { transform: 'translateX(0)', filter: 'blur(0)' }], 1800, { ez: 'linear' }]], fx: [['💨', 'trail', 6], ['⚡', 'burst', 3, 1100]] },
  slow: { cue: 'Move slooowly…', steps: [['L', [{ transform: 'translateX(-30%)' }, { transform: 'translateX(30%)' }], 3000, { st: 120, ez: 'ease-in-out' }]], fx: [['🐌', 'across', 1]] },
  hot: { cue: 'It’s hot! Fan yourself!', tint: '#ff4b1f', steps: [['L', (i) => [{ transform: 'skewX(0) scaleY(1)' }, { transform: `skewX(${i % 2 ? 6 : -6}deg) scaleY(1.06)` }, { transform: 'skewX(0) scaleY(1)' }], 380, { it: 6, st: 50 }], ['W', [{ textShadow: '0 0 0 rgba(255,120,0,0)' }, { textShadow: '0 0 28px rgba(255,120,0,.9)' }, { textShadow: '0 0 0 rgba(255,120,0,0)' }], 2400]], fx: [['♨️', 'rise', 5], ['🔥', 'rise', 3, 300]] },
  warm: { cue: 'Warm… nice and cosy!', tint: '#f39c12', steps: [['W', [{ textShadow: '0 0 0 rgba(255,170,0,0)' }, { textShadow: '0 0 24px rgba(255,170,0,.8)' }, { textShadow: '0 0 0 rgba(255,170,0,0)' }], 2400], ['A', [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 1200, { it: 2 }]], fx: [['☀️', 'big', 1]] },
  cold: { cue: 'Brrr! Shiver!', tint: '#3fa9f5', steps: [['A', shake(5), 140, { it: 14 }], ['W', [{ textShadow: '0 0 0 #fff' }, { textShadow: '0 0 14px #bfe9ff, 0 0 2px #fff' }, { textShadow: '0 0 0 #fff' }], 2200]], fx: [['❄️', 'fall', 9]] },
  cool: { cue: 'Be cool! 😎', tint: '#1e6fd9', steps: [['A', [{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg) scale(1.08)', offset: 0.5 }, { transform: 'rotate(0)' }], 1600, { d: 600 }]], fx: [['🕶️', 'drop', 1], ['✨', 'burst', 5, 900]] },
  happy: { cue: 'Big smile! Happy!', tint: '#f5a623', steps: [['A', up('-25%'), 520, { it: 3, ez: 'cubic-bezier(.3,1.6,.5,1)' }], ['L', [{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }], 520, { it: 3, st: 40 }]], fx: [['✨', 'burst', 8], ['😊', 'rise', 2]] },
  funny: { cue: 'Laugh! Ha ha ha!', tint: '#e17055', steps: [['L', (i) => [{ transform: 'rotate(0) translateY(0)' }, { transform: `rotate(${i % 2 ? 14 : -14}deg) translateY(-10%)` }, { transform: 'rotate(0) translateY(0)' }], 260, { it: 8, st: 30 }]], fx: [['😂', 'rise', 4]] },
  excited: { cue: 'Yay! Jump and cheer!', tint: '#e84393', steps: [['A', up('-30%'), 380, { it: 5, ez: 'cubic-bezier(.3,1.6,.5,1)' }]], fx: [['🎉', 'burst', 6], ['🎊', 'fall', 6]] },
  sad: { cue: 'Sad face… boo hoo.', tint: '#5b7a99', steps: [['L', (i) => [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${16 + i * 3}%) rotate(${i % 2 ? 8 : -8}deg)`, offset: 0.35 }, { transform: `translateY(${16 + i * 3}%) rotate(${i % 2 ? 8 : -8}deg)`, offset: 0.85 }, { transform: 'translateY(0) rotate(0)' }], 2600, { st: 90 }]], fx: [['💧', 'drop', 2], ['🌧️', 'big', 1]] },
  angry: { cue: 'Angry! Grrr!', tint: '#e53935', steps: [['A', shake(10), 120, { it: 12 }], ['A', scaleTo('1.15', 0.8), 1500]], fx: [['💢', 'burst', 4], ['💨', 'rise', 3]] },
  scared: { cue: 'Scared! Hide!', tint: '#8e44ad', steps: [['A', [{ transform: 'scale(1) translateX(0)' }, { transform: 'scale(.7) translateX(-25%)', offset: 0.25 }, { transform: 'scale(.7) translateX(-25%)', offset: 0.85 }, { transform: 'scale(1) translateX(0)' }], 2400], ['L', shake(3), 110, { it: 14 }]], fx: [['👻', 'drop', 1], ['💦', 'burst', 3]] },
  nervous: { cue: 'Nervous… gulp.', tint: '#9b59b6', steps: [['L', shake(2), 110, { it: 16, st: 25 }]], fx: [['💦', 'burst', 3], ['💓', 'big', 1]] },
  surprised: { cue: 'Surprised! Oh!', tint: '#f39c12', steps: [['A', [{ transform: 'scale(1)' }, { transform: 'scale(1.7) translateY(-10%)', offset: 0.12 }, { transform: 'scale(1.55) translateY(-8%)', offset: 0.7 }, { transform: 'scale(1)' }], 2000, { ez: 'ease-out' }]], fx: [['❗', 'drop', 1], ['✨', 'burst', 6]] },
  sick: { cue: 'Sick… ooh. Hold your head.', tint: '#27ae60', steps: [['A', [{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], 1300, { it: 2, ez: 'ease-in-out' }]], fx: [['🌀', 'big', 1], ['🤧', 'rise', 2]] },
  strong: { cue: 'Show your muscles!', tint: '#d35400', steps: [['A', [{ transform: 'scale(1)' }, { transform: 'scale(1.35,1.15)' }, { transform: 'scale(1)' }], 600, { it: 3, ez: 'cubic-bezier(.3,1.6,.5,1)' }]], fx: [['💪', 'burst', 2], ['💥', 'burst', 3, 900]] },
  brave: { cue: 'Stand brave like a hero!', tint: '#c0392b', steps: [['A', [{ transform: 'translateX(0) scale(1)' }, { transform: 'translateX(12%) scale(1.25)', offset: 0.3 }, { transform: 'translateX(12%) scale(1.25)', offset: 0.8 }, { transform: 'translateX(0) scale(1)' }], 2200]], fx: [['🦸', 'big', 1], ['⭐', 'burst', 5]] },
  shy: { cue: 'Shy… hide your face.', tint: '#ff7aa2', steps: [['A', [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(-45%) scale(.85)', opacity: 0.55, offset: 0.3 }, { transform: 'translateX(-38%) scale(.85)', opacity: 0.55, offset: 0.6 }, { transform: 'translateX(-45%) scale(.85)', opacity: 0.55, offset: 0.8 }, { transform: 'translateX(0)', opacity: 1 }], 2600]], fx: [['😳', 'big', 1]] },
  kind: { cue: 'Be kind: give a hug!', tint: '#e84393', steps: [['L', [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 700, { it: 2, st: 60 }]], fx: [['💕', 'rise', 6]] },
  cute: { cue: 'So cute! Aww!', tint: '#fd79a8', steps: [['A', [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(-8deg) scale(1.1)' }, { transform: 'rotate(8deg) scale(1.1)' }, { transform: 'rotate(0) scale(1)' }], 1200, { it: 2 }]], fx: [['💗', 'rise', 6], ['🎀', 'drop', 1]] },
  beautiful: { cue: 'Beautiful! Wow!', tint: '#e056fd', steps: [['W', [{ textShadow: '0 0 0 rgba(255,150,240,0)' }, { textShadow: '0 0 26px rgba(255,150,240,.9)' }, { textShadow: '0 0 0 rgba(255,150,240,0)' }], 2400], ['L', up('-12%'), 900, { st: 80, it: 2 }]], fx: [['✨', 'orbit', 8], ['🌸', 'fall', 5]] },
  sunny: { cue: 'Sunny! Make a big sun!', tint: '#f5a623', steps: [['A', up('-10%'), 1200, { it: 2 }]], fx: [['☀️', 'big', 1], ['✨', 'burst', 6, 500]] },
  rainy: { cue: 'Rainy! Make rain with your fingers!', tint: '#2e86de', steps: [['L', up('8%'), 300, { it: 7, st: 55 }]], fx: [['💧', 'fall', 14], ['☔', 'drop', 1]] },
  snowy: { cue: 'Snowy! Catch the snow!', tint: '#74b9ff', steps: [['A', [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }], 900, { it: 3 }]], fx: [['❄️', 'fall', 12], ['☃️', 'big', 1]] },
  windy: { cue: 'Windy! Whoosh! Sway like a tree!', steps: [['L', (i, n) => [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${260 + i * 40}%,${-30 - i * 12}%) rotate(${120 + i * 40}deg)`, opacity: 0, offset: 0.45 }, { transform: `translate(-${260 + (n - i) * 30}%,0) rotate(-60deg)`, opacity: 0, offset: 0.46 }, { transform: 'translate(0,0) rotate(0)', opacity: 1 }], 2800, { st: 90, ez: 'ease-in' }]], fx: [['🍃', 'across', 6], ['💨', 'across', 3]] },
  cloudy: { cue: 'Cloudy… where is the sun?', tint: '#7f8c8d', steps: [['A', [{ opacity: 1 }, { opacity: 0.45, offset: 0.4 }, { opacity: 0.45, offset: 0.7 }, { opacity: 1 }], 2600]], fx: [['☁️', 'across', 4], ['🌥️', 'big', 1]] },
  stormy: { cue: 'Stormy! Boom!', tint: '#34495e', steps: [['A', shake(8), 120, { it: 6, d: 500 }], ['W', [{ textShadow: 'none' }, { textShadow: '0 0 30px #fff7a8', offset: 0.22 }, { textShadow: 'none', offset: 0.3 }, { textShadow: '0 0 30px #fff7a8', offset: 0.5 }, { textShadow: 'none' }], 2200]], fx: [['⚡', 'drop', 2], ['💧', 'fall', 10]] },
  humid: { cue: 'Humid… so sticky!', tint: '#16a085', steps: [['L', [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.85) scaleX(1.08)' }, { transform: 'scaleY(1)' }], 1200, { it: 2, st: 60 }]], fx: [['💦', 'rise', 6]] },
  stop: { cue: 'Freeze! Stop!', tint: '#e53935', steps: [['A', [{ transform: 'translateX(-150%) skewX(-20deg)' }, { transform: 'translateX(8%) skewX(18deg)', offset: 0.35 }, { transform: 'translateX(0) skewX(0)', offset: 0.5 }, { transform: 'translateX(0)' }], 1800, { ez: 'ease-out' }]], fx: [['🛑', 'big', 1], ['💨', 'trail', 3]] },
  go: { cue: 'Go! Run on the spot!', tint: '#2ecc71', steps: [['A', [{ transform: 'translateX(0)' }, { transform: 'translateX(-8%)', offset: 0.2 }, { transform: 'translateX(160%)', offset: 0.5 }, { transform: 'translateX(-160%)', offset: 0.51 }, { transform: 'translateX(0)' }], 1900, { ez: 'ease-in-out' }]], fx: [['🟢', 'big', 1], ['💨', 'trail', 4]] },
  turn: { cue: 'Turn around!', steps: [['A', [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], 1300, { it: 2, ez: 'ease-in-out' }]], fx: [['🔄', 'big', 1]] },
  left: { cue: 'Point left!', steps: [['A', [{ transform: 'translateX(0)' }, { transform: 'translateX(-55%)', offset: 0.35 }, { transform: 'translateX(-55%)', offset: 0.75 }, { transform: 'translateX(0)' }], 2200]], fx: [['⬅️', 'big', 1]] },
  right: { cue: 'Point right!', steps: [['A', [{ transform: 'translateX(0)' }, { transform: 'translateX(55%)', offset: 0.35 }, { transform: 'translateX(55%)', offset: 0.75 }, { transform: 'translateX(0)' }], 2200]], fx: [['➡️', 'big', 1]] },
  up: { cue: 'Hands up!', steps: [['A', [{ transform: 'translateY(0)' }, { transform: 'translateY(-55%)', offset: 0.35 }, { transform: 'translateY(-55%)', offset: 0.75 }, { transform: 'translateY(0)' }], 2200]], fx: [['⬆️', 'big', 1]] },
  down: { cue: 'Hands down!', steps: [['A', [{ transform: 'translateY(0)' }, { transform: 'translateY(50%)', offset: 0.35 }, { transform: 'translateY(50%)', offset: 0.75 }, { transform: 'translateY(0)' }], 2200]], fx: [['⬇️', 'big', 1]] },
  open: { cue: 'Open your arms!', steps: [['L', (i, n) => [{ transform: 'translateX(0)' }, { transform: `translateX(${(i - (n - 1) / 2) * 45}%)`, offset: 0.35 }, { transform: `translateX(${(i - (n - 1) / 2) * 45}%)`, offset: 0.75 }, { transform: 'translateX(0)' }], 2400]], fx: [['🚪', 'big', 1]] },
  stand: { cue: 'Stand up!', steps: [['A', [{ transform: 'scaleY(.5) translateY(40%)' }, { transform: 'scaleY(1.15)', offset: 0.4 }, { transform: 'scaleY(1)', offset: 0.55 }, { transform: 'scaleY(1)' }], 1800, { ez: 'cubic-bezier(.3,1.5,.5,1)' }]] },
  climb: { cue: 'Climb! Hands up, up, up!', steps: [['L', (i) => [{ transform: 'translateY(0)' }, { transform: `translateY(${-i * 18}%)`, offset: 0.5 }, { transform: `translateY(${-i * 18}%)`, offset: 0.8 }, { transform: 'translateY(0)' }], 2600, { st: 120 }]], fx: [['🧗', 'big', 1]] },
  catch: { cue: 'Catch the ball!', steps: [['A', [{ transform: 'translateX(0)' }, { transform: 'translateX(0)', offset: 0.45 }, { transform: 'translateX(-10%) scale(.9)', offset: 0.55 }, { transform: 'translateX(0)' }], 2000]], fx: [['⚾', 'across', 1], ['✨', 'burst', 4, 1000]] },
  hit: { cue: 'Swing and hit!', steps: [['A', [{ transform: 'rotate(0)' }, { transform: 'rotate(-25deg)', offset: 0.3 }, { transform: 'rotate(18deg)', offset: 0.45 }, { transform: 'rotate(0)' }], 1600]], fx: [['⚾', 'burst', 1, 650], ['💥', 'burst', 3, 650]] },
  pull: { cue: 'Pull the rope! Heave!', steps: [['A', [{ transform: 'scaleX(1)', transformOrigin: '100% 50%' }, { transform: 'scaleX(1.5) skewX(-8deg)', transformOrigin: '100% 50%', offset: 0.5 }, { transform: 'scaleX(1)', transformOrigin: '100% 50%' }], 1000, { it: 2 }]], fx: [['🪢', 'big', 1]] },
  clap: { cue: 'Clap your hands!', steps: [['L', (i, n) => [{ transform: 'translateX(0)' }, { transform: `translateX(${((n - 1) / 2 - i) * 30}%)` }, { transform: 'translateX(0)' }], 420, { it: 4 }]], fx: [['👏', 'burst', 3]] },
  read: { cue: 'Read a book!', steps: [['L', [{ transform: 'scale(1)', color: 'inherit' }, { transform: 'scale(1.3)', color: '#1e88e5', offset: 0.5 }, { transform: 'scale(1)' }], 500, { st: 220 }]], fx: [['📖', 'big', 1]] },
  write: { cue: 'Write in the air!', steps: [['L', [{ opacity: 0, transform: 'translateY(20%)' }, { opacity: 1, transform: 'translateY(0)' }], 300, { st: 230 }]], fx: [['✏️', 'across', 1]] },
  draw: { cue: 'Draw a picture in the air!', steps: [['L', [{ opacity: 0, transform: 'scale(.4) rotate(-20deg)' }, { opacity: 1, transform: 'scale(1) rotate(0)' }], 400, { st: 220 }]], fx: [['🖍️', 'across', 1], ['🌈', 'big', 1]] },
  listen: { cue: 'Listen! Hand to your ear.', steps: [['A', [{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg) translateX(-8%)', offset: 0.3 }, { transform: 'rotate(-10deg) translateX(-8%)', offset: 0.85 }, { transform: 'rotate(0)' }], 2400]], fx: [['👂', 'big', 1], ['🎵', 'rise', 3]] },
  look: { cue: 'Look! Hands like binoculars.', steps: [['A', [{ transform: 'translateX(0)' }, { transform: 'translateX(-15%)', offset: 0.3 }, { transform: 'translateX(15%)', offset: 0.7 }, { transform: 'translateX(0)' }], 2400]], fx: [['👀', 'big', 1]] },
  talk: { cue: 'Talk to a friend!', steps: [['L', [{ transform: 'scaleY(1)' }, { transform: 'scaleY(1.2)' }, { transform: 'scaleY(1)' }], 240, { it: 8, st: 20 }]], fx: [['💬', 'rise', 4]] },
  cook: { cue: 'Cook! Stir, stir!', tint: '#e67e22', steps: [['L', shake(3), 120, { it: 14, st: 15 }]], fx: [['🍳', 'big', 1], ['♨️', 'rise', 4]] },
  clean: { cue: 'Clean! Wipe, wipe!', steps: [['W', [{ textShadow: 'none' }, { textShadow: '0 0 18px #fff, 0 0 4px #9fe7ff', offset: 0.6 }, { textShadow: 'none' }], 2400]], fx: [['🧽', 'across', 1], ['✨', 'burst', 7, 1200]] },
  play: { cue: 'Let’s play! Bounce!', steps: [['L', up('-40%'), 500, { st: 110, it: 3, ez: 'cubic-bezier(.3,1.6,.5,1)' }]], fx: [['⚽', 'across', 1]] },
  loud: { cue: 'Say it LOUD!', steps: [['A', [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], 500, { it: 3 }]], fx: [['📢', 'big', 1], ['💥', 'burst', 4]] },
  soft: { cue: 'Soft… like a pillow.', steps: [['A', [{ transform: 'scale(1,1)' }, { transform: 'scale(1.18,.82)' }, { transform: 'scale(.92,1.08)' }, { transform: 'scale(1,1)' }], 900, { it: 2, ez: 'ease-in-out' }]], fx: [['☁️', 'big', 1]] },
  hard: { cue: 'Hard as a rock! Knock knock!', tint: '#636e72', steps: [['A', [{ transform: 'translateY(-60%)' }, { transform: 'translateY(0)', offset: 0.35, easing: 'cubic-bezier(.5,0,1,.5)' }, { transform: 'translateY(0)' }], 1200], ['A', shake(4), 90, { it: 4, d: 420 }]], fx: [['🪨', 'big', 1]] },
  light: { cue: 'Light as a feather!', steps: [['A', [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-12%,-35%) rotate(-8deg)', offset: 0.35 }, { transform: 'translate(12%,-45%) rotate(8deg)', offset: 0.7 }, { transform: 'translate(0,0) rotate(0)' }], 2800, { ez: 'ease-in-out' }]], fx: [['🪶', 'fall', 3]] },
  new: { cue: 'New! Shiny!', steps: [['W', [{ textShadow: 'none' }, { textShadow: '0 0 20px #fffbe0', offset: 0.5 }, { textShadow: 'none' }], 1600]], fx: [['✨', 'orbit', 7]] },
  old: { cue: 'Old… walk with a cane.', tint: '#a0826d', steps: [['A', [{ transform: 'rotate(0)', filter: 'sepia(0)' }, { transform: 'rotate(10deg)', filter: 'sepia(1)', offset: 0.4 }, { transform: 'rotate(8deg) translateX(6%)', filter: 'sepia(1)', offset: 0.8 }, { transform: 'rotate(0)', filter: 'sepia(0)' }], 2800]], fx: [['🦯', 'big', 1]] },
  busy: { cue: 'Busy busy busy!', steps: [['L', (i) => [{ transform: 'translate(0,0)' }, { transform: `translate(${i % 2 ? 20 : -20}%,${i % 3 ? -15 : 15}%)` }, { transform: 'translate(0,0)' }], 200, { it: 10, st: 15 }]], fx: [['💼', 'big', 1], ['💦', 'burst', 3]] },
  early: { cue: 'Early! Good morning! Stretch!', tint: '#f39c12', steps: [['A', up('-15%'), 1200, { it: 2 }]], fx: [['🌅', 'big', 1], ['🐓', 'drop', 1]] },
  late: { cue: 'Late! Oh no, hurry!', tint: '#e17055', steps: [['A', shake(6), 140, { it: 10 }]], fx: [['⏰', 'big', 1], ['💦', 'burst', 3]] },
  fine: { cue: 'I’m fine! Thumbs up!', steps: [['A', up('-15%'), 600, { it: 2 }]], fx: [['👍', 'big', 1]] },
  great: { cue: 'Great! Two thumbs up!', tint: '#00b894', steps: [['A', scaleTo('1.3', 0.7), 1500, { ez: 'cubic-bezier(.3,1.5,.5,1)' }]], fx: [['🌟', 'burst', 6]] },
  smile: { cue: 'Smile!', tint: '#f5a623', steps: [['L', (i, n) => { const m = (n - 1) / 2 || 1, y = 28 * (1 - Math.pow((i - m) / m, 2)); return [{ transform: 'translateY(0)' }, { transform: `translateY(${y}%)`, offset: 0.4 }, { transform: `translateY(${y}%)`, offset: 0.8 }, { transform: 'translateY(0)' }]; }, 2200]], fx: [['😊', 'big', 1]] },
  see: { cue: 'Look! I see it!', steps: [['A', [{ transform: 'scale(1)' }, { transform: 'scale(1.2)', offset: 0.3 }, { transform: 'scale(1.2)', offset: 0.8 }, { transform: 'scale(1)' }], 2200]], fx: [['👀', 'big', 1]] },
};
/* other words that act like one above */
const SAME: Record<string, string> = {
  large: 'big', tiny: 'small', sleepy: 'sleep', speak: 'talk', 'get up': 'up', 'go to bed': 'sleep', 'go straight': 'go', 'turn right': 'right', 'turn left': 'left',
  'go home': 'walk', 'watch tv': 'look', 'do my homework': 'write', 'study': 'read', 'jogging': 'run', 'swimming': 'swim', 'dancing': 'dance', 'singing': 'sing',
  'reading': 'read', 'drawing': 'draw', 'cooking': 'cook', 'walking': 'walk', 'running': 'run', 'jump rope': 'jump', 'enjoy': 'happy', 'help': 'kind', 'smart': 'great',
};
/* phrases that only look like actions (dance team = a club, fall = autumn) */
const SKIP = new Set(['dance team', 'look forward to', 'go back', 'fall', 'play the piano']);
const VERB_FIRST = new Set(['eat', 'drink', 'read', 'play', 'sing', 'dance', 'swim', 'run', 'walk', 'jump', 'cook', 'draw', 'write', 'clean', 'go', 'turn', 'look', 'listen', 'climb', 'catch', 'hit']);
/** which act a word uses (or null) */
export function actOf(word: string): string | null {
  const w = (word || '').toLowerCase().replace(/[.!?’']/g, '').trim(); if (!w || SKIP.has(w)) return null;
  if (ACTS[w]) return w; if (SAME[w]) return SAME[w];
  const first = w.split(/\s+/)[0]; if (w.includes(' ') && VERB_FIRST.has(first)) return first;
  return null;
}
type LW = { w: string; p: string; a: string };
/** the unit's acting words: one per word, at least 3 different acts or null */
export function lwItems(pool: any[]): LW[] | null {
  const m = new Map<string, LW>();
  (pool || []).forEach(it => { const a = it && actOf(it.w); if (a && !m.has(it.w.toLowerCase())) m.set(it.w.toLowerCase(), { w: it.w, p: it.p, a }); });
  const out = Array.from(m.values()); return new Set(out.map(x => x.a)).size >= 3 ? out : null;
}
export const lwNeed = (p: any[]) => (lwItems(p) ? null : 'This unit needs at least 3 action or feeling words (jump, big, happy, sunny…).');

const shuffle = <T,>(a: T[]): T[] => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const lowDev = () => { try { return (navigator.hardwareConcurrency || 8) <= 4; } catch { return false; } };
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

/** play one act on the stage. els: actor, word, letters, pic, fx layer. Returns when done. */
async function perform(act: Act, els: { actor: HTMLElement; word?: HTMLElement | null; letters: HTMLElement[]; pic?: HTMLElement | null; fx: HTMLElement; fxb?: HTMLElement | null; stage: HTMLElement }, speed = 1, hide = false, word = '') {
  const all: Animation[] = [];
  const red = reduced(); const k = red ? 0.6 : 1 / speed;
  const targets = (t: Step[0]): HTMLElement[] => t === 'A' ? [els.actor] : t === 'W' ? (els.word ? [els.word] : [els.actor]) : t === 'P' ? (els.pic ? [els.pic] : []) : (els.letters.length ? els.letters : [els.actor]);
  if (act.tint) all.push((els.word || els.actor).animate([{ color: getComputedStyle(els.word || els.actor).color }, { color: act.tint, offset: 0.2 }, { color: act.tint, offset: 0.85 }, { color: getComputedStyle(els.word || els.actor).color }], { duration: 2600 * k, fill: 'none' }));
  for (const [t, kf, dur, o = {}] of act.steps) {
    const list = targets(t); const n = list.length;
    list.forEach((el, i) => {
      const frames = typeof kf === 'function' ? kf(i, n) : kf;
      const st = o.st || 0; const delay = (o.d || 0) * k + (st >= 0 ? i * st : (n - 1 - i) * -st) * k;
      try { all.push(el.animate(frames, { duration: dur * k, iterations: red ? 1 : o.it || 1, easing: o.ez || 'ease-in-out', delay, fill: 'none' })); } catch { /* old browser: skip this move */ }
    });
  }
  /* 🤔 Guess: no give-away pictures (big sun, sunglasses…), only the moving bits */
  if (!red && act.fx) for (const f of act.fx) if (!hide || (f[1] !== 'big' && f[1] !== 'drop')) particles(els, f, k, word);
  await Promise.all(all.map(a => a.finished.catch(() => null)));
}
function particles(els: { fx: HTMLElement; fxb?: HTMLElement | null; actor: HTMLElement; stage: HTMLElement }, [e, mode, n0, d = 0]: Fx, k: number, word = '') {
  const art = vocabArtFor(word, e); /* 🧸 the word's own clay picture (data/vocabEmoji.ts) when the effect is its emoji */
  const n = lowDev() ? Math.ceil(n0 / 2) : n0;
  const sr = els.stage.getBoundingClientRect(); const ar = els.actor.getBoundingClientRect();
  const z = sr.width / (els.stage.offsetWidth || sr.width || 1) || 1; /* CSS zoom (🔎 Fit) */
  const W = sr.width / z, H = sr.height / z; const cx = (ar.left - sr.left + ar.width / 2) / z, cy = (ar.top - sr.top + ar.height / 2) / z, aw = ar.width / z, ah = ar.height / z;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'lw-p u-pic' + (mode === 'big' ? ' lw-pbig' : ''); /* u-pic: 3D / drawing mode swaps in the picture */ if (art) { s.className = 'lw-p ua-vocab' + (mode === 'big' ? ' lw-pbig' : ''); s.dataset.vocab = art.key; const im = document.createElement('img'); im.className = 'ua-vocab-img'; im.src = art.src; im.alt = ''; im.draggable = false; im.onerror = () => { s.className = 'lw-p u-pic' + (mode === 'big' ? ' lw-pbig' : ''); delete s.dataset.vocab; s.textContent = e; }; s.appendChild(im); } else s.textContent = e; (mode === 'big' && els.fxb ? els.fxb : els.fx).appendChild(s);
    const R = (a: number, b: number) => a + Math.random() * (b - a);
    let x0 = cx, y0 = cy, kf: any[] = [], dur = 1600;
    if (mode === 'rise') { x0 = cx + R(-aw / 2, aw / 2); y0 = cy - ah * 0.2; kf = [{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${R(-30, 30)}px,${-R(90, 170)}px) scale(1.1)`, opacity: 0 }]; dur = R(1300, 2000); }
    else if (mode === 'fall') { x0 = R(0, W); y0 = -30; kf = [{ transform: 'translate(0,0) rotate(0)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: `translate(${R(-40, 40)}px,${H + 40}px) rotate(${R(-180, 180)}deg)`, opacity: 0.9 }]; dur = R(1800, 2600); }
    else if (mode === 'burst') { const a = (i / n) * Math.PI * 2 + R(0, 0.5), r = R(80, 150); kf = [{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(1.2)`, opacity: 0 }]; dur = R(800, 1200); }
    else if (mode === 'trail') { x0 = cx - aw * 0.45; y0 = cy + ah * 0.3; kf = [{ transform: 'translate(0,0) scale(.5)', opacity: 0.9 }, { transform: `translate(${-R(60, 130)}px,${-R(0, 30)}px) scale(1.4)`, opacity: 0 }]; dur = 900; }
    else if (mode === 'drop') { x0 = cx + (n > 1 ? (i - (n - 1) / 2) * 60 : 0); y0 = -40; kf = [{ transform: 'translateY(0)', opacity: 0 }, { transform: `translateY(${cy - ah / 2 + 10}px)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(.3,1.5,.5,1)' }, { transform: `translateY(${cy - ah / 2 + 10}px)`, opacity: 1, offset: 0.85 }, { transform: `translateY(${cy - ah / 2 + 10}px)`, opacity: 0 }]; dur = 2400; }
    else if (mode === 'big') { kf = [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0.5, offset: 0.25 }, { transform: 'translate(-50%,-50%) scale(1.08) rotate(6deg)', opacity: 0.5, offset: 0.75 }, { transform: 'translate(-50%,-50%) scale(1.2)', opacity: 0 }]; dur = 2600; }
    else if (mode === 'across') { y0 = R(H * 0.1, H * 0.8); x0 = -50; kf = [{ transform: 'translateX(0)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.9 }, { transform: `translateX(${W + 100}px)`, opacity: 0 }]; dur = R(1900, 2700); }
    else if (mode === 'orbit') { const a0 = (i / n) * 360; kf = [0, 1, 2, 3, 4].map(q => ({ transform: `rotate(${a0 + q * 90}deg) translateX(${aw * 0.6}px) rotate(${-(a0 + q * 90)}deg)`, opacity: q === 0 || q === 4 ? 0 : 1 })); dur = 2400; }
    s.style.left = x0 + 'px'; s.style.top = y0 + 'px';
    const an = s.animate(kf, { duration: dur * k, delay: (d + (mode === 'fall' || mode === 'rise' || mode === 'across' ? i * 160 : 0)) * k, easing: mode === 'fall' ? 'linear' : 'ease-out', fill: 'both' });
    an.finished.then(() => s.remove()).catch(() => s.remove());
  }
}

/* ===================== the game ===================== */
type Mode = 'watch' | 'act' | 'guess';
export function LivingWords({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => lwItems(ctx.pool) || lwItems(ctx.all) || [], [ctx]);
  const ROUNDS = Math.min(8, Math.max(4, items.length));
  const [mode, setMode] = useState<Mode | null>(null);
  const [deck, setDeck] = useState<LW[]>([]); const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false); const [showWord, setShowWord] = useState(true);
  const [count, setCount] = useState(0); const [cue, setCue] = useState('');
  const [opts, setOpts] = useState<LW[]>([]); const [out, setOut] = useState<string[]>([]); const [solved, setSolved] = useState(false);
  const [score, setScore] = useState(0); const scoreRef = useRef(0); const tried = useRef(false); const seen = useRef(0);
  const [speed, setSpeed] = useState(1); const alive = useRef(true); const playId = useRef(0);
  const stage = useRef<HTMLDivElement>(null); const actor = useRef<HTMLDivElement>(null); const fx = useRef<HTMLDivElement>(null); const fxb = useRef<HTMLDivElement>(null);
  useEffect(() => { alive.current = true; return () => { alive.current = false; stopSpeech(); }; }, []);
  const cur = deck[i];

  const els = () => {
    const a = actor.current!; const w = a.querySelector('.lw-word') as HTMLElement | null;
    return { actor: a, word: w, letters: Array.from(a.querySelectorAll('.lw-l')) as HTMLElement[], pic: a.querySelector('.lw-pic') as HTMLElement | null, fx: fx.current!, fxb: fxb.current, stage: stage.current! };
  };
  const clear = () => { const e = actor.current; if (!e) return; [e, ...Array.from(e.querySelectorAll('*'))].forEach((x: any) => x.getAnimations && x.getAnimations().forEach((an: Animation) => an.cancel())); if (fx.current) fx.current.textContent = ''; if (fxb.current) fxb.current.textContent = ''; };
  const play = async (it: LW, say = true, sayFirst = false) => {
    if (!actor.current) return; const id = ++playId.current; clear(); setBusy(true);
    if (say && sayFirst) speakLine(it.w);
    await perform(ACTS[it.a], els(), speed, !say, it.w);
    if (!alive.current || id !== playId.current) return;
    if (say && !sayFirst) speakLine(it.w);
    setBusy(false);
  };
  const start = (m: Mode) => {
    const d = m === 'guess' ? shuffle(items).slice(0, ROUNDS) : shuffle(items); setDeck(d); setI(0); setMode(m);
    scoreRef.current = 0; setScore(0); seen.current = 0;
  };
  /* each new card */
  useEffect(() => {
    if (!mode || !cur) return; let off = false; (window as any).__lw = cur.w; /* for the browser test */ setSolved(false); setOut([]); tried.current = false; setCount(0);
    const go = async () => {
      await wait(250); if (off || !alive.current) return; seen.current += 1;
      if (mode === 'watch') { setShowWord(true); setCue(ACTS[cur.a].cue); play(cur, true, true); }
      else if (mode === 'act') {
        setShowWord(true); setCue(''); speakLine(cur.w); setBusy(true);
        for (const c of [3, 2, 1]) { await wait(c === 3 ? 900 : 800); if (off || !alive.current) return; setCount(c); sfx.flip && sfx.flip(); }
        await wait(800); if (off || !alive.current) return; setCount(0); setCue('Act it out! ' + ACTS[cur.a].cue);
        await wait(2600); if (off || !alive.current) return; setCue('Now watch the word!'); play(cur, true);
      } else {
        setShowWord(false); setCue('Which word is Mochi acting?');
        const others = shuffle(items.filter(o => o.a !== cur.a && o.w !== cur.w)); const pick: LW[] = []; const used = new Set([cur.a]);
        for (const o of others) { if (pick.length >= 2) break; if (!used.has(o.a)) { used.add(o.a); pick.push(o); } }
        setOpts(shuffle([cur, ...pick])); play(cur, false);
      }
    };
    go(); return () => { off = true; };
  }, [mode, i, deck]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => { stopSpeech(); if (i + 1 >= deck.length) { if (mode === 'guess') finish(); else { setDeck(shuffle(items)); setI(0); } } else setI(i + 1); };
  const finish = () => {
    stopSpeech(); const n = mode === 'guess' ? deck.length : Math.max(1, seen.current);
    ctx.finish(mode === 'guess' ? scoreRef.current : n, n, { title: mode === 'guess' ? (scoreRef.current === n ? 'Word whisperer!' : 'Great guessing!') : 'Great acting!' });
  };
  const guess = async (o: LW) => {
    if (solved || out.includes(o.w)) return;
    if (o.w !== cur.w) { tried.current = true; sfx.bad(); ctx.record(cur.w, false); setOut(x => [...x, o.w]); setCue('Not that one. Watch Mochi again!'); play(cur, false); return; }
    sfx.good(); ctx.record(cur.w, !tried.current); if (!tried.current) { scoreRef.current += 1; setScore(scoreRef.current); }
    setSolved(true); setShowWord(true); setCue((tried.current ? '🙂 It’s ' : '🌟 Yes! ') + cur.w + '! ' + ACTS[cur.a].cue);
    await wait(60); if (alive.current) play(cur, true, true);
  };

  if (!items.length) return <div className="u-start"><div className="u-big">💃</div><p>This unit needs at least 3 action or feeling words (jump, big, happy, sunny…).</p></div>;
  if (!mode) return (
    <div className="u-start lw-start">
      <div className="u-big">💃</div>
      <p><b>Living Words</b>: every word acts out its meaning! <b>jump</b> jumps, <b>big</b> grows, <b>cold</b> shivers…</p>
      <div className="lw-modes">
        <button className="u-btn lw-mode" onClick={() => start('watch')}><span>👀</span><b>Watch &amp; copy</b><small>The word acts. You copy it!</small></button>
        <button className="u-btn lw-mode" onClick={() => start('act')}><span>🙋</span><b>Act first</b><small>3-2-1, act it out. Then the word shows you.</small></button>
        <button className="u-btn lw-mode" onClick={() => start('guess')}><span>🤔</span><b>Guess the word</b><small>Mochi acts. Which word is it? ({ROUNDS} rounds)</small></button>
      </div>
      <p className="u-small" lang="ja">単語が意味どおりに動くよ！まねして体を動かそう。🤔では、モチが演じる単語を当てよう。</p>
      <p className="u-small">{items.length} acting words: {items.slice(0, 12).map(x => x.w).join(', ')}{items.length > 12 ? '…' : ''}</p>
    </div>
  );
  const letters = cur ? Array.from(cur.w) : [];
  return (
    <div className={'lw-wrap' + (ctx.tv ? ' lw-tv' : '')}>
      <div className="lw-top u-small">
        <span>{mode === 'watch' ? '👀 Watch & copy' : mode === 'act' ? '🙋 Act first' : `🤔 Guess · ${Math.min(i + 1, deck.length)} / ${deck.length} · ⭐ ${score}`}</span>
        <span className="lw-speed">{[[0.7, '🐢'], [1, '🙂'], [1.4, '🐇']].map(([v, l]) => <button key={l as string} className={'rd-chip' + (speed === v ? ' on' : '')} onClick={() => setSpeed(v as number)} aria-label={'Speed ' + l}>{l}</button>)}</span>
      </div>
      <div className="lw-stage" ref={stage}>
        <div className="lw-fx lw-fxb" ref={fxb} aria-hidden="true" />
        <div className="lw-fx" ref={fx} aria-hidden="true" />
        <div className="lw-floor" aria-hidden="true" />
        <div className="lw-actor" ref={actor} key={(cur ? cur.w : '') + ':' + showWord}>
          {showWord ? <>
            {cur && cur.p && <Pic p={cur.p} w={cur.w} className="lw-pic" />}
            <div className="lw-word" aria-label={cur ? cur.w : ''}>{letters.map((ch, k) => <span key={k} className="lw-l">{ch === ' ' ? '\u00a0' : ch}</span>)}</div>
          </> : <div className="lw-mochi" aria-label="Mochi"><i className="lw-eye" /><i className="lw-eye" /><i className="lw-blush" /><i className="lw-blush r" /></div>}
        </div>
        {count > 0 && <div className="lw-count" key={count}>{count}</div>}
      </div>
      <div className="lw-cue">{cue || '\u00a0'}</div>
      {mode === 'guess' && <div className="lw-opts">
        {opts.map(o => <button key={o.w} className={'u-btn lw-opt' + (out.includes(o.w) ? ' out' : '') + (solved && o.w === cur.w ? ' ok' : '')} disabled={out.includes(o.w) || (solved && o.w !== cur.w)} onClick={() => guess(o)}>
          {o.p && <Pic p={o.p} w={o.w} />}<b>{o.w}</b></button>)}
      </div>}
      <div className="lw-bar">
        <button className="u-btn" disabled={!cur} onClick={() => cur && (mode === 'guess' && !solved ? play(cur, false) : play(cur, true, true))}>🔁 Again</button>
        {mode === 'guess' ? <button className="u-btn u-main" disabled={!solved} onClick={next}>{i + 1 >= deck.length ? '🏁 Results' : '➡️ Next'}</button>
          : <><button className="u-btn u-main" disabled={busy && mode === 'act'} onClick={next}>➡️ Next word</button><button className="u-btn" onClick={finish}>🏁 Finish</button></>}
      </div>
    </div>
  );
}
export const LW_GAMES = { livingwords: LivingWords };
