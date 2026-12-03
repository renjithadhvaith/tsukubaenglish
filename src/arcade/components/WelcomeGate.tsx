// @ts-nocheck -- opening screen; checked by welcomegate.test.tsx
/* 🎞️ Welcome gate (Dec 2026). The first thing students see on each visit: the Word of the Day as a match cut
   (museum objects lined up in the same spot), Tsunagi pointing at it with her teacher pointer, and a big Enter
   button. The whole app loads underneath meanwhile, so entering is instant. Tap the picture to hear the word,
   ‹ › to try other words. Shown once per browser tab session; "reduce motion" gets one still picture. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { MATCH_SETS, wordOfTheDay, mcUrl, frameStyle } from '../data/matchcut';
import { say } from '../lib/speech';
import { tipOfTheDay } from '../data/tsunagitips';
import './WelcomeGate.css';

const KEY = 'hub.gate.seen';
export const gateSeen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
const COLORS = ['#ff5a36', '#ffb800', '#00a6a6', '#3d5afe', '#ff4f9a', '#7bc043'];

/** American voice: the app's Kokoro voice pack (falls back to an en-US device voice) */
function speak(w: string) { try { say(w); } catch { /* no voice */ } }

export function WelcomeGate({ onEnter }: { onEnter: () => void }) {
  const tip = useMemo(() => tipOfTheDay(), []);
  const today = useMemo(() => MATCH_SETS.indexOf(wordOfTheDay()), []);
  const [si, setSi] = useState(today); const set = MATCH_SETS[(si + MATCH_SETS.length) % MATCH_SETS.length];
  const [ready, setReady] = useState<number[]>([]); const [i, setI] = useState(0); const [leaving, setLeaving] = useState(false);
  const still = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { btn.current?.focus(); }, []);
  /* Smooth cycle (Dec 2026): wait until the pictures are decoded (or 2.5 s with at least 2), then fix the order once
     and run ONE steady timer. Pictures that arrive later join at the end, so nothing jumps or repeats. */
  useEffect(() => {
    setReady([]); setI(0); let live = true; let started = false; const got: number[] = [];
    const commit = () => { if (live && got.length >= 2) { started = true; setReady([...got]); } };
    set.items.forEach((it, k) => {
      const im = new Image(); im.src = mcUrl(it.f, 400);
      (im.decode ? im.decode() : new Promise(r => { im.onload = r; })).then(() => {
        if (!live) return; got.push(k);
        if (started) setReady(r => (r.includes(k) ? r : [...r, k])); else if (got.length === set.items.length) commit();
      }).catch(() => { /* skip a picture that fails */ });
    });
    const t = setTimeout(() => { if (!started) commit(); }, 2500);
    return () => { live = false; clearTimeout(t); };
  }, [set]);
  const [ticked, setTicked] = useState(false); useEffect(() => { setTicked(false); }, [set]);
  const lenRef = useRef(0); lenRef.current = ready.length;
  /* the icon shows alone for 3 s on each word, then the pictures start */
  const [hold, setHold] = useState(true);
  useEffect(() => { setHold(true); const t = setTimeout(() => setHold(false), 3000); return () => clearTimeout(t); }, [set]);
  const hasPics = ready.length >= 2 && !hold;
  useEffect(() => { if (!hasPics) return undefined; setI(0); if (still) return undefined; const t = setInterval(() => { setTicked(true); setI(x => (x + 1) % Math.max(1, lenRef.current)); }, 1300); return () => clearInterval(t); }, [hasPics, still, set]);
  const k = hasPics ? ready[i % ready.length] : -1; const it = k >= 0 ? set.items[k] : null;
  const pk = ticked && ready.length > 1 ? ready[(i - 1 + ready.length) % ready.length] : -1; const prev = pk >= 0 && pk !== k ? set.items[pk] : null;
  const accent = COLORS[(si % COLORS.length + COLORS.length) % COLORS.length];
  const enter = () => { if (leaving) return; setLeaving(true); try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ } setTimeout(onEnter, still ? 0 : 420); };
  const onKey = (e: any) => { if (e.key === 'ArrowRight') setSi(s => s + 1); else if (e.key === 'ArrowLeft') setSi(s => s - 1); };
  return (
    <div className={'wg' + (leaving ? ' out' : '')} style={{ '--acc': accent }} onKeyDown={onKey} role="dialog" aria-label="Welcome — museum time travel">
      <div className="wg-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /><i className="s6" /></div>
      <div className="wg-inner">
        <header className="wg-top"><span className="wg-chip">🏛️ MUSEUM TIME TRAVEL · <span lang="ja">博物館のタイムトラベル</span></span></header>
        <div className="wg-main">
          <div className="wg-stagewrap">
            <button className="wg-arrow l" onClick={() => setSi(s => s - 1)} aria-label="Previous word">‹</button>
            <button className="wg-stage" onClick={() => speak(set.w)} aria-label={'Hear the word ' + set.w}>
              {prev && <img key={"p" + pk + "-" + i} className="wg-prev" src={mcUrl(prev.f, 400)} alt="" draggable={false} style={frameStyle(prev, .74)} />}
              {/* the emoji stays in place and fades away as the first picture fades in (no pop) */}
              <span key={'e' + set.w} className={'wg-emoji' + (it ? ' gone' : '')} aria-hidden="true">{set.e}</span>
              {it && <img key={set.w + k + '-' + i} className={prev ? '' : 'first'} src={mcUrl(it.f, 400)} alt="" draggable={false} style={{ ...frameStyle(it, .74), animation: still ? 'none' : undefined }} />}
              <span className="wg-tap"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>tap to hear</span>
            </button>
            <button className="wg-arrow r" onClick={() => setSi(s => s + 1)} aria-label="Next word">›</button>
          </div>
          <div className="wg-word">
            <h1 key={set.w} style={{ '--len': set.w.length }}>{set.w}</h1>
            <p className="wg-ja" lang="ja">{set.ja}</p>
            <p className="wg-date">{it ? it.d : ' '}</p>
            <div className="wg-tsu">
              <img src="/tsunagi/poses/082-teacher-pointer.webp" alt="Tsunagi pointing" />
              <p className="wg-bubble">Look! Every picture is a <b>{set.w}</b>. Can you say it?<br /><span lang="ja">ぜんぶ「{set.w}」だよ。言ってみよう！</span></p>
            </div>
          </div>
        </div>
        <button className="wg-tip" onClick={() => speak(tip.say)} aria-label={"Tsunagi's tip: " + tip.en}>
          <img src="/tsunagi/poses/110-idea-bulb.webp" alt="" />
          <span><b>💡 Tsunagi’s tip of the day</b><strong>{tip.en}</strong><small lang="ja">{tip.ja}</small></span>
        </button>
        <button ref={btn} className="wg-enter" onClick={enter}>Let’s go! <span lang="ja">はじめる</span> ➜</button>
        <p className="wg-credit">Pictures: The Metropolitan Museum of Art (public domain), via Wikimedia Commons</p>
      </div>
    </div>
  );
}
export default WelcomeGate;
