/* 🐻 The island Tsunagi without 3D (Stage 4C, 2026-11): low-end tablets, "reduce motion", no WebGL, or the 3D library
   blocked. Tsunagi stands on the still drawing of the island (the prop-free hero.webp picture, recoloured for the town
   skin, never changed) and has the SAME conversation as on the 3D island: island/talk.ts through island/talkDriver.ts
   (same taps, timing, captions, Japanese, voice-pack-only speech, timeouts and resets).
   Effects on a flat picture:
   - caption: the same clay bubble, above Tsunagi (screen readers hear it: role=status, polite)
   - the book: a small flat clay book drawing beside Tsunagi, shown and hidden at once (no pop or bounce)
   - hop, wobble, dip: small whole-picture CSS moves, only when motion is allowed (not with 🎛️ Effects off or reduce motion)
   - spin and pointing: left out (a flat picture cannot turn round or point without new artwork)
   Resets: the island scrolled off-screen, the tab hidden, the page left (unmount). */

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { still } from "./kit";
import { makeTalkDriver, type TalkDriver } from "./talkDriver";
import type { Line } from "./talk";
import { openTsunagiDay } from "../tsunagiday/open";

export type FlatTsuPicture = {
  hero: string;
  color: string;
  tint: (src: string, color: string) => Promise<string>;
};

/** the little clay book, flat (same colours as the 3D one: violet cover, cream pages, gold star) */
function FlatBook() {
  return (
    <svg className="tsu-flat-book" viewBox="0 0 44 30" aria-hidden="true" focusable="false">
      <ellipse cx="22" cy="27.5" rx="19" ry="2.5" fill="rgba(20,24,60,.28)" />
      <rect x="4" y="17" width="34" height="8" rx="2.5" fill="#7A5CCF" />
      <rect x="6" y="12.5" width="30" height="6" rx="1.5" fill="#F7ECD3" />
      <path d="M7 15h28M7 17h28" stroke="#E6D5B2" strokeWidth="1" />
      <path d="M5 13.5 L37 6.5 L38.5 9.5 L6.5 16.5 Z" fill="#7A5CCF" />
      <path
        d="M22.5 7.6l1 2 2.2.2-1.7 1.4.6 2.1-1.9-1.2-1.9 1.2.6-2.1-1.7-1.4 2.2-.2z"
        fill="#F2C14E"
        transform="rotate(-12 22.5 10)"
      />
      <circle cx="9" cy="4" r="1.2" fill="#FFE38A" />
      <circle cx="39" cy="2.5" r="1" fill="#FFE38A" />
    </svg>
  );
}

export function FlatIsleTsunagi({
  tsu,
  host,
}: {
  tsu: FlatTsuPicture;
  host: RefObject<HTMLDivElement | null>;
}) {
  const [src, setSrc] = useState(tsu.hero);
  const [line, setLine] = useState<Line | null>(null);
  const [book, setBook] = useState(false);
  const [move, setMove] = useState<"" | "hop" | "wobble" | "dip">("");
  const driver = useRef<TalkDriver | null>(null);

  /* the picture, recoloured for the town skin like the welcome Tsunagi (never redrawn) */
  useEffect(() => {
    let live = true;
    if (!tsu.color) {
      setSrc(tsu.hero);
      return;
    }
    void tsu.tint(tsu.hero, tsu.color).then((s) => {
      if (live) setSrc(s);
    });
    return () => {
      live = false;
    };
  }, [tsu.hero, tsu.color, tsu]);

  /* one conversation driver for this Tsunagi; resets when the island leaves the screen or the tab is hidden */
  useEffect(() => {
    const motion = () => !still();
    let moveTimer = 0;
    const play = (m: "hop" | "wobble" | "dip", ms: number) => {
      if (!motion()) return;
      setMove("");
      clearTimeout(moveTimer);
      requestAnimationFrame(() => {
        setMove(m);
        moveTimer = window.setTimeout(() => setMove(""), ms);
      });
    };
    const d = makeTalkDriver(
      {
        caption: setLine,
        book: (show: boolean) => setBook(show),
        comic: (closed) => {
          void openTsunagiDay(closed);
        },
        hop: () => play("hop", 340),
        wobble: () => window.setTimeout(() => play("wobble", 660), 340),
        dip: () => play("dip", 400),
        /* hold / release: a flat Tsunagi already stands still; spin / point: left out (see above) */
      },
      "flat",
    );
    driver.current = d;
    const el = host.current;
    /* (older browsers and the test browser have no IntersectionObserver: then only the tab / page resets apply) */
    const io =
      el && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((es) => {
            if (!es.some((x) => x.isIntersecting)) d.reset("island off-screen");
          })
        : null;
    if (el && io) io.observe(el);
    const onVis = () => {
      if (document.hidden) d.reset("tab hidden");
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      clearTimeout(moveTimer);
      d.dispose();
      driver.current = null;
    };
  }, [host]);

  return (
    <div className="tsu-flat-isle">
      {/* one live region that is always there (screen readers announce changes to it; a new element may be missed) */}
      <div
        className={line ? "tsu-isle-say tsu-flat-say" : "tsu-flat-live"}
        role="status"
        aria-live="polite"
      >
        {line && (
          <>
            <b lang="en">{line.en}</b>
            <span lang="ja">{line.ja}</span>
          </>
        )}
      </div>
      <span className={"tsu-flat-fig" + (move ? " is-" + move : "")}>
        <img src={src} alt="" draggable={false} />
      </span>
      {book && <FlatBook />}
      <button
        type="button"
        className="tsu-flat-hit"
        aria-label="Tsunagi on the island"
        onClick={() => driver.current?.tap()}
      />
    </div>
  );
}

