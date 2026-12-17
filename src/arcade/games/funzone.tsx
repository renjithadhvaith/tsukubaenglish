// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Fun Zone: three original arcade games with English multiple-choice gates.
   🐦 Catapult Critters (slingshot physics) · 🍉 Word Slicer (swipe the right answer) · ♟️ Checkmate Quest (mate-in-one).
   Open to everyone from the Home page (no unit codes). Results go to statistics when a student is signed in,
   and best scores (name + grade) are kept on the device. Also playable inside each unit (🎮 Fun tab). */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { DATA, unitContent, store, unitsOf, unitLabel, lockIdFor } from '../lib/core';
import { KEY_SENTENCES } from '../data/keySentences';
import { hashFor, snowballData, surfData, sentMachineData } from '../lib/pillowData';
import { esQuizFor, type EsQ } from '../data/esQuiz';
import { picQuestion, meaningQuestion } from '../data/quizFix';
import { refreshCustom, customVersion, onCustomChange } from '../lib/quizbank';
import { logAttempt, logAnswer } from '../lib/tracking';
import { useLocks } from '../lib/locks';
import { sectionOpenForClass } from '../lib/sections';
import { FZ_GRADES } from './fzinfo';
import { say, speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { GameMusic } from './gamemusic'; /* 🎵 the Fun Zone page mounts each game's tune itself (it is not the unit game page) */
import './funzone.css';
import { PaintSplat, SnowballFort } from './funzone2';
import { BlockQuest } from './funzone4';
import { KeyGrabFZ } from './keygrab'; /* v34: 🔑 Keyword Grab (gets the words as items/sents props) */
import { TsunagiCheer } from '../components/tsunagi';
import { Chess3D } from './chess3d';
import { submitFunScore, registerFunGames } from '../lib/trophies';
import { WeekTop3 } from '../components/trophy';
import { HELP } from './help';
import { isDemo, useDemo, DemoButton, DemoRibbon } from '../lib/demo';
import { ShareButton } from '../lib/share';
import { VocabularyEmoji } from '../components/vocabemoji';
import { KnobsButton } from '../components/knobs'; /* v31: 🎛️ voice and other knobs in the Fun Zone too (teacher) */
import { LilyLeap, HOPS } from './lilyleap'; /* v2 Lily Leap */
const MonkeyEscapeLazyFZ = lazy(() => import('./monkeyescape').then(m => ({ default: m.MonkeyEscapeFZ })));
import { CuteLoader } from '../components/CuteLoader';
function MonkeyFZ({ hooks }: { hooks: Hooks }) { return <Suspense fallback={<CuteLoader icon="monkey" emoji="🐒" label="Loading Monkey Escape…" ja="ジャングルを じゅんびちゅう…" />}><MonkeyEscapeLazyFZ hooks={hooks} /></Suspense>; }
/* 🛡️ Blunder Radar (Nov 2026): JHS chess trainer, loaded only when opened (its chess engine stays out of the main bundle) */
const BlunderRadarLazy = lazy(() => import('./BlunderRadar'));
/* 🥷 Tsunagi's Puzzle Dojo (Dec 2026): 12 logic puzzles (ideas from Simon Tatham's Portable Puzzle Collection), loaded only when opened.
   Hints cost one English question, a bonus question follows each solve; Word Slide spells the grade/unit words (items prop). */
const LivingArtLazy = lazy(() => import('./livingart').then(m => ({ default: m.LivingArtFZ })));
function LivingArtFZ(p: { hooks: Hooks }) { return <Suspense fallback={<CuteLoader icon="game" emoji="🎨" label="Opening the Living Art Gallery…" ja="うごく美術館を じゅんびちゅう…" />}><LivingArtLazy {...p} /></Suspense>; }
const PuzzleDojoLazy = lazy(() => import('./puzzledojo').then(m => ({ default: m.PuzzleDojoFZ })));
function PuzzleDojoFZ(p: { hooks: Hooks; items?: Item[] }) { return <Suspense fallback={<CuteLoader icon="game" emoji="🥷" label="Opening the Puzzle Dojo…" ja="パズル道場を じゅんびちゅう…" />}><PuzzleDojoLazy {...p} /></Suspense>; }
/* 🪟 Window Town (Dec 2026): a snowy Tsukuba street made in Google Flow. Each paper window shows a moving shadow:
   guess "What is he doing?", then the screen slides open. Its own page (public/windowtown/), shown in a frame, with
   the Hub's American voice clips. No question gates: the guessing IS the English. */
function WindowTownFZ() {
  const box = useRef<HTMLDivElement>(null);
  const full = () => { try { const el: any = box.current; if (document.fullscreenElement) void document.exitFullscreen(); else if (el?.requestFullscreen) void el.requestFullscreen().catch(() => {}); } catch { /* ignore */ } };
  return <div className="fz-wt" ref={box} style={{ position: 'relative', width: '100%', aspectRatio: '16 / 10', maxHeight: '82vh', borderRadius: 14, overflow: 'hidden', background: '#0b1130' }}>
    <iframe title="Window Town" src={((import.meta as any).env?.BASE_URL || '/') + 'windowtown/index.html?embed=1'} allow="autoplay; fullscreen" style={{ border: 0, width: '100%', height: '100%', display: 'block' }} />
    <button className="u-btn" onClick={full} style={{ position: 'absolute', right: 10, bottom: 10 }} aria-label="Full screen">⛶ Full screen</button>
  </div>;
}
/* 🎬 Pillowfort games (Dec 2026): each is its own page in public/<dir>/, shown in a frame like Window Town.
   ⛵ Paper Boat River: steer a paper boat by swiping the water; follow spoken directions (Turn left. Go straight. Go under the bridge.)
   ❄️ Snowball Sentence: roll a snowball over word chunks in order; each sentence becomes a snowman.
   🏮 Tsunagi's Wobbly Food Stall: hear the ninja animals' orders and stack the food on a wobbly tray.
   🌊 Sound Wave Surf: stressed syllables are big waves; tap their crests (I WANT to GO to ky-O-to).
   🌾 Firefly Rice Fields: hear light or right (b/v, s/th, si/shi, f/h too) and catch the firefly with that word.
   🎸 Moonlight Encore: a musical journey (Renjith's concept art); cosmic creatures sing a line, Rin plays back the STRESSED beats.
   🥁 Taiko Festival Train: words are train cars; hit the taiko when two words link (Check‿it‿out!) and leave them apart when they don't.
   📱 Phones (Dec 2026): a small screen shows a ▶ Play cover; the game then fills the whole screen (fixed layer + fullscreen
   where the browser allows it, landscape lock where allowed) with a ✕ to come back. Each page also asks to turn a phone sideways. */
const FRAME_PHONE_Q = '(max-width: 900px) and (pointer: coarse), (max-height: 500px) and (pointer: coarse)';
function FramedGame({ title, dir, bg, emoji, hash = '' }: { title: string; dir: string; bg: string; emoji: string; hash?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [phone] = useState(() => { try { return window.matchMedia(FRAME_PHONE_Q).matches; } catch { return false; } });
  const [max, setMax] = useState(false);
  const [fs, setFs] = useState(false);
  useEffect(() => { const on = () => setFs(!!document.fullscreenElement && document.fullscreenElement === box.current); document.addEventListener('fullscreenchange', on); return () => document.removeEventListener('fullscreenchange', on); }, []);
  const src = ((import.meta as any).env?.BASE_URL || '/') + dir + '/index.html?embed=1' + hash;
  const goFull = () => {
    try {
      const el: any = box.current;
      if (document.fullscreenElement) { void document.exitFullscreen(); return; }
      const p = el?.requestFullscreen ? el.requestFullscreen() : el?.webkitRequestFullscreen?.();
      Promise.resolve(p).then(() => { try { void (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}); } catch { /* ignore */ } }).catch(() => {});
    } catch { /* ignore */ }
  };
  const open = () => { setMax(true); goFull(); };
  const close = () => { setMax(false); try { if (document.fullscreenElement) void document.exitFullscreen(); } catch { /* ignore */ } };
  useEffect(() => {
    if (!max) return;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const onFs = () => { if (!document.fullscreenElement && phone) { /* left browser fullscreen: keep the fixed layer */ } };
    document.addEventListener('fullscreenchange', onFs);
    return () => { document.body.style.overflow = prev; document.removeEventListener('fullscreenchange', onFs); };
  }, [max, phone]);
  if (phone && !max) {
    return <button className="fz-wt" onClick={open} style={{ position: 'relative', width: '100%', aspectRatio: '16 / 10', maxHeight: '72vh', borderRadius: 14, overflow: 'hidden', background: bg, border: 0, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'inherit', cursor: 'pointer' }} aria-label={'Play ' + title}>
      <span style={{ fontSize: 54, lineHeight: 1 }}>{emoji}</span>
      <b style={{ fontSize: 22 }}>{title}</b>
      <span style={{ background: '#FFB238', color: '#2a1700', fontWeight: 900, fontSize: 20, padding: '10px 26px', borderRadius: 999 }}>▶ Play</span>
      <span style={{ fontSize: 13, opacity: 0.9 }}>📱↻ Full screen · turn your phone sideways <span lang="ja">横向きにしてね</span></span>
    </button>;
  }
  const fixed = phone && max;
  /* 8 Dec 2026: the ⛶ button sits under the frame, not on top of the game (it covered games' own corner buttons);
     in browser full screen a small ✕ in the top-left corner leaves it */
  return <><div className="fz-wt" ref={box} style={fixed
    ? { position: 'fixed', inset: 0, zIndex: 9999, background: bg, width: '100vw', height: '100dvh' }
    : { position: 'relative', width: '100%', aspectRatio: '16 / 10', maxHeight: '82vh', borderRadius: 14, overflow: 'hidden', background: bg }}>
    <iframe key={src} title={title} src={src} allow="autoplay; fullscreen; microphone" style={{ border: 0, width: '100%', height: '100%', display: 'block', touchAction: 'none' }} />
    {fixed
      ? <button className="u-btn" onClick={close} style={{ position: 'absolute', left: 8, bottom: 8, padding: '4px 10px', opacity: 0.8 }} aria-label="Close">✕</button>
      : fs && <button onClick={goFull} aria-label="Leave full screen" style={{ position: 'absolute', left: 6, top: 6, width: 34, height: 34, borderRadius: '50%', border: 0, background: 'rgba(0,0,0,.35)', color: '#fff', fontSize: 16, lineHeight: '34px', cursor: 'pointer', opacity: 0.7 }}>✕</button>}
  </div>
  {!fixed && <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}><button className="u-btn" onClick={goFull} aria-label="Full screen">⛶ Full screen</button></div>}
  </>;
}
const PaperBoatFZ = () => <FramedGame title="Paper Boat River" dir="paperboat" bg="#071226" emoji="⛵" />;
/* ❄️ / 🌊 play the key sentences of the grade or unit picked in the Fun Zone (lib/pillowData.ts); a new list each run */
function SnowballFZ({ sents = [] }: { sents?: string[] }) {
  const key = sents.join("\n"); const hash = useMemo(() => hashFor(snowballData(key ? key.split("\n") : [])), [key]);
  return <FramedGame title="Snowball Sentence" dir="snowball" bg="#f3efe9" emoji="❄️" hash={hash} />;
}
const FoodStallFZ = () => <FramedGame title="Tsunagi's Wobbly Food Stall" dir="foodstall" bg="#261830" emoji="🏮" />;
const FirefliesFZ = () => <FramedGame title="Firefly Rice Fields" dir="fireflies" bg="#091326" emoji="🌾" />;
/* 🚆 Tsukuba Express Rush (Dec 2026): read one of three words aloud and the train switches to that track; it gets the
   picked grade's / unit's WORDS (items) in the #s=… hash, short words and phrases only */
