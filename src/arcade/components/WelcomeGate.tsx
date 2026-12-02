// @ts-nocheck -- opening screen; checked by welcomegate.test.tsx
/* 🎞️ Welcome gate (Dec 2026). The first thing students see on each visit: the Word of the Day as a match cut
   (museum objects lined up in the same spot), Tsunagi pointing at it with her teacher pointer, and a big Enter
   button. The whole app loads underneath meanwhile, so entering is instant. Tap the picture to hear the word,
   ‹ › to try other words. Shown once per browser tab session; "reduce motion" gets one still picture. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { MATCH_SETS, wordOfTheDay, mcUrl, frameStyle } from '../data/matchcut';
import './WelcomeGate.css';

const KEY = 'hub.gate.seen';
export const gateSeen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
const COLORS = ['#ff5a36', '#ffb800', '#00a6a6', '#3d5afe', '#ff4f9a', '#7bc043'];

function speak(w: string) { try { const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* no voice */ } }

export function WelcomeGate({ onEnter }: { onEnter: () => void }) {
  const today = useMemo(() => MATCH_SETS.indexOf(wordOfTheDay()), []);
  const [si, setSi] = useState(today); const set = MATCH_SETS[(si + MATCH_SETS.length) % MATCH_SETS.length];
  const [ready, setReady] = useState<number[]>([]); const [i, setI] = useState(0); const [leaving, setLeaving] = useState(false);
  const still = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { btn.current?.focus(); }, []);
  useEffect(() => {
    setReady([]); setI(0); let live = true;
    set.items.forEach((it, k) => { const im = new Image(); im.onload = () => live && setReady(r => (r.includes(k) ? r : [...r, k].sort((a, b) => a - b))); im.src = mcUrl(it.f, 400); });
    return () => { live = false; };
  }, [set]);
  useEffect(() => { if (still || ready.length < 2) return undefined; const t = setInterval(() => setI(x => x + 1), 650); return () => clearInterval(t); }, [ready.length, still]);
  const k = ready.length ? ready[i % ready.length] : -1; const it = k >= 0 ? set.items[k] : null;
  const accent = COLORS[(si % COLORS.length + COLORS.length) % COLORS.length];
  const enter = () => { if (leaving) return; setLeaving(true); try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ } setTimeout(onEnter, still ? 0 : 420); };
  const onKey = (e: any) => { if (e.key === 'ArrowRight') setSi(s => s + 1); else if (e.key === 'ArrowLeft') setSi(s => s - 1); };
  return (
    <div className={'wg' + (leaving ? ' out' : '')} style={{ '--acc': accent }} onKeyDown={onKey} role="dialog" aria-label="Welcome — Word of the Day">
      <div className="wg-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /><i className="s6" /></div>
      <div className="wg-inner">
        <header className="wg-top"><span className="wg-chip">🎞️ WORD OF THE DAY · <span lang="ja">今日の単語</span></span><span className="wg-count">{MATCH_SETS.length} words · real museum treasures</span></header>
        <div className="wg-main">
          <div className="wg-stagewrap">
            <button className="wg-arrow l" onClick={() => setSi(s => s - 1)} aria-label="Previous word">‹</button>
            <button className="wg-stage" onClick={() => speak(set.w)} aria-label={'Hear the word ' + set.w}>
              {it ? <img key={set.w + k + '-' + i} src={mcUrl(it.f, 400)} alt="" draggable={false} style={{ ...frameStyle(it, .74), animation: still ? 'none' : undefined }} />
                : <span className="wg-emoji">{set.e}</span>}
              <span className="wg-tap">🔊 tap</span>
            </button>
            <button className="wg-arrow r" onClick={() => setSi(s => s + 1)} aria-label="Next word">›</button>
          </div>
          <div className="wg-word">
            <h1 key={set.w}>{set.w}</h1>
            <p className="wg-ja" lang="ja">{set.ja}</p>
            <p className="wg-date">{it ? it.d : ' '}</p>
            <div className="wg-tsu">
              <img src="/tsunagi/poses/082-teacher-pointer.webp" alt="Tsunagi pointing" />
              <p className="wg-bubble">Look! Every picture is a <b>{set.w}</b>. Can you say it?<br /><span lang="ja">ぜんぶ「{set.w}」だよ。言ってみよう！</span></p>
            </div>
          </div>
        </div>
        <button ref={btn} className="wg-enter" onClick={enter}>Let’s go! <span lang="ja">はじめる</span> ➜</button>
        <p className="wg-credit">Pictures: The Metropolitan Museum of Art (public domain), via Wikimedia Commons</p>
      </div>
    </div>
  );
}
export default WelcomeGate;
