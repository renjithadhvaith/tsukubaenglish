/* 📖 Tsunagi's Day reader (pilot, 2026-11): one clay comic episode, full screen.
   Patterns from 📖 Paper Peek (games/papercomic.tsx): a portal dialog (role=dialog, aria-modal), Escape / ✕ to close,
   Tab stays inside, focus comes back to where it was, ← / → keys and swipe to turn panels, and a light mode.
   - Panels: miniature clay sets rendered in Blender (public/tsunagi/days/<episode>/p1…p6.webp, 1600×1000).
     Light mode (default on iPad / iPhone / slow tablets; 🪶 to switch, ?lite=1 / ?lite=0) loads the 960×600 copies
     (p1-lite.webp …) instead: same pictures, a quarter of the data.
   - Tsunagi's medallion is never part of a rendered picture: the exact original badge pixels (/tsunagi/badge.png, cut
     unchanged from hero.webp) are laid over Tsunagi's chest at the place Blender measured (panel.badge in
     data/tsunagiDays.ts), so its nine symbols are always the approved ones.
   - Text: HTML speech bubbles (English, plus Japanese unless the app is set to English only).
   - Voice: 🔊 reads a panel with the American voice pack only (sayPackOnly: never the tablet voice). A reused clip plays
     only after it has been listened to (listened: true in data/tsunagiDays.ts); new lines play once recorded. */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { store } from "../../lib/core";
import { sayPackOnly } from "../../lib/speech";
import { vpHas, loadVoiceIndex } from "../../lib/voicepack";
import { lowEnd } from "../../games/ride3d";
import { WHO_NAME, type DayEpisode, type DayLine } from "../../data/tsunagiDays";

function appleTouch() {
  try {
    const n: any = navigator;
    return (
      /iPad|iPhone|iPod/.test(String(n.userAgent || "")) ||
      (n.platform === "MacIntel" && (n.maxTouchPoints || 0) > 1)
    );
  } catch {
    return false;
  }
}
function liteDefault(): boolean {
  try {
    const q = new URLSearchParams(location.search).get("lite");
    if (q === "1") return true;
    if (q === "0") return false;
  } catch {
    /* ignore */
  }
  const s = store.get<string>("tdy.lite", "");
  if (s === "1") return true;
  if (s === "0") return false;
  return appleTouch() || lowEnd();
}
const showJa = () => store.get<string>("lang", "both") !== "en";
/** a line plays only when its clip exists AND (it is a new recording, or a reused clip that has been listened to) */
export const playable = (l: DayLine) => vpHas(l.en) && (l.voice.kind === "new" || l.voice.listened);
export const stillUrl = (ep: string, i: number, lite = false) =>
  `/tsunagi/days/${ep}/p${i + 1}${lite ? "-lite" : ""}.webp`;
/** the approved medallion, byte-for-byte the pixels of hero.webp's badge (see public/tsunagi/days/README.md) */
export const BADGE_URL = "/tsunagi/badge.png";

