// @ts-nocheck -- checked by Living Art tests; words and rounds live in data.ts (strict)
/* 🎨 Tsunagi's Living Art Gallery (Dec 2026) — 31 moving pictures made of code (real-time shaders from
   gokayfem/glsl-studies, MIT) for English describing words.
   🖼️ Look & Say: open a picture, hear its name, pick 2 describing words → "It's bright and fast." → say it → ⭐.
   🎯 What is it?: a picture opens slowly through a round window; tap its name early for more stars. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Hooks } from '../funzone';
import { say } from '../../lib/speech';
import { sfx } from '../../lib/sfx';
import { store } from '../../lib/core';
import { Tsunagi } from '../../components/tsunagi';
import { ArtCanvas, noticesUrl, thumbUrl } from './ArtCanvas';
import { ADJ_JA, ART, CATS, itIs, itIsAdj, itIsTwo, label, makeRound, starsFor } from './data';
import './livingart.css';

const ROUND = 8;
const REVEAL_MS = 12000;
const stillMode = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export function LivingArtFZ({ hooks }: { hooks: Hooks }) {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<null | 'look' | 'guess'>(null);
  const [cat, setCat] = useState<string>('all');
  const [sel, setSel] = useState<number | null>(null); // index in ART (Look & Say)
  const [score, setScore] = useState(0);
  const stats = useRef({ c: 0, a: 0 });
  const [fs, setFs] = useState(false);
  const still = useMemo(stillMode, []);
  const [said, setSaid] = useState<Record<string, boolean>>(() => store.get('livingart.said', {}) || {});

  useEffect(() => { const f = () => setFs(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const full = () => { try { if (document.fullscreenElement) void document.exitFullscreen(); else void root.current?.requestFullscreen?.().catch(() => {}); } catch { /* ignore */ } };
  const list = ART.map((x, i) => ({ x, i })).filter(o => cat === 'all' || o.x.cat === cat);

  const markSaid = (id: string) => {
    if (said[id]) return false;
    const n = { ...said, [id]: true };
    setSaid(n);
    store.set('livingart.said', n);
    return true;
  };

  return (
    <div className="la" ref={root}>
      <header className="la-head">
        <div className="la-title">
          <span className="la-logo"><Tsunagi pose="hero" size={78} listen={false} always /></span>
          <div><h2>Tsunagi’s Living Art Gallery</h2><p lang="ja">ツナギの うごく美術館 · 31 moving pictures</p></div>
        </div>
        {mode && <button className="u-btn" onClick={() => { setMode(null); setSel(null); }}>← Gallery hall <span lang="ja">ホール</span></button>}
      </header>

      {!mode && (
        <div className="la-hub">
          <div className="la-modes">
            <button className="la-mode" onClick={() => { setMode('look'); setSel(null); sfx.tick(); }}>
              <span className="la-memo">🖼️</span><b>Look &amp; Say</b><span lang="ja">見て、言ってみよう</span>
              <span className="u-small">Open a picture. Choose 2 words. Say: “It’s shiny and round.”</span>
            </button>
            <button className="la-mode" onClick={() => { setMode('guess'); sfx.tick(); }}>
              <span className="la-memo">🎯</span><b>What is it?</b><span lang="ja">なにかな？</span>
              <span className="u-small">A picture opens slowly. Tap its name early for ⭐⭐⭐.</span>
            </button>
          </div>
          <p className="u-small la-count">✨ You described <b>{Object.keys(said).length}</b> / {ART.length} pictures. <span lang="ja">説明できた絵</span></p>
          <div className="la-strip">{ART.slice(0, 12).map((x, i) => <button key={x.id} className="la-stripbtn" aria-label={label(x)} onClick={() => { setMode('look'); setSel(i); say(itIs(x)); }}><img src={thumbUrl(x.id)} alt="" /></button>)}</div>
        </div>
      )}

      {mode === 'look' && sel === null && (
        <>
          <div className="la-cats" role="group" aria-label="Picture groups">
            <button className={'la-cat' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>🌈 All <span lang="ja">ぜんぶ</span></button>
            {CATS.map(c => <button key={c.id} className={'la-cat' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>{c.emoji} {c.en} <span lang="ja">{c.ja}</span></button>)}
          </div>
          <div className="la-grid">
            {list.map(({ x, i }) => (
              <button key={x.id} className="la-tile" onClick={() => { setSel(i); say(itIs(x)); }} aria-label={label(x)}>
                <img src={thumbUrl(x.id)} alt="" loading="lazy" />
                <span className="la-tname">{label(x)}{said[x.id] && <i title="described"> ⭐</i>}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {mode === 'look' && sel !== null && (
        <LookSay
          key={ART[sel].id}
          art={ART[sel]}
          still={still}
          done={!!said[ART[sel].id]}
          onSaid={() => { if (markSaid(ART[sel].id)) { setScore(s => s + 20); hooks.record(ART[sel].w, true); } sfx.win(); }}
          onStep={d => setSel(s => ((s ?? 0) + d + ART.length) % ART.length)}
          onBack={() => setSel(null)}
        />
      )}

      {mode === 'guess' && (
        <Guess
          still={still}
          onAnswer={(w, ok, pts) => { stats.current.a++; if (ok) stats.current.c++; hooks.record(w, ok); setScore(s => s + pts); }}
          onFinish={() => hooks.done(score, stats.current.c, stats.current.a)}
          score={score}
        />
      )}

      <div className="la-foot">
        <span>🏅 This session: <b>{score}</b> points</span>
        <span className="la-footbtns">
          <button className="u-btn" onClick={full}>⛶ {fs ? 'Exit full screen' : 'Full screen'}</button>
          <button className="u-btn u-main" onClick={() => hooks.done(score, stats.current.c, stats.current.a)}>🏁 Finish</button>
        </span>
      </div>
      <p className="la-credit u-small">Pictures are live code from <b>GLSL Studies</b> by Gökay Aydoğan (MIT License). <a href={noticesUrl()} target="_blank" rel="noreferrer">Notices</a></p>
    </div>
  );
}

function LookSay({ art, still, done, onSaid, onStep, onBack }) {
  const [pick, setPick] = useState<string[]>([]);
  const sentence = pick.length === 2 ? itIsTwo(pick[0], pick[1]) : pick.length === 1 ? itIsAdj(pick[0]) : '';
  const tap = (a: string) => {
    sfx.tick();
    setPick(p => {
      const n = p.includes(a) ? p.filter(x => x !== a) : [...p, a].slice(-2);
      if (n.length === 2) say(itIsTwo(n[0], n[1])); else if (n.length === 1) say(itIsAdj(n[0]));
      return n;
    });
  };
  return (
    <div className="la-look">
      <div className="la-stage">
        <ArtCanvas id={art.id} heavy={art.heavy} still={still} alt={label(art)} />
        <button className="la-nav la-prev" onClick={() => onStep(-1)} aria-label="Previous picture">‹</button>
        <button className="la-nav la-next" onClick={() => onStep(1)} aria-label="Next picture">›</button>
      </div>
      <div className="la-panel">
        <button className="la-name" onClick={() => say(itIs(art))}>🔊 {itIs(art)} <span lang="ja">{art.ja}</span></button>
        <p className="la-ask">Can you describe it? <span lang="ja">2つ えらんで 言ってみよう！</span></p>
        <div className="la-adjs">
          {art.adj.map(a => (
            <button key={a} className={'la-adj' + (pick.includes(a) ? ' on' : '')} onClick={() => tap(a)} aria-pressed={pick.includes(a)}>
              <b>{a}</b><span lang="ja">{ADJ_JA[a] || ''}</span>
            </button>
          ))}
        </div>
        <div className={'la-sent' + (sentence ? ' show' : '')} aria-live="polite">
          {sentence ? <button className="la-say" onClick={() => say(sentence)}>🔊 {sentence}</button> : <span className="u-small">It’s ___ and ___.</span>}
        </div>
        <div className="u-row">
          <button className="u-btn" onClick={onBack}>🖼️ All pictures</button>
          <button className="u-btn u-main" disabled={pick.length < 2} onClick={onSaid}>{done ? '⭐ Said it again!' : '⭐ I said it! (+20)'}</button>
        </div>
      </div>
    </div>
  );
}

function Guess({ still, onAnswer, onFinish, score }) {
  const [seed, setSeed] = useState(() => (Date.now() % 100000) + 1);
  const round = useMemo(() => makeRound(ROUND, seed), [seed]);
  const [i, setI] = useState(0);
  const [reveal, setReveal] = useState(still ? 0.5 : 0.12);
  const [wrong, setWrong] = useState<string[]>([]);
  const [got, setGot] = useState<null | number>(null); // stars won on this picture
  const [total, setTotal] = useState(0);
  const t0 = useRef(performance.now());
  const cur = round[i];

  useEffect(() => {
    setWrong([]); setGot(null); t0.current = performance.now();
    setReveal(still ? 0.5 : 0.12);
    if (still) return undefined;
    const id = window.setInterval(() => {
      const r = Math.min(1, 0.12 + ((performance.now() - t0.current) / REVEAL_MS) * 0.88);
      setReveal(v => (v >= 1 ? 1 : r));
    }, 100);
    const t = window.setTimeout(() => say('What is it?'), 400);
    return () => { window.clearInterval(id); window.clearTimeout(t); };
  }, [i, seed, still]);

  if (!cur) {
    return (
      <div className="la-end">
        <Tsunagi pose="hero" mood="cheer" size={120} listen={false} />
        <h3>🎉 {total} / {ROUND * 3} ⭐</h3>
        <p>Great job! <span lang="ja">よくできました！</span></p>
        <div className="u-row">
          <button className="u-btn" onClick={() => { setSeed(s => s + 101); setI(0); setTotal(0); }}>🔁 Play again</button>
          <button className="u-btn u-main" onClick={onFinish}>🏁 Finish ({score} points)</button>
        </div>
      </div>
    );
  }

  const answer = (o) => {
    if (got !== null || wrong.includes(o.id)) return;
    if (o.id === cur.art.id) {
      const st = starsFor(reveal, wrong.length === 0);
      setGot(st); setTotal(t => t + st); setReveal(1); sfx.good();
      say(itIs(cur.art));
      onAnswer(cur.art.w, wrong.length === 0, 10 + st * 30);
    } else {
      sfx.bad(); setWrong(w => [...w, o.id]);
    }
  };
  const r = got !== null ? 1 : reveal;

  return (
    <div className="la-guess">
      <p className="la-prog">Picture {i + 1} / {ROUND} · ⭐ {total}</p>
      <div className="la-stage la-peep" style={{ '--r': `${Math.round(r * 75)}%` }}>
        <ArtCanvas id={cur.art.id} heavy={cur.art.heavy} still={still} alt="A secret picture" />
      </div>
      <p className="la-ask">What is it? <span lang="ja">なにかな？</span></p>
      <div className="la-opts">
        {cur.options.map(o => (
          <button key={o.id} className={'la-opt' + (wrong.includes(o.id) ? ' no' : '') + (got !== null && o.id === cur.art.id ? ' yes' : '')} onClick={() => answer(o)} disabled={wrong.includes(o.id)}>
            {label(o)}
          </button>
        ))}
      </div>
      {got !== null && (
        <div className="la-got">
          <p className="la-stars">{[0, 1, 2].map(k => <span key={k} className={got > k ? 'on' : ''}>★</span>)}</p>
          <button className="la-name" onClick={() => say(itIs(cur.art))}>🔊 {itIs(cur.art)} <span lang="ja">{cur.art.ja}</span></button>
          <button className="u-btn u-main" onClick={() => setI(n => n + 1)}>{i + 1 < ROUND ? 'Next picture →' : 'See my stars →'}</button>
        </div>
      )}
    </div>
  );
}
