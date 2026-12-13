/* 🕰️ Time words on a timeline, with a slider (Dec 14 2026, "Who Ate the Cake?" card page 5).
   Renjith: "a small slider, when moved, changes the adverbials along with the way and tenses, above and below the
   slider". Above the slider: the time word and its period drawn on the timeline, with NOW and the comic's camera
   (📷 goes back to the period for a finished time, stays at NOW for a time that reaches now). Below: the sentence,
   its tense, and the Japanese. 🔊 plays the sentence (American voice pack, then the Japanese line).
   The reader turns panels with ← → and swipes, so the slider keeps its own keys and drags. */
import { useEffect, useRef, useState } from "react";
import { sayPackOnly } from "../../lib/speech";
import { TL_NOW, type TimeStop } from "../../data/tsunagiDays";

const GROUP = {
  A: { en: "A · finished", ja: "終わった 時", col: "#1F7A6B" },
  B: { en: "B · reaches now", ja: "いまに 届く", col: "#5B47B8" },
  C: { en: "C", ja: "", col: "#A8650F" },
} as const;

/** an open C period crosses NOW (still going: present perfect); a closed one has ended (simple past) */
export const isOpen = (s: TimeStop) => s.from < TL_NOW && s.to > TL_NOW;
/** the camera (the reference time R): back at the period, or at NOW */
export const cameraAtNow = (s: TimeStop) => s.group === "B" || (s.group === "C" && isOpen(s));
export const tenseOf = (s: TimeStop) =>
  s.r != null
    ? { en: "past perfect", ja: "過去完了" }
    : cameraAtNow(s)
      ? { en: "present perfect", ja: "現在完了" }
      : { en: "simple past", ja: "過去形" };

/** the sentence in pieces: have / has / had and the verb form are the tense ("tense"), the time word is underlined
    ("time"); everything else is plain */
