// @ts-nocheck -- checked by Learning Hub tests; teacher form UI, skip strict type rules for this file
/* 🧠 Quiz questions editor (🔑 Teacher panel). Add one, add many (paste lines or copy rows from Excel /
   Google Sheets), see / edit / delete, and hide built-in questions. Saved in Lovable Cloud (lib/quizbank.ts). */
import { useEffect, useMemo, useState } from 'react';
import { DATA } from '../lib/core';
import { FoldH2 } from '../lib/fold';
import { builtinQuiz, allEsQuiz, quizKey } from '../data/esQuiz';
import { levelHints } from '../lib/level';
import { normQ, lastAdded, customVersion as rowsVersion, refreshCustom, customRows, addCustom, updateCustom, setPics, lastPicSkipped, deleteCustom, checkQ, onCustomChange, lastStatus, saveToGitHub, ghState, onGh, isPreviewSite } from '../lib/quizbank';
import { TEACHER_QUIZ } from '../data/teacherQuiz';
import { pickPic, emojiForWord, searchEmoji } from '../data/wordEmoji';

const GR = [['g3', 'Grade 3'], ['g4', 'Grade 4'], ['g5', 'Grade 5'], ['g6', 'Grade 6'], ['g7', '中1'], ['g8', '中2'], ['g9', '中3']];
type Draft = { q: string; ja: string; a: string; w1: string; w2: string; w3: string; pic: string };
const EMPTY: Draft = { q: '', ja: '', a: '', w1: '', w2: '', w3: '', pic: '' };
/* picAuto: true when the current pic was filled by pickPic (so we can refresh it when the answer changes) */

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


/* When an AI chat (or copying) loses the line breaks, many questions arrive on ONE line:
   "q | ja | right | w1; w2; w3 NEXT QUESTION | ja | right | w1; w2; w3 …". Split them again:
   the next question starts after the 3rd wrong answer (after its full stop, or at the next capital letter). */
const EMOJI_START = /^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*)\s*/u;
function splitLastWrong(last: string): [string, string] {
  const t = last.trim(); const re = /\s+(?=[A-Z“"‘'(])/g; let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const before = t.slice(0, m.index);
    if (/,$/.test(before)) continue; // "No, I can’t." — the capital after a comma is part of the answer
    return [before, t.slice(m.index + m[0].length)];
  }
  return [t, ''];
}
function parseMerged(line: string) {
  const tk = line.split('|').map(x => x.trim()); const out: any[] = [];
  let i = 0; let q = tk[0]; // q = the question that starts at token i
  while (i + 3 < tk.length) {
    const ja = tk[i + 1]; const a = tk[i + 2]; const parts = tk[i + 3].split(';').map(x => x.trim());
    const [w3, rest] = splitLastWrong(parts.pop() || ''); const x = [...parts, w3].filter(Boolean);
    let pic = ''; let next = rest; let at = i + 3; // token where the next question begins
    if (!rest && i + 4 < tk.length) {
      const e = tk[i + 4].match(EMOJI_START);
      if (e) { pic = e[1]; next = tk[i + 4].slice(e[0].length); } else next = tk[i + 4];
      at = i + 4;
    }
    out.push({ q, ja, a, x, pic, joined: true });
    if (!next) break; i = at; q = next;
  }
  return out;
}
/** the whole box → questions (one per line, or several joined on one line) */
function parseAll(text: string) {
  const res: any[] = [];
  text.split('\n').forEach(raw => {
    const bars = (raw.match(/\|/g) || []).length;
    if (bars > 5 && !raw.includes('\t')) parseMerged(raw.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, '')).forEach(p => res.push(p));
    else { const p = parseLine(raw); if (p) res.push(p); }
  });
  return res;
}

const EXAMPLE = `You use it on a rainy day. | 雨の日に使うものは？ | umbrella | ruler; pencil; cup
This animal says “moo”. | 「モー」と鳴く動物は？ | cow | cat; dog; pig
What shape is this? | この形は？ | star | heart; circle; square | ⭐
He ___ English every day. | 彼は毎日英語を勉強します。 | studies | study; studying; studys`;