/* 🔧 Sentence Machine Workshop (Dec 2026): clay machines made of the grade's / unit's sentence chunks (same chunks as Snowball) */
/* 🍔 Clay Kitchen: Order Up! (Dec 2026): stop-motion clay diner; uses the picked grade's / unit's food & drink words when >= 6 match */
const CLAYK_FOOD_MATCH = ['hamburger', 'burger', 'cheeseburger', 'fries', 'french fries', 'chips', 'pizza', 'onigiri', 'rice ball', 'ramen', 'noodles', 'noodle', 'curry', 'ice cream', 'cake', 'shortcake', 'orange juice', 'juice', 'milk', 'tea', 'green tea', 'apple', 'banana', 'salad'];
function ClayKitchenFZ({ items = [] }: { items?: { w: string }[] }) {
  const key = items.map(i => i.w).join('\n');
  const hash = useMemo(() => {
    const seen = new Set<string>();
    const ws = (key ? key.split('\n') : [])
      .map(w => w.trim())
      .filter(w => {
        const lw = w.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
        if (!lw || seen.has(lw)) return false;
        const ok = CLAYK_FOOD_MATCH.some(f => lw === f || lw.includes(f));
        if (ok) seen.add(lw);
        return ok;
      });
    return ws.length >= 6 ? hashFor(ws) : '';
  }, [key]);
  return <FramedGame title="Clay Kitchen: Order Up!" dir="clayk" bg="#3a2b22" emoji="🍔" hash={hash} />;
}
function SentMachineFZ({ sents = [] }: { sents?: string[] }) {
  const key = sents.join("\n"); const hash = useMemo(() => hashFor(sentMachineData(key ? key.split("\n") : [])), [key]); /* questions bring an answer, some sentences spare parts */
  return <FramedGame title="Sentence Machine Workshop" dir="sentmachine" bg="#3d2c21" emoji="🔧" hash={hash} />;
}
function UkiyoeFZ({ items = [], grade = 0 }: { items?: { w: string; p: string; j?: string; group?: string }[]; grade?: number }) {
  const key = items.map(i => i.w + '\t' + i.p + '\t' + (i.group || '')).join('\n');
  const hash = useMemo(() => {
    const seen = new Set<string>();
    const clue = (i: { p: string; j?: string }) => (isEmoji(i.p) ? i.p : i.j || (i.p && i.p[0] !== '#' ? i.p : '')).slice(0, 30); // a picture, else the Japanese
    const ws = items.filter(i => /^[A-Za-z]/.test(i.w) && i.w.length <= 22 && i.w.split(' ').length <= 3 && clue(i) && !seen.has(i.w.toLowerCase()) && (seen.add(i.w.toLowerCase()), true))
      .map(i => ({ w: i.w, p: clue(i), g: i.group || '' }));
    for (let i = ws.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ws[i], ws[j]] = [ws[j]!, ws[i]!]; }
    return ws.length >= 6 ? hashFor(ws.slice(0, 60)) + '&g=' + grade : '';
  }, [key, grade]); // eslint-disable-line react-hooks/exhaustive-deps
  return <FramedGame title="Ukiyo-e Express" dir="ukiyoe" bg="#141a26" emoji="🚂" hash={hash} />;
}
const ClayMuseumFZ = () => <FramedGame title="Night at the Clay Museum" dir="claymuseum" bg="#0d0f18" emoji="🖼️" />;
function TxRushFZ({ items = [] }: { items?: { w: string }[] }) {
  const key = items.map(i => i.w).join('\n');
  const hash = useMemo(() => {
    const seen = new Set<string>();
    const ws = (key ? key.split('\n') : []).map(w => w.trim()).filter(w => /^[A-Za-z][A-Za-z' .-]*$/.test(w) && w.length <= 18 && w.split(' ').length <= 3 && !seen.has(w.toLowerCase()) && (seen.add(w.toLowerCase()), true));
    for (let i = ws.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ws[i], ws[j]] = [ws[j]!, ws[i]!]; }
    return ws.length >= 6 ? hashFor(ws.slice(0, 45)) : '';
  }, [key]);
  return <FramedGame title="Tsukuba Express Rush" dir="txrush" bg="#5aa9e6" emoji="🚆" hash={hash} />;
}
const TaikoTrainFZ = () => <FramedGame title="Taiko Festival Train" dir="taikotrain" bg="#1b1033" emoji="🥁" />;
function MoonlightFZ({ sents = [] }: { sents?: string[] }) {
  const key = sents.join("\n"); const hash = useMemo(() => hashFor(surfData(key ? key.split("\n") : [])), [key]);
  return <FramedGame title="Moonlight Encore" dir="moonlight" bg="#070b1a" emoji="🎸" hash={hash} />;
}
function SurfFZ({ sents = [] }: { sents?: string[] }) {
  const key = sents.join("\n"); const hash = useMemo(() => hashFor(surfData(key ? key.split("\n") : [])), [key]);
  return <FramedGame title="Sound Wave Surf" dir="surf" bg="#2a1d3d" emoji="🌊" hash={hash} />;
}
function BlunderRadarFZ({ hooks }: { hooks: Hooks }) { return <Suspense fallback={<CuteLoader icon="blunder" emoji="♟️" label="Loading Blunder Radar…" ja="チェスばんを じゅんびちゅう…" />}><BlunderRadarLazy hooks={hooks} /></Suspense>; }

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(p);
export const GRADES = FZ_GRADES; /* one list, shared with Home's light Fun Zone card (homecards.tsx) */

/* ---------- question bank ---------- */
export type Q = { prompt: string; pic?: string; options: string[]; answer: string; word: string; speak?: string; ja?: string; after?: string };
type Item = { w: string; p: string; j: string; group?: string };
function gradeItems(gid: string): Item[] {
  const G: any = DATA.find((g: any) => g.id === gid); if (!G) return [];
  const out: Item[] = []; G.units.forEach((u: any) => { try { unitContent(G.id, u).sets.forEach((s: any) => s.items.forEach((it: any) => out.push({ ...it, group: s.name }))); } catch { /* ignore */ } });
  const seen = new Set<string>(); return out.filter(i => /^[A-Za-z]/.test(i.w) && i.w.length <= 24 && !seen.has(i.w.toLowerCase()) && (seen.add(i.w.toLowerCase()), true));
}
function gradeSents(gid: string): string[] { return Object.keys(KEY_SENTENCES).filter(k => k.startsWith(gid + '/')).flatMap(k => KEY_SENTENCES[k]).filter(s => !s.includes('___') && s.split(' ').length >= 3 && s.split(' ').length <= 9); }
/** one unit's words and sentences (for "This unit" in the Fun Zone) */
export function unitItemsFor(gid: string, uid: string): Item[] {
  const u = unitsOf(gid).find((x: any) => x.id === uid); if (!u || u.id === 'mix' || u.review) return gradeItems(gid);
  const out: Item[] = []; try { unitContent(gid, u).sets.forEach((st: any) => st.items.forEach((it: any) => out.push({ ...it, group: st.name }))); } catch { /* ignore */ }
  const seen = new Set<string>(); return out.filter(i => /^[A-Za-z]/.test(i.w) && i.w.length <= 24 && !seen.has(i.w.toLowerCase()) && (seen.add(i.w.toLowerCase()), true));
}
/** every sentence of a grade: the key sentences + each unit's own sentences (for ❄️ Snowball and 🌊 Surf) */
function allSentsFor(gid: string): string[] {
  const a = gradeSents(gid).slice();
  unitsOf(gid).forEach((u: any) => { if (u.id === 'mix' || u.review) return; try { a.push(...(unitContent(gid, u).sents || [])); } catch { /* ignore */ } });
  return a;
}
/** 🔧 Sentence Machine: the unit's (or every unit's) sentences AND key sentences in their order, blanks kept, so a
    question can find its answer template next to it ("I ate ___." · "What did you eat?"); pillowData filters the rest */
export function smSentsFor(gid: string, scope: string): string[] {
  const all = unitsOf(gid).filter((u: any) => u.id !== 'mix' && !u.review);
  const m = mixUnits(scope); let us = scope === 'grade' ? all : all.filter((u: any) => (m ? m.includes(u.id) : u.id === scope)); if (!us.length) us = all;
  return us.flatMap((u: any) => { let a: string[] = []; try { a = (unitContent(gid, u).sents || []).slice(); } catch { /* ignore */ } return a.concat(KEY_SENTENCES[gid + '/' + u.id] || []); });
}
function unitSentsFor(gid: string, uid: string): string[] {
  const u = unitsOf(gid).find((x: any) => x.id === uid); if (!u || u.id === 'mix' || u.review) return gradeSents(gid);
  let a: string[] = []; try { a = (unitContent(gid, u).sents || []).slice(); } catch { /* ignore */ }
  return a.concat(KEY_SENTENCES[gid + '/' + uid] || []).filter(x => !x.includes('___') && x.split(' ').length >= 3 && x.split(' ').length <= 9);
}
/* 🧩 Mixed units (8 Dec 2026): the Fun Zone's "Questions" can be the whole grade, one unit, or several units together,
   stored as "grade" | "<unit id>" | "mix:u3,u5,u6". These helpers turn any of them into the words, sentences and quiz
   questions the games use (each unit's own data, joined, duplicates removed). */
export const mixUnits = (sc: string): string[] | null => (sc.startsWith('mix:') ? sc.slice(4).split(',').filter(Boolean) : null);
const dedupItems = (l: Item[]) => { const seen = new Set<string>(); return l.filter(i => !seen.has(i.w.toLowerCase()) && (seen.add(i.w.toLowerCase()), true)); };
export function itemsForScope(gid: string, sc: string): Item[] { const m = mixUnits(sc); return sc === 'grade' ? gradeItems(gid) : m ? dedupItems(m.flatMap(u => unitItemsFor(gid, u))) : unitItemsFor(gid, sc); }
export function sentsForScope(gid: string, sc: string): string[] { const m = mixUnits(sc); return sc === 'grade' ? gradeSents(gid) : m ? [...new Set(m.flatMap(u => unitSentsFor(gid, u)))] : unitSentsFor(gid, sc); }
function allSentsForScope(gid: string, sc: string): string[] { const m = mixUnits(sc); return sc === 'grade' ? allSentsFor(gid) : m ? [...new Set(m.flatMap(u => unitSentsFor(gid, u)))] : unitSentsFor(gid, sc); }
export function quizForScope(gid: string, sc: string): EsQ[] { const m = mixUnits(sc); if (sc === 'grade') return esQuizFor(gid); if (!m) return esQuizFor(gid, sc); const seen = new Set<string>(); return m.flatMap(u => esQuizFor(gid, u)).filter(q => { const k = JSON.stringify(q); return !seen.has(k) && (seen.add(k), true); }); }
/** a saved scope checked against the units this class can see. A mix stays a mix even with one unit ticked (so the chips stay open). */
export function validScope(scope: string, ids: string[]): string {
  const m = mixUnits(scope);
  if (m) { if (!m.length) return 'mix:'; const ok = m.filter(u => ids.includes(u)); return ok.length ? 'mix:' + ok.join(',') : 'grade'; }
  return scope !== 'grade' && ids.includes(scope) ? scope : 'grade';
}
/** how many questions a game can ask: hand-written quiz questions + word questions (each word once before repeats) */
export function fzCounts(gid: string, uid: string) {
  const w = (l: Item[]) => l.filter(i => i.w.split(' ').length <= 3).length;
  const one = uid && uid !== 'mix' ? { quiz: quizForScope(gid, uid).length, words: w(itemsForScope(gid, uid)) } : null;
  return { unit: one, grade: { quiz: esQuizFor(gid).length, words: w(gradeItems(gid)) } };
}
export function makeBank(items: Item[], sents: string[], jhs: boolean, extra: EsQ[] = []) {
  const words = items.filter(i => i.w.split(' ').length <= 3);
  /* hand-written ES quiz questions (data/esQuiz.ts): each one is used once before any repeats */
  let deck: EsQ[] = [];
  /* words too: each word is used once before any repeats */
  let wdeck: Item[] = [];
  const nextWord = (): Item => { if (!wdeck.length) wdeck = shuffle(words); return wdeck.pop()!; };
  const quiz = (short: boolean): Q | null => {
    const ok = (x: EsQ) => !short || [x.a, ...x.x].every(o => o.length <= 14);
    if (!deck.some(ok)) deck = shuffle(extra);
    const i = deck.findIndex(ok); if (i < 0) return null; const x = deck.splice(i, 1)[0];
    return { prompt: x.q, ja: x.ja, pic: x.pic, options: shuffle([x.a, ...x.x.slice(0, 3)]), answer: x.a, word: x.a, speak: x.q, after: x.a };
  };
  const next = (short = false): Q | null => {
    if (extra.length && (words.length < 4 || Math.random() < 0.35)) { const q = quiz(short); if (q) return q; }
    if (words.length < 4) return null;
    const r = Math.random();
    if (sents.length && r < 0.25) {
      /* Fill-the-gap: only a unit WORD is blanked, and its picture / meaning is shown, so exactly one option fits. */
      const s = rand(sents); const toks = s.split(' ');
      const hits = toks.map((t, i) => { const core = t.replace(/[.,!?]/g, ''); const it = words.find(w => !w.w.includes(' ') && (core.toLowerCase() === w.w.toLowerCase() || core.toLowerCase() === w.w.toLowerCase() + 's')); return it ? { i, core, it } : null; }).filter(Boolean) as { i: number; core: string; it: Item }[];
      if (hits.length) {
        const h = rand(hits); const plural = h.core.length > h.it.w.length ? 's' : '';
        const wrong = shuffle(words.filter(w => !w.w.includes(' ') && w.w.toLowerCase() !== h.it.w.toLowerCase() && w.p !== h.it.p).map(w => w.w + plural)).filter(w => w.toLowerCase() !== h.core.toLowerCase()).slice(0, 3);
        if (wrong.length === 3) {
          const blank = toks.map((t, i) => (i === h.i ? t.replace(h.core, '____') : t)).join(' ');
          const pic = isEmoji(h.it.p) ? h.it.p : undefined; const meaning = jhs ? h.it.p : (h.it.j || h.it.p);
          return { prompt: pic ? blank : `${blank}  (${meaning})`, pic, options: shuffle([h.core, ...wrong]), answer: h.core, word: h.it.w, speak: s };
        }
      }
    }
    const it = nextWord(); const others = shuffle(words.filter(w => w.w !== it.w && w.p !== it.p));
    const meaning = jhs ? it.p : (it.j || it.p);
    if (r < 0.62) { // picture / meaning → English
      return { prompt: isEmoji(it.p) ? picQuestion(it) : `“${meaning}” in English?`, pic: isEmoji(it.p) ? it.p : undefined, options: shuffle([it.w, ...others.slice(0, 3).map(o => o.w)]), answer: it.w, word: it.w, speak: it.w };
    }
    const mean = (x: Item) => (jhs ? x.p : x.j || x.p); const opts = shuffle([mean(it), ...others.filter(o => mean(o) && mean(o) !== mean(it)).slice(0, 3).map(mean)]);
    if (opts.length < 4 || !mean(it)) return { prompt: picQuestion(it), pic: it.p, options: shuffle([it.w, ...others.slice(0, 3).map(o => o.w)]), answer: it.w, word: it.w, speak: it.w };
    /* a name (Okinawa, Canada) has no meaning to choose: ask how it is written in Japanese instead */
    return { prompt: meaningQuestion(it), options: opts, answer: mean(it), word: it.w, speak: it.w };
  };
  return { next, ok: words.length >= 4 || extra.length >= 4 };
}

/* ---------- quiz gate ---------- */
export function Gate({ q, onDone, title, ja }: { q: Q; onDone: (ok: boolean) => void; title: string; ja?: string }) {
  const [pick, setPick] = useState<string | null>(null);
  useEffect(() => { setPick(null); }, [q]);
  const choose = (o: string) => { if (pick) return; setPick(o); const ok = o === q.answer; ok ? sfx.good() : sfx.bad(); if (q.after || q.speak) say(q.after || q.speak!); setTimeout(() => onDone(ok), ok ? 700 : 1500); };
  return (
    <div className="fz-gate" role="dialog" aria-label="Question">
      <p className="fz-gtitle">{title}{ja && <span lang="ja" className="u-small"><br />{ja}</span>}</p>
      {q.pic && <div className="fz-gpic"><VocabularyEmoji word={q.word} p={q.pic} /></div>}
      <p className="fz-gq">{q.prompt}</p>{q.ja && <p className="u-small fz-gja" lang="ja">{q.ja}</p>}
      <div className="fz-gopts">{q.options.map(o => <button key={o} className={'fz-gopt' + (pick ? (o === q.answer ? ' good' : o === pick ? ' bad' : '') : '')} onClick={() => choose(o)}>{o}</button>)}</div>
    </div>
  );
}
export type Hooks = { ask: (short?: boolean) => Q | null; record: (w: string, ok: boolean) => void; done: (score: number, correct: number, asked: number) => void };

/* =====================================================================
   🐦 Catapult Critters
   ===================================================================== */
type Block = { x: number; y: number; w: number; h: number; alive: boolean; vy: number };
type Mon = { x: number; y: number; alive: boolean; vy: number };
const GROUND = 214;
function layout(level: number): { blocks: Block[]; mons: Mon[] } {
  const blocks: Block[] = []; const mons: Mon[] = []; const n = Math.min(4, 1 + Math.floor((level + 1) / 2));
  for (let t = 0; t < n; t++) {
    const bx = 230 + t * (150 / n) + Math.random() * 10; const hgt = 1 + ((level + t) % 3);
    for (let s = 0; s < hgt; s++) blocks.push({ x: bx, y: GROUND - (s + 1) * 22, w: 22, h: 22, alive: true, vy: 0 });
    mons.push({ x: bx + 11, y: GROUND - hgt * 22 - 10, alive: true, vy: 0 });
  }
  return { blocks, mons };
}
/** gravity: anything without support falls onto the ground or the block below */
function settle(wd: { blocks: Block[]; mons: Mon[] }, dt: number, onPop: (m?: Mon) => void): boolean {
  let ch = false;
  const tops = (x: number, half: number, belowY: number, skip?: Block) => wd.blocks.filter(b => b.alive && b !== skip && Math.abs(b.x + b.w / 2 - x) < half && b.y >= belowY - 0.5).reduce((m, b) => Math.min(m, b.y), GROUND);
  wd.blocks.filter(b => b.alive).sort((a, b) => b.y - a.y).forEach(b => {
    const floor = tops(b.x + b.w / 2, 18, b.y + b.h, b) - b.h;
    if (b.y < floor - 0.5) { b.vy += 620 * dt; b.y = Math.min(floor, b.y + b.vy * dt); ch = true; if (b.y >= floor) b.vy = 0; } else if (b.y !== floor && Math.abs(b.y - floor) < 0.5) b.y = floor;
  });
  wd.mons.filter(m => m.alive).forEach(m => {
    const floor = tops(m.x, 16, m.y + 10) - 10;
    if (m.y < floor - 0.5) { m.vy += 620 * dt; m.y = Math.min(floor, m.y + m.vy * dt); ch = true; if (m.y >= floor) { if (m.vy > 240) { m.alive = false; onPop(m); } m.vy = 0; } }
  });
  return ch;
}
function Catapult({ hooks }: { hooks: Hooks }) {
  /* v2 (2026-11): parallax sky, a real slingshot band, wooden + ice blocks that break into tumbling pieces (they flip in 3D),
     critters that watch the bird and get scared, POOF bursts, combos (Double! Triple!), screen shake and a star rating per level. */
  const [level, setLevel] = useState(1); const [q, setQ] = useState<Q | null>(() => hooks.ask()); const statsR = useRef({ c: 0, a: 0 });
  const [score, setScore] = useState(0); const [shots, setShots] = useState(3); const [world, setWorld] = useState(() => layout(1)); const [msg, setMsg] = useState(''); const [stars, setStars] = useState(0);
  const svg = useRef<SVGSVGElement>(null); const bird = useRef({ x: 70, y: 170, vx: 0, vy: 0, fly: false }); const drag = useRef<{ x: number; y: number } | null>(null); const raf = useRef(0); const [, force] = useState(0);
  const W = useRef(world); W.current = world; const shotsRef = useRef(3); const scoreRef = useRef(0); scoreRef.current = score; const levelRef = useRef(1); levelRef.current = level; const busy = useRef(false);
  const FX = useRef({ deb: [] as any[], poofs: [] as any[], txt: [] as any[], puff: [] as any[], shakeAt: 0, combo: 0, puffAt: 0 });
  const addText = (x: number, y: number, s: string, c = '#FFD34D', big = false) => FX.current.txt.push({ x, y, s, c, big, t: performance.now() });
  const pop = (m?: any) => {
    const f = FX.current; f.combo += 1; const bonus = f.combo >= 2 ? 50 * (f.combo - 1) : 0; setScore(s => s + 100 + bonus); sfx.coin();
    if (m) { f.poofs.push({ x: m.x, y: m.y, t: performance.now() }); addText(m.x, m.y - 14, '+' + (100 + bonus)); }
    if (f.combo === 2) addText(200, 70, 'Double!', '#FF8FB1', true); else if (f.combo === 3) addText(200, 70, 'Triple!', '#7CF29B', true); else if (f.combo >= 4) addText(200, 70, 'Super combo!', '#5CC8FF', true);
    f.shakeAt = performance.now();
  };
  const endLevel = () => {
    busy.current = false; const left = W.current.mons.filter(m => m.alive).length;
    if (left === 0) { const bonus = shotsRef.current * 50; const st = 1 + Math.min(2, shotsRef.current); setStars(st); setScore(s => s + bonus); setMsg(`🎉 Level ${levelRef.current} clear! +${bonus} bonus`); sfx.win();
      /* v27: the next level's question appears only AFTER the praise has been heard ("Amazing!" used to play while the new
         question was already on screen, so it sounded like the voice was reading the question). */
      const t0 = performance.now(); let moved = false;
      const nextLevel = () => { const nl = levelRef.current + 1; setLevel(nl); setWorld(layout(nl)); setShots(3); shotsRef.current = 3; setMsg(''); setStars(0); setQ(hooks.ask()); };
      const go = () => { if (moved) return; moved = true; setTimeout(nextLevel, 350); };
      speakLine(st === 3 ? 'Amazing!' : 'Great!', 0.85, { onEnd: () => { setTimeout(go, Math.max(0, 1400 - (performance.now() - t0))); } });
      setTimeout(go, 4500); /* safety: if the voice never reports "end", carry on anyway */ }
    else if (shotsRef.current <= 0) { setMsg('Out of birds! 鳥がなくなった！'); sfx.boom(); setTimeout(() => hooks.done(scoreRef.current, statsR.current.c, statsR.current.a), 1400); }
  };
  useEffect(() => {
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now; const wd = W.current; const b = bird.current; let ch = false; const f = FX.current;
      if (b.fly) {
        b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (now - f.puffAt > 45) { f.puffAt = now; f.puff.push({ x: b.x, y: b.y, t: now }); }
        wd.blocks.forEach((bl, k) => { if (bl.alive && b.x > bl.x - 7 && b.x < bl.x + bl.w + 7 && b.y > bl.y - 7 && b.y < bl.y + bl.h + 7) { bl.alive = false; b.vx *= 0.55; b.vy *= 0.6; ch = true; setScore(s => s + 20); sfx.pop(); f.shakeAt = now;
          for (let i = 0; i < 4; i++) f.deb.push({ x: bl.x + 11 + (i % 2 ? 5 : -5), y: bl.y + 11 + (i < 2 ? -5 : 5), vx: b.vx * 0.3 + (Math.random() - 0.3) * 160, vy: -120 - Math.random() * 160, r: Math.random() * 90, vr: (Math.random() - 0.5) * 900, fl: 4 + Math.random() * 10, ice: (k + levelRef.current) % 4 === 3, t: now }); } });
        wd.mons.forEach(m => { if (m.alive && Math.hypot(b.x - m.x, b.y - m.y) < 18) { m.alive = false; ch = true; pop(m); } });
        if (b.y > GROUND - 8 || b.x > 420 || b.x < -20) { b.fly = false; f.puff.push({ x: b.x, y: Math.min(b.y, GROUND - 6), t: now, big: true }); setTimeout(() => { bird.current = { x: 70, y: 170, vx: 0, vy: 0, fly: false }; force(x => x + 1); }, 350); setTimeout(endLevel, 1200); }
      }
      if (settle(wd, dt, pop)) ch = true;
      f.deb = f.deb.filter(d => now - d.t < 1500); f.poofs = f.poofs.filter(p => now - p.t < 600); f.txt = f.txt.filter(p => now - p.t < 1000); f.puff = f.puff.filter(p => now - p.t < 700);
      f.deb.forEach(d => { d.vy += 620 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += d.vr * dt; if (d.y > GROUND - 4) { d.y = GROUND - 4; d.vy *= -0.35; d.vx *= 0.6; d.vr *= 0.5; } });
      if (ch) setWorld({ ...wd });
      if (b.fly || f.deb.length || f.poofs.length || f.txt.length || f.puff.length || now - f.shakeAt < 260) force(x => (x + 1) % 1e6);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const pt = (e: any) => { const s = svg.current; if (!s || !s.getScreenCTM) return { x: 0, y: 0 }; const m = s.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const P = s.createSVGPoint(); P.x = e.clientX; P.y = e.clientY; const r = P.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; };
  const alive = world.mons.filter(m => m.alive).length;
  const fire = (vx: number, vy: number) => { bird.current = { x: bird.current.x, y: bird.current.y, vx, vy, fly: true }; busy.current = true; FX.current.combo = 0; shotsRef.current -= 1; setShots(shotsRef.current); sfx.whoosh(); };
  const down = (e: any) => { if (q || bird.current.fly || busy.current || shotsRef.current <= 0 || msg) return; const p = pt(e); if (Math.hypot(p.x - 70, p.y - 170) < 40) { drag.current = p; (e.target as any).setPointerCapture?.(e.pointerId); } };
  const move = (e: any) => { if (!drag.current) return; const p = pt(e); const dx = Math.max(-60, Math.min(0, p.x - 70)), dy = Math.max(-50, Math.min(50, p.y - 170)); bird.current = { ...bird.current, x: 70 + dx, y: 170 + dy }; force(x => x + 1); };
  const up = () => { if (!drag.current) return; drag.current = null; const b = bird.current; const dx = 70 - b.x, dy = 170 - b.y; if (Math.hypot(dx, dy) < 8) { bird.current = { ...b, x: 70, y: 170 }; force(x => x + 1); return; } fire(dx * 9.5, dy * 9.5); };
  const b = bird.current; const now = performance.now(); const f = FX.current;
  const aim = drag.current ? Array.from({ length: 10 }, (_, i) => { const t = (i + 1) * 0.07; const vx = (70 - b.x) * 9.5, vy = (170 - b.y) * 9.5; return [b.x + vx * t, b.y + vy * t + 310 * t * t]; }) : [];
  const gateDone = (ok: boolean) => { hooks.record(q.word, ok); statsR.current = { c: statsR.current.c + (ok ? 1 : 0), a: statsR.current.a + 1 }; if (ok) setQ(null); else setQ(hooks.ask()); };
  const shake = now - f.shakeAt < 260 ? (Math.random() - 0.5) * 5 * (1 - (now - f.shakeAt) / 260) : 0;
  const ang = b.fly ? Math.atan2(b.vy, b.vx) * 180 / Math.PI : drag.current ? Math.atan2(170 - b.y, 70 - b.x) * 180 / Math.PI : 0;
  const stretch = drag.current ? 1 + Math.min(0.35, Math.hypot(70 - b.x, 170 - b.y) / 160) : b.fly ? 1 + Math.min(0.25, Math.hypot(b.vx, b.vy) / 2400) : 1;
  const blink = (now % 2800) < 110;
  /* the rubber band: only while the bird sits in the slingshot or is being pulled (never after it is shot or has landed) */
  const inSling = !!drag.current || (!b.fly && shots > 0 && Math.hypot(b.x - 70, b.y - 170) < 4);
  return (
    <div className="fz-game cp-game">
      <div className="fz-hud"><span>Level {level}</span><span key={'s' + score} className="cp-pop">⭐ {score}</span><span>🐦 × {shots}</span><span>👾 left: {alive}</span></div>
      <div className="cp-wrap">
      <svg ref={svg} viewBox="0 0 400 240" className="fz-stage cat cp-svg" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} style={{ touchAction: 'none' }}>
        <defs>
          <linearGradient id="cpSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5DB8FF" /><stop offset=".6" stopColor="#BFE6FF" /><stop offset="1" stopColor="#FFF0CF" /></linearGradient>
          <radialGradient id="cpSun"><stop offset="0" stopColor="#FFF6B8" /><stop offset=".55" stopColor="#FFE27A" /><stop offset="1" stopColor="#FFE27A" stopOpacity="0" /></radialGradient>
          <linearGradient id="cpWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6C67E" /><stop offset="1" stopColor="#D5964F" /></linearGradient>
          <linearGradient id="cpIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E9FBFF" /><stop offset="1" stopColor="#8FD8F5" /></linearGradient>
          <radialGradient id="cpMon" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#B8F27C" /><stop offset="1" stopColor="#5CAE2E" /></radialGradient>
          <radialGradient id="cpBird" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FF9AA6" /><stop offset="1" stopColor="#E23B55" /></radialGradient>
        </defs>
        <g transform={`translate(${shake} ${shake * 0.6})`}>
        <rect x="-10" y="-10" width="420" height="260" fill="url(#cpSky)" />
        <g className="cp-sunrays" style={{ transformOrigin: '340px 40px' }}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M340 40 L346 -8 L334 -8 Z" fill="#FFF3B0" opacity=".45" transform={`rotate(${i * 30} 340 40)`} />)}</g>
        <circle cx="340" cy="40" r="34" fill="url(#cpSun)" /><circle cx="340" cy="40" r="17" fill="#FFE27A" />
        {[[0, 30, 1, 'cpc1'], [140, 58, 0.75, 'cpc2'], [260, 22, 0.9, 'cpc3']].map(([x, y, s, c]: any) => <g key={c} className={'cp-cloud ' + c}><g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="0" cy="8" rx="30" ry="9" fill="#fff" /><circle cx="-12" cy="2" r="11" fill="#fff" /><circle cx="6" cy="-2" r="14" fill="#fff" /><circle cx="20" cy="4" r="9" fill="#fff" /></g></g>)}
        <path d="M-10 190 Q60 140 130 175 T280 165 T420 172 L420 240 L-10 240Z" fill="#A7DDB0" opacity=".8" />
        <path d="M-10 205 Q80 172 170 196 T330 190 T420 198 L420 240 L-10 240Z" fill="#7DCB7F" />
        <rect x="-10" y={GROUND} width="420" height="40" fill="#5DB65E" /><rect x="-10" y={GROUND} width="420" height="5" fill="#8EE36B" />
        <rect x="-10" y={GROUND + 12} width="420" height="30" fill="#9B6A3F" /><rect x="-10" y={GROUND + 12} width="420" height="3" fill="#7A4E2C" />
        {[24, 110, 150, 205, 300, 360, 388].map((x, i) => <g key={i} transform={`translate(${x} ${GROUND})`}><path d="M0 0 L2 -6 L4 0 M3 0 L6 -8 L8 0" stroke="#3E9F48" strokeWidth="1.6" fill="none" />{i % 2 === 0 && <circle cx="10" cy="-5" r="2.2" fill={i % 4 ? '#FF8FB1' : '#FFE27A'} />}</g>)}
        {/* slingshot: back band, bird, front band */}
        <path d="M66 214 L66 186 L57 160 M66 186 L78 160" stroke="#7A4E2C" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M66 214 L66 186 L57 160 M66 186 L78 160" stroke="#B98048" strokeWidth="4" strokeLinecap="round" fill="none" />
        {inSling && <path d={`M78 162 L${b.x + 4} ${b.y}`} stroke="#5A2E1A" strokeWidth="3.5" strokeLinecap="round" />}
        {aim.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6 - i * 0.18} fill="#fff" stroke="#1F2547" strokeWidth=".6" opacity={1 - i * 0.08} />)}
        {f.puff.map((p, i) => { const k = (now - p.t) / 700; return <circle key={'p' + i} cx={p.x} cy={p.y} r={(p.big ? 8 : 3) + k * (p.big ? 14 : 5)} fill="#fff" opacity={0.75 * (1 - k)} />; })}
        {world.blocks.filter(bl => bl.alive).map((bl, i) => { const ice = (i + level) % 4 === 3; return <g key={i}><rect x={bl.x} y={bl.y} width={bl.w} height={bl.h} rx="3" fill={ice ? 'url(#cpIce)' : 'url(#cpWood)'} stroke="#1F2547" strokeWidth="1.6" opacity={ice ? 0.92 : 1} />
          {ice ? <path d={`M${bl.x + 4} ${bl.y + 6} L${bl.x + 11} ${bl.y + 12} M${bl.x + 13} ${bl.y + 4} L${bl.x + 17} ${bl.y + 8}`} stroke="#fff" strokeWidth="1.4" opacity=".9" />
            : <><path d={`M${bl.x + 2} ${bl.y + 11} H${bl.x + 20}`} stroke="#B9803F" strokeWidth="1.2" /><circle cx={bl.x + 4} cy={bl.y + 4} r=".9" fill="#7A4E2C" /><circle cx={bl.x + 18} cy={bl.y + 18} r=".9" fill="#7A4E2C" /></>}</g>; })}
        {f.deb.map((d, i) => { const k = (now - d.t) / 1000; const fl = Math.cos(k * d.fl); return <rect key={'d' + i} x="-5" y="-5" width="10" height="10" rx="2" fill={d.ice ? '#BDEBFA' : (fl > 0 ? '#F2BC72' : '#C9874A')} stroke="#1F2547" strokeWidth="1.2" opacity={Math.min(1, 1.5 - k)} transform={`translate(${d.x} ${d.y}) rotate(${d.r}) scale(${Math.max(0.12, Math.abs(fl))} 1)`} />; })}
        {world.mons.filter(m => m.alive).map((m, i) => { const dx = Math.max(-1.4, Math.min(1.4, (b.x - m.x) / 40)), dy = Math.max(-1.2, Math.min(1.2, (b.y - m.y) / 40)); const near = b.fly && Math.hypot(b.x - m.x, b.y - m.y) < 110; const wob = Math.sin(now / 300 + i) * 0.6;
          return <g key={i} transform={`translate(${m.x} ${m.y + wob})`}><ellipse cx="0" cy="10" rx="9" ry="2" fill="#1F2547" opacity=".2" />
            <path d="M-11 6 Q-12 -11 0 -11 Q12 -11 11 6 Q0 10 -11 6Z" fill="url(#cpMon)" stroke="#1F2547" strokeWidth="1.6" /><path d="M-5 -10 L-7 -15 L-2 -11 M5 -10 L7 -15 L2 -11" fill="#5CAE2E" stroke="#1F2547" strokeWidth="1.2" />
            {blink ? <path d="M-6 -2 h4 M2 -2 h4" stroke="#1F2547" strokeWidth="1.4" /> : <><circle cx="-4" cy="-2" r={near ? 3.4 : 2.8} fill="#fff" stroke="#1F2547" strokeWidth=".8" /><circle cx="4" cy="-2" r={near ? 3.4 : 2.8} fill="#fff" stroke="#1F2547" strokeWidth=".8" /><circle cx={-4 + dx} cy={-2 + dy} r="1.3" fill="#1F2547" /><circle cx={4 + dx} cy={-2 + dy} r="1.3" fill="#1F2547" /></>}
            {near ? <><ellipse cx="0" cy="4" rx="2" ry="2.6" fill="#1F2547" /><path d="M9 -8 q2 3 0 4 q-2 -1 0 -4z" fill="#7FD4FF" /></> : <path d="M-3 3 Q0 5.5 3 3" stroke="#1F2547" strokeWidth="1.3" fill="none" />}</g>; })}
        {f.poofs.map((p, i) => { const k = (now - p.t) / 600; return <g key={'f' + i} transform={`translate(${p.x} ${p.y}) scale(${0.4 + k * 1.2})`} opacity={1 - k}><path d="M0 -14 L4 -5 L14 -4 L6 2 L9 12 L0 6 L-9 12 L-6 2 L-14 -4 L-4 -5Z" fill="#FFE27A" stroke="#1F2547" strokeWidth="1.4" />{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={Math.cos(a * Math.PI / 180) * 20} cy={Math.sin(a * Math.PI / 180) * 20} r="3.5" fill="#fff" />)}</g>; })}
        {!inSling && !b.fly && <path d="M57 162 Q67 172 78 162" stroke="#7A3B22" strokeWidth="3" fill="none" strokeLinecap="round" />}
        {(shots > 0 || b.fly) && <g transform={`translate(${b.x} ${b.y}) rotate(${ang}) scale(${stretch} ${1 / stretch})`}>
          <ellipse cx="-1" cy="1" rx="10" ry="9" fill="url(#cpBird)" stroke="#8A2233" strokeWidth="1.8" /><path d="M-8 -6 L-12 -12 L-5 -8 L-6 -14 L-1 -8" fill="#E23B55" stroke="#8A2233" strokeWidth="1" />
          <ellipse cx="-2" cy="4" rx="5" ry="3.5" fill="#FFD6DB" /><circle cx="4" cy="-2" r="3" fill="#fff" stroke="#1F2547" strokeWidth=".7" /><circle cx="5" cy="-2" r="1.4" fill="#1F2547" />
          <path d="M1 -6 L7 -4" stroke="#1F2547" strokeWidth="1.4" strokeLinecap="round" /><path d="M8 0 L15 2 L8 5 Z" fill="#FFC83D" stroke="#B9801C" strokeWidth=".8" /></g>}
        {inSling && <path d={`M57 162 L${b.x - 6} ${b.y + 2}`} stroke="#7A3B22" strokeWidth="3.5" strokeLinecap="round" />}
        {f.txt.map((p, i) => { const k = (now - p.t) / 1000; const sc = k < 0.15 ? 0.5 + k / 0.15 * 0.7 : 1.2 - Math.min(0.2, k); return <text key={'t' + i} x={p.x} y={p.y - k * 26} textAnchor="middle" fontSize={p.big ? 26 : 13} fontWeight="900" fill={p.c} stroke="#1F2547" strokeWidth={p.big ? 4 : 3} paintOrder="stroke" opacity={Math.min(1, (1 - k) * 2)} transform={`scale(${sc})`} style={{ transformOrigin: `${p.x}px ${p.y}px`, transformBox: 'view-box' }} fontFamily="Fredoka, Nunito, system-ui, sans-serif">{p.s}</text>; })}
        </g>
      </svg>
      {stars > 0 && <div className="cp-stars" aria-label={stars + ' stars'}>{[1, 2, 3].map(k => <span key={k} className={k <= stars ? 'on' : ''} style={{ animationDelay: (k * 160) + 'ms' }}>★</span>)}</div>}
      </div>
      {!q && !msg && shots > 0 && <p className="fz-tip">👆 Drag the bird back ↙ and let go! Hit 2 critters with one bird for a combo! <span lang="ja">鳥を後ろに引っぱって、はなそう！1羽で2ひき当てるとコンボ！</span></p>}
      {msg && <p className="fz-msg">{msg}</p>}
      {q && <Gate q={q} title={`🐦 Answer to start level ${level}!`} ja={`問題に答えてレベル${level}スタート！`} onDone={gateDone} />}
    </div>
  );
}

