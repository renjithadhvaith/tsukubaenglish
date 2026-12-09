/* ⚡ Home's 🎮 Fun Zone card and 🏆 Join live quiz bar, without the games behind them (speed audit, 15 Nov 2026).
   They look exactly as before; the Fun Zone (all its arcade games) and the live quiz player download when a child
   taps Play / Join, and start downloading in the background as soon as a finger touches the button. */
import { lazy, Suspense, useState } from 'react';
import { useLocks } from '../lib/locks';
import { go } from '../lib/router';
import { sectionOpenForClass } from '../lib/sections';
import { universeVisible } from '../lib/universeVis';
import { useStudentPreview } from '../lib/view';

import { FZ_GRADES, FUN_GAME_COUNT } from './fzinfo';
import { CuteLoader } from '../components/CuteLoader';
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

/** 🎮 8 Dec 2026 (Renjith): the Fun Zone opens on its own page (#/funzone, #/funzone/<game>) like Little Explorer World
   and the Learning Universe, instead of growing inside Home. requestFunZone() (World Gateway, Home search) goes there. */
export function requestFunZone(game?: string): void {
  void loadFZ();
  go('funzone' + (game ? '/' + encodeURIComponent(game) : ''));
}

/** the #/funzone page: the whole Fun Zone; ← Close goes back Home */
export function FunZonePage({ game = null }: { game?: string | null }) {
  const L = useLocks(); const grades = funZoneGrades(L);
  if (L.ready && !grades.length) return <div className="fz-card"><div><b>🎮 Fun Zone</b><p className="u-small">Opens when your teacher opens a grade. <span lang="ja">先生が学年を開けると遊べるよ。</span></p></div><button className="u-btn" onClick={() => go('')}>🏠 Home</button></div>;
  return <Suspense fallback={<div className="fz-card"><CuteLoader icon="game" emoji="🎮" label="Opening the Fun Zone…" ja="よみこみ中…" small /></div>}><FunZone key={game || 'list'} startOpen startGame={game} onClose={() => go('')} onGame={id => go(id ? 'funzone/' + encodeURIComponent(id) : 'funzone')} /></Suspense>;
}

/** 🎮 the Fun Zone card on Home */
export function FunZoneCard() {
  const L = useLocks();
  const grades = funZoneGrades(L);
  if (L.ready && !grades.length) return <div className="fz-card"><div><b>🎮 Fun Zone</b><p className="u-small">Opens when your teacher opens a grade. <span lang="ja">先生が学年を開けると遊べるよ。</span></p></div></div>;
  return (
    <div className="fz-card"><div><b>🎮 Fun Zone</b> <span className="u-small">no code needed</span><p className="u-small">{FUN_GAME_COUNT} arcade games. Answer English questions to play! <span lang="ja">英語に答えてゲームで遊ぼう！</span></p></div>
      <button className="u-btn u-main" onPointerDown={() => { void loadFZ(); }} onClick={() => go('funzone')}>Play ▶</button></div>
  );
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
