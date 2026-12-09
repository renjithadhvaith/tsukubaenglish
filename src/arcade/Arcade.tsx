import React, { useEffect, useState, lazy, Suspense } from 'react';
import { startPicZoom } from './lib/picZoom';
import './arcade.css';
import { injectHomeStyles } from './homestyles';
import { SettingsProvider } from './lib/settings';
import { LocksProvider, useLocks } from './lib/locks';
import { universeLanding, universeVisible } from './lib/universeVis';
import { useStudentPreview } from './lib/view';
import { go, useRoute } from './lib/router';
import { prefetchOnIdle, prefetchPlay, prefetchUniverse } from './lib/prefetch';
import { gradeOf } from './lib/core';
import { Header, Footer } from './components/shell';
import { Home, GradePage, UnitPage } from './pages/main';
/* ⚡ 15 Nov 2026 speed audit: the game player, the teacher pages, the account page and the statistics load when they are
   opened, not with Home. Before, Home downloaded every game in the app (about 1 MB) before it could appear. */
const GamePage = lazy(() => import('./pages/play').then(m => ({ default: m.GamePage })));
const Daily = lazy(() => import('./pages/play').then(m => ({ default: m.Daily })));
const Stickers = lazy(() => import('./pages/extra').then(m => ({ default: m.Stickers })));
const Teacher = lazy(() => import('./pages/extra').then(m => ({ default: m.Teacher })));
const Account = lazy(() => import('./pages/account').then(m => ({ default: m.Account })));
const TeacherStats = lazy(() => import('./pages/stats').then(m => ({ default: m.TeacherStats })));
const FunZonePage = lazy(() => import('./games/homecards').then(m => ({ default: m.FunZonePage })));
const LittleNumberWorld = lazy(() => import('./games/littlenumberworld').then(m => ({ default: m.LittleNumberWorld })));
const LearningUniversePage = lazy(() => import('./universe/LearningUniversePage').then(m => ({ default: m.LearningUniversePage })));
function Loading() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), 4000);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div role="status" className="u-center" style={{ padding: '2.5rem 1rem', minHeight: '180px' }}>
      <CuteLoader icon="randoseru" emoji="🎒" label="Getting your page ready…" ja="よみこみ中…" />
      {slow && (
        <p style={{ marginTop: '0.85rem' }}>
          <button type="button" className="u-btn" onClick={() => go('')}>← Back to Home</button>
        </p>
      )}
    </div>
  );
}
import { TrophyReveal } from './components/trophy';
import { startTown } from './games/townskin';
import { startAppMode } from './games/appmode';
import { activePass, PassNoTeacher, PassPage, startPassWatch } from './lib/pass';
import { startJuice } from './lib/juice';
import { CuteLoader } from './components/CuteLoader';
/* 🌆 town skins, 🎮 app mode and ✨ effects start with the app. They used to start only because the game list happened
   to load games/sentences.tsx at startup; since the games load on demand (15 Nov 2026) they start here (each runs once). */
injectHomeStyles(); /* 🎨 every stylesheet Home relied on, in the old order (homestyles.ts). Called, not just imported: package.json says sideEffects:false, so a bare import is dropped from the build. */
startTown(); startAppMode(); startJuice(); startPicZoom(); startPassWatch(); /* 🎟️ friend pass: check it with the server at start + every hour */

/** 🌌 21 Nov 2026: the Learning Universe is teacher-only unless the teacher opened it for everyone (a typed #/universe link too) */
function UniverseGate({ children }: { children: React.ReactNode }) {
  const L = useLocks(); const pv = useStudentPreview();
  if (L && !L.ready) return <Loading />;
  if (!universeVisible(L, pv)) return (
    <section className="u-lock"><div className="u-lock-ic" aria-hidden="true">🌌</div><h1>Tsukuba Learning Universe</h1>
      <p className="u-lead">Your teacher has not opened this yet.<br /><span lang="ja">先生がまだ開けていません。</span></p></section>
  );
  return <>{children}</>;
}

function Shell() {
  const parts = useRoute(); const [a, b, c] = parts; const path = parts.join('/');
  useEffect(() => { window.scrollTo(0, 0); }, [path]);
  /* ⚡ Warm the most common next destinations during browser idle time after Home paints */
  useEffect(() => {
    if (a) return undefined;
    return prefetchOnIdle(() => { void prefetchPlay(); void prefetchUniverse(); }, 1200);
  }, [a]);
  let page: React.ReactNode;
  if (!a) page = <Home />;
  else if (a === 'pass' && b) page = <PassPage id={b} />; /* 🎟️ a friend opens the whole-app pass link */
  else if ((a === 'teacher' || a === 'stats') && activePass()) page = <PassNoTeacher />; /* no teacher settings on a pass device */
  else if (a === 'teacher') page = <Teacher />;
  else if (a === 'stickers') page = <Stickers />;
  else if (a === 'account') page = <Account />;
  else if (a === 'stats') page = <TeacherStats />;
  else if (a === 'numbers') page = <LittleNumberWorld />;
  else if (a === 'funzone') page = <FunZonePage game={b || null} />; /* 🎮 its own page, like Little Explorer World (8 Dec 2026) */
  else if (a === 'universe') { const land = universeLanding(b); page = <UniverseGate><LearningUniversePage initialView={land.view} initialFocus={land.focus} /></UniverseGate>; }
  else if (a === 'microscope') page = <UniverseGate><LearningUniversePage initialView="microscope" initialDiscoveryId={b || null} /></UniverseGate>;
  else if (a === 'daily' && b && gradeOf(b)) page = <Daily gid={b} />;
  else if (gradeOf(a)) page = !b ? <GradePage gid={a} /> : !c ? <UnitPage gid={a} uid={b} /> : <GamePage gid={a} uid={b} game={c} />;
  else page = <Home />;
  /* Keep LearningUniversePage mounted across #/universe/* and #/microscope/* so switching views is instant */
  const shellKey = (a === 'universe' || a === 'microscope') ? 'universe-shell' : path;
  return (
    <div className="ua">
      <Header parts={parts} />
      <main className="u-main" key={shellKey}><Suspense fallback={<Loading />}>{page}</Suspense></main>
      <Footer />
      <TrophyReveal />
    </div>
  );
}
export default function Arcade() {
  return <SettingsProvider><LocksProvider><Shell /></LocksProvider></SettingsProvider>;
}
