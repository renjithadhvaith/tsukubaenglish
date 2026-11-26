// @ts-nocheck -- checked by bughunt.test.tsx; skip strict type rules like the other game files
/* 🐽 Bug Hunt Writing Check (26 Nov 2026): a gentle self-check before handing in work.
   Students type or paste a sentence (or a whole paragraph) from their own writing. The 20 Bug Zoo creatures sniff it;
   if a known bug is hiding, its jar lights up, the suspicious words glow in the sentence, and the creature says what it
   smells, with a "maybe try…" tip, the memory picture and the question to ask yourself. A bug you fix "flies away" on
   the next sniff. "Practise this bug" opens the Bug Zoo case for that creature.
   Nothing is sent anywhere: the sniffing happens on this tablet, and the text is not saved. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { BUGS, Jar, Case, mysteryOf } from './bugzoo';
import { sniff, sentences } from './bugsniff';
import './bugzoo.css';
import './bughunt.css';

export const EXAMPLES = [
  'My sister like cats. She have three cat.',
  'Did you went to the festival? It was very exciting!',
  'I am play soccer every Sunday. Let’s playing together!',
  'I have been to Kyoto last year. Kyoto is popular than Osaka.',
  'Yesterday I visited my grandmother. We cooked curry together.',
];
const bugOf = (id: string) => BUGS.find(b => b.id === id);

/** a sentence with the sniffed words lit up */
function Marked({ sent, hits }: { sent: string; hits: { at: [number, number]; id: string }[] }) {
  const hs = hits.slice().sort((a, b) => a.at[0] - b.at[0]);
  const out = []; let i = 0;
  hs.forEach((h, k) => {
    const [a, z] = h.at; if (a < i) return;
    if (a > i) out.push(<span key={'t' + k}>{sent.slice(i, a)}</span>);
    out.push(<mark key={'m' + k} className="bh-mark" title={bugOf(h.id)?.name}>{sent.slice(a, z)}<sup aria-hidden="true">{bugOf(h.id)?.e}</sup></mark>);
    i = z;
  });
  if (i < sent.length) out.push(<span key="end">{sent.slice(i)}</span>);
  return <p className="bh-sent">{out}</p>;
}

