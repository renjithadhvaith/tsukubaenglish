// @ts-nocheck -- checked by pronstudio.test.tsx; skip strict type rules like the other game files
/* 🗣️ Pronunciation Studio (Dec 2026) — the teacher pastes 4–5 textbook sentences, saves them for this grade/unit,
   and shares the page with the 🔗 Share button like any game. Five rooms:
     📖 Study        syllables (slashes · dots · bubbles), 💪 stress, 🥁 sentence rhythm, 👻 katakana traps
     🔢 Beat Count   how many beats in every word of every sentence? Check → total of correct words
     💪 Stress Spot  tap the strong beat of each long word
     🎤 Echo         listen → shadow → record yourself → play both → self-check (before peer feedback)
     👂 Peer Listen  classmates tap every word a speaker missed or changed (each tap +1, by mistake type),
                     then discuss, write two stars and a wish, and download the report (Word or PDF) for the teacher.
   Research behind the design (see docs/PRONUNCIATION-STUDIO.md):
   - Japanese learners store English clusters WITH extra vowels in their mental word list, so they read "desk" as
     de-su-ku even when they can copy it by ear (Nogita & Fan): show the beats in the spelling and contrast them with
     the katakana beats.
   - Explicit syllable instruction helped Japanese students count syllables and be understood (He & Takaki, LET 62).
   - Stress training helps mostly the words that were trained (Hosaka & Saito 2026): so the words come from the unit.
   - A short peer-assessment round helps learners judge their own speech more accurately (Tsunemoto & Trofimovich):
     self-check first (Echo), then peer listening, focused on being understood, not on sounding native. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, speakLine, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { useLocks } from '../lib/locks';
import { store } from '../lib/core';
import { tokens, splitSentences, syllables, parseFix, fixString, KATAKANA, moraCount, ghostRisk, type Tok, type Syl } from '../lib/syllables';
import { localSets, fetchSets, saveSet, deleteSet, newId, type PronSet } from '../lib/pronsets';
import { vpPrefetch, vpWarm } from '../lib/voicepack';
import { HelpMeButton, JudgeBar } from '../components/HelpMe';
import './pronstudio.css';

const uidNow = () => { try { return window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[1] || 'u1'; } catch { return 'u1'; } };
const sentText = (x: any) => (typeof x === 'string' ? x : (x && (x.en || x.s)) || '');

/* ---------- one word drawn in syllables ---------- */
export type Look = { style: 'slash' | 'dot' | 'bubble'; stress: boolean; rhythm: boolean; traps: boolean };
export function SylWord({ t, look, onTap, extra, cls = '' }: { t: Tok; look: Look; onTap?: () => void; extra?: any; cls?: string }) {
  const s = t.syl;
  const inner = !s ? <span>{t.word}</span> : s.parts.map((p, i) => (
    <span key={i} className="ps-syl-wrap">
      {i > 0 && look.style !== 'bubble' && <span className="ps-sep" aria-hidden="true">{look.style === 'slash' ? '/' : '·'}</span>}
      <span className={'ps-syl' + (look.style === 'bubble' ? ' ps-bub ps-b' + (i % 4) : '') + (look.stress && i === s.stress && s.n > 1 ? ' ps-strong' : '') + (look.stress && s.n === 1 && !t.fn ? ' ps-strong1' : '')}>{p}</span>
    </span>
  ));
  const kata = look.traps && t.syl ? KATAKANA[t.key] : '';
  const beats = t.syl ? t.syl.n : 0;
  return (
    <span className={'ps-word ' + cls + (t.fn ? ' ps-fn' : '')}>
      {t.pre && <span className="ps-punct">{t.pre}</span>}
      <button type="button" className="ps-wbtn" onClick={onTap || (() => t.word && say(t.word))} aria-label={t.word}>
        <span className="ps-letters">{inner}</span>
        {look.rhythm && t.syl && <span className="ps-dots" aria-hidden="true">{t.syl.parts.map((_, i) => <i key={i} className={!t.fn && (i === t.syl.stress || t.syl.n === 1) ? 'big' : ''} />)}</span>}
        {kata && <span className="ps-kata" title="katakana beats vs English beats"><span lang="ja">{kata}</span> {moraCount(kata)}→{beats}</span>}
        {!kata && look.traps && t.syl && t.syl.n === 1 && ghostRisk(t.word) && !t.fn && <span className="ps-ghost" title="no extra vowel at the end">👻✕</span>}
        {extra}
      </button>
      {t.post && <span className="ps-punct">{t.post}</span>}
    </span>
  );
}

function LookBar({ look, set }: { look: Look; set: (l: Look) => void }) {
  return (
    <div className="ps-lookbar" role="toolbar" aria-label="How to show the syllables">
      <span className="ps-seg">
        {(['slash', 'dot', 'bubble'] as const).map(k => <button key={k} type="button" className={look.style === k ? 'on' : ''} onClick={() => set({ ...look, style: k })}>{k === 'slash' ? 'beau/ti/ful' : k === 'dot' ? 'beau·ti·ful' : '🫧 bubbles'}</button>)}
      </span>
      <button type="button" className={'ps-tog' + (look.stress ? ' on' : '')} onClick={() => set({ ...look, stress: !look.stress })}>💪 Stress</button>
      <button type="button" className={'ps-tog' + (look.rhythm ? ' on' : '')} onClick={() => set({ ...look, rhythm: !look.rhythm })}>🥁 Rhythm</button>
      <button type="button" className={'ps-tog' + (look.traps ? ' on' : '')} onClick={() => set({ ...look, traps: !look.traps })}>👻 Katakana traps</button>
    </div>
  );
}