/* =====================================================================
   🍉 Word Slicer
   ===================================================================== */
type Fruit = { id: number; x: number; y: number; vx: number; vy: number; label: string; good: boolean; bomb?: boolean; cut: boolean; emo: string; r: number; t: number };
const FRUITS = ['🍉', '🍊', '🍎', '🍋', '🍇', '🍑', '🍍', '🥝'];
/** ⏸️ fast games: the question shows big in the middle for 5 seconds before play starts (tap “I’m ready” to start sooner) */
function QPreview({ q, opts, onGo, secs = 5 }: { q: Q; opts?: string[]; onGo: () => void; secs?: number }) {
  const [n, setN] = useState(secs); const done = useRef(false);
  const go = () => { if (done.current) return; done.current = true; onGo(); };
  useEffect(() => { if (q.speak) setTimeout(() => say(q.speak!), 200); const t = setInterval(() => setN(x => { if (x <= 1) { clearInterval(t); setTimeout(go, 0); return 0; } sfx.tick(); return x - 1; }), 1000); return () => clearInterval(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="fz-qprev" role="dialog" aria-live="polite" onPointerDown={e => e.stopPropagation()}>
      <div className="fz-qpbox">
        {q.pic && <VocabularyEmoji word={q.word} p={q.pic} className="u-pic fz-qppic" as="div" />}
        <p className="fz-qpq">{q.prompt}{q.speak && <button className="u-btn" onClick={() => say(q.speak!)} aria-label="Hear it again">🔊</button>}</p>
        {q.ja && <p className="u-small" lang="ja">{q.ja}</p>}
        {opts && <div className="fz-qpopts">{opts.map((o, i) => <span key={i}>{o}</span>)}</div>}
        <div className="fz-qpbar"><span style={{ width: (n / secs * 100) + '%' }} /></div>
        <button className="u-btn u-main" onClick={go}>▶ I’m ready! ({n}) <span lang="ja">じゅんびOK</span></button>
      </div>
    </div>
  );
}

function Slicer({ hooks }: { hooks: Hooks }) {
  const [q, setQ] = useState<Q | null>(() => hooks.ask(true)); const [lives, setLives] = useState(3); const [score, setScore] = useState(0); const [level, setLevel] = useState(1); const [combo, setCombo] = useState(0);
  const fr = useRef<Fruit[]>([]); const raf = useRef(0); const [, force] = useState(0); const trail = useRef<{ x: number; y: number; t: number }[]>([]); const svg = useRef<SVGSVGElement>(null);
  const st = useRef({ c: 0, a: 0, right: 0, over: false, waveDone: false }); const lv = useRef(1); lv.current = level;
  const [prev, setPrev] = useState<Q | null>(null); const prevR = useRef<Q | null>(null);
  /* every wave: show the question big for 5 s first, then the fruits fly */
  const waveNo = useRef(0);
  const launch = (qq: Q) => { curQ.current = qq; prevR.current = qq; fr.current = []; waveNo.current++; setPrev(qq); };
  const goWave = () => { const qq = prevR.current; prevR.current = null; setPrev(null); if (qq) fire(qq); };
  const fire = (qq: Q) => {
    st.current.waveDone = false; const speed = 1 + (lv.current - 1) * 0.12; const opts = qq.options.slice();
    const list: Fruit[] = opts.map((o, i) => ({ id: Math.random(), x: 60 + i * 90 + Math.random() * 20, y: 270, vx: (Math.random() - 0.5) * 40, vy: -(330 + Math.random() * 50) * speed, label: o, good: o === qq.answer, cut: false, emo: rand(FRUITS), r: 22, t: i * 0.35 }));
    if (lv.current >= 2 && Math.random() < 0.6) list.push({ id: Math.random(), x: 200, y: 270, vx: 30, vy: -360 * speed, label: '', good: false, bomb: true, cut: false, emo: '💣', r: 18, t: 0.6 });
    fr.current = list;
  };
  useEffect(() => {
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (!q && !st.current.over && !prevR.current) {
        fr.current.forEach(f => { if (f.t > 0) { f.t -= dt; return; } f.vy += 300 * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
        const target = fr.current.find(f => f.good);
        if (target && !target.cut && target.y > 280 && target.vy > 0 && !st.current.waveDone) { st.current.waveDone = true; loseLife('missed'); }
        trail.current = trail.current.filter(p => now - p.t < 180);
        force(x => (x + 1) % 1000);
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf.current);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const end = () => { st.current.over = true; sfx.boom(); setTimeout(() => hooks.done(scoreRef.current, st.current.c, st.current.a), 1000); };
  const scoreRef = useRef(0); scoreRef.current = score;
  const loseLife = (why: string) => { setCombo(0); hooks.record(curQ.current?.word || '', false); st.current.a++; setLives(l => { const n = l - 1; if (n <= 0) end(); else setTimeout(() => { const nq = hooks.ask(true); curQ.current = nq; launch(nq); }, 700); return n; }); if (why === 'bomb') sfx.boom(); else sfx.bad(); };
  const curQ = useRef<Q | null>(q);
  const startWave = () => { const nq = hooks.ask(true); curQ.current = nq; setQ(null); launch(nq); };
  const pt = (e: any) => { const s = svg.current; if (!s || !s.getScreenCTM) return null; const m = s.getScreenCTM(); if (!m) return null; const P = s.createSVGPoint(); P.x = e.clientX; P.y = e.clientY; const r = P.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; };
  const slash = (e: any) => {
    if (q || prevR.current || st.current.over || (e.buttons === 0 && e.pointerType === 'mouse')) return; const p = pt(e); if (!p) return; trail.current.push({ ...p, t: performance.now() });
    fr.current.forEach(f => { if (f.cut || f.t > 0 || Math.hypot(f.x - p.x, f.y - p.y) > f.r + 4) return; f.cut = true;
      if (f.bomb) { loseLife('bomb'); return; }
      if (f.good) { st.current.waveDone = true; st.current.c++; st.current.a++; st.current.right++; hooks.record(curQ.current?.word || '', true); sfx.good(); say(curQ.current?.after || curQ.current?.speak || f.label); setCombo(c => c + 1); setScore(s => s + 100 + combo * 20); if (st.current.right % 5 === 0) setLevel(l => l + 1); setTimeout(() => { if (!st.current.over) { const nq = hooks.ask(true); curQ.current = nq; launch(nq); } }, 900); }
      else if (!st.current.waveDone) { st.current.waveDone = true; loseLife('wrong'); }
    });
  };
  const cq = curQ.current;
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>Level {level}</span><span>⭐ {score}</span><span>{'❤️'.repeat(Math.max(0, lives))}</span>{combo > 1 && <span>🔥 combo ×{combo}</span>}</div>
      {!q && !prev && cq && <div className="fz-slq">{cq.pic && <VocabularyEmoji word={cq.word} p={cq.pic} />} <b>{cq.prompt}</b>{cq.ja && <span className="u-small fz-qja" lang="ja"> {cq.ja}</span>} <span className="u-small">Slice the right answer! 💣 = no!</span> <span lang="ja" className="u-small">正しい答えを切ろう！</span></div>}
      <div className="fz-pwrap">
      <svg ref={svg} viewBox="0 0 400 260" className="fz-stage sl" onPointerMove={slash} onPointerDown={slash} style={{ touchAction: 'none' }}>
        <rect x="0" y="0" width="400" height="260" fill="#3B2A40" />
        {fr.current.map(f => f.t > 0 ? null : f.cut ? (
          <g key={f.id} opacity="0.7"><text x={f.x - 10} y={f.y + 10} fontSize="30" transform={`rotate(-25 ${f.x} ${f.y})`}>{f.emo}</text>{!f.bomb && <circle cx={f.x} cy={f.y} r="26" fill={f.good ? '#36C27A' : '#FF5C6C'} opacity="0.35" />}</g>
        ) : (
          <g key={f.id}><text x={f.x} y={f.y + 12} fontSize="38" textAnchor="middle">{f.emo}</text>{f.label && <g><rect x={f.x - Math.max(24, f.label.length * 4.4)} y={f.y + 18} width={Math.max(48, f.label.length * 8.8)} height="18" rx="9" fill="#fff" opacity="0.92" /><text x={f.x} y={f.y + 31} textAnchor="middle" className="fz-flab">{f.label}</text></g>}</g>
        ))}
        {trail.current.length > 1 && <polyline points={trail.current.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />}
      </svg>
      {prev && <QPreview key={waveNo.current} q={prev} opts={prev.options} onGo={goWave} />}
      </div>
      {q && <div className="fz-gate"><p className="fz-gtitle">🍉 Word Slicer</p><p>A question appears at the top. Fruits fly up with answers. <b>Swipe the fruit with the right answer!</b> Don’t touch 💣.</p><p className="u-small" lang="ja">正しい答えのフルーツをスワイプして切ろう！ばくだんはダメ！</p><button className="u-btn u-main u-big-btn" onClick={startWave}>Start</button></div>}
    </div>
  );
}

/* =====================================================================
   ♟️ Checkmate Quest (mate in one)
   ===================================================================== */
export type Puzzle = { name: string; pos: Record<string, string>; sol: string[]; hint: string; id?: number };
/* 70 mate-in-one puzzles (v28: 22, v29: +48 — classic mates such as Boden, Opera, Pillsbury, Dovetail, Fool’s and Légal’s, plus pin, pawn, knight, bishop and capture mates).
   Every one was checked by a chess-rules program: white to move, black not in check, and the `sol` list holds EVERY move that mates
   (no promotions; no white pawn on row 7). The mirrored version of each was checked too. Hints never name a square, because the board may be mirrored. */
export const PZ: Puzzle[] = [
  { name: 'Back-rank mate', pos: { g1: 'K', a1: 'R', f2: 'P', g2: 'P', h2: 'P', g8: 'k', f7: 'p', g7: 'p', h7: 'p' }, sol: ['a1a8'], hint: 'The black king is trapped behind its own pawns.' },
  { name: 'Smothered knight', pos: { a1: 'K', g5: 'N', h8: 'k', g8: 'r', g7: 'p', h7: 'p' }, sol: ['g5f7'], hint: 'A knight can jump to check the king.' },
  { name: 'Queen and king', pos: { g6: 'K', b1: 'Q', h8: 'k' }, sol: ['b1b8'], hint: 'Your king guards the squares next to the black king.' },
  { name: 'Rook roller', pos: { e1: 'K', h7: 'R', g1: 'R', a8: 'k' }, sol: ['g1g8'], hint: 'One rook already guards row 7.' },
  { name: 'Queen kiss', pos: { e6: 'K', h4: 'Q', e8: 'k' }, sol: ['h4e7', 'h4h8'], hint: 'Put the queen right next to the king, protected by your king.' },
  { name: 'Four-move trap', pos: { e1: 'K', c4: 'B', h5: 'Q', e8: 'k', d8: 'q', f8: 'b', g8: 'n', f7: 'p', d7: 'p', e5: 'p', g7: 'p', h7: 'p' }, sol: ['h5f7'], hint: 'Attack the weak pawn in front of the black king with two pieces.' },
  { name: 'Ladder mate', pos: { a7: 'R', b1: 'R', h8: 'k', e1: 'K' }, sol: ['b1b8'], hint: 'Two rooks work as a team. One rook already controls row 7.' },
  { name: 'King and rook', pos: { e6: 'K', a1: 'R', e8: 'k' }, sol: ['a1a8'], hint: 'Your king stands in front of the black king. Check from the back row.' },
  { name: 'Back-rank queen', pos: { h2: 'K', d1: 'Q', g8: 'k', f7: 'p', g7: 'p', h7: 'p' }, sol: ['d1d8'], hint: 'The black pawns trap their own king. Check along the back row.' },
  { name: 'Corner smother', pos: { e1: 'K', d5: 'N', a8: 'k', b8: 'r', a7: 'p', b7: 'p' }, sol: ['d5c7'], hint: 'The king is boxed in by its own pieces. A knight check cannot be stopped.' },
  { name: 'Knight and rook', pos: { e7: 'N', a4: 'R', h7: 'k', g7: 'p', c1: 'K' }, sol: ['a4h4'], hint: 'The knight takes away two squares. Use the rook to check along the file.' },
  { name: 'Queen and bishop', pos: { g1: 'K', b2: 'B', d4: 'Q', g8: 'k', g7: 'p', f7: 'p', h7: 'p', a8: 'r' }, sol: ['d4g7'], hint: 'The bishop protects the queen from far away.' },
  { name: 'Queen and knight', pos: { g5: 'N', h5: 'Q', g8: 'k', f8: 'r', f7: 'p', g7: 'p', h7: 'p', c1: 'K' }, sol: ['h5h7'], hint: 'Take a pawn next to the king. The knight protects your queen.' },
  { name: 'Double check', pos: { g1: 'K', e1: 'R', e4: 'N', e8: 'k', d8: 'q', f8: 'b', d7: 'p', f7: 'p' }, sol: ['e4d6', 'e4f6'], hint: 'Move the knight: it checks the king and opens the rook’s line at the same time.' },
  { name: 'Queen at the side', pos: { f6: 'K', e7: 'Q', g8: 'k' }, sol: ['e7g7'], hint: 'Put the queen next to the king where your king protects her.' },
  { name: 'Back-row queen', pos: { b6: 'K', h5: 'Q', c8: 'k' }, sol: ['h5e8'], hint: 'Check on the back row. Your king covers the other squares.' },
  { name: 'Rook and king', pos: { h6: 'K', e3: 'R', h8: 'k' }, sol: ['e3e8'], hint: 'Your king takes away the squares in front. The rook checks from the side.' },
  { name: 'Corner rook', pos: { f2: 'K', e5: 'R', h1: 'k' }, sol: ['e5h5'], hint: 'Trap the king in the corner. Check along the edge.' },
  { name: 'Two rooks', pos: { g8: 'K', d2: 'R', e5: 'R', a1: 'k' }, sol: ['e5e1'], hint: 'One rook guards row 2. The other rook checks on row 1.' },
  { name: 'Rook team', pos: { d1: 'K', b3: 'R', g6: 'R', h8: 'k' }, sol: ['b3h3'], hint: 'One rook guards a file. The other rook checks from the side.' },
  { name: 'Corner queen', pos: { f1: 'K', d4: 'Q', h2: 'k' }, sol: ['d4h4'], hint: 'Your king covers the corner. Check along the edge with your queen.' },
  { name: 'Arabian mate', pos: { f6: 'N', a7: 'R', h8: 'k', e1: 'K', b5: 'p' }, sol: ['a7h7'], hint: 'The knight protects the rook and covers an escape square.' },
  { name: 'Queenside back rank', pos: { h2: 'K', e1: 'R', c8: 'k', b7: 'p', c7: 'p', d7: 'p' }, sol: ['e1e8'], hint: 'The king hides behind its own pawns. Check along the back row.' },
  { name: 'Capture and mate', pos: { h2: 'K', d1: 'Q', d8: 'r', g8: 'k', f7: 'p', g7: 'p', h7: 'p' }, sol: ['d1d8'], hint: 'Take the black rook. The queen then checks along the back row.' },
  { name: 'Two queens', pos: { a7: 'Q', h1: 'Q', a2: 'K', e8: 'k' }, sol: ['h1a8', 'h1h8'], hint: 'One queen guards row 7. The other queen gives check on the back row.' },
  { name: 'Rooks on both sides', pos: { a2: 'Q', g1: 'K', e8: 'k', d8: 'r', f8: 'r' }, sol: ['a2e6'], hint: 'The black rooks block the king on both sides. Check from the front with your queen.' },
  { name: 'Crowded king', pos: { d5: 'N', a1: 'K', g8: 'k', f8: 'r', h8: 'b', f7: 'p', g7: 'p', h7: 'p' }, sol: ['d5e7'], hint: 'The king has no free squares. A knight can still jump in and give check.' },
  { name: 'Two bishops', pos: { f4: 'B', f1: 'B', g1: 'K', c8: 'k', d8: 'r', d7: 'p', a7: 'p' }, sol: ['f1a6'], hint: 'One bishop takes away the escape squares. The other gives check from far away.' },
  { name: 'Pawn power', pos: { d6: 'P', e5: 'N', g5: 'B', a1: 'K', e8: 'k', d8: 'n', f8: 'b', f7: 'p' }, sol: ['d6d7'], hint: 'A pawn can give check too! Push it where a friend protects it.' },
  { name: 'Bishop behind the queen', pos: { b1: 'B', h5: 'Q', g1: 'K', g8: 'k', f8: 'r', f7: 'p', g7: 'p', h7: 'p' }, sol: ['h5h7'], hint: 'Capture a pawn next to the king. Your bishop protects the queen from far away.' },
  { name: 'Fool’s mate', pos: { e1: 'K', d1: 'Q', a1: 'R', h1: 'R', c1: 'B', f1: 'B', b1: 'N', g1: 'N', a2: 'P', b2: 'P', c2: 'P', d4: 'P', e4: 'P', f2: 'P', g2: 'P', h2: 'P', e8: 'k', d8: 'q', a8: 'r', h8: 'r', c8: 'b', f8: 'b', b8: 'n', g8: 'n', a7: 'p', b7: 'p', c7: 'p', d7: 'p', e7: 'p', f6: 'p', g5: 'p', h7: 'p' }, sol: ['d1h5'], hint: 'Black moved two pawns and left a diagonal open to the king. Use your queen!' },
  { name: 'Légal’s mate', pos: { e1: 'K', a1: 'R', h1: 'R', c1: 'B', f7: 'B', c3: 'N', e5: 'N', a2: 'P', b2: 'P', c2: 'P', d2: 'P', e4: 'P', f2: 'P', g2: 'P', h2: 'P', e7: 'k', d8: 'q', a8: 'r', h8: 'r', d1: 'b', f8: 'b', b8: 'n', g8: 'n', a7: 'p', b7: 'p', c7: 'p', d6: 'p', g6: 'p', h7: 'p' }, sol: ['c3d5'], hint: 'You gave your queen away, but two knights and a bishop trap the king.' },
  { name: 'Opera mate', pos: { d1: 'R', g5: 'B', a2: 'K', e8: 'k', b8: 'n', c8: 'b', f7: 'p', g7: 'p', h8: 'r' }, sol: ['d1d8'], hint: 'Your bishop protects your rook from far away. The rook checks along the back row.' },
  { name: 'Pillsbury’s mate', pos: { d1: 'R', b2: 'B', a1: 'K', g8: 'k', f8: 'r', f7: 'p', h7: 'p' }, sol: ['d1g1'], hint: 'Your bishop controls the long diagonal. Move your rook to check along the file.' },
  { name: 'Bishop and rook', pos: { g8: 'k', h7: 'p', g7: 'b', h8: 'r', e1: 'K', e2: 'B', f6: 'R' }, sol: ['e2c4'], hint: 'Your rook watches the file next to the king. A bishop check from far away finishes it.' },
  { name: 'Long diagonal', pos: { h8: 'k', g8: 'b', h7: 'p', h1: 'K', e3: 'B' }, sol: ['e3d4'], hint: 'The king is boxed in by its own pieces. Check along the long diagonal with your bishop.' },
  { name: 'Bishop takes bishop', pos: { h8: 'k', g8: 'n', h7: 'p', g7: 'b', h5: 'K', d4: 'B', b7: 'R' }, sol: ['d4g7'], hint: 'Take the bishop in front of the king. Your rook protects your bishop from far away.' },
  { name: 'Knight jump', pos: { c8: 'k', b7: 'p', b8: 'n', f2: 'K', c4: 'N', g8: 'R', d8: 'B' }, sol: ['c4b6'], hint: 'Your bishop and rook watch the squares next to the king. A knight jump gives the check.' },
  { name: 'Rook guards row 7', pos: { b8: 'k', b7: 'p', a7: 'p', d2: 'K', b3: 'Q', d7: 'R' }, sol: ['b3b7', 'b3g8'], hint: 'Your rook guards row 7, so the king cannot escape. Find a queen check that cannot be stopped.' },
  { name: 'Take the bishop', pos: { g8: 'k', f7: 'b', h8: 'b', g1: 'K', c4: 'Q', e8: 'B' }, sol: ['c4f7'], hint: 'Take the black bishop next to the king. Your other bishop protects your queen.' },
  { name: 'Take the rook', pos: { e8: 'k', f8: 'r', d7: 'r', a3: 'K', g8: 'Q', h6: 'B' }, sol: ['g8f8'], hint: 'Take a rook next to the king. Your bishop protects your queen from far away.' },
  { name: 'Pinned defender', pos: { h8: 'k', g7: 'p', h7: 'b', a3: 'K', a5: 'R', h4: 'R' }, sol: ['a5a8'], hint: 'The black bishop could block, but your other rook pins it. Then check along the back row.' },
  { name: 'Rook on the edge', pos: { a8: 'k', b8: 'r', b7: 'n', h2: 'K', e6: 'R' }, sol: ['e6a6'], hint: 'The king is boxed in by its own pieces. Check along the edge.' },
  { name: 'Rook takes rook', pos: { h8: 'k', g8: 'r', h7: 'p', c3: 'K', a8: 'R', b8: 'R' }, sol: ['b8g8'], hint: 'Take the rook next to the king. Your other rook protects it from far away.' },
  { name: 'Rooks in a row', pos: { h8: 'k', h7: 'p', g8: 'r', b1: 'K', h3: 'R', h6: 'R' }, sol: ['h6h7'], hint: 'Take the pawn next to the king. Your other rook protects the first rook.' },
  { name: 'Take the pawn', pos: { f8: 'k', g8: 'b', e7: 'p', h5: 'K', e6: 'Q', a3: 'B' }, sol: ['e6e7'], hint: 'Take the pawn next to the king. Your bishop protects your queen from far away.' },
  { name: 'Bishop and knight', pos: { h8: 'k', g8: 'r', g7: 'n', a4: 'K', e5: 'N', c2: 'B' }, sol: ['e5f7'], hint: 'Your bishop covers the last escape square. A knight check finishes it.' },
  { name: 'Two knights', pos: { h7: 'k', h6: 'p', h8: 'r', g7: 'r', h2: 'K', g4: 'N', e7: 'N' }, sol: ['g4f6'], hint: 'One knight covers the escape squares. The other knight gives check.' },
  { name: 'Pawn push', pos: { h8: 'k', h7: 'n', h3: 'K', g6: 'P', e7: 'N', g1: 'Q' }, sol: ['g6g7'], hint: 'A pawn push can be checkmate! Your queen protects the pawn and your knight covers a square.' },
  { name: 'Discovered check', pos: { h8: 'k', f4: 'K', f6: 'P', b2: 'B', f5: 'Q' }, sol: ['f6f7'], hint: 'When your pawn moves, your bishop gives check from far away. The pawn covers a square too.' },
  { name: 'Rook and rook', pos: { c8: 'k', b8: 'r', c7: 'p', g4: 'K', c3: 'R', d7: 'R' }, sol: ['c3c7'], hint: 'One rook already stands next to the king. The other rook takes the pawn and gives check.' },
  { name: 'Back row with a bishop', pos: { g8: 'k', f7: 'p', h7: 'p', b1: 'K', e5: 'Q', f6: 'B' }, sol: ['e5b8', 'e5e8'], hint: 'Your bishop covers the escape squares on one side. Check along the back row with your queen.' },
  { name: 'Rook behind the queen', pos: { e8: 'k', d7: 'b', e7: 'n', h2: 'K', g7: 'Q', e4: 'R' }, sol: ['g7e7', 'g7g8'], hint: 'Take the knight next to the king. Your rook protects your queen from far away.' },
  { name: 'Knight covers the escape', pos: { d8: 'k', c7: 'p', e7: 'r', d1: 'K', a7: 'Q', b6: 'N' }, sol: ['a7a8', 'a7b8'], hint: 'Your knight takes away the squares in front of the king. Check along the back row with your queen.' },
  { name: 'Corner bishop', pos: { a8: 'k', a7: 'p', b8: 'b', d4: 'K', d7: 'B' }, sol: ['d7c6'], hint: 'The king is stuck in the corner behind its own pieces. A bishop can check along the diagonal.' },
  { name: 'Knight helps the bishop', pos: { f8: 'k', f7: 'p', e7: 'p', c3: 'K', d2: 'B', f6: 'N' }, sol: ['d2h6'], hint: 'Your knight covers the escape squares. A bishop check from far away finishes it.' },
  { name: 'Pawn and knight', pos: { h8: 'k', h7: 'p', g8: 'n', b1: 'K', g6: 'P', e8: 'N' }, sol: ['g6g7'], hint: 'A pawn push gives check! Your knight protects the pawn.' },
  { name: 'Pawn takes pawn', pos: { a8: 'k', b8: 'b', b7: 'p', a7: 'p', f1: 'K', a6: 'P', h7: 'R' }, sol: ['a6b7'], hint: 'A pawn can capture and give check! Your rook protects it from far away.' },
  { name: 'Pinned knight', pos: { h8: 'k', g8: 'n', h7: 'b', b2: 'K', c7: 'B', c8: 'Q' }, sol: ['c7e5'], hint: 'Your queen pins a black piece, so it cannot block. A bishop check finishes it.' },
  { name: 'Bishop takes knight', pos: { h8: 'k', g7: 'n', g8: 'b', h7: 'p', g1: 'K', f6: 'B', g6: 'R' }, sol: ['f6g7'], hint: 'Take the knight in front of the king. Your rook protects your bishop.' },
  { name: 'Rook on the next file', pos: { f8: 'k', f7: 'p', e7: 'p', a2: 'K', h2: 'R', g4: 'R' }, sol: ['h2h8'], hint: 'One rook guards the file next to the king. The other rook checks on the back row.' },
  { name: 'Bishop pin', pos: { a8: 'k', a7: 'p', b7: 'n', h1: 'K', d2: 'Q', e4: 'B' }, sol: ['d2d8'], hint: 'The black knight could capture your queen, but your bishop pins it.' },
  { name: 'Rook and knight team', pos: { f8: 'k', f7: 'p', e7: 'r', h4: 'K', g7: 'R', f6: 'N' }, sol: ['g7g8'], hint: 'Put your rook next to the king. Your knight protects it.' },
  { name: 'Bishop protects the rook', pos: { b8: 'k', a8: 'n', c8: 'n', a4: 'K', e7: 'R', d5: 'B' }, sol: ['e7b7'], hint: 'Put your rook next to the king. Your bishop protects it from far away.' },
  { name: 'Rook down the file', pos: { h7: 'k', g7: 'r', g6: 'p', c3: 'K', d1: 'R', e6: 'B' }, sol: ['d1h1'], hint: 'Your bishop covers one escape square. Check down the file with your rook.' },
  { name: 'Take the knight', pos: { a7: 'k', b7: 'n', a3: 'K', e7: 'Q', c5: 'N' }, sol: ['e7b7'], hint: 'Take the knight next to the king. Your other knight protects your queen.' },
  { name: 'Rook takes pawn', pos: { a8: 'k', b8: 'r', a7: 'p', e4: 'K', a5: 'R', d4: 'B' }, sol: ['a5a7'], hint: 'Take the pawn next to the king. Your bishop protects your rook.' },
  { name: 'Queen on the long diagonal', pos: { a8: 'k', a7: 'b', f1: 'K', g7: 'Q', e5: 'B' }, sol: ['g7g2'], hint: 'Your bishop covers one escape square. The queen checks from far away along the long diagonal.' },
  { name: 'The bishop wakes up', pos: { h7: 'k', h8: 'r', e4: 'K', f4: 'Q', c1: 'B' }, sol: ['f4f7'], hint: 'When your queen moves, your bishop covers an escape square behind her.' },
  { name: 'Dovetail mate', pos: { e3: 'Q', g6: 'N', a1: 'K', d8: 'k', c8: 'r', e8: 'b' }, sol: ['e3e7'], hint: 'Put the queen diagonally next to the king. Your knight protects her.' },
];
const FL = 'abcdefgh';
const mirSq = (s: string) => FL[7 - FL.indexOf(s[0])] + s[1];
/** the same puzzle flipped left ↔ right (still a mate) */
export function mirrorPuzzle(p: Puzzle): Puzzle {
  const pos: Record<string, string> = {}; Object.keys(p.pos).forEach(k => { pos[mirSq(k)] = p.pos[k]; });
  return { ...p, pos, sol: p.sol.map(m => mirSq(m.slice(0, 2)) + mirSq(m.slice(2, 4))) };
}
/** v28: puzzles come in a random order (every puzzle once before any repeats, never the same one twice in a row),
    and each one is flipped left ↔ right half of the time, so it looks new. Returns a function: puzzle number → puzzle. */
export function usePuzzleDeck() {
  const deck = useRef<Puzzle[]>([]);
  return (lvl: number): Puzzle => {
    const L = deck.current;
    while (L.length <= lvl) {
      const idx = shuffle(PZ.map((_, i) => i)); const last = L.length ? L[L.length - 1].id : -1;
      if (idx.length > 1 && idx[0] === last) { const t = idx[0]; idx[0] = idx[1]; idx[1] = t; }
      idx.forEach(i => L.push({ ...(Math.random() < 0.5 ? mirrorPuzzle(PZ[i]) : PZ[i]), id: i }));
    }
    return L[lvl];
  };
}
const GLY: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
export function ChessFlat({ hooks }: { hooks: Hooks }) {
  const [lvl, setLvl] = useState(0); const [q, setQ] = useState<Q | null>(() => hooks.ask()); const [sel, setSel] = useState<string | null>(null); const [msg, setMsg] = useState(''); const [score, setScore] = useState(0); const [tries, setTries] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 });
  const pick = usePuzzleDeck(); const P = pick(lvl); const [pos, setPos] = useState(P.pos);
  useEffect(() => { setPos(P.pos); setSel(null); setTries(0); setMsg(''); }, [lvl]); // eslint-disable-line react-hooks/exhaustive-deps
  const files = 'abcdefgh'; const sq = (f: number, r: number) => files[f] + (r + 1);
  const tap = (s: string) => {
    if (q || msg.startsWith('✅')) return;
    if (sel && sel !== s) {
      const mv = sel + s;
      if (P.sol.includes(mv)) { const np = { ...pos }; np[s] = np[sel]; delete np[sel]; setPos(np); setSel(null); const pts = tries === 0 ? 200 : 100; setScore(x => x + pts); setMsg(`✅ Checkmate! +${pts}`); sfx.win(); say('Checkmate!'); setTimeout(() => { setLvl(l => l + 1); setQ(hooks.ask()); }, 1600); }
      else { setTries(t => t + 1); setSel(null); setMsg(tries >= 1 ? `💡 Hint: ${P.hint}` : '❌ Not checkmate. Try again!'); sfx.bad(); }
      return;
    }
    if (pos[s] && pos[s] === pos[s].toUpperCase()) { setSel(s); sfx.tick(); }
  };
  const gateDone = (ok: boolean) => { hooks.record(q.word, ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 })); if (ok) setQ(null); else setQ(hooks.ask()); };
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>Puzzle {lvl + 1}</span><span>⭐ {score}</span><span>White to move: mate in 1 <span lang="ja">（白番・1手詰め）</span></span></div>
      <p className="u-center"><b>{P.name}</b> · tap a white piece, then where it goes. <span lang="ja" className="u-small"><br />白のコマをタップして、動かす場所をタップ。1手でチェックメイト！</span></p>
      <div className="fz-board" role="grid" aria-label="Chess board">
        {Array.from({ length: 8 }, (_, ri) => 7 - ri).map(r => Array.from({ length: 8 }, (_, f) => { const s = sq(f, r); const pc = pos[s]; return <button key={s} className={'fz-sq ' + ((f + r) % 2 ? 'l' : 'd') + (sel === s ? ' sel' : '')} onClick={() => tap(s)} aria-label={s + (pc ? ' ' + pc : '')}>{pc ? <span className={pc === pc.toUpperCase() ? 'w' : 'b'}>{GLY[pc]}</span> : null}{f === 0 && <i className="rk">{r + 1}</i>}{r === 0 && <i className="fl">{files[f]}</i>}</button>; }))}
      </div>
      {msg && <p className="fz-msg">{msg}</p>}
      <div className="u-row"><button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button></div>
      {q && <Gate q={q} title={`♟️ Answer to unlock puzzle ${lvl + 1}!`} ja={`問題に答えるとパズル${lvl + 1}が開くよ！`} onDone={gateDone} />}
    </div>
  );
}

/* =====================================================================
   🌊 Wave Rider (hold to rise, let go to fall; fly through the right answer)
   ===================================================================== */
function Wave({ hooks }: { hooks: Hooks }) {
  const [started, setStarted] = useState(false); const [lives, setLives] = useState(3); const [score, setScore] = useState(0); const [qq, setQq] = useState<Q | null>(null); const [flash, setFlash] = useState('');
  const [prev, setPrev] = useState<{ q: Q; opts: string[] } | null>(null);
  const S = useRef({ pause: false, cam: 0, y: 120, hold: false, speed: 110, trail: [] as number[][], gate: null as any, spikes: [] as any[], inv: 0, dist: 0, c: 0, a: 0, over: false, lives: 3 });
  const raf = useRef(0); const [, force] = useState(0);
  const ceil = (wx: number) => 34 + 14 * Math.sin(wx / 95) + 8 * Math.sin(wx / 37);
  const floor = (wx: number) => 206 - 14 * Math.sin(wx / 83 + 1) - 8 * Math.sin(wx / 41);
  const crash = (why: string) => {
    const s = S.current; if (s.inv > 0 || s.over) return; s.inv = 1.6; s.lives--; setLives(s.lives); sfx.boom(); setFlash(why);
    if (s.gate && !s.gate.done) { s.gate.done = true; hooks.record(s.gate.q.word, false); s.a++; }
    if (s.lives <= 0) { s.over = true; setTimeout(() => hooks.done(Math.round(s.dist / 10) + s.c * 200, s.c, s.a), 900); }
    s.y = (ceil(s.cam + 80) + floor(s.cam + 80)) / 2;
  };
  useEffect(() => {
    if (!started) return;
    const kd = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp') { S.current.hold = true; e.preventDefault(); } };
    const ku = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp') S.current.hold = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now; const s = S.current;
      if (!s.over && !s.pause) {
        s.cam += s.speed * dt; s.dist += s.speed * dt; s.y += (s.hold ? -1 : 1) * s.speed * dt; if (s.inv > 0) s.inv -= dt;
        const wx = s.cam + 80; s.trail.push([wx, s.y]); if (s.trail.length > 60) s.trail.shift();
        if (s.inv <= 0 && (s.y < ceil(wx) + 4 || s.y > floor(wx) - 4)) crash('💥 Wall! 壁にぶつかった！');
        if (!s.gate && s.dist > 260) { const q = hooks.ask(true); if (q) { const gx = s.cam + 440; const top = ceil(gx) + 6, bot = floor(gx) - 6; const n = Math.min(3, q.options.length); const opts = shuffle(q.options).slice(0, n); if (!opts.includes(q.answer)) opts[0] = q.answer; const sh = shuffle(opts); const h = (bot - top) / n; s.gate = { wx: gx, q, done: false, lanes: sh.map((o, i) => ({ y0: top + i * h + 4, y1: top + (i + 1) * h - 4, label: o, good: o === q.answer })) }; setQq(q); s.pause = true; s.hold = false; setPrev({ q, opts: sh.slice() }); } } // ⏸️ 5 s to read first
        if (s.spikes.length < 3 && Math.random() < dt * 0.5) { const gx = s.cam + 430 + Math.random() * 80; if (!s.gate || Math.abs(gx - s.gate.wx) > 90) s.spikes.push({ wx: gx, top: Math.random() < 0.5 }); }
        s.spikes = s.spikes.filter(p => p.wx > s.cam - 40);
        s.spikes.forEach(p => { if (s.inv > 0) return; if (Math.abs(p.wx - wx) < 10) { const tip = p.top ? ceil(p.wx) + 26 : floor(p.wx) - 26; if ((p.top && s.y < tip) || (!p.top && s.y > tip)) crash('🔺 Spike! トゲにぶつかった！'); } });
        const g = s.gate; if (g && !g.done && wx >= g.wx) { g.done = true; const lane = g.lanes.find((l: any) => s.y >= l.y0 && s.y <= l.y1); s.a++;
          if (lane && lane.good) { s.c++; hooks.record(g.q.word, true); sfx.good(); say(g.q.after || g.q.speak || g.q.answer); setFlash('✅ ' + g.q.answer + '!'); s.speed = Math.min(220, s.speed + 8); setScore(Math.round(s.dist / 10) + s.c * 200); }
          else { hooks.record(g.q.word, false); crash('❌ Wrong way! ちがう道！'); } }
        if (g && g.done && s.cam > g.wx + 60) { s.gate = null; setQq(null); s.dist = Math.max(s.dist, 0); }
        if (Math.floor(s.dist) % 50 < 3) setScore(Math.round(s.dist / 10) + s.c * 200);
      }
      force(x => (x + 1) % 1e6); raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf.current); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [started]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (flash) { const t = setTimeout(() => setFlash(''), 1200); return () => clearTimeout(t); } return undefined; }, [flash]);
  if (!started) return (
    <div className="fz-gate static"><p className="fz-gtitle">🌊 Wave Rider</p><p><b>Hold</b> (finger, mouse or Space) to fly <b>up</b>, <b>let go</b> to fall <b>down</b>. Don’t touch the walls or 🔺. When a question appears, fly through the gate with the <b>right answer</b>!</p><p lang="ja" className="u-small">おしている間は上へ、はなすと下へ。壁とトゲに当たらないで！問題が出たら、正しい答えの門を通ろう！</p><button className="u-btn u-main u-big-btn" onClick={() => setStarted(true)}>Start</button></div>
  );
  const s = S.current; const X = (wx: number) => wx - s.cam;
  let cp = '', fp = ''; for (let x = -10; x <= 410; x += 10) { cp += `${x},${ceil(s.cam + x).toFixed(1)} `; fp += `${x},${floor(s.cam + x).toFixed(1)} `; }
  const g = s.gate;
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>⭐ {score}</span><span>{'❤️'.repeat(Math.max(0, lives))}</span><span>🚀 speed {Math.round(s.speed)}</span></div>
      <div className="fz-slq">{qq && !prev ? <>{qq.pic && <VocabularyEmoji word={qq.word} p={qq.pic} />} <b>{qq.prompt}</b>{qq.ja && <span className="u-small fz-qja" lang="ja"> {qq.ja}</span>} <span className="u-small">→ fly through the right gate!</span> <span lang="ja" className="u-small">正しい答えの門へ！</span></> : <span className="u-small">Get ready… 次の問題を待とう</span>}</div>
      <div className="fz-pwrap">
      <svg viewBox="0 0 400 240" className="fz-stage wave" style={{ touchAction: 'none' }} onPointerDown={e => { S.current.hold = true; (e.target as any).setPointerCapture?.(e.pointerId); }} onPointerUp={() => { S.current.hold = false; }} onPointerCancel={() => { S.current.hold = false; }}>
        <defs><clipPath id="fz-wvclip"><rect x="0" y="0" width="400" height="240" /></clipPath></defs><g clipPath="url(#fz-wvclip)">
        <rect x="0" y="0" width="400" height="240" fill="#120C2E" />
        {[...Array(18)].map((_, i) => <circle key={i} cx={((i * 73 - s.cam * 0.3) % 420 + 420) % 420} cy={(i * 47) % 240} r="1.2" fill="#fff" opacity="0.6" />)}
        <polygon points={`-10,0 ${cp} 410,0`} fill="#6A3DE8" stroke="#B79CFF" strokeWidth="2" />
        <polygon points={`-10,240 ${fp} 410,240`} fill="#6A3DE8" stroke="#B79CFF" strokeWidth="2" />
        {s.spikes.map((p, i) => { const x = X(p.wx); const yb = p.top ? ceil(p.wx) : floor(p.wx); const tip = p.top ? yb + 26 : yb - 26; return <polygon key={i} points={`${x - 12},${yb} ${x + 12},${yb} ${x},${tip}`} fill="#FF5C6C" stroke="#fff" strokeWidth="1.5" />; })}
        {g && <g>{(() => { const x = X(g.wx); const parts: any[] = []; let prev = ceil(g.wx); g.lanes.forEach((l: any, i: number) => { parts.push(<rect key={'w' + i} x={x - 4} y={prev} width="8" height={Math.max(0, l.y0 - prev)} fill="#FFD84D" />); parts.push(<g key={'l' + i}><rect x={x - 4} y={l.y0} width="8" height={l.y1 - l.y0} fill={g.done ? (l.good ? '#36C27A' : '#FF5C6C') : 'rgba(255,255,255,0.12)'} /><text x={x + 10} y={(l.y0 + l.y1) / 2 + 4} className="fz-wlab">{l.label}</text></g>); prev = l.y1; }); parts.push(<rect key="wb" x={x - 4} y={prev} width="8" height={Math.max(0, floor(g.wx) - prev)} fill="#FFD84D" />); return parts; })()}</g>}
        <polyline points={s.trail.map(([wx, y]) => `${X(wx)},${y}`).join(' ')} fill="none" stroke="#5CF2FF" strokeWidth="3" opacity="0.8" />
        <g transform={`translate(80 ${s.y}) rotate(${s.hold ? -45 : 45})`} opacity={s.inv > 0 ? 0.5 : 1}><polygon points="10,0 -7,-7 -3,0 -7,7" fill="#5CF2FF" stroke="#fff" strokeWidth="1.5" /></g>
        </g>
      </svg>
      {prev && <QPreview key={prev.q.prompt + prev.opts.join()} q={prev.q} opts={prev.opts} onGo={() => { S.current.pause = false; S.current.hold = false; setPrev(null); }} />}
      </div>
      {flash && <p className="fz-msg">{flash}</p>}
      <p className="fz-tip">👆 Hold = up · let go = down · Space key works too <span lang="ja">おす＝上・はなす＝下</span></p>
    </div>
  );
}