export function markSentence(s: TimeStop): { t: string; k: "" | "tense" | "time" }[] {
  const times = s.word.split("/").map((w) => w.trim()).filter(Boolean);
  const out: { t: string; k: "" | "tense" | "time" }[] = [];
  let rest = s.en;
  const verbRe = new RegExp(`\\b(have|has|had)\\b|\\b${s.verb}\\b` + times.map((w) => `|${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).join(""), "i");
  let used = false;
  while (rest) {
    const m = verbRe.exec(rest);
    if (!m) {
      out.push({ t: rest, k: "" });
      break;
    }
    if (m.index) out.push({ t: rest.slice(0, m.index), k: "" });
    const w = m[0];
    const isTime = times.some((x) => x.toLowerCase() === w.toLowerCase());
    /* the verb form is marked once (the first time it appears) */
    const isVerb = !isTime && w.toLowerCase() === s.verb.toLowerCase();
    out.push({ t: w, k: isTime ? "time" : isVerb && used ? "" : "tense" });
    if (isVerb) used = true;
    rest = rest.slice(m.index + w.length);
  }
  return out;
}

const W = 320;
const X = (v: number) => 12 + (v / 100) * (W - 24);

export function TimeSlider({ stops, jaKeyOf }: { stops: TimeStop[]; jaKeyOf: (n: number) => string }) {
  const [n, setN] = useState(0);
  const s = stops[Math.min(n, stops.length - 1)]!;
  const g = GROUP[s.group];
  const t = tenseOf(s);
  const cancel = useRef<(() => void) | null>(null);
  const stop = () => {
    cancel.current?.();
    cancel.current = null;
  };
  useEffect(() => stop, []);
  useEffect(() => stop(), [n]);
  const play = () => {
    stop();
    cancel.current = sayPackOnly(s.en, () => {
      cancel.current = sayPackOnly(jaKeyOf(n), () => {
        cancel.current = null;
      });
    });
  };
  const x1 = X(s.from),
    x2 = X(s.to),
    now = X(TL_NOW),
    camX = s.r != null ? X(s.r) : cameraAtNow(s) ? now : (x1 + x2) / 2;
  const keep = (e: React.SyntheticEvent) => e.stopPropagation();
  return (
    <figure className="tdy-tl" data-group={s.group}>
      <p className="tdy-tl-word">
        <b lang="en">{s.word}</b>
        <span lang="ja" className="tdy-ija">
          {s.wordJa}
        </span>
        <span className="tdy-tl-chip" style={{ background: g.col }}>
          {g.en}
          {s.group === "C" ? (isOpen(s) ? " · still going · まだ 続く" : " · already over · もう 終わり") : <span lang="ja"> · {g.ja}</span>}
        </span>
      </p>
      <svg viewBox={`0 4 ${W} 88`} role="img" aria-label={`${s.word}: ${t.en}`}>
        <defs>
          <marker id="tdy-tl-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M1 1L9 5L1 9" fill="none" stroke="context-stroke" strokeWidth="2" />
          </marker>
        </defs>
        {/* the time arrow and NOW */}
        <line x1={6} y1={74} x2={W - 4} y2={74} stroke="#8A7A66" strokeWidth={1.5} markerEnd="url(#tdy-tl-a)" />
        <text x={8} y={88} className="tdy-tl-axis">past · 過去</text>
        <line x1={now} y1={18} x2={now} y2={80} stroke="#D2463B" strokeWidth={2.5} />
        <text x={now} y={13} textAnchor="middle" className="tdy-tl-now">NOW · いま</text>
        {/* the period */}
        {s.group === "B" ? (
          <line x1={x1} y1={56} x2={x2 - 1} y2={56} stroke={g.col} strokeWidth={3.5} markerStart={s.to - s.from > 8 ? "url(#tdy-tl-a)" : undefined} markerEnd="url(#tdy-tl-a)" />
        ) : (
          <g>
            <rect
              x={x1}
              y={48}
              width={Math.max(4, x2 - x1)}
              height={16}
              rx={3}
              fill={g.col}
              fillOpacity={s.group === "C" ? 0.18 : 0.85}
              stroke={g.col}
              strokeWidth={2}
              strokeDasharray={s.group === "C" && isOpen(s) ? "5 3" : undefined}
            />
          </g>
        )}
        {s.r != null && (
          /* past perfect: the past moment the camera stands at (three o'clock), after the event */
          <g>
            <line x1={X(s.r)} y1={44} x2={X(s.r)} y2={70} stroke={g.col} strokeWidth={2} strokeDasharray="3 2" />
            <text x={X(s.r)} y={88} textAnchor="middle" className="tdy-tl-axis">3:00 · 3時</text>
          </g>
        )}
        {/* the camera (the viewpoint) */}
        <line x1={camX} y1={36} x2={camX} y2={46} stroke="#231F3A" strokeWidth={1} strokeDasharray="2 2" />
        <text x={camX} y={33} textAnchor="middle" className="tdy-tl-cam">📷</text>
      </svg>
      <input
        type="range"
        className="tdy-tl-range"
        min={0}
        max={stops.length - 1}
        step={1}
        value={n}
        onChange={(e) => setN(Number(e.target.value))}
        onKeyDown={keep}
        onPointerDown={keep}
        onPointerUp={keep}
        aria-label="Move through the time words · 時の ことばを 動かそう"
        aria-valuetext={s.word}
        style={{ accentColor: g.col }}
      />
      <div className="tdy-tl-out" aria-live="polite">
        <p>
          <span lang="en" className="tdy-tl-sent">
            {markSentence(s).map((p, k) =>
              p.k === "tense" ? (
                <mark key={k} className="tdy-tl-tense-w" style={{ color: g.col, borderColor: g.col }}>
                  {p.t}
                </mark>
              ) : p.k === "time" ? (
                <u key={k} className="tdy-tl-time-w">
                  {p.t}
                </u>
              ) : (
                <span key={k}>{p.t}</span>
              ),
            )}
          </span>
          <button type="button" className="tdy-tl-say" onClick={play} aria-label={"Listen: " + s.en} title="Listen · きく">
            🔊
          </button>
        </p>
        <p className="tdy-tl-tense">
          <b style={{ color: g.col }}>{t.en}</b>
          <span lang="ja"> · {t.ja}</span>
          <span className="tdy-tl-why">
            {s.r != null
              ? " — the camera stands at three o'clock; the eating was before it · カメラは 3時に、食べたのは その前"
              : cameraAtNow(s)
                ? " — the camera stays at NOW · カメラは いまに"
                : " — the camera goes back · カメラは もどる"}
          </span>
        </p>
        <p lang="ja" className="tdy-ija">
          {s.ja}
        </p>
      </div>
    </figure>
  );
}