/* ---------- sentence line with read-along ---------- */
function Line({ s, fix, look, onWord, extraFor, clsFor }: { s: string; fix: any; look: Look; onWord?: (i: number, t: Tok) => void; extraFor?: (i: number, t: Tok) => any; clsFor?: (i: number, t: Tok) => string }) {
  const toks = useMemo(() => tokens(s, fix), [s, fix]);
  const [hi, setHi] = useState(-1);
  const play = () => { setHi(-1); speakLine(s, undefined, { onWord: i => setHi(i), onEnd: () => setHi(-1) }); };
  return (
    <div className="ps-line">
      {!onWord && <button type="button" className="ps-play" onClick={play} aria-label="Listen to the sentence">🔊</button>}
      <div className="ps-words">{toks.map((t, i) => <SylWord key={i} t={t} look={look} cls={(i === hi ? 'ps-hi ' : '') + (clsFor ? clsFor(i, t) : '')} onTap={onWord ? () => onWord(i, t) : undefined} extra={extraFor ? extraFor(i, t) : null} />)}</div>
    </div>
  );
}

/* ====================================================== editor (teacher) */
function Editor({ g, u, init, unitSents, onDone }: { g: string; u: string; init: PronSet | null; unitSents: string[]; onDone: (s: PronSet | null, msg?: string) => void }) {
  const [title, setTitle] = useState(init?.title || '');
  const [text, setText] = useState(init ? init.lines.join('\n') : '');
  const [fix, setFix] = useState<Record<string, string>>(init?.fix || {});
  const [edit, setEdit] = useState<{ key: string; word: string; val: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const lines = splitSentences(text);
  const look: Look = { style: 'dot', stress: true, rhythm: false, traps: false };
  const guesses = new Set<string>(); lines.forEach(l => tokens(l, fix).forEach(t => { if (t.syl?.src === 'rule') guesses.add(t.key); }));
  const save = async () => {
    if (!lines.length) return; setBusy(true);
    const s: PronSet = { id: init?.id || newId(), g, u, title: title.trim() || lines[0].slice(0, 40), lines, fix, at: Date.now() };
    const msg = await saveSet(s); setBusy(false); onDone(s, msg || '✅ Saved for this unit. Use 🔗 Share above to send the link.');
  };
  return (
    <div className="ps-card">
      <h3>✏️ {init ? 'Edit sentences' : 'New sentences'} <small>({g.toUpperCase()} · {u})</small></h3>
      <label className="ps-lab">Title <input value={title} maxLength={60} onChange={e => setTitle(e.target.value)} placeholder="e.g. Unit 3 Read and Think" /></label>
      <label className="ps-lab">Paste 4–5 sentences from the textbook (one per line, or as a paragraph). Up to 12.
        <textarea rows={6} value={text} onChange={e => setText(e.target.value)} placeholder={'I played tennis with my friends yesterday.\nIt was really exciting.'} />
      </label>
      {unitSents.length > 0 && !text && <button type="button" className="ps-btn" onClick={() => setText(unitSents.slice(0, 5).join('\n'))}>⚡ Use this unit's key sentences</button>}
      {lines.length > 0 && <>
        <p className="ps-small">Check the beats. <b>Tap any word to fix it</b>: dots split the beats, CAPITALS = the strong beat (e.g. <code>BEAU.ti.ful</code>, <code>to.MA.to</code>).{guesses.size > 0 && <> 🤔 = not in the dictionary, please check ({guesses.size}).</>}</p>
        <div className="ps-preview">{lines.map((l, k) => <Line key={k} s={l} fix={fix} look={look}
          onWord={(i, t) => t.syl && setEdit({ key: t.key, word: t.word, val: fixString(t.syl) })}
          extraFor={(i, t) => (t.syl?.src === 'rule' ? <sup className="ps-guess">🤔</sup> : t.syl?.src === 'teacher' ? <sup className="ps-guess">✔︎</sup> : null)} />)}</div>
      </>}
      {edit && <div className="ps-fixbox">
        <b>{edit.word}</b> <input autoFocus value={edit.val} onChange={e => setEdit({ ...edit, val: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') (document.getElementById('ps-fixok') as any)?.click(); }} />
        <button id="ps-fixok" type="button" className="ps-btn ps-main" onClick={() => { if (!parseFix(edit.val, edit.word)) return; setFix({ ...fix, [edit.key]: edit.val.trim() }); setEdit(null); }}>OK</button>
        {fix[edit.key] && <button type="button" className="ps-btn" onClick={() => { const f = { ...fix }; delete f[edit.key]; setFix(f); setEdit(null); }}>↺ Dictionary</button>}
        <button type="button" className="ps-btn" onClick={() => setEdit(null)}>Cancel</button>
        {!parseFix(edit.val, edit.word) && <span className="ps-warn">The letters must spell “{edit.word}”.</span>}
      </div>}
      <div className="ps-row">
        <button type="button" className="ps-btn ps-main" disabled={!lines.length || busy} onClick={save}>{busy ? 'Saving…' : '💾 Save for this unit'}</button>
        <button type="button" className="ps-btn" onClick={() => onDone(null)}>Cancel</button>
      </div>
    </div>
  );
}

/* ====================================================== 🔢 Beat Count */
function BeatCount({ set, ctx, look }: { set: PronSet; ctx: GameCtx; look: Look }) {
  const rows = useMemo(() => set.lines.map(l => tokens(l, set.fix)), [set]);
  const [ans, setAns] = useState<Record<string, number>>({}); const [checked, setChecked] = useState(false); const [down, setDown] = useState(false);
  const keyOf = (r: number, i: number) => r + ':' + i;
  const all = rows.flatMap((ts, r) => ts.map((t, i) => ({ t, k: keyOf(r, i), r }))).filter(x => x.t.syl);
  const done = all.filter(x => ans[x.k]).length;
  const right = all.filter(x => ans[x.k] === x.t.syl.n).length;
  const tap = (k: string, minus = false) => { if (checked) return; const dn = down !== minus; sfx.tap ? sfx.tap() : sfx.coin(); setAns(a => { const v = a[k] || 0; const n = dn ? Math.max(0, v - 1) : (v % 6) + 1; const o = { ...a }; if (n) o[k] = n; else delete o[k]; return o; }); };
  const check = () => { setChecked(true); all.forEach(x => ctx.record(x.t.word.toLowerCase(), ans[x.k] === x.t.syl.n)); right === all.length ? sfx.win() : sfx.good(); };
  const missed = all.filter(x => checked && ans[x.k] !== x.t.syl.n);
  const hidden: Look = { ...look, style: 'dot', stress: false, rhythm: false, traps: false };
  return (
    <div className="ps-card">
      <p className="ps-q">How many beats (syllables) in each word? <b>Tap a word</b> to count. <span lang="ja">それぞれの単語は何拍？ タップして数えよう。</span></p>
      {!checked && <div className="ps-toolbar" role="toolbar" aria-label="Beat Count tools">
        <span className="ps-seg">
          <button type="button" className={!down ? 'on' : ''} onClick={() => setDown(false)}>➕ Count up</button>
          <button type="button" className={down ? 'on ps-downon' : ''} onClick={() => setDown(true)}>➖ Count down</button>
        </span>
        <button type="button" className="ps-btn" disabled={!done} onClick={() => { setAns({}); setDown(false); }}>↺ Reset all</button>
        <span className="ps-prog" aria-label={done + ' of ' + all.length + ' counted'}><i style={{ width: (100 * done / Math.max(1, all.length)) + '%' }} /><b>{done} / {all.length}</b></span>
        <button type="button" className="ps-btn ps-main" disabled={done < all.length} onClick={check}>✓ Check</button>
      </div>}
      {rows.map((ts, r) => (
        <div key={r} className="ps-line">
          <button type="button" className="ps-play" onClick={() => speakLine(set.lines[r])}>🔊</button>
          <div className="ps-words">{ts.map((t, i) => {
            if (!t.syl) return <span key={i} className="ps-word ps-punct">{t.pre}{t.word}{t.post}</span>;
            const k = keyOf(r, i); const v = ans[k] || 0; const ok = v === t.syl.n;
            return (
              <span key={i} className="ps-word">
                <button type="button" className={'ps-count' + (checked ? (ok ? ' is-ok' : ' is-no') : v ? ' is-set' : '')} onClick={() => tap(k)} onContextMenu={e => { e.preventDefault(); tap(k, true); }} aria-label={t.word + ' beats ' + v}>
                  <span className="ps-letters">{checked ? <SylWord t={{ ...t, pre: '', post: '' }} look={{ ...hidden, stress: true }} onTap={() => say(t.word)} /> : t.word}</span>
                  <span className="ps-badge">{v || '?'}{checked && !ok ? ' → ' + t.syl.n : ''}</span>
                </button>{t.post && <span className="ps-punct">{t.post}</span>}
              </span>
            );
          })}</div>
          {checked && <span className="ps-linescore">{ts.filter((t, i) => t.syl && ans[keyOf(r, i)] === t.syl.n).length}/{ts.filter(t => t.syl).length}</span>}
        </div>
      ))}
      {!checked ? <div className="ps-row"><span className="ps-small">{done} / {all.length} words counted · right-click (or long-press) a word to count down</span><button type="button" className="ps-btn ps-main" disabled={done < all.length} onClick={check}>✓ Check all</button>{done < all.length && <button type="button" className="ps-btn" onClick={() => setAns(Object.fromEntries(all.map(x => [x.k, ans[x.k] || 1])))}>Fill the rest with 1</button>}</div>
        : <div className="ps-result">
          <div className="ps-big">{right} / {all.length}</div>
          <p>correct beat counts · {Math.round(100 * right / Math.max(1, all.length))}%</p>
          {missed.length > 0 && <div className="ps-missed"><b>Listen and clap again:</b> {missed.map(x => { const k = KATAKANA[x.t.key]; return <span key={x.k} className="ps-chipgrp"><button type="button" className="ps-chip" onClick={() => say(x.t.word)}>{x.t.syl.parts.join('·')} = {x.t.syl.n}{k ? <span lang="ja"> (not {k} {moraCount(k)})</span> : ''}</button><HelpMeButton word={x.t.word} hint={(ans[x.k] || 0) > x.t.syl.n ? 'ghost' : 'stress'} label="🆘" /></span>; })}</div>}
          {missed.some(x => (ans[x.k] || 0) > x.t.syl.n) && <p className="ps-tip">👻 Too many beats? That is the katakana habit: Japanese adds a vowel after most consonants (desk → de-su-ku). In English the consonant ends the beat. <span lang="ja">英語は子音で終わってOK！母音を足さないでね。</span></p>}
          <div className="ps-row"><button type="button" className="ps-btn" onClick={() => { setChecked(false); setAns(a => Object.fromEntries(Object.entries(a).filter(([k]) => !missed.some(m => m.k === k)))); }}>↺ Try the red ones again</button>
            <button type="button" className="ps-btn ps-main" onClick={() => ctx.finish(right, all.length, { title: 'Beat Count' })}>See my score ➜</button></div>
        </div>}
    </div>
  );
}

/* ====================================================== 💪 Stress Spotter */
function StressSpot({ set, ctx }: { set: PronSet; ctx: GameCtx }) {
  const items = useMemo(() => { const seen = new Set<string>(); const out: Tok[] = []; set.lines.forEach(l => tokens(l, set.fix).forEach(t => { if (t.syl && t.syl.n > 1 && t.syl.stress >= 0 && !seen.has(t.key)) { seen.add(t.key); out.push(t); } })); return out; }, [set]);
  const [i, setI] = useState(0); const [pick, setPick] = useState(-1); const [score, setScore] = useState(0);
  const t = items[i];
  useEffect(() => { if (t) { const x = setTimeout(() => say(t.word), 300); return () => clearTimeout(x); } return undefined; }, [i]); // eslint-disable-line
  if (!items.length) return <div className="ps-card"><p>No long words in these sentences. Try 🔢 Beat Count!</p></div>;
  if (!t) return <div className="ps-card ps-result"><div className="ps-big">{score} / {items.length}</div><p>strong beats found</p><button type="button" className="ps-btn ps-main" onClick={() => ctx.finish(score, items.length, { title: 'Stress Spotter' })}>See my score ➜</button></div>;
  const choose = (k: number) => { if (pick >= 0) return; setPick(k); const ok = k === t.syl.stress; ctx.record(t.key, ok); if (ok) { sfx.good(); setScore(s => s + 1); } else sfx.bad(); };
  return (
    <div className="ps-card ps-center">
      <div className="ps-small">{i + 1} / {items.length} · ⭐ {score}</div>
      <p className="ps-q">Which beat is <b>STRONG</b>? <span lang="ja">どこが強い？</span></p>
      <button type="button" className="ps-btn" onClick={() => say(t.word)}>🔊 Listen again</button>
      <div className="ps-stressrow">{t.syl.parts.map((p, k) => (
        <button key={k} type="button" className={'ps-sbtn' + (pick < 0 ? '' : k === t.syl.stress ? ' is-ok ps-jump' : pick === k ? ' is-no' : ' is-dim')} onClick={() => choose(k)}>
          <span className="ps-sdot" style={{ width: pick >= 0 && k === t.syl.stress ? 34 : 16, height: pick >= 0 && k === t.syl.stress ? 34 : 16 }} />{p}
        </button>))}</div>
      {pick >= 0 && <p className="ps-msg">{t.syl.parts.map((p, k) => (k === t.syl.stress ? p.toUpperCase() : p.toLowerCase())).join('-')} {KATAKANA[t.key] ? <span lang="ja">(カタカナ {KATAKANA[t.key]} は平らに言いがち)</span> : ''}</p>}
      {pick >= 0 && <div className="ps-row">{pick !== t.syl.stress && <HelpMeButton word={t.word} hint="stress" />}<button type="button" className="ps-btn ps-main" onClick={() => { setPick(-1); setI(i + 1); }}>Next ➜</button></div>}
    </div>
  );
}

/* ====================================================== 🎤 Echo & Record (self-check) */
const SELF = [{ id: 'vowel', en: 'No extra vowels (desk, not desu-ku)', ja: '母音を足さない' }, { id: 'stress', en: 'Strong beats were strong', ja: '強い音は強く' }, { id: 'ends', en: 'Every -s and -ed was there', ja: '-s / -ed を言えた' }, { id: 'small', en: 'Small words (a, the, in) were there', ja: '小さい単語も言えた' }];
function Echo({ set, look }: { set: PronSet; look: Look }) {
  const [k, setK] = useState(0); const [rec, setRec] = useState<'idle' | 'rec' | 'done'>('idle'); const [url, setUrl] = useState(''); const [err, setErr] = useState('');
  const mr = useRef<any>(null); const chunks = useRef<any[]>([]);
  const skey = 'pron.self.' + set.g + '.' + set.u + '.' + set.id;
  const [self, setSelf] = useState<Record<string, any>>(() => store.get(skey, {}));
  useEffect(() => { store.set(skey, self); }, [self]); // eslint-disable-line
  useEffect(() => () => { try { mr.current?.stream?.getTracks().forEach((x: any) => x.stop()); } catch { /* ignore */ } }, []);
  const s = set.lines[k] || '';
  const start = async () => {
    setErr('');
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      const m = new MediaRecorder(st); chunks.current = []; m.ondataavailable = (e: any) => chunks.current.push(e.data);
      m.onstop = () => { st.getTracks().forEach(x => x.stop()); const b = new Blob(chunks.current, { type: m.mimeType || 'audio/webm' }); setUrl(u => { if (u) URL.revokeObjectURL(u); return URL.createObjectURL(b); }); setRec('done'); };
      mr.current = m; m.start(); setRec('rec'); stopSpeech();
    } catch { setErr('The microphone is not available here. You can still shadow out loud! マイクが使えません。声に出して練習しよう。'); }
  };
  const stop = () => { try { mr.current?.stop(); } catch { /* ignore */ } };
  const mine = self[k] || {};
  return (
    <div className="ps-card">
      <div className="ps-steps"><span>1 👂 Listen</span><span>2 🤫 Whisper along</span><span>3 🗣️ Shadow</span><span>4 🎤 Record</span><span>5 ✅ Check</span></div>
      <div className="ps-small">Sentence {k + 1} / {set.lines.length}</div>
      <Line s={s} fix={set.fix} look={look} />
      <div className="ps-row">
        {rec !== 'rec' ? <button type="button" className="ps-btn ps-rec" onClick={start}>🎤 Record me</button> : <button type="button" className="ps-btn ps-rec on" onClick={stop}>⏹ Stop</button>}
        {url && <><button type="button" className="ps-btn" onClick={() => new Audio(url).play()}>▶️ Me</button><button type="button" className="ps-btn" onClick={() => speakLine(s)}>▶️ Model</button>
          <button type="button" className="ps-btn" onClick={() => { const a = new Audio(url); a.onended = () => speakLine(s); a.play(); }}>🔁 Me, then model</button></>}
      </div>
      {err && <p className="ps-warn">{err}</p>}
      <div className="ps-self">
        <p className="ps-q">Could a friend understand you? <span lang="ja">友だちに伝わるかな？</span></p>
        <div className="ps-row">{['😀', '🙂', '😐'].map(f => <button key={f} type="button" className={'ps-face' + (mine.face === f ? ' on' : '')} onClick={() => setSelf({ ...self, [k]: { ...mine, face: f } })}>{f}</button>)}</div>
        <div className="ps-partner"><span className="ps-flab">👫 Partner check <span lang="ja">友だちチェック</span>:</span> {mine.partner === undefined ? <JudgeBar small onJudge={ok => setSelf({ ...self, [k]: { ...mine, partner: ok } })} /> : <b>{mine.partner ? '✅ Said it right' : '🔁 Not yet'} <button type="button" className="ps-linkbtn" onClick={() => setSelf({ ...self, [k]: { ...mine, partner: undefined } })}>change</button></b>}</div>
        <div className="ps-checks">{SELF.map(c => <label key={c.id} className="ps-check"><input type="checkbox" checked={!!mine[c.id]} onChange={e => setSelf({ ...self, [k]: { ...mine, [c.id]: e.target.checked } })} /> {c.en} <span lang="ja">{c.ja}</span></label>)}</div>
      </div>
      <div className="ps-row">
        <button type="button" className="ps-btn" disabled={k === 0} onClick={() => { setK(k - 1); setUrl(''); setRec('idle'); }}>⬅ Back</button>
        <button type="button" className="ps-btn ps-main" disabled={k >= set.lines.length - 1} onClick={() => { setK(k + 1); setUrl(''); setRec('idle'); }}>Next ➜</button>
      </div>
      <p className="ps-small">Recordings stay on this tablet and are never uploaded. 録音はこの端末だけに残ります。</p>
    </div>
  );
}

/* ====================================================== 👂 Peer Listen */
export const MARKS = [
  { id: 'miss', e: '🕳️', en: 'Missed word', ja: '言わなかった', c: '#e8553e' },
  { id: 'ends', e: '🔚', en: '-s / -ed missing', ja: '-s・-ed がない', c: '#f39c12' },
  { id: 'ghost', e: '👻', en: 'Extra vowel', ja: '母音を足した', c: '#8e44ad' },
  { id: 'stress', e: '💪', en: 'Wrong stress', ja: '強さがちがう', c: '#2e86de' },
  { id: 'sound', e: '🔁', en: 'Sound swap (l/r, s/sh, b/v)', ja: '音がちがう', c: '#16a085' },
  { id: 'other', e: '❓', en: 'Other / unclear', ja: 'その他', c: '#7f8c8d' },
];
type Tally = Record<string, Record<string, number>>; // "line:word" → mark → count
type Round = { kind?: 'present' | 'read'; speaker: string; tally: Tally; votes: Record<string, number>; stars: string; wish: string; names: string; at: number };
const WHOLE = 'Whole class 全員';
const emptyRound = (): Round => ({ kind: 'present', speaker: WHOLE, tally: {}, votes: {}, stars: '', wish: '', names: '', at: Date.now() });
export function topWords(set: PronSet, tally: Tally, n = 3) {
  const words = set.lines.map(l => tokens(l, set.fix));
  return Object.entries(tally).map(([k, m]) => { const [r, i] = k.split(':').map(Number); const sum = Object.values(m).reduce((a, b) => a + b, 0); return { k, word: words[r]?.[i]?.word || '?', sum, m }; }).filter(x => x.sum > 0).sort((a, b) => b.sum - a.sum).slice(0, n);
}
function PeerListen({ set, ctx }: { set: PronSet; ctx: GameCtx }) {
  const skey = 'pron.peer.' + set.g + '.' + set.u + '.' + set.id;
  const [rounds, setRounds] = useState<Round[]>(() => { const r = store.get<Round[]>(skey, []); return Array.isArray(r) && r.length ? r : [emptyRound()]; });
  const [cur, setCur] = useState(() => Math.max(0, rounds.length - 1));
  const [mark, setMark] = useState('miss'); const [undo, setUndo] = useState(false); const [stage, setStage] = useState<'who' | 'listen' | 'talk'>('who');
  useEffect(() => { store.set(skey, rounds); }, [rounds]); // eslint-disable-line
  const R = rounds[cur] || emptyRound();
  const upd = (p: Partial<Round>) => setRounds(rs => rs.map((x, i) => (i === cur ? { ...x, ...p } : x)));
  const tapWord = (r: number, i: number) => {
    const k = r + ':' + i; const m = { ...(R.tally[k] || {}) }; m[mark] = Math.max(0, (m[mark] || 0) + (undo ? -1 : 1));
    if (!undo) { sfx.coin(); try { navigator.vibrate?.(15); } catch { /* ignore */ } }
    upd({ tally: { ...R.tally, [k]: m } });
  };
  const total = (k: string) => Object.values(R.tally[k] || {}).reduce((a, b) => a + b, 0);
  const plainLook: Look = { style: 'dot', stress: false, rhythm: false, traps: false };
  const pres = (R.kind || 'present') === 'present';
  const who = R.speaker === WHOLE ? 'the whole class' : R.speaker || 'the speaker';
  if (stage === 'who') return (
    <div className="ps-card ps-setup">
      <div className="ps-hero"><span className="ps-heroicon">{pres ? '🎤' : '📖'}</span><div>
        <h3>👂 Peer Listen <small>聞き合い</small></h3>
        <p className="ps-lead">{pres ? <>Students <b>give a presentation</b> using these sentences. While they present, the listeners <b>take notes</b>: tap each word that was missed or changed.</> : <>Students <b>read the sentences aloud</b>. The listeners tap each word that was missed or changed.</>} When another listener heard it too, tap it again: 1, 2, 3… <span lang="ja">{pres ? '発表を聞きながらメモ！言えていなかった単語をタップしよう。' : '音読を聞いて、言えていなかった単語をタップ。'}ほかの人も気づいたらもう一度タップ！</span></p>
      </div></div>
      <div className="ps-setgrid">
        <div className="ps-field"><span className="ps-flab">What do they do?</span><span className="ps-seg">
          <button type="button" className={pres ? 'on' : ''} onClick={() => upd({ kind: 'present' })}>🎤 Presentation</button>
          <button type="button" className={!pres ? 'on' : ''} onClick={() => upd({ kind: 'read' })}>📖 Reading aloud</button></span></div>
        <div className="ps-field"><span className="ps-flab">{pres ? 'Presenter' : 'Reader'}</span><span className="ps-seg">
          <button type="button" className={R.speaker === WHOLE ? 'on' : ''} onClick={() => upd({ speaker: WHOLE })}>👥 Whole class</button>
          <button type="button" className={R.speaker !== WHOLE ? 'on' : ''} onClick={() => upd({ speaker: R.speaker === WHOLE ? '' : R.speaker })}>🙋 A student / group</button></span>
          {R.speaker !== WHOLE && <input className="ps-input" value={R.speaker} onChange={e => upd({ speaker: e.target.value })} placeholder="Name, number or group, e.g. No. 12 Haruto / Group 2" autoFocus />}</div>
        <label className="ps-field"><span className="ps-flab">Listeners (note takers)</span><input className="ps-input" value={R.names} onChange={e => upd({ names: e.target.value })} placeholder="e.g. Group 3: Yui, Ren, Sota" /></label>
      </div>
      <p className="ps-small ps-center">💡 Listen for <b>being understood</b> first, not a perfect accent. 「伝わるか」がいちばん大事。</p>
      <div className="ps-row"><button type="button" className="ps-btn ps-main ps-bigbtn" disabled={!R.speaker.trim()} onClick={() => setStage('listen')}>{pres ? '▶ Start the presentation' : '▶ Start listening'}</button></div>
    </div>
  );
  if (stage === 'listen') return (
    <div className="ps-card">
      <div className="ps-peerhead"><b>{pres ? '🎤 Presentation' : '📖 Reading'}: {R.speaker}</b><span className="ps-small">📝 Take notes while {who} {pres ? 'presents' : 'reads'}: pick a mistake type, then tap the word. まちがいの種類 → 単語</span></div>
      <div className="ps-marks">{MARKS.map(m => <button key={m.id} type="button" className={'ps-mark' + (mark === m.id ? ' on' : '')} style={{ ['--mc' as any]: m.c }} onClick={() => { setMark(m.id); setUndo(false); }}>{m.e} {m.en} <small lang="ja">{m.ja}</small></button>)}
        <button type="button" className={'ps-mark ps-undo' + (undo ? ' on' : '')} onClick={() => setUndo(!undo)}>➖ Undo taps</button></div>
      {set.lines.map((l, r) => <Line key={r} s={l} fix={set.fix} look={plainLook}
        onWord={(i, t) => t.word && tapWord(r, i)}
        clsFor={(i) => (total(r + ':' + i) ? 'ps-tapped' : '')}
        extraFor={(i) => { const m = R.tally[r + ':' + i] || {}; const on = MARKS.filter(x => m[x.id]); return on.length ? <span className="ps-tallies">{on.map(x => <span key={x.id} className="ps-tally" style={{ background: x.c }}>{x.e}{m[x.id]}</span>)}</span> : null; }} />)}
      <div className="ps-self">
        <p className="ps-q">How easy was it to understand? (one tap per listener) <span lang="ja">わかりやすさ（一人一回）</span></p>
        <div className="ps-row">{[['😀', 'Easy'], ['🙂', 'Mostly'], ['😐', 'Hard']].map(([f, w]) => <button key={f} type="button" className="ps-face" onClick={() => { sfx.coin(); upd({ votes: { ...R.votes, [f]: (R.votes[f] || 0) + 1 } }); }}>{f}<small>{w} · {R.votes[f] || 0}</small></button>)}</div>
      </div>
      <div className="ps-row"><button type="button" className="ps-btn" onClick={() => setStage('who')}>⬅ Speaker</button><button type="button" className="ps-btn ps-main" onClick={() => setStage('talk')}>💬 Finish & discuss</button></div>
    </div>
  );
  const top = topWords(set, R.tally);
  const byMark = MARKS.map(m => ({ ...m, n: Object.values(R.tally).reduce((a, x) => a + (x[m.id] || 0), 0) })).filter(m => m.n);
  return (
    <div className="ps-card">
      <h3>💬 Talk it over — {pres ? 'presentation by' : 'reading by'} {R.speaker}</h3>
      {top.length ? <div className="ps-fixfirst"><b>🎯 Fix first</b> (most taps): {top.map(t => <button key={t.k} type="button" className="ps-chip" onClick={() => say(t.word)}>{t.word} ×{t.sum}</button>)}</div> : <p>🎉 No taps at all. Great reading!</p>}
      {byMark.length > 0 && <p className="ps-small">{byMark.map(m => `${m.e} ${m.en}: ${m.n}`).join(' · ')}</p>}
      <p className="ps-small">Talk: Which word was hardest to understand? Say it together slowly, then at normal speed. いちばん伝わりにくかった単語は？ いっしょに言ってみよう。</p>
      <WordLookup set={set} tally={R.tally} onAdd={(where, text) => upd(where === 'wish' ? { wish: (R.wish ? R.wish.trim() + ' ' : '') + text } : { stars: (R.stars ? R.stars.trim() + ' ' : '') + text })} />
      <label className="ps-lab">⭐⭐ Two stars: what was good? (いいところ 2つ)<textarea rows={2} value={R.stars} onChange={e => upd({ stars: e.target.value })} placeholder="Your voice was clear. You said “played” well." /></label>
      <label className="ps-lab">🌠 A wish: one thing to practise (練習すること 1つ)<textarea rows={2} value={R.wish} onChange={e => upd({ wish: e.target.value })} placeholder="Please don't add a vowel to “friends”." /></label>
      <div className="ps-row">
        <button type="button" className="ps-btn ps-main" onClick={() => downloadWord(set, rounds)}>📄 Download Word</button>
        <button type="button" className="ps-btn ps-main" onClick={() => printPdf(set, rounds)}>🖨️ PDF / print</button>
        <button type="button" className="ps-btn" onClick={() => setStage('listen')}>⬅ Back</button>
        <button type="button" className="ps-btn" onClick={() => { setRounds(rs => [...rs, emptyRound()]); setCur(rounds.length); setStage('who'); }}>➕ Next speaker</button>
      </div>
      {rounds.length > 1 && <p className="ps-small">The report has all {rounds.length} speakers of this session. <button type="button" className="ps-linkbtn" onClick={() => { if (confirmClear()) { setRounds([emptyRound()]); setCur(0); setStage('who'); } }}>🗑️ Start a new session</button></p>}
    </div>
  );
}

/* 🔎 Word lookup (Talk it over): find any word, see its beats + strong beat + katakana trap, hear it,
   and drop a ready sentence into the stars or the wish, so the written feedback is specific and correct. */
export function WordLookup({ set, tally, onAdd }: { set: PronSet; tally: Tally; onAdd: (where: 'stars' | 'wish', text: string) => void }) {
  const words = useMemo(() => { const seen = new Set<string>(); const out: string[] = []; set.lines.forEach(l => tokens(l, set.fix).forEach(t => { if (t.syl && !seen.has(t.key)) { seen.add(t.key); out.push(t.word); } })); return out; }, [set]);
  const tapped = topWords(set, tally, 6).map(t => t.word);
  const [q, setQ] = useState('');
  const w = q.trim().replace(/[^A-Za-z'’-]/g, '');
  const syl = w ? syllables(w, set.fix) : null;
  const t: Tok | null = syl ? { pre: '', word: w, post: '', key: w.toLowerCase(), syl, fn: false } : null;
  const sugg = q.trim() ? words.filter(x => x.toLowerCase().startsWith(q.trim().toLowerCase()) && x.toLowerCase() !== w.toLowerCase()).slice(0, 8) : [];
  const kata = t ? KATAKANA[t.key] : '';
  const strongTxt = syl && syl.n > 1 && syl.stress >= 0 ? syl.parts.map((p, i) => (i === syl.stress ? p.toUpperCase() : p.toLowerCase())).join('-') : w.toLowerCase();
  const tip = !syl ? '' : `Say “${w}” as ${strongTxt}: ${syl.n} beat${syl.n > 1 ? 's' : ''}${syl.n > 1 && syl.stress >= 0 ? `, strong on “${syl.parts[syl.stress]}”` : ''}${kata || ghostRisk(w) ? ', with no extra vowel at the end' : ''}.`;
  return (
    <div className="ps-lookup">
      <label className="ps-lab">🔎 Look up a word (beats, strong beat, katakana trap) <span lang="ja">単語をしらべよう</span>
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Type a word, e.g. beautiful" autoComplete="off" spellCheck={false} />
      </label>
      <div className="ps-row ps-left">{(sugg.length ? sugg : q.trim() ? [] : (tapped.length ? tapped : words.slice(0, 8))).map(x => <button key={x} type="button" className="ps-chip ps-chip2" onClick={() => setQ(x)}>{x}</button>)}</div>
      {t && syl && <div className="ps-found">
        <div className="ps-words"><SylWord t={t} look={{ style: 'slash', stress: true, rhythm: true, traps: true }} onTap={() => say(w)} /></div>
        <div className="ps-facts">
          <span>🥁 <b>{syl.n}</b> beat{syl.n > 1 ? 's' : ''}</span>
          {syl.n > 1 && syl.stress >= 0 && <span>💪 strong: <b>{syl.parts[syl.stress]}</b></span>}
          {kata && <span lang="ja">👻 {kata} = {moraCount(kata)} 拍 → {syl.n}</span>}
          {syl.src === 'rule' && <span className="ps-small">🤔 not in the dictionary: a best guess</span>}
          <button type="button" className="ps-btn" onClick={() => say(w)}>🔊 Hear it</button>
        </div>
        <p className="ps-small">“{tip}”</p>
        <div className="ps-row ps-left"><button type="button" className="ps-btn" onClick={() => onAdd('wish', tip)}>🌠 Add to the wish</button><button type="button" className="ps-btn" onClick={() => onAdd('stars', `You said “${w}” well (${strongTxt}).`)}>⭐ Add to the stars</button></div>
      </div>}
      {w && !syl && <p className="ps-small">No English letters to check.</p>}
    </div>
  );
}

function confirmClear(): boolean { return true; } /* no browser dialogs (they freeze the classroom TV); the button is small and clear */

/* ---------- report (Word = HTML that Word opens; PDF = the print dialog's “Save as PDF”) ---------- */
const esc = (s: string) => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function reportHtml(set: PronSet, rounds: Round[]): string {
  const day = new Date().toLocaleDateString('ja-JP');
  const body = rounds.filter(r => r.speaker || Object.keys(r.tally).length).map(R => {
    const lines = set.lines.map((l, r) => tokens(l, set.fix).map((t, i) => {
      const m = R.tally[r + ':' + i] || {}; const on = MARKS.filter(x => m[x.id]);
      return esc(t.pre) + (on.length ? `<span style="background:#ffe8cc;border-bottom:2px solid #e8553e;font-weight:bold">${esc(t.word)}</span><sup>${on.map(x => x.e + m[x.id]).join(' ')}</sup>` : esc(t.word)) + esc(t.post);
    }).join(' ')).map(x => `<li style="margin:6px 0;font-size:13pt">${x}</li>`).join('');
    const sums = MARKS.map(m => `<td style="border:1px solid #999;padding:4px 8px">${m.e} ${esc(m.en)}<br><b>${Object.values(R.tally).reduce((a, x) => a + (x[m.id] || 0), 0)}</b></td>`).join('');
    const top = topWords(set, R.tally).map(t => `${esc(t.word)} (×${t.sum})`).join(', ') || '—';
    const votes = ['😀', '🙂', '😐'].map(f => `${f} ${R.votes[f] || 0}`).join('　');
    return `<h2 style="font-size:16pt;margin-top:18pt">${(R.kind || 'present') === 'present' ? '🎤 Presentation' : '📖 Reading'}: ${esc(R.speaker || '—')}</h2><p>Listeners: ${esc(R.names || '—')}</p>
      <ol>${lines}</ol><table style="border-collapse:collapse;margin:8px 0"><tr>${sums}</tr></table>
      <p><b>Easy to understand?</b> ${votes}</p><p><b>🎯 Fix first:</b> ${top}</p>
      <p><b>⭐⭐ Two stars:</b> ${esc(R.stars) || '—'}</p><p><b>🌠 A wish:</b> ${esc(R.wish) || '—'}</p><hr>`;
  }).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Peer Listening Report</title></head><body style="font-family:'Yu Gothic','Hiragino Sans',Arial,sans-serif;color:#1f2a44">
    <h1 style="font-size:20pt">👂 Peer Listening Report</h1><p>${esc(set.title)} · ${esc(set.g.toUpperCase())} ${esc(set.u)} · ${day}</p>
    <p style="font-size:10pt">Key: ${MARKS.map(m => m.e + ' ' + esc(m.en)).join(' · ')}. Numbers = how many listeners tapped.</p>${body}
    <p style="font-size:9pt;color:#777">Renjith's Learning Hub · Pronunciation Studio</p></body></html>`;
}
export function downloadWord(set: PronSet, rounds: Round[]) {
  const html = reportHtml(set, rounds).replace('<html>', '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">');
  const b = new Blob(['﻿' + html], { type: 'application/msword' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `peer-report-${set.g}-${set.u}-${new Date().toISOString().slice(0, 10)}.doc`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
export function printPdf(set: PronSet, rounds: Round[]) {
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const d = f.contentWindow!.document; d.open(); d.write(reportHtml(set, rounds)); d.close();
  setTimeout(() => { try { f.contentWindow!.focus(); f.contentWindow!.print(); } catch { /* ignore */ } setTimeout(() => f.remove(), 60000); }, 300);
}

/* ====================================================== the Studio */
const ROOMS = [
  { id: 'study', e: '📖', en: 'Study', ja: 'みる' }, { id: 'count', e: '🔢', en: 'Beat Count', ja: '拍をかぞえる' },
  { id: 'stress', e: '💪', en: 'Stress Spotter', ja: '強いところ' }, { id: 'echo', e: '🎤', en: 'Echo & Record', ja: 'まねして録音' },
  { id: 'peer', e: '👂', en: 'Peer Listen', ja: '聞き合い' },
];
export function PronStudio({ ctx }: { ctx: GameCtx }) {
  const g = ctx.gid; const u = uidNow(); const L = useLocks(); const teacher = !!L?.teacher;
  const [sets, setSets] = useState<PronSet[]>(() => localSets(g, u));
  const [cur, setCur] = useState<string>(() => store.get('pron.cur.' + g + u, ''));
  const [room, setRoom] = useState(() => store.get('pron.room', 'study'));
  const [editing, setEditing] = useState<PronSet | null | 'new'>(null);
  const [msg, setMsg] = useState('');
  const [look, setLookS] = useState<Look>(() => ({ style: 'slash', stress: true, rhythm: false, traps: true, ...store.get('pron.look', {}) }));
  const setLook = (l: Look) => { setLookS(l); store.set('pron.look', l); };
  useEffect(() => { let on = true; void fetchSets(g, u).then(s => { if (on) setSets(s); }); return () => { on = false; stopSpeech(); }; }, [g, u]);
  useEffect(() => { store.set('pron.room', room); }, [room]);
  const unitSents = (ctx.sents || []).map(sentText).filter(Boolean);
  // students with no saved set can still practise this unit's key sentences
  const fallback: PronSet | null = unitSents.length ? { id: '_unit', g, u, title: 'This unit’s key sentences', lines: unitSents.slice(0, 5), fix: {}, at: 0 } : null;
  const list = sets.length ? sets : fallback ? [fallback] : [];
  const set = list.find(s => s.id === cur) || list[list.length - 1] || null;
  useEffect(() => { if (!set) return; try { const w = [...set.lines, ...set.lines.flatMap(l => tokens(l, set.fix).map(t => t.word).filter(Boolean))]; vpPrefetch(w); vpWarm(w); } catch { /* ignore */ } }, [set?.id, set?.at]); // eslint-disable-line

  if (editing) return <div className="ps-wrap"><Editor g={g} u={u} init={editing === 'new' ? null : editing} unitSents={unitSents} onDone={(s, m) => { setEditing(null); if (m) setMsg(m); if (s) { setSets(localSets(g, u)); setCur(s.id); store.set('pron.cur.' + g + u, s.id); } }} /></div>;
  return (
    <div className="ps-wrap">
      <div className="ps-top">
        <div className="ps-brand"><span className="ps-logo" aria-hidden="true">🗣️</span><div><h2 className="ps-h">Pronunciation Studio</h2>
          <span className="ps-sub">{g.toUpperCase().replace('G', 'Grade ')} · {u.replace('u', 'Unit ')}{set ? ' · ' + set.title : ''}{set ? ` · ${set.lines.length} sentences` : ''}</span></div></div>
        {list.length > 1 && <select className="ps-pick" value={set?.id} onChange={e => { setCur(e.target.value); store.set('pron.cur.' + g + u, e.target.value); }}>{list.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>}
        {teacher && <span className="ps-teach">
          <button type="button" className="ps-btn" onClick={() => setEditing('new')}>➕ New sentences</button>
          {set && set.id !== '_unit' && <><button type="button" className="ps-btn" onClick={() => setEditing(set)}>✏️ Edit</button>
            <button type="button" className="ps-btn" onClick={async () => { const m = await deleteSet(set); setSets(localSets(g, u)); setMsg(m || '🗑️ Deleted.'); }}>🗑️</button></>}
        </span>}
      </div>
      {msg && <p className="ps-note" onClick={() => setMsg('')}>{msg}</p>}
      {!set ? <div className="ps-card ps-center"><p>No sentences yet for this unit. {teacher ? 'Tap ➕ New sentences and paste them from the textbook.' : 'Your teacher will add them soon. 先生が文を追加します。'}</p></div> : <>
        <nav className="ps-rooms" aria-label="Rooms">{ROOMS.map((r, i) => <button key={r.id} type="button" className={room === r.id ? 'on' : ''} aria-current={room === r.id ? 'page' : undefined} onClick={() => { stopSpeech(); setRoom(r.id); }}><span className="ps-step">{i + 1}</span><span className="ps-remoji">{r.e}</span><span className="ps-rtxt">{r.en}<small lang="ja">{r.ja}</small></span></button>)}</nav>
        {(room === 'study' || room === 'echo') && <LookBar look={look} set={setLook} />}
        {room === 'study' && <div className="ps-card ps-study">
          {set.lines.map((l, k) => <Line key={k} s={l} fix={set.fix} look={look} />)}
          <p className="ps-small">Tap a word to hear it. 🔊 reads the sentence. 💪 = the strong beat, 🥁 big dot = say it longer and louder, small dots = quick and soft. 👻 = Japanese often adds a vowel here: don't! <span lang="ja">単語をタップすると聞けるよ。</span></p>
        </div>}
        {room === 'count' && <BeatCount key={set.id} set={set} ctx={ctx} look={look} />}
        {room === 'stress' && <StressSpot key={set.id} set={set} ctx={ctx} />}
        {room === 'echo' && <Echo key={set.id} set={set} look={look} />}
        {room === 'peer' && <PeerListen key={set.id} set={set} ctx={ctx} />}
      </>}
    </div>
  );
}
export const PRON_GAMES = { pron: PronStudio };