/* =====================================================================
   🛩️ Sky Four (four in a row) — answer to earn your drop.
   You = 🔴, plane = 🟡. Right answer → choose a column and drop.
   Wrong answer → the plane takes your turn. Plane gets smarter each round.
   Friend mode: two players take turns answering.
   ===================================================================== */
const C4W = 7, C4H = 6;
type Cell = 0 | 1 | 2;
const c4new = (): Cell[][] => Array.from({ length: C4W }, () => [] as Cell[]); // columns, bottom first
const c4at = (b: Cell[][], c: number, r: number): Cell => (b[c] && b[c][r]) || 0;
function c4line(b: Cell[][], p: Cell): number[][] | null {
  const D = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (let c = 0; c < C4W; c++) for (let r = 0; r < C4H; r++) {
    if (c4at(b, c, r) !== p) continue;
    for (const [dc, dr] of D) { const L = [[c, r]]; for (let k = 1; k < 4; k++) { if (c4at(b, c + dc * k, r + dr * k) === p) L.push([c + dc * k, r + dr * k]); else break; } if (L.length === 4) return L; }
  }
  return null;
}
const c4full = (b: Cell[][]) => b.every(col => col.length >= C4H);
const c4drop = (b: Cell[][], c: number, p: Cell): Cell[][] | null => (b[c].length >= C4H ? null : b.map((col, i) => (i === c ? [...col, p] : col)));
function c4score(b: Cell[][], me: Cell): number { // simple window heuristic
  const op: Cell = me === 1 ? 2 : 1; let s = 0;
  for (let r = 0; r < C4H; r++) if (c4at(b, 3, r) === me) s += 3;
  const D = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (let c = 0; c < C4W; c++) for (let r = 0; r < C4H; r++) for (const [dc, dr] of D) {
    const ce = c + dc * 3, re = r + dr * 3; if (ce < 0 || ce >= C4W || re < 0 || re >= C4H) continue;
    let m = 0, o = 0; for (let k = 0; k < 4; k++) { const v = c4at(b, c + dc * k, r + dr * k); if (v === me) m++; else if (v === op) o++; }
    if (o === 0) s += m === 3 ? 6 : m === 2 ? 2 : 0; if (m === 0) s -= o === 3 ? 8 : o === 2 ? 2 : 0;
  }
  return s;
}
const ORDER = [3, 2, 4, 1, 5, 0, 6];
function c4mini(b: Cell[][], depth: number, turn: Cell, me: Cell, a: number, z: number): number {
  const op: Cell = me === 1 ? 2 : 1;
  if (c4line(b, me)) return 10000 + depth; if (c4line(b, op)) return -10000 - depth;
  if (c4full(b)) return 0; if (depth === 0) return c4score(b, me);
  if (turn === me) { let v = -1e9; for (const c of ORDER) { const nb = c4drop(b, c, turn); if (!nb) continue; v = Math.max(v, c4mini(nb, depth - 1, op, me, a, z)); a = Math.max(a, v); if (a >= z) break; } return v; }
  let v = 1e9; for (const c of ORDER) { const nb = c4drop(b, c, turn); if (!nb) continue; v = Math.min(v, c4mini(nb, depth - 1, me, me, a, z)); z = Math.min(z, v); if (a >= z) break; } return v;
}
export function c4cpu(b: Cell[][], me: Cell, level: number): number {
  const op: Cell = me === 1 ? 2 : 1; const free = ORDER.filter(c => b[c].length < C4H); if (!free.length) return -1;
  for (const c of free) if (c4line(c4drop(b, c, me)!, me)) return c; // win now
  if (level >= 1 || Math.random() < 0.5) for (const c of free) if (c4line(c4drop(b, c, op)!, op)) return c; // block
  if (level <= 0) return free[Math.floor(Math.random() * free.length)];
  if (level === 1 && Math.random() < 0.4) return free[Math.floor(Math.random() * free.length)];
  const depth = level >= 3 ? 5 : level === 2 ? 3 : 2; let best = free[0], bv = -1e12;
  for (const c of free) { const v = c4mini(c4drop(b, c, me)!, depth, op, me, -1e9, 1e9) + Math.random(); if (v > bv) { bv = v; best = c; } }
  return best;
}
function SkyFour({ hooks }: { hooks: Hooks }) {
  const [friend, setFriend] = useState(false); const [round, setRound] = useState(0);
  const [b, setB] = useState<Cell[][]>(c4new); const [turn, setTurn] = useState<Cell>(1);
  const [q, setQ] = useState<Q | null>(() => hooks.ask()); const [canDrop, setCanDrop] = useState(false);
  const [msg, setMsg] = useState(''); const [win, setWin] = useState<number[][] | null>(null); const [over, setOver] = useState(false);
  const [score, setScore] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 }); const [wins, setWins] = useState([0, 0, 0]); const [last, setLast] = useState<string>('');
  const gidRef = useRef(0);
  useEffect(() => () => { gidRef.current = -1; }, []);
  const NAME = (p: Cell) => (friend ? (p === 1 ? '🔴 Player 1' : '🟡 Player 2') : p === 1 ? '🔴 You' : '🟡 Plane');
  const end = (nb: Cell[][], p: Cell) => {
    const L = c4line(nb, p);
    if (L) { setWin(L); setOver(true); setWins(w => { const n = w.slice(); n[p]++; return n; }); if (!friend && p === 1) { setScore(x => x + 300 + round * 100); sfx.win(); say('Four in a row!'); setMsg('🎉 Four in a row! You win! +' + (300 + round * 100)); } else if (friend) { sfx.win(); setMsg('🎉 ' + NAME(p) + ' wins!'); } else { sfx.bad(); setMsg('🛩️ The plane got four in a row. Try again!'); } return true; }
    if (c4full(nb)) { setOver(true); if (!friend) setScore(x => x + 100); setMsg('🤝 Draw! The sky is full.' + (friend ? '' : ' +100')); return true; }
    return false;
  };
  const cpuMove = (cur: Cell[][]) => {
    setMsg('🛩️ The plane is flying…'); const my = gidRef.current;
    setTimeout(() => {
      if (gidRef.current !== my) return;
      const c = c4cpu(cur, 2, Math.min(3, round)); if (c < 0) return; const nb = c4drop(cur, c, 2)!; setB(nb); setLast(c + ':' + (nb[c].length - 1)); sfx.tick();
      if (end(nb, 2)) return; setTurn(1); setMsg(''); setQ(hooks.ask());
    }, 750);
  };
  const gateDone = (ok: boolean) => {
    hooks.record(q.word, ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 }));
    setQ(null);
    if (ok) { if (!friend) setScore(x => x + 20); setCanDrop(true); setMsg(NAME(turn) + ': tap a column to drop! ⬇️'); return; }
    if (friend) { const nt: Cell = turn === 1 ? 2 : 1; setMsg('❌ Turn lost! ' + NAME(nt) + ' next.'); setTurn(nt); setTimeout(() => setQ(hooks.ask()), 700); }
    else { setTurn(2); cpuMove(b); }
  };
  const drop = (c: number) => {
    if (!canDrop || over) return; const nb = c4drop(b, c, turn); if (!nb) { sfx.bad(); return; }
    setCanDrop(false); setB(nb); setLast(c + ':' + (nb[c].length - 1)); sfx.tick();
    if (end(nb, turn)) return;
    if (friend) { const nt: Cell = turn === 1 ? 2 : 1; setTurn(nt); setMsg(''); setQ(hooks.ask()); }
    else { setTurn(2); cpuMove(nb); }
  };
  const again = (nf?: boolean) => { gidRef.current++; const switching = nf !== undefined; if (switching) { setFriend(nf); setWins([0, 0, 0]); setRound(0); } else setRound(r => r + 1); setB(c4new()); setWin(null); setOver(false); setCanDrop(false); setLast(''); setTurn(1); setMsg(''); setQ(hooks.ask()); };
  const isWin = (c: number, r: number) => !!win && win.some(([x, y]) => x === c && y === r);
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>Round {round + 1}</span>{!friend && <span>⭐ {score}</span>}<span>{friend ? `🔴 ${wins[1]} : ${wins[2]} 🟡` : `Wins ${wins[1]} · Plane ${wins[2]}`}</span><span>{over ? '' : 'Turn: ' + NAME(turn)}</span></div>
      <div className="u-row"><button className={'u-chip' + (!friend ? ' on' : '')} onClick={() => { if (friend) again(false); }}>🛩️ vs Plane</button><button className={'u-chip' + (friend ? ' on' : '')} onClick={() => { if (!friend) again(true); }}>👫 vs Friend</button></div>
      <p className="u-center u-small">Answer right to drop a checker. Get <b>four in a row</b> (across, up, or slanted) to win! Wrong answer = lose your turn. <span lang="ja"><br />正解するとコマを落とせるよ。たて・よこ・ななめに4つ並べたら勝ち！まちがえると相手の番。</span></p>
      <div className={'fz-c4' + (canDrop ? ' go' : '')} role="grid" aria-label="Four in a row board">
        {Array.from({ length: C4W }, (_, c) => (
          <button key={c} className="fz-c4col" onClick={() => drop(c)} disabled={!canDrop || b[c].length >= C4H} aria-label={'Column ' + (c + 1)}>
            {Array.from({ length: C4H }, (_, ri) => C4H - 1 - ri).map(r => { const v = c4at(b, c, r); return <span key={r} className={'fz-c4cell' + (v ? ' p' + v : '') + (last === c + ':' + r ? ' drop' : '') + (isWin(c, r) ? ' win' : '')} />; })}
          </button>
        ))}
      </div>
      {msg && <p className="fz-msg">{msg}</p>}
      <div className="u-row">{over && <button className="u-btn u-main" onClick={() => again()}>▶ Next round{!friend && round < 3 ? ' (smarter plane!)' : ''}</button>}<button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button></div>
      {q && !over && <Gate q={q} title={(friend ? NAME(turn) + ': ' : '') + '🛩️ Answer to earn your drop!'} ja="正解するとコマを落とせるよ！" onDone={gateDone} />}
    </div>
  );
}


