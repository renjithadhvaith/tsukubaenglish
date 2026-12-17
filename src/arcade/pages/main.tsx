import { CLAY_COMICS } from '../data/clayComics';
import { useEffect, useMemo, useState } from 'react';
import { DATA, allItemsEverywhere, gradeOf, lockIdFor, parseText, resolveUnit, store, today, unitContent, unitLabel, unitsOf, unitStars, poolFrom, bestStars } from '../lib/core';
import { useLocks } from '../lib/locks';
import { useSettings } from '../lib/settings';
import { go } from '../lib/router';
import { enterGo } from '../lib/enter'; /* 🚪 colour bloom + ✨ chime when opening a grade or unit (Nov 2026) */
import { Gate } from '../components/shell';
import { Pic } from '../components/ui';
import { WodStars } from '../components/WordConstellation'; /* ✨ Word of the Day drawn in the stars (17 Dec 2026) */
import { WordChip, WordCardViewer } from '../components/wordcard'; /* 🃏 word chips + the big word card (13 Nov 2026) */
import { say } from '../lib/speech';
import { dailyDoneToday, streakNow, isNewGame } from '../lib/rewards';
import { GAME_META, TABS, useNeedsReady, loadNeeds, IN_SONG_HUB } from '../games/meta';
import type { Tab } from '../games/meta';
import { fitsGrade, recommendActs, BEST } from '../games/actfit'; /* 🎯 Activities grade fit + ⭐ picks (8 Dec 2026) */
import { actsForUnit } from '../data/unitActs'; /* 🎯 only this unit's activities (15 Dec 2026) */
import { sectionVisible, sectionTimer } from '../lib/sections';
import { partbVisible, usePartBFlags } from '../lib/partbVis';
import { setStudentPreview, useStudentPreview, visibleTo } from '../lib/view';
import { BookletCard } from './booklet';
import { ShareList, ShareBack, codesAllowed } from '../lib/share';
import { FocusDock } from '../games/focus';
import { FunZoneCard, LearningUniverseCard, LiveJoinBar, NumberWorldCard } from '../games/homecards'; /* ⚡ light cards: the games load when opened */
import { LangToggle } from '../games/topbar';
import { MinimizeAllToggle, useMinimizeAll } from '../lib/fold';
import { HomeSearch } from '../components/HomeSearch';

import { TsunagiHello } from '../components/tsunagi'; /* v34: 🐻 Tsunagi greets on Home */
import { GlassCarousel, ViewSwitch, usePickView } from '../components/glasscarousel'; /* v36: 🎠 glass carousel (default) / 🔲 grid */
import type { GcItem } from '../components/glasscarousel';
import { UnitArt } from '../components/unitart'; /* 🖼️ unit pictures in the teacher's picture style (Nov 2026) */
import { usePicMode, PIC_MODE_LABEL } from '../lib/picmode';
import './home.css';
import { useHomeModern, PicStrip } from './homemodern'; /* ✨ modern Home: glass top bar, big headline, picture strip, calm reveal (Nov 2026) */

/** Yellow bar shown to the teacher while previewing the student view. */
export function PreviewBar() {
  const L = useLocks(); const pv = useStudentPreview();
  if (!L.teacher) return null;
  if (!pv) return null;
  return (
    <div className="ua-preview-bar" role="status">
      <span>👀 Student preview: you see only what students see (open grades and units).</span>
      <button className="u-btn" onClick={() => setStudentPreview(false)}>✕ Exit preview</button>
    </div>
  );
}
function CodeToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return <button className="u-btn" onClick={() => set(!on)}>{on ? '🙈 Hide locked ones' : '🔑 I have a code'}</button>;
}

const gc = (gid: string) => `var(--u-${gid})`;
/** JHS-only activities are hidden on elementary unit pages. */
const JHS_ONLY = new Set(['fsw', 'opinion', 'hotseat', 'grammarmagic']);
const HIDE_IF_UNUSED = new Set([
  'trace', 'bubbles', 'picletters', 'showdown', 'papercomic',
  'g3howmany', 'g3listenfind', 'g3train', 'g3missingnum', 'g3qa', 'g3fruitmarket', 'g3shapes', 'g3treasure',
]); // shown only in units it fits

