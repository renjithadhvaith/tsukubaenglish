/* ⚡ Home's 🎮 Fun Zone card and 🏆 Join live quiz bar, without the games behind them (speed audit, 15 Nov 2026).
   They look exactly as before; the Fun Zone (all its arcade games) and the live quiz player download when a child
   taps Play / Join, and start downloading in the background as soon as a finger touches the button. */
import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocks } from '../lib/locks';
import { go } from '../lib/router';
import { sectionOpenForClass } from '../lib/sections';
import { universeVisible } from '../lib/universeVis';
import { useStudentPreview } from '../lib/view';

import { FZ_GRADES, FUN_GAME_COUNT } from './fzinfo';
export { FZ_GRADES, FUN_GAME_COUNT };

const loadFZ = () => import('./funzone');
const FunZone = lazy(() => loadFZ().then(m => ({ default: m.FunZone })));
const loadLQ = () => import('./livequiz');
const LivePlayer = lazy(() => loadLQ().then(m => ({ default: m.LiveJoinPlayer })));

const JOIN_CSS = `.lq-joinbar{ margin:.6rem 0; }
.lq-joinbtn{ width:100%; font-size:1.15rem!important; padding:.8rem 1rem!important; background:linear-gradient(90deg,#FFC83D,#FF8A3D)!important; color:#16203F!important; }
.lq-joinbtn .u-small{ margin-left:.4rem; opacity:.85; }`;

type FzLocks = { teacher: boolean; isOpen: (id: string) => boolean; rows: Record<string, any> };
/** the grades whose Fun Zone this person may play now (teacher: all; students: open grade + open Fun section) */
export const funZoneGrades = (L: FzLocks): [string, string][] => FZ_GRADES.filter(([g]) => L.teacher || (L.isOpen(g) && sectionOpenForClass(L as any, g, 'Fun')));

/** 🗺️ World Gateway (Nov 2026): the Gateway lives in the Learning Universe, and the Fun Zone lives in this card on Home.
   requestFunZone() leaves a one-shot note and the Gateway goes Home; this SAME card then opens itself once and comes
   into view (never a second Fun Zone). Without the note Home looks and behaves exactly as before. */
const FZ_REQUEST = 'ua.funzone.request';
export function requestFunZone(game?: string): void {
  void loadFZ();
  try { sessionStorage.setItem(FZ_REQUEST, String(Date.now()) + (game ? '|' + game : '')); } catch { /* ignore */ }
  /* already on Home (e.g. the Home search): tell the card now, it will not remount */
  try { window.setTimeout(() => window.dispatchEvent(new Event('ua:funzone')), 0); } catch { /* ignore */ }
}
/** null = no request; '' = open the Fun Zone list; 'monkey' etc. = open that game (from the Home search, 27 Nov 2026) */
function takeFunZoneRequest(): string | null {
  try {
    const v = sessionStorage.getItem(FZ_REQUEST); if (!v) return null;
    sessionStorage.removeItem(FZ_REQUEST);
    const [t, g] = v.split('|');
    return Date.now() - Number(t) < 60_000 ? (g || '') : null; /* a stale note (a minute or more) is ignored */
  } catch { return null; }
}

/** 🎮 the Fun Zone card on Home */
export function FunZoneCard() {
  const L = useLocks(); const [open, setOpen] = useState(false); const [startGame, setStartGame] = useState<string | null>(null);
  const grades = funZoneGrades(L);
  const [reqTick, setReqTick] = useState(0);
  useEffect(() => { const f = () => setReqTick(n => n + 1); window.addEventListener('ua:funzone', f); return () => window.removeEventListener('ua:funzone', f); }, []);
  useEffect(() => {
    if (!L.ready) return; const req = takeFunZoneRequest(); if (req === null) return;
    if (!grades.length) return;
    setStartGame(req || null);                            /* nothing to play: the card shows its usual "opens when…" note */
    setOpen(true);
    /* the Fun Zone renders in this card's place: bring it into view once it is there */
    let n = 0; const find = () => { const el = document.querySelector('.fz-zone'); if (el) { try { el.scrollIntoView({ block: 'start' }); } catch { /* ignore */ } } else if (n++ < 40) window.setTimeout(find, 100); };
    window.setTimeout(find, 100);
  }, [L.ready, reqTick]); // eslint-disable-line react-hooks/exhaustive-deps
  const card = (busy: boolean) => (
    <div className="fz-card"><div><b>🎮 Fun Zone</b> <span className="u-small">no code needed</span><p className="u-small">{FUN_GAME_COUNT} arcade games. Answer English questions to play! <span lang="ja">英語に答えてゲームで遊ぼう！</span></p></div><button className="u-btn u-main" onPointerDown={() => { void loadFZ(); }} onClick={() => setOpen(true)} disabled={busy}>{busy ? 'Loading…' : 'Play ▶'}</button></div>
  );
  if (open) return <Suspense fallback={card(true)}><FunZone key={startGame || "list"} startOpen startGame={startGame} onClose={() => { setOpen(false); setStartGame(null); }} /></Suspense>;
  if (L.ready && !grades.length) return <div className="fz-card"><div><b>🎮 Fun Zone</b><p className="u-small">Opens when your teacher opens a grade. <span lang="ja">先生が学年を開けると遊べるよ。</span></p></div></div>;
  return card(false);
}

/** 🚛 Little Explorer World card on Home (Toddlers: Trucks, Train, 1–10 & ABCs; lazy-loaded at #/numbers) */
export function NumberWorldCard() {
  return (
    <div className="fz-card" data-testid="home-number-world-card">
      <div>
        <b>🚛 Little Explorer World</b> <span className="u-small">Trucks · Train · 1–10 · ABC</span>
        <p className="u-small">
          Bouncy dump trucks, sirens, music, 10-coach Number Train &amp; ABC Parade for little learners!{' '}
          <span lang="ja">幼児向け のりもの・でんしゃ・かず・ABCワールド</span>
        </p>
      </div>
      <button className="u-btn u-main" onClick={() => go('numbers')}>
        Play ▶
      </button>
    </div>
  );
}

/** 🌌 Tsukuba Learning Universe & 🔬 Hidden English card on Home (lazy-loaded at #/universe & #/microscope) */
export function LearningUniverseCard() {
  /* 21 Nov 2026: teacher only, unless the teacher switches it on for everyone (Teacher page) */
  const L = useLocks(); const pv = useStudentPreview();
  if (!universeVisible(L, pv)) return null;
  return (
    <div className="fz-card" data-testid="home-universe-card">
      <div>
        <b>🌌 Tsukuba Learning Universe</b> <span className="u-small">Grades 3–9 · 🔬 Hidden English</span>
        <p className="u-small">
          Bird’s-eye curriculum map, skill network &amp; English Under the Microscope mysteries.{' '}
          <span lang="ja">全学年マップ・スキルつながり・英語のふしぎ発見ラボ</span>
        </p>
      </div>
      <button className="u-btn u-main" onClick={() => go('universe')}>
        Explore 🌌
      </button>
    </div>
  );
}

/** 🏆 the Join live quiz bar on Home */
export function LiveJoinBar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <style>{JOIN_CSS}</style>
      <div className="lq-joinbar"><button className="u-btn lq-joinbtn" onPointerDown={() => { void loadLQ(); }} onClick={() => setOpen(true)}>🏆 Join live quiz <span lang="ja" className="u-small">ライブクイズに参加</span></button></div>
      {open && <Suspense fallback={null}><LivePlayer onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