export const FLAT_TSU_CSS = `
/* 🐻 flat island Tsunagi (Stage 4C): stands on the still drawing, front right on the plain, at island scale */
html.ua-clay .tsu-flat-isle{ position:absolute; left:67%; bottom:23%; width:7.6%; transform:translateX(-50%); pointer-events:none; }
html.ua-clay .tsu-flat-fig{ display:block; transform-origin:50% 100%; }
html.ua-clay .tsu-flat-fig img{ display:block; width:100%; height:auto; user-select:none; -webkit-user-select:none; }
html.ua-clay .tsu-flat-hit{ position:absolute; left:50%; bottom:-8px; width:max(48px, 160%); height:max(48px, 140%); transform:translateX(-50%);
  margin:0; padding:0; border:0; border-radius:40%; background:transparent; box-shadow:none; cursor:pointer; pointer-events:auto; -webkit-tap-highlight-color:transparent; }
html.ua-clay .tsu-flat-hit:focus-visible{ outline:3px solid var(--u-gold,#f5b400); outline-offset:2px; }
html.ua-clay .tsu-flat-book{ position:absolute; left:105%; bottom:-6%; width:85%; height:auto; pointer-events:none; }
html.ua-clay .tsu-isle-say.tsu-flat-say{ top:auto; bottom:calc(100% + 10px); left:50%; transform:translateX(-50%); max-width:240px; }
html.ua-clay .tsu-flat-live{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
html.ua-clay .tsu-flat-fig.is-hop{ animation:tsuFlatHop 340ms cubic-bezier(.33,0,.2,1) both; }
html.ua-clay .tsu-flat-fig.is-wobble{ animation:tsuFlatWobble 660ms ease-in-out both; }
html.ua-clay .tsu-flat-fig.is-dip{ animation:tsuFlatDip 400ms ease-in-out both; }
@keyframes tsuFlatHop{ 50%{ transform:translateY(-18%); } }
@keyframes tsuFlatWobble{ 17%{ transform:rotate(-7deg); } 50%{ transform:rotate(5deg); } 83%{ transform:rotate(-2deg); } }
@keyframes tsuFlatDip{ 35%{ transform:translateY(5%); } 70%{ transform:translateY(-2%); } }
@media (prefers-reduced-motion: reduce){ html.ua-clay .tsu-flat-fig{ animation:none!important; } }
`;
(function start() {
  if (typeof document === "undefined" || document.getElementById("ua-flat-tsu-css")) return;
  const st = document.createElement("style");
  st.id = "ua-flat-tsu-css";
  st.textContent = FLAT_TSU_CSS;
  document.head.appendChild(st);
})();