export default function TsunagiDay({
  episode,
  onClose,
}: {
  episode: DayEpisode;
  onClose: () => void;
}) {
  const N = episode.panels.length;
  const [i, setI] = useState(0);
  const [lite, setLite] = useState(liteDefault);
  const [ja] = useState(showJa);
  const [, setVoiceTick] = useState(0);
  const dlg = useRef<HTMLDivElement | null>(null),
    nextBtn = useRef<HTMLButtonElement | null>(null);
  const cancelSay = useRef<(() => void) | null>(null);
  const panel = episode.panels[i]!;
  const last = i === N - 1;

  const hush = () => {
    if (cancelSay.current) {
      cancelSay.current();
      cancelSay.current = null;
    }
  };
  const go = useCallback(
    (n: number) => {
      hush();
      setI(Math.max(0, Math.min(N - 1, n)));
    },
    [N],
  );
  const close = useCallback(() => {
    hush();
    onClose();
  }, [onClose]);

  /* the voice pack index, so 🔊 knows which lines can play */
  useEffect(() => {
    void loadVoiceIndex().then(() => setVoiceTick((v) => v + 1));
  }, []);

  /* keep the next picture ready */
  useEffect(() => {
    if (last) return;
    const im = new Image();
    im.src = stillUrl(episode.id, i + 1, lite);
  }, [lite, i, last, episode.id]);

  /* keyboard: ← →, Escape, and Tab stays inside the reader */
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const oldOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    nextBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setI((n) => {
          hush();
          return Math.min(N - 1, n + 1);
        });
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setI((n) => {
          hush();
          return Math.max(0, n - 1);
        });
        return;
      }
      if (e.key !== "Tab" || !dlg.current) return;
      const list = [...dlg.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
      if (!list.length) return;
      const a = list.indexOf(document.activeElement as HTMLElement);
      const n = e.shiftKey
        ? a <= 0
          ? list.length - 1
          : a - 1
        : a === -1 || a === list.length - 1
          ? 0
          : a + 1;
      e.preventDefault();
      list[n]!.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = oldOverflow;
      hush();
      try {
        prev?.focus({ preventScroll: true });
      } catch {
        /* ignore */
      }
    };
  }, [N, close]);

  /* swipe */
  const sx = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => {
    sx.current = e.clientX;
  };
  const onUp = (e: React.PointerEvent) => {
    if (sx.current == null) return;
    const dx = e.clientX - sx.current;
    sx.current = null;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
  };

  /* 🔊 read this panel: only lines that can play (see playable) */
  const canRead = panel.lines.some(playable);
  const read = () => {
    hush();
    const list = panel.lines.filter(playable);
    let n = 0;
    const next = () => {
      const l = list[n++];
      if (!l) {
        cancelSay.current = null;
        return;
      }
      cancelSay.current = sayPackOnly(l.en, next);
    };
    next();
  };

  const toggleLite = () => {
    const v = !lite;
    store.set("tdy.lite", v ? "1" : "0");
    setLite(v);
  };
  const said = panel.lines
    .map((l) => (l.who === "caption" ? "" : WHO_NAME[l.who] + ": ") + l.en)
    .join(" ");

  return createPortal(
    <div
      className="tdy-back"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div ref={dlg} className="tdy" role="dialog" aria-modal="true" aria-labelledby="tdy-title">
        <header className="tdy-head">
          <h2 id="tdy-title">
            <span aria-hidden="true">📖 </span>
            {episode.title}
            {ja && <small lang="ja"> {episode.titleJa}</small>}
          </h2>
          <div className="tdy-tools">
            {canRead && (
              <button
                type="button"
                className="u-btn tdy-read"
                onClick={read}
                aria-label="Read this panel aloud"
              >
                🔊
              </button>
            )}
            <button
              type="button"
              className="u-btn"
              onClick={toggleLite}
              aria-pressed={lite}
              aria-label="Light mode (smaller pictures)"
              title={
                lite ? "Light mode on (smaller pictures)" : "Light mode off (full-size pictures)"
              }
            >
              🪶
            </button>
            <button
              type="button"
              className="u-btn tdy-x"
              onClick={close}
              aria-label="Close the comic"
            >
              ✕
            </button>
          </div>
        </header>
        <div
          className={"tdy-stage" + (panel.id === "p6" ? " is-photo" : "")}
          onPointerDown={onDown}
          onPointerUp={onUp}
        >
          <div className="tdy-frame">
            <img
              key={panel.id + (lite ? "-lite" : "")}
              className="tdy-still"
              src={stillUrl(episode.id, i, lite)}
              alt=""
              draggable={false}
            />
            {panel.badge && (
              <img
                className="tdy-badge"
                src={BADGE_URL}
                alt=""
                draggable={false}
                style={{
                  left: panel.badge.x + "%",
                  top: panel.badge.y + "%",
                  width: panel.badge.d + "%",
                }}
              />
            )}
            {panel.lines.map((l, n) => (
              <div
                key={panel.id + n}
                className={"tdy-bub tdy-" + l.who + " tdy-tail-" + l.tail}
                style={{
                  left: l.x + "%",
                  top: l.y + "%",
                  width: l.w + "%",
                  animationDelay: n * 180 + "ms",
                }}
              >
                {l.who !== "caption" && <span className="tdy-who">{WHO_NAME[l.who]}</span>}
                <span lang="en" className="tdy-en">
                  {l.en}
                </span>
                {ja && (
                  <span lang="ja" className="tdy-ja">
                    {l.ja}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
        <p
          className="tdy-sr"
          aria-live="polite"
        >{`Panel ${i + 1} of ${N}: ${panel.title}. ${panel.alt} ${said}`}</p>
        <footer className="tdy-foot">
          <button
            type="button"
            className="u-btn"
            onClick={() => go(i - 1)}
            disabled={i === 0}
            aria-label="Previous panel"
          >
            ◀
          </button>
          <div className="tdy-dots" role="group" aria-label="Panels">
            {episode.panels.map((p, n) => (
              <button
                key={p.id}
                type="button"
                className={"tdy-dot" + (n === i ? " on" : "")}
                aria-label={"Panel " + (n + 1) + ": " + p.title}
                aria-current={n === i ? "step" : undefined}
                onClick={() => go(n)}
              />
            ))}
          </div>
          {last ? (
            <span className="tdy-end">
              <button type="button" className="u-btn" onClick={() => go(0)}>
                ↻ Replay
              </button>
              <button ref={nextBtn} type="button" className="u-btn u-main" onClick={close}>
                Close
              </button>
            </span>
          ) : (
            <button
              ref={nextBtn}
              type="button"
              className="u-btn u-main"
              onClick={() => go(i + 1)}
              aria-label="Next panel"
            >
              ▶
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export const TDY_CSS = `
.tdy-back{ position:fixed; inset:0; z-index:2000; display:grid; place-items:center; padding:max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left));
  background:rgba(20,22,48,.62); animation:tdyFade 250ms ease both; }
.tdy{ width:min(1100px, 100%); max-height:100%; display:flex; flex-direction:column; gap:.5rem; padding:.7rem; border-radius:24px;
  background:linear-gradient(180deg, #F7F0E6, #EADFCF); color:#2A2440; box-shadow:0 20px 48px -18px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.7); }
.tdy-head{ display:flex; align-items:center; gap:.5rem; }
.tdy-head h2{ flex:1; margin:0; font:800 clamp(1rem, 2.4vw, 1.3rem)/1.2 var(--u-display, "Fredoka", system-ui); }
.tdy-head small{ font-weight:600; font-size:.75em; opacity:.75; }
.tdy-tools{ display:flex; gap:.35rem; } .tdy-tools .u-btn{ min-width:44px; min-height:44px; padding:.2rem .6rem; }
.tdy-stage{ position:relative; display:grid; place-items:center; touch-action:pan-y; }
.tdy-frame{ position:relative; width:min(100%, calc((100vh - 170px) * 1.6)); aspect-ratio:16/10; border-radius:16px; overflow:hidden; background:#A9C9EE;
  box-shadow:inset 0 0 0 2px rgba(90,70,40,.15), 0 10px 24px -14px rgba(60,40,20,.6); }
.tdy-still{ position:absolute; inset:0; width:100%; height:100%; display:block; object-fit:cover; animation:tdyIn 260ms ease both; }
/* the approved medallion, laid exactly over the rendered plain disc on Tsunagi's chest */
.tdy-badge{ position:absolute; z-index:1; height:auto; transform:translate(-50%, -50%); pointer-events:none; animation:tdyIn 260ms ease both; }
/* panel 6 is a printed photo lying on the clay table */
.tdy-stage.is-photo{ background:radial-gradient(ellipse at 50% 40%, #CDB08A, #A9875E); border-radius:16px; padding:clamp(10px, 3vw, 28px); }
.tdy-stage.is-photo .tdy-frame{ width:min(92%, calc((100vh - 220px) * 1.6)); border:clamp(8px, 1.6vw, 16px) solid #FBF8F1; border-bottom-width:clamp(18px, 3.5vw, 40px); border-radius:4px; transform:rotate(-2.2deg);
  box-shadow:0 18px 30px -12px rgba(40,25,10,.55); }
/* speech bubbles: soft clay pills, readable on any panel */
.tdy-bub{ position:absolute; z-index:2; box-sizing:border-box; padding:.45em .7em .5em; border-radius:16px; background:#FFFDF8; color:#231F3A;
  box-shadow:0 6px 12px -6px rgba(40,30,20,.45), inset 0 -3px 6px rgba(120,100,70,.10); font:800 clamp(.78rem, 1.9vw, 1.12rem)/1.22 var(--u-display, "Fredoka", system-ui);
  animation:tdyPop 320ms cubic-bezier(.34,1.56,.64,1) both; }
.tdy-who{ display:block; font-size:.66em; font-weight:700; letter-spacing:.02em; opacity:.6; text-transform:uppercase; }
.tdy-ja{ display:block; margin-top:.15em; font-weight:600; font-size:.78em; opacity:.8; }
.tdy-pon{ background:#FFF1E2; } .tdy-kyu{ background:#EEF8EE; }
.tdy-caption{ background:#FFE58A; text-align:center; border-radius:10px; transform:rotate(-2deg); }
.tdy-bub::after{ content:""; position:absolute; width:14px; height:14px; background:inherit; transform:rotate(45deg); }
.tdy-tail-b::after{ left:24px; bottom:-6px; } .tdy-tail-l::after{ left:-6px; top:16px; } .tdy-tail-r::after{ right:-6px; top:16px; } .tdy-tail-n::after{ display:none; }
.tdy-foot{ display:flex; align-items:center; justify-content:space-between; gap:.5rem; }
.tdy-foot .u-btn{ min-width:48px; min-height:44px; }
.tdy-dots{ display:flex; gap:.4rem; }
.tdy-dot{ width:14px; height:14px; padding:0!important; min-height:0; border-radius:50%; border:0; background:#CBB99C; box-shadow:inset 0 2px 3px rgba(0,0,0,.18); cursor:pointer; }
.tdy-dot.on{ background:#7A5CCF; transform:scale(1.2); }
.tdy-end{ display:flex; gap:.4rem; }
.tdy-sr{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
@keyframes tdyFade{ from{ opacity:0; } } @keyframes tdyIn{ from{ opacity:0; } } @keyframes tdyPop{ from{ opacity:0; transform:translateY(6px) scale(.92); } }
@media (max-width:600px){ .tdy{ padding:.45rem; border-radius:18px; } .tdy-bub{ font-size:.72rem; padding:.35em .55em; } .tdy-dot{ width:12px; height:12px; } }
@media (prefers-reduced-motion: reduce){ .tdy-back, .tdy-bub, .tdy-still, .tdy-badge{ animation:none; } }
`;
(function start() {
  if (typeof document === "undefined" || document.getElementById("ua-tdy-css")) return;
  const st = document.createElement("style");
  st.id = "ua-tdy-css";
  st.textContent = TDY_CSS;
  document.head.appendChild(st);
})();
