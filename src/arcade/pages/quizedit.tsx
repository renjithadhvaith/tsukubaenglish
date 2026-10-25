// @ts-nocheck -- checked by Learning Hub tests; teacher form UI, skip strict type rules for this file
/* 🧠 Quiz questions editor (🔑 Teacher panel). Add one, add many (paste lines or copy rows from Excel /
   Google Sheets), see / edit / delete, and hide built-in questions. Saved in Lovable Cloud (lib/quizbank.ts). */
import { useEffect, useMemo, useState } from 'react';
import { DATA } from '../lib/core';
import { builtinQuiz, allEsQuiz, quizKey } from '../data/esQuiz';
import { customVersion as rowsVersion, refreshCustom, customRows, addCustom, updateCustom, deleteCustom, checkQ, onCustomChange, lastStatus } from '../lib/quizbank';

const GR = [['g3', 'Grade 3'], ['g4', 'Grade 4'], ['g5', 'Grade 5'], ['g6', 'Grade 6'], ['g7', '中1'], ['g8', '中2'], ['g9', '中3']];
type Draft = { q: string; ja: string; a: string; w1: string; w2: string; w3: string; pic: string };
const EMPTY: Draft = { q: '', ja: '', a: '', w1: '', w2: '', w3: '', pic: '' };

