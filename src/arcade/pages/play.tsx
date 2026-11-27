import React, { useEffect, useMemo, useState } from 'react';
import { takeReturn } from '../lib/returnTo';
import { Item, gradeOf, lockIdFor, poolFrom, resolveUnit, saveStars, starsFor, store, unitsOf, unitContent, pickDistinct, shuffle, picWord, whatQ } from '../lib/core';
import { useSettings } from '../lib/settings';
import { useLocks } from '../lib/locks';
import { partbVisible, usePartBFlags } from '../lib/partbVis';
import { useStudentPreview } from '../lib/view';
import { go } from '../lib/router';
import { Gate, Results } from '../components/shell';
import { SectionGate } from './sections';
import { Options, Pic, Progress, Scoreboard, useKey } from '../components/ui';
import { say, stopSpeech, canRecognize } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { GAME_META, provideNeeds } from '../games/meta';
import * as needsMod from '../games/needsHeavy';
provideNeeds(needsMod); /* ⚡ the game player carries the game checks itself, so they are ready at once */
import { GameCtx } from '../games/types';
import { Flash, Memory, Listen, Bingo, Sentence, Quiz } from '../games/classic';
import { Balloon, Whack, Karuta, Bomb, Beat, Mystery, Sound, Spell, Wheel, Shop } from '../games/fun';
import { markDailyDone, srsPick, srsRecord, streakDone } from '../lib/rewards';
import { SENTENCE_GAMES } from '../games/sentences';
import { FUN_UNIT_GAMES } from '../games/funzone'; /* looked up at render time: safe even with the funzone ↔ meta ↔ sentences import loop */
import { GameHelp } from '../games/help';
import { logAttempt, logAnswer } from '../lib/tracking';
import { isDemo, DemoButton, DemoRibbon } from '../lib/demo';
import { ShareGate, ShareButton, activeShare } from '../lib/share';
import { KnobsButton } from '../components/knobs';
import { vpWarm } from '../lib/voicepack';
import { GameMusic } from '../games/gamemusic'; /* 🎵 every game's own tune (games with their own band are skipped) */

const GAMES: Record<string, React.FC<{ ctx: GameCtx }>> = { flash: Flash, memory: Memory, listen: Listen, bingo: Bingo, sent: Sentence, quiz: Quiz, balloon: Balloon, whack: Whack, karuta: Karuta, bomb: Bomb, beat: Beat, mystery: Mystery, sound: Sound, spell: Spell, wheel: Wheel, shop: Shop };

function WhoAnswers() {
  const { s, update } = useSettings();
  const [n, setN] = useState<number | null>(null); const [rolling, setRolling] = useState(false);
  const roll = () => {
    setRolling(true); sfx.roll(1.2); let k = 0;
    const t = setInterval(() => { setN(1 + Math.floor(Math.random() * s.classSize)); k++; if (k > 14) { clearInterval(t); setRolling(false); sfx.coin(); } }, 80);
  };
  return (
    <span className="u-who">
      <button className="u-btn" onClick={roll}>🎲 Who answers?</button>
      <label className="u-sel">of <input type="number" min={2} max={45} value={s.classSize} onChange={e => update({ classSize: Math.max(2, Math.min(45, +e.target.value || 30)) })} /></label>
      {n !== null && <span className={'u-who-n' + (rolling ? ' rolling' : '')} aria-live="polite">No. {n}</span>}
    </span>
  );
}