/* =====================================================================
   🔢 English number words (for Lucky Reels' Numbers mode)
   ===================================================================== */
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function numWord(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numWord(n % 100) : '');
  return String(n);
}
const ORD: Record<number, string> = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 20: 'twentieth', 21: 'twenty-first', 22: 'twenty-second', 23: 'twenty-third', 30: 'thirtieth', 31: 'thirty-first' };
const rint = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
function near(n: number, max: number): number[] { const s = new Set<number>([n]); let g = 0; while (s.size < 4 && g++ < 50) { const d = rint(1, 3) * (Math.random() < .5 ? -1 : 1) * (n > 20 && Math.random() < .5 ? 10 : 1); const v = n + d; if (v >= 0 && v <= max) s.add(v); } let k = 0; while (s.size < 4) s.add(k++); return [...s]; }
export function numberQ(grade: number): Q {
  const kind = grade <= 4 ? rint(0, 1) : grade <= 6 ? rint(0, 3) : rint(1, 4);
  const max = grade <= 3 ? 20 : grade <= 4 ? 30 : grade <= 6 ? 100 : 999;
  const mk = (prompt: string, n: number, m: number, speak?: string): Q => { const opts = near(n, m).map(numWord); return { prompt, options: shuffle(opts), answer: numWord(n), word: numWord(n), speak: speak ?? numWord(n) }; };
  if (kind === 0) { const n = rint(0, max); return mk('How do you say ' + n + ' in English?', n, max); }
  if (kind === 1) { const a = rint(1, Math.min(50, max / 2)), b = rint(1, Math.min(49, max / 2)); return mk(a + ' + ' + b + ' = ?', a + b, max, numWord(a) + ' plus ' + numWord(b) + ' is ' + numWord(a + b)); }
  if (kind === 2) { const a = rint(10, Math.min(99, max)), b = rint(1, a); return mk(a + ' − ' + b + ' = ?', a - b, max, numWord(a) + ' minus ' + numWord(b) + ' is ' + numWord(a - b)); }
  if (kind === 3) { const a = rint(2, 9), b = rint(2, 9); return mk(a + ' × ' + b + ' = ?', a * b, 100, numWord(a) + ' times ' + numWord(b) + ' is ' + numWord(a * b)); }
  const ks = Object.keys(ORD).map(Number); const n = ks[rint(0, ks.length - 1)]; const others = shuffle(ks.filter(x => x !== n)).slice(0, 3);
  return { prompt: 'Which word means ' + n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th') + '?', options: shuffle([n, ...others].map(x => ORD[x])), answer: ORD[n], word: ORD[n], speak: ORD[n] };
}

/* =====================================================================
   🎰 Lucky Reels — bet, spin, then answer to collect your win.
   ===================================================================== */
const SYM = ['🍒', '🍋', '🔔', '⭐', '🍇', '💎'];
const PAY: Record<string, number> = { '💎': 10, '⭐': 6, '🔔': 5, '🍇': 4, '🍋': 3, '🍒': 3 };
function Reels({ hooks, grade }: { hooks: Hooks; grade: number }) {
  const [mode, setMode] = useState<'words' | 'numbers'>('words');
  const [coins, setCoins] = useState(20); const [spins, setSpins] = useState(10); const [bet, setBet] = useState(1);
  const [reel, setReel] = useState(['⭐', '🍒', '🔔']); const [spinning, setSpinning] = useState(false);
  const [q, setQ] = useState<Q | null>(null); const [win, setWin] = useState<{ mult: number; text: string } | null>(null);
  const [msg, setMsg] = useState('Choose your bet and press SPIN!'); const [stats, setStats] = useState({ c: 0, a: 0 }); const [best, setBest] = useState(20);
  const alive = useRef(true); useEffect(() => () => { alive.current = false; }, []);
  const over = spins <= 0 || coins <= 0;
  const spin = () => {
    if (spinning || q || over) return; const b = Math.min(bet, coins); setBet(b);
    setSpinning(true); setMsg('🎰 Spinning…'); sfx.tick(); let k = 0;
    const final = [0, 1, 2].map(() => (Math.random() < .3 ? SYM[rint(0, 5)] : SYM[rint(0, 3)]));
    if (Math.random() < .25) final[2] = final[1] = final[0];
    const t = setInterval(() => {
      if (!alive.current) { clearInterval(t); return; }
      k++; setReel(r => r.map((x, i) => (k > 8 + i * 4 ? final[i] : SYM[rint(0, 5)])));
      if (k > 16) { clearInterval(t); setReel(final); setSpinning(false);
        const [a, b2, c] = final; const mult = a === b2 && b2 === c ? PAY[a] : (a === b2 || b2 === c || a === c) ? 2 : 1;
        setWin({ mult, text: mult >= 3 ? 'JACKPOT! ×' + mult : mult === 2 ? 'Two the same! ×2' : '×1' });
        setMsg(mult >= 3 ? '🎉 Three ' + a + '! Answer to win ' + (b * mult) + ' coins!' : 'Answer to win ' + (b * mult) + ' coins!');
        if (mult >= 3) sfx.win();
        const nq = mode === 'numbers' ? numberQ(grade) : hooks.ask(); setQ(nq || numberQ(grade));
      }
    }, 75);
  };
  const done = (ok: boolean) => {
    if (!q || !win) return; hooks.record(q.word, ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 }));
    const gain = ok ? bet * win.mult : -bet; const nc = Math.max(0, coins + gain);
    setCoins(nc); setBest(b => Math.max(b, nc)); setSpins(s => s - 1);
    setMsg(ok ? '✅ +' + gain + ' coins!' : '❌ The answer was “' + q.answer + '”. −' + bet + ' coins.');
    setQ(null); setWin(null);
  };
  return (
    <div className="fz-game">
      <div className="fz-hud"><span><i className="fz-coin" aria-hidden="true" /> {coins} coins</span><span>Spins left {spins}</span><span>Best <i className="fz-coin" aria-hidden="true" /> {best}</span></div>
      <div className="u-row"><button className={'u-chip' + (mode === 'words' ? ' on' : '')} onClick={() => setMode('words')} disabled={spinning}>📚 Words</button><button className={'u-chip' + (mode === 'numbers' ? ' on' : '')} onClick={() => setMode('numbers')} disabled={spinning}>🔢 Number words</button></div>
      <div className={'fz-reels' + (spinning ? ' spin' : '') + (win && win.mult >= 3 ? ' jack' : '')} aria-live="polite" aria-label={'Reels: ' + reel.join(' ')}>
        {reel.map((x, i) => <span key={i} className="fz-reel">{x}</span>)}
      </div>
      <div className="u-row">
        <span className="u-sel">Bet {[1, 2, 3].map(b => <button key={b} className={'u-chip' + (bet === b ? ' on' : '')} disabled={spinning || !!q || b > coins} onClick={() => setBet(b)}><i className="fz-coin" aria-hidden="true" /> {b}</button>)}</span>
        <button className="u-btn u-main fz-spin" disabled={spinning || !!q || over} onClick={spin}>🎰 SPIN</button>
      </div>
      <p className="fz-msg">{over ? (coins <= 0 ? '😮 Out of coins!' : '🏁 No spins left!') + ' You finished with ' + coins + ' coins.' : msg}</p>
      <p className="u-center u-small">💎×10 · ⭐×6 · 🔔×5 · 🍇×4 · 🍋🍒×3 · two the same ×2. Wrong answer = lose your bet. <span lang="ja">正解でコインゲット！</span></p>
      <div className="u-row"><button className="u-btn" onClick={() => hooks.done(coins * 10, stats.c, stats.a)}>🏁 Finish</button></div>
      {q && win && <Gate q={q} title={reel.join(' ') + '  ' + win.text + ' Answer to collect!'} ja="正解するとコインがもらえるよ！" onDone={done} />}
    </div>
  );
}

/* =====================================================================
   🐢 Turtle Dash — tap the turtle carrying the right answer before it reaches the beach.
   ===================================================================== */
