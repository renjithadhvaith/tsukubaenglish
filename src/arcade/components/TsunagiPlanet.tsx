// @ts-nocheck -- UI component (like TsunagiHouse.tsx); its content is typed and tested in ecData.ts
/* 🪐 Tsunagi's Planet (2026-11-14) — opened by tapping the SUN on the home island.
   The trip: ☀️ a flash → 🚀 through the stars → Planet Kizuna grows → 🏠 Tsunagi's house (shaped like him) → the camera
   flies in through its window → 🛏️ his room, panning across to the treasure chest → Tsunagi opens it → two albums float
   up: 🟧 Grade 5 (Planet Kizuna Album) and 🟦 Grade 6 (Earth Album). Open one: 8 unit photos → the unit's Enjoy
   Communication comic → ✏️ make your own card (CardMaker.tsx).
   ⏩ Skip jumps to the albums. The second visit is a shorter trip. 🎛️ Effects off / reduce motion: straight to the
   open chest. ✕, Esc or "Back to the island" closes; Esc inside a comic or card goes back one step. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { SpaceArt, SurfaceArt, RoomArt } from './planetArt';
import PlanetExplore360 from './PlanetExplore360';
import { TsuPic, MOOD_POSE } from './comicArt';
import { unitsOf, unitById } from './ecData';
import PlanetComic, { FullBtn, setFull } from './PlanetComic';
import CardMaker from './CardMaker';
import { sfx } from '../lib/sfx';
import { playCritter } from '../lib/critters';
import { speakLine, stopSpeech } from '../lib/speech';
import { juiceOn } from '../lib/juice';
import { store } from '../lib/core';
import { Pic } from './ui';
import { wordInfo, coverWord } from './ecData';
import '../games/papercomic.css';
import { useLocks } from '../lib/locks';
import { LockOverlay } from './shell'; /* 🔒 each album can be locked by the teacher (Nov 2026) */
import './tsunagiplanet.css';