/** a ready prompt for any AI chat (ChatGPT, Claude, Gemini…), filled in for this grade and unit */
const LEVEL_RULE: Record<string, string> = {
  g3: 'Level: 3rd grade elementary (Let’s Try 1), age 8–9. They know very few English words. Make most questions “What is this?” / “What color is this?” with an emoji, or “「けしゴム」 in English?”. Questions: 8 words or fewer. Answers: one word or a short greeting from this unit.',
  g4: 'Level: 4th grade elementary (Let’s Try 2), age 9–10. Very easy English. Many questions can be “What is this?” with an emoji, or “「パン屋」 in English?”. Questions: 9 words or fewer. Answers: words or short phrases from this unit.',
  g5: 'Level: 5th grade elementary (New Horizon 5), age 10–11. Easy English: short sentences in the present tense, “I can…”, “I want…”, “Where is…?”. Questions: 11 words or fewer.',
  g6: 'Level: 6th grade elementary (New Horizon 6), age 11–12. Easy English, present and simple past (went, ate, saw). Questions: 12 words or fewer.',
  g7: 'Level: 1st year junior high (New Horizon 1). Simple or medium: only grammar taught up to this unit (be, do/does, can, present continuous, simple past, was/were). Questions: 13 words or fewer.',
  g8: 'Level: 2nd year junior high (New Horizon 2). Simple or medium: grammar up to this unit (future, when/if/because, to-infinitive, -ing, have to/must, comparison, passive). Questions: 15 words or fewer.',
  g9: 'Level: 3rd year junior high (New Horizon 3). Simple or medium: grammar up to this unit (present perfect, It is … for … to …, indirect questions, relative pronouns, I wish / If I were). Questions: 17 words or fewer.',
};
function aiPrompt(gLabel: string, book: string, es: boolean, unit: any, n: number, gid = ''): string {
  const words = unit ? String(unit.text || '').split('\n').filter(l => l.includes('|')).map(l => l.split('|')[0].trim()).filter(Boolean).slice(0, 60) : [];
  return [
    `Write ${n} English quiz questions for Japanese ${es ? 'elementary' : 'junior high'} school students: ${book && book.includes(gLabel) ? book : gLabel + (book ? ' (' + book + ')' : '')}` + (unit ? `, ${typeof unit.n === 'number' ? 'Unit ' + unit.n : unit.title}: “${unit.title}”.` : ', any unit of the year.'),
    unit && unit.goal ? `Unit goal: ${unit.goal}` : '',
    LEVEL_RULE[gid] || '',
    'Keep every question simple or medium for Japanese children of this age. No difficult or rare words, no tricky grammar from later units.',
    words.length ? `Use mostly these words from the unit: ${words.join(', ')}.` : '',
    '',
    'Answer with ONLY the question lines, all inside ONE code block (so the line breaks are kept): no numbers, no headings, no explanations, no blank lines. One question per line in exactly this format:',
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
  const [g, setG] = useState('g5'); const [u, setU] = useState(''); const [tab, setTab] = useState<'one' | 'many' | 'see' | 'count'>('one');
  const [d, setD] = useState<Draft>(EMPTY);
  const [picOpen, setPicOpen] = useState(false);
  const [picAuto, setPicAuto] = useState(false);
  const [picOff, setPicOff] = useState(false); // teacher pressed Clear on the picture: keep it empty (no auto-pick, also when saving)
  const [picQ, setPicQ] = useState(''); const [editId, setEditId] = useState<string | null>(null);
  const [paste, setPaste] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [aiN, setAiN] = useState(20);
  const [find, setFind] = useState(''); const [, bump] = useState(0); const [st, setSt] = useState(lastStatus());
  useEffect(() => { const off = onCustomChange(() => bump(n => n + 1)); refreshCustom(true).then(setSt); return off; }, []);
  const units = (DATA.find(x => x.id === g)?.units || []) as any[];
  useEffect(() => { setU(''); }, [g]);
  /* auto picture: fill empty pic (or refresh if still auto) from answer then question words.
     Also when editing a saved question: an empty picture is filled, a picture it already has is never touched. */
  useEffect(() => {
    const a = d.a.trim(), q = d.q.trim();
    if (!a && !q) return;
    if (picOff) return; // teacher cleared the picture on purpose
    if (d.pic && !picAuto) return; // teacher chose a picture, or the saved question already has one
    const e = pickPic(a, q);
    if (e !== d.pic) { setD(prev => ({ ...prev, pic: e })); setPicAuto(!!e); }
  }, [d.a, d.q, editId]); // eslint-disable-line react-hooks/exhaustive-deps

  const unitName = (id: string) => { if (!id) return 'Whole grade'; const x = units.find(y => y.id === id); return x ? (typeof x.n === 'number' ? 'Unit ' + x.n + ': ' : '') + x.title : id; };

  const gLabel = GR.find(x => x[0] === g)?.[1] || g; const G = DATA.find(x => x.id === g);
  const prompt = aiPrompt(gLabel, G?.book || '', /^g[3-6]$/.test(g), u ? units.find(x => x.id === u) : null, aiN, g);
  const copyPrompt = async () => { try { await navigator.clipboard.writeText(prompt); setMsg('📋 Prompt copied. Paste it into your AI chat, then paste the answer below.'); } catch { setMsg('Could not copy: select the text in the box and copy it.'); } };
  const draftQ = { q: d.q.trim(), a: d.a.trim(), x: [d.w1, d.w2, d.w3].map(s => s.trim()).filter(Boolean), pic: d.pic.trim() };
  const draftDup = !editId && !!draftQ.q && allEsQuiz().some(x => x.g === g && normQ(x.q) + '|' + (x.pic || '') === normQ(draftQ.q) + '|' + draftQ.pic);
  const draftErr = checkQ(draftQ).concat(draftDup ? ['This question is already in the games.'] : []);
  const draftTips = draftErr.length ? [] : levelHints(draftQ, g);
  const pasted = useMemo(() => {
    const have = new Set(allEsQuiz().filter(x => x.g === g).map(x => normQ(x.q) + '|' + (x.pic || ''))); const seen = new Set<string>();
    return parseAll(paste).map(p => {
      const k = normQ(p.q) + '|' + (p.pic || ''); const err = checkQ(p);
      if (p.joined) { const wc = (t: string) => t.split(/\s+/).length; const longest = Math.max(wc(p.a), ...p.x.slice(0, -1).map(wc)); if (wc(p.x[p.x.length - 1] || '') > longest + 2 || /___/.test(p.x.join(' '))) err.push('Check this line: the line breaks were lost, so it may be cut in the wrong place.'); }
      if (k && have.has(k)) err.push('Already in the games.'); else if (k && seen.has(k)) err.push('Same question twice in the box.');
      seen.add(k); return { ...p, err, tips: err.length ? [] : levelHints(p, g) };
    });
  }, [paste, g, rowsVersion()]);
  const good = pasted.filter(p => !p.err.length);

  const say = (m: string | null, ok: string) => { setMsg(m === 'MISSING' ? '⚠️ The database step is not done yet (see the box above), so nothing was saved.' : m ? '⚠️ ' + m : ok); };
  const row = (p: { q: string; ja?: string; a: string; x: string[]; pic?: string }, noAuto = false) => ({ kind: 'q', grade: g, unit: u, question: p.q.trim(), ja: (p.ja || '').trim(), answer: p.a.trim(), wrong: p.x.map(s => s.trim()).filter(Boolean).slice(0, 3), pic: ((p.pic || '').trim() || (noAuto ? '' : pickPic(p.a, p.q))) });

  const saveOne = async () => {
    if (draftErr.length || busy) return; setBusy(true);
    const r = editId ? await updateCustom(editId, row({ ...draftQ, ja: d.ja }, picOff)) : await addCustom([row({ ...draftQ, ja: d.ja }, picOff)]);
    setBusy(false); say(r, editId ? '✅ Question changed.' : lastAdded() ? '✅ Saved! Every tablet gets it next time a game opens.' : 'This question was already saved, so nothing changed.');
    if (!r) { setD(EMPTY); setEditId(null); setPicOff(false); setPicAuto(false); }
  };
  const saveMany = async () => {
    if (!good.length || busy) return; setBusy(true);
    const r = await addCustom(good.map(row)); setBusy(false);
    const n = lastAdded(); const rep = good.length - n; const bad = pasted.length - good.length;
    say(r, `✅ Added ${n} question${n === 1 ? '' : 's'}.` + (rep > 0 ? ` ${rep} ${rep === 1 ? 'was' : 'were'} already saved, so ${rep === 1 ? 'it was' : 'they were'} skipped.` : '') + (bad > 0 ? ` ${bad} line(s) with ⚠️ were not added: fix them and add again.` : ''));
    if (!r) setPaste(pasted.filter(p => p.err.length).map(p => [p.q, p.ja, p.a, p.x.join('; '), p.pic].join(' | ')).join('\n'));
  };

  /* lists for "See questions" */
  const rows = customRows();
  const mine = rows.filter(r => r.kind === 'q' && r.grade === g && (!u || r.unit === u));
  const hides = rows.filter(r => r.kind === 'hide' && r.grade === g && r.unit !== '__diary' && r.unit !== '__cfg' && r.unit !== '__pron');
  const hiddenKeys = new Set(hides.map(r => quizKey({ g: r.grade, u: r.unit, q: r.question, pic: r.pic || undefined })));
  const built = builtinQuiz().filter(x => x.g === g && (!u || x.u === u));
  const f = find.trim().toLowerCase(); const fit = (t: string) => !f || t.toLowerCase().includes(f);
  const total = allEsQuiz().filter(x => x.g === g).length;

  const hide = async (x: any) => { setBusy(true); const r = await addCustom([{ kind: 'hide', grade: x.g, unit: x.u, question: x.q, ja: '', answer: '', wrong: [], pic: x.pic || '' }]); setBusy(false); say(r, '🙈 Hidden. It will not be asked any more.'); };
  const unhide = async (x: any) => { const k = quizKey(x); const ids = hides.filter(r => quizKey({ g: r.grade, u: r.unit, q: r.question, pic: r.pic || undefined }) === k).map(r => r.id); setBusy(true); const r = await deleteCustom(ids); setBusy(false); say(r, '👁️ It is back in the games.'); };
  const del = async (id: string) => { if (!confirm('Delete this question?')) return; setBusy(true); const r = await deleteCustom([id]); setBusy(false); say(r, '🗑️ Deleted.'); };
  const edit = (r: any) => { setPicOff(false); setPicAuto(false); setEditId(r.id); setG(r.grade); setTimeout(() => setU(r.unit || ''), 0); setD({ q: r.question, ja: r.ja || '', a: r.answer, w1: r.wrong[0] || '', w2: r.wrong[1] || '', w3: r.wrong[2] || '', pic: r.pic || '' }); setTab('one'); setTimeout(() => setMsg('✏️ Editing. Change it and press Save.'), 0); };
  /* 🖼️ saved questions of this grade that have no picture, and the picture the answer word would give */
  const noPic = rows.filter(r => r.kind === 'q' && r.grade === g && !(r.pic || '').trim()).map(r => ({ id: r.id, pic: pickPic(r.answer, r.question) })).filter(x => x.pic);
  const fillPics = async () => {
    if (!noPic.length || busy) return;
    if (!confirm('Add a picture to ' + noPic.length + ' questions in ' + (GR.find(x => x[0] === g)?.[1] || g) + '?\n\nThe picture comes from the right answer word (He / She / We stay empty). You can change or clear any picture afterwards.')) return;
    setBusy(true); const r = await setPics(noPic); setBusy(false);
    const sk = lastPicSkipped();
    say(r, '✅ Added pictures to ' + (noPic.length - sk) + ' questions.' + (sk ? ' ' + sk + ' skipped (the same question with that picture already exists).' : ''));
  };
  const copyMine = async () => { const t = rows.filter(r => r.kind === 'q' && r.grade === g).map(r => [r.unit, r.question, r.ja, r.answer, r.wrong.join(';'), r.pic].join('|')).join('\n'); try { await navigator.clipboard.writeText(t); setMsg('📋 Copied ' + t.split('\n').filter(Boolean).length + ' questions (backup text).'); } catch { setMsg('Could not copy on this device.'); } };

  const set = (k: keyof Draft) => (e: any) => setD({ ...d, [k]: e.target.value });
  return (
    <section className="st-card qe">
      <style>{CSS}</style>
      <FoldH2 id="quiz">🧠 Quiz questions (Fun Zone)</FoldH2>
      <p className="u-small">Questions for the Fun Zone games, ES and JHS. Add your own here: they are saved in Lovable Cloud, so <b>every tablet gets them</b>, and copied into GitHub (📦 below). Built-in questions can be hidden.</p>
      <GhBox />
      {st === 'missing' && <div className="u-banner qe-warn"><b>⚠️ One database step is needed first.</b> In Lovable, send this one prompt (database only): <i>“Run the SQL in drizzle/migrations/0005_quiz_questions.sql and then drizzle/migrations/0006_quiz_no_repeats.sql on the database. Do not change any code.”</i> Then reload this page.</div>}
      {(st === 'offline' || st === 'nocloud') && <p className="u-msg">Offline or not connected: questions cannot be saved right now.</p>}

      <div className="qe-pick">
        <div className="u-row left qe-grades" role="group" aria-label="Grade">{GR.map(([id, name]) => <button key={id} className={'u-btn qe-chip' + (g === id ? ' on' : '')} aria-pressed={g === id} onClick={() => setG(id)}>{name}</button>)}</div>
        <label className="qe-unit">Unit <select value={u} onChange={e => setU(e.target.value)}><option value="">Whole grade (all units)</option>{units.map(x => <option key={x.id} value={x.id}>{unitName(x.id)}</option>)}</select></label>
        <p className="u-small">{GR.find(x => x[0] === g)?.[1]}: {total} questions in the games ({rows.filter(r => r.kind === 'q' && r.grade === g).length} added by you).</p>
      </div>

      <div className="u-row left qe-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'one'} className={'u-btn' + (tab === 'one' ? ' u-main' : '')} onClick={() => { setTab('one'); setMsg(''); }}>➕ Add one</button>
        <button role="tab" aria-selected={tab === 'many'} className={'u-btn' + (tab === 'many' ? ' u-main' : '')} onClick={() => { setTab('many'); setMsg(''); }}>📋 Add many</button>
        <button role="tab" aria-selected={tab === 'count'} className={'u-btn' + (tab === 'count' ? ' u-main' : '')} onClick={() => { setTab('count'); setMsg(''); }}>📊 Count</button>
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
          <div className="qe-picbox">
            <div className="qe-picrow">
              <span className="qe-piclabel">Picture {d.pic ? <span className="qe-pice">{d.pic}</span> : <span className="u-small">(none yet)</span>}</span>
              <button type="button" className="u-btn" onClick={() => { setPicOpen(o => !o); setPicQ(''); }}>{picOpen ? '✕ Close' : '🖼️ Change picture'}</button>
              {d.pic && <button type="button" className="u-btn" onClick={() => { setD({ ...d, pic: '' }); setPicAuto(false); setPicOff(true); }}>Clear</button>}
            </div>
            {picOpen && (
              <div className="qe-picker" role="dialog" aria-label="Choose a picture">
                <input className="qe-psearch" value={picQ} onChange={e => setPicQ(e.target.value)} placeholder="Search (apple, rain, happy…)" autoFocus />
                <div className="qe-pgrid">
                  {(() => { const q = picQ.trim(); const w = q ? emojiForWord(q) : null; const l = searchEmoji(q); return (w && !l.includes(w) ? [w, ...l] : l).slice(0, 120); })().map(e => (
                    <button key={e} type="button" className={'qe-pbtn' + (d.pic === e ? ' on' : '')} onClick={() => { setD({ ...d, pic: e }); setPicAuto(false); setPicOff(false); setPicOpen(false); }}>{e}</button>
                  ))}
                </div>
                <p className="u-small">Or type any emoji in the box below.</p>
                <input value={d.pic} onChange={e => { setD({ ...d, pic: e.target.value }); setPicAuto(false); setPicOff(false); }} placeholder="☔ or any emoji" maxLength={32} />
              </div>
            )}
            {!picOpen && !d.pic && (d.a || d.q) && (picOff ? <p className="u-small">No picture (you cleared it). Press 🖼️ Change picture to choose one.</p> : <p className="u-small">Auto-picks from the answer word when it knows one (umbrella → ☂️). Abstract words stay empty.</p>)}
          </div>
          <p className="u-small">🎯 Keep it simple or medium: short sentences and words from this grade’s units (the app shows 💡 when a word may be new for the grade). 💡 hints don’t stop saving; you decide.</p>
          <p className="u-small">💡 Only ONE option may be right. Wrong answers must be clearly wrong (not “also OK”). The picture must not show the answer, unless the question is “What is this?”.</p>
          {(d.q || d.a) && (
            <div className="qe-preview" aria-label="Preview">
              <p className="u-small"><b>Preview</b> · {unitName(u)}</p>
              {draftQ.pic && <div className="qe-ppic">{draftQ.pic}</div>}
              <p className="qe-pq">{draftQ.q || '…'}</p>{d.ja && <p className="u-small" lang="ja">{d.ja}</p>}
              <div className="qe-popts">{[draftQ.a, ...draftQ.x].filter(Boolean).map((o, i) => <span key={i} className={i === 0 ? 'ok' : ''}>{i === 0 ? '✅ ' : ''}{o}</span>)}</div>
              {draftErr.length > 0 && <ul className="qe-errs">{draftErr.map(e => <li key={e}>⚠️ {e}</li>)}</ul>}
              {draftTips.length > 0 && <ul className="qe-tips">{draftTips.map(e => <li key={e}>💡 {e}</li>)}</ul>}
            </div>
          )}
          <div className="u-row left">
            <button className="u-btn u-main" disabled={!!draftErr.length || busy} onClick={saveOne}>{busy ? 'Saving…' : editId ? '💾 Save changes' : '💾 Save question'}</button>
            {(editId || d.q) && <button className="u-btn" onClick={() => { setD(EMPTY); setEditId(null); setPicAuto(false); setPicOff(false); setPicOpen(false); setMsg(''); }}>✕ Clear</button>}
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
              <li>Copy the AI’s answer (the <b>Copy</b> button on its code box keeps the line breaks) and paste it in the big box below. Every line is checked: only ✅ lines are added.</li>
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
                <tbody>{pasted.map((p, i) => <tr key={i} className={p.err.length ? 'bad' : ''}><td>{p.err.length ? '⚠️' : '✅'}</td><td>{p.pic} {p.q}{p.ja && <div className="u-small" lang="ja">{p.ja}</div>}</td><td>{p.a}</td><td>{p.x.join(' · ')}</td><td className="u-small">{p.err.join(' ')}{p.tips && p.tips.length > 0 && <span className="qe-tip">💡 {p.tips.join(' ')}</span>}</td></tr>)}</tbody></table>
            </div>
          )}
          <div className="u-row left">
            <button className="u-btn u-main qe-addmany" disabled={!good.length || busy} onClick={saveMany}>{busy ? 'Saving…' : good.length ? `💾 Add ${good.length} question${good.length === 1 ? '' : 's'}` : pasted.length ? 'Nothing new to add' : '💾 Add questions'}</button>
            {paste && <button className="u-btn" onClick={() => setPaste('')}>✕ Clear</button>}
          </div>
        </div>
      )}

      {tab === 'count' && <CountTable rows={rows} onPick={(gg, uu) => { setG(gg); setTimeout(() => setU(uu), 0); setTab('many'); setMsg('➕ Adding to ' + (GR.find(x => x[0] === gg)?.[1] || gg) + ' · ' + (uu ? 'this unit' : 'whole grade') + '.'); }} />}
      {tab === 'see' && (
        <div className="qe-see">
          <div className="u-row left"><label className="qe-find">🔎 <input value={find} onChange={e => setFind(e.target.value)} placeholder="Search" /></label><button className="u-btn" onClick={copyMine}>📋 Copy my questions</button>{noPic.length > 0 && <button className="u-btn u-main" disabled={busy} onClick={fillPics}>{busy ? 'Saving…' : '🖼️ Fill missing pictures (' + noPic.length + ')'}</button>}</div>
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

/** 📊 how many questions each unit has (built-in that are not hidden + yours), so the teacher can fill the gaps */
function CountTable({ rows, onPick }: { rows: any[]; onPick: (g: string, u: string) => void }) {
  const [gSel, setGSel] = useState('all');
  const all = allEsQuiz(); const hiddenN = rows.filter(r => r.kind === 'hide' && r.unit !== '__diary' && r.unit !== '__cfg' && r.unit !== '__pron').length;
  const grades = GR.filter(([id]) => gSel === 'all' || id === gSel);
  const count = (g: string, u: string, mine: boolean) => all.filter(x => x.g === g && (x.u || '') === u && !!x.id === mine).length;
  const cls = (n: number) => (n < 5 ? 'low' : n < 10 ? 'mid' : 'ok');
  return (
    <div className="qe-count">
      <p className="u-small">Questions in the Fun Zone and Live Quiz for each unit. <span className="qe-k low">under 5</span> <span className="qe-k mid">5–9</span> <span className="qe-k ok">10+</span> · Tap a unit to add questions to it.{hiddenN ? ` (${hiddenN} built-in hidden by you are not counted.)` : ''}</p>
      <div className="u-row left qe-grades">{[['all', 'All grades'], ...GR].map(([id, name]) => <button key={id} className={'u-btn qe-chip' + (gSel === id ? ' on' : '')} onClick={() => setGSel(id)}>{name}</button>)}</div>
      {grades.map(([gid, gname]) => {
        const G = DATA.find(x => x.id === gid); const us = (G?.units || []) as any[];
        const list = us.map(u => ({ id: u.id, name: (typeof u.n === 'number' ? 'Unit ' + u.n + ': ' : '') + u.title, b: count(gid, u.id, false), m: count(gid, u.id, true) }));
        const wide = { b: count(gid, '', false), m: count(gid, '', true) };
        const tb = list.reduce((s, x) => s + x.b, 0) + wide.b; const tm = list.reduce((s, x) => s + x.m, 0) + wide.m;
        return (
          <div key={gid} className="qe-table" role="region" aria-label={gname + ' question count'} tabIndex={0}>
            <table><thead><tr><th>{gname}</th><th>📦 Built-in</th><th>✍️ Yours</th><th>Total</th></tr></thead>
              <tbody>
                {list.map(x => <tr key={x.id} className="qe-crow" onClick={() => onPick(gid, x.id)}><td>{x.name}</td><td>{x.b}</td><td>{x.m || ''}</td><td><span className={'qe-k ' + cls(x.b + x.m)}>{x.b + x.m}</span></td></tr>)}
                {(wide.b + wide.m) > 0 && <tr className="qe-crow" onClick={() => onPick(gid, '')}><td><i>Whole grade (all units)</i></td><td>{wide.b || ''}</td><td>{wide.m || ''}</td><td>{wide.b + wide.m}</td></tr>}
                <tr className="qe-ctot"><td><b>Total</b></td><td><b>{tb}</b></td><td><b>{tm}</b></td><td><b>{tb + tm}</b></td></tr>
              </tbody></table>
          </div>
        );
      })}
    </div>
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

.qe .qe-picbox{ margin:.45rem 0; }
.qe .qe-picrow{ display:flex; flex-wrap:wrap; align-items:center; gap:.4rem; }
.qe .qe-piclabel{ font-weight:800; color:var(--u-ink); }
.qe .qe-pice{ font-size:1.8rem; margin-left:.3rem; }
.qe .qe-picker{ border:3px solid var(--u-line); border-radius:14px; padding:.6rem; margin-top:.4rem; background:var(--u-card); }
.qe .qe-psearch{ width:100%; box-sizing:border-box; margin-bottom:.4rem; padding:.45rem .6rem; border:3px solid var(--u-line); border-radius:10px; font:inherit; }
.qe .qe-pgrid{ display:grid; grid-template-columns:repeat(auto-fill, minmax(2.4rem, 1fr)); gap:.25rem; max-height:11rem; overflow:auto; }
.qe .qe-pbtn{ font-size:1.5rem; padding:.2rem; border:2px solid transparent; border-radius:8px; background:transparent; cursor:pointer; line-height:1.2; }
.qe .qe-pbtn:hover, .qe .qe-pbtn.on{ border-color:var(--u-line); background:var(--u-soft); }
.qe .qe-ppic{ font-size:2.2rem; } .qe .qe-pq{ font-family:var(--u-display); font-size:1.3rem; margin:.2rem 0; }
.qe .qe-popts{ display:flex; flex-wrap:wrap; gap:.4rem; justify-content:center; margin-top:.4rem; }
.qe .qe-popts span{ border:2px solid var(--u-line); border-radius:10px; padding:.25rem .6rem; font-weight:800; background:var(--u-soft); }
.qe .qe-popts span.ok{ border-color:#2E9E5B; }
.qe .qe-errs{ text-align:left; color:#B3261E; font-weight:800; margin:.4rem 0 0; }
.qe .qe-tips{ text-align:left; color:#8A5A00; font-weight:800; margin:.3rem 0 0; } .qe .qe-tip{ display:block; color:#8A5A00; }
.qe .qe-gh{ display:flex; flex-direction:column; gap:.35rem; margin:.4rem 0 .6rem; font-size:.92rem; } .qe .qe-gh .u-btn{ font-size:.9rem; padding:.3rem .8rem; }
.qe .qe-table{ overflow-x:auto; margin:.5rem 0; } .qe table{ border-collapse:collapse; width:100%; font-size:.92rem; }
.qe th, .qe td{ border-bottom:2px solid var(--u-soft); padding:.3rem .4rem; text-align:left; vertical-align:top; }
.qe tr.bad td{ background:rgba(255,80,80,.10); }
.qe .qe-list{ list-style:none; padding:0; margin:.3rem 0 .8rem; } .qe .qe-list li{ display:flex; gap:.6rem; justify-content:space-between; align-items:center; padding:.45rem 0; border-bottom:2px solid var(--u-soft); }
.qe .qe-list li.off{ opacity:.5; } .qe .qe-list li.off b{ text-decoration:line-through; }
.qe .qe-act{ display:flex; gap:.3rem; flex:none; } .qe .qe-act .u-btn{ padding:.3rem .6rem; color:var(--u-ink); }
.qe .qe-find{ flex:1; display:flex; align-items:center; gap:.4rem; margin:0; } .qe .qe-find input{ margin:0; }
.qe .qe-warn{ margin:.5rem 0; } .qe code{ font-size:.85rem; word-break:break-word; }
.qe h3{ margin:.8rem 0 .2rem; }
.qe .qe-count .qe-table{ margin:.6rem 0 1rem; } .qe .qe-count td:not(:first-child), .qe .qe-count th:not(:first-child){ text-align:center; width:5.5rem; }
.qe .qe-crow{ cursor:pointer; } .qe .qe-crow:hover td{ background:var(--u-soft); } .qe .qe-ctot td{ border-top:3px solid var(--u-line); }
.qe .qe-k{ display:inline-block; min-width:2rem; padding:.05rem .45rem; border-radius:99px; font-weight:800; text-align:center; }
.qe .qe-k.low{ background:#FFD6D6; color:#8A1C1C; } .qe .qe-k.mid{ background:#FFF0B8; color:#6B4A00; } .qe .qe-k.ok{ background:#D4F5DD; color:#14532D; }
.qe .qe-ai{ border:3px solid var(--u-line); border-radius:14px; padding:.5rem .8rem; margin:.5rem 0; background:var(--u-soft); }
.qe .qe-ai summary{ cursor:pointer; } .qe .qe-ai .u-row{ align-items:flex-end; gap:.5rem; }
.qe .qe-n{ margin:0; } .qe .qe-n select{ width:auto; }
.qe .qe-prompt{ font-size:.8rem; margin-top:.5rem; }
`;

/* 📦 GitHub copy of the teacher questions (lib/quizbank.ts → Lovable Cloud function quiz-to-github → data/teacherQuiz.ts) */
function GhBox() {
  const [, force] = useState(0); useEffect(() => onGh(() => force(n => n + 1)), []);
  const g = ghState(); const pv = isPreviewSite(); const inFile = Array.isArray(TEACHER_QUIZ) ? TEACHER_QUIZ.length : 0;
  const when = g.at ? new Date(g.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
  const txt = g.s === 'saving' ? '⏳ Copying to GitHub…'
    : g.s === 'ok' ? `✅ Copied to GitHub at ${when} (${g.count} rows).` : g.s === 'unchanged' ? `✅ GitHub copy is up to date (${g.count} rows).`
    : g.s === 'no-token' ? '⚠️ One setup step is missing: the secret GITHUB_TOKEN (see the steps from Claude).'
    : g.s === 'guard' ? `🛟 Not copied: ${g.msg} Press “Save anyway” only if you really deleted that many.`
    : g.s === 'error' ? '⚠️ ' + (g.msg || 'Could not copy.')
    : pv ? `🧪 Preview: this uses Lovable’s empty test database, so it shows the ${inFile} questions from the GitHub file and does not copy anything.`
    : `New and changed questions are copied to GitHub automatically, 4 seconds after you save. The code now has ${inFile}.`;
  return (
    <div className="u-banner qe-gh"><span>📦 <b>GitHub copy</b>: {txt} {g.link ? <a href={g.link} target="_blank" rel="noreferrer">See the change</a> : null}</span>
      <span className="u-row left">
        {!pv && <button className="u-btn" disabled={g.s === 'saving'} onClick={() => saveToGitHub()}>📦 Save to GitHub now</button>}
        {g.s === 'guard' && <button className="u-btn" onClick={() => saveToGitHub(true)}>Save anyway</button>}
      </span>
    </div>
  );
}