function Turtles({ hooks }: { hooks: Hooks }) {
  const [q, setQ] = useState<Q | null>(() => hooks.ask(true));
  const [pos, setPos] = useState<number[]>([0, 0, 0, 0]); const [spd, setSpd] = useState<number[]>([1, 1, 1, 1]);
  const [lives, setLives] = useState(3); const [score, setScore] = useState(0); const [round, setRound] = useState(1); const [streak, setStreak] = useState(0);
  const [pick, setPick] = useState<string | null>(null); const [msg, setMsg] = useState(''); const [stats, setStats] = useState({ c: 0, a: 0 });
  const raf = useRef(0); const last = useRef(0); const posRef = useRef(pos); posRef.current = pos;
  const over = lives <= 0;
  const base = 4 + round * 0.6; // % of the lane per second
  const start = (nq: Q | null) => { setQ(nq); setPick(null); setPos([0, 0, 0, 0]); setSpd([0, 1, 2, 3].map(() => 0.7 + Math.random() * 0.6)); if (nq?.speak) setTimeout(() => say(nq.speak!), 200); };
  useEffect(() => { start(q); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!q || pick || over) return;
    last.current = 0;
    const step = (t: number) => {
      if (!last.current) last.current = t; const dt = Math.min(0.05, (t - last.current) / 1000); last.current = t;
      const np = posRef.current.map((x, i) => Math.min(100, x + base * spd[i] * dt));
      setPos(np);
      const ai = q.options.indexOf(q.answer);
      if (np[ai] >= 100) { miss('🏖️ The “' + q.answer + '” turtle reached the beach!'); return; }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [q, pick, over, spd]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => { setRound(r => r + 1); start(hooks.ask(true)); };
  const miss = (m: string) => { if (!q) return; setPick('__miss'); hooks.record(q.word, false); setStats(s => ({ c: s.c, a: s.a + 1 })); setLives(l => l - 1); setStreak(0); sfx.bad(); setMsg(m); setTimeout(() => { if (lives - 1 > 0) next(); }, 1600); };
  const tap = (o: string, i: number) => {
    if (!q || pick || over) return; cancelAnimationFrame(raf.current); setPick(o);
    if (o === q.answer) { const pts = 50 + Math.round((100 - pos[i]) * 1.5) + streak * 10; setScore(s => s + pts); setStreak(k => k + 1); hooks.record(q.word, true); setStats(s => ({ c: s.c + 1, a: s.a + 1 })); sfx.good(); setMsg('🐢 Yes! +' + pts); setTimeout(next, 900); }
    else { miss('❌ That turtle has “' + o + '”. The answer was “' + q.answer + '”.'); }
  };
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>Round {round}</span><span>⭐ {score}</span><span>{'❤️'.repeat(Math.max(0, lives))}{'🖤'.repeat(Math.max(0, 3 - lives))}</span>{streak > 1 && <span>🔥 {streak}</span>}</div>
      {q && !over && <div className="fz-tq">{q.pic && <VocabularyEmoji word={q.word} p={q.pic} className="u-pic fz-tpic" />}<b>{q.prompt}</b>{q.ja && <span className="u-small fz-qja" lang="ja"> {q.ja}</span>}{q.speak && <button className="u-btn" onClick={() => say(q.speak!)} aria-label="Hear it again">🔊</button>}</div>}
      <div className="fz-pond" role="group" aria-label="Turtles">
        {q && q.options.map((o, i) => (
          <div key={i} className="fz-lane">
            <button className={'fz-turtle' + (pick ? (o === q.answer ? ' good' : o === pick ? ' bad' : '') : '')} style={{ left: 'calc(' + pos[i] + '% * 0.82)' }} onClick={() => tap(o, i)} disabled={!!pick || over}>
              <span className="fz-shell">{o}</span><span className="fz-tbody" aria-hidden="true">🐢</span>
            </button>
          </div>
        ))}
        <div className="fz-beach" aria-hidden="true">🏖️</div>
      </div>
      {msg && <p className="fz-msg">{msg}</p>}
      {over && <p className="fz-msg">🏁 Game over! ⭐ {score}</p>}
      <p className="u-center u-small">Tap the turtle with the right answer before it reaches the beach! <span lang="ja">正しい答えのカメを、浜に着く前にタップ！</span></p>
      <div className="u-row">{over && <button className="u-btn u-main" onClick={() => { setLives(3); setScore(0); setRound(1); setStreak(0); setMsg(''); start(hooks.ask(true)); }}>▶ Play again</button>}<button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button></div>
    </div>
  );
}


/* 🐸 Lily Leap moved to lilyleap.tsx (v2: drawn frog and pads, 3 skins, 🪶 light mode). HOPS is imported from there. */

/* =====================================================================
   🔄 Swap Squad — a tile puzzle inspired by “Swap” (2013 GitHub Game Jam, Noah Moroze & Michael Yang).
   Our own code and levels. Move one friend at a time; 🔄 Swap to control another friend.
   Friends you don't control keep doing their own thing: 🔵 runs right, 🟠 bounces, 🟢 copies your moves.
   One move = one step for everybody (turn-based, so it works with taps). Answer a question to unlock each level.
   ===================================================================== */
type SwKind = 'S' | 'R' | 'K' | 'Q' | 'F';
type SwLevel = { name: string; tip: string; ja: string; rows: string[] };
/* # wall · . floor · G goal · L lava · 1/2 button → opens door x/y · o glass wall (stops only the friend you control)
   S stays · R runs right · K bounces (starts right) · Q bounces (starts left) · F copies you. You start as the first friend (reading order).
   Every level was checked by a solver (shortest solution in the comment). */
export const SW_LEVELS: SwLevel[] = [
  { name: 'Walk to the star', tip: 'Move to the ⭐.', ja: '⭐まで動こう。', rows: ['#########', '#S.....G#', '#.......#', '#########'] }, // 6
  { name: 'Careful!', tip: 'Red is lava. Don’t touch it!', ja: '赤はマグマ。さわらないで！', rows: ['#########', '#G......#', '#LLLLL..#', '#.......#', '#S......#', '#########'] }, // 13
  { name: 'Swap!', tip: 'Stuck? Tap 🔄 Swap to control a friend.', ja: '動けない？🔄でなかまに交代！', rows: ['#########', '#S#....G#', '###.....#', '#.......#', '#S......#', '#########'] }, // 10
  { name: 'Runner', tip: 'The blue friend runs right by itself.', ja: '青いなかまは自分で右へ走るよ。', rows: ['##########', '#S#.....G#', '###.LLLL.#', '#R.......#', '##########'] }, // 10
  { name: 'Button and door', tip: 'Stand on a button to open its door.', ja: 'ボタンに乗るとドアが開くよ。', rows: ['##########', '#S..#...G#', '#...x....#', '####.....#', '#1S#.....#', '##########'] }, // 12
  { name: 'Copy cat', tip: 'The green friend copies your moves. Use the walls!', ja: '緑のなかまはまねをするよ。かべを使おう！', rows: ['###########', '#S.......G#', '#.........#', '#.#########', '#F.....L..#', '###########'] }, // 9
  { name: 'Glass wall', tip: 'Light-blue walls stop only the one you control.', ja: '水色のかべは、操作しているなかまだけ止める。', rows: ['##########', '#S..o...G#', '#...o....#', '#R..o....#', '##########'] }, // 10
  { name: 'Bouncer', tip: 'Orange friends bounce off walls. Wait for the right time!', ja: 'オレンジのなかまはかべではね返る。タイミング！', rows: ['###########', '#S..x....G#', '####x######', '#K.....1..#', '###########'] }, // 12
  { name: 'Team work', tip: 'One friend holds the door, the other goes through.', ja: 'ひとりがドアを開けて、もうひとりが通ろう。', rows: ['###########', '#S.....#.G#', '#......y..#', '#2.....#..#', '#S.....#..#', '###########'] }, // 13
  { name: 'Lava run', tip: 'Runner, glass wall and lava… think first!', ja: '走るなかま・ガラスのかべ・マグマ…よく考えて！', rows: ['###########', '#S#..L...G#', '###..L....#', '#R..o..LL.#', '#.........#', '###########'] }, // 11
  { name: 'Copy and press', tip: 'Make the copy cat press the button.', ja: 'まねっこにボタンをおさせよう。', rows: ['###########', '#S....#..G#', '#.....x...#', '#.....#...#', '#F...1#...#', '###########'] }, // 10
  { name: 'Grand finale', tip: 'Use everything you learned!', ja: '今まで学んだことを全部使おう！', rows: ['############', '#S#.......G#', '###....##y##', '#R...o.....#', '#LLLL.LLLL.#', '#2.....F...#', '############'] }, // 12
];
const SW_DIR: Record<string, [number, number]> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const SW_SW: Record<string, string> = { '1': 'x', '2': 'y', '3': 'z' };
type SwState = { grid: string[]; kinds: SwKind[]; pos: [number, number][]; dir: number[]; act: number };
export function swLoad(l: SwLevel): SwState {
  const kinds: SwKind[] = []; const pos: [number, number][] = []; const dir: number[] = [];
  const grid = l.rows.map((r, y) => r.split('').map((c, x) => { if ('SRKQF'.includes(c)) { kinds.push(c as SwKind); pos.push([x, y]); dir.push(c === 'K' ? 1 : c === 'Q' ? -1 : 0); return '.'; } return c; }).join(''));
  return { grid, kinds, pos, dir, act: 0 };
}
function swOpen(s: SwState, P: [number, number][]): Set<string> {
  const o = new Set<string>(); P.forEach(([x, y]) => { const c = s.grid[y][x]; if (SW_SW[c]) o.add(SW_SW[c]); if ('xyz'.includes(c)) o.add(c); }); return o;
}
function swFree(s: SwState, P: [number, number][], x: number, y: number, active: boolean): boolean {
  if (y < 0 || y >= s.grid.length || x < 0 || x >= s.grid[y].length) return false;
  const c = s.grid[y][x];
  if (c === '#') return false; if ('xyz'.includes(c) && !swOpen(s, P).has(c)) return false; if (c === 'o' && active) return false;
  return !P.some(([px, py]) => px === x && py === y);
}
/** one step for everybody. d = U/D/L/R or '' (wait). Returns the new state and what happened. */
export function swStep(s: SwState, d: string): { s: SwState; dead: boolean; won: boolean } {
  const P = s.pos.map(p => [p[0], p[1]] as [number, number]); const Dr = s.dir.slice(); const a = s.act;
  if (d) { const [dx, dy] = SW_DIR[d]; const [x, y] = P[a]; if (swFree(s, P, x + dx, y + dy, true)) P[a] = [x + dx, y + dy]; }
  s.kinds.forEach((k, i) => {
    if (i === a) return; const [x, y] = P[i];
    if (k === 'F' && d) { const [dx, dy] = SW_DIR[d]; if (swFree(s, P, x + dx, y + dy, false)) P[i] = [x + dx, y + dy]; }
    else if (k === 'R') { if (swFree(s, P, x + 1, y, false)) P[i] = [x + 1, y]; }
    else if (k === 'K' || k === 'Q') { if (swFree(s, P, x + Dr[i], y, false)) P[i] = [x + Dr[i], y]; else Dr[i] = -Dr[i]; }
  });
  const ns = { ...s, pos: P, dir: Dr };
  const dead = P.some(([x, y]) => s.grid[y][x] === 'L');
  const won = !dead && s.grid[P[a][1]][P[a][0]] === 'G';
  return { s: ns, dead, won };
}
const SW_LOOK: Record<SwKind, { c: string; ic: string; n: string }> = {
  S: { c: '#FF8FB1', ic: '', n: 'stays' }, R: { c: '#4DABF7', ic: '→', n: 'runs right' }, K: { c: '#FFA94D', ic: '↔', n: 'bounces' }, Q: { c: '#FFA94D', ic: '↔', n: 'bounces' }, F: { c: '#51CF66', ic: '⧉', n: 'copies you' },
};
function SwapSquad({ hooks }: { hooks: Hooks }) {
  const [lvl, setLvl] = useState(() => Math.min(store.get<number>('swap.level', 0), SW_LEVELS.length - 1));
  const [st, setSt] = useState<SwState>(() => swLoad(SW_LEVELS[lvl]));
  const [q, setQ] = useState<Q | null>(() => hooks.ask()); const [moves, setMoves] = useState(0); const [oops, setOops] = useState(0); const [deaths, setDeaths] = useState(0);
  const [score, setScore] = useState(0); const [msg, setMsg] = useState(''); const [won, setWon] = useState(false); const [dead, setDead] = useState(false); const [stats, setStats] = useState({ c: 0, a: 0 });
  const L = SW_LEVELS[lvl]; const touch = useRef<[number, number] | null>(null);
  const reset = (n = lvl) => { setSt(swLoad(SW_LEVELS[n])); setMoves(0); setWon(false); setDead(false); setMsg(''); };
  useEffect(() => { reset(lvl); store.set('swap.level', lvl); }, [lvl]); // eslint-disable-line react-hooks/exhaustive-deps
  const busy = !!q || won || dead || lvl >= SW_LEVELS.length;
  const act = (d: string) => {
    if (busy) return;
    if (d === 'swap') { if (st.kinds.length < 2) return; setSt({ ...st, act: (st.act + 1) % st.kinds.length }); sfx.flip(); return; }
    const r = swStep(st, d === 'wait' ? '' : d); setSt(r.s); setMoves(m => m + 1);
    if (r.dead) { setDead(true); setDeaths(x => x + 1); setOops(x => x + 1); sfx.bad(); setMsg('🔥 Oops! A friend touched the lava.'); setTimeout(() => reset(), 1100); return; }
    sfx.tick();
    if (r.won) {
      const pts = Math.max(50, 300 - moves * 8 - oops * 20); setScore(x => x + pts); setWon(true); sfx.win(); say('Great job!'); setMsg(`⭐ Level ${lvl + 1} clear! +${pts}`);
      setTimeout(() => { setOops(0); if (lvl + 1 >= SW_LEVELS.length) { setMsg('🏆 You finished every level!'); store.set('swap.level', 0); } else { setLvl(lvl + 1); setQ(hooks.ask()); } }, 1500);
    }
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      const k = e.key.toLowerCase(); const m: Record<string, string> = { arrowup: 'U', w: 'U', arrowdown: 'D', s: 'D', arrowleft: 'L', a: 'L', arrowright: 'R', d: 'R', ' ': 'swap', x: 'wait', '.': 'wait' };
      if (k === 'r') { reset(); return; } if (m[k]) { e.preventDefault(); act(m[k]); }
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });
  const gateDone = (ok: boolean) => { hooks.record(q.word, ok); setStats(s => ({ c: s.c + (ok ? 1 : 0), a: s.a + 1 })); if (ok) setQ(null); else setQ(hooks.ask()); };
  const W = st.grid[0].length; const open = swOpen(st, st.pos);
  const cell = (x: number, y: number) => { const c = st.grid[y][x]; if (c === '#') return 'w'; if (c === 'L') return 'l'; if (c === 'G') return 'g'; if (c === 'o') return 'o'; if (SW_SW[c]) return 'b b' + c; if ('xyz'.includes(c)) return 'door d' + c + (open.has(c) ? ' open' : ''); return 'f'; };
  const finished = lvl + 1 >= SW_LEVELS.length && won;
  return (
    <div className="fz-game fz-swap">
      <div className="fz-hud"><span>Level {lvl + 1}/{SW_LEVELS.length}</span><span>⭐ {score}</span><span>👣 {moves}</span><span>💥 {deaths}</span></div>
      <p className="u-center"><b>{L.name}</b> · {L.tip} <span lang="ja" className="u-small"><br />{L.ja}</span></p>
      <div className="fz-swplay">
        <div className="fz-swmain">
      <div className="fz-swboard" style={{ gridTemplateColumns: `repeat(${W}, 1fr)`, gridTemplateRows: `repeat(${st.grid.length}, 1fr)`, aspectRatio: `${W} / ${st.grid.length}` }}
        onTouchStart={e => { const t = e.touches[0]; touch.current = [t.clientX, t.clientY]; }}
        onTouchEnd={e => { const s0 = touch.current; touch.current = null; if (!s0) return; const t = e.changedTouches[0]; const dx = t.clientX - s0[0], dy = t.clientY - s0[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }}
        role="grid" aria-label="Puzzle board">
        {st.grid.map((row, y) => row.split('').map((_, x) => <div key={x + ',' + y} className={'fz-swc ' + cell(x, y)}>{st.grid[y][x] === 'G' ? '⭐' : SW_SW[st.grid[y][x]] ? '●' : ''}</div>))}
        {st.pos.map(([x, y], i) => { const k = st.kinds[i]; const lk = SW_LOOK[k]; return (
          <button key={'p' + i} className={'fz-swp' + (i === st.act ? ' me' : '')} style={{ left: (x / W * 100) + '%', top: (y / st.grid.length * 100) + '%', width: (100 / W) + '%', height: (100 / st.grid.length) + '%', '--c': lk.c } as any}
            onClick={() => { if (!busy && i !== st.act) { setSt({ ...st, act: i }); sfx.flip(); } }} aria-label={(i === st.act ? 'You: ' : 'Friend: ') + lk.n}>
            <span className="fz-swbody"><i className="e1" /><i className="e2" /><u className="fz-swsmile" /></span>{i === st.act && <span className="fz-swme">👑</span>}
          </button>); })}
      </div>
      {msg && <p className="fz-msg">{msg}</p>}
        </div>
        <div className="fz-swside">
      <div className="fz-swpad">
        <span /><button className="u-btn" onClick={() => act('U')} aria-label="Up">⬆️</button><span />
        <button className="u-btn" onClick={() => act('L')} aria-label="Left">⬅️</button><button className="u-btn" onClick={() => act('wait')} aria-label="Wait one step">⏳</button><button className="u-btn" onClick={() => act('R')} aria-label="Right">➡️</button>
        <span /><button className="u-btn" onClick={() => act('D')} aria-label="Down">⬇️</button><span />
      </div>
      <div className="u-row">
        <button className="u-btn u-main" disabled={busy || st.kinds.length < 2} onClick={() => act('swap')}>🔄 Swap</button>
        <button className="u-btn" onClick={() => reset()}>↺ Reset</button>
        {(deaths >= 3 || oops >= 3) && !finished && <button className="u-btn" onClick={() => { setOops(0); if (lvl + 1 < SW_LEVELS.length) { setLvl(lvl + 1); setQ(hooks.ask()); } }}>⏭ Skip level</button>}
        <button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button>
      </div>
        </div>
      </div>
      <div className="fz-swhelp u-small">
        <p>Move: arrows, WASD or swipe · 🔄 Swap: Space, or tap a friend · ⏳ Wait one step: X · Reset: R</p>
        <p lang="ja">矢印かスワイプで動く・🔄で交代・⏳で1歩まつ</p>
      </div>
      <ul className="fz-swlegend" aria-label="What the colours mean">
        <li><i style={{ background: '#FF8FB1' }} />stays</li>
        <li><i style={{ background: '#4DABF7' }} />runs right</li>
        <li><i style={{ background: '#FFA94D' }} />bounces</li>
        <li><i style={{ background: '#51CF66' }} />copies you</li>
        <li><i className="sq" style={{ background: '#D0EBFF', borderColor: '#74C0FC' }} />glass wall</li>
        <li><i className="sq" style={{ background: '#FF6B6B' }} />lava</li>
        <li><i className="sq" style={{ background: '#FFD43B' }} />button &amp; door</li>
      </ul>
      <p className="u-small fz-swcredit">Inspired by <i>Swap</i> by Noah Moroze &amp; Michael Yang (2013).</p>
      {q && <Gate q={q} title={`🔄 Answer to unlock level ${lvl + 1}!`} ja={`問題に答えるとレベル${lvl + 1}が開くよ！`} onDone={gateDone} />}
    </div>
  );
}

/* =====================================================================
   ✨ Firefly Maze — inspired by “Lost Beneath The Surface” (Ludum Dare 29, gamedolphin).
   Our own code and drawings (the original is GPL, so nothing is copied).
   You are a firefly lost in the dark. Only a small circle around you is lit. Shadows wander the maze:
   touching one costs a heart, unless you wear a 🪖 helmet (it breaks and the shadow runs away).
   Find the glowing exit. Every maze is new and a little bigger. Answer a question to unlock each maze.
   ===================================================================== */
type FfPt = [number, number];
/** perfect maze (every floor tile reachable, exactly one path between two tiles). cw×ch cells → (2cw+1)×(2ch+1) tiles, true = wall */
export function ffMaze(cw: number, ch: number, rnd: () => number = Math.random): boolean[][] {
  const W = cw * 2 + 1, H = ch * 2 + 1; const g: boolean[][] = Array.from({ length: H }, () => Array(W).fill(true));
  const seen = Array.from({ length: ch }, () => Array(cw).fill(false)); const st: FfPt[] = [[0, 0]]; seen[0][0] = true; g[1][1] = false;
  while (st.length) {
    const [x, y] = st[st.length - 1];
    const nb = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as FfPt[]).map(([dx, dy]) => [x + dx, y + dy] as FfPt).filter(([a, b]) => a >= 0 && b >= 0 && a < cw && b < ch && !seen[b][a]);
    if (!nb.length) { st.pop(); continue; }
    const [nx, ny] = nb[Math.floor(rnd() * nb.length)]; seen[ny][nx] = true;
    g[y * 2 + 1 + (ny - y)][x * 2 + 1 + (nx - x)] = false; g[ny * 2 + 1][nx * 2 + 1] = false; st.push([nx, ny]);
  }
  /* a few extra openings so shadows can be dodged (loops), never on the outer wall */
  const extra = Math.floor(cw * ch / 8);
  for (let k = 0, tries = 0; k < extra && tries < 500; tries++) {
    const x = 1 + Math.floor(rnd() * (W - 2)), y = 1 + Math.floor(rnd() * (H - 2));
    if (!g[y][x]) continue;
    if ((x % 2 === 0 && y % 2 === 1 && !g[y][x - 1] && !g[y][x + 1]) || (x % 2 === 1 && y % 2 === 0 && !g[y - 1][x] && !g[y + 1][x])) { g[y][x] = false; k++; }
  }
  return g;
}
/** BFS distances from p over floor tiles */
export function ffDist(g: boolean[][], p: FfPt): number[][] {
  const H = g.length, W = g[0].length; const d = Array.from({ length: H }, () => Array(W).fill(-1)); const q: FfPt[] = [p]; d[p[1]][p[0]] = 0;
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (!g[b][a] && d[b][a] < 0) { d[b][a] = d[y][x] + 1; q.push([a, b]); } } }
  return d;
}
type FfLevel = { g: boolean[][]; start: FfPt; exit: FfPt; helmets: FfPt[]; shadows: { p: FfPt; last: FfPt }[] };
export function ffLevel(n: number, rnd: () => number = Math.random): FfLevel {
  const cw = Math.min(5 + n, 13), ch = Math.min(4 + n, 11); const g = ffMaze(cw, ch, rnd);
  const start: FfPt = [1, 1], exit: FfPt = [cw * 2 - 1, ch * 2 - 1]; const d = ffDist(g, start);
  const floor: FfPt[] = []; g.forEach((r, y) => r.forEach((w, x) => { if (!w && !(x === 1 && y === 1) && !(x === exit[0] && y === exit[1])) floor.push([x, y]); }));
  const pick = (ok: (p: FfPt) => boolean) => { const c = floor.filter(ok); return c.length ? c.splice(Math.floor(rnd() * c.length), 1)[0] : null; };
  const used = new Set<string>(); const key = (p: FfPt) => p[0] + ',' + p[1];
  const helmets: FfPt[] = []; for (let i = 0; i < 1 + Math.floor(n / 2); i++) { const p = pick(q => !used.has(key(q)) && d[q[1]][q[0]] >= 3); if (p) { helmets.push(p); used.add(key(p)); } }
  const shadows: { p: FfPt; last: FfPt }[] = []; for (let i = 0; i < Math.min(1 + n, 7); i++) { const p = pick(q => !used.has(key(q)) && d[q[1]][q[0]] >= 7); if (p) { shadows.push({ p, last: p }); used.add(key(p)); } }
  return { g, start, exit, helmets, shadows };
}
/** one shadow step: wander (never straight back unless stuck); chase when close */
export function ffShadowStep(g: boolean[][], s: { p: FfPt; last: FfPt }, me: FfPt, distMe: number[][], rnd: () => number = Math.random) {
  const [x, y] = s.p; const nb = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as FfPt[]).map(([dx, dy]) => [x + dx, y + dy] as FfPt).filter(([a, b]) => !g[b][a]);
  if (!nb.length) return;
  const close = distMe[y][x] >= 0 && distMe[y][x] <= 4;
  let next: FfPt;
  if (close && rnd() < 0.55) next = nb.reduce((a, b) => (distMe[b[1]][b[0]] < distMe[a[1]][a[0]] ? b : a));
  else { const fwd = nb.filter(([a, b]) => !(a === s.last[0] && b === s.last[1])); next = (fwd.length ? fwd : nb)[Math.floor(rnd() * (fwd.length ? fwd.length : nb.length))]; }
  s.last = s.p; s.p = next; void me;
}
/** tile size so the whole maze AND its buttons fit on the screen (no scrolling to reach the controls) */
function ffFit(box: HTMLElement, W: number, H: number): number {
  const play = box.parentElement as HTMLElement | null; const side = play ? play.querySelector('.fz-ffside') as HTMLElement | null : null;
  const pcs = play ? getComputedStyle(play) : null; const row = !!pcs && pcs.display === 'flex' && pcs.flexDirection === 'row';
  const zone = box.closest('.fz-zone') as HTMLElement | null; const fixed = !!zone && getComputedStyle(zone).position === 'fixed';
  const top = box.getBoundingClientRect().top + (fixed && zone ? zone.scrollTop : window.scrollY);
  const availW = row && play ? play.clientWidth - (side ? side.offsetWidth : 0) - 24 : box.clientWidth;
  const availH = window.innerHeight - top - (row ? 18 : (side ? side.offsetHeight : 0) + 22);
  const t = Math.floor(Math.min((availW - 10) / W, (Math.max(availH, 200) - 10) / H, 56));
  return Math.max(10, t);
}
function FireflyMaze({ hooks }: { hooks: Hooks }) {
  const [lvl, setLvl] = useState(0); const [L, setL] = useState<FfLevel>(() => ffLevel(0));
  const [q, setQ] = useState<Q | null>(() => hooks.ask()); const [hearts, setHearts] = useState(3); const [helm, setHelm] = useState(0);
  const [score, setScore] = useState(0); const [msg, setMsg] = useState(''); const [over, setOver] = useState(false); const [stats, setStats] = useState({ c: 0, a: 0 });
  const cv = useRef<HTMLCanvasElement | null>(null); const wrap = useRef<HTMLDivElement | null>(null);
  const S = useRef({ me: [1, 1] as FfPt, draw: [1, 1] as [number, number], L: L, helm: 0, hearts: 3, busy: true, hurt: 0, t0: Date.now(), won: false });
  const touch = useRef<FfPt | null>(null); const fitT = useRef(0); const fitN = useRef(0);
  useEffect(() => { const f = () => { fitT.current = 0; }; window.addEventListener('resize', f); document.addEventListener('fullscreenchange', f); return () => { window.removeEventListener('resize', f); document.removeEventListener('fullscreenchange', f); }; }, []);
  useEffect(() => { S.current.L = L; S.current.me = [L.start[0], L.start[1]]; S.current.draw = [L.start[0], L.start[1]]; S.current.won = false; S.current.t0 = Date.now(); }, [L]);
  useEffect(() => { S.current.busy = !!q || over; }, [q, over]);
  const say2 = (m: string) => { setMsg(m); };
  const hit = (si: number) => {
    const s = S.current; const sh = s.L.shadows[si];
    if (s.helm > 0) {
      s.helm--; setHelm(s.helm); sfx.flip(); say2('🪖 Your helmet saved you! The shadow ran away.');
      const d = ffDist(s.L.g, s.me); const far: FfPt[] = []; d.forEach((r, y) => r.forEach((v, x) => { if (v >= 8) far.push([x, y]); }));
      if (far.length) { const f = far[Math.floor(Math.random() * far.length)]; sh.p = f; sh.last = f; }
    } else {
      s.hearts--; setHearts(s.hearts); s.hurt = Date.now(); sfx.bad(); s.me = [s.L.start[0], s.L.start[1]]; s.draw = [s.L.start[0], s.L.start[1]];
      if (s.hearts <= 0) { setOver(true); say2('💤 Out of hearts! Great try.'); } else say2('👻 A shadow caught you! Back to the start.');
    }
  };
  const check = () => { const s = S.current; s.L.shadows.forEach((sh, i) => { if (sh.p[0] === s.me[0] && sh.p[1] === s.me[1]) hit(i); }); };
  const move = (dx: number, dy: number) => {
    const s = S.current; if (s.busy || s.won) return; const nx = s.me[0] + dx, ny = s.me[1] + dy; if (s.L.g[ny][nx]) return;
    s.me = [nx, ny]; sfx.tick();
    const hi = s.L.helmets.findIndex(h => h[0] === nx && h[1] === ny); if (hi >= 0) { s.L.helmets.splice(hi, 1); s.helm++; setHelm(s.helm); sfx.coin(); say2('🪖 You found a helmet!'); }
    check();
    if (nx === s.L.exit[0] && ny === s.L.exit[1] && !s.won) {
      s.won = true; const secs = Math.round((Date.now() - s.t0) / 1000); const pts = 150 + lvl * 50 + Math.max(0, 120 - secs * 2);
      setScore(x => x + pts); sfx.win(); say('You found the way out!'); say2(`🌟 Way out! +${pts}`);
      setTimeout(() => { setLvl(n => n + 1); setL(ffLevel(lvl + 1)); setMsg(''); setQ(hooks.ask()); }, 1400);
    }
  };
  /* shadows move on a timer; drawing runs every frame (canvas = cheap) */
  useEffect(() => {
    let raf = 0; let alive = true;
    const tick = setInterval(() => { const s = S.current; if (s.busy || s.won || document.hidden) return; const d = ffDist(s.L.g, s.me); s.L.shadows.forEach(sh => ffShadowStep(s.L.g, sh, s.me, d)); check(); }, Math.max(330, 620 - lvl * 35));
    let last = 0; let mz: HTMLCanvasElement | null = null; let mzKey = '';
    const draw = (ts: number) => {
      if (!alive) return; raf = requestAnimationFrame(draw);
      if (ts - last < 32) return; last = ts; // ~30 frames a second is plenty and saves battery
      const c = cv.current, box = wrap.current; if (!c || !box) return; const s = S.current; const g = s.L.g; const H = g.length, W = g[0].length;
      if (!fitT.current || ++fitN.current % 15 === 0) fitT.current = ffFit(box, W, H); const t = fitT.current; const cw = t * W, ch = t * H; const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== cw * dpr || c.height !== ch * dpr) { c.width = cw * dpr; c.height = ch * dpr; c.style.width = cw + 'px'; c.style.height = ch + 'px'; }
      const x = c.getContext('2d'); if (!x) return; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* the maze itself never changes during a level: draw it once into a hidden canvas */
      const key = cw + 'x' + ch + ':' + dpr + ':' + lvl + ':' + W;
      if (!mz || mzKey !== key) {
        mz = document.createElement('canvas'); mz.width = cw * dpr; mz.height = ch * dpr; mzKey = key; const m = mz.getContext('2d')!; m.setTransform(dpr, 0, 0, dpr, 0, 0);
        m.fillStyle = '#5C56A0'; m.fillRect(0, 0, cw, ch);
        for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (g[yy][xx]) { m.fillStyle = '#1E1B3B'; m.fillRect(xx * t, yy * t, t, t); m.fillStyle = '#3A3470'; m.fillRect(xx * t, yy * t, t, Math.max(2, t * 0.16)); }
      }
      s.draw[0] += (s.me[0] - s.draw[0]) * 0.5; s.draw[1] += (s.me[1] - s.draw[1]) * 0.5;
      const now = Date.now(); const px = (s.draw[0] + 0.5) * t, py = (s.draw[1] + 0.5) * t;
      x.drawImage(mz, 0, 0, cw, ch);
      const ex = (s.L.exit[0] + 0.5) * t, ey = (s.L.exit[1] + 0.5) * t;
      x.fillStyle = '#FFE066'; x.beginPath(); x.arc(ex, ey, t * 0.36, 0, 7); x.fill(); x.fillStyle = '#1B1A33'; x.font = `${Math.floor(t * 0.55)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🚪', ex, ey + 1);
      s.L.helmets.forEach(([hx, hy]) => { x.font = `${Math.floor(t * 0.7)}px sans-serif`; x.fillText('🪖', (hx + 0.5) * t, (hy + 0.5) * t + 1); });
      s.L.shadows.forEach(sh => { const sx = (sh.p[0] + 0.5) * t, sy = (sh.p[1] + 0.5) * t; const wob = Math.sin(now / 180 + sh.p[0]) * t * 0.04;
        x.fillStyle = '#0B0A18'; x.beginPath(); x.arc(sx, sy - t * 0.05 + wob, t * 0.38, Math.PI, 0); x.lineTo(sx + t * 0.38, sy + t * 0.34); for (let k = 0; k < 4; k++) x.lineTo(sx + t * (0.38 - 0.19 * (k + 0.5)), sy + t * (k % 2 ? 0.34 : 0.22)); x.lineTo(sx - t * 0.38, sy + t * 0.34); x.closePath(); x.fill(); });
      /* darkness with a hole of light around the firefly */
      const R = t * (2.7 + 0.25 * Math.sin(now / 400));
      const grd = x.createRadialGradient(px, py, R * 0.45, px, py, R); grd.addColorStop(0, 'rgba(6,5,16,0)'); grd.addColorStop(1, 'rgba(6,5,16,0.97)');
      x.fillStyle = grd; x.fillRect(px - R, py - R, R * 2, R * 2);
      x.save(); x.beginPath(); x.rect(0, 0, cw, ch); x.moveTo(px + R, py); x.arc(px, py, R, 0, Math.PI * 2, true); x.closePath(); x.fillStyle = 'rgba(6,5,16,0.97)'; x.fill('evenodd'); x.restore();
      /* things that glow through the dark: exit beacon, shadow eyes */
      const pulse = 0.45 + 0.35 * Math.sin(now / 300); const eg = x.createRadialGradient(ex, ey, 0, ex, ey, t * 1.3); eg.addColorStop(0, `rgba(255,224,102,${pulse})`); eg.addColorStop(1, 'rgba(255,224,102,0)'); x.fillStyle = eg; x.fillRect(ex - t * 1.3, ey - t * 1.3, t * 2.6, t * 2.6);
      s.L.shadows.forEach(sh => { const sx = (sh.p[0] + 0.5) * t, sy = (sh.p[1] + 0.5) * t; x.fillStyle = 'rgba(255,90,120,0.9)'; [-1, 1].forEach(k => { x.beginPath(); x.arc(sx + k * t * 0.13, sy - t * 0.08, t * 0.065, 0, 7); x.fill(); }); });
      /* the firefly */
      const hurt = now - s.hurt < 600; const glow = x.createRadialGradient(px, py, 0, px, py, t * 0.9); glow.addColorStop(0, hurt ? 'rgba(255,120,120,.9)' : 'rgba(255,245,160,.95)'); glow.addColorStop(1, 'rgba(255,245,160,0)');
      x.fillStyle = glow; x.fillRect(px - t, py - t, t * 2, t * 2);
      const flap = Math.sin(now / 60) * 0.25; x.fillStyle = 'rgba(220,240,255,.85)';
      x.beginPath(); x.ellipse(px - t * 0.14, py - t * 0.12, t * 0.13, t * 0.2, -0.6 - flap, 0, 7); x.fill(); x.beginPath(); x.ellipse(px + t * 0.14, py - t * 0.12, t * 0.13, t * 0.2, 0.6 + flap, 0, 7); x.fill();
      x.fillStyle = '#5C4033'; x.beginPath(); x.ellipse(px, py - t * 0.02, t * 0.1, t * 0.15, 0, 0, 7); x.fill();
      x.fillStyle = '#FFF176'; x.beginPath(); x.arc(px, py + t * 0.14, t * 0.12, 0, 7); x.fill();
      if (s.helm > 0) { x.font = `${Math.floor(t * 0.38)}px sans-serif`; x.fillText('🪖', px, py - t * 0.3); }
    };
    raf = requestAnimationFrame(draw);
    return () => { alive = false; cancelAnimationFrame(raf); clearInterval(tick); };
  }, [lvl]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const f = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      const m: Record<string, FfPt> = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
      const k = m[e.key.toLowerCase()]; if (k) { e.preventDefault(); move(k[0], k[1]); } };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });
  const gateDone = (ok: boolean) => { hooks.record(q!.word, ok); setStats(s => ({ c: s.c + (ok ? 1 : 0), a: s.a + 1 })); if (ok) { setQ(null); S.current.t0 = Date.now(); } else setQ(hooks.ask()); };
  const restart = () => { S.current.hearts = 3; S.current.helm = 0; setHearts(3); setHelm(0); setOver(false); setMsg(''); setLvl(0); setL(ffLevel(0)); setScore(0); setQ(hooks.ask()); };
  return (
    <div className="fz-game fz-firefly">
      <div className="fz-hud"><span>Maze {lvl + 1}</span><span>⭐ {score}</span><span>{'❤️'.repeat(Math.max(0, hearts))}{'🖤'.repeat(Math.max(0, 3 - hearts))}</span><span>🪖 {helm}</span></div>
      <p className="u-center fz-ffhint">Find the glowing <b>🚪 way out</b>. Shadows 👻 take a heart, unless you wear a 🪖 helmet. <span lang="ja" className="u-small"><br />光る🚪をさがそう。かげにさわるとハートがへる（🪖があれば大丈夫）。</span></p>
      <div className="fz-ffplay">
        <div className="fz-ffwrap" ref={wrap}
          onTouchStart={e => { const t = e.touches[0]; touch.current = [t.clientX, t.clientY]; }}
          onTouchEnd={e => { const s0 = touch.current; touch.current = null; if (!s0) return; const t = e.changedTouches[0]; const dx = t.clientX - s0[0], dy = t.clientY - s0[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return; if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0); else move(0, dy > 0 ? 1 : -1); }}>
          <canvas ref={cv} className="fz-ffcanvas" aria-label="Dark maze" />
          {msg && <p className="fz-msg fz-ffmsg" aria-live="polite">{msg}</p>}
        </div>
        <div className="fz-ffside">
          {over ? <div className="u-row"><button className="u-btn u-main" onClick={restart}>🔁 Play again</button><button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button></div> : <>
            <div className="fz-swpad">
              <span /><button className="u-btn" onClick={() => move(0, -1)} aria-label="Up">⬆️</button><span />
              <button className="u-btn" onClick={() => move(-1, 0)} aria-label="Left">⬅️</button><span /><button className="u-btn" onClick={() => move(1, 0)} aria-label="Right">➡️</button>
              <span /><button className="u-btn" onClick={() => move(0, 1)} aria-label="Down">⬇️</button><span />
            </div>
            <div className="u-row"><button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button></div></>}
        </div>
      </div>
      <p className="u-small fz-swcredit">Move: arrows, WASD, swipe or the buttons · 矢印・スワイプで動く<br />Inspired by <i>Lost Beneath The Surface</i> (Ludum Dare 29, gamedolphin).</p>
      {q && !over && <Gate q={q} title={`✨ Answer to light up maze ${lvl + 1}!`} ja={`問題に答えるとめいろ${lvl + 1}が光るよ！`} onDone={gateDone} />}
    </div>
  );
}

export const FUN_GAMES: Record<string, { name: string; emoji: string; desc: string; C: (p: { hooks: Hooks }) => any }> = {
  livingart: { name: "Tsunagi's Living Art Gallery", emoji: '🎨', desc: '🆕 31 pictures that move (a comet, honey, a water dragon, a sunflower…). Look & Say: choose 2 words and say “It’s shiny and round.” What is it?: a picture opens slowly; guess its name early for ⭐⭐⭐.', C: LivingArtFZ },
  puzzledojo: { name: "Tsunagi's Puzzle Dojo", emoji: '🥷', desc: '🆕 16 brain puzzles in one dojo: Detective Grid (English clues!), Sea Battle (“B-4!”), Island Bridges, Picture Sudoku, Lantern Flip, Word Slide, Picture Logic and more. Earn stars and belts (white → black)! A hint costs one English question.', C: PuzzleDojoFZ },
  radar: { name: 'Blunder Radar', emoji: '🛡️', desc: '🆕 Play Chess: Train Your Blunder Radar! Review YOUR chess.com / Lichess game and check threats before every move.', C: BlunderRadarFZ },
  ukiyoe: { name: 'Ukiyo-e Express', emoji: '🚂', desc: '🆕 Ride a clay train through ukiyo-e Japan (Red Fuji, a rainy bridge, cherry blossoms, a snow village, Mt. Tsukuba). Give every traveller the right English ticket! Uses your grade or unit words.', C: UkiyoeFZ },
  claymuseum: { name: 'Night at the Clay Museum', emoji: '🖼️', desc: '🆕 A clay raccoon stole a piece of every famous painting! Listen (“It’s under the bench.”), find the right sack and put the piece back so the painting comes alive.', C: ClayMuseumFZ },
  clayk: { name: 'Clay Kitchen: Order Up!', emoji: '🍔', desc: '🆕 A stop-motion clay diner! Pinch clay food from jars onto the tray, ring the bell, and serve hungry clay customers across 5 levels.', C: ClayKitchenFZ },
  sentmachine: { name: 'Sentence Machine Workshop', emoji: '🔧', desc: '🆕 Little clay machines are made of sentences! Pull the parts off, snap them back in the right order, try a spare part, then pull the lever and off it goes.', C: SentMachineFZ },
  txrush: { name: 'Tsukuba Express Rush', emoji: '🚆', desc: '🆕 Read a word out loud and the train switches to that track! Hard words = ⚡ NITRO. Ride from Tsukuba to Akihabara before the timetable train.', C: TxRushFZ },
  moonlight: { name: 'Moonlight Encore', emoji: '🎸', desc: '🆕 A musical journey through a moonlit sky garden! Cosmic creatures sing a line; play your crystal guitar on the BIG (stressed) beats to open the path to the Melody Castle.', C: MoonlightFZ },
  fireflies: { name: 'Firefly Rice Fields', emoji: '🌾', desc: '🆕 Summer night in the rice fields. Listen: light or right? boat or vote? Catch the firefly with the word you hear!', C: FirefliesFZ },
  taikotrain: { name: 'Taiko Festival Train', emoji: '🥁', desc: '🆕 Words that join ride together! Hit the taiko drum when two words link (Check‿it‿out!), and leave them apart when they don\'t.', C: TaikoTrainFZ },
  surf: { name: 'Sound Wave Surf', emoji: '🌊', desc: '🆕 Surf the sentence! Big waves are the STRESSED syllables: tap on their crest, glide over the small ones. I WANT to GO to ky-O-to!', C: SurfFZ },
  foodstall: { name: "Tsunagi's Wobbly Food Stall", emoji: '🏮', desc: '🆕 Festival food stall! The ninja animals order: "I\'d like two takoyaki, please." Drag the food onto the wobbly tray, but not too much!', C: FoodStallFZ },
  snowball: { name: 'Snowball Sentence', emoji: '❄️', desc: '🆕 Roll a snowball over the word chunks in the right order. Every finished sentence becomes a snowman!', C: SnowballFZ },
  paperboat: { name: 'Paper Boat River', emoji: '⛵', desc: '🆕 A night river near Mt. Tsukuba. Swipe the water to steer a paper boat: Turn left! Go straight! Go under the bridge!', C: PaperBoatFZ },
  windowtown: { name: 'Window Town', emoji: '🪟', desc: '🆕 A snowy night street. Each window shows a shadow: What is he doing? Guess, then the screen slides open!', C: WindowTownFZ },
  monkey: { name: 'Monkey Escape', emoji: '🐵', desc: '🆕 3-level Mt. Tsukuba jungle run! Vine swings, Banana Shields, Slow-Time Vines & Kong-Dōji Boss Chase!', C: MonkeyFZ },
  catapult: { name: 'Catapult Critters', emoji: '🐦', desc: 'Answer, then fling birds at the block towers!', C: Catapult },
  slicer: { name: 'Word Slicer', emoji: '🍉', desc: 'Swipe the fruit with the right answer. Avoid 💣!', C: Slicer },
  checkmate: { name: 'Checkmate Quest', emoji: '♟️', desc: 'A 3D chess board! Answer to unlock each mate-in-one puzzle. Drag to turn the board.', C: Chess3D },
  wave: { name: 'Wave Rider', emoji: '🌊', desc: 'Hold to rise, let go to fall. Fly through the right answer!', C: Wave },
  skyfour: { name: 'Sky Four', emoji: '🛩️', desc: 'Answer to drop a checker. Four in a row wins!', C: SkyFour },
  reels: { name: 'Lucky Reels', emoji: '🎰', desc: 'Bet, spin, then answer to collect your coins!', C: Reels },
  turtles: { name: 'Turtle Dash', emoji: '🐢', desc: 'Tap the turtle with the right answer before it reaches the beach!', C: Turtles },
  lily: { name: 'Lily Leap', emoji: '🐸', desc: 'Hop on the lily pad with the right answer. Cross the river!', C: LilyLeap },
  swapsquad: { name: 'Swap Squad', emoji: '🔄', desc: 'Puzzle! Swap between friends to reach the star. Answer to unlock each level.', C: SwapSquad },
  firefly: { name: 'Firefly Maze', emoji: '✨', desc: 'Lost in the dark! Find the way out. Helmets keep you safe from shadows.', C: FireflyMaze },
  paint: { name: 'Paint Splat', emoji: '🎨', desc: 'Paint the board pink before the robots do! ❓ = paint bombs.', C: PaintSplat },
  snowfort: { name: 'Snowball Fort', emoji: '❄️', desc: 'Tap the snowmen fast. Don’t hit the penguin! Answer to make snowballs.', C: SnowballFort },
  blockquest: { name: 'Block Quest', emoji: '🧱', desc: 'Dig, build and climb! Reach the star or find the gems.', C: BlockQuest },
  keygrab: { name: 'Keyword Grab', emoji: '🔑', desc: 'Tsunagi reads words. Hear the KEYWORD? Grab the eraser first!', C: KeyGrabFZ },
};

registerFunGames(FUN_GAMES);
const FUN_JA: Record<string, string> = { livingart: 'ツナギのうごく美術館！すい星・はちみつ・水のりゅうなど31のうごく絵。2つのことばをえらんで「It’s shiny and round.」と言おう。少しずつ見える絵の名前も当てよう！', puzzledojo: 'ツナギのパズル道場！名たんていグリッド（英語のヒント）・シーバトル・アイランドブリッジ・ピクチャー数独・ちょうちん・スライドなど16のパズル。星を集めて帯を白から黒へ！ヒントは英語の問題に答えるともらえるよ。', ukiyoe: 'ねんどの汽車で浮世絵の旅！お客さんが見せる絵や日本語に合う英語のきっぷをわたそう。学年・単元のことばで遊べるよ。', claymuseum: '夜のねんど美術館。アライグマがかくした絵のピースを「under the bench」などのヒントで見つけて、名画を生き返らせよう！', clayk: 'ねんどのレストラン！お客さんの注文を英語で聞いて、びんから食べ物をつまんでトレーにのせよう。ベルを鳴らして「Order up!」。数・ねだん・耳だけモードの5レベル！', sentmachine: 'ねんど工房のマシンは英語の文でできているよ。部品を引っぱってはずし、正しい順番にもどそう。ほかの部品と交換して、レバーを引いたら出発！', txrush: '看板の英語を声に出して読むと、電車がその線路に切りかわるよ！むずかしい単語はニトロでスピードアップ。つくばから秋葉原まで、時刻表の電車より早く着こう！', moonlight: '月夜の空の庭を旅する音楽アドベンチャー！ふしぎな生きものが英語を歌うよ。強く言う音（大きな丸）でギターを鳴らして、道をひらこう。最後はメロディのお城でコンサート！', fireflies: '夏の夜の田んぼ。「light」？「right」？聞こえた単語のホタルをつかまえよう。L/R、B/V、S/TH など日本人が苦手な音を耳で覚えよう！', taikotrain: 'お祭りの汽車！単語が車両になってやってくるよ。音がつながる所（Check it out → チェキラウ）で太鼓をドン！つながらない所はそのまま。', surf: '文が波になるよ！強く言う音節は大きな波。まず聞いて、大きな波のてっぺんでタップ。英語の強弱リズムを体で覚えよう。', foodstall: 'お祭りの屋台！忍者どうぶつの注文「I\'d like two takoyaki, please.」を聞いて、食べ物をぐらぐらトレーにのせよう。のせすぎると落ちちゃう！', snowball: '雪だまをころがして、英語のチャンクを正しい順番に集めよう。文ができたら雪だるまに！', paperboat: '夜の川で紙の船をうごかそう。水をスワイプして流れを作るよ。「Turn left.」「Go straight.」「Go under the bridge.」英語の道あんないを聞いて、その通りに！', windowtown: '雪の夜の町。まどにかげが見えるよ。「What is he doing?」当てたら、しょうじが開く！', radar: '自分のチェスの対局をふりかえろう。指す前にチェック・駒取り・狙い・守られていない駒を確認！', monkey: '3レベルの筑波山ジャングル脱出！ツルでスイング、バナナシールド、ボスチェイス！', catapult: '問題に答えて、鳥を飛ばしてブロックをたおそう！', slicer: '正しい答えのフルーツを切ろう。ばくだんはダメ！', checkmate: '問題に答えると、1手詰めのチェスパズルが開くよ。', wave: 'おすと上、はなすと下。正しい答えの門を通ろう！', skyfour: '正解するとコマを落とせる。4つ並べたら勝ち！', reels: 'スピンして、正解でコインゲット！', turtles: '正しい答えのカメを浜に着く前にタップ！', lily: '正しい答えのハスの葉にジャンプして川をわたろう！', swapsquad: 'なかまを交代しながら⭐をめざすパズル。答えるとレベルが開くよ！', firefly: '暗いめいろの中のホタル。光る出口をさがそう。🪖でかげから身を守れるよ！', paint: 'ロボットより先にボードをピンクにぬろう！❓に正解するとペイントばくだん！', snowfort: '雪だるまをすばやくタップ！ペンギンには当てないで。問題に答えると雪玉がふえるよ。', blockquest: 'ほって、つんで、のぼろう！ほしにとどくか、宝石を3つ見つけよう。❓でスーパーつるはし！', keygrab: 'ツナギが単語を読むよ。キーワードが聞こえたら、だれよりも早く消しゴムをつかもう！' };
/* ---------- leaderboard (this device) ---------- */
type Best = { name: string; score: number; date: string };
const bestKey = (g: string, gid: string) => `fun.best.${g}.${gid}`;
export function bestOf(g: string, gid: string): Best[] { return store.get<Best[]>(bestKey(g, gid), []); }
function saveBest(g: string, gid: string, name: string, score: number) { const l = bestOf(g, gid).concat([{ name: name || 'Player', score, date: new Date().toISOString().slice(0, 10) }]).sort((a, b) => b.score - a.score).slice(0, 10); store.set(bestKey(g, gid), l); return l; }


/* 🧑‍🏫 teacher card facts: levels / round length and how many questions each game asks */
export const FZ_INFO: Record<string, [string, string]> = {
  livingart: ['2 modes: 🖼️ Look & Say (31 pictures in 9 groups; pick 2 of 3 describing words → “It’s ___ and ___.”, ⭐ I said it! = +20, once per picture, remembered on this device) and 🎯 What is it? (8 pictures, each opens through a round window over 12 s; ⭐⭐⭐ early, ⭐⭐ half way, ⭐ late, 0 after a wrong try). Reduce motion: still pictures, half open.', 'no quiz questions: the English is the picture words (comet, honey, icicle…) and describing words (shiny, round, sticky…) with “It’s ___.” and “It’s ___ and ___.” Pictures are live shaders from GLSL Studies (MIT)'],
  puzzledojo: ['16 puzzles × 3 levels (⭐ Easy · ⭐⭐ Medium · ⭐⭐⭐ Hard), a new puzzle every time; best stars and the belt (white → black, 48 stars per level) stay on this device. No timer pressure: the clock only counts.', 'no question gates in the way: a 💡 hint costs 1 question, and each solved puzzle offers 1 bonus question (+50). Word Slide spells the words of the grade / unit picked here; Paint Flood and Color Code say the color words; Picture Logic draws an English word 🕵️ Detective Grid is all English reading (“Ken doesn’t have the cat.”, tap to hear); 🚢 Sea Battle says the squares (“B 4”); 🍱 Picture Sudoku says the fruit names.'],
  ukiyoe: ['6, 8 or 12 stations per journey (⚙️); 5 clay ukiyo-e views; 3 tickets each, the 2 wrong ones from the same word group when possible; after 2 misses the right ticket glows. Grades 3–6 hear the word first; 中1–中3 read the Japanese and hear the word after (⚙️ to change).', 'the words of the chosen grade, unit or 🧩 mixed units (pictures for elementary, Japanese meanings for junior high)'],
  claymuseum: ['4 levels, 6 paintings each (on/under/in → behind/in front of/next to → between and all → listening only). A wrong sack holds a sock or a rubber duck; just try again. ⭐ = found on the first try.', 'no quiz questions: the clue sentences ARE the English (prepositions of place + “This is … by …”). Paintings: Hokusai, Van Gogh ×2, Vermeer, Leonardo da Vinci, Monet'],
  clayk: ['5 levels, 6 customers each (1 food → 2 foods → numbers two/three → How much is it? with ¥100/¥10 clay coins → listening only). Wrong trays get a friendly hint; no one fails.', 'no quiz questions: listening to food orders & prices IS the English (I\'d like…, Can I have…, How much is it?). Uses matching food/drink words from the picked unit when 6+ match'],
  sentmachine: ['6 machines (pull apart → build again in order → swap a spare part on the workshop sentences → lever), then the list of sentences built. A part in the wrong place just boings back; after 2 tries its socket glows.', 'no quiz questions: the word order IS the English (sentence chunks like Snowball). Uses the grade / unit sentences picked here'],
  txrush: ['4 stations, 15 signal gantries (3 words each: ⚡ hardest, ✓ middle, 🐢 easiest), then stars against the timetable train. Nothing is ever wrong: an unread sign just means no boost.', 'no quiz questions: reading the words aloud IS the English (mic in Chrome / iPad Safari, or tap mode in ⚙️). Uses the grade / unit words picked here'],
  moonlight: ['8 creatures, one sentence each (sing → play back the stressed beats; 2 tries, then the path opens anyway), then a concert at the Melody Castle.', 'no quiz questions: the stress rhythm IS the English. Uses the grade / unit sentences picked here (stress marked by the Hub); built-in list in tools/moonlight/src/sentences.ts'],
  fireflies: ['10 words (every sound pair at least once; fireflies drift faster later), then a firefly light show. A wrong catch just floats away.', 'no quiz questions: hearing the difference IS the English (L/R, B/V, S/TH, SI/SHI, F/H; pairs in tools/fireflies/src/data/wordPairs.ts)'],
  taikotrain: ['10 phrases from 22 (a new mix each game, the beat gets faster), then a parade with fireworks. A wrong hit just wobbles the car.', 'no quiz questions: linking IS the English (consonant + vowel join: Check‿it‿out; phrases in tools/taikotrain/src/data/phrases.ts)'],
  surf: ['8 sentences (slow → a little faster), then a night finale with fireworks. A mistimed tap is just a splash.', 'no quiz questions: the stress rhythm IS the English (capitals = stressed; sentences in tools/surf/src/sentences.ts)'],
  foodstall: ['8 customers (1 item → 2 items → numbers up to 5), then festival fireworks. A toppled tray just means try again.', 'no quiz questions: listening to the order IS the English (What would you like? / I\'d like …; orders in tools/foodstall/src/orders.ts)'],
  snowball: ['6 sentences, then all the snowmen line up. Wrong chunks just bounce away (no lives lost).', 'no quiz questions: the word order IS the English (Japanese hint at the top; sentences in tools/snowball/src/sentences.ts)'],
  paperboat: ['10 missions, then Go home to the dock: Go straight / Turn left / Turn right (the boat\'s own left and right, shown as L / R signs on the boat) mixed with places, and two-step missions. The word to do now glows. No timer, nothing lost.', 'no quiz questions: following the spoken directions is the English (straight, left, right, under, through, next to, between, around)'],
  windowtown: ['9 windows, then 🌙 good night (tap each window). Modes: Guess (3 choices), Shadow (the class says it), Open.', 'no quiz questions: the guessing is the English (present progressive: What is he doing? Is she reading?)'],
  catapult: ['Levels keep coming (a new tower each time). 3 🐦 per level.', '1 question before each level'],
  slicer: ['Endless, a little faster each level. 3 ❤️.', '1 question per fruit wave'],
  checkmate: ['{PZ} chess puzzles (checkmate in one move). Each game shows all {PZ} before any comes back.', '1 question opens each puzzle'],
  wave: ['Endless flight, faster over time. 3 ❤️.', 'a question gate every few seconds'],
  skyfour: ['Rounds against the plane (smarter for 3 rounds) or a friend.', '1 question for each drop'],
  reels: ['10 spins.', '1 question per spin (10 questions)'],
  turtles: ['Rounds until the 3 ❤️ are gone.', '1 question per round'],
  lily: ['{HOPS} hops across the river. 3 ❤️.', '1 question per hop ({HOPS}+ questions)'],
  swapsquad: ['{SW} puzzle levels.', '1 question opens each level'],
  firefly: ['Mazes keep coming, each one bigger. 3 ❤️.', '1 question per maze'],
  paint: ['1 round = 60 seconds.', 'a ❓ every few seconds (about 6–10 questions)'],
  snowfort: ['1 round = 60 seconds. 3 ❤️.', '1 question each time the snowballs run out'],
  radar: ['One chess game per review (from chess.com, Lichess, a PGN or a sample). Modes: 🧭 Guided, ⚡ Rapid, 🎯 Critical moments.', '3 questions open a review (5 for Critical), 2 more open the Blunder Report'],
  keygrab: ['3, 5 or 8 rounds. 📺 TV host (teams), 📱 Pair duel or 🙋 Solo (reaction time = points).', 'no quiz questions: a listening game with the words of this grade / unit'],
  blockquest: ['1 round = 90 s (choose 3, 5, 10 or 20 min on the start screen). A new world after each goal (⭐ / 💎 / 🌉 / 🏠).', '2 ❓ chests in each world', '🎓 Learn to play = 8 guided steps (about 1 minute), no timer'],
  monkey: ['3 levels (Morning Canopy → Bamboo Gorge → Sunset Ridge) + end-of-level Boss Chase. 3 ❤️ + Banana Shield & Slow-Time Vine.', 'questions from the selected unit or grade'],
};
/** {PZ} / {SW} / {HOPS} → the real numbers (read when the card is drawn, never while modules load) */
function fzNums(t: string): string { return String(t).replace(/\{PZ\}/g, String(PZ.length)).replace(/\{SW\}/g, String(SW_LEVELS.length)).replace(/\{HOPS\}/g, String(HOPS)); }
/** 🧩 the "Questions" picker: Whole grade · one unit · Mix units… (tick several units as chips; Last 2 / Last 3 / All / Clear) */
export function ScopePicker({ units, value, onChange, label = 'Questions' }: { units: { id: string; label: string }[]; value: string; onChange: (v: string) => void; label?: string }) {
  const m = mixUnits(value); const short = (l: string) => l.split(':')[0]!.trim();
  const ids = units.map(u => u.id), pick = (list: string[]) => onChange('mix:' + ids.filter(i => list.includes(i)).join(','));
  const toggle = (id: string) => { const cur = m || []; pick(cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]); };
  const sel = m ? '__mix' : value;
  return <span className="fz-scope">
    <label className="u-sel">{label} <select value={sel} onChange={e => { const v = e.target.value; if (v === '__mix') pick(m || (value !== 'grade' && ids.includes(value) ? [value] : ids.slice(-2))); else onChange(v); }}>
      <option value="grade">Whole grade</option>
      {units.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
      <option value="__mix">{m && m.length ? '🧩 Mixed: ' + units.filter(u => m.includes(u.id)).map(u => short(u.label)).join(' + ') : '🧩 Mix units…'}</option>
    </select></label>
    {m && <span className="fz-mix" role="group" aria-label="Units to mix">
      {units.map(u => <button key={u.id} type="button" className="fz-chip" aria-pressed={m.includes(u.id)} title={u.label} onClick={() => toggle(u.id)}>{m.includes(u.id) ? '✓ ' : ''}{short(u.label)}</button>)}
      <span className="fz-mixq">
        <button type="button" className="u-btn" onClick={() => pick(ids.slice(-2))}>Last 2</button>
        <button type="button" className="u-btn" onClick={() => pick(ids.slice(-3))}>Last 3</button>
        <button type="button" className="u-btn" onClick={() => pick(ids)}>All</button>
        <button type="button" className="u-btn" onClick={() => pick([])}>Clear</button>
      </span>
      {!m.length && <span className="u-small">Tick the units to mix (none ticked = whole grade). <span lang="ja">まぜる単元をえらんでね。</span></span>}
    </span>}
  </span>;
}
/** the small teacher card above a Fun Zone game (students never see it, and it hides in 🧪 Demo) */
export function FzTeacher({ id, gid, uid, scope, setScope, units }: { id: string; gid: string; uid: string; scope: string; setScope: (v: string) => void; units?: { id: string; label: string }[] }) {
  const L = useLocks(); const demo = useDemo(); const [open, setOpen] = useState(false);
  const [more, setMore] = useState(() => typeof window === 'undefined' || window.innerWidth >= 700); // phones: one short line first
  if (!L.teacher || demo) return null;
  const h = HELP[id]; const inf = (FZ_INFO[id] || ['', '']).map(fzNums); /* v33: counts come from the games themselves */ const cnt = fzCounts(gid, scope === 'grade' ? '' : scope === 'unit' ? uid : scope);
  const gname = 'Whole ' + ((GRADES.find(x => x[0] === gid) || [])[1] || gid) + (gid === 'g3' || gid === 'g7' ? '' : ' (with easier grades)');
  const shareUid = scope === 'grade' || mixUnits(scope) ? 'mix' : scope === 'unit' ? uid : scope; // whole grade or mixed units = the Grade Mix page
  const share = <ShareButton gid={gid} uid={shareUid || 'mix'} game={id} title={(FUN_GAMES[id] ? FUN_GAMES[id].emoji + ' ' + FUN_GAMES[id].name : id)} />;
  const n = (c: { quiz: number; words: number }) => `${c.quiz + c.words} (${c.quiz} quiz + ${c.words} word)`;
  return (
    <div className="u-small fz-teach">
      {!more && <div className="fz-teachrow"><b>🧑‍🏫 Teacher</b><span>🧠 {(cnt.unit || cnt.grade).quiz + (cnt.unit || cnt.grade).words} questions</span><button className="u-btn" onClick={() => setMore(true)}>▾ More</button><DemoButton teacher={L.teacher} />{units && <KnobsButton teacher={L.teacher} />}{share}</div>}
      {more && <div className="fz-teachrow">
        <b>🧑‍🏫 Teacher</b>
        <span>🔢 {inf[0]}</span>
        <span>🧠 {cnt.unit ? <>{mixUnits(scope) ? 'These units' : 'This unit'}: <b>{n(cnt.unit)}</b> · </> : null}{gname}: <b>{n(cnt.grade)}</b></span>
        {units ? <ScopePicker units={units} value={scope} onChange={setScope} label="Questions from" />
          : <label className="u-sel">Questions from <select value={scope} onChange={e => setScope(e.target.value)}><option value="unit">This unit</option><option value="grade">Whole grade</option></select></label>}
        <button className="u-btn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close' : '❓ How to play'}</button>
        <DemoButton teacher={L.teacher} />{units && <KnobsButton teacher={L.teacher} />}{share}
      </div>}
      {more && open && <div className="fz-teachbox">
        {h && <p><b>How to play:</b> {h.how}</p>}{h && <p lang="ja">{h.ja}</p>}
        <p><b>Levels / time:</b> {inf[0]} <b>Questions:</b> {inf[1]}. Each question is used once before any repeats; when they run out they are shuffled and used again. <span lang="ja">問題がなくなったら、もう一度シャッフルして出ます。</span></p>
        {h && <p><b>📺 TV:</b> {h.tv}</p>}{h && h.tips && <ul>{h.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>}
        <p>🧪 <b>Demo</b> = play it the way students see it. Nothing is saved (no scores, no statistics).</p>
        <p>🔗 <b>Share</b> = a link + password for <b>only this game</b>, for the time you choose. ⛔ Close now stops it at once.</p>
      </div>}
    </div>
  );
}

/** Home-page Fun Zone: open for everyone. */
/** startOpen / onClose: Home's light card (homecards.tsx) loads the Fun Zone when Play is tapped and opens it at once */
/** onGame (8 Dec 2026): on the #/funzone page, opening or leaving a game changes the address, so the phone's ← back works */
export function FunZone({ startOpen = false, startGame = null, onClose, onGame }: { startOpen?: boolean; startGame?: string | null; onClose?: () => void; onGame?: (id: string | null) => void } = {}) {
  const L = useLocks(); const [open, setOpenS] = useState(startOpen);
  const setOpen = (v: boolean) => { setOpenS(v); if (!v && onClose) onClose(); }; const [game, setGame] = useState<string | null>(() => (startGame && FUN_GAMES[startGame] ? startGame : null));
  const [name, setName] = useState(() => store.get<string>('fun.name', '')); const [gid, setGid] = useState(() => store.get<string>('fun.grade', 'g5'));
  const [result, setResult] = useState<{ score: number; c: number; a: number; saved?: boolean } | null>(null); const [, bump] = useState(0); const [runKey, setRunKey] = useState(0);
  const [qv, setQv] = useState(customVersion()); const [topV, setTopV] = useState(0);
  useEffect(() => { const off = onCustomChange(() => setQv(customVersion())); void refreshCustom(); return off; }, []);
  const grades = GRADES.filter(([g]) => L.teacher || (L.isOpen(g) && sectionOpenForClass(L, g, 'Fun')));
  const demo = useDemo();
  /* 🧠 questions from the whole grade or one unit (students only see open units) */
  const fzUnits = unitsOf(gid).filter((u: any) => u.id !== 'mix' && !u.review && (L.teacher || L.isOpen(lockIdFor(gid, u.id)))).map((u: any) => ({ id: u.id, label: unitLabel(u) + (u.title ? ': ' + u.title : '') }));
  const [scope, setScopeS] = useState<string>(() => store.get<string>('fun.scope.' + gid, 'grade'));
  useEffect(() => { setScopeS(store.get<string>('fun.scope.' + gid, 'grade')); }, [gid]);
  const sc = validScope(scope, fzUnits.map(u => u.id)); /* only units open to this class count */
  const dsc = sc === 'mix:' ? 'grade' : sc; /* nothing ticked yet = whole grade */
  const setScope = (v: string) => { setScopeS(v); store.set('fun.scope.' + gid, v); setResult(null); setRunKey(k => k + 1); };
  useEffect(() => { if (grades.length && !grades.some(x => x[0] === gid)) setGid(grades[0][0]); }, [grades.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const bank = useMemo(() => makeBank(itemsForScope(gid, dsc), sentsForScope(gid, dsc), /^g[789]$/.test(gid), quizForScope(gid, dsc)), [gid, qv, dsc]);
  const hooks: Hooks = { ask: (short?: boolean) => bank.next(!!short), record: (w, ok) => { if (isDemo()) return; try { void logAnswer(w, ok, { grade: gid, unit: 'fun', game: game || '' }); } catch { /* ignore */ } }, done: (score, c, a) => { const tot = Math.max(1, a); if (isDemo()) { setResult({ score, c, a, saved: false }); return; } const stars = c / tot >= 0.9 ? 3 : c / tot >= 0.7 ? 2 : c ? 1 : 0; try { void logAttempt({ score: c, total: tot, stars, grade: gid, unit: 'fun', game: game || '' }); } catch { /* ignore */ } const nm = (store.get<string>('fun.name', '') || '').trim(); if (nm) saveBest(game, gid, nm, score); setResult({ score, c, a, saved: !!nm }); if (game) void submitFunScore(game, gid, score, FUN_GAMES[game]).then(() => setTopV(v => v + 1)); } };
  if (L.ready && !grades.length) return <div className="fz-card"><div><b>🎮 Fun Zone</b><p className="u-small">Opens when your teacher opens a grade. <span lang="ja">先生が学年を開けると遊べるよ。</span></p></div></div>;
  if (!open) return (
    <div className="fz-card"><div><b>🎮 Fun Zone</b> <span className="u-small">no code needed</span><p className="u-small">{Object.keys(FUN_GAMES).length} arcade games. Answer English questions to play! <span lang="ja">英語に答えてゲームで遊ぼう！</span></p></div><button className="u-btn u-main" onClick={() => setOpen(true)}>Play ▶</button></div>
  );
  const G = game ? FUN_GAMES[game] : null; const top = game ? bestOf(game, gid) : [];
  return (
    <div className="fz-zone" data-fz={game || ''}>
      <div className="u-row left"><button className="u-btn" onClick={() => { if (game) { if (onGame) onGame(null); else { setGame(null); setResult(null); } } else setOpen(false); }}>← {game ? 'Fun Zone' : 'Close'}</button><b>🎮 Fun Zone</b></div>
      <div className="fz-who">
        <label className="u-sel">Name <input value={name} maxLength={16} placeholder="your name" onChange={e => { setName(e.target.value); store.set('fun.name', e.target.value); }} /></label>
        {!name.trim() && <span className="u-small">✍️ Write your name to save your best score. <span lang="ja">名前を書くとベストスコアが残るよ。</span></span>}
        <label className="u-sel">Grade <select value={gid} onChange={e => { setGid(e.target.value); store.set('fun.grade', e.target.value); setResult(null); }}>{grades.map(([g, l]) => <option key={g} value={g}>{l}</option>)}</select></label>
        {!G && fzUnits.length > 0 && <ScopePicker units={fzUnits} value={sc} onChange={setScope} />}
        {G && sc !== 'grade' && <span className="u-small fz-scopetag">🧠 {(() => { const m = mixUnits(dsc); const ls = fzUnits.filter(u => (m ? m.includes(u.id) : u.id === dsc)).map(u => u.label.split(':')[0]); return ls.length ? ls.join(' + ') : 'Whole grade'; })()}</span>}
      </div>
      {G && <><GameMusic game={game!} tab="Fun" /><FzTeacher id={game!} gid={gid} uid="" scope={sc} setScope={setScope} units={fzUnits} /></>}
      <DemoRibbon />
      {!G && <div className="fz-list">{Object.entries(FUN_GAMES).map(([id, x]) => <button key={id} className="fz-pick" onClick={() => { if (onGame) onGame(id); else { setGame(id); setResult(null); setRunKey(k => k + 1); } }}><span className="fz-emo">{x.emoji}</span><b>{x.name}</b><span className="u-small">{x.desc}</span><span className="u-small" lang="ja">{FUN_JA[id]}</span><span className="u-small">🏆 best: {bestOf(id, gid)[0] ? `${bestOf(id, gid)[0].score} (${bestOf(id, gid)[0].name})` : '—'}</span></button>)}</div>}
      {G && !result && (bank.ok ? <G.C key={runKey} hooks={hooks} grade={+gid.slice(1)} {...(game === 'keygrab' ? { items: itemsForScope(gid, dsc), sents: sentsForScope(gid, dsc) } : {})} {...(game === 'txrush' || game === 'clayk' || game === 'ukiyoe' || game === 'puzzledojo' ? { items: itemsForScope(gid, dsc) } : {})} {...(game === 'sentmachine' ? { sents: smSentsFor(gid, dsc) } : {})} {...(game === 'snowball' || game === 'surf' || game === 'moonlight' ? { sents: allSentsForScope(gid, dsc) } : {})} /> : <p className="u-msg">Not enough words for this grade yet.</p>)}
      {G && result && <div className="fz-res"><TsunagiCheer stars={result.a ? (result.c / Math.max(1, result.a) >= 0.9 ? 3 : result.c / Math.max(1, result.a) >= 0.7 ? 2 : result.c ? 1 : 0) : 2} /><p className="act-report">🎉 {G.name}: {result.score} points</p><p>Questions: {result.c} / {result.a} correct. <span lang="ja">（正解数）</span></p>{demo && <p className="u-small">🧪 Demo: this score was not saved.</p>}{!result.saved && !demo && <p className="u-small">✍️ No name, so this score was not saved to Best scores. <span lang="ja">名前がないのでベストスコアには残りません。</span></p>}<div className="u-row"><button className="u-btn u-main" onClick={() => { setResult(null); setRunKey(k => k + 1); }}>🔄 Play again</button></div></div>}
      {G && <div className="fz-top"><h3>🏆 Best scores · {G.name} · {(GRADES.find(x => x[0] === gid) || [])[1]}</h3>{top.length ? <ol>{top.map((t, i) => <li key={i}><b>{t.name}</b> {t.score} <span className="u-small">{t.date}</span></li>)}</ol> : <p className="u-small">No scores yet. Be the first!</p>}<p className="u-small">Scores are kept on this device. Signed-in students’ results also go to the teacher’s statistics. <span lang="ja">スコアはこの端末に保存されます。</span></p>{L.teacher && <div className="u-row left"><button className="u-btn" onClick={() => { if (window.confirm('Delete the best scores for this game and grade?')) { store.set(`fun.best.${game}.${gid}`, []); bump(x => x + 1); } }}>🗑️ Clear these scores</button><button className="u-btn" onClick={() => { if (window.confirm('Delete ALL Fun Zone best scores on this device?')) { Object.keys(FUN_GAMES).forEach(g2 => GRADES.forEach(([g3]) => store.set(`fun.best.${g2}.${g3}`, []))); bump(x => x + 1); } }}>🗑️ Clear all Fun Zone scores</button></div>}</div>}
      {G && !demo && <WeekTop3 game={game!} grade={gid} refresh={topV} />}
    </div>
  );
}

/* inside a unit (🎮 Fun tab): questions from the unit's words (or the whole grade, if the teacher chooses) */
function unitHooks(ctx: GameCtx, id: string, whole = false): Hooks {
  void refreshCustom();
  const uid = typeof location !== 'undefined' ? (location.hash.replace(/^#\/?/, '').split('/')[1] || '') : '';
  const bank = whole ? makeBank(gradeItems(ctx.gid), gradeSents(ctx.gid), ctx.grade >= 7, esQuizFor(ctx.gid))
    : makeBank(ctx.pool.length >= 4 ? ctx.pool : ctx.all, ctx.sents.filter(s => !s.includes('___')), ctx.grade >= 7, esQuizFor(ctx.gid, uid));
  let c = 0, a = 0;
  return { ask: (short?: boolean) => bank.next(!!short), record: (w, ok) => { a++; if (ok) c++; ctx.record(w, ok); }, done: (score, cc, aa) => { void submitFunScore(id, ctx.gid, score, FUN_GAMES[id]); ctx.finish(cc || c, Math.max(1, aa || a), { title: `${FUN_GAMES[id].name}: ${score} points` }); } };
}
function UnitFun({ ctx, id, C, grade }: { ctx: GameCtx; id: string; C: (p: any) => any; grade?: boolean }) {
  const [scope, setScopeS] = useState<string>(() => store.get<string>('fun.uscope', 'unit'));
  const setScope = (v: string) => { setScopeS(v); store.set('fun.uscope', v); };
  const h = useMemo(() => unitHooks(ctx, id, scope === 'grade'), [ctx, scope]); // eslint-disable-line react-hooks/exhaustive-deps
  const uid = typeof location !== 'undefined' ? (location.hash.replace(/^#\/?/, '').split('/')[1] || '') : '';
  return <><FzTeacher id={id} gid={ctx.gid} uid={uid} scope={scope} setScope={setScope} /><C key={scope} hooks={h} {...(grade ? { grade: ctx.grade } : {})} /></>;
}
const uf = (id: string, C: (p: any) => any, grade?: boolean) => ({ ctx }: { ctx: GameCtx }) => <UnitFun ctx={ctx} id={id} C={C} grade={grade} />;
export const FUN_UNIT_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = {
  catapult: uf('catapult', Catapult), slicer: uf('slicer', Slicer), checkmate: uf('checkmate', Chess3D), wave: uf('wave', Wave),
  skyfour: uf('skyfour', SkyFour), reels: uf('reels', Reels, true), turtles: uf('turtles', Turtles), lily: uf('lily', LilyLeap),
  swapsquad: uf('swapsquad', SwapSquad), firefly: uf('firefly', FireflyMaze), paint: uf('paint', PaintSplat), snowfort: uf('snowfort', SnowballFort),
  blockquest: uf('blockquest', BlockQuest), radar: uf('radar', BlunderRadarFZ),
};
