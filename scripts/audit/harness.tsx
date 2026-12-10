import React, { Component, Suspense, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/arcade/arcade.css';
import { injectHomeStyles } from '../../src/arcade/homestyles';
import { SettingsProvider } from '../../src/arcade/lib/settings';
import { LocksProvider } from '../../src/arcade/lib/locks';
import { DATA } from '../../src/arcade/data/units';
import { poolFrom, resolveUnit } from '../../src/arcade/lib/core';
import { GAME_META, provideNeeds } from '../../src/arcade/games/meta';
import * as needsMod from '../../src/arcade/games/needsHeavy';
import type { GameCtx } from '../../src/arcade/games/types';
import { Flash, Memory, Listen, Bingo, Sentence, Quiz } from '../../src/arcade/games/classic';
import { Balloon, Whack, Karuta, Bomb, Beat, Mystery, Sound, Spell, Wheel, Shop } from '../../src/arcade/games/fun';
import { SENTENCE_GAMES } from '../../src/arcade/games/sentences';
import { FUN_UNIT_GAMES } from '../../src/arcade/games/funzone';
import { CLASSIC_GAMES } from '../../src/arcade/games/classics';
import { SHAPE_ACTS } from '../../src/arcade/games/shapeact';

provideNeeds(needsMod);
injectHomeStyles();

const CORE_GAMES: Record<string, React.FC<{ ctx: GameCtx }>> = {
  flash: Flash, memory: Memory, listen: Listen, bingo: Bingo, sent: Sentence, quiz: Quiz,
  balloon: Balloon, whack: Whack, karuta: Karuta, bomb: Bomb, beat: Beat, mystery: Mystery,
  sound: Sound, spell: Spell, wheel: Wheel, shop: Shop,
};

const ALL_COMPS: Record<string, React.ComponentType<{ ctx: GameCtx }>> = {
  ...CORE_GAMES,
  ...SENTENCE_GAMES,
  ...(CLASSIC_GAMES as any),
  ...(SHAPE_ACTS as any),
  ...(FUN_UNIT_GAMES || {}),
};

// Candidate units ordered to cover every grade/unit need cleanly
const CANDIDATE_UNITS: [string, string][] = [
  ['g5', 'u1'], ['g5', 'u6'], ['g4', 'u7'], ['g4', 'u8'], ['g6', 'u2'], ['g6', 'u8'],
  ['g3', 'u3'], ['g3', 'u5'], ['g3', 'u6'], ['g3', 'u7'], ['g3', 'u8'], ['g3', 'u9'],
  ['g7', 'u1'], ['g7', 'u3'], ['g7', 'u9'], ['g8', 'u1'], ['g8', 'u5'], ['g9', 'u1'],
];

function pickUnitFor(gameId: string): { gid: string; uid: string; grade: number; needMsg: string | null } {
  const meta = GAME_META.find(g => g.id === gameId);
  const prevHash = window.location.hash;
  for (const [gid, uid] of CANDIDATE_UNITS) {
    const R = resolveUnit(gid, uid);
    if (!R) continue;
    if (!meta) return { gid, uid, grade: R.G.grade, needMsg: null };
    try {
      window.location.hash = `#/${gid}/${uid}/${gameId}`;
      const pool = poolFrom(R, -1);
      const msg = meta.need(pool, R.sents, pool);
      if (!msg) return { gid, uid, grade: R.G.grade, needMsg: null };
    } catch {
      // try next unit
    }
  }
  window.location.hash = prevHash;
  // Fallback to g5/u1
  const R = resolveUnit('g5', 'u1')!;
  let needMsg: string | null = null;
  if (meta) {
    try {
      window.location.hash = `#/g5/u1/${gameId}`;
      const pool = poolFrom(R, -1);
      needMsg = meta.need(pool, R.sents, pool);
    } catch (e: any) {
      needMsg = String(e?.message || e);
    }
  }
  return { gid: 'g5', uid: 'u1', grade: 5, needMsg };
}

// Build complete deduplicated catalog of React games
const seenIds = new Set<string>();
const CATALOG: Array<{ id: string; name: string; tab: string; gid: string; uid: string; grade: number; needMsg: string | null; hasComp: boolean }> = [];

for (const m of GAME_META) {
  if (seenIds.has(m.id)) continue;
  seenIds.add(m.id);
  const picked = pickUnitFor(m.id);
  CATALOG.push({
    id: m.id,
    name: m.name,
    tab: m.tab,
    ...picked,
    hasComp: Boolean(ALL_COMPS[m.id]),
  });
}
for (const id of Object.keys(ALL_COMPS)) {
  if (seenIds.has(id)) continue;
  seenIds.add(id);
  const picked = pickUnitFor(id);
  CATALOG.push({
    id,
    name: id,
    tab: 'Extra',
    ...picked,
    hasComp: true,
  });
}

(window as any).__AUDIT_CATALOG__ = CATALOG;

class ErrorBoundary extends Component<{ game: string; children: React.ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { err: String((e as any)?.stack || (e as any)?.message || e) };
  }
  render() {
    if (this.state.err) {
      return <div data-audit-error="true" style={{ padding: 16, color: '#b91c1c', background: '#fef2f2' }}>CRASH in {this.props.game}: {this.state.err}</div>;
    }
    return this.props.children;
  }
}

function AuditApp() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('catalog') === '1') {
    return <pre id="audit-catalog">{JSON.stringify(CATALOG, null, 2)}</pre>;
  }
  const game = params.get('game') || '';
  const entry = CATALOG.find(c => c.id === game);
  const gid = params.get('gid') || entry?.gid || 'g5';
  const uid = params.get('uid') || entry?.uid || 'u1';
  const Comp = ALL_COMPS[game];

  useEffect(() => {
    window.location.hash = `#/${gid}/${uid}/${game}`;
  }, [gid, uid, game]);

  const R = resolveUnit(gid, uid) || resolveUnit('g5', 'u1')!;
  const all = poolFrom(R, -1);
  const ctx: GameCtx = {
    gid,
    grade: R.G.grade,
    pool: all,
    all,
    sents: R.sents,
    choice: R.u.choice === 'word' ? 'word' : 'pic',
    tv: window.innerWidth >= 1024,
    relax: false,
    speech: false,
    color: `var(--u-${gid})`,
    record() {},
    finish() {},
  };

  if (!Comp) {
    return <div data-audit-error="true">Component not found for game: {game}</div>;
  }

  return (
    <SettingsProvider>
      <LocksProvider>
        <div className="u-wrap" style={{ minHeight: '100vh' }}>
          <div className="u-stage" style={{ ['--c' as any]: `var(--u-${gid})` }}>
            <ErrorBoundary game={game}>
              <Suspense fallback={<div data-audit-suspense="true">Loading…</div>}>
                <Comp ctx={ctx} />
              </Suspense>
            </ErrorBoundary>
          </div>
        </div>
      </LocksProvider>
    </SettingsProvider>
  );
}

createRoot(document.getElementById('root')!).render(<AuditApp />);
