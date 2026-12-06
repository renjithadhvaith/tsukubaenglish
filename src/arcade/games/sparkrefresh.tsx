// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* 🔄 "Get refresh prompt" — small panel shared by 🔬 Research Spark and 💬 Question Spark (Dec 2026).
   Shows the prompt in a box (always visible, so it works even where copying is blocked) + a Copy button. */
import { useState } from 'react';
import { buildRefreshPrompt } from '../data/sparkRefresh';
import type { RefreshWhat } from '../data/sparkRefresh';

export function SparkRefresh({ what }: { what: RefreshWhat }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const text = open ? buildRefreshPrompt(what) : '';
  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(text); setMsg('📋 Copied! Paste it into a new Claude chat.');
    } catch { setMsg('Copy is blocked here — select the text in the box and copy it.'); }
  };
  return (
    <div className="ua-sparkrefresh" style={{ marginTop: '.8rem' }}>
      <button className="u-btn" onClick={() => { setOpen(o => !o); setMsg(''); }} aria-expanded={open}>{open ? '✕ Hide refresh prompt' : '🔄 Get refresh prompt (add new ' + (what === 'papers' ? 'papers' : 'questions') + ')'}</button>
      {open && <>
        <p className="u-small">Paste this into a <b>new</b> Claude chat. Claude finds and checks new items, shows them to you, pushes to GitHub and publishes in Lovable. Deploy to Netlify yourself when you are ready.</p>
        <textarea readOnly aria-label="Refresh prompt" value={text} rows={9} style={{ width: '100%', fontSize: '.85rem' }} onFocus={e => e.currentTarget.select()} />
        <div className="u-row left"><button className="u-btn u-main" onClick={copy}>📋 Copy refresh prompt</button></div>
        {msg && <p className="u-small" role="status">{msg}</p>}
      </>}
    </div>
  );
}
