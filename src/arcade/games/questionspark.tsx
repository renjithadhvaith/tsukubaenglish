// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* 💬 Question Spark (Dec 2026) — teacher-only card on Home, sister of 🔬 Research Spark.
   Spin → a classic "why does English do that?" question (no repeats until all seen), its hook and linguistics idea,
   📋 Copy prompt for a high-school-level learning article, plus 🔎 search links (ELL / EL&U / Reddit) and a checked
   reading link. Data: data/questionSpark.ts. No backend calls. */
import { useState } from 'react';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { useStudentPreview } from '../lib/view';
import { QUESTIONS, QS_THEMES, buildQuestionPrompt, searchLinks } from '../data/questionSpark';
import type { Question } from '../data/questionSpark';
import { pickNext } from './researchspark';

const SEEN_KEY = 'qspark.seen';

export function QuestionSpark() {
  const L = useLocks(); const pv = useStudentPreview();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState('all');
  const [item, setItem] = useState<Question | null>(null);
  const [msg, setMsg] = useState('');
  const [manual, setManual] = useState(false);
  if (!L.teacher || pv) return null;

  const pool = theme === 'all' ? QUESTIONS : QUESTIONS.filter(q => q.theme === theme);
  const spin = () => {
    const r = pickNext(pool as any, store.get<string[]>(SEEN_KEY, []));
    store.set(SEEN_KEY, r.seen); setItem(r.p as any); setMsg(''); setManual(false);
  };
  const copy = async () => {
    if (!item) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(buildQuestionPrompt(item));
      setMsg('📋 Copied! Paste it into Claude.'); setManual(false);
    } catch { setManual(true); setMsg('Copy is blocked on this device. Select the text below and copy it.'); }
  };

  return (
    <div className="st-card ua-qspark">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close' : '💬 Question Spark: a "why does English…?" puzzle → an article'}</button>
      {open && <>
        <p className="u-small">Spin for a question learners keep asking on Stack Exchange and Reddit, then copy a ready-made prompt for Claude to write a high-school-level article (examples, logic, semantics and pragmatics). <span lang="ja">（教師専用）</span></p>
        <div className="u-row left">
          <label className="u-sel">Topic <select value={theme} onChange={e => { setTheme(e.target.value); setItem(null); }}>
            <option value="all">✨ Any topic ({QUESTIONS.length})</option>
            {Object.entries(QS_THEMES).map(([k, v]) => <option key={k} value={k}>{v} ({QUESTIONS.filter(q => q.theme === k).length})</option>)}
          </select></label>
          <button className="u-btn u-main" onClick={spin}>🎲 Spin</button>
        </div>
        {item && <div className="ua-qspark-item" style={{ marginTop: '.8rem', padding: '.8rem 1rem', border: '3px dashed var(--u-line)', borderRadius: 14, overflowWrap: 'anywhere' }}>
          <div className="u-small">{QS_THEMES[item.theme]}</div>
          <h3 style={{ margin: '.3rem 0' }}>{item.q}</h3>
          <p><b>Why it’s a great topic:</b> {item.hook}</p>
          <p><b>🧠 The idea behind it:</b> {item.concept}</p>
          <ul style={{ margin: '.2rem 0 .6rem' }}>{item.examples.map(x => <li key={x}>{x}</li>)}</ul>
          <div className="u-row left">
            <button className="u-btn u-main" onClick={copy}>📋 Copy prompt</button>
            <button className="u-btn" onClick={spin}>🎲 Another</button>
          </div>
          <div className="u-row left u-small" style={{ marginTop: '.4rem', gap: '.5rem', flexWrap: 'wrap' }}>
            🔎 {searchLinks(item).map(l => <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
            {item.read && <>· 📄 <a href={item.read.url} target="_blank" rel="noopener noreferrer">{item.read.title}</a></>}
          </div>
          {msg && <p className="u-small" role="status">{msg}</p>}
          {manual && <textarea readOnly aria-label="Prompt for Claude" value={buildQuestionPrompt(item)} rows={10} style={{ width: '100%', fontSize: '.85rem' }} onFocus={e => e.currentTarget.select()} />}
        </div>}
      </>}
    </div>
  );
}
