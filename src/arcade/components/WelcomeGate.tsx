/* 🎞️ Welcome gate: elegant museum-poster first moment on every visit.
   Shows today's Word of the Day as a match cut (Met museum objects aligned in the same spot),
   Tsunagi with one alternating speech bubble (word prompt ↔ pronunciation tip of the day),
   and one primary button into the app while <Arcade /> loads underneath. */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type TouchEvent,
  type TransitionEvent,
} from 'react';
import { MATCH_SETS, wordOfTheDay, mcUrl, frameStyle, uniqueObjects, type MCItem } from '../data/matchcut';
import { say } from '../lib/speech';
import { TIPS, tipOfTheDay } from '../data/tsunagitips';
import { requiredAt } from '../lib/arrays';
import { KizunaSky } from './KizunaSky';
import { WordConstellation } from './WordConstellation';
import './WelcomeGate.css';

const TSU_STILL = '/tsunagi/poses/082-teacher-pointer.webp';
const TSU_POSTER = '/tsunagi/motion/teacher-pointer-poster.webp';
const TSU_MOTION = '/tsunagi/motion/teacher-pointer.webm';

/** Detect browsers that render VP9 WebM alpha (yuva420p) transparently; Safari uses the crisp still pose. */
function supportsWebmAlpha(): boolean {
  try {
    if (typeof navigator !== 'undefined') {
      const ua = navigator.userAgent;
      const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Android|CriOS|Edg|OPR|Firefox/i.test(ua);
      const isIOS = /iPad|iPhone|iPod/i.test(ua);
      if (isSafari || isIOS) return false;
    }
    if (typeof document === 'undefined') return false;
    const v = document.createElement('video');
    return typeof v.canPlayType === 'function' ? v.canPlayType('video/webm; codecs="vp9"') !== '' : true;
  } catch {
    return false;
  }
}

/** Show the welcome gate on every page load unless ?nogate is present in the URL. */
export function shouldShowGate(search?: string): boolean {
  const s = search ?? (typeof location !== 'undefined' ? location.search : '');
  return !/[?&]nogate(?:=|&|$)/.test(s);
}

/** Speak using the app's American Kokoro voice pack (falls back to en-US device voice). */
function speakAudio(word: string) {
  try {
    say(word);
  } catch {
    /* ignore if audio unavailable */
  }
}

function SpeakerIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      aria-hidden="true"
      className={'wg-ic' + (active ? ' is-active' : '')}
    >
      <path d="M4 9.5h4l5-4.5v14l-5-4.5H4z" fill="currentColor" />
      <path
        className="wg-arc-1"
        d="M16 8.8a4.6 4.6 0 0 1 0 6.4"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        className="wg-arc-2"
        d="M18.6 6.2a8.2 8.2 0 0 1 0 11.6"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BulbIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="wg-bulb-ic">
      <path
        d="M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.3 1.4 1.5 2.4h4.6c.2-1 .8-1.8 1.5-2.4A6 6 0 0 0 12 3z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NONE: number[] = [];