/** one pasted line → question. Tab-separated (from a spreadsheet) or the | ; format. */
function parseLine(raw: string) {
  const line = raw.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, ''); // "1. ", "2) ", "- " added by AI chats
  const t = line.trim(); if (!t || /^```/.test(t) || !/[|\t]/.test(t)) return null;
  if (t.includes('\t')) {
    const c = line.split('\t').map(s => s.trim());
    if (/^question$/i.test(c[0] || '')) return null; // header row
    return { q: c[0] || '', ja: c[1] || '', a: c[2] || '', x: [c[3], c[4], c[5]].filter(Boolean), pic: c[6] || '' };
  }
  const p = t.split('|').map(s => s.trim());
  return { q: p[0] || '', ja: p[1] || '', a: p[2] || '', x: (p[3] || '').split(';').map(s => s.trim()).filter(Boolean), pic: p[4] || '' };
}

const EXAMPLE = `You use it on a rainy day. | 雨の日に使うものは？ | umbrella | ruler; pencil; cup
This animal says “moo”. | 「モー」と鳴く動物は？ | cow | cat; dog; pig
What shape is this? | この形は？ | star | heart; circle; square | ⭐
He ___ English every day. | 彼は毎日英語を勉強します。 | studies | study; studying; studys`;

/** a ready prompt for any AI chat (ChatGPT, Claude, Gemini…), filled in for this grade and unit */
function aiPrompt(gLabel: string, book: string, es: boolean, unit: any, n: number): string {
  const words = unit ? String(unit.text || '').split('\n').filter(l => l.includes('|')).map(l => l.split('|')[0].trim()).filter(Boolean).slice(0, 60) : [];
  return [
    `Write ${n} English quiz questions for Japanese ${es ? 'elementary' : 'junior high'} school students: ${book && book.includes(gLabel) ? book : gLabel + (book ? ' (' + book + ')' : '')}` + (unit ? `, ${typeof unit.n === 'number' ? 'Unit ' + unit.n : unit.title}: “${unit.title}”.` : ', any unit of the year.'),
    unit && unit.goal ? `Unit goal: ${unit.goal}` : '',
    words.length ? `Use mostly these words from the unit: ${words.join(', ')}.` : '',
    '',
    'Answer with ONLY the question lines: no numbers, no headings, no explanations, no blank lines. One question per line in exactly this format:',
    'question | Japanese help | right answer | wrong 1; wrong 2; wrong 3 | emoji (optional)',
    '',
    'Rules (very important):',
    '1. Exactly ONE option is correct. Every wrong answer must be clearly wrong. Never give a wrong answer that could also be correct (for example, not both “sleepy” and “tired” for “It’s bedtime”).',
    es ? '2. Keep it very easy: short sentences and words the students know.' : '2. For grammar questions, every wrong answer must be truly ungrammatical in that sentence, not just less common.',
    '3. Japanese help: one short, natural Japanese line' + (es ? ', with easy kanji or hiragana.' : '.'),
    '4. Use ___ for the blank in fill-in questions.',
    '5. Never use the characters | or ; inside a question or an answer.',
    '6. The emoji is optional and must not show the answer (only “What is this?” questions may show it).',
    '7. Facts must be true. Do not repeat a question.',
    '',
    'Examples of the format:',
    EXAMPLE,
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
}

export function QuizEditor() {
  const [g, setG] = useState('g5'); const [u, setU] = useState(''); const [tab, setTab] = useState<'one' | 'many' | 'see'>('one');
  const [d, setD] = useState<Draft>(EMPTY); const [editId, setEditId] = useState<string | null>(null);
  const [paste, setPaste] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [aiN, setAiN] = useState(20);
  const [find, setFind] = useState(''); const [, bump] = useState(0); const [st, setSt] = useState(lastStatus());
  useEffect(() => { const off = onCustomChange(() => bump(n => n + 1)); refreshCustom(true).then(setSt); return off; }, []);
  const units = (DATA.find(x => x.id === g)?.units || []) as any[];
  useEffect(() => { setU(''); }, [g]);
  const unitName = (id: string) => { if (!id) return 'Whole grade'; const x = units.find(y => y.id === id); return x ? (typeof x.n === 'number' ? 'Unit ' + x.n + ': ' : '') + x.title : id; };

  const gLabel = GR.find(x => x[0] === g)?.[1] || g; const G = DATA.find(x => x.id === g);
  const prompt = aiPrompt(gLabel, G?.book || '', /^g[3-6]$/.test(g), u ? units.find(x => x.id === u) : null, aiN);
  const copyPrompt = async () => { try { await navigator.clipboard.writeText(prompt); setMsg('📋 Prompt copied. Paste it into your AI chat, then paste the answer below.'); } catch { setMsg('Could not copy: select the text in the box and copy it.'); } };
  const draftQ = { q: d.q.trim(), a: d.a.trim(), x: [d.w1, d.w2, d.w3].map(s => s.trim()).filter(Boolean), pic: d.pic.trim() };
  const draftErr = checkQ(draftQ);
  const pasted = useMemo(() => {
    const have = new Set(allEsQuiz().filter(x => x.g === g).map(x => x.q.trim().toLowerCase())); const seen = new Set<string>();
    return paste.split('\n').map(parseLine).filter(Boolean).map(p => {
      const k = p.q.trim().toLowerCase(); const err = checkQ(p);
      if (k && have.has(k)) err.push('Already in the games.'); else if (k && seen.has(k)) err.push('Same question twice in the box.');
      seen.add(k); return { ...p, err };
    });
  }, [paste, g, rowsVersion()]);
  const good = pasted.filter(p => !p.err.length);

  const say = (m: string | null, ok: string) => { setMsg(m === 'MISSING' ? '⚠️ The database step is not done yet (see the box above), so nothing was saved.' : m ? '⚠️ ' + m : ok); };
  const row = (p: { q: string; ja?: string; a: string; x: string[]; pic?: string }) => ({ kind: 'q', grade: g, unit: u, question: p.q.trim(), ja: (p.ja || '').trim(), answer: p.a.trim(), wrong: p.x.map(s => s.trim()).filter(Boolean).slice(0, 3), pic: (p.pic || '').trim() });

  const saveOne = async () => {
    if (draftErr.length || busy) return; setBusy(true);
    const r = editId ? await updateCustom(editId, row({ ...draftQ, ja: d.ja })) : await addCustom([row({ ...draftQ, ja: d.ja })]);
    setBusy(false); say(r, editId ? '✅ Question changed.' : '✅ Saved! Every tablet gets it next time a game opens.');
    if (!r) { setD(EMPTY); setEditId(null); }
  };
  const saveMany = async () => {
    if (!good.length || busy) return; setBusy(true);
    const r = await addCustom(good.map(row)); setBusy(false);
    say(r, `✅ Added ${good.length} question${good.length > 1 ? 's' : ''}.` + (pasted.length > good.length ? ` ${pasted.length - good.length} line(s) with ⚠️ were skipped: fix them and add again.` : ''));
    if (!r) setPaste(pasted.filter(p => p.err.length).map(p => [p.q, p.ja, p.a, p.x.join('; '), p.pic].join(' | ')).join('\n'));
  };

  /* lists for "See questions" */
  const rows = customRows();
  const mine = rows.filter(r => r.kind === 'q' && r.grade === g && (!u || r.unit === u));
  const hides = rows.filter(r => r.kind === 'hide' && r.grade === g);
  const hiddenKeys = new Set(hides.map(r => quizKey({ g: r.grade, u: r.unit, q: r.question, pic: r.pic || undefined })));
  const built = builtinQuiz().filter(x => x.g === g && (!u || x.u === u));
  const f = find.trim().toLowerCase(); const fit = (t: string) => !f || t.toLowerCase().includes(f);
  const total = allEsQuiz().filter(x => x.g === g).length;

  const hide = async (x: any) => { setBusy(true); const r = await addCustom([{ kind: 'hide', grade: x.g, unit: x.u, question: x.q, ja: '', answer: '', wrong: [], pic: x.pic || '' }]); setBusy(false); say(r, '🙈 Hidden. It will not be asked any more.'); };
  const unhide = async (x: any) => { const k = quizKey(x); const ids = hides.filter(r => quizKey({ g: r.grade, u: r.unit, q: r.question, pic: r.pic || undefined }) === k).map(r => r.id); setBusy(true); const r = await deleteCustom(ids); setBusy(false); say(r, '👁️ It is back in the games.'); };
  const del = async (id: string) => { if (!confirm('Delete this question?')) return; setBusy(true); const r = await deleteCustom([id]); setBusy(false); say(r, '🗑️ Deleted.'); };
  const edit = (r: any) => { setEditId(r.id); setG(r.grade); setTimeout(() => setU(r.unit || ''), 0); setD({ q: r.question, ja: r.ja || '', a: r.answer, w1: r.wrong[0] || '', w2: r.wrong[1] || '', w3: r.wrong[2] || '', pic: r.pic || '' }); setTab('one'); setTimeout(() => setMsg('✏️ Editing. Change it and press Save.'), 0); };
  const copyMine = async () => { const t = rows.filter(r => r.kind === 'q' && r.grade === g).map(r => [r.unit, r.question, r.ja, r.answer, r.wrong.join(';'), r.pic].join('|')).join('\n'); try { await navigator.clipboard.writeText(t); setMsg('📋 Copied ' + t.split('\n').filter(Boolean).length + ' questions (backup text).'); } catch { setMsg('Could not copy on this device.'); } };

  const set = (k: keyof Draft) => (e: any) => setD({ ...d, [k]: e.target.value });
  return (
    <section className="st-card qe">
      <style>{CSS}</style>
      <h2>🧠 Quiz questions (Fun Zone)</h2>
      <p className="u-small">Questions for the Fun Zone games, ES and JHS. Add your own here: they are saved in Lovable Cloud, so <b>every tablet gets them</b>. Built-in questions can be hidden.</p>
      {st === 'missing' && <div className="u-banner qe-warn"><b>⚠️ One database step is needed first.</b> In Lovable, send this one prompt (database only): <i>“Run the SQL in drizzle/migrations/0005_quiz_questions.sql on the database. Do not change any code.”</i> Then reload this page.</div>}
      {(st === 'offline' || st === 'nocloud') && <p className="u-msg">Offline or not connected: questions cannot be saved right now.</p>}

      <div className="qe-pick">
        <div className="u-row left qe-grades" role="group" aria-label="Grade">{GR.map(([id, name]) => <button key={id} className={'u-btn qe-chip' + (g === id ? ' on' : '')} aria-pressed={g === id} onClick={() => setG(id)}>{name}</button>)}</div>
        <label className="qe-unit">Unit <select value={u} onChange={e => setU(e.target.value)}><option value="">Whole grade (all units)</option>{units.map(x => <option key={x.id} value={x.id}>{unitName(x.id)}</option>)}</select></label>
        <p className="u-small">{GR.find(x => x[0] === g)?.[1]}: {total} questions in the games ({rows.filter(r => r.kind === 'q' && r.grade === g).length} added by you).</p>
      </div>

      <div className="u-row left qe-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'one'} className={'u-btn' + (tab === 'one' ? ' u-main' : '')} onClick={() => { setTab('one'); setMsg(''); }}>➕ Add one</button>
        <button role="tab" aria-selected={tab === 'many'} className={'u-btn' + (tab === 'many' ? ' u-main' : '')} onClick={() => { setTab('many'); setMsg(''); }}>📋 Add many</button>
        <button role="tab" aria-selected={tab === 'see'} className={'u-btn' + (tab === 'see' ? ' u-main' : '')} onClick={() => { setTab('see'); setMsg(''); }}>📚 See questions</button>
      </div>
      {msg && <p className="u-msg qe-msg" aria-live="polite">{msg}</p>}

      {tab === 'one' && (
        <div className="qe-one">
          <label>Question <input value={d.q} onChange={set('q')} placeholder="You use it on a rainy day." maxLength={300} /></label>
          <label>Japanese help (optional) <input lang="ja" value={d.ja} onChange={set('ja')} placeholder="雨の日に使うものは？" maxLength={300} /></label>
          <label className="qe-ok">✅ Right answer <input value={d.a} onChange={set('a')} placeholder="umbrella" maxLength={120} /></label>
          <div className="qe-wrongs">
            <label>❌ Wrong 1 <input value={d.w1} onChange={set('w1')} placeholder="ruler" maxLength={120} /></label>
            <label>❌ Wrong 2 <input value={d.w2} onChange={set('w2')} placeholder="pencil" maxLength={120} /></label>
            <label>❌ Wrong 3 <input value={d.w3} onChange={set('w3')} placeholder="cup" maxLength={120} /></label>
          </div>
          <label className="qe-pic">Picture (optional, one emoji) <input value={d.pic} onChange={set('pic')} placeholder="☔" maxLength={32} /></label>
          <p className="u-small">💡 Only ONE option may be right. Wrong answers must be clearly wrong (not “also OK”). The picture must not show the answer, unless the question is “What is this?”.</p>
          {(d.q || d.a) && (
            <div className="qe-preview" aria-label="Preview">
              <p className="u-small"><b>Preview</b> · {unitName(u)}</p>
              {draftQ.pic && <div className="qe-ppic">{draftQ.pic}</div>}
              <p className="qe-pq">{draftQ.q || '…'}</p>{d.ja && <p className="u-small" lang="ja">{d.ja}</p>}
              <div className="qe-popts">{[draftQ.a, ...draftQ.x].filter(Boolean).map((o, i) => <span key={i} className={i === 0 ? 'ok' : ''}>{i === 0 ? '✅ ' : ''}{o}</span>)}</div>
              {draftErr.length > 0 && <ul className="qe-errs">{draftErr.map(e => <li key={e}>⚠️ {e}</li>)}</ul>}
            </div>
          )}
          <div className="u-row left">
            <button className="u-btn u-main" disabled={!!draftErr.length || busy} onClick={saveOne}>{busy ? 'Saving…' : editId ? '💾 Save changes' : '💾 Save question'}</button>
            {(editId || d.q) && <button className="u-btn" onClick={() => { setD(EMPTY); setEditId(null); setMsg(''); }}>✕ Clear</button>}
          </div>
        </div>
      )}

      {tab === 'many' && (
        <div className="qe-many">
          <p className="u-small"><b>Two easy ways.</b> They all go to <b>{GR.find(x => x[0] === g)?.[1]} · {unitName(u)}</b>.</p>
          <ol className="u-small">
            <li><b>From Excel or Google Sheets:</b> make columns <b>Question · Japanese · Right · Wrong 1 · Wrong 2 · Wrong 3 · Picture</b>, select the rows, copy, and paste here.</li>
            <li><b>Or type one question per line:</b> <code>question | Japanese | right answer | wrong 1; wrong 2; wrong 3 | picture</code></li>
          </ol>
          <details className="qe-ai">
            <summary><b>🤖 Ask an AI to write them</b> (ChatGPT, Claude, Gemini…)</summary>
            <ol className="u-small">
              <li>Choose the grade and unit above, and how many questions.</li>
              <li>Press <b>📋 Copy AI prompt</b> and paste it into any AI chat.</li>
              <li>Copy the AI’s answer and paste it in the big box below. Every line is checked: only ✅ lines are added.</li>
              <li><b>Read them before adding.</b> AI can make mistakes: check that only one option is right.</li>
            </ol>
            <div className="u-row left"><label className="qe-n">How many <select value={aiN} onChange={e => setAiN(+e.target.value)}>{[10, 20, 30, 50].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
              <button className="u-btn u-main" onClick={copyPrompt}>📋 Copy AI prompt</button></div>
            <textarea className="qe-prompt" readOnly rows={7} value={prompt} onFocus={e => e.currentTarget.select()} aria-label="AI prompt" />
          </details>
          <div className="u-row left"><button className="u-btn" onClick={() => setPaste(p => (p.trim() ? p.trim() + '\n' : '') + EXAMPLE)}>👀 Show an example</button></div>
          <textarea value={paste} onChange={e => setPaste(e.target.value)} rows={8} spellCheck={false}
            placeholder={'You use it on a rainy day. | 雨の日に使うものは？ | umbrella | ruler; pencil; cup\nThis animal says “moo”. | 「モー」と鳴く動物は？ | cow | cat; dog; pig'} />
          {pasted.length > 0 && (
            <div className="qe-table" role="region" aria-label="Pasted questions" tabIndex={0}>
              <table><thead><tr><th></th><th>Question</th><th>✅ Right</th><th>❌ Wrong</th><th></th></tr></thead>
                <tbody>{pasted.map((p, i) => <tr key={i} className={p.err.length ? 'bad' : ''}><td>{p.err.length ? '⚠️' : '✅'}</td><td>{p.pic} {p.q}{p.ja && <div className="u-small" lang="ja">{p.ja}</div>}</td><td>{p.a}</td><td>{p.x.join(' · ')}</td><td className="u-small">{p.err.join(' ')}</td></tr>)}</tbody></table>
            </div>
          )}
          <div className="u-row left">
            <button className="u-btn u-main" disabled={!good.length || busy} onClick={saveMany}>{busy ? 'Saving…' : `💾 Add ${good.length || ''} question${good.length === 1 ? '' : 's'}`}</button>
            {paste && <button className="u-btn" onClick={() => setPaste('')}>✕ Clear</button>}
          </div>
        </div>
      )}

      {tab === 'see' && (
        <div className="qe-see">
          <div className="u-row left"><label className="qe-find">🔎 <input value={find} onChange={e => setFind(e.target.value)} placeholder="Search" /></label><button className="u-btn" onClick={copyMine}>📋 Copy my questions</button></div>
          <h3>✍️ Added by you ({mine.length})</h3>
          {!mine.length && <p className="u-small">None yet for {unitName(u)}.</p>}
          <ul className="qe-list">{mine.filter(r => fit(r.question + ' ' + r.answer)).map(r => (
            <li key={r.id}><div><b>{r.pic} {r.question}</b> <span className="u-small">· {unitName(r.unit)}</span><div className="u-small">✅ {r.answer} · ❌ {r.wrong.join(' · ')}</div></div>
              <span className="qe-act"><button className="u-btn" onClick={() => edit(r)} aria-label="Edit">✏️</button><button className="u-btn" onClick={() => del(r.id)} aria-label="Delete">🗑️</button></span></li>))}</ul>
          <h3>📦 Built-in ({built.length})</h3>
          <ul className="qe-list">{built.filter(x => fit(x.q + ' ' + x.a)).map(x => { const off = hiddenKeys.has(quizKey(x)); return (
            <li key={quizKey(x)} className={off ? 'off' : ''}><div><b>{x.pic} {x.q}</b> <span className="u-small">· {unitName(x.u)}</span><div className="u-small">✅ {x.a} · ❌ {x.x.join(' · ')}</div></div>
              <span className="qe-act">{off ? <button className="u-btn" disabled={busy} onClick={() => unhide(x)}>👁️ Show</button> : <button className="u-btn" disabled={busy} onClick={() => hide(x)}>🙈 Hide</button>}</span></li>); })}</ul>
        </div>
      )}
    </section>
  );
}

const CSS = `
.qe .qe-grades{ gap:.35rem; } .qe .qe-chip{ padding:.35rem .7rem; color:var(--u-ink); } .qe .qe-chip.on{ background:var(--u-g3)!important; color:#16203F; }
.qe label{ display:block; font-weight:800; margin:.45rem 0; color:var(--u-ink); }
.qe input, .qe select, .qe textarea{ display:block; width:100%; box-sizing:border-box; margin-top:.2rem; font:inherit; font-weight:600; padding:.5rem .6rem; border:3px solid var(--u-line); border-radius:12px; background:var(--u-card); color:var(--u-ink); }
.qe textarea{ font-family:ui-monospace, Menlo, Consolas, monospace; font-size:.9rem; }
.qe .qe-wrongs{ display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:0 .6rem; }
.qe .qe-ok input{ border-color:#2E9E5B; } .qe .qe-pic input{ max-width:9rem; }
.qe .qe-tabs{ margin:.7rem 0 .3rem; gap:.4rem; } .qe .qe-tabs .u-btn{ color:var(--u-ink); }
.qe .qe-preview{ border:3px dashed var(--u-line); border-radius:14px; padding:.6rem .8rem; margin:.6rem 0; text-align:center; }
.qe .qe-ppic{ font-size:2.2rem; } .qe .qe-pq{ font-family:var(--u-display); font-size:1.3rem; margin:.2rem 0; }
.qe .qe-popts{ display:flex; flex-wrap:wrap; gap:.4rem; justify-content:center; margin-top:.4rem; }
.qe .qe-popts span{ border:2px solid var(--u-line); border-radius:10px; padding:.25rem .6rem; font-weight:800; background:var(--u-soft); }
.qe .qe-popts span.ok{ border-color:#2E9E5B; }
.qe .qe-errs{ text-align:left; color:#B3261E; font-weight:800; margin:.4rem 0 0; }
.qe .qe-table{ overflow-x:auto; margin:.5rem 0; } .qe table{ border-collapse:collapse; width:100%; font-size:.92rem; }
.qe th, .qe td{ border-bottom:2px solid var(--u-soft); padding:.3rem .4rem; text-align:left; vertical-align:top; }
.qe tr.bad td{ background:rgba(255,80,80,.10); }
.qe .qe-list{ list-style:none; padding:0; margin:.3rem 0 .8rem; } .qe .qe-list li{ display:flex; gap:.6rem; justify-content:space-between; align-items:center; padding:.45rem 0; border-bottom:2px solid var(--u-soft); }
.qe .qe-list li.off{ opacity:.5; } .qe .qe-list li.off b{ text-decoration:line-through; }
.qe .qe-act{ display:flex; gap:.3rem; flex:none; } .qe .qe-act .u-btn{ padding:.3rem .6rem; color:var(--u-ink); }
.qe .qe-find{ flex:1; display:flex; align-items:center; gap:.4rem; margin:0; } .qe .qe-find input{ margin:0; }
.qe .qe-warn{ margin:.5rem 0; } .qe code{ font-size:.85rem; word-break:break-word; }
.qe h3{ margin:.8rem 0 .2rem; }
.qe .qe-ai{ border:3px solid var(--u-line); border-radius:14px; padding:.5rem .8rem; margin:.5rem 0; background:var(--u-soft); }
.qe .qe-ai summary{ cursor:pointer; } .qe .qe-ai .u-row{ align-items:flex-end; gap:.5rem; }
.qe .qe-n{ margin:0; } .qe .qe-n select{ width:auto; }
.qe .qe-prompt{ font-size:.8rem; margin-top:.5rem; }
`;
