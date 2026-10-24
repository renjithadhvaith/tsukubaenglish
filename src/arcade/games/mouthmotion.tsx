// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Slow-motion mouth: side view (inside the mouth) + front view of the lips, drawn as the class mascot.
   A mini mascot paints the part that matters; an air fairy flies from the lungs and out (nose for m/n/ng).
   Poses come from the word's sounds (data/phonics.ts via info()). Speeds 1x · 0.5x · 0.25x. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { say } from '../lib/speech';
import './mouthmotion.css';

type Pose = { j: number; c: number; r: number; lt: number; tx: number; ty: number; bx: number; by: number; v: number; n: number; spread: number; tout: number };
const D: Pose = { j: 2, c: 0, r: 0, lt: 0, tx: 70, ty: 118, bx: 140, by: 104, v: 0, n: 0, spread: 0, tout: 0 };
type Info = { pose: Partial<Pose>; place: string; manner: 'stop' | 'nasal' | 'fric' | 'affr' | 'approx' | 'vowel'; en: string; ja: string };
const R: Partial<Pose> = { j: 2, tx: 70, ty: 118, bx: 140, by: 104 };
const S: Record<string, Info> = {
  p: { pose: { j: 1, c: 1 }, place: 'lips', manner: 'stop', en: 'Close both lips. Hold the air… pop!', ja: 'くちびるを閉じて、息をためて…パッ！' },
  b: { pose: { j: 1, c: 1, v: 1 }, place: 'lips', manner: 'stop', en: 'Close both lips, buzz, and pop!', ja: 'くちびるを閉じて、声を出しながらパッ！' },
  m: { pose: { j: 1, c: 1, v: 1, n: 1 }, place: 'lips', manner: 'nasal', en: 'Lips closed. Hum! The air goes out of your nose.', ja: 'くちびるを閉じてハミング。息は鼻から！' },
  f: { pose: { j: 2, lt: 1 }, place: 'lipteeth', manner: 'fric', en: 'Top teeth on your bottom lip. Blow!', ja: '上の歯を下くちびるにのせて、息を出す！' },
  v: { pose: { j: 2, lt: 1, v: 1 }, place: 'lipteeth', manner: 'fric', en: 'Teeth on your lip, and buzz!', ja: '歯をくちびるにのせて、声をふるわせる！' },
  'θ': { pose: { j: 2, tx: 50, ty: 107, bx: 140, by: 104, tout: 1 }, place: 'teeth', manner: 'fric', en: 'Tongue tip peeks out between your teeth. Blow gently.', ja: '舌先を歯の間から少し出して、そっと息を出す。' },
  'ð': { pose: { j: 2, tx: 50, ty: 107, bx: 140, by: 104, tout: 1, v: 1 }, place: 'teeth', manner: 'fric', en: 'Tongue between your teeth, and buzz.', ja: '舌を歯の間に。声をふるわせる。' },
  t: { pose: { j: 2, tx: 61, ty: 99, bx: 138, by: 102 }, place: 'ridge', manner: 'stop', en: 'Tongue tip taps the bumpy ridge… pop!', ja: '舌先を歯ぐきにつけて…パッとはなす！' },
  d: { pose: { j: 2, tx: 61, ty: 99, bx: 138, by: 102, v: 1 }, place: 'ridge', manner: 'stop', en: 'Tongue tip on the ridge, buzz, and pop.', ja: '舌先を歯ぐきに。声を出しながらはなす。' },
  n: { pose: { j: 2, tx: 61, ty: 99, bx: 138, by: 102, v: 1, n: 1 }, place: 'ridge', manner: 'nasal', en: 'Tongue tip on the ridge. Hum through your nose.', ja: '舌先を歯ぐきにつけて、鼻からハミング。' },
  s: { pose: { j: 2, tx: 63, ty: 103, bx: 136, by: 98, spread: 0.6 }, place: 'ridge', manner: 'fric', en: 'Tongue tip near the ridge. Smile and hiss: sss.', ja: '舌先を歯ぐきに近づけて、スーッ。' },
  z: { pose: { j: 2, tx: 63, ty: 103, bx: 136, by: 98, v: 1, spread: 0.6 }, place: 'ridge', manner: 'fric', en: 'Like s, but buzz like a bee: zzz.', ja: 'sと同じ形で、ハチみたいにズー。' },
  l: { pose: { j: 3, tx: 61, ty: 98, bx: 152, by: 114, v: 1 }, place: 'ridge', manner: 'approx', en: 'Tongue tip PRESSES the ridge. Air slides around the sides.', ja: '舌先を歯ぐきにしっかりつける！' },
  r: { pose: { j: 3, r: 0.5, tx: 86, ty: 95, bx: 150, by: 98, v: 1 }, place: 'post', manner: 'approx', en: 'Curl your tongue back. It touches NOTHING. Lips a little round.', ja: '舌を後ろに丸めて、どこにもつけない！' },
  'ʃ': { pose: { j: 2, r: 0.7, tx: 70, ty: 101, bx: 128, by: 92 }, place: 'post', manner: 'fric', en: 'Tongue pulled back a little, lips round: shhh.', ja: '舌を少し後ろに、くちびるを丸くしてシュー。' },
  'ʒ': { pose: { j: 2, r: 0.7, tx: 70, ty: 101, bx: 128, by: 92, v: 1 }, place: 'post', manner: 'fric', en: 'Like sh, with a buzz.', ja: 'shと同じ形で声を出す。' },
  'tʃ': { pose: { j: 2, r: 0.6, tx: 66, ty: 99, bx: 128, by: 94 }, place: 'post', manner: 'affr', en: 'Stop the air, then let it out as shhh: ch!', ja: '息を止めて、シュッと出す：チ！' },
  'dʒ': { pose: { j: 2, r: 0.6, tx: 66, ty: 99, bx: 128, by: 94, v: 1 }, place: 'post', manner: 'affr', en: 'Like ch, with a buzz: j!', ja: 'chと同じ形で声を出す：ヂ！' },
  k: { pose: { j: 3, tx: 72, ty: 121, bx: 176, by: 88 }, place: 'velum', manner: 'stop', en: 'The BACK of your tongue lifts and blocks… pop!', ja: '舌のおくを上げて止めて…パッ！' },
  g: { pose: { j: 3, tx: 72, ty: 121, bx: 176, by: 88, v: 1 }, place: 'velum', manner: 'stop', en: 'Back of the tongue up, buzz, and pop.', ja: '舌のおくを上げて、声を出しながらはなす。' },
  'ŋ': { pose: { j: 3, tx: 72, ty: 121, bx: 176, by: 88, v: 1, n: 1 }, place: 'velum', manner: 'nasal', en: 'Back of the tongue up. Hum through your nose: ng.', ja: '舌のおくを上げて、鼻からンー。' },
  w: { pose: { j: 2, r: 1, bx: 170, by: 94, v: 1 }, place: 'lips', manner: 'approx', en: 'Round your lips tight, then open: w.', ja: 'くちびるをしっかり丸めてから開く。' },
  j: { pose: { j: 2, tx: 68, ty: 114, bx: 120, by: 86, v: 1, spread: 0.5 }, place: 'palate', manner: 'approx', en: 'Tongue middle up near the roof: y.', ja: '舌の真ん中を上あごに近づける：イ。' },
  h: { pose: { j: 4 }, place: 'glottis', manner: 'fric', en: 'Just breathe out from your throat: haa.', ja: 'のどから息をはくだけ：ハー。' },
};
const V = (j: number, bx: number, by: number, tx: number, ty: number, r = 0, spread = 0, en = '', ja = ''): Info => ({ pose: { j, bx, by, tx, ty, r, spread, v: 1 }, place: 'vowel', manner: 'vowel', en, ja });
Object.assign(S, {
  'iː': V(3, 118, 88, 66, 116, 0, 1, 'Smile wide, tongue high and front: long ee.', 'にっこり口、舌を前に高く：イー'), i: V(3, 118, 88, 66, 116, 0, 1, 'Smile, tongue high and front: ee.', 'にっこり口：イ'),
  'ɪ': V(4, 122, 94, 66, 118, 0, 0.5, 'Relaxed, short i.', '力をぬいて短くイ'), e: V(6, 126, 100, 66, 120, 0, 0.4, 'Mouth half open: e.', '口を半分開けてエ'),
  'æ': V(9, 128, 114, 64, 126, 0, 0.8, 'Drop your jaw and spread: cat!', 'あごを下げて口を横に：エァ'), 'ʌ': V(7, 150, 110, 70, 124, 0, 0, 'Quick and relaxed: uh.', '短く軽いア'),
  'ə': V(4, 146, 106, 70, 120, 0, 0, 'Tiny, lazy sound: uh.', '弱く小さいア'), 'ɑː': V(11, 160, 122, 72, 132, 0, 0, 'Open wide, tongue low and back: ahh.', '口を大きく開けてアー'),
  'ɔː': V(8, 170, 112, 72, 126, 0.6, 0, 'Round lips, open: aw.', 'くちびるを丸くしてオー'), 'ʊ': V(4, 165, 96, 72, 120, 0.6, 0, 'Short, lips a little round: oo.', '短く、少し丸いウ'),
  'uː': V(3, 172, 90, 74, 120, 1, 0, 'Lips round and forward: long oo.', 'くちびるを前につき出してウー'), 'ɜː': V(4, 150, 100, 86, 97, 0.5, 0, 'Tongue bunched up, half open: er.', '舌を丸めてアー'),
});
const VD: Record<string, [string, string, string, string, string]> = {
  'iː': ['Spread (soft smile)', 'Close (almost shut)', 'High · Front', 'beat, see', '横に引く／ほぼ閉じる／舌は前で高く'],
  i: ['Spread (soft smile)', 'Close (almost shut)', 'High · Front', 'happy, me', '横に引く／ほぼ閉じる／舌は前で高く'],
  'ɪ': ['Slightly spread, relaxed', 'Close-mid', 'High · Front (relaxed)', 'sit, big', '少し横に、力をぬく／少し開く／舌は前'],
  e: ['Slightly spread', 'Mid (half open)', 'Mid · Front', 'bed, bet', '少し横に／半分開く／舌は前'],
  'æ': ['Spread wide', 'Open (jaw drops)', 'Low · Front', 'cat, bat', '横に大きく／あごを下げる／舌は前で低く'],
  'ʌ': ['Relaxed / neutral', 'Mid-open', 'Mid · Central', 'cup, bud', '力をぬく／半分以上開く／舌は真ん中'],
  'ə': ['Relaxed / neutral', 'Mid (half open)', 'Mid · Central', 'about, better', '力をぬく／半分開く／舌は真ん中'],
  'ɑː': ['Relaxed, open', 'Open (jaw drops wide)', 'Low · Back', 'father, car', '大きく開ける／あごを下げる／舌は後ろで低く'],
  'ɔː': ['Rounded (circle)', 'Mid-open', 'Mid-low · Back', 'bought, ball', '丸くする／半分以上開く／舌は後ろ'],
  'ʊ': ['A little rounded', 'Close-mid', 'High · Back (relaxed)', 'book, put', '少し丸く／少し開く／舌は後ろ'],
  'uː': ['Rounded, pushed forward (pout)', 'Close (almost shut)', 'High · Back', 'boot, blue', 'つき出して丸く／ほぼ閉じる／舌は後ろで高く'],
  'ɜː': ['Neutral, a little rounded', 'Mid', 'Mid · Central (bunched)', 'bird, her', 'ほぼ自然／半分開く／舌は真ん中で丸める'],
};
const DIPH: Record<string, [string, string]> = { 'aɪ': ['ɑː', 'ɪ'], 'aʊ': ['ɑː', 'ʊ'], 'oʊ': ['ɔː', 'ʊ'], 'ɔɪ': ['ɔː', 'ɪ'], 'eɪ': ['e', 'ɪ'] };
const IPA_LABEL: Record<string, string> = {};
const poseOf = (k: string): Pose => Object.assign({}, D, R, (S[k] || S['ə']).pose);
const isVowel = (k: string) => (S[k] || { manner: '' }).manner === 'vowel';

