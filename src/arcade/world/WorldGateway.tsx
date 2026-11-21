/* 🗺️ Tsukuba English World Gateway (Nov 2026) — on Home, just below Tsunagi's island.
   A clay map of the Tsukuba English world: Mount Tsukuba's twin peaks at the top, a river running down from the
   saddle between them, and six islands along it. Each island is a real place in the app (gatewayDestinations.ts);
   the water, wooden bridges and footpaths between them are the real links between those places (CONNECTIONS).
   - Tap / click / Enter on an island: Gama-chan (the Learning Rivers' guide) walks over and reacts, the island's
     links light up, and the signboard below says where it leads, with buttons into the existing pages.
   - ← → ↑ ↓ move between islands; Esc closes the signboard.
   - 🌫️ Learning Rivers, Discovery Island and the Explorer's Map follow the existing 🌌 switch (home#universe):
     students see them in the mist until the teacher opens the Learning Universe. Nothing new is stored anywhere.
   - Tsunagi stays on his own 3D island above; this map never draws a second Tsunagi or a second island.
   - Still (no walking, no water flow, no drifting mist) with "reduce motion" or 🎛️ Effects off.
   - Wide layout on desktop, tablets and the classroom projector (📺 TV mode or ?view=projector); a tall, winding
     layout on phones. Loaded on demand from Home (pages/main.tsx), so Home itself does not get heavier. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DATA, lockIdFor, store, unitsOf } from '../lib/core';
import { useLocks } from '../lib/locks';
import { go } from '../lib/router';
import { streakNow } from '../lib/rewards';
import { universeForStudents, universeVisible } from '../lib/universeVis';
import { useStudentPreview, visibleTo } from '../lib/view';
import { still } from '../components/island/kit';
import { openTsunagiDay } from '../components/tsunagiday/open';
import { openTsunagiPlanet } from '../components/open';
import { FUN_GAME_COUNT, funZoneGrades, openFunZone } from '../games/homecards';
import { GamaChanRig, type GamaAnim } from '../universe/GamaChanRig';
import '../universe/livingRivers.css'; /* Gama-chan's own animations live there */
import {
  DEST_IDS, MIST_NOTE, MIST_NOTE_TEACHER, buildGateway, connectionsOf, destMeta,
  type Bi, type DestId, type Destination, type GatewayAction, type GatewayFacts,
} from './gatewayDestinations';
import { LAYOUTS, connPaths, dockAt, layoutFor, sourceStream, type LayoutName } from './gatewayLayout';
import { Backdrop, ConnectionArt, IslandArt, MEADOW_TREES, SourceStream, Tree, WorldDefs } from './WorldArt';
import './worldGateway.css';

const KIND_ICON = { water: '〰️', bridge: '🌉', trail: '👣' } as const;
const KIND_WORD: Record<'water' | 'bridge' | 'trail', Bi> = {
  water: { en: 'River', ja: '川' }, bridge: { en: 'Bridge', ja: '橋' }, trail: { en: 'Footpath', ja: '小道' },
};
const ARRIVE: Record<DestId, GamaAnim> = { home: 'hop', library: 'look', arcade: 'celebrate', rivers: 'hop', discovery: 'discover', map: 'point' };
const HELLO: Bi = { en: 'Where shall we go?', ja: 'どこへ行こうか？' };
const MISTY: Bi = { en: "It's misty! Ask your teacher.", ja: 'きりだね。先生にきいてみよう。' };

/** 🔢 units with at least one star recorded on this device (real records only) */
function unitsWithStars(): number {
  const m = store.get<Record<string, number>>('stars', {});
  const seen = new Set<string>();
  for (const k of Object.keys(m)) { if ((m[k] ?? 0) > 0) { const [g, u] = k.split('/'); if (g && u) seen.add(g + '/' + u); } }
  return seen.size;
}

