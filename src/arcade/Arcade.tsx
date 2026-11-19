import React, { useEffect, lazy, Suspense } from 'react';
import './arcade.css';
import { injectHomeStyles } from './homestyles';
import { SettingsProvider } from './lib/settings';
import { LocksProvider } from './lib/locks';
import { useRoute } from './lib/router';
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
const LittleNumberWorld = lazy(() => import('./games/littlenumberworld').then(m => ({ default: m.LittleNumberWorld })));
const LearningUniversePage = lazy(() => import('./universe/LearningUniversePage').then(m => ({ default: m.LearningUniversePage })));
const Loading = () => <p role="status" className="u-center" style={{ padding: '3rem 1rem', opacity: 0.6, fontWeight: 700 }}>Loading… 読み込み中</p>;
import { TrophyReveal } from './components/trophy';
import { startTown } from './games/townskin';
import { startAppMode } from './games/appmode';
import { startJuice } from './lib/juice';
/* 🌆 town skins, 🎮 app mode and ✨ effects start with the app. They used to start only because the game list happened
   to load games/sentences.tsx at startup; since the games load on demand (15 Nov 2026) they start here (each runs once). */
injectHomeStyles(); /* 🎨 every stylesheet Home relied on, in the old order (homestyles.ts). Called, not just imported: package.json says sideEffects:false, so a bare import is dropped from the build. */
startTown(); startAppMode(); startJuice();

function Shell() {
  const parts = useRoute(); const [a, b, c] = parts; const path = parts.join('/');
  useEffect(() => { window.scrollTo(0, 0); }, [path]);
  let page: React.ReactNode;
  if (!a) page = <Home />;
  else if (a === 'teacher') page = <Teacher />;
  else if (a === 'stickers') page = <Stickers />;
  else if (a === 'account') page = <Account />;
  else if (a === 'stats') page = <TeacherStats />;
  else if (a === 'numbers') page = <LittleNumberWorld />;
  else if (a === 'universe') page = <LearningUniversePage initialView="universe" />;
  else if (a === 'microscope') page = <LearningUniversePage initialView="microscope" initialDiscoveryId={b || null} />;
  else if (a === 'daily' && b && gradeOf(b)) page = <Daily gid={b} />;
  else if (gradeOf(a)) page = !b ? <GradePage gid={a} /> : !c ? <UnitPage gid={a} uid={b} /> : <GamePage gid={a} uid={b} game={c} />;
  else page = <Home />;
  return (
    <div className="ua">
      <Header parts={parts} />
      <main className="u-main" key={path}><Suspense fallback={<Loading />}>{page}</Suspense></main>
      <Footer />
      <TrophyReveal />
    </div>
  );
}
export default function Arcade() {
  return <SettingsProvider><LocksProvider><Shell /></LocksProvider></SettingsProvider>;
}