/* geometry used by painter + fairy */
const PLACE: Record<string, [number, number]> = { lips: [34, 106], lipteeth: [48, 108], teeth: [52, 104], ridge: [64, 95], post: [88, 88], palate: [120, 80], velum: [182, 90], glottis: [206, 202], vowel: [120, 104] };
const PAINT: Record<string, string> = {
  lips: 'M46 96 Q30 96 28 104 Q36 110 48 108 M48 112 Q32 112 30 118', lipteeth: 'M48 98 L54 112 M34 112 Q44 114 52 112', teeth: 'M48 97 L56 97 L55 113 L50 112 Z',
  ridge: 'M56 98 Q64 88 82 88', post: 'M80 88 Q96 82 112 78', palate: 'M110 78 Q132 70 154 75', velum: 'M168 80 Q186 86 196 104', glottis: 'M200 198 Q207 192 214 198 Q207 206 200 198', vowel: 'M80 110 Q120 92 160 104',
};
function airPath(info: Info, p: Pose): [number, number][] {
  const start: [number, number][] = [[226, 236], [208, 212], [204, 160], [198, 118]];
  if (info.manner === 'nasal') return [...start, [192, 96], [160, 74], [100, 72], [56, 80], [14, 84]];
  if (info.place === 'glottis') return [...start, [150, 104], [90, 106], [10, 108]];
  const pl = PLACE[info.place] || PLACE.vowel;
  const over: [number, number] = [p.bx, p.by - 12];
  return [...start, over, info.place === 'vowel' ? [80, 104] : pl, [10, 108]];
}
function along(pts: [number, number][], t: number): [number, number] {
  const seg: number[] = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let x = t * L; for (let i = 0; i < seg.length; i++) { if (x <= seg[i]) { const k = seg[i] ? x / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } x -= seg[i]; }
  return pts[pts.length - 1];
}
/** fairy progress: stops wait behind the closure, fricatives squeeze slowly, others flow */
function fairyT(info: Info, u: number): number {
  if (info.manner === 'stop' || info.manner === 'affr') return u < 0.6 ? 0.62 * (u / 0.6) : 0.62 + 0.38 * Math.min(1, (u - 0.6) / 0.25);
  if (info.manner === 'fric') return u < 0.3 ? 0.6 * (u / 0.3) : u < 0.8 ? 0.6 + 0.15 * ((u - 0.3) / 0.5) : 0.75 + 0.25 * ((u - 0.8) / 0.2);
  return u;
}

