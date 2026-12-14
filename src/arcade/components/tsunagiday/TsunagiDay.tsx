/* 📖 Tsunagi's Day reader (pilot, 2026-11). One clay comic episode, full screen.
   Patterns from 📖 Paper Peek (games/papercomic.tsx): a portal dialog (role=dialog, aria-modal), Escape / ✕ to close,
   Tab stays inside, focus comes back to where it was, ← / → keys and swipe to turn panels, and a light mode.
   - Panels: miniature clay sets rendered in Blender (public/tsunagi/days/<episode>/p1…p6.webp, 1600×1000).
     Light mode (default on iPad / iPhone / slow tablets; 🪶 to switch, ?lite=1 / ?lite=0) loads the 960×600 copies
     (p1-lite.webp …) instead: same pictures, a quarter of the data.
   - Tsunagi's medallion is never part of a rendered picture: the exact original badge pixels (/tsunagi/badge.png, cut
     unchanged from hero.webp) are laid over Tsunagi's chest at the place Blender measured (panel.badge in
     data/tsunagiDays.ts), so its nine symbols are always the approved ones.
   - Text: HTML speech bubbles (English, plus Japanese unless the app is set to English only).
   - Voice: 🔊 reads the WHOLE panel, one bubble at a time, with the American voice pack only (sayPackOnly: never the
     tablet voice).

   Nov 2026 fixes (Renjith: "only one speech bubble audio is played", "they are motionless"):
   1. 🔊 used to filter the panel's lines down to the ones with an approved clip and read only those — on most panels
      that is a single line, so the comic looked broken next to Paper Peek's strip reader. It now walks EVERY bubble
      in order: it speaks the ones that have a clip and holds the ones that do not for a readable beat, and the bubble
      being read is lifted and outlined so children can follow along. 🔊 turns into ⏹ while it reads.
   2. The panels are stills, so nothing ever moved. Two kinds of motion now:
      · a slow drifting push-in on the picture (the badge rides in the same wrapper, so it never leaves the chest);
      · a 2-frame clay "talking" loop while a line is read — the panel flips to the rendered open-mouth frame
        (p4b.webp, built by BLENDER/comic.py … b) and back, 4 times a second, like stop motion. If an episode has no
        b-frames the reader simply never flips: nothing to configure.
      Both are off under "reduce motion".
   Dec 13 2026 ("Which Left?"): moving panels. A panel with `motion: true` also has a short muted looping clip
   (<id>.mp4, made in Google Flow from that panel's still). It plays over the still, with the still as its poster, so
   the bubbles and the layout never change; the still is shown instead under "reduce motion", with Data Saver on, or
   if the clip fails to load. Only the panel on screen loads its clip. */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { store } from "../../lib/core";
import { sayPackOnly } from "../../lib/speech";
import { vpHas, loadVoiceIndex } from "../../lib/voicepack";
import { lowEnd } from "../../games/ride3d";
import { CuteLoader } from "../CuteLoader";
import { TimeSlider } from "./TimeSlider";
import { WHO_NAME, jaKey, type DayEpisode, type DayLine } from "../../data/tsunagiDays";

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
/* あ: Japanese under each bubble is now a student toggle (Dec 2026, Renjith): off by default so children read the
   English first, on when they want to check. Remembered per device. */
