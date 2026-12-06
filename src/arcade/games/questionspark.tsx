// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* 💬 Question Spark (Dec 2026) — teacher-only card on Home, sister of 🔬 Research Spark.
   📚 Curated: a classic "why does English do that?" question from data/questionSpark.ts (checked, own words).
   🌐 Live: a real, well-voted recent question pulled from Stack Exchange (ELL / EL&U) in the browser — data/liveQuestions.ts.
   Both: no repeats until all seen, 📋 Copy prompt for a high-school-level article (clipboard fallback = text box). */
import { useState } from 'react';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { useStudentPreview } from '../lib/view';
import { QUESTIONS, QS_THEMES, buildQuestionPrompt, searchLinks } from '../data/questionSpark';
import type { Question } from '../data/questionSpark';
import { loadLive, buildLivePrompt, LIVE_SITES } from '../data/liveQuestions';
import type { LiveQ } from '../data/liveQuestions';
import { pickNext } from './researchspark';
import { SparkRefresh } from './sparkrefresh';

const SEEN_KEY = 'qspark.seen';
const LIVE_SEEN_KEY = 'qspark.live.seen';

export function QuestionSpark() {
  const L = useLocks(); const pv = useStudentPreview();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'curated' | 'live'>(() => (store.get<string>('qspark.mode', 'curated') === 'live' ? 'live' : 'curated'));
  const [theme, setTheme] = useState('all');
  const [site, setSite] = useState<'both' | 'ell' | 'english'>('both');
  const [item, setItem] = useState<Question | null>(null);
  const [live, setLive] = useState<LiveQ | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [manual, setManual] = useState(false);
  if (!L.teacher || pv) return null;

  const switchMode = (m: 'curated' | 'live') => { setMode(m); store.set('qspark.mode', m); setItem(null); setLive(null); setMsg(''); setManual(false); };

  const spinCurated = () => {
    const pool = theme === 'all' ? QUESTIONS : QUESTIONS.filter(q => q.theme === theme);
    const r = pickNext(pool as any, store.get<string[]>(SEEN_KEY, []));
    store.set(SEEN_KEY, r.seen); setItem(r.p as any); setMsg(''); setManual(false);
  };
  const spinLive = async () => {
    setBusy(true); setMsg(''); setManual(false);
    try {
      const s = site === 'both' ? (Math.random() < 0.5 ? 'ell' : 'english') : site;
      const list = await loadLive(s);
      const r = pickNext(list as any, store.get<string[]>(LIVE_SEEN_KEY, []).slice(-300));
      store.set(LIVE_SEEN_KEY, r.seen); setLive(r.p as any);
    } catch (e: any) {
      setLive(null); setMsg('🌐 ' + (e?.message || 'Live questions are not available right now.') + ' You can switch to 📚 Curated.');
    } finally { setBusy(false); }
  };
  const spin = () => (mode === 'live' ? spinLive() : spinCurated());
  const promptText = mode === 'live' ? (live ? buildLivePrompt(live) : '') : (item ? buildQuestionPrompt(item) : '');
  const copy = async () => {
    if (!promptText) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(promptText);
      setMsg('📋 Copied! Paste it into Claude.'); setManual(false);
    } catch { setManual(true); setMsg('Copy is blocked on this device. Select the text below and copy it.'); }
  };
  const box = { marginTop: '.8rem', padding: '.8rem 1rem', border: '3px dashed var(--u-line)', borderRadius: 14, overflowWrap: 'anywhere' } as const;
  const actions = (
    <>
      <div className="u-row left">
        <button className="u-btn u-main" onClick={copy}>📋 Copy prompt</button>
        <button className="u-btn" onClick={spin} disabled={busy}>🎲 Another</button>
      </div>
      {msg && <p className="u-small" role="status">{msg}</p>}
      {manual && <textarea readOnly aria-label="Prompt for Claude" value={promptText} rows={10} style={{ width: '100%', fontSize: '.85rem' }} onFocus={e => e.currentTarget.select()} />}
    </>
  );

  return (
    <div className="st-card ua-qspark">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close' : '💬 Question Spark: a "why does English…?" puzzle → an article'}</button>
      {open && <>
        <p className="u-small">Spin for a question learners keep asking, then copy a ready-made prompt for Claude to write a high-school-level article (examples, logic, semantics and pragmatics). <b>📚 Curated</b> = checked classics. <b>🌐 Live</b> = a real recent question from Stack Exchange. <span lang="ja">（教師専用）</span></p>
        <div className="u-row left" role="group" aria-label="Where questions come from">
          <button className={'u-chip' + (mode === 'curated' ? ' on' : '')} aria-pressed={mode === 'curated'} onClick={() => switchMode('curated')}>📚 Curated</button>
          <button className={'u-chip' + (mode === 'live' ? ' on' : '')} aria-pressed={mode === 'live'} onClick={() => switchMode('live')}>🌐 Live</button>
        </div>
        <div className="u-row left">
          {mode === 'curated'
            ? <label className="u-sel">Topic <select value={theme} onChange={e => { setTheme(e.target.value); setItem(null); }}>
                <option value="all">✨ Any topic ({QUESTIONS.length})</option>
                {Object.entries(QS_THEMES).map(([k, v]) => <option key={k} value={k}>{v} ({QUESTIONS.filter(q => q.theme === k).length})</option>)}
              </select></label>
            : <label className="u-sel">Site <select value={site} onChange={e => { setSite(e.target.value as any); setLive(null); }}>
                <option value="both">✨ Both</option>
                <option value="ell">{LIVE_SITES.ell}</option>
                <option value="english">{LIVE_SITES.english}</option>
              </select></label>}
          <button className="u-btn u-main" onClick={spin} disabled={busy}>{busy ? '⏳ Loading…' : '🎲 Spin'}</button>
        </div>
        {mode === 'live' && !live && msg && <p className="u-small" role="status">{msg}</p>}

        {mode === 'curated' && item && <div className="ua-qspark-item" style={box}>
          <div className="u-small">{QS_THEMES[item.theme]}</div>
          <h3 style={{ margin: '.3rem 0' }}>{item.q}</h3>
          <p><b>Why it’s a great topic:</b> {item.hook}</p>
          <p><b>🧠 The idea behind it:</b> {item.concept}</p>
          <ul style={{ margin: '.2rem 0 .6rem' }}>{item.examples.map(x => <li key={x}>{x}</li>)}</ul>
          <div className="u-row left u-small" style={{ marginBottom: '.4rem', gap: '.5rem', flexWrap: 'wrap' }}>
            🔎 {searchLinks(item).map(l => <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
            {item.read && <>· 📄 <a href={item.read.url} target="_blank" rel="noopener noreferrer">{item.read.title}</a></>}
          </div>
          {actions}
        </div>}

        {mode === 'live' && live && <div className="ua-qspark-item" style={box}>
          <div className="u-small">🌐 Live · {live.siteName} · ▲ {live.score} · {live.answers} answer{live.answers === 1 ? '' : 's'}</div>
          <h3 style={{ margin: '.3rem 0' }}>{live.q}</h3>
          {live.tags.length > 0 && <p className="u-small">🏷️ {live.tags.join(' · ')}</p>}
          <p className="u-small">A real question from the last few months, picked from the best-voted ones. Check it suits teenagers before using it in class.</p>
          <div className="u-row left u-small" style={{ marginBottom: '.4rem' }}>📄 <a href={live.url} target="_blank" rel="noopener noreferrer">Open the thread</a></div>
          {actions}
        </div>}
        {mode === 'curated' && <SparkRefresh what="questions" />}
      </>}
    </div>
  );
}