type Step = { k: string; d: number; syl: number; stress: boolean; idx: number };
function buildSteps(phones: string[], vowelsStress: number[]): Step[] {
  const out: Step[] = []; let syl = 0; let vi = 0;
  phones.forEach((ph, idx) => {
    const parts = DIPH[ph] || [ph]; const vowel = isVowel(parts[0]);
    if (vowel) { syl = vi; }
    const stress = vowel && vowelsStress[vi] === 1;
    parts.forEach((k, pi) => out.push({ k, d: (vowel ? (pi ? 170 : 300) : 220) * (stress ? 1.9 : 1) * (k === 'ə' ? 0.75 : 1), syl, stress, idx }));
    if (vowel) vi++;
  });
  // consonants belong to the next vowel's syllable (onsets)
  for (let i = 0; i < out.length; i++) if (!isVowel(out[i].k)) { const nx = out.slice(i).find(s => isVowel(s.k)); if (nx) out[i].syl = nx.syl; else out[i].syl = Math.max(0, vi - 1); }
  return out;
}

const SKIN = '#FFE3D3', SKIN_D = '#D99A84', HAIR = '#6B4430', CHEEK = '#FF9DB0', CAV = '#8E3B55';
const SAYS: Record<string, string> = { p: 'p!', b: 'b!', m: 'mmm', f: 'fff', v: 'vvv', 'θ': 'th', 'ð': 'th', t: 't!', d: 'd!', n: 'nnn', s: 'sss', z: 'zzz', l: 'lll', r: 'rrr', 'ʃ': 'shh', 'ʒ': 'zh', 'tʃ': 'ch!', 'dʒ': 'j!', k: 'k!', g: 'g!', 'ŋ': 'ng', w: 'w!', j: 'y!', h: 'hhh', 'iː': 'eee', i: 'ee', 'ɪ': 'i', e: 'e', 'æ': 'a!', 'ʌ': 'uh', 'ə': 'uh', 'ɑː': 'ahh', 'ɔː': 'aw', 'ʊ': 'oo', 'uː': 'ooo', 'ɜː': 'er' };
const PAINT_SAY: Record<string, [string, string]> = {
  lips: ['I’m painting the LIPS! They press together like a sandwich 🥪.', 'くちびるをぬってるよ！サンドイッチみたいにくっつけてね。'],
  lipteeth: ['TOP TEETH + BOTTOM LIP! Bite your lip gently, like a bunny 🐰.', '上の歯と下くちびる！ウサギみたいにそっとかんでね。'],
  teeth: ['The TEETH! Your tongue peeks out like a shy turtle 🐢.', '歯だよ！舌がカメみたいにちょっと顔を出すよ。'],
  ridge: ['This bumpy spot is the RIDGE (歯ぐき). Touch it with your tongue tip!', 'でこぼこの所が歯ぐき。舌先でさわってみて！'],
  post: ['Just BEHIND the ridge. For r, the tongue floats like a balloon 🎈 — no touching!', '歯ぐきのうしろ。rは舌が風船みたいにうくよ！'],
  palate: ['The ROOF of your mouth (上あご). The middle of the tongue lifts up.', '上あごだよ。舌の真ん中を上げてね。'],
  velum: ['The SOFT roof at the back. The back of your tongue pushes up here.', 'おくのやわらかい上あご。舌のおくでおし上げて！'],
  glottis: ['Down in the THROAT! Just breathe out, like fogging a window: haa.', 'のどの中！窓をくもらせるように、ハー。'],
  vowel: ['No touching! The JAW and LIPS make the shape. Let your voice flow 🎶.', 'どこもつけないよ！あごとくちびるで形を作って、声を流そう。'],
};
const MANNER_SAY: Record<string, string> = { stop: 'Hold the air… then POP! 💥', nasal: 'The soft palate drops: air goes out of the NOSE 👃.', fric: 'Squeeze the air through a tiny gap: hiss! 💨', affr: 'Stop the air, then let it hiss out: ch!', approx: 'Glide smoothly, no pop.', vowel: 'Open and let the voice ring.' };
const lerp = (a: Pose, b: Pose, t: number): Pose => { const o: any = {}; for (const k in D) o[k] = a[k] + (b[k] - a[k]) * t; return o; };
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function MouthMotion({ mode, phones, vowels, word, chunks, title }: { mode: 'sound' | 'word'; phones: string[]; vowels?: { v: string; s: number }[]; word: string; chunks?: string[] | null; title?: string }) {
  const [speed, setSpeed] = useState(0.5); const [voice, setVoice] = useState(true); const [cur, setCur] = useState(-1); const [playing, setPlaying] = useState(false);
  const refs = useRef<Record<string, any>>({}); const pausedRef = useRef(false); const [paused, setPaused] = useState(false); const [guides, setGuides] = useState(true); const [autoP, setAutoP] = useState(false); const [boom, setBoom] = useState<{ x: number; y: number; n: number } | null>(null); const pose = useRef<Pose>(poseOf('ə')); const raf = useRef(0);
  const steps: Step[] = useMemo(() => {
    if (mode === 'sound') { const k = phones[0]; const base = DIPH[k] ? DIPH[k][0] : k; return [{ k: base, d: 1300, syl: 0, stress: false, idx: 0 }]; }
    return buildSteps(phones, (vowels || []).map(v => v.s));
  }, [mode, phones, vowels]);
  const focus = mode === 'sound' ? steps[0] : steps[Math.max(0, cur)];
  const finfo = S[focus ? focus.k : 'ə'] || S['ə'];
  const R0 = (k: string) => refs.current[k];
  function draw(p: Pose) {
    const a = (p.j * Math.PI) / 180, dy = 170 * Math.sin(a);
    R0('jaw')?.setAttribute('transform', `rotate(${p.j} 215 82)`); R0('lt')?.setAttribute('transform', `rotate(${p.j} 215 82)`);
    const ro = (x: number, y: number) => { const c = Math.cos(a), s2 = Math.sin(a); return [215 + (x - 215) * c - (y - 82) * s2, 82 + (x - 215) * s2 + (y - 82) * c].map(v => Math.round(v * 10) / 10); };
    const [t1x, t1y] = ro(55, 107), [f1x, f1y] = ro(60, 120), [f2x, f2y] = ro(150, 140), [f3x, f3y] = ro(196, 136);
    R0('cav')?.setAttribute('d', `M56 98 Q70 88 84 88 Q112 72 150 74 Q176 78 194 100 L202 226 L194 226 L${f3x} ${f3y} Q${f2x} ${f2y} ${f1x} ${f1y} L${t1x} ${t1y} Z`);
    const fy = 124 + dy * 0.85;
    R0('tg')?.setAttribute('d', `M196 200 C204 152 ${p.bx + 26} ${p.by - 2} ${p.bx} ${p.by} S ${p.tx + 18} ${p.ty - 4} ${p.tx} ${p.ty} C ${p.tx - 4} ${p.ty + 7} ${p.tx + 4} ${fy} ${p.tx + 16} ${fy} L180 ${fy + 22} Q190 208 196 200 Z`);
    const px = -8 * p.r; let ly = 113 + dy * 0.95; ly = ly + (106 - ly) * p.c; ly = ly + (111 - ly) * p.lt; const lx = p.lt * 7;
    R0('ul')?.setAttribute('d', `M${46 + px} 96 Q${30 + px} 96 ${28 + px} 104 Q${36 + px} 108 ${48 + px * 0.5} 106 Z`);
    R0('ll')?.setAttribute('d', `M${48 + px * 0.5 + lx} ${ly} Q${32 + px + lx} ${ly} ${30 + px + lx} ${ly + 4} Q${36 + px + lx} ${ly + 14} ${50 + lx} ${ly + 10} Z`);
    R0('vel')?.setAttribute('d', `M182 84 Q194 ${92 + p.n * 6} ${196 - p.n * 6} ${106 + p.n * 8}`);
    R0('bz')?.setAttribute('class', 'mm-buzz' + (p.v > 0.5 ? ' on' : ''));
    // front view lips
    const W = 40 - 17 * p.r + 8 * p.spread; const open = Math.max(0, (1 - p.c) * (1 - 0.7 * p.lt)) * (2.5 + p.j * 2.9);
    const cy = 80; const top = cy - open * 0.45, bot = cy + open * 0.55;
    R0('fl')?.setAttribute('d', `M${60 - W / 2} ${cy} Q60 ${top - 6 - p.r * 2} ${60 + W / 2} ${cy} Q60 ${bot + 7 + p.r * 2} ${60 - W / 2} ${cy} Z`);
    R0('fm')?.setAttribute('d', `M${60 - W / 2 + 4} ${cy} Q60 ${top - 1} ${60 + W / 2 - 4} ${cy} Q60 ${bot + 2} ${60 - W / 2 + 4} ${cy} Z`);
    R0('ft')?.setAttribute('opacity', open > 5 || p.lt > 0.5 ? '1' : '0');
    R0('ft')?.setAttribute('y', String(top - 1)); R0('ft')?.setAttribute('width', String(Math.max(6, W - 12))); R0('ft')?.setAttribute('x', String(60 - Math.max(6, W - 12) / 2));
    R0('fto')?.setAttribute('opacity', p.tout > 0.5 ? '1' : '0');
    R0('ftg')?.setAttribute('opacity', open > 8 ? '1' : '0'); R0('ftg')?.setAttribute('cy', String(bot - 2));
  }
  function fairy(info: Info, p: Pose, u: number) {
    const [x, y] = along(airPath(info, p), fairyT(info, Math.min(1, Math.max(0, u))));
    R0('fairy')?.setAttribute('transform', `translate(${x} ${y})`);
    const out = fairyT(info, Math.min(1, Math.max(0, u))) > 0.9;
    const b = R0('bub'); if (b) { b.setAttribute('opacity', out ? '1' : '0'); b.setAttribute('transform', `translate(${Math.max(26, x + 8)} ${Math.max(32, y)})`); }
  }
  const CONTACT = (k: string, info: Info) => (info.manner === 'stop' || info.manner === 'nasal' || info.manner === 'affr') || ['f', 'v', 'θ', 'ð', 'l'].includes(k);
  const lastOpts = useRef<{ step: 'none' | 'phone' | 'syll'; guides: boolean }>({ step: 'phone', guides: true });
  function run(opts: { step: 'none' | 'phone' | 'syll'; guides: boolean } = { step: 'none', guides: true }, startAt = 0) {
    lastOpts.current = opts;
    cancelAnimationFrame(raf.current); const slow = 1 / speed; setPlaying(true); setGuides(opts.guides); setAutoP(false);
    const seq: { p: Pose; d: number; i: number; info: Info; hold?: boolean; say?: string; k?: string }[] = [{ p: poseOf('ə'), d: 280, i: -1, info: S['ə'] }];
    if (mode === 'sound') { const s = steps[0]; seq.push({ p: poseOf(s.k), d: 1400, i: 0, info: S[s.k], hold: true, say: SAYS[s.k] || s.k, k: s.k }, { p: Object.assign({}, D, R), d: 450, i: -1, info: S['ə'] }); }
    else { steps.forEach((s, i) => { const p = poseOf(s.k); if (s.stress) p.j += 2.5; seq.push({ p, d: s.d, i, info: S[s.k] || S['ə'], say: SAYS[s.k] || s.k, k: s.k }); }); seq.push({ p: Object.assign({}, D, R), d: 420, i: -1, info: S['ə'] }); }
    if (voice && opts.step === 'none' && startAt === 0) say(word, speed >= 1 ? 0.8 : speed >= 0.5 ? 0.5 : 0.3);
    let i = startAt > 0 && mode === 'word' ? Math.min(seq.length - 2, startAt + 1) : 0; let t0 = performance.now(); let from = pose.current; setCur(seq[i].i); let pauseStart = 0; pausedRef.current = false; setPaused(false); let waited = -1; let boomed = -1;
    const tick = (now: number) => {
      if (pausedRef.current) { if (!pauseStart) pauseStart = now; raf.current = requestAnimationFrame(tick); return; }
      if (pauseStart) { t0 += now - pauseStart; pauseStart = 0; }
      const st = seq[i]; const d = st.d * slow; const t = Math.min(1, (now - t0) / d);
      pose.current = lerp(from, st.p, ease(Math.min(1, t / 0.45))); draw(pose.current);
      if (st.i >= 0 && opts.guides) { if (R0('bubt') && R0('bubt').textContent !== st.say) R0('bubt').textContent = st.say || ''; fairy(st.info, st.p, t); } else { R0('fairy')?.setAttribute('transform', 'translate(-40 -40)'); R0('bub')?.setAttribute('opacity', '0'); }
      if (st.i >= 0 && t >= 0.45 && boomed !== i && st.k && CONTACT(st.k, st.info)) { boomed = i; const pl = PLACE[st.info.place] || PLACE.vowel; setBoom({ x: pl[0], y: pl[1], n: Date.now() }); }
      if (t >= 1) {
        if (st.i >= 0 && opts.step !== 'none' && waited !== i) {
          const nx = seq[i + 1]; const endSyl = !nx || nx.i < 0 || (steps[nx.i] && steps[st.i] && steps[nx.i].syl !== steps[st.i].syl);
          if (opts.step === 'phone' || endSyl) { waited = i; pausedRef.current = true; setPaused(true); setAutoP(true); pauseStart = now; raf.current = requestAnimationFrame(tick); return; }
        }
        i++; from = pose.current; t0 = now; setBoom(null); if (i >= seq.length) { setPlaying(false); setCur(-1); setAutoP(false); if (opts.step !== 'none' && voice) say(word, 0.8); return; } setCur(seq[i].i);
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }
  useEffect(() => { draw(pose.current); R0('fairy')?.setAttribute('transform', 'translate(226 236)'); return () => cancelAnimationFrame(raf.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const firstOfSyl = (sy: number) => Math.max(0, steps.findIndex(x => x.syl === sy));
  const jumpPh = (i: number) => { cancelAnimationFrame(raf.current); const o = lastOpts.current.step === 'none' ? { step: 'phone' as const, guides: true } : lastOpts.current; run(o.step === 'syll' ? { step: 'phone', guides: true } : o, i); };
  const jumpSyl = (sy: number) => { cancelAnimationFrame(raf.current); run({ step: 'syll', guides: true }, firstOfSyl(sy)); };
  const back = () => { const c0 = Math.max(0, cur); if (lastOpts.current.step === 'syll') { const sy = steps[c0] ? steps[c0].syl : 0; jumpSyl(Math.max(0, sy - 1)); } else jumpPh(Math.max(0, c0 - 1)); };
  const toFirst = () => { cancelAnimationFrame(raf.current); run(lastOpts.current.step === 'none' ? { step: 'phone', guides: true } : lastOpts.current, 0); };
  const place = finfo.place; const [ppx, ppy] = PLACE[place] || PLACE.vowel;
  const showPaint = guides && (mode === 'sound' ? cur === 0 : cur >= 0);
  const set = (k: string) => (el: any) => { refs.current[k] = el; };
  const sylList = chunks && chunks.length ? chunks : [];
  const strongSyl = (vowels || []).findIndex(v => v.s === 1);
  return (
    <div className="mm">
      <h3 className="mm-title">👧 Momo’s Mouth{title ? ' · ' + title.replace(/^🎬\s*/, '') : ''}</h3>
      <div className="mm-views">
        <svg viewBox="0 -10 260 250" className="mm-side" role="img" aria-label="Side view inside the mouth">
          <path d="M232 236 L232 120 Q246 70 226 40 Q196 2 140 4 Q90 6 66 34 Q56 48 54 60 Q48 68 40 74 Q34 80 40 86 Q44 90 40 94 Q36 98 38 104 L250 104 L250 236 Z" fill={SKIN} stroke={SKIN_D} strokeWidth="2" />
          <path d="M60 40 Q76 4 140 4 Q204 4 230 40 Q240 58 236 80 Q222 58 196 50 Q160 34 120 30 Q86 28 60 40 Z" fill={HAIR} />
          <path d="M142 6 Q136 -6 148 -8 Q150 2 142 6 Z" fill="#7FC97F" stroke="#4E9A4E" strokeWidth="1" />
          <path d="M192 60 Q206 60 206 74 Q206 88 192 88 Q198 74 192 60 Z" fill={SKIN} stroke={SKIN_D} strokeWidth="2" />
          <ellipse cx="112" cy="50" rx="10" ry="13" fill="#3A2A2A" /><circle cx="108" cy="45" r="4" fill="#fff" /><circle cx="114" cy="56" r="1.8" fill="#fff" />
          <path d="M100 38 Q96 32 92 34 M104 36 Q102 30 98 30" stroke="#3A2A2A" strokeWidth="2" strokeLinecap="round" fill="none" />
          <ellipse cx="96" cy="72" rx="10" ry="6" fill={CHEEK} opacity="0.85" />
          <path d="M62 84 Q110 64 178 72 L200 88 L200 98 Q150 80 96 88 Q70 92 62 92 Z" fill="#F7C9BB" />
          <g ref={set('jaw')}><path d="M36 116 Q34 128 44 136 Q60 158 110 166 Q170 176 214 150 L250 150 L250 112 L36 112 Z" fill={SKIN} stroke={SKIN_D} strokeWidth="2" /><path d="M58 118 L196 134" stroke="#C98F86" strokeWidth="2" fill="none" /></g>
          <path d="M200 96 L208 226 L250 226 L250 96 Z" fill={SKIN} />
          <path ref={set('cav')} fill={CAV} />
          <g ref={set('lt')}><polygon points="49,118 57,118 56,106 50,107" fill="#fff" stroke="#5F5E5A" strokeWidth="1.2" /></g>
          <path d="M58 96 Q70 88 84 88 Q112 72 150 74 Q170 76 182 84" fill="none" stroke="#3B2A40" strokeWidth="2.5" />
          <path ref={set('vel')} fill="none" stroke="#C26A6A" strokeWidth="7" strokeLinecap="round" />
          <path d="M202 96 L206 224" stroke={SKIN_D} strokeWidth="2" fill="none" />
          <polygon points="48,97 56,97 55,113 50,112" fill="#fff" stroke="#5F5E5A" strokeWidth="1.2" />
          <path ref={set('tg')} fill="#E8818C" stroke="#993556" strokeWidth="1.5" />
          <path ref={set('ul')} fill="#E85A6B" stroke="#8A2233" strokeWidth="1.2" />
          <path ref={set('ll')} fill="#E85A6B" stroke="#8A2233" strokeWidth="1.2" />
          <ellipse cx="226" cy="236" rx="22" ry="10" fill="#F7C1C1" opacity="0.7" />
          {showPaint && <path key={place + cur} d={PAINT[place]} className="mm-paint" fill="none" stroke="#FFD84D" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />}
          {showPaint && <g><path d={`M226 22 L${ppx} ${ppy}`} stroke="#8B5A2B" strokeWidth="3" strokeLinecap="round" /><circle cx={ppx} cy={ppy} r="4.5" fill="#FF5C6C" stroke="#fff" strokeWidth="1.5" className="mm-tip" /><g transform="translate(226 -6) scale(0.3)"><path d="M30 0 Q40 -6 50 0 L70 60 Q72 74 60 74 L20 74 Q8 74 10 60 Z" fill="#1E5BE6" stroke="#123C9C" strokeWidth="3" /><circle cx="32" cy="26" r="4" fill="#151522" /><circle cx="48" cy="26" r="4" fill="#151522" /><path d="M34 36 Q40 42 46 36" stroke="#151522" strokeWidth="3" fill="none" /></g></g>}
          {boom && <g key={boom.n} className="mm-boom" transform={`translate(${boom.x} ${boom.y})`}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(q => <rect key={q} x="-2" y="-2" width="4" height="6" rx="1" fill={['#FF5C6C', '#FFD84D', '#36C27A', '#3FA7FF', '#A57BFF'][q % 5]} style={{ ['--a' as any]: q * 36 + 'deg' }} />)}<text x="0" y="-12" textAnchor="middle" className="mm-touch">touch!</text></g>}
          <g ref={set('bz')} className="mm-buzz"><path d="M214 200 l6 -4 l6 4 l6 -4 M214 210 l6 -4 l6 4 l6 -4" fill="none" stroke="#BA7517" strokeWidth="2.5" /></g>
          <g ref={set('fairy')}><g className="mm-panda"><ellipse cx="0" cy="6" rx="6" ry="5" fill="#fff" stroke="#2B2B33" strokeWidth="1.2" /><circle cx="-5" cy="-6" r="2.6" fill="#2B2B33" /><circle cx="5" cy="-6" r="2.6" fill="#2B2B33" /><circle cx="0" cy="-1" r="6.5" fill="#fff" stroke="#2B2B33" strokeWidth="1.2" /><ellipse cx="-2.5" cy="-1.5" rx="1.8" ry="2.2" fill="#2B2B33" /><ellipse cx="2.5" cy="-1.5" rx="1.8" ry="2.2" fill="#2B2B33" /><circle cx="-2.2" cy="-2" r="0.7" fill="#fff" /><circle cx="2.8" cy="-2" r="0.7" fill="#fff" /><ellipse cx="0" cy="2" rx="1.2" ry="0.8" fill="#2B2B33" /><circle cx="-4" cy="11" r="1.8" fill="#2B2B33" /><circle cx="4" cy="11" r="1.8" fill="#2B2B33" /></g></g>
          <g ref={set('bub')} opacity="0"><rect x="-22" y="-30" width="44" height="18" rx="8" fill="#fff" stroke="#2B2B33" strokeWidth="1.4" /><path d="M-4 -12 L0 -6 L4 -12 Z" fill="#fff" stroke="#2B2B33" strokeWidth="1.2" /><text ref={set('bubt')} x="0" y="-17" textAnchor="middle" className="mm-bubt">p!</text></g>
          <text x="60" y="85" className="mm-lbl w">ridge</text><text x="124" y="70" className="mm-lbl w">roof</text><text x="168" y="64" className="mm-lbl w">nose air</text><text x="160" y="236" className="mm-lbl">lungs ▶</text>
        </svg>
        <svg viewBox="0 -4 120 114" className="mm-front" role="img" aria-label="Front view of the lips">
          <circle cx="14" cy="62" r="8" fill={SKIN} stroke={SKIN_D} strokeWidth="1.5" /><circle cx="106" cy="62" r="8" fill={SKIN} stroke={SKIN_D} strokeWidth="1.5" />
          <circle cx="60" cy="58" r="47" fill={SKIN} stroke={SKIN_D} strokeWidth="2" />
          <path d="M14 52 Q14 10 60 10 Q106 10 106 52 Q96 30 76 26 Q72 38 58 34 Q48 40 40 30 Q22 34 14 52 Z" fill={HAIR} />
          <path d="M60 11 Q54 0 64 -2 Q66 6 60 11 Z" fill="#7FC97F" stroke="#4E9A4E" strokeWidth="1" />
          <ellipse cx="40" cy="54" rx="7" ry="9" fill="#3A2A2A" /><ellipse cx="80" cy="54" rx="7" ry="9" fill="#3A2A2A" /><circle cx="37" cy="50" r="2.6" fill="#fff" /><circle cx="77" cy="50" r="2.6" fill="#fff" /><circle cx="42" cy="58" r="1.2" fill="#fff" /><circle cx="82" cy="58" r="1.2" fill="#fff" />
          <ellipse cx="28" cy="72" rx="8" ry="5" fill={CHEEK} opacity="0.85" /><ellipse cx="92" cy="72" rx="8" ry="5" fill={CHEEK} opacity="0.85" /><path d="M58 66 Q60 69 62 66" fill="none" stroke={SKIN_D} strokeWidth="1.8" strokeLinecap="round" />
          <path ref={set('fl')} fill="#E85A6B" stroke="#8A2233" strokeWidth="1.5" />
          <path ref={set('fm')} fill="#5A1E2B" />
          <rect ref={set('ft')} height="5" rx="1.5" fill="#fff" />
          <ellipse ref={set('ftg')} cx="60" cy="82" rx="7" ry="3" fill="#E8818C" />
          <ellipse ref={set('fto')} cx="60" cy="80" rx="6" ry="3.5" fill="#E8818C" stroke="#993556" strokeWidth="1" />
        </svg>
      </div>
      {showPaint && <div className="mm-say"><span className="mm-sayicon" aria-hidden="true">👉</span><div><b>{PAINT_SAY[place] ? PAINT_SAY[place][0] : ''}</b> {MANNER_SAY[finfo.manner]}<br /><span lang="ja" className="u-small">{PAINT_SAY[place] ? PAINT_SAY[place][1] : ''}</span></div></div>}
      {mode === 'word' && <div className="mm-syl">{(sylList.length ? sylList : [word]).map((s, i) => <span key={i} role="button" tabIndex={0} title="Tap to show this part" onClick={() => jumpSyl(i)} className={(i === strongSyl ? 'st ' : '') + (cur >= 0 && steps[cur] && steps[cur].syl === i ? 'cur' : '')}>{i === strongSyl ? s.toUpperCase() : s}</span>)}</div>}
      {mode === 'word' && <div className="mm-ph">{steps.map((s, i) => <span key={i} role="button" tabIndex={0} title="Tap to show this sound" className={i === cur ? 'cur' : ''} onClick={() => jumpPh(i)}>{s.k}</span>)}</div>}
      {mode === 'word' && <p className="u-small u-center">👆 Tap a part or a sound to jump to it.</p>}
      {paused && <p className="mm-paused">{autoP ? '⏸ Stopped here: read the notes and look at the mouth. Then press ⏭ Next.' : '⏸ Paused: look where the tongue and lips are.'} <span lang="ja">止めて、舌とくちびるの位置を見よう。</span></p>}
      {finfo.manner === 'vowel' && focus && VD[focus.k] && <div className="mm-vd"><span>👄 <b>Lips:</b> {VD[focus.k][0]}</span><span>⬇️ <b>Jaw:</b> {VD[focus.k][1]}</span><span>👅 <b>Tongue:</b> {VD[focus.k][2]}</span><span>🔤 like <b>{VD[focus.k][3]}</b></span><span lang="ja" className="u-small">{VD[focus.k][4]}</span></div>}
      <p className="mm-cap"><b>/{focus ? focus.k : ''}/</b> {finfo.en} <span lang="ja">{finfo.ja}</span>{finfo.manner === 'nasal' ? ' 👃' : ''}{(finfo.pose.v || finfo.manner === 'vowel') ? ' 🔔 voice ON (throat shakes)' : ' 🤫 voice OFF (just air)'}</p>
      <div className="mm-ctl">
        {!playing ? (mode === 'sound'
          ? <button className="u-btn u-main" onClick={() => run({ step: 'none', guides: true })}>▶ Show the sound</button>
          : <><button className="u-btn u-main" onClick={() => run({ step: 'phone', guides: true })}>👣 Sound by sound</button><button className="u-btn u-main" onClick={() => run({ step: 'syll', guides: true })}>🧩 Part by part</button><button className="u-btn" onClick={() => run({ step: 'none', guides: false })}>▶ Whole word</button></>)
          : <button className="u-btn u-main" onClick={() => { pausedRef.current = !pausedRef.current; setPaused(pausedRef.current); if (!pausedRef.current) setAutoP(false); try { if (pausedRef.current) window.speechSynthesis?.pause(); else window.speechSynthesis?.resume(); } catch { /* ignore */ } }}>{paused ? (autoP ? '⏭ Next' : '▶ Resume') : '⏸ Pause'}</button>}
        {mode === 'word' && playing && <><button className="u-btn" onClick={back} title="Back one">⏮ Back</button><button className="u-btn" onClick={toFirst} title="Back to the first sound">⏪ First</button></>}
        <span className="mm-speed" role="group" aria-label="Speed">{[1, 0.5, 0.25].map(s => <button key={s} className={'u-chip' + (speed === s ? ' on' : '')} onClick={() => setSpeed(s)}>{s}x</button>)}</span>
        <label className="u-sel"><input type="checkbox" checked={voice} onChange={e => setVoice(e.target.checked)} /> 🔊 voice</label>
        <button className="u-btn" onClick={() => say(word, 0.9)}>🔊 Normal speed</button>
      </div>
      <p className="u-small">👣 Sound by sound / 🧩 Part by part stop automatically so you can read. ▶ Whole word plays smoothly without helpers. 🐼 Pan-chan rides the air and shouts the sound. 👉 The mascot points at the part that matters. 🎊 = something touches.</p>
    </div>
  );
}
void IPA_LABEL;