export function WelcomeGate({ onEnter }: { onEnter: () => void }) {
  const tip = useMemo(() => tipOfTheDay() ?? requiredAt(TIPS, 0), []);
  const todayIndex = useMemo(() => {
    const wotd = wordOfTheDay();
    const idx = wotd ? MATCH_SETS.indexOf(wotd) : 0;
    return idx >= 0 ? idx : 0;
  }, []);

  const [si, setSi] = useState(todayIndex);
  /* each object once (Dec 11 2026): no second photo of the same candlestick */
  const set = useMemo(
    () => uniqueObjects(requiredAt(MATCH_SETS, ((si % MATCH_SETS.length) + MATCH_SETS.length) % MATCH_SETS.length)),
    [si],
  );

  /* Ready photos and the 3 s hold belong to ONE word: when the word changes they are ignored at once, in the same frame,
     instead of one frame later (that one frame used to flash the new word's unloaded photos). */
  const [readyFor, setReadyFor] = useState<{ w: string; list: number[] }>({ w: '', list: [] });
  const [heldFor, setHeldFor] = useState('');
  /* 7 Dec 2026 — the photos ROLL like a film reel (idea: obsidianui "Parallax Slider"): they sit side by side on one strip
     that slides one frame left every few seconds; the picture inside each frame moves a little slower (parallax).
     Only the strip's and pictures' transforms animate, so the phone just slides finished layers along — the old
     crossfade made Android repaint the masked, blended photos every frame, which is why it never looked smooth.
     The strip ends with a copy of the first photo, so the loop jumps back to it invisibly. */
  const [pos, setPos] = useState(0);
  const [jump, setJump] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [bubbleMode, setBubbleMode] = useState<'word' | 'tip'>('word');
  const [speaking, setSpeaking] = useState(false);
  const [tsuPop, setTsuPop] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const still = useMemo(() => {
    try {
      return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  }, []);

  /** True once the live Planet Kizuna sky has drawn its first frame (else the CSS orbs stay). */
  const [sky, setSky] = useState(false);
  const canPlayMotion = useMemo(() => !still && supportsWebmAlpha(), [still]);

  const btn = useRef<HTMLButtonElement>(null);
  const readyRef = useRef<number[]>([]);
  readyRef.current = readyFor.w === set.w ? readyFor.list : NONE;

  const speakTimer = useRef<number | null>(null);
  const popTimer = useRef<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);

  const speak = useCallback((text: string) => {
    speakAudio(text);
    setSpeaking(true);
    if (speakTimer.current !== null) window.clearTimeout(speakTimer.current);
    speakTimer.current = window.setTimeout(() => {
      setSpeaking(false);
      speakTimer.current = null;
    }, 950);
  }, []);

  useEffect(() => {
    return () => {
      if (speakTimer.current !== null) window.clearTimeout(speakTimer.current);
      if (popTimer.current !== null) window.clearTimeout(popTimer.current);
    };
  }, []);

  /* Focus primary button on load; mark html.wg-open so underlying floating chrome stays hidden. */
  useEffect(() => {
    btn.current?.focus();
    const root = document.documentElement;
    root.classList.add('wg-open');
    return () => {
      root.classList.remove('wg-open');
    };
  }, []);

  /* Smooth match-cut decode queue: wait until all images decode (or 2.5 s with ≥ 2),
     then fix the order once; late pictures join at the end with no repeats or skips. */
  useEffect(() => {
    const w = set.w;
    setPos(0);
    let live = true;
    let started = false;
    const got: number[] = [];
    const minNeeded = still ? 1 : 2;

    const commit = () => {
      if (live && got.length >= minNeeded) {
        started = true;
        setReadyFor({ w, list: [...got].sort((a, b) => a - b) }); /* oldest → newest, not load order (Dec 11 2026) */
      }
    };

    set.items.forEach((it, k) => {
      const im = new Image();
      im.src = mcUrl(it.f, 400);
      const loaded = im.decode
        ? im.decode()
        : new Promise<void>((res, rej) => {
            im.onload = () => res();
            im.onerror = () => rej(new Error('load'));
          });
      loaded
        .then(() => {
          if (!live) return;
          got.push(k);
          if (started) {
            setReadyFor(r => (r.w !== w || r.list.includes(k) ? r : { w, list: [...r.list, k].sort((a, b) => a - b) }));
          } else if (got.length === set.items.length) {
            commit();
          }
        })
        .catch(() => {
          /* skip pictures that fail or are blocked offline */
        });
    });

    const t = window.setTimeout(() => {
      if (!started) commit();
    }, 2500);

    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [set, still]);

  /* 3 s hold on the word's icon before museum pictures begin */
  useEffect(() => {
    const w = set.w;
    const t = window.setTimeout(() => setHeldFor(w), 3000);
    return () => window.clearTimeout(t);
  }, [set]);

  const ready = readyFor.w === set.w ? readyFor.list : NONE;
  const hold = heldFor !== set.w;
  const hasPics = (still ? ready.length >= 1 : ready.length >= 2) && !hold;

  /* The reel: one frame every 2.4 s (a 0.9 s slide, then a 1.5 s look) */
  useEffect(() => {
    setPos(0);
    setJump(false);
    if (!hasPics || still) return undefined;
    const t = window.setInterval(() => {
      const n = readyRef.current.length;
      /* if the tab was hidden and the slide back never finished, start again from the first frame without a slide */
      setPos(p => (p >= n ? 0 : p + 1));
    }, 2400);
    return () => window.clearInterval(t);
  }, [hasPics, still, set]);

  /* reaching the copy of the first photo: jump back to the real first one with no slide (it looks the same) */
  const onReelEnd = useCallback((e: TransitionEvent<HTMLSpanElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
    if (pos < readyRef.current.length) return;
    setJump(true);
    setPos(0);
    requestAnimationFrame(() => requestAnimationFrame(() => setJump(false)));
  }, [pos]);

  /* Gently alternate Tsunagi's single speech bubble every 6 s; reset to word when word changes */
  useEffect(() => {
    setBubbleMode('word');
    const t = window.setInterval(() => {
      setBubbleMode(m => (m === 'word' ? 'tip' : 'word'));
    }, 6000);
    return () => window.clearInterval(t);
  }, [set]);

  const stepWord = useCallback((delta: number) => {
    setSi(s => s + delta);
  }, []);

  /* Global arrow-key navigation while the gate is open */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepWord(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepWord(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepWord]);

  /* Touch swipe left/right on the exhibit frame */
  const onFrameTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStart.current = { x: t.clientX, y: t.clientY };
    swipedRef.current = false;
  }, []);

  const onFrameTouchEnd = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      const start = touchStart.current;
      touchStart.current = null;
      const t = e.changedTouches[0];
      if (!start || !t) return;
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        swipedRef.current = true;
        stepWord(dx < 0 ? 1 : -1);
      }
    },
    [stepWord],
  );

  const onStageClick = useCallback(() => {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }
    speak(set.w);
  }, [set.w, speak]);

  /* Tap Tsunagi for a gentle nod + immediate toggle between word prompt and tip of the day */
  const tapTsunagi = useCallback(() => {
    setTsuPop(false);
    window.requestAnimationFrame(() => setTsuPop(true));
    if (popTimer.current !== null) window.clearTimeout(popTimer.current);
    popTimer.current = window.setTimeout(() => {
      setTsuPop(false);
      popTimer.current = null;
    }, 380);
    setBubbleMode(prev => {
      const next = prev === 'word' ? 'tip' : 'word';
      speak(next === 'word' ? set.w : tip.say);
      return next;
    });
  }, [set.w, tip.say, speak]);

  const enter = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onEnter, still ? 0 : 400);
  }, [leaving, onEnter, still]);

  const reel = hasPics ? (ready.length >= 2 && !still ? [...ready, requiredAt(ready, 0)] : ready.slice(0, 1)) : NONE;
  const at = reel.length ? Math.min(pos, reel.length - 1) : -1;
  const k = at >= 0 ? (reel[at] ?? -1) : -1;
  const activeIdx = k >= 0 ? ready.indexOf(k) : -1;
  const it: MCItem | null = k >= 0 ? (set.items[k] ?? null) : null;

  const dotCount = hasPics ? ready.length : set.items.length;

  return (
    <div
      className={'wg' + (leaving ? ' is-leaving' : '')}
      data-no3d="1"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Renjith’s Learning Hub"
    >
      {/* Subtle, calm edge shapes (3 max) */}
      <div className={'wg-bg' + (sky ? ' has-sky' : '')} aria-hidden="true">
        <KizunaSky still={still} onReady={setSky} />
        <span className="wg-orb wg-orb-a" />
        <span className="wg-orb wg-orb-b" />
        <span className="wg-orb wg-orb-c" />
      </div>
      <WordConstellation word={set.w} still={still} />

      <div className="wg-shell">
        {/* 1. Brand row */}
        <header className="wg-brand">
          <div className="wg-wordmark">
            <span className="wg-mark-dot" aria-hidden="true" />
            <span>Renjith’s Learning Hub</span>
          </div>
          <p className="wg-tagline">
            <span className="wg-tag-en">English activities and games for Tsukuba classrooms</span>
            <span className="wg-tag-sep" aria-hidden="true"> · </span>
            <span className="wg-tag-ja" lang="ja">つくばの英語アクティビティとゲーム</span>
          </p>
        </header>

        {/* Main spread: Exhibit card + Tsunagi & CTA (stacked on mobile, 2-col on desktop/TV) */}
        <main className="wg-body">
          {/* 2. The Exhibit Card */}
          <section className="wg-card" aria-label={`Word of the day: ${set.w}`}>
            <div
              className="wg-frame"
              onTouchStart={onFrameTouchStart}
              onTouchEnd={onFrameTouchEnd}
            >
              <div className="wg-sprocket wg-sprocket-l" aria-hidden="true" />
              <div className="wg-sprocket wg-sprocket-r" aria-hidden="true" />

              <button
                type="button"
                className="wg-stage"
                onClick={onStageClick}
                aria-label={`Hear the word ${set.w}`}
              >
                <span
                  key={'e' + set.w}
                  className={'wg-emoji' + (it ? ' is-gone' : '')}
                  aria-hidden="true"
                >
                  {set.img ? <img src={set.img} alt="" style={{ width: '1em', height: '1em', objectFit: 'contain' }} /> : set.e}
                </span>
                <span className={'wg-pics' + (still ? ' is-still' : '')} aria-hidden="true">
                  {reel.length > 0 && (
                    <span
                      key={'reel-' + set.w}
                      className={'wg-reel' + (jump ? ' is-jump' : '')}
                      style={{ '--pos': at } as CSSProperties}
                      onTransitionEnd={onReelEnd}
                      data-testid="wg-reel"
                    >
                      {reel.map((rk, i) => {
                        const p = set.items[rk];
                        if (!p) return null;
                        return (
                          <span key={i} className={'wg-slot' + (i === at ? ' is-on' : '')} style={{ '--i': i } as CSSProperties}>
                            <img
                              className="wg-photo"
                              src={mcUrl(p.f, 400)}
                              alt=""
                              draggable={false}
                              decoding="async"
                              style={frameStyle(p, 0.74)}
                            />
                          </span>
                        );
                      })}
                    </span>
                  )}
                </span>
              </button>

              <button
                type="button"
                className="wg-arrow wg-arrow-l"
                onClick={() => stepWord(-1)}
                aria-label="Previous word"
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                className="wg-arrow wg-arrow-r"
                onClick={() => stepWord(1)}
                aria-label="Next word"
              >
                <span aria-hidden="true">›</span>
              </button>
            </div>

            {/* Progress dots */}
            <div className="wg-dots" aria-hidden="true">
              {Array.from({ length: dotCount }, (_, idx) => (
                <span
                  key={idx}
                  className={
                    'wg-dot' +
                    (hasPics && idx === activeIdx
                      ? ' is-active'
                      : hasPics && idx < activeIdx
                        ? ' is-done'
                        : '')
                  }
                />
              ))}
            </div>

            {/* Word, Japanese, object date & tap-to-hear affordance */}
            <div className="wg-caption">
              <button
                type="button"
                className="wg-word-btn"
                onClick={() => speak(set.w)}
                aria-label={`Hear ${set.w}`}
              >
                <h1
                  key={set.w}
                  className="wg-word"
                  style={{ '--len': set.w.length } as CSSProperties}
                >
                  {set.w}
                </h1>
              </button>

              <div className="wg-meta-row">
                <p className="wg-ja" lang="ja">
                  {set.ja}
                </p>
                <button
                  type="button"
                  className={'wg-hear' + (speaking ? ' is-speaking' : '')}
                  onClick={() => speak(set.w)}
                  aria-label={`Tap to hear ${set.w}`}
                >
                  <SpeakerIcon active={speaking} />
                  <span>tap to hear</span>
                </button>
              </div>

              <p className="wg-date">
                <span key={it ? it.d : 'empty'} className={it ? 'wg-date-tick' : undefined}>
                  {it ? it.d : '\u00A0'}
                </span>
              </p>
            </div>
          </section>

          {/* Right/lower column: Tsunagi + Primary CTA */}
          <div className="wg-side">
            {/* 3. ONE Tsunagi (interactive tap + Phase 2 motion loop with crisp still fallback) + ONE speech bubble */}
            <div className="wg-tsu">
              <button
                type="button"
                className={'wg-tsu-btn' + (tsuPop ? ' is-pop' : '')}
                onClick={tapTsunagi}
                aria-label={
                  bubbleMode === 'word'
                    ? 'Tap Tsunagi to hear today’s pronunciation tip'
                    : `Tap Tsunagi to hear the word ${set.w}`
                }
              >
                {canPlayMotion && !videoFailed ? (
                  <video
                    className="wg-tsu-img wg-tsu-video"
                    src={TSU_MOTION}
                    poster={TSU_POSTER}
                    autoPlay
                    muted
                    loop
                    playsInline
                    width={96}
                    height={96}
                    onError={() => setVideoFailed(true)}
                  />
                ) : (
                  <img
                    className="wg-tsu-img"
                    src={TSU_STILL}
                    alt="Tsunagi"
                    width={96}
                    height={98}
                    draggable={false}
                  />
                )}
              </button>

              <button
                type="button"
                className="wg-bubble"
                onClick={() => speak(bubbleMode === 'word' ? set.w : tip.say)}
                aria-label={
                  bubbleMode === 'word'
                    ? `Hear the word ${set.w}`
                    : `Hear pronunciation tip: ${tip.en}`
                }
              >
                <span key={bubbleMode + '-' + set.w} className="wg-bub-inner">
                  {bubbleMode === 'word' ? (
                    <>
                      <span className="wg-bub-en">
                        Every picture is a <strong>{set.w}</strong>! Can you say it?
                      </span>
                      <span className="wg-bub-ja" lang="ja">
                        ぜんぶ「{set.w}」！言ってみよう！
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="wg-bub-en wg-bub-tip">
                        <BulbIcon />
                        <strong>{tip.en}</strong>
                      </span>
                      <span className="wg-bub-ja" lang="ja">
                        {tip.ja}
                      </span>
                    </>
                  )}
                </span>
              </button>
            </div>

            {/* 4. Primary CTA (docked above bottom gesture bar on phones) */}
            <div className="wg-dock">
              <button ref={btn} type="button" className="wg-enter" onClick={enter}>
                <span className="wg-enter-label">
                  Let’s go! <span lang="ja">はじめる</span>
                </span>
                <span className="wg-enter-arrow" aria-hidden="true">
                  →
                </span>
              </button>
              <p className="wg-credit wg-credit-mobile">
                Made in Tsukuba · Pictures: The Met (public domain) via Wikimedia Commons
              </p>
            </div>
          </div>
        </main>

        {/* 5. Footer credit (desktop/tablet) */}
        <footer className="wg-footer">
          <p className="wg-credit">
            Made in Tsukuba · Pictures: The Met (public domain) via Wikimedia Commons
          </p>
        </footer>
      </div>
    </div>
  );
}

export default WelcomeGate;