function TeamBar() {
  const [count, setCount] = useState(0); const [scores, setScores] = useState([0, 0, 0, 0, 0, 0]);
  if (!count) return <button className="u-btn" onClick={() => setCount(2)}>👥 Team points</button>;
  return (
    <div className="u-teambar">
      <Scoreboard scores={scores.slice(0, count)} onTap={(i, d) => { const sc = scores.slice(); sc[i] = Math.max(0, (sc[i] ?? 0) + d); setScores(sc); if (d > 0) sfx.coin(); }} />
      <label className="u-sel">Teams <select value={count} onChange={e => setCount(+e.target.value)}>{[2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
      <button className="u-btn" onClick={() => setScores([0, 0, 0, 0, 0, 0])}>Reset</button>
      <button className="u-btn" onClick={() => setCount(0)}>Hide</button>
      <span className="u-small">Tap a team for +1. Right-click for −1.</span>
    </div>
  );
}

export function GamePage({ gid, uid, game }: { gid: string; uid: string; game: string }) {
  const { s } = useSettings(); const L = useLocks(); const pv = useStudentPreview();
  usePartBFlags();
  const R = resolveUnit(gid, uid); const meta = GAME_META.find(g => g.id === game); const Comp = GAMES[game] ?? SENTENCE_GAMES[game] ?? (FUN_UNIT_GAMES || {})[game];
  const key = gid + '/' + uid;
  const [setIdx, setSetIdxS] = useState<number>(() => store.get<number>('sel.' + key, -1));
  const [run, setRun] = useState(0); const [res, setRes] = useState<null | { score: number; total: number; title?: string; stars: number }>(null);
  const [help, setHelp] = useState(false);
  useEffect(() => { store.set('lastGrade', gid); return () => stopSpeech(); }, [gid]);
  useKey(e => {
    if (e.key === '?') setHelp(h => !h);
    else if (e.key.toLowerCase() === 'f') { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch { /* ignore */ } }
  }, []);
  const si = R && setIdx < R.sets.length ? setIdx : -1;
  const ctx = useMemo<GameCtx | null>(() => {
    if (!R) return null;
    return {
      gid, grade: R.G.grade, pool: poolFrom(R, si), all: poolFrom(R, -1), sents: R.sents,
      choice: R.u.choice === 'word' ? 'word' : 'pic', tv: s.mode === 'tv', relax: s.relax, speech: s.speech && canRecognize(), color: `var(--u-${gid})`,
      finish: (score, total, o) => { const st = starsFor(score, total); if (!isDemo()) { saveStars(key + '/' + game, st); logAttempt({ score, total, stars: st, grade: gid, unit: uid, game }); /* named here, not read from the address: the student may already have left (audit A9) */ } /* 🧪 demo: nothing saved */ setRes({ score, total, ...(o?.title === undefined ? {} : { title: o.title }), stars: st }); },
      record: (w, ok) => { if (isDemo()) return; srsRecord(gid, w, ok); logAnswer(w, ok, { grade: gid, unit: uid, game }); },
    };
  }, [gid, uid, si, s.mode, s.relax, s.speech, run]); // eslint-disable-line react-hooks/exhaustive-deps
  /* v30: download this unit's voice packs while the game starts, so the first lines are American, not the tablet voice */
  useEffect(() => { if (ctx) { const t = setTimeout(() => vpWarm([...ctx.pool.map(p => p.w), ...(ctx.sents || []).slice(0, 40).map((x: any) => (typeof x === 'string' ? x : (x && (x.en || x.s)) || ''))]), 300); return () => clearTimeout(t); } return undefined; }, [ctx]);
  if (!R || !meta || !Comp || !ctx) return <p className="u-msg">Game not found.</p>;
  if (!partbVisible(game, L, pv)) {
    return <p className="u-msg">This activity is not open right now. Your teacher can switch it on in 🔑 Teacher. <span lang="ja">この活動は今お休み中です。</span></p>;
  }
  const problem = meta.need(ctx.pool, ctx.sents, ctx.all);
  const inner = (<>
      <div className="u-gamebar" style={{ ['--c' as any]: `var(--u-${gid})` }}>
        <div className="u-gtitle">{meta.emoji} {meta.name}</div>
        <GameMusic game={game} tab={meta.tab} />
        {R.sets.length > 1 && game !== 'shop' && (
          <label className="u-sel">Words <select value={si} onChange={e => { const v = +e.target.value; setSetIdxS(v); store.set('sel.' + key, v); setRes(null); setRun(r => r + 1); }}>
            <option value={-1}>All words</option>{R.sets.map((x, i) => <option key={i} value={i}>{x.name}</option>)}</select></label>
        )}
        <DemoButton teacher={L.teacher} />
        <KnobsButton teacher={L.teacher} />
        {game !== 'livequiz' && <ShareButton gid={gid} uid={uid} game={game} title={meta.emoji + ' ' + meta.name} />}
        {s.mode === 'tv' && <><WhoAnswers /><button className="u-btn" onClick={() => setHelp(true)} aria-label="Keyboard shortcuts">⌨️ ?</button></>}
      </div>
      {s.mode === 'tv' && game !== 'quiz' && game !== 'wheel' && game !== 'karuta' && <TeamBar />}
      <GameHelp id={game} />
      <div className="u-stage" style={{ ['--c' as any]: `var(--u-${gid})` }}>
        {problem ? <p className="u-msg">{problem} Choose “All words” above, or add more with Edit words.</p>
          : res ? <Results {...res} onAgain={() => { setRes(null); setRun(r => r + 1); }} onBack={() => (activeShare() ? (setRes(null), setRun(r => r + 1)) : go(takeReturn() ?? key))} />
            : <Comp key={run} ctx={ctx} />}
      </div>
      <DemoRibbon />
      {help && (
        <div className="u-veil" onClick={() => setHelp(false)}>
          <div className="u-dlg"><h2>Keyboard shortcuts</h2>
            <p><b>Space</b> next / reveal / start<br /><b>1 to 6</b> choose an answer<br /><b>R</b> repeat the audio<br /><b>T</b> start or stop the beat<br /><b>F</b> full screen<br /><b>?</b> show this help</p>
            <button className="u-btn u-main" onClick={() => setHelp(false)}>OK</button></div>
        </div>
      )}
  </>);
  /* 🔗 a student with a share link for exactly this game skips the locks; everyone else gets the normal page */
  return <ShareGate gid={gid} uid={uid} game={game} normal={<Gate ids={[gid, lockIdFor(gid, uid)]}><SectionGate gid={gid} tab={meta.tab} back={key}>{inner}</SectionGate></Gate>}>{inner}</ShareGate>;
}

/* Daily Challenge */
export function Daily({ gid }: { gid: string }) {
  const L = useLocks(); const G: any = gradeOf(gid);
  const items = useMemo<Item[]>(() => {
    if (!G) return [];
    const out: Item[] = [];
    unitsOf(gid).forEach(u => { if (u.review || u.id === 'mix') return; if (!L.isOpen(lockIdFor(gid, u.id))) return; unitContent(gid, u).sets.forEach(x => out.push(...x.items.map(picWord))); }); // 🔤 S ☀️ → "sun"
    return out;
  }, [gid, L.rows]); // eslint-disable-line react-hooks/exhaustive-deps
  const qs = useMemo(() => srsPick(gid, items, 8), [items, gid]);
  const [i, setI] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, any>>({}); const [first, setFirst] = useState(true); const [lock, setLock] = useState(false);
  const [res, setRes] = useState<null | { s: number; st: number; streak: number }>(null);
  const cur = qs[i]; const listen = i % 2 === 0;
  const choices = useMemo(() => (cur ? shuffle(pickDistinct(items, 4, cur)) : []), [i, qs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!cur || !listen) return undefined; const t = setTimeout(() => say(cur.w), 300); return () => clearTimeout(t); }, [i, qs]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!G) return <p className="u-msg">Grade not found.</p>;
  return (
    <Gate ids={[gid]}>
      {!cur ? <p className="u-msg">Ask your teacher to open a unit first, then come back for your Daily Challenge.</p>
        : res ? (
          <div>
            <p className="u-center u-streak big">🔥 Streak: {res.streak} {res.streak === 1 ? 'day' : 'days'}</p>
            <Results score={res.s} total={qs.length} stars={res.st} title="Daily Challenge done!" guaranteedRare onAgain={() => go('')} onBack={() => go(gid)} />
          </div>
        ) : (
          <div style={{ ['--c' as any]: `var(--u-${gid})` }}>
            <h1 className="u-h1">🔥 Daily Challenge, Grade {G.grade}</h1>
            <Progress v={i / qs.length} />
            <div className="u-qbox">
              {listen ? <button className="u-sayb" onClick={() => say(cur.w)} aria-label="Hear it again">🔊</button> : <div className="u-big"><Pic p={cur.p} w={cur.w} /></div>}
              <p className="u-q">{listen ? 'Listen and choose.' : whatQ(cur)}</p>
            </div>
            <Options items={choices} mode={listen ? 'pic' : 'word'} onPick={(c, k) => {
              if (lock) return;
              if (c === cur) {
                setLock(true); setMarks({ [k]: 'good' }); sfx.good(); srsRecord(gid, cur.w, first); logAnswer(cur.w, first, { grade: gid, unit: 'daily', game: 'daily' }); const ns = score + (first ? 1 : 0); setScore(ns);
                setTimeout(() => {
                  if (i + 1 >= qs.length) { markDailyDone(); const sk = streakDone(); setRes({ s: ns, st: starsFor(ns, qs.length), streak: sk }); }
                  else { setI(i + 1); setMarks({}); setFirst(true); setLock(false); }
                }, 800);
              } else { setFirst(false); setMarks({ ...marks, [k]: 'bad' }); sfx.bad(); }
            }} marks={marks} />
          </div>
        )}
    </Gate>
  );
}
