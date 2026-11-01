import React, { useEffect } from 'react';
import './arcade.css';
import { SettingsProvider } from './lib/settings';
import { LocksProvider } from './lib/locks';
import { useRoute } from './lib/router';
import { gradeOf } from './lib/core';
import { Header, Footer } from './components/shell';
import { Home, GradePage, UnitPage } from './pages/main';
import { GamePage, Daily } from './pages/play';
import { Stickers, Teacher } from './pages/extra';
import { Account } from './pages/account';
import { TeacherStats } from './pages/stats';
import { TrophyReveal } from './components/trophy';

function Shell() {
  const parts = useRoute(); const [a, b, c] = parts; const path = parts.join('/');
  useEffect(() => { window.scrollTo(0, 0); }, [path]);
  let page: React.ReactNode;
  if (!a) page = <Home />;
  else if (a === 'teacher') page = <Teacher />;
  else if (a === 'stickers') page = <Stickers />;
  else if (a === 'account') page = <Account />;
  else if (a === 'stats') page = <TeacherStats />;
  else if (a === 'daily' && b && gradeOf(b)) page = <Daily gid={b} />;
  else if (gradeOf(a)) page = !b ? <GradePage gid={a} /> : !c ? <UnitPage gid={a} uid={b} /> : <GamePage gid={a} uid={b} game={c} />;
  else page = <Home />;
  return (
    <div className="ua">
      <Header parts={parts} />
      <main className="u-main" key={path}>{page}</main>
      <Footer />
      <TrophyReveal />
    </div>
  );
}
export default function Arcade() {
  return <SettingsProvider><LocksProvider><Shell /></LocksProvider></SettingsProvider>;
}
