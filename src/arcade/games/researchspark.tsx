// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* 🔬 Research Spark (Dec 2026) — teacher-only card on Home.
   Spin → one random real research paper (no repeats until all are seen), a plain summary, why it matters for our
   kids, and 📋 Copy prompt: a ready Claude prompt that turns the paper into a Learning Hub game/immersion.
   Data: data/researchSpark.ts. No backend calls. */
import { useState } from 'react';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { useStudentPreview } from '../lib/view';
import { PAPERS, RS_THEMES, buildPrompt } from '../data/researchSpark';
import type { Paper } from '../data/researchSpark';
import { SparkRefresh } from './sparkrefresh';

const SEEN_KEY = 'rspark.seen';

/** Pick a random paper from `pool` not yet in `seen`; when all are seen, start over (keeping only the new pick). */
export function pickNext(pool: Paper[], seen: string[], rnd: () => number = Math.random): { p: Paper | null; seen: string[] } {
  if (!pool.length) return { p: null, seen };
  let left = pool.filter(x => !seen.includes(x.id));
  let base = seen;
  if (!left.length) { left = pool; base = seen.filter(id => !pool.some(x => x.id === id)); }
  const p = left[Math.floor(rnd() * left.length) % left.length];
  return { p, seen: [...base, p.id] };
}

export function ResearchSpark() {
  const L = useLocks(); const pv = useStudentPreview();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState('all');
  const [paper, setPaper] = useState<Paper | null>(null);
  const [msg, setMsg] = useState('');
  const [manual, setManual] = useState(false);
  if (!L.teacher || pv) return null;

  const pool = theme === 'all' ? PAPERS : PAPERS.filter(p => p.theme === theme);
  const spin = () => {
    const r = pickNext(pool, store.get<string[]>(SEEN_KEY, []));
    store.set(SEEN_KEY, r.seen); setPaper(r.p); setMsg(''); setManual(false);
  };
  const copy = async () => {
    if (!paper) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(buildPrompt(paper));
      setMsg('📋 Copied! Paste it into Claude.'); setManual(false);
    } catch { setManual(true); setMsg('Copy is blocked on this device. Select the text below and copy it.'); }
  };

  return (
    <div className="st-card ua-rspark">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close' : '🔬 Research Spark: a real paper → a new activity idea'}</button>
      {open && <>
        <p className="u-small">Spin for a recent research paper on how children learn languages, then copy a ready-made prompt for Claude to turn it into a Learning Hub activity. <span lang="ja">（教師専用）</span></p>
        <div className="u-row left">
          <label className="u-sel">Topic <select value={theme} onChange={e => { setTheme(e.target.value); setPaper(null); }}>
            <option value="all">✨ Any topic ({PAPERS.length})</option>
            {Object.entries(RS_THEMES).map(([k, v]) => <option key={k} value={k}>{v} ({PAPERS.filter(p => p.theme === k).length})</option>)}
          </select></label>
          <button className="u-btn u-main" onClick={spin}>🎲 Spin</button>
        </div>
        {paper && <div className="ua-rspark-paper" style={{ marginTop: '.8rem', padding: '.8rem 1rem', border: '3px dashed var(--u-line)', borderRadius: 14, overflowWrap: 'anywhere' }}>
          <div className="u-small">{RS_THEMES[paper.theme]} · {paper.source} · {paper.year}</div>
          <h3 style={{ margin: '.3rem 0' }}>{paper.title}</h3>
          <div className="u-small">{paper.authors} — <i>{paper.venue}</i></div>
          <p><b>Found:</b> {paper.summary}</p>
          <p><b>Why it matters for our kids:</b> {paper.whyKids}</p>
          <p><b>💡 Idea seed:</b> {paper.idea}</p>
          <div className="u-row left">
            <button className="u-btn u-main" onClick={copy}>📋 Copy prompt</button>
            <a className="u-btn" href={paper.url} target="_blank" rel="noopener noreferrer">📄 Open paper</a>
            <button className="u-btn" onClick={spin}>🎲 Another</button>
          </div>
          {msg && <p className="u-small" role="status">{msg}</p>}
          {manual && <textarea readOnly aria-label="Prompt for Claude" value={buildPrompt(paper)} rows={10} style={{ width: '100%', fontSize: '.85rem' }} onFocus={e => e.currentTarget.select()} />}
        </div>}
        <SparkRefresh what="papers" />
      </>}
    </div>
  );
}