export function Home() {
  useHomeModern();
  const L = useLocks(); const { s } = useSettings();
  const minAll = useMinimizeAll();
  /* ⚡ once Home is on screen, fetch the game checks in the background, so a unit page opens without waiting */
  useEffect(() => { const t = window.setTimeout(() => { void loadNeeds(); }, 1500); return () => window.clearTimeout(t); }, []);
  const all = useMemo(() => allItemsEverywhere(), []);
  /* Word of the Day: real words only (no single letters from the alphabet units) */
  const wodList = useMemo(() => all.filter(i => !/alphabet|letter|abc/i.test(String((i as any).group || '')) && (i.w || '').replace(/[^A-Za-z]/g, '').length >= 2 && !/^([a-z])\s*\1$/i.test((i.w || '').trim())), [all]);
  const wod = wodList.length ? wodList[(today() * 7919) % wodList.length] : (all.length ? all[(today() * 7919) % all.length] : null);
  const streak = streakNow(); const done = dailyDoneToday();
  const lastG = store.get<string>('lastGrade', '');
  const openGrades = DATA.filter((G: any) => L.isOpen(G.id));
  const pv = useStudentPreview(); const [showAll, setShowAll] = useState(false);
  const shown = DATA.filter((G: any) => showAll || visibleTo(L, G.id, pv));
  const [view, setView] = usePickView();
  const picMode = usePicMode();
  const gradeInfo = (G: any) => {
    const words = G.units.reduce((n: number, u: any) => (u.review ? n : n + unitContent(G.id, u).sets.reduce((a, x) => a + x.items.length, 0)), 0);
    const four = G.units.filter((u: any) => !u.review && u.n !== 'Talk').slice(0, 4);
    return { words, four, units: G.units.filter((u: any) => !u.review).length, open: L.isOpen(G.id) };
  };
  /* 🖼️ the first four units as a picture strip, in the picture style the class sees (no raw emoji row) */
  const strip = (G: any, four: any[], cls: string) => <span className={cls + ' ua-strip'} data-vocab="strip" aria-hidden="true">{four.map((u: any) => <span key={u.id} className="ua-strip-tile"><UnitArt gid={G.id} u={u} /></span>)}</span>;
  const gradeCards: GcItem[] = shown.map((G: any) => {
    const I = gradeInfo(G);
    return {
      key: G.id, label: 'Grade ' + G.grade + (I.open ? '' : ' 🔒'), sub: G.book + ' · ' + I.units + ' units, ' + I.words + ' words', color: gc(G.id),
      glow: picMode === 'emoji' ? G.units.find((u: any) => !u.review && u.n !== 'Talk')?.emoji : undefined, go: () => enterGo(G.id, gc(G.id), G.id), goLabel: 'Open Grade ' + G.grade,
      front: (<>
        <span className="gc-book">{G.book}</span>{!I.open && <span className="gc-lock" aria-hidden="true">🔒</span>}
        <span className="gc-num">{G.grade}</span>
        <span className="gc-title">Grade {G.grade}</span>
        {strip(G, I.four, 'gc-em')}
        <span className="gc-meta">{I.units} units · {I.words} words</span>
      </>),
      back: (<>
        <h3>Grade {G.grade} · {G.book}</h3>
        <ul className="gc-ulist">
          {G.units.filter((u: any) => !u.review).map((u: any) => {
            const uOpen = L.isOpen(lockIdFor(G.id, u.id));
            return (
              <li key={u.id}>
                <button
                  type="button"
                  className="gc-ubtn"
                  data-unit-route={`${G.id}/${u.id}`}
                  onClick={e => {
                    e.stopPropagation();
                    enterGo(G.id + '/' + u.id, gc(G.id));
                  }}
                >
                  <b>{u.n === 'Talk' ? '💬' : u.n}</b>
                  <span className="gc-ulist-pic" data-vocab="unit" aria-hidden="true">
                    <UnitArt gid={G.id} u={u} />
                  </span>
                  <span className="gc-ulist-title">{u.title}{uOpen ? '' : ' 🔒'}</span>
                  <span className="gc-ulist-go" aria-hidden="true">›</span>
                </button>
              </li>
            );
          })}
        </ul>
      </>),
    };
  });
  return (
    <div className={minAll ? 'ua-home-min' : ''}>
      <PreviewBar />
      <HomeSearch />
      {L.teacher && !pv && <div className="u-row left ua-pvrow"><button className="u-btn" onClick={() => setStudentPreview(true)}>👀 Preview as student</button></div>}
      {/* 7 Dec 2026 (Renjith): 🖼️ Pictures & look, 🎧 Focus sounds, 🔗 Class link, 🔬 Research Spark and 💬 Question Spark
          moved off Home into the 🔑 Teacher panel (pages/extra.tsx → TeacherTools) */}
      {L.teacher && !pv && <ShareList />}
      <ShareBack />
      <div className="ua-langbar"><MinimizeAllToggle /><LangToggle /></div>
      <BookletCard />
      <LiveJoinBar />
      <TsunagiHello teacher={L.teacher && !pv} />
      <FunZoneCard />
      <NumberWorldCard />
      <LearningUniverseCard />
      <PicStrip />
      <p className="ua-eyebrow">📚 Let’s Try · New Horizon</p>
      <h1 className="u-h1">Pick your grade</h1>
      <p className="u-lead">Every unit has dozens of games and language activities built from that unit’s words and sentences. Choose a book, then a unit, then play.</p>
      <div className="u-today">
        {s.mode === 'tablet' && (
          <div className="u-card u-daily">
            <div className="u-flame" aria-hidden="true">🔥</div>
            <div><h2>Daily Challenge</h2><p>{done ? 'Done for today! Come back tomorrow.' : '8 quick questions. Keep your streak going!'}</p><p className="u-streak">Streak: {streak} {streak === 1 ? 'day' : 'days'}</p></div>
            {!done && (
              <div className="u-row left">
                {(openGrades.length ? openGrades : DATA).map((G: any) => (
                  <button key={G.id} className={'u-btn' + (lastG === G.id ? ' u-main' : '')} style={{ ['--c' as any]: gc(G.id) }} onClick={() => go('daily/' + G.id)}>Grade {G.grade}</button>
                ))}
              </div>
            )}
          </div>
        )}
        {wod && (
          <button className="u-card u-wod" onClick={() => { say(wod.w); try { window.dispatchEvent(new Event('ua-tsu-hop')); } catch { /* ignore */ } }} aria-label={'Word of the day: ' + wod.w + '. Tap to hear it.'}>
            <WodStars word={wod.w} />
            <span className="ua-wodtitle">📖 Word of the Day</span>
            <span className="ua-wod-art"><Pic p={wod.p} w={wod.w} className={/[\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/.test(wod.p) || wod.p.length > 6 ? 'ua-wod-ja' : ''} /></span>
            <span className="ua-wod-words"><b>{wod.w}</b><span className="u-small">Tap to hear it 🔊</span></span>
          </button>
        )}
      </div>
      {L.ready && !shown.length && <p className="u-msg">Nothing is open right now. Your teacher will open your grade in class. 先生が開けるまで待ってね。</p>}
      {shown.length > 0 && <div className="gc-viewrow"><ViewSwitch view={view} set={setView} /></div>}
      {view === 'carousel' && shown.length > 0 && <GlassCarousel id="home" items={gradeCards} start={Math.max(0, shown.findIndex((G: any) => G.id === lastG))} label="Pick your grade" />}
      {view === 'grid' && <div className="u-carts">
        {shown.map((G: any) => {
          const words = G.units.reduce((n: number, u: any) => (u.review ? n : n + unitContent(G.id, u).sets.reduce((a, x) => a + x.items.length, 0)), 0);
          const four = G.units.filter((u: any) => !u.review && u.n !== 'Talk').slice(0, 4);
          const open = L.isOpen(G.id);
          return (
            <button key={G.id} className="u-cart" style={{ ['--c' as any]: gc(G.id) }} onClick={() => enterGo(G.id, gc(G.id), G.id)}>
              <span className="u-cart-book">{G.book}</span>
              <span className="u-cart-num">{G.grade}</span>
              <span className="u-cart-grade">Grade {G.grade} {open ? '' : '🔒'}</span>
              {strip(G, four, 'u-cart-em')}
              <span className="u-cart-meta">{G.units.filter((u: any) => !u.review).length} units, {words} words</span>
            </button>
          );
        })}
      </div>}
      {(pv || (!L.teacher && codesAllowed())) && <div className="u-row">{<CodeToggle on={showAll} set={setShowAll} />}</div>}
      <p className="u-note">Pictures: {PIC_MODE_LABEL[picMode]}. Teachers can change the picture style in 🖼️ Pictures &amp; look, and fix any word with Edit words on a unit page.</p>
      <p className="ua-copy">© 2026 Renji Resources (Renjith). All rights reserved. Games, texts and designs may not be copied or reused without permission.</p>
    </div>
  );
}

export function GradePage({ gid }: { gid: string }) {
  const G: any = gradeOf(gid); const L = useLocks();
  const pv = useStudentPreview(); const [showAll, setShowAll] = useState(false);
  const units = unitsOf(gid).filter(u => showAll || visibleTo(L, lockIdFor(gid, u.id), pv));
  const [view, setView] = usePickView();
  const picMode = usePicMode();
  const unitCards: GcItem[] = units.map(u => {
    const mix = !!(u.review || u.id === 'mix');
    const sets = mix ? [] : unitContent(gid, u).sets; const n = sets.reduce((a, x) => a + x.items.length, 0);
    const st = unitStars(gid, u.id); const open = L.isOpen(lockIdFor(gid, u.id));
    const badge = u.n === 'Talk' ? '💬' : mix ? '★' : u.n;
    const goal = String(u.goal || '').replace(/^Grammar:\s*/, '');
    return {
      key: u.id, label: (u.n === 'Talk' ? 'Talk Tools' : mix ? 'Mix' : 'Unit ' + u.n) + ': ' + u.title + (open ? '' : ' 🔒'), sub: (mix ? 'All units mixed' : n + ' words') + (st ? ' · ⭐ ' + st : ''),
      color: gc(gid), glow: picMode === 'emoji' ? (open ? u.emoji : '🔒') : undefined, go: () => enterGo(gid + '/' + u.id, gc(gid)), goLabel: 'Play this unit',
      front: (<>
        <span className="gc-ubadge">{badge}</span>
        <span className="gc-uemoji" data-vocab="unit" aria-hidden="true">{open ? <UnitArt gid={gid} u={u} /> : '🔒'}</span>
        <span className="gc-utitle">{u.title}</span>
        <span className="gc-usub">{mix ? 'All units mixed' : n + ' words'}{st ? ' · ⭐ ' + st : ''}</span>
      </>),
      back: (<>
        <h3>{u.n === 'Talk' ? '💬 ' : mix ? '★ ' : 'Unit ' + u.n + ' · '}{u.title}</h3>
        {goal && <p>{goal.length > 110 ? goal.slice(0, 107) + '…' : goal}</p>}
        <div className="gc-chips">{sets.flatMap(x => x.items).slice(0, 14).map((it, i) => <span key={i}><Pic p={it.p} w={it.w} />{it.w}</span>)}</div>
      </>),
    };
  });
  return (
    <Gate ids={[gid]}>
      <PreviewBar />
      <div className="ua-langbar"><LangToggle /></div>
      <FocusDock />
      <div className="u-pagehead"><h1>Grade {G.grade}</h1><span className="u-pill" style={{ ['--c' as any]: gc(gid) }}>{G.book}</span></div>
      <p className="u-goal">Choose a unit.</p>
      {!units.length && <p className="u-msg">No units are open yet. Your teacher will open one in class.</p>}
      {units.length > 0 && <div className="gc-viewrow"><ViewSwitch view={view} set={setView} /></div>}
      {view === 'carousel' && units.length > 0 && <GlassCarousel id={'g.' + gid} items={unitCards} label={'Grade ' + G.grade + ' units'} />}
      {view === 'grid' && <div className="u-tiles">
        {units.map(u => {
          const n = u.review || u.id === 'mix' ? 0 : unitContent(gid, u).sets.reduce((a, x) => a + x.items.length, 0);
          const st = unitStars(gid, u.id); const open = L.isOpen(lockIdFor(gid, u.id));
          return (
            <button key={u.id} className="u-tile" style={{ ['--c' as any]: gc(gid) }} onClick={() => enterGo(gid + '/' + u.id, gc(gid))}>
              <span className="u-badge">{u.n === 'Talk' ? '💬' : u.review || u.id === 'mix' ? '★' : u.n}</span>
              <span className="u-t-emoji" data-vocab="unit" aria-hidden="true">{open ? <UnitArt gid={gid} u={u} /> : '🔒'}</span>
              <span className="u-t-title">{u.title}</span>
              <span className="u-t-sub">{u.review || u.id === 'mix' ? 'All units mixed' : n + ' words'}{st ? ', ⭐ ' + st : ''}</span>
            </button>
          );
        })}
      </div>}
      {(pv || (!L.teacher && codesAllowed())) && <div className="u-row left u-gap"><CodeToggle on={showAll} set={setShowAll} /></div>}
      <ClayComicShelf gid={gid} />
    </Gate>
  );
}

/* 📖 Clay Grammar Comics for this grade (Dec 11 2026): their home in the app, so they can be found without search */
function ClayComicShelf({ gid }: { gid: string }) {
  const list = CLAY_COMICS.filter(c => c.grade === gid);
  if (!list.length) return null;
  return (
    <section className="cc-shelf" aria-label="Clay Grammar Comics">
      <h2 className="cc-shelf-h">📖 Clay Grammar Comics <span lang="ja">ねんど まんが</span></h2>
      <div className="u-row left">
        {list.map(c => (
          <button key={c.id} type="button" className="u-btn cc-shelf-btn" style={{ ['--c' as any]: gc(gid) }}
            onClick={() => { void import('../components/tsunagiday/open').then(m => m.openTsunagiDay(undefined, c.id)); }}>
            <b>{c.title}</b> <span className="u-small">· {c.grammar}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function UnitPage({ gid, uid }: { gid: string; uid: string }) {
  const [, force] = useState(0);
  const needsOK = useNeedsReady(); /* ⚡ the game checks load on demand (games/meta.ts) */
  const R = resolveUnit(gid, uid);
  const key = gid + '/' + uid;
  const minAll = useMinimizeAll();
  const [wordsOpen, setWordsOpen] = useState(false);
  useEffect(() => { setWordsOpen(false); }, [key, minAll]);
  const [setIdx, setSetIdxS] = useState<number>(() => store.get<number>('sel.' + key, -1));
  const [tabPick, setTab] = useState<string>(() => store.get<string>('tab', 'Warm up'));
  const [edit, setEdit] = useState(false);
  const [allWords, setAllWords] = useState(false); /* "+N more" opens the full word list (11 Nov 2026: it was not a button) */
  const [card, setCard] = useState<number | null>(null); /* 🃏 tap a word: it opens as a big flashcard (13 Nov 2026) */
  const L = useLocks(); const pv = useStudentPreview();
  const [actsAll, setActsAll] = useState<boolean>(() => !!store.get('actsAll', false));
  const [keyS, setKeyS] = useState<string[]>([]);
  useEffect(() => { let on = true; import('../data/keySentences').then(m => { if (!on) return; const mix = uid === 'mix'; setKeyS(mix ? Object.keys(m.KEY_SENTENCES).filter(k => k.startsWith(gid + '/')).flatMap(k => m.KEY_SENTENCES[k] || []) : m.KEY_SENTENCES[gid + '/' + uid] || []); }).catch(() => {}); return () => { on = false; }; }, [gid, uid]);
  usePartBFlags();
  const openTabs = TABS.filter(t => sectionVisible(L, gid, t, pv));
  const tab: string = openTabs.includes(tabPick as Tab) ? tabPick : (openTabs[0] ?? tabPick);
  const tmr = openTabs.reduce((m, t) => Math.max(m, sectionTimer(L, gid, t)), 0);
  if (!R) return <p className="u-msg">Unit not found.</p>;
  const setSetIdx = (n: number) => { setSetIdxS(n); store.set('sel.' + key, n); };
  const si = setIdx >= R.sets.length ? -1 : setIdx;
  const pool = poolFrom(R, si); const all = poolFrom(R, -1);
  const total = R.sets.reduce((a, x) => a + x.items.length, 0);
  const showWordGrid = !minAll || wordsOpen;
  const pickWordTab = (n: number) => {
    if (minAll) {
      if (!wordsOpen) { setSetIdx(n); setWordsOpen(true); }
      else if (si === n) { setWordsOpen(false); }
      else { setSetIdx(n); }
    } else {
      setSetIdx(n);
    }
  };
  const games0 = GAME_META.filter(g => g.tab === tab && !IN_SONG_HUB.has(g.id) && partbVisible(g.id, L, pv) && !((g.id === 'shop' || JHS_ONLY.has(g.id) || HIDE_IF_UNUSED.has(g.id)) && (!needsOK || g.need(pool, R.sents, all))));
  /* 🎯 Activities: only the ones that fit this grade (teacher: Show all), the unit's ⭐ picks first */
  const isActs = tab === 'Activities'; const grade = Number(R.G.grade) || 0;
  /* 15 Dec 2026: each unit lists only the activities for ITS key sentences (data/unitActs.ts), best first; a unit not in
     the list (a new one) falls back to the grade fit and the ⭐ rules */
  const own = isActs ? actsForUnit(gid + '/' + uid) : null;
  const picks = isActs ? (own ? own.slice(0, 3) : recommendActs(grade, [...keyS, ...R.sents].join('\n'), R.sets.map((x: any) => x.name), BEST[gid + '/' + uid] || [])) : [];
  const fitting = isActs ? (own ? own.map(id => games0.find(g => g.id === id)).filter(Boolean) as typeof games0 : games0.filter(g => fitsGrade(g.id, grade))) : games0;
  const shownActs = isActs && !own && actsAll && L.teacher && !pv ? games0 : fitting;
  const games = isActs ? [...shownActs.filter(g => picks.includes(g.id)).sort((a, b) => picks.indexOf(a.id) - picks.indexOf(b.id)), ...shownActs.filter(g => !picks.includes(g.id))] : games0;
  return (
    <Gate ids={[gid, lockIdFor(gid, uid)]}>
      <PreviewBar />
      <div className="ua-langbar"><MinimizeAllToggle /><LangToggle /></div>
      <FocusDock />
      <div className="u-pagehead"><h1>{R.u.title}</h1><span className="u-pill" style={{ ['--c' as any]: gc(gid) }}>{R.G.book}{R.mix ? '' : ', ' + unitLabel(R.u)}</span></div>
      <p className="u-goal">{R.u.goal}</p>
      {(R.sets.length > 1 || minAll) && total > 0 && (
        <div className="u-chips" role="group" aria-label="Word groups">
          <button className={'u-chip' + (si < 0 && showWordGrid ? ' on' : '')} aria-expanded={showWordGrid && si < 0} style={{ ['--c' as any]: gc(gid) }} onClick={() => pickWordTab(-1)}>All ({total})</button>
          {R.sets.length > 1 && R.sets.map((x, i) => <button key={i} className={'u-chip' + (si === i && showWordGrid ? ' on' : '')} aria-expanded={showWordGrid && si === i} style={{ ['--c' as any]: gc(gid) }} onClick={() => pickWordTab(i)}>{x.name} ({x.items.length})</button>)}
        </div>
      )}
      {showWordGrid && (
        <div className="u-preview">
          {(allWords ? pool : pool.slice(0, 18)).map((it, i) => <WordChip key={i} it={it} onOpen={() => setCard(i)} />)}
          {pool.length > 18 && <button className="u-pv u-pv-more" style={{ fontWeight: 800 }} aria-expanded={allWords} onClick={() => setAllWords(x => !x)}>{allWords ? <>▲ Show fewer <span lang="ja">とじる</span></> : <>+{pool.length - 18} more <span lang="ja">もっと見る</span></>}</button>}
        </div>
      )}
      {card !== null && pool[card] && <WordCardViewer items={pool} index={card} onIndex={setCard} onClose={() => setCard(null)} />}
      <div className="u-tabs" role="tablist">
        {openTabs.map(t => <button key={t} role="tab" aria-selected={tab === t} className={'u-tab' + (tab === t ? ' on' : '')} style={{ ['--c' as any]: gc(gid) }} onClick={() => { setTab(t); store.set('tab', t); }}>{t}</button>)}
      </div>
      {openTabs.length < TABS.length && <p className="u-small ua-secnote">{openTabs.length ? '🧩 Only these sections are open now' + (tmr ? ' (until ' + new Date(tmr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ')' : '') + '.' : '🚧 No sections are open right now. Wait for your teacher.'} <span lang="ja">{openTabs.length ? '今はこの活動だけ。' : '先生を待ってね。'}</span></p>}
      <div className="u-games">
        {openTabs.length > 0 && games.map(g => {
          const st = bestStars(key + '/' + g.id); const fresh = g.isNew && isNewGame(g.id);
          return (
            <button key={g.id} className="u-game" data-game={g.id} style={{ ['--c' as any]: gc(gid) }} onClick={() => go(key + '/' + g.id)}>
              {fresh && <span className="u-new">NEW</span>}
              {picks.includes(g.id) && <span className="u-new u-pick" title="Best for this unit">⭐ Best for this unit</span>}
              {isActs && !fitsGrade(g.id, grade) && <span className="u-new u-offgrade" title="Not for this grade">🔼 Above / below this grade</span>}
              <span className="u-ge" aria-hidden="true">{g.emoji}</span>
              <h3>{g.name}</h3><p>{g.desc}</p>
              <span className="u-gmeta"><span className="u-pill">{g.modes}</span><span className="u-gstars" aria-label={st + ' stars'}>{'★'.repeat(st)}<i>{'★'.repeat(3 - st)}</i></span></span>
            </button>
          );
        })}
      </div>
      {isActs && own && !fitting.length && <p className="u-msg">🔤 This unit’s practice is in the Games tab. <span lang="ja">この単元はゲームのタブで練習しよう。</span></p>}
      {isActs && !own && L.teacher && !pv && games0.length > fitting.length && <div className="u-row left u-gap"><button className="u-btn" onClick={() => { setActsAll(v => { store.set('actsAll', !v); return !v; }); }}>{actsAll ? '🎯 Show only activities for Grade ' + grade : '👀 Show all ' + games0.length + ' activities (' + (games0.length - fitting.length) + ' are for other grades)'}</button></div>}
      {!R.mix && <div className="u-row left u-gap"><button className="u-btn" onClick={() => setEdit(true)}>✎ Edit words</button>{R.edited && <span className="u-pill">Edited</span>}</div>}
      {edit && <Editor gid={gid} uid={uid} text={R.text} sents={R.sents} onClose={() => { setEdit(false); force(x => x + 1); }} />}
    </Gate>
  );
}

function Editor({ gid, uid, text, sents, onClose }: { gid: string; uid: string; text: string; sents: string[]; onClose: () => void }) {
  const [t, setT] = useState(text); const [s, setS] = useState(sents.join('\n')); const [err, setErr] = useState('');
  const key = 'edit.' + gid + '.' + uid;
  return (
    <div className="u-veil" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="u-dlg" role="dialog" aria-modal="true" aria-label="Edit words">
        <h2>Edit words</h2>
        <p>One word per line: <b>word | picture | Japanese | price</b> (price is optional). Start a group with <b># Group name</b>. You can paste rows from Excel (columns in the same order). Edits stay on this device.</p>
        <label htmlFor="ew">Words</label><textarea id="ew" value={t} onChange={e => setT(e.target.value)} spellCheck={false} />
        <label htmlFor="es">Sentences (one per line)</label><textarea id="es" className="short" value={s} onChange={e => setS(e.target.value)} spellCheck={false} />
        {err && <p className="u-msg">{err}</p>}
        <div className="u-row left">
          <button className="u-btn u-main" onClick={() => { if (!parseText(t).length) { setErr('Please keep at least one word.'); return; } store.set(key, { text: t, sents: s.split(/\r?\n/).map(x => x.trim()).filter(Boolean) }); onClose(); }}>Save</button>
          <button className="u-btn" onClick={onClose}>Cancel</button>
          <button className="u-btn" onClick={() => { store.del(key); onClose(); }}>Reset to original</button>
        </div>
      </div>
    </div>
  );
}