function useHtmlClass(cls: string): boolean {
  const read = () => (typeof document !== 'undefined' && document.documentElement.classList.contains(cls));
  const [on, setOn] = useState(read);
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return undefined;
    const mo = new MutationObserver(() => setOn(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return on;
}
const projectorHash = () => (typeof location !== 'undefined' && /[?&]view=projector\b/.test(location.hash));

function Bil({ t, cls = '' }: { t: Bi; cls?: string }) {
  return <span className={cls}><span lang="en">{t.en}</span> <span lang="ja" className="wg-ja">{t.ja}</span></span>;
}

export function WorldGateway() {
  const L = useLocks(); const pv = useStudentPreview();
  const tv = useHtmlClass('ua-tv');
  const projector = tv || projectorHash();
  const teacherView = !!L.teacher && !pv;

  /* ---------- real facts → destinations */
  const [uStats, setUStats] = useState<GatewayFacts['universe']>(null);
  const universeOpen = universeVisible(L, pv);
  useEffect(() => {
    if (!universeOpen || uStats) return undefined;
    let dead = false;
    /* the Learning Universe's own counts, read once the map is on screen (never a hard-coded number) */
    const t = window.setTimeout(() => {
      import('../universe/learningGraph').then(m => {
        if (dead) return; const u = m.buildLearningUniverse();
        setUStats({ rivers: u.stats.riverCount, discoveries: u.stats.discoveryCount, units: u.stats.unitCount, skills: u.stats.skillCount });
      }).catch(() => { /* the counts are optional */ });
    }, 900);
    return () => { dead = true; window.clearTimeout(t); };
  }, [universeOpen, uStats]);

  const lockSig = JSON.stringify(L.rows ?? {}) + (L.teacher ? 'T' : '') + (L.ready ? 'R' : '');
  const dests = useMemo<Destination[]>(() => {
    const grades = (DATA as any[]).filter(G => visibleTo(L, G.id, pv)).map(G => ({ id: G.id as string, grade: G.grade as number }));
    const facts: GatewayFacts = {
      universeOpen, teacher: teacherView, previewing: pv, grades,
      firstUnit: gid => unitsOf(gid).find((u: any) => !u.review && u.id !== 'mix' && u.n !== 'Talk' && visibleTo(L, lockIdFor(gid, u.id), pv))?.id ?? null,
      lastGrade: store.get<string>('lastGrade', ''),
      funGrades: funZoneGrades(L).length, funGameCount: FUN_GAME_COUNT,
      unitsWithStars: unitsWithStars(), streak: streakNow(), universe: uStats,
    };
    return buildGateway(facts);
  }, [lockSig, pv, universeOpen, teacherView, uStats]); // eslint-disable-line react-hooks/exhaustive-deps
  const byId = useMemo(() => Object.fromEntries(dests.map(d => [d.id, d])) as Record<DestId, Destination>, [dests]);
  /* the teacher sees the 🌌 islands open; tell them when students still see mist */
  const studentsSeeMist = teacherView && !universeForStudents(L);

  /* ---------- layout follows the width of the map itself */
  const rootRef = useRef<HTMLElement | null>(null);
  const [width, setWidth] = useState(960);
  useEffect(() => {
    const el = rootRef.current; if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth || 960);
    measure();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); }
    const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect();
  }, []);
  const layoutName: LayoutName = layoutFor(width, projector);
  const LY = LAYOUTS[layoutName];
  const paths = useMemo(() => connPaths(LY), [LY]);
  const stream = useMemo(() => sourceStream(LY), [LY]);

  /* ---------- selection, hover and Gama-chan */
  const [sel, setSel] = useState<DestId | null>(null);
  const [hover, setHover] = useState<DestId | null>(null);
  const [gamaAt, setGamaAt] = useState<DestId>('home');
  const [anim, setAnim] = useState<GamaAnim>('idle');
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [line, setLine] = useState<Bi>(HELLO);
  const [walking, setWalking] = useState(false);
  const timers = useRef<number[]>([]);
  const clearTimers = () => { timers.current.forEach(t => window.clearTimeout(t)); timers.current = []; };
  useEffect(() => () => clearTimers(), []);
  const calm = still();
  const btnRefs = useRef<Partial<Record<DestId, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLDivElement | null>(null);

  const choose = useCallback((id: DestId) => {
    clearTimers();
    const d = byId[id]; const meta = destMeta(id);
    const from = LY.at[gamaAt], to = LY.at[id];
    if (to.x !== from.x) setFacing(to.x > from.x ? 'right' : 'left');
    setSel(id);
    const arrive = () => { setWalking(false); setAnim(d.locked ? 'think' : ARRIVE[id]); setLine(d.locked ? MISTY : meta.gama); };
    if (still() || id === gamaAt) { setGamaAt(id); arrive(); }
    else {
      setGamaAt(id); setWalking(true); setAnim('walk'); setLine({ en: '…', ja: '' });
      timers.current.push(window.setTimeout(arrive, 900));
    }
    timers.current.push(window.setTimeout(() => setAnim('idle'), 4200));
    /* on a phone the signboard is below the map: bring it up (it never moves on wide screens) */
    if (layoutName === 'tall') {
      window.setTimeout(() => { try { panelRef.current?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'nearest' }); } catch { /* ignore */ } }, 60);
    }
  }, [byId, LY, gamaAt, layoutName]);

  const peek = (id: DestId | null) => {
    setHover(id);
    if (!id || walking || id === gamaAt) return;
    const from = LY.at[gamaAt], to = LY.at[id];
    if (to.x !== from.x) setFacing(to.x > from.x ? 'right' : 'left');
    if (!calm) setAnim('look');
  };

  const onKey = (e: React.KeyboardEvent, id: DestId) => {
    const i = DEST_IDS.indexOf(id);
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % DEST_IDS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + DEST_IDS.length) % DEST_IDS.length;
    else if (e.key === 'Escape') { setSel(null); setLine(HELLO); return; }
    if (n < 0) return;
    e.preventDefault();
    const next = DEST_IDS[n] as DestId; btnRefs.current[next]?.focus();
  };

  const run = (a: GatewayAction) => {
    const smooth: ScrollBehavior = still() ? 'auto' : 'smooth';
    if (a.kind === 'route') { go(a.route); return; }
    if (a.kind === 'funzone') {
      openFunZone();
      window.setTimeout(() => { const el = document.querySelector('.fz-zone') || document.querySelector('.fz-card'); try { el?.scrollIntoView({ behavior: smooth, block: 'start' }); } catch { /* ignore */ } }, 400);
      return;
    }
    if (a.kind === 'comic') { if (a.which === 'day') void openTsunagiDay(); else void openTsunagiPlanet(); return; }
    const el = a.target === 'island' ? (document.querySelector('.tsu-hello') || document.querySelector('.u-main')) : document.querySelector('.u-main .u-h1');
    try { el?.scrollIntoView({ behavior: smooth, block: 'start' }); } catch { /* ignore */ }
  };

  const focusId = sel ?? hover;
  const lit = useMemo(() => new Set(focusId ? connectionsOf(focusId).map(c => c.from + '>' + c.to) : []), [focusId]);
  const pct = (v: number, of: number) => (v / of) * 100 + '%';
  const dock = dockAt(LY, gamaAt);
  const gamaSize = Math.round(Math.max(46, Math.min(96, width * (layoutName === 'tall' ? 0.13 : 0.066))));
  const D = sel ? byId[sel] : null;

  return (
    <section
      ref={rootRef}
      className={`wg-root wg-${layoutName}${projector ? ' wg-projector' : ''}${calm ? ' wg-still' : ''}${focusId ? ' has-focus' : ''}`}
      data-testid="world-gateway" data-layout={layoutName} aria-labelledby="wg-title"
    >
      <header className="wg-head">
        <p className="wg-eyebrow"><span lang="en">🗺️ Tsukuba English World</span> <span lang="ja">つくばイングリッシュ・ワールド</span></p>
        <h2 id="wg-title" className="wg-title"><span lang="en">Where shall we explore?</span> <span lang="ja" className="wg-ja">どこをたんけんする？</span></h2>
        <p className="wg-lead"><span lang="en">Every island is a real place in Tsukuba English. Follow the river to see how they connect.</span> <span lang="ja" className="wg-ja">川をたどると、つながりが見えるよ。</span></p>
      </header>

      <div className="wg-map" style={{ aspectRatio: `${LY.w} / ${LY.h}` }}>
        <svg className="wg-svg" viewBox={`0 0 ${LY.w} ${LY.h}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <WorldDefs />
          <Backdrop L={LY} />
          <SourceStream d={stream} />
          {paths.filter(p => p.conn.kind === 'water').map(p => <ConnectionArt key={p.key} c={p} state={!focusId ? 'rest' : lit.has(p.key) ? 'on' : 'off'} />)}
          {paths.filter(p => p.conn.kind !== 'water').map(p => <ConnectionArt key={p.key} c={p} state={!focusId ? 'rest' : lit.has(p.key) ? 'on' : 'off'} />)}
          {MEADOW_TREES[layoutName].map((t, i) => <Tree key={i} x={t.x} y={t.y} s={t.s} kind={t.k} />)}
          {DEST_IDS.map(id => <IslandArt key={id} id={id} x={LY.at[id].x} y={LY.at[id].y} r={LY.r} locked={byId[id].locked} active={focusId === id} />)}
        </svg>

        {/* the islands' real buttons, laid over the picture */}
        <div className="wg-hits" role="group" aria-label="Tsukuba English World islands">
          {DEST_IDS.map(id => {
            const d = byId[id]; const p = LY.at[id];
            return (
              <button
                key={id} type="button" ref={el => { btnRefs.current[id] = el; }}
                className={`wg-isle wg-isle-${id}${d.locked ? ' is-locked' : ''}${sel === id ? ' is-sel' : ''}`}
                style={{ left: pct(p.x, LY.w), top: pct(p.y, LY.h), width: pct(LY.r * 2.5, LY.w) }}
                aria-pressed={sel === id} aria-controls="wg-board"
                aria-label={`${d.en} (${d.ja})${d.locked ? ': in the mist, your teacher can open it' : ''}`}
                data-testid={'wg-isle-' + id}
                onClick={() => choose(id)} onKeyDown={e => onKey(e, id)}
                onPointerEnter={() => peek(id)} onPointerLeave={() => peek(null)} onFocus={() => peek(id)} onBlur={() => peek(null)}
              >
                <span className="wg-sign" aria-hidden="true">
                  <span className="wg-sign-board">
                    <span className="wg-sign-em">{d.locked ? '🌫️' : d.emoji}</span>
                    <span className="wg-sign-txt"><b lang="en">{d.en}</b><span lang="ja">{d.ja}</span></span>
                  </span>
                  <span className="wg-sign-post" />
                </span>
              </button>
            );
          })}
        </div>

        {/* 🐸 Gama-chan, the little guide */}
        <div
          className={`wg-gama${walking ? ' is-walking' : ''}${dock.x < LY.w * 0.26 ? ' is-left' : dock.x > LY.w * 0.74 ? ' is-right' : ''}`}
          style={{ left: pct(dock.x, LY.w), top: pct(dock.y, LY.h), width: gamaSize }}
          data-testid="wg-gama" data-at={gamaAt}
        >
          <div className="wg-bubble" role="status" aria-live="polite"><Bil t={line} /></div>
          <GamaChanRig anim={anim} facing={facing} view="three-quarter" size={gamaSize} paused={calm} label="Gama-chan, your guide" />
        </div>
      </div>

      {studentsSeeMist && (
        <p className="wg-teachernote" data-testid="wg-teacher-note">🌫️ <Bil t={{ en: 'Students see Learning Rivers, Discovery Island and the Explorer’s Map in the mist. Open them on the Teacher page → 🌌 Tsukuba Learning Universe.', ja: '生徒には3つの島がきりの中に見えます。先生ページの 🌌 で開けられます。' }} /></p>
      )}

      {/* the signboard: where the chosen island leads */}
      <div id="wg-board" ref={panelRef} className={'wg-board' + (D ? ' wg-board-' + D.id : '')} data-testid="wg-board" aria-live="polite">
        {!D && (
          <div className="wg-board-intro">
            <p className="wg-board-hint"><Bil t={{ en: 'Tap an island to see where it leads.', ja: '島をタップしてみよう。' }} /></p>
            <ul className="wg-legend" aria-label="Map key">
              {(['water', 'bridge', 'trail'] as const).map(k => (
                <li key={k} className={'wg-legend-' + k}><span className="wg-legend-sw" aria-hidden="true" /> <Bil t={k === 'water' ? { en: 'River: one place flows into the next', ja: '川：つぎの場所へながれる' } : k === 'bridge' ? { en: 'Bridge: leads straight across', ja: '橋：まっすぐつながる' } : { en: 'Footpath: linked ideas', ja: '小道：つながるアイデア' }} /></li>
              ))}
            </ul>
          </div>
        )}
        {D && (
          <div className="wg-board-in" data-testid={'wg-board-' + D.id}>
            <div className="wg-board-head">
              <span className="wg-board-em" aria-hidden="true">{D.locked ? '🌫️' : D.emoji}</span>
              <div>
                <h3 className="wg-board-title"><span lang="en">{D.en}</span> <span lang="ja" className="wg-ja">{D.ja}</span></h3>
                <p className="wg-board-tag"><Bil t={D.tagline} /></p>
              </div>
              <button type="button" className="u-btn wg-close" onClick={() => { setSel(null); setLine(HELLO); btnRefs.current[D.id]?.focus(); }} aria-label="Close the signboard">✕</button>
            </div>

            {D.locked && (
              <p className="wg-mistnote" data-testid="wg-mist-note">☁️ <Bil t={MIST_NOTE} /></p>
            )}
            {!D.locked && D.universe && studentsSeeMist && <p className="wg-mistnote is-teacher">👀 <Bil t={MIST_NOTE_TEACHER} /></p>}
            {D.status && <p className="wg-status" data-testid="wg-status"><Bil t={D.status} /></p>}

            {D.links.length > 0 && (
              <div className="wg-links">
                {D.links.map((k, i) => (
                  <button key={k.id} type="button" className={'u-btn wg-link' + (i === 0 ? ' u-main' : '')} data-testid={'wg-link-' + k.id} onClick={() => run(k.action)}>
                    <span aria-hidden="true">{k.emoji}</span> <span lang="en">{k.en}</span> <span lang="ja" className="wg-ja">{k.ja}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="wg-conns">
              <h4><span lang="en">How it connects</span> <span lang="ja" className="wg-ja">つながり</span></h4>
              <ul>
                {connectionsOf(D.id).map(c => {
                  const other = c.from === D.id ? c.to : c.from; const o = byId[other];
                  return (
                    <li key={c.from + c.to} className={'wg-conn-li is-' + c.kind}>
                      <span className="wg-conn-ic" aria-hidden="true">{KIND_ICON[c.kind]}</span>
                      <span className="wg-conn-txt">
                        <span className="wg-conn-kind"><Bil t={KIND_WORD[c.kind]} /> {c.from === D.id ? '→' : '←'} </span>
                        <button type="button" className="wg-conn-go" onClick={() => { choose(other); btnRefs.current[other]?.focus(); }}>{o.locked ? '🌫️' : o.emoji} {o.en}</button>
                        <span className="wg-conn-why"><Bil t={c} /></span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default WorldGateway;