const still = () => { try { return !juiceOn() || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/* the trip's timeline (ms from the start): first visit, and the shorter one after that */
export const TRIP = {
  long: { land: 3000, zoom: 6400, room: 8000, open: 10200, albums: 11400 },
  short: { land: 1300, zoom: 2700, room: 3600, open: 4700, albums: 5500 },
};
const CAPS = {
  fly: { en: 'Whoosh! The sun is a door to space!', ja: 'ビューン！太陽は宇宙へのとびらだった！' },
  land: { en: 'Welcome to Planet Kizuna! This is my house!', ja: 'きずな星へようこそ！ここがぼくの家だよ！' },
  explore: { en: 'Tap Tsunagi, crystals, flowers, or the door!', ja: 'ツナギやクリスタル、花、ドアをタップしてみてね！' },
  room: { en: 'This is my room. Look! My treasure chest!', ja: 'ここはぼくの部屋。見て！ぼくの宝箱！' },
  open: { en: 'Ta-da! My two albums!', ja: 'じゃーん！ぼくのアルバムが2さつ！' },
  albums: { en: 'Pick an album. 5th grade or 6th grade?', ja: 'アルバムをえらんでね。5年生？6年生？' },
};
const SPOTS = {
  tsu: { en: 'Hi! Welcome to Planet Kizuna!', ja: 'やあ！きずな星へようこそ！', pose: '001-wave' },
  crystal: { en: 'Look at the glowing crystals!', ja: '光るクリスタルを見て！', pose: '043-star' },
  flower: { en: 'These star flowers shine at night!', ja: '星の花は夜に光るんだよ！', pose: '006-happy-cheeks' },
  earth: { en: 'Look! That’s Earth, far away!', ja: '見て！遠くに地球が見えるよ！', pose: '085-pointing' },
  door: { en: 'Let’s go inside my house!', ja: 'おうちの中に入ろう！', pose: '112-cheer-jump' },
};
const ALBUMS = [
  { g: 5, title: 'Planet Kizuna Album', ja: 'きずな星アルバム', sub: 'Grade 5 · Enjoy Communication', who: 'Tsunagi + Zib, Pip & Blorp', cls: 'g5' },
  { g: 6, title: 'Earth Album', ja: '地球アルバム', sub: 'Grade 6 · Enjoy Communication', who: 'Tsunagi + Mr. Fox’s Forest School', cls: 'g6' },
];

export default function TsunagiPlanet({ onClose }) {
  const calm = useMemo(() => still(), []);
  const seen = useMemo(() => store.get('kizunaSeen', 0), []);
  const [phase, setPhase] = useState(calm ? 'albums' : 'fly'); /* fly · land · zoom · room · open · albums · album · comic · card */
  const [grade, setGrade] = useState(() => store.get('kizunaGrade', 5));
  const [unitId, setUnitId] = useState(null);
  const [spotNote, setSpotNote] = useState(null);
  const timers = useRef([]);
  const closeBtn = useRef(null);
  const phaseR = useRef(phase); phaseR.current = phase;
  /* a tall phone held upright gets the tighter framing (planetArt.tsx CROP) */
  const isTall = () => { try { return window.innerWidth / window.innerHeight < 0.8; } catch { return false; } };
  const [tall, setTall] = useState(isTall);
  useEffect(() => { const r = () => setTall(isTall()); window.addEventListener('resize', r); return () => window.removeEventListener('resize', r); }, []);

  const after = (ms, f) => { timers.current.push(window.setTimeout(f, ms)); };
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const toAlbums = () => { clearTimers(); setPhase('albums'); store.set('kizunaSeen', (seen || 0) + 1); };

  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
    const root = document.documentElement; const old = root.style.overflow; root.style.overflow = 'hidden';
    if (!calm) {
      const T = seen ? TRIP.short : TRIP.long;
      void playCritter('rocket').then((ok) => { if (!ok) sfx.whoosh(); });
      after(T.land, () => { setPhase('land'); void playCritter('hello'); });
      after(T.zoom, () => { setPhase('zoom'); void playCritter('whoosh').then((ok) => { if (!ok) sfx.whoosh(); }); });
      after(T.room, () => setPhase('room'));
      after(T.open, () => { setPhase('open'); void playCritter('tada').then((ok) => { if (!ok) sfx.win(); }); });
      after(T.albums, () => toAlbums());
    } else store.set('kizunaSeen', (seen || 0) + 1);
    return () => { clearTimers(); root.style.overflow = old; stopSpeech(); setFull(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      const p = phaseR.current;
      if (p === 'card' || p === 'comic') { stopSpeech(); setPhase('album'); }
      else if (p === 'album' || p === 'explore') { stopSpeech(); setSpotNote(null); setPhase('albums'); }
      else onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const trip = ['fly', 'land', 'zoom', 'room', 'open'].includes(phase);
  const inRoom = ['room', 'open', 'albums', 'album'].includes(phase);
  const cap = phase === 'explore' && spotNote ? spotNote : CAPS[phase === 'zoom' ? 'land' : phase] || null;
  const unit = unitId ? unitById(unitId) : null;
  const L = useLocks(); const [lockG, setLockG] = useState(0);
  const showAlbum = (g) => { setGrade(g); store.set('kizunaGrade', g); setPhase('album'); void playCritter('page').then((ok) => { if (!ok) sfx.flip(); }); };
  const openAlbum = (g) => { if (L && !L.isOpen('xtra.album' + g)) { setLockG(g); return; } showAlbum(g); };
  const openUnit = (id) => { setUnitId(id); setPhase('comic'); sfx.flip(); };
  const enterExplore = () => { clearTimers(); stopSpeech(); setSpotNote(null); setPhase('explore'); sfx.whoosh(); };
  const tapSpot = (id) => {
    const sp = SPOTS[id];
    if (!sp) return;
    stopSpeech();
    setSpotNote(sp);
    if (id === 'door') {
      sfx.win();
      speakLine(sp.en, 0.9);
      after(750, () => { setSpotNote(null); setPhase('albums'); });
    } else {
      sfx.coin();
      speakLine(sp.en, 0.9);
    }
  };

  return (<div className={'tp' + (calm ? ' tp-calm' : '') + (tall ? ' tp-tall' : '') + ' tp-at-' + phase} role="dialog" aria-modal="true" aria-label="Tsunagi's Planet">
    {/* ---------- the pictures ---------- */}
    <div className="tp-stage" aria-hidden={!trip && !inRoom && phase !== 'explore'}>
      {phase === 'fly' && <div className="tp-scene tp-space"><SpaceArt /><div className="tp-flash" /></div>}
      {(phase === 'land' || phase === 'zoom') && (
        <div className={'tp-scene tp-surface' + (phase === 'zoom' ? ' is-zoom' : '')}>
          <SurfaceArt tall={tall} />
        </div>
      )}
      {phase === 'explore' && (
        <PlanetExplore360
          onEnterHouse={() => { stopSpeech(); setSpotNote(null); setPhase('albums'); }}
          onGoHome={() => { stopSpeech(); onClose(); }}
        />
      )}
      {inRoom && <div className={'tp-scene tp-room tp-room-' + phase}><RoomArt tall={tall} open={phase !== 'room'} tsuPose={phase === 'room' ? MOOD_POSE.point : phase === 'open' ? MOOD_POSE.jump : MOOD_POSE.wink} /></div>}
    </div>

    {/* ---------- top bar ---------- */}
    <div className="tp-top">
      <h2 className="tp-title">🪐 Tsunagi’s Planet <span lang="ja">ツナギの星</span></h2>
      <div className="tp-top-btns">
        {trip && <button type="button" className="u-btn tp-skip" onClick={toAlbums}>⏩ <span>Skip</span></button>}
        {phase === 'albums' && <button type="button" className="u-btn tp-skip" onClick={enterExplore}>🌍 <span>Explore 360°</span></button>}
        {phase === 'explore' && <button type="button" className="u-btn tp-skip" onClick={() => { stopSpeech(); setSpotNote(null); setPhase('albums'); }}>🏠 <span>Inside</span></button>}
        <FullBtn />
        <button ref={closeBtn} type="button" className="u-btn tp-close" onClick={onClose} aria-label="Back to the island">✕ <span>Island</span></button>
      </div>
    </div>

    {/* ---------- captions during the trip & albums ---------- */}
    {cap && (trip || phase === 'albums') && <div className="tp-cap" role="status" aria-live="polite" key={phase}><b>{cap.en}</b><span lang="ja">{cap.ja}</span></div>}

    {/* ---------- the two albums ---------- */}
    {(phase === 'open' || phase === 'albums') && <div className={'tp-albums' + (phase === 'albums' ? ' is-ready' : '')}>
      {ALBUMS.map((a, i) => (<button key={a.g} type="button" className={'tp-album ' + a.cls} style={{ '--i': i }} onClick={() => openAlbum(a.g)} disabled={phase !== 'albums'} aria-label={'Grade ' + a.g + ': ' + a.title}>
        <span className="tp-album-spine" aria-hidden="true" />
        <span className="tp-album-num" aria-hidden="true">{a.g}</span>
        <b>{a.title}</b><span lang="ja">{a.ja}</span>
        <small>{a.sub}</small><em>{a.who}</em>
        <span className="tp-album-sticker" aria-hidden="true">{a.g === 5 ? '👽' : '🦊'}</span>
      </button>))}
    </div>}

    {/* ---------- an album: 8 unit photos ---------- */}
    {phase === 'album' && <AlbumBook grade={grade} onUnit={openUnit} onBack={() => setPhase('albums')} onOther={() => openAlbum(grade === 5 ? 6 : 5)} />}

    {phase === 'comic' && unit && <div className="tp-sheet"><PlanetComic unit={unit} onBack={() => setPhase('album')} onCard={() => setPhase('card')} /></div>}
    {phase === 'card' && unit && <div className="tp-sheet"><CardMaker unit={unit} onBack={() => setPhase('album')} onComic={() => setPhase('comic')} /></div>}
    {lockG > 0 && <LockOverlay id={'xtra.album' + lockG} onOpen={() => { const g = lockG; setLockG(0); showAlbum(g); }} onClose={() => setLockG(0)} />}
  </div>);
}

function AlbumBook({ grade, onUnit, onBack, onOther }) {
  const units = unitsOf(grade);
  const first = useRef(null);
  useEffect(() => { first.current?.focus({ preventScroll: true }); }, [grade]);
  const made = (id) => { const s = store.get('kizunaCard:' + id, null); return !!(s && s.fill && Object.keys(s.fill).length); };
  return (<div className={'tp-book g' + grade} role="region" aria-label={'Grade ' + grade + ' album'}>
    <div className="tp-book-page tp-book-left">
      <button type="button" className="u-btn tp-back" onClick={onBack}>← <span>Chest</span></button>
      <h3>{grade === 5 ? 'Planet Kizuna Album' : 'Earth Album'}<span lang="ja">{grade === 5 ? 'きずな星アルバム' : '地球アルバム'}</span></h3>
      <p className="tp-book-sub">Grade {grade} · Enjoy Communication</p>
      <div className="tp-book-photo"><svg viewBox="-110 -150 220 158" aria-hidden="true"><TsuPic x={0} y={0} h={118} pose={MOOD_POSE.read} /></svg></div>
      <p className="tp-book-note" lang="ja">{grade === 5 ? 'ツナギと宇宙人の友達（ジブ・ピップ・ブロープ）のまんがを読んで、自分のカードを作ろう！' : 'ツナギが地球の森の学校（キツネ先生とどうぶつたち）で過ごした思い出。まんがを読んで、カードを作ろう！'}</p>
      <button type="button" className="u-btn tp-other" onClick={onOther}>{grade === 5 ? '🟦 Grade 6 album' : '🟧 Grade 5 album'}</button>
    </div>
    <div className="tp-book-page tp-book-right">
      {units.map((u, i) => {
        const pic = wordInfo(u.card, coverWord(u.card));
        return (<button key={u.id} ref={i === 0 ? first : undefined} type="button" className="tp-photo" style={{ '--r': ((i * 37) % 7) - 3 + 'deg' }} onClick={() => onUnit(u.id)}>
          <span className="tp-photo-pic">{pic ? <Pic p={pic.e} w={pic.w} /> : u.card.icon}<i aria-hidden="true">{u.card.icon}</i></span>
          <b>Unit {u.n}</b><span>{u.title}</span><small lang="ja">{u.card.titleJa}</small>
          {made(u.id) && <em className="tp-photo-done" aria-label="card started">✏️</em>}
        </button>);
      })}
    </div>
  </div>);
}