const showJa = () => store.get<string>("tdy.ja", "0") === "1";
function calm(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
/** a line plays its recorded clip only when the clip exists AND (it is a new recording, or a reused clip Renjith
    has listened to). A line that fails this is still *read through* by 🔊 — it just holds silently (see hold()). */
/* Dec 2026: a `mute` line (a wrong sentence on purpose) is never played: students only hear correct English. */
export const playable = (l: DayLine) => !l.mute && vpHas(l.en) && (l.voice.kind === "new" || l.voice.listened);
/** how long a silent bubble stays lit, so the panel still reads at a child's pace */
const hold = (l: DayLine) => Math.min(4200, Math.max(1100, 420 + l.en.length * 62));
/** `talk` picks the rendered open-mouth frame of the 2-frame clay loop (p4b.webp) */
/* Dec 11 2026: the picture file is named by the panel's id, not its position, so panels can be re-ordered
   (Whose Park's p9/p10 moved to the middle and showed the wrong pictures). `n` = position, for old callers. */
export const stillUrl = (ep: string, i: number | string, lite = false, talk = false) =>
  `/tsunagi/days/${ep}/${typeof i === "string" ? i : "p" + (i + 1)}${talk ? "b" : ""}${lite ? "-lite" : ""}.webp`;
/** the muted loop of a moving panel (DayPanel.motion): one small 960×536 H.264 file, in light mode too */
export const motionUrl = (ep: string, id: string) => `/tsunagi/days/${ep}/${id}.mp4`;
/** Data Saver (Chrome / Android): keep to the stills */
function saveData(): boolean {
  try {
    return !!(navigator as any).connection?.saveData;
  } catch {
    return false;
  }
}
/** the approved medallion, byte-for-byte the pixels of hero.webp's badge (see public/tsunagi/days/README.md) */
export const BADGE_URL = "/tsunagi/badge.png";
/** the 2-frame talking loop: one clay "exposure" per 4th of a second (12 fps shot on twos, like the island) */
const TALK_MS = 250;

/** keep every speech bubble inside the panel (see the 📱 note in the reader). Exported for the tests. */
export function fitBubbles(fr: HTMLElement) {
  const bubs = [...fr.querySelectorAll<HTMLElement>(".tdy-bub")];
  fr.style.removeProperty("--tdy-k");
  const place = () => {
    let tooBig = false;
    const W = fr.clientWidth,
      H = fr.clientHeight;
    for (const b of bubs) {
      b.style.translate = "";
      /* offset* ignore transforms, so the pop-in scale does not fool the measure */
      const x = b.offsetLeft,
        y = b.offsetTop,
        w = b.offsetWidth,
        h = b.offsetHeight;
      const tail = b.classList.contains("tdy-tail-t") ? 26 : b.classList.contains("tdy-tail-b") ? 10 : 0;
      const pad = 3;
      if (w > W - 2 * pad || h + tail > H - 2 * pad) tooBig = true;
      let dx = 0,
        dy = 0;
      if (x < pad) dx = pad - x;
      else if (x + w > W - pad) dx = Math.max(pad - x, W - pad - (x + w));
      if (y < pad) dy = pad - y;
      else if (y + h + tail > H - pad) dy = Math.max(pad - y, H - pad - (y + h + tail));
      if (dx || dy) b.style.translate = `${Math.round(dx)}px ${Math.round(dy)}px`;
    }
    return tooBig;
  };
  let k = 1;
  while (place() && k > 0.62) {
    k = Math.round((k - 0.12) * 100) / 100;
    fr.style.setProperty("--tdy-k", String(k));
  }
}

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
  const [ja, setJa] = useState(showJa);
  /* the grammar card before panel 1 (clay grammar comics) */
  const [intro, setIntro] = useState(!!episode.intro);
  /* the grammar card can have more than one page (intro.more) */
  const pages = episode.intro ? [episode.intro, ...(episode.intro.more ?? [])] : [];
  const [ip, setIp] = useState(0);
  const page = pages[Math.min(ip, pages.length - 1)];
  const part = ip === 0 ? "intro" : "intro" + ip;
  const [, setVoiceTick] = useState(0);
  /* which bubble 🔊 is on right now (−1 = not reading), and the clay talking frame */
  const [saying, setSaying] = useState(-1);
  const [talk, setTalk] = useState(false);
  /* does this panel have a rendered open-mouth frame? (checked once per panel; no flip if it is missing) */
  const [hasTalkFrame, setHasTalkFrame] = useState(false);
  const dlg = useRef<HTMLDivElement | null>(null),
    nextBtn = useRef<HTMLButtonElement | null>(null);
  const cancelSay = useRef<(() => void) | null>(null);
  const timer = useRef<number>(0);
  const panel = episode.panels[i]!;
  const last = i === N - 1;
  const still = calm();
  /* a moving panel whose clip failed to load shows its still (remembered per panel while the reader is open) */
  const [motionFailed, setMotionFailed] = useState<string[]>([]);
  const moving = !!panel.motion && !still && !saveData() && !motionFailed.includes(panel.id);

  /** stop reading: the clip, the hold timer, the lit bubble and the talking loop */
  const hush = useCallback(() => {
    if (cancelSay.current) {
      cancelSay.current();
      cancelSay.current = null;
    }
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = 0;
    }
    setSaying(-1);
    setTalk(false);
  }, []);
  const go = useCallback(
    (n: number) => {
      hush();
      setIntro(false);
      setI(Math.max(0, Math.min(N - 1, n)));
    },
    [N, hush],
  );
  const close = useCallback(() => {
    hush();
    onClose();
  }, [onClose, hush]);

  /* the voice pack index, so 🔊 knows which lines have a clip */
  useEffect(() => {
    void loadVoiceIndex().then(() => setVoiceTick((v) => v + 1));
  }, []);

  /* keep BOTH neighbours ready. Only the next one was pre-loaded, so pressing ◀ always waited for a fresh
     download — which is when the medallion appeared on its own over an empty frame. */
  useEffect(() => {
    [i - 1, i + 1].forEach((n) => {
      if (n < 0 || n >= N) return;
      const im = new Image();
      im.src = stillUrl(episode.id, episode.panels[n]?.id ?? n, lite);
    });
  }, [lite, i, N, episode.id]);

  /* Has THIS panel's picture arrived? The medallion is a 10 KB PNG that is always already cached, while the panel
     is a fresh 40 KB WebP, so the badge used to paint first and hang in the empty frame for a moment. It now waits
     for the picture. (The talking frame is not part of the key, so the badge does not blink during the 2-frame
     loop.) */
  const stillKey = panel.id + (lite ? "-l" : "");
  const [loadedKey, setLoadedKey] = useState("");
  const picReady = loadedKey === stillKey;

  /* is there a talking frame for this panel? load it quietly; only then may the reader flip to it */
  useEffect(() => {
    setHasTalkFrame(false);
    if (still) return;
    let live = true;
    const im = new Image();
    im.onload = () => {
      if (live) setHasTalkFrame(true);
    };
    im.src = stillUrl(episode.id, episode.panels[i]?.id ?? i, lite, true);
    return () => {
      live = false;
      im.onload = null;
    };
  }, [episode.id, i, lite, still]);

  /* the 2-frame clay loop runs only while a line is being read */
  useEffect(() => {
    if (saying < 0 || !hasTalkFrame || still) {
      setTalk(false);
      return;
    }
    const id = window.setInterval(() => setTalk((t) => !t), TALK_MS);
    return () => {
      clearInterval(id);
      setTalk(false);
    };
  }, [saying, hasTalkFrame, still]);

  /* stop reading when the panel changes or the reader closes */
  useEffect(() => () => hush(), [hush]);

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
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        /* a slider on the card (TimeSlider) moves with ← → itself */
        if (e.target instanceof HTMLInputElement && e.target.type === "range") return;
        e.preventDefault();
        hush();
        setI((n) => Math.max(0, Math.min(N - 1, n + (e.key === "ArrowRight" ? 1 : -1))));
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
  }, [N, close, hush]);

  /* 📱 Dec 11 2026 (Renjith: "texts were hidden when I turned the phone horizontally"). Sideways on a phone the
     panel is short, so a bubble placed near the top (y is its BOTTOM edge) grew up past the frame and was cut off by
     the frame's rounded clip. After every layout we now measure each bubble and nudge it back inside the frame
     (the CSS `translate` property, so it never fights the pop/breathe animations, which use `transform`). If a
     bubble is simply bigger than the frame, the bubble text shrinks a step (--tdy-k) and we measure again. */
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [fitTick, setFitTick] = useState(0);
  useEffect(() => {
    const on = () => setFitTick((t) => t + 1);
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    let ro: ResizeObserver | null = null;
    try {
      ro = new ResizeObserver(on);
      if (frameRef.current) ro.observe(frameRef.current);
    } catch {
      /* old browsers: resize/orientationchange still cover it */
    }
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("orientationchange", on);
      ro?.disconnect();
    };
  }, []);
  useLayoutEffect(() => {
    const fr = frameRef.current;
    if (!fr) return;
    fitBubbles(fr);
  }, [fitTick, i, ja, picReady, intro, lite]);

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

  /* 🔊 read the whole panel: every bubble in turn, spoken where there is a clip, held where there is not.
     The panel is worth reading as long as it has any text at all — that is what makes it feel like the strip reader. */
  const canRead = panel.lines.length > 0;
  const reading = saying >= 0;
  const read = () => {
    if (reading) {
      hush();
      return;
    }
    hush();
    if (intro && page) {
      /* the grammar card: each English line, then its Japanese partner (Japanese voice) */
      const it = page;
      const seq: string[] = [];
      it.en.forEach((t, k) => {
        seq.push(t);
        if (it.ja[k]) seq.push(jaKey(episode.id, part, k));
      });
      let m = 0;
      const next = () => {
        if (m >= seq.length) {
          cancelSay.current = null;
          setSaying(-1);
          return;
        }
        const t = seq[m++]!;
        setSaying(0);
        if (vpHas(t)) cancelSay.current = sayPackOnly(t, () => { timer.current = window.setTimeout(next, 260); });
        else timer.current = window.setTimeout(next, 300);
      };
      next();
      return;
    }
    const lines = panel.lines;
    let n = 0;
    const step = () => {
      if (n >= lines.length) {
        cancelSay.current = null;
        setSaying(-1);
        return;
      }
      const at = n++;
      const l = lines[at]!;
      setSaying(at);
      /* with あ on, the Japanese line follows in the Japanese voice (when it has been recorded) */
      const jk = jaKey(episode.id, panel.id, at);
      const afterEn = () => {
        cancelSay.current = null;
        if (ja && vpHas(jk)) {
          cancelSay.current = sayPackOnly(jk, () => {
            cancelSay.current = null;
            timer.current = window.setTimeout(step, 260);
          });
          return;
        }
        /* a short clay beat between speakers, so two bubbles never run together */
        timer.current = window.setTimeout(step, 260);
      };
      if (playable(l)) {
        cancelSay.current = sayPackOnly(l.en, afterEn);
      } else if (ja && vpHas(jk)) {
        timer.current = window.setTimeout(afterEn, hold(l));
      } else {
        timer.current = window.setTimeout(step, hold(l));
      }
    };
    step();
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
                className={"u-btn tdy-read" + (reading ? " is-reading" : "")}
                onClick={read}
                aria-pressed={reading}
                aria-label={reading ? "Stop reading" : "Read this panel aloud"}
                title={reading ? "Stop · とめる" : "Read this panel aloud · 読んでもらう"}
              >
                {reading ? "■" : "🔊"}
              </button>
            )}
            <button
              type="button"
              className={"u-btn tdy-jab" + (ja ? " is-on" : "")}
              onClick={() => {
                const v = !ja;
                store.set("tdy.ja", v ? "1" : "0");
                setJa(v);
              }}
              aria-pressed={ja}
              aria-label="Show Japanese"
              title={ja ? "Japanese ON · 日本語 オン" : "Show Japanese · 日本語を 見る"}
            >
              あ
            </button>
            {episode.intro && !intro && (
              <button
                type="button"
                className="u-btn tdy-gram"
                onClick={() => {
                  hush();
                  setIp(0);
                  setIntro(true);
                }}
                aria-label="Show the grammar point again"
                title="Grammar point · 文法ポイント"
              >
                💡
              </button>
            )}
            <button
              type="button"
              className={"u-btn tdy-lite" + (lite ? " is-on" : "")}
              onClick={toggleLite}
              aria-pressed={lite}
              aria-label="Light mode (smaller pictures)"
              title={
                lite
                  ? "Light mode ON — smaller pictures · 軽いモード オン"
                  : "Light mode off — full-size pictures · 軽いモード オフ"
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
          className={"tdy-stage" + (panel.photo ? " is-photo" : "")}
          onPointerDown={onDown}
          onPointerUp={onUp}
        >
          <div className="tdy-frame" ref={frameRef}>
            {/* the picture and the medallion drift together, so the badge never slides off Tsunagi's chest */}
            <div className={"tdy-plate" + (i % 2 ? " alt" : "")} key={panel.id}>
              <img
                className="tdy-still"
                src={stillUrl(episode.id, panel.id, lite, talk && hasTalkFrame)}
                alt=""
                draggable={false}
                onLoad={() => setLoadedKey(stillKey)}
                onError={() => setLoadedKey(stillKey)}
                /* a picture already in the cache can be complete before React hears onLoad */
                ref={(el) => {
                  if (el && el.complete && el.naturalWidth > 0) setLoadedKey(stillKey);
                }}
              />
              {moving && picReady && !intro && (
                <video
                  key={"m-" + panel.id}
                  className="tdy-still tdy-motion"
                  src={motionUrl(episode.id, panel.id)}
                  poster={stillUrl(episode.id, panel.id, lite)}
                  /* iPad Safari plays a clip by itself only when it is muted and inline */
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  aria-hidden="true"
                  tabIndex={-1}
                  ref={(v) => {
                    if (!v) return;
                    v.muted = true;
                    v.defaultMuted = true;
                    void v.play()?.catch(() => {
                      /* autoplay refused: the poster (the still) stays */
                    });
                  }}
                  onError={() => setMotionFailed((f) => [...f, panel.id])}
                />
              )}
              {panel.badge && picReady && (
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
            </div>
            {/* 🍡 Dec 11 2026: the clay mochi hops until this panel's picture has arrived (slow school Wi-Fi) */}
            {!picReady && !intro && (
              <div className="tdy-load">
                <CuteLoader small emoji="🎬" label="Loading the panel…" ja="パネルを よみこみ中…" />
              </div>
            )}
            {picReady &&
              !intro &&
              panel.lines.map((l, n) => (
              <div
                key={panel.id + n}
                className={
                  "tdy-bub tdy-" + l.who + " tdy-tail-" + l.tail + (n === saying ? " is-saying" : "")
                }
                /* anchor "b" measures y from the TOP of the bubble's BOTTOM edge instead, so a bubble low in the
                   frame cannot be cut off when the Japanese line makes it taller (panel 6's captions). */
                style={{
                  left: l.x + "%",
                  ...(l.anchor === "b" ? { bottom: 100 - l.y + "%" } : { top: l.y + "%" }),
                  width: l.w + "%",
                  animationDelay: n * 180 + "ms",
                  ...(l.tx != null ? ({ "--tdy-tx": `calc(${l.tx}% - 10px)` } as React.CSSProperties) : {}),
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
            {intro && page && (
              <div className={"tdy-intro" + (reading ? " is-saying" : "")} role="note" aria-label="Grammar point">
                <button
                  type="button"
                  className="tdy-iclose"
                  onClick={() => {
                    hush();
                    setIntro(false);
                  }}
                  aria-label="Close the grammar card"
                  title="Close · とじる"
                >
                  ✕
                </button>
                <p className="tdy-ipoint">
                  💡 {page.point}
                  {pages.length > 1 && <span className="tdy-ipage"> {ip + 1}/{pages.length}</span>}
                </p>
                <ul>
                  {page.en.map((t, k) => (
                    <li key={k}>
                      <span lang="en">{t}</span>
                      {page.ja[k] && (
                        <span lang="ja" className="tdy-ija">
                          {page.ja[k]}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                {page.table && (
                  /* Dec 2026: a ○× truth table ("The Empty Plate"); shown, not read aloud */
                  <figure className="tdy-itable">
                    <table>
                      <thead>
                        <tr>
                          {page.table.head.map((h, k) => (
                            <th key={k} scope="col">
                              <span lang="en">{h.en}</span>
                              {h.ja && h.ja !== h.en && (
                                <span lang="ja" className="tdy-ija">
                                  {h.ja}
                                </span>
                              )}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {page.table.rows.map((r, k) => (
                          <tr key={k}>
                            {r.map((c, m) =>
                              /* a word table ("A Cup of the Sea?", Dec 12 2026): the first cell names the row */
                              page.table!.rowHead && m === 0 ? (
                                <th key={m} scope="row" lang="en">
                                  {c}
                                </th>
                              ) : (
                                <td key={m} className={c === "○" ? "is-yes" : c === "×" ? "is-no" : "is-text"}>
                                  {c}
                                </td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {page.table.note && (
                      <figcaption>
                        <span lang="en">{page.table.note.en}</span>
                        <span lang="ja" className="tdy-ija">
                          {page.table.note.ja}
                        </span>
                      </figcaption>
                    )}
                  </figure>
                )}
                {page.timeline && (
                  /* Dec 14 2026: time words on a timeline with a slider ("Who Ate the Cake?" page 5) */
                  <TimeSlider key={part} stops={page.timeline} jaKeyOf={(n) => jaKey(episode.id, part + " tl", n)} />
                )}
                {ip < pages.length - 1 ? (
                  <button
                    type="button"
                    className="u-btn u-main tdy-istart"
                    onClick={() => {
                      hush();
                      setIp(ip + 1);
                    }}
                  >
                    Next ▶ · つぎへ
                  </button>
                ) : (
                  <button type="button" className="u-btn u-main tdy-istart" onClick={() => go(0)}>
                    Start the comic ▶ · はじめる
                  </button>
                )}
              </div>
            )}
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
.tdy-tools{ display:flex; gap:.35rem; }
/* The reader's own panel is always cream, light skin or dark. The three tool buttons used to inherit the app skin,
   so on the dark skin the ✕ was dark ink on a dark button and simply could not be seen. They now carry their own
   colours. (Nov 2026) */
.tdy-tools .u-btn{ min-width:44px; min-height:44px; padding:.2rem .6rem; font-size:1.15rem; line-height:1;
  color:#2A2440!important; background:#FFFDF8!important; border:1px solid rgba(90,70,40,.22)!important;
  box-shadow:0 3px 6px -3px rgba(40,30,20,.35), inset 0 1px 0 rgba(255,255,255,.9)!important; }
.tdy-tools .u-btn:hover{ background:#FFF6E6!important; }
.tdy-tools .u-btn:focus-visible{ outline:3px solid #7A5CCF; outline-offset:2px; }
/* ✕ is drawn rather than typed, so no font or skin can hide it */
.tdy-x{ font-size:0!important; }
.tdy-x::before, .tdy-x::after{ content:""; position:absolute; left:50%; top:50%; width:17px; height:2.6px; border-radius:2px;
  background:#2A2440; }
.tdy-x::before{ transform:translate(-50%,-50%) rotate(45deg); } .tdy-x::after{ transform:translate(-50%,-50%) rotate(-45deg); }
.tdy-x{ position:relative; }
/* the two buttons that have an on/off state say so (scoped past the :hover rule above, which also carries !important) */
.tdy-tools .u-btn.is-reading, .tdy-tools .u-btn.is-on,
.tdy-tools .tdy-jab{ font-weight:800; }
.tdy-tools .u-btn.is-reading:hover, .tdy-tools .u-btn.is-on:hover{
  background:#7A5CCF!important; color:#fff!important; border-color:#5B41A8!important;
  box-shadow:inset 0 2px 5px rgba(0,0,0,.28)!important; }
.tdy-stage{ position:relative; display:grid; place-items:center; touch-action:pan-y; }
.tdy-frame{ position:relative; width:min(100%, calc((100vh - 170px) * 1.6)); width:min(100%, calc((100dvh - 170px) * 1.6)); aspect-ratio:16/10; border-radius:16px; overflow:hidden; background:#A9C9EE;
  box-shadow:inset 0 0 0 2px rgba(90,70,40,.15), 0 10px 24px -14px rgba(60,40,20,.6); }
/* the picture + the medallion: one wrapper, one slow drifting push-in, so they can never come apart.
   It starts already scaled past 1, so no edge of the panel is ever uncovered. */
.tdy-plate{ position:absolute; inset:0; transform-origin:52% 56%; will-change:transform;
  animation:tdyDrift 30s ease-in-out infinite alternate; }
.tdy-plate.alt{ transform-origin:46% 48%; animation-name:tdyDriftB; }
@keyframes tdyDrift{ from{ transform:scale(1.04) translate(-.5%, .35%); } to{ transform:scale(1.085) translate(.7%, -.45%); } }
@keyframes tdyDriftB{ from{ transform:scale(1.075) translate(.6%, -.3%); } to{ transform:scale(1.035) translate(-.6%, .4%); } }
.tdy-still{ position:absolute; inset:0; width:100%; height:100%; display:block; object-fit:cover; animation:tdyIn 260ms ease both; }
/* a moving panel's loop lies exactly over its still (same size, same crop), so the bubbles still point at the speakers */
.tdy-motion{ pointer-events:none; background:transparent; animation:none; }
/* the approved medallion, laid exactly over the rendered plain disc on Tsunagi's chest */
.tdy-badge{ position:absolute; z-index:1; height:auto; transform:translate(-50%, -50%); pointer-events:none; animation:tdyIn 260ms ease both; }
/* panel 6 is a printed photo lying on the clay table */
.tdy-stage.is-photo{ background:radial-gradient(ellipse at 50% 40%, #CDB08A, #A9875E); border-radius:16px; padding:clamp(10px, 3vw, 28px); }
.tdy-stage.is-photo .tdy-frame{ width:min(92%, calc((100vh - 220px) * 1.6)); border:clamp(8px, 1.6vw, 16px) solid #FBF8F1; border-bottom-width:clamp(18px, 3.5vw, 40px); border-radius:4px; transform:rotate(-2.2deg);
  box-shadow:0 18px 30px -12px rgba(40,25,10,.55); }
/* speech bubbles: soft clay pills, readable on any panel */
.tdy-bub{ position:absolute; z-index:2; box-sizing:border-box; padding:.45em .7em .5em; border-radius:16px; --tdy-bg:#FFFDF8; background:var(--tdy-bg); color:#231F3A;
  box-shadow:0 6px 12px -6px rgba(40,30,20,.45), inset 0 -3px 6px rgba(120,100,70,.10); font:800 calc(clamp(.78rem, 1.9vw, 1.12rem) * var(--tdy-k, 1))/1.22 var(--u-display, "Fredoka", system-ui);
  transition:transform 180ms var(--ua-smooth, ease), box-shadow 180ms ease; animation:tdyPop 320ms cubic-bezier(.34,1.56,.64,1) both; }
.tdy-who{ display:block; font-size:.66em; font-weight:700; letter-spacing:.02em; opacity:.6; text-transform:uppercase; }
.tdy-ja{ display:block; margin-top:.15em; font-weight:600; font-size:.78em; opacity:.8; }
.tdy-pon{ --tdy-bg:#FFF1E2; } .tdy-kyu{ --tdy-bg:#EEF8EE; }
.tdy-gama{ --tdy-bg:#EAF5E3; } .tdy-hoot{ --tdy-bg:#F5ECE0; } .tdy-kitsune{ --tdy-bg:#FFEBDD; } .tdy-usagi{ --tdy-bg:#FFF0F5; } .tdy-kame{ --tdy-bg:#ECEFF2; } .tdy-shiba{ --tdy-bg:#FFF6E3; }
.tdy-caption{ --tdy-bg:#FFE58A; text-align:center; border-radius:10px; transform:rotate(-2deg); }
/* The tail used to be a 14px square rotated 45° and pulled 6px past the edge — which left more than half of it
   INSIDE the bubble, sitting on the first letter ("Hello", "Really", the I of "It's"). It is now a proper
   triangle built from borders, entirely outside the bubble, so it can never touch the text. */
.tdy-bub::after{ content:""; position:absolute; width:0; height:0; border:10px solid transparent; }
.tdy-tail-b::after{ left:var(--tdy-tx, 20px); top:100%; border-top-color:var(--tdy-bg); border-bottom-width:0; }
.tdy-tail-l::after{ right:100%; top:14px; border-right-color:var(--tdy-bg); border-left-width:0; }
.tdy-tail-r::after{ left:100%; top:14px; border-left-color:var(--tdy-bg); border-right-width:0; }
.tdy-tail-n::after{ display:none; }
/* 💭 a thought bubble (Dec 11 2026, Tsunagi's "Your park?!"): rounder, italic, and two little clay dots instead of a tail */
.tdy-tail-t{ border-radius:26px; font-style:italic; }
.tdy-tail-t::after{ left:var(--tdy-tx, 20px); top:calc(100% + 3px); width:13px; height:13px; border:0; border-radius:50%;
  background:var(--tdy-bg); box-shadow:0 3px 5px -3px rgba(40,30,20,.5); }
.tdy-tail-t::before{ content:""; position:absolute; left:calc(var(--tdy-tx, 20px) + 9px); top:calc(100% + 18px); width:7px; height:7px;
  border-radius:50%; background:var(--tdy-bg); box-shadow:0 3px 5px -3px rgba(40,30,20,.5); }
/* 🍡 the loading mochi over a panel whose picture has not arrived yet */
.tdy-load{ position:absolute; inset:0; z-index:3; display:grid; place-items:center; background:rgba(247,240,230,.6); color:#2A2440; }
.tdy-load .cl-wrap{ min-height:0; padding:.4rem; }
/* 💡 the grammar card before panel 1 (clay grammar comics, Dec 2026) */
.tdy-intro{ position:absolute; inset:5% 7%; z-index:4; overflow:auto; display:flex; flex-direction:column; gap:.4em; padding:1em 1.3em; border-radius:18px;
  background:rgba(255,251,242,.96); color:#2A2440; box-shadow:0 14px 30px -12px rgba(40,25,10,.6); font:600 clamp(.85rem, 2vw, 1.2rem)/1.35 var(--u-display, "Fredoka", system-ui);
  animation:tdyPop 320ms cubic-bezier(.34,1.56,.64,1) both; }
.tdy-intro.is-saying{ outline:3px solid #7A5CCF; outline-offset:2px; }
.tdy-iclose{ position:absolute; top:.5em; right:.5em; width:2.2em; height:2.2em; border-radius:50%; border:0; cursor:pointer;
  background:#EFE4D2; color:#5A3A1A; font:800 1em/1 system-ui; display:grid; place-items:center; }
.tdy-iclose:hover{ background:#E4D3B8; }
.tdy-iclose:focus-visible{ outline:3px solid #7A5CCF; outline-offset:2px; }
.tdy-ipoint{ margin:0 2.4em 0 0; font-weight:800; font-size:1.15em; color:#7A3E12; }
.tdy-ipage{ font-size:.75em; opacity:.6; }
.tdy-intro ul{ margin:0; padding-left:1.1em; display:grid; gap:.45em; }
.tdy-ija{ display:block; font-weight:500; font-size:.9em; opacity:.8; }
.tdy-istart{ align-self:center; margin-top:auto; }
/* the ○× truth table on a card page (Dec 2026): fits a phone (390 px) without sideways scrolling */
.tdy-itable{ margin:0; display:grid; gap:.3em; }
.tdy-itable table{ width:100%; table-layout:fixed; border-collapse:collapse; font-size:.85em; text-align:center; }
.tdy-itable th, .tdy-itable td{ border:2px solid #E4D3B8; padding:.15em .1em; overflow-wrap:anywhere; }
.tdy-itable th{ background:#F6EAD6; font-weight:800; line-height:1.15; }
.tdy-itable th .tdy-ija{ font-size:.8em; }
.tdy-itable td{ font-weight:800; font-size:1.15em; }
.tdy-itable td.is-yes{ color:#1F7A4D; background:#EAF6EE; }
.tdy-itable td.is-no{ color:#B23A3A; }
/* a word table: the row's word on the left, a short phrase ("the sea") in a cell (Dec 12 2026) */
.tdy-itable tbody th{ background:#FBF3E6; font-size:1em; }
.tdy-itable td.is-text{ font-size:.95em; font-weight:700; }
.tdy-itable figcaption{ font-size:.85em; }
/* the timeline slider on a card page (Dec 14 2026): word above, sentence and tense below */
.tdy-tl{ margin:0; display:grid; gap:.25em; padding:.5em .6em; border:2px solid #E4D3B8; border-radius:14px; background:#FFFDF8; }
.tdy-tl-word{ margin:0; display:flex; flex-wrap:wrap; align-items:baseline; gap:.2em .5em; }
.tdy-tl-word b{ font-size:1.35em; color:#231F3A; }
.tdy-tl-chip{ color:#fff; font-weight:800; font-size:.78em; padding:.1em .55em; border-radius:999px; }
.tdy-tl svg{ width:100%; height:auto; display:block; }
.tdy-tl-axis{ font-size:9px; fill:#8A7A66; }
.tdy-tl-now{ font-size:10px; font-weight:800; fill:#D2463B; }
.tdy-tl-cam{ font-size:14px; }
.tdy-tl-range{ width:100%; margin:.1em 0; min-height:28px; cursor:pointer; }
.tdy-tl-out{ display:grid; gap:.15em; }
.tdy-tl-out p{ margin:0; }
.tdy-tl-sent{ font-weight:800; font-size:1.1em; }
.tdy-tl-say{ margin-left:.4em; border:0; background:#F6EAD6; border-radius:999px; padding:.05em .45em; cursor:pointer; font-size:1em; }
.tdy-tl-why{ font-size:.85em; opacity:.8; }
.tdy-tl-tense-w{ background:transparent; font-weight:900; border-bottom:3px solid; padding:0 .05em; }
.tdy-tl-time-w{ text-decoration-thickness:2px; text-underline-offset:3px; text-decoration-style:wavy; }
/* the bubble 🔊 is reading: lifted, outlined and gently breathing, so a child can follow the line */
.tdy-bub.is-saying{ z-index:3; outline:3px solid #7A5CCF; outline-offset:2px;
  box-shadow:0 12px 22px -8px rgba(40,30,20,.5), inset 0 -3px 6px rgba(120,100,70,.10);
  animation:tdyPop 320ms cubic-bezier(.34,1.56,.64,1) both, tdySay 900ms ease-in-out 320ms infinite; }
/* the caption keeps its clay tilt while it breathes */
.tdy-caption.is-saying{ animation:tdyPop 320ms cubic-bezier(.34,1.56,.64,1) both, tdySayCap 900ms ease-in-out 320ms infinite; }
@keyframes tdySayCap{ 0%,100%{ transform:rotate(-2deg) scale(1.045); } 50%{ transform:rotate(-2deg) scale(1.075); } }
.tdy-foot{ display:flex; align-items:center; justify-content:space-between; gap:.5rem; }
/* Same story as the tool buttons: the reader's panel is always cream, so the footer's plain buttons (◀ and
   ↻ Replay) must not take their ink from the app skin — on the dark skin ↻ Replay was dark on dark and could not
   be read. .u-main (▶ and Close) is the app's own primary button and already reads on both skins, so it is left
   exactly as it is. (Nov 2026) */
.tdy-foot .u-btn{ min-width:48px; min-height:44px; }
.tdy-foot .u-btn:not(.u-main){ color:#2A2440!important; background:#FFFDF8!important;
  border:1px solid rgba(90,70,40,.22)!important;
  box-shadow:0 3px 6px -3px rgba(40,30,20,.35), inset 0 1px 0 rgba(255,255,255,.9)!important; }
.tdy-foot .u-btn:not(.u-main):hover:not(:disabled){ background:#FFF6E6!important; }
.tdy-foot .u-btn:not(.u-main):disabled{ opacity:.45; }
.tdy-foot .u-btn:not(.u-main):focus-visible{ outline:3px solid #7A5CCF; outline-offset:2px; }
.tdy-dots{ display:flex; gap:.4rem; }
.tdy-dot{ width:14px; height:14px; padding:0!important; min-height:0; border-radius:50%; border:0; background:#CBB99C; box-shadow:inset 0 2px 3px rgba(0,0,0,.18); cursor:pointer; }
.tdy-dot.on{ background:#7A5CCF; transform:scale(1.2); }
.tdy-end{ display:flex; gap:.4rem; }
.tdy-sr{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
@keyframes tdyFade{ from{ opacity:0; } } @keyframes tdyIn{ from{ opacity:0; } } @keyframes tdyPop{ from{ opacity:0; transform:translateY(6px) scale(.92); } }
@keyframes tdySay{ 0%,100%{ transform:scale(1.045); } 50%{ transform:scale(1.075); } }
@media (max-width:600px){ .tdy{ padding:.45rem; border-radius:18px; } .tdy-bub{ font-size:calc(.72rem * var(--tdy-k, 1)); padding:.35em .55em; } .tdy-dot{ width:12px; height:12px; } }
/* 📱 Dec 14 2026: on the last panel ↻ Replay + Close sit where ▶ was, and on a 390px phone ◀ + ten dots + both
   buttons were wider than the screen, so the whole reader (bubbles, panel, title row) slid off the right edge. The
   dots may now shrink and wrap into two rows, and the end buttons get a tighter fit. */
@media (max-width:600px){
  .tdy-foot{ min-width:0; gap:.35rem; }
  .tdy-dots{ flex:1 1 0; min-width:0; flex-wrap:wrap; justify-content:center; gap:.3rem; }
  .tdy-end{ flex:none; gap:.3rem; }
  /* last panel: two even rows of five instead of nine and a lonely one */
  .tdy-foot:has(.tdy-end) .tdy-dots{ display:grid; grid-template-columns:repeat(5, 12px); gap:.3rem; flex:none; }
  .tdy-end .u-btn{ padding:.2rem .55rem; font-size:.85rem; white-space:nowrap; }
}
/* the smallest phones (320–360px, iPhone SE 1st gen): the title row's five tool buttons were wider than the reader */
@media (max-width:360px){
  .tdy-head{ min-width:0; gap:.3rem; }
  .tdy-head h2{ min-width:0; overflow-wrap:anywhere; }
  .tdy-tools{ gap:.2rem; flex:none; }
  .tdy-tools .u-btn{ min-width:38px; min-height:40px; padding:.15rem .35rem; font-size:1rem; }
  .tdy-foot .u-btn{ min-width:40px; }
}
/* 📱 Dec 11 2026: a phone turned sideways. The page is only ~360–430px tall, so the title row and the ◀ ● ▶ row used
   to squeeze the panel down to ~350px wide while the bubbles kept their full size, and the top bubbles were cut off.
   Sideways, the buttons move into a slim column on the right, the panel gets the whole height, and the bubble text is
   sized from the panel's own width (container units), so it always fits; fitBubbles() then keeps each bubble inside. */
@media (orientation: landscape) and (max-height: 520px){
  .tdy-back{ padding:max(4px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-right)) max(4px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left)); }
  .tdy{ width:100%; height:100%; box-sizing:border-box; display:grid; grid-template-columns:minmax(0, 1fr) auto;
    grid-template-rows:auto minmax(0, 1fr) auto; grid-template-areas:"stage head" "stage gap" "stage foot"; gap:.35rem .5rem; padding:.4rem; border-radius:14px; }
  .tdy-head{ grid-area:head; flex-direction:column; align-items:stretch; }
  .tdy-head h2{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
  .tdy-tools{ display:grid; grid-template-columns:repeat(2, 42px); gap:.3rem; }
  .tdy-tools .u-btn{ min-width:42px; min-height:40px; padding:.15rem; font-size:1rem; }
  .tdy-stage{ grid-area:stage; min-height:0; height:100%; }
  .tdy-frame{ container-type:inline-size; max-height:100%; border-radius:12px;
    width:min(100%, calc((100vh - 26px) * 1.6)); width:min(100%, calc((100dvh - 26px) * 1.6)); }
  .tdy-stage.is-photo .tdy-frame{ width:min(92%, calc((100dvh - 80px) * 1.6)); }
  .tdy-bub{ padding:.3em .5em .35em; border-radius:12px; font-size:calc(.68rem * var(--tdy-k, 1));
    font-size:calc(clamp(10px, 2.15cqw, 15px) * var(--tdy-k, 1)); }
  .tdy-ja{ font-size:.82em; }
  .tdy-intro{ inset:3% 4%; padding:.6em .9em; gap:.3em; font-size:clamp(11px, 2.3cqw, 15px); }
  .tdy-foot{ grid-area:foot; display:grid; grid-template-columns:auto auto; grid-template-areas:"dots dots" "prev next"; gap:.35rem; justify-content:center; }
  .tdy-foot > .u-btn:first-child{ grid-area:prev; }
  .tdy-foot > :last-child{ grid-area:next; }
  .tdy-foot .u-btn{ min-width:42px; min-height:40px; padding:.15rem .4rem; }
  .tdy-dots{ grid-area:dots; display:grid; grid-template-columns:repeat(5, 12px); gap:.35rem; justify-content:center; }
  .tdy-dot{ width:11px; height:11px; }
  .tdy-end{ flex-direction:column; gap:.3rem; }
  .tdy-end .u-btn{ font-size:.85rem; }
}
@media (prefers-reduced-motion: reduce){ .tdy-back, .tdy-bub, .tdy-bub.is-saying, .tdy-still, .tdy-badge, .tdy-plate{ animation:none; } .tdy-plate{ transform:none; } }
`;
(function start() {
  if (typeof document === "undefined" || document.getElementById("ua-tdy-css")) return;
  const st = document.createElement("style");
  st.id = "ua-tdy-css";
  st.textContent = TDY_CSS;
  document.head.appendChild(st);
})();