export function BugHunt({ ctx, onBack }: { ctx: GameCtx; onBack?: () => void }) {
  const [text, setText] = useState('');
  const [hits, setHits] = useState(null);
  const [sniffing, setSniffing] = useState(false);
  const [gone, setGone] = useState<string[]>([]);
  const [practise, setPractise] = useState(null);
  const [checks, setChecks] = useState(0);
  const lastIds = useRef<string[]>([]);
  const timer = useRef<any>(null); useEffect(() => () => clearTimeout(timer.current), []);
  const lit = useMemo(() => new Set((hits || []).map(h => h.id)), [hits]);
  const sents = useMemo(() => sentences(text), [text]);

  const run = () => {
    if (!text.trim()) return;
    setSniffing(true); setHits(null); setGone([]); sfx.good();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const h = sniff(text); const ids = [...new Set(h.map(x => x.id))];
      const flew = lastIds.current.filter(id => !ids.includes(id));
      setHits(h); setGone(flew); setSniffing(false); setChecks(c => c + 1);
      lastIds.current = ids;
      if (h.length) sfx.bad(); else sfx.win();
      ctx.record('bug hunt', h.length === 0);
    }, 1100);
  };
  const edit = (v: string) => { setText(v); if (hits) setHits(null); };

  if (practise) return <div className="bz-wrap"><Case key={practise.id} b={practise} ctx={ctx} onDone={() => setPractise(null)} /></div>;
  const bySent = sents.map(s => ({ s, h: (hits || []).filter(x => x.sent === s) }));
  const cards = [...new Set((hits || []).map(h => h.id))].map(id => ({ id, hs: hits.filter(h => h.id === id) }));

  return (
    <div className={'bz-wrap bh-wrap' + (sniffing ? ' is-sniffing' : '')}>
      <div className="bz-head bh-head">
        <div>
          <h2>🐽 Bug Hunt</h2>
          <p>Check your own writing before you hand it in! Type or paste your sentences, and the Bug Zoo creatures will sniff for the 20 bugs they know. <span lang="ja">自分の英文を入れると、まちがい虫たちがにおいをかいでチェックするよ！</span></p>
        </div>
        {onBack && <button type="button" className="bz-go is-quiet" onClick={onBack}>🫙 Back to the zoo</button>}
      </div>

      <div className="bh-box">
        <label htmlFor="bh-text" className="bh-label">✏️ My writing <span lang="ja">わたしの英文</span></label>
        <textarea id="bh-text" className="bh-text" value={text} onChange={e => edit(e.target.value)} rows={4} spellCheck={false} autoCapitalize="sentences"
          placeholder="My sister like cats. She have three cat." maxLength={2000} />
        <div className="bh-row">
          <button type="button" className="bz-go bh-sniff" onClick={run} disabled={!text.trim() || sniffing}>{sniffing ? '👃 Sniff… sniff…' : '👃 Sniff it!'}</button>
          {text.trim() && <button type="button" className="bz-go is-quiet" onClick={() => say(text)}>🔊 Read it to me</button>}
          {text && <button type="button" className="bz-go is-quiet" onClick={() => { setText(''); setHits(null); setGone([]); lastIds.current = []; }}>🧽 Clear</button>}
          <span className="bh-private">🔒 Stays on this tablet <span lang="ja">どこにも送られません</span></span>
        </div>
        {!text && <div className="bh-try"><span>Try an example <span lang="ja">れい</span>:</span>{EXAMPLES.map(e => <button key={e} type="button" className="bh-ex" onClick={() => { setText(e); setHits(null); }}>{e}</button>)}</div>}
      </div>

      {gone.length > 0 && <p className="bh-gone" role="status">{gone.map(id => bugOf(id)?.e).join(' ')} {gone.length === 1 ? `The ${bugOf(gone[0])?.name} flew away!` : `${gone.length} bugs flew away!`} You fixed it! <span lang="ja">直せたね！</span></p>}

      {hits && hits.length === 0 && (
        <div className="bh-clean" role="status">
          <p className="bh-big">✨ No bugs sniffed! <span lang="ja">まちがい虫は見つからなかったよ！</span></p>
          <p>Our 20 bug noses found nothing{sents.length > 1 ? ` in your ${sents.length} sentences` : ''}. Now read it aloud once more, slowly: your ears are a great bug catcher too. 🦻</p>
        </div>
      )}

      {hits && hits.length > 0 && <>
        <p className="bh-sum" role="status">🐛 {cards.length === 1 ? 'One bug smells something' : `${cards.length} bugs smell something`} in your writing. <b>Maybe</b> check these parts! <span lang="ja">ここをもう一度見てみよう</span></p>
        <div className="bh-sents">{bySent.map(({ s, h }, k) => h.length ? <Marked key={k} sent={s} hits={h} /> : <p key={k} className="bh-sent is-ok">{s} <span aria-label="looks fine">✅</span></p>)}</div>
        <div className="bh-cards">
          {cards.map(({ id, hs }) => {
            const b = bugOf(id), m = mysteryOf(b), tips = [...new Set(hs.map(h => h.tip).filter(Boolean))];
            return (
              <div key={id} className="bh-card" id={'bh-' + id}>
                <div className="bh-cardhead"><span className="bh-critter" aria-hidden="true">{b.e}</span><div><b>{b.name}</b> <span lang="ja">{b.ja}</span><small>{b.id}</small></div></div>
                <p className="bh-smell">👃 “Sniff! I smell <b>{b.kind}</b> in {hs.map((h, k) => <span key={k}>{k ? ' and ' : ''}<q>{h.sent.slice(h.at[0], h.at[1])}</q></span>)}.”</p>
                {tips.length > 0 && <p className="bh-tip">💡 Maybe try: {tips.map((t, k) => <span key={k}>{k ? ' · ' : ''}<b>{t}</b></span>)}</p>}
                <p className="bh-ask">💭 {b.ask}</p>
                <details className="bh-more"><summary>🧠 Remember</summary>
                  <p>{b.anchor}</p>
                  <p className="bh-ex2">❌ {b.bad.replace(/\s*\(.*\)$/, '')} → ✅ {b.good}</p>
                  <p className="bz-links">🌳 Grammar Roots: box {b.box}{m ? <> · 🔬 Hidden English: <b>#{m.number} {m.title}</b></> : null}</p>
                </details>
                <button type="button" className="bz-go is-quiet" onClick={() => { sfx.good(); setPractise(b); }}>🫙 Practise this bug</button>
              </div>
            );
          })}
        </div>
        <p className="bh-note">Fix your sentence above, then sniff again to see the bug fly away. Our noses can be wrong sometimes: if you are sure it is right, ask your teacher! <span lang="ja">直したらもう一度チェック！ まちがえることもあるので、先生にも聞いてみよう。</span></p>
      </>}

      <h3 className="bh-shelfh">🫙 The 20 bug noses <span lang="ja">20ぴきのまちがい虫</span></h3>
      <div className="bz-shelf bh-shelf">
        {BUGS.map((b, k) => <Jar key={b.id} b={b} free={false} lit={lit.has(b.id)} style={{ '--k': k }} onOpen={() => {
          if (lit.has(b.id)) { const el = document.getElementById('bh-' + b.id); if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { /* ignore */ } } }
          else { sfx.good(); setPractise(b); }
        }} />)}
      </div>
      {checks > 0 && <div className="bz-bar bh-end"><button type="button" className="bz-go is-quiet" onClick={() => ctx.finish(checks, checks, { title: 'Bug Hunt' })}>Finish 🏁</button></div>}
    </div>
  );
}
export const BUG_HUNT_GAMES = { bughunt: BugHunt };
