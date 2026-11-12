// @ts-nocheck -- game file (like lilyleap.tsx): checked by the Unit Arcade tests and the build; skip strict type rules here
/* 🏮 Tsunagi and the Legend of Ibaraki-dōji — one class, one mission: help Tsunagi out of the forest.
   The rules live in games/ibaraki.ts, the drawings in games/ibarakiart.tsx, the band in games/ibarakimusic.ts
   and the look in ibaraki.css. This file only puts them on the screen.
   The name matters: this file must NOT be called ibaraki.tsx. With a .ts and a .tsx of the same name,
   `import('./ibaraki')` is ambiguous and the bundler picks the .ts, so the game would open with no
   component at all and the app would show "This page didn't load" (12 Nov 2026).

   How it is played (the teacher holds the mouse or the remote):
   1. a student comes to the front and chooses a card,
   2. the student reads the word aloud,
   3. the TEACHER presses ✅ Turn it over. Nothing is ever revealed by choosing.
   Safe → Tsunagi takes one step along the forest path. Ibaraki's one card → he jumps out from the big cedar.
   CEILING(cards × 0.60) safe turns and the gate opens for the whole class.

   The words are the unit's own: ctx.pool from pages/play.tsx, drawn with the app's usual <Pic> (the clay
   vocabulary pictures), so every grade, unit and word group works and new ones need no change here.
   Tsunagi is Renjith's own artwork from public/tsunagi/ (the approved run cycles and poses), used as it is:
   never redrawn, mirrored or stretched. */
import { useEffect, useMemo, useRef, useState } from "react";
import { store } from "../lib/core";
import { say, stopSpeech } from "../lib/speech";
import { sfx } from "../lib/sfx";
import { juiceOn } from "../lib/juice";
import { useSettings } from "../lib/settings";
import { Pic } from "../components/ui";
import type { GameCtx } from "./types";
import {
  IB_CARD_CHOICES,
  IB_DEFAULT_CARDS,
  ibCardPool,
  ibLeft,
  ibProgress,
  ibReveal,
  ibRevealed,
  ibStart,
} from "./ibaraki";
import { createIbarakiBand } from "./ibarakimusic";
import {
  Bird,
  Bush,
  Cedar,
  EscapeGate,
  FarHills,
  FarTorii,
  Flower,
  IbDefs,
  IbarakiOni,
  Kodama,
  Lantern,
  OniEyes,
  PathStones,
  PouchCloth,
  Rock,
} from "./ibarakiart";
import "./ibaraki.css";

const TSU = "/tsunagi/";
/* the approved run cycles. Tsunagi is ALWAYS walking while the class plays: a slow walk while the class
   chooses, a quick one while she takes her step. (She used to stand still in hero.webp — the peace-sign
   picture — between steps, which looked like she was posing instead of escaping.) */
const WALK = [1, 2, 3, 4].map((i) => TSU + "run/front-" + i + ".png");
const AWAY = [1, 2, 3, 2].map((i) => TSU + "run/back-" + i + ".png");
/** how long each walking picture stays up, in ms */
const GAIT = { slow: 300, fast: 115 };
/* the single poses are cropped tight, the run frames have room around the body; class "pose" in
   ibaraki.css sizes them so Tsunagi stays the same size whichever picture is up */
const POSE = {
  surprised: TSU + "poses/057-surprised.webp",
  cry: TSU + "poses/097-crying.webp",
  wave: TSU + "poses/099-wave.webp",
  jump: TSU + "poses/112-cheer-jump.webp",
  party: TSU + "poses/083-confetti-cheer.webp",
};
const ALL_PICTURES = [...new Set([...WALK, ...AWAY, ...Object.values(POSE)])];

const FX_LEVELS = [
  ["calm", "🌙 Calm"],
  ["normal", "🍃 Normal"],
  ["full", "🎆 Full"],
];
/** how long each beat of a sequence waits, in milliseconds; 🌙 Calm plays the same story, faster and quieter */
const beatsFor = (fx) => (fx === "calm" ? 0.55 : 1);

const reduceMotion = () => {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};

/* ---------------- the forest ---------------- */

/** the trees, lanterns, bushes and little spirits never change during a round, so they are built once */
function useScenery(fx) {
  return useMemo(() => {
    const thin = fx === "calm";
    /* depth: the "back" cedars are small and stand high up the slope, the front ones are big and low down */
    const trees = Array.from({ length: thin ? 10 : 17 }, (_, i) => {
      const back = i % 2 === 0;
      return {
        seed: i * 7 + 3,
        left: 1 + i * (thin ? 10.4 : 6.1) + ((i * 3) % 4) * 0.7,
        size: back ? 34 + ((i * 13) % 20) : 60 + ((i * 37) % 30),
        bottom: back ? 21 + ((i * 7) % 5) : 11 + ((i * 11) % 6),
        back,
      };
    });
    /* the very front: two or three huge cedars, half out of the picture, for real depth */
    /* (the lefts below are shares of their own layer, which is 1.8 × and 2.6 × as wide as the picture) */
    const nearTrees = thin ? [] : [
      { seed: 71, left: 6, size: 168 },
      { seed: 77, left: 32, size: 186 },
      { seed: 83, left: 57, size: 154 },
      { seed: 89, left: 84, size: 176 },
    ];
    const lamps = [12, 34, 56, 78, 96].slice(0, thin ? 2 : 5).map((left, i) => ({ left, i }));
    const bushes = Array.from({ length: thin ? 7 : 13 }, (_, i) => ({
      seed: i * 5 + 11,
      left: 1 + i * (thin ? 15 : 7.8) + (i % 2) * 2,
      size: 76 + ((i * 29) % 58),
    }));
    const rocks = Array.from({ length: thin ? 3 : 8 }, (_, i) => ({ seed: i * 9 + 2, left: 6 + i * 13.5 }));
    const flowers = Array.from({ length: thin ? 4 : 15 }, (_, i) => ({ seed: i * 3 + 5, left: 3 + i * 6.9, bottom: 1 + ((i * 11) % 7) }));
    const spirits = Array.from({ length: thin ? 2 : 5 }, (_, i) => ({ seed: i * 13 + 4, left: 9 + i * 19, bottom: 15 + ((i * 17) % 11), delay: i * 2.6 }));
    return { trees, nearTrees, lamps, bushes, rocks, flowers, spirits };
  }, [fx]);
}

function Forest({ p, seq, phase, frame, pose, fx, chant, intro = false, hop = 0 }) {
  const S = useScenery(fx);
  const full = fx === "full";
  const flying = seq === "shake" || seq === "eyes" || seq === "jump" || seq === "freeze";
  return (
    <div className={"ib-forest" + (intro ? " ib-intro" : "")} style={{ "--p": p }} data-seq={seq} data-phase={phase} data-fx={fx}>
      <IbDefs />
      <div className="ib-sky" aria-hidden="true" />
      <div className="ib-layer ib-far" aria-hidden="true">
        <FarHills />
        <span className="ib-fartorii-spot">
          <FarTorii />
        </span>
        <span className="ib-mist m1" />
        <span className="ib-mist m2" />
      </div>
      {/* the ground is the backdrop the trees stand on, so it is painted before them */}
      <div className="ib-ground" aria-hidden="true">
        <div className="ib-path">
          <PathStones />
        </div>
      </div>
      <div className="ib-layer ib-mid" aria-hidden="true">
        {S.trees.map((t) => (
          <span key={t.seed} className={"ib-tree" + (t.back ? " back" : "")} style={{ left: t.left + "%", width: t.size + "px", bottom: t.bottom + "%" }}>
            <Cedar seed={t.seed} />
          </span>
        ))}
        {S.lamps.map((l) => (
          <span key={l.left} className="ib-lamp" style={{ left: l.left + "%", animationDelay: l.i * 1.3 + "s" }}>
            <Lantern />
          </span>
        ))}
        {S.spirits.map((k) => (
          <span key={k.seed} className={"ib-spirit" + (chant ? " cheer" : "")} style={{ left: k.left + "%", bottom: k.bottom + "%", animationDelay: k.delay + "s" }}>
            <Kodama seed={k.seed} />
          </span>
        ))}
        {full && <span className="ib-prowl" aria-hidden="true" />}
      </div>
      <div className="ib-layer ib-near" aria-hidden="true">
        {S.nearTrees.map((t) => (
          <span key={t.seed} className="ib-tree front" style={{ left: t.left + "%", width: t.size + "px" }}>
            <Cedar seed={t.seed} />
          </span>
        ))}
        {S.bushes.map((b) => (
          <span key={b.seed} className="ib-bushspot" style={{ left: b.left + "%", width: b.size + "px" }}>
            <Bush seed={b.seed} />
          </span>
        ))}
        {S.rocks.map((r) => (
          <span key={r.seed} className="ib-rockspot" style={{ left: r.left + "%" }}>
            <Rock seed={r.seed} />
          </span>
        ))}
        {S.flowers.map((f) => (
          <span key={f.seed} className="ib-flowerspot" style={{ left: f.left + "%", bottom: f.bottom + "%" }}>
            <Flower seed={f.seed} />
          </span>
        ))}
      </div>

      {/* ⛩️ the way out, always in sight, bigger with every step */}
      <div className="ib-gate" aria-hidden="true">
        <span className="ib-gate-glow" />
        <span className="ib-gate-burst" />
        <EscapeGate />
      </div>

      {/* 🌲 the big cedar Ibaraki-dōji is hiding behind, right across Tsunagi's way */}
      <div className="ib-ambush" aria-hidden="true">
        <span className="ib-ambush-oni">
          <IbarakiOni />
        </span>
        <span className="ib-ambush-eyes">
          <OniEyes />
        </span>
        <span className="ib-ambush-tree">
          <Cedar seed={91} />
        </span>
      </div>

      {/* 🐻 Tsunagi, walking */}
      <div className="ib-tsu" aria-hidden="true">
        <span className="ib-tsu-mark">!</span>
        {/* key = hop: every safe step restarts the springy hop and leaves a little puff of dust */}
        <span className={"ib-tsu-body" + (hop > 0 ? " hop" : "")} key={hop}>
          {POSE[pose] ? (
            <img className="ib-tsu-img pose" src={POSE[pose]} alt="" draggable={false} />
          ) : (
            <img className="ib-tsu-img" src={frame} alt="" draggable={false} />
          )}
        </span>
        {hop > 0 && fx !== "calm" && (
          <span className="ib-dust" key={"d" + hop}>
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
      </div>

      {/* 🎒 caught: the bundle, with Tsunagi's head and one waving arm over the rim */}
      <div className="ib-pouch" aria-hidden="true">
        <span className="ib-pouch-tsu">
          <img src={seq === "bye" ? POSE.wave : POSE.cry} alt="" draggable={false} />
        </span>
        <span className="ib-pouch-foot" />
        <PouchCloth />
      </div>

      {flying && (
        <div className="ib-birds" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="ib-birdspot" style={{ "--i": i }}>
              <Bird seed={i} />
            </span>
          ))}
        </div>
      )}
      {phase === "escaped" && fx !== "calm" && (
        <div className="ib-confetti" aria-hidden="true">
          {Array.from({ length: fx === "full" ? 46 : 22 }, (_, i) => (
            <span key={i} style={{ "--i": i, "--x": ((i * 37) % 100) + "%", "--d": ((i * 13) % 9) / 10 + "s", "--h": (i * 47) % 360 }} />
          ))}
        </div>
      )}
      <div className="ib-fireflies" aria-hidden="true">
        {Array.from({ length: fx === "calm" ? 0 : fx === "full" ? 16 : 8 }, (_, i) => (
          <span key={i} style={{ "--x": ((i * 29) % 96) + 2 + "%", "--y": ((i * 17) % 44) + 18 + "%", "--d": ((i * 7) % 11) / 2 + "s" }} />
        ))}
      </div>
      {/* soft light falling through the cedars, and a few leaves drifting down */}
      <div className="ib-beams" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {fx !== "calm" && (
        <div className="ib-leaves" aria-hidden="true">
          {Array.from({ length: fx === "full" ? 9 : 5 }, (_, i) => (
            <span key={i} style={{ "--x": ((i * 23) % 92) + 4 + "%", "--d": -((i * 3.7) % 14) + "s", "--s": 11 + ((i * 5) % 7) + "s" }} />
          ))}
        </div>
      )}
      <div className="ib-vignette" aria-hidden="true" />
      <div className="ib-flash" aria-hidden="true" />
      {(seq === "party" || seq === "bye") && (
        <div className={"ib-banner " + (seq === "party" ? "win" : "lose")} aria-hidden="true">
          {seq === "party" ? (
            <>
              <b>MISSION COMPLETE!</b>
              <span>Tsunagi escaped! 🎉</span>
            </>
          ) : (
            <>
              <b>CAUGHT!</b>
              <span>Ibaraki-dōji got Tsunagi 👹</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- the game ---------------- */

export function IbarakiForest({ ctx }: { ctx: GameCtx }) {
  const { s, update } = useSettings();
  const pool = ctx.pool.length >= 4 ? ctx.pool : ctx.all;
  const available = useMemo(() => ibCardPool(pool).length, [pool]);

  const [started, setStarted] = useState(false);
  const [want, setWant] = useState(() => store.get("ibaraki.cards", IB_DEFAULT_CARDS));
  const [fx, setFx] = useState(() => store.get("ibaraki.fx", reduceMotion() || !juiceOn() ? "calm" : "normal"));
  const [showWords, setShowWords] = useState(() => store.get("ibaraki.words", true));
  const [music, setMusic] = useState(() => store.get("ibaraki.music", 0.55));
  const [round, setRound] = useState(() => ibStart(pool, want));
  const [chosen, setChosen] = useState(null);
  const [seq, setSeq] = useState("");
  /** "walk" / "away" = the run cycle; any key of POSE = that single picture */
  const [pose, setPose] = useState("walk");
  const [gait, setGait] = useState("slow"); /* "slow" | "fast" | "still" */
  const [frame, setFrame] = useState(WALK[0]);
  const [cheer, setCheer] = useState(0);
  const [hop, setHop] = useState(0);
  const [ended, setEnded] = useState(false);

  const band = useRef(null);
  const timers = useRef([]);
  const at = (ms, f) => timers.current.push(window.setTimeout(f, ms));
  const clearTimers = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };

  /* 🚶 the walking clock: runs whenever Tsunagi is in her run cycle, on the start screen too */
  useEffect(() => {
    const frames = pose === "away" ? AWAY : pose === "walk" ? WALK : null;
    if (!frames) return;
    if (gait === "still" || reduceMotion()) {
      setFrame(frames[1]);
      return;
    }
    let k = 0;
    setFrame(frames[0]);
    const id = window.setInterval(() => {
      k = (k + 1) % frames.length;
      setFrame(frames[k]);
    }, GAIT[gait] || GAIT.slow);
    return () => clearInterval(id);
  }, [pose, gait]);

  /* the band and the pictures are made ready once; the pictures are warmed so no beat of the story flickers */
  useEffect(() => {
    band.current = createIbarakiBand();
    band.current.setVolume(s.sound ? music : 0);
    ALL_PICTURES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    return () => {
      clearTimers();
      stopSpeech();
      band.current?.stop();
      band.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    band.current?.setVolume(s.sound ? music : 0);
  }, [music, s.sound]);
  useEffect(() => {
    band.current?.setTension(ibProgress(round));
    if (ibProgress(round) >= 0.5) band.current?.setMood("suspense");
  }, [round]);

  const p = ibProgress(round);
  const left = ibLeft(round);
  const over = round.phase !== "play";

  const newRound = (cards = want) => {
    clearTimers();
    stopSpeech();
    setRound(ibStart(pool, cards));
    setChosen(null);
    setSeq("");
    setPose("walk");
    setGait("slow");
    setEnded(false);
    setCheer(0);
    setHop(0);
    band.current?.setTension(0);
    band.current?.setMood("forest");
    if (started) band.current?.play("forest");
  };
  /* a new unit, a new word group or a different number of cards: deal again */
  useEffect(() => {
    if (started) newRound();
  }, [pool, want]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveFx = (v) => {
    setFx(v);
    store.set("ibaraki.fx", v);
  };
  const saveCards = (v) => {
    setWant(v);
    store.set("ibaraki.cards", v);
  };
  const saveMusic = (v) => {
    setMusic(v);
    store.set("ibaraki.music", v);
  };
  const saveWords = (v) => {
    setShowWords(v);
    store.set("ibaraki.words", v);
  };

  const start = () => {
    setStarted(true);
    band.current?.play("forest");
    sfx.flip();
  };

  /** 🚶 one step of the forest path: a quick walk for as long as the step lasts, then the slow walk again */
  const walk = (ms, away = false) => {
    setPose(away ? "away" : "walk");
    setGait("fast");
    at(ms, () => setGait("slow"));
  };

  /* ---------- the two big moments ---------- */

  const captureStory = () => {
    const b = beatsFor(fx);
    band.current?.hush(); /* 1–2. the forest goes quiet and the music stops */
    sfx.whoosh();
    setSeq("hush");
    setGait("still"); /* she stops and listens */
    at(700 * b, () => setSeq("shake")); /* 3. a tree starts shaking */
    at(1500 * b, () => {
      setSeq("eyes"); /* 4. two eyes behind it */
      sfx.tick();
    });
    at(2300 * b, () => {
      setSeq("jump"); /* 5–6. out he comes */
      setPose("surprised");
      band.current?.oni();
    });
    at(2750 * b, () => setSeq("freeze")); /* 7. Tsunagi freezes */
    at(3450 * b, () => {
      setSeq("grab"); /* 8. caught */
      sfx.pop();
    });
    at(4100 * b, () => {
      setSeq("pouch"); /* 9–10. into the bundle, head out */
      band.current?.capture();
    });
    at(5200 * b, () => {
      setSeq("bye"); /* 11–12. a sad wave, and one foot wiggling */
      setEnded(true);
    });
  };

  const escapeStory = () => {
    const b = beatsFor(fx);
    setSeq("arrive");
    walk(900 * b);
    at(900 * b, () => {
      setSeq("bright"); /* 2–3. the forest brightens, the gate glows */
      band.current?.hush(); /* the walking music gives way to the festival */
      sfx.coin();
    });
    at(1500 * b, () => {
      setSeq("open"); /* 4. the gate opens */
      sfx.whoosh();
      band.current?.escape();
    });
    at(2100 * b, () => {
      setSeq("run"); /* 5. through it he goes */
      walk(1050 * b, true);
    });
    at(3300 * b, () => {
      setSeq("party"); /* 6–8. spirits, confetti and a very silly dance */
      setPose("jump");
      setCheer((c) => c + 1);
      sfx.win();
    });
    at(3900 * b, () => setEnded(true));
    const dance = (k) => {
      at(3900 * b + k * 420, () => setPose(k % 2 ? "party" : "jump"));
      if (k < 7) dance(k + 1);
    };
    dance(0);
  };

  /** the teacher turns the chosen card over */
  const reveal = () => {
    if (chosen === null || over) return;
    const card = round.cards[chosen];
    const { round: next, turn } = ibReveal(round, chosen);
    if (turn === "ignored") return;
    setRound(next);
    setChosen(null);
    /* the student read the word aloud, so it counts for them either way: Ibaraki is luck, not a mistake */
    if (card) ctx.record(card.w, true);
    if (turn === "oni") {
      captureStory();
      return;
    }
    sfx.good();
    band.current?.safe();
    setCheer((c) => c + 1);
    setHop((h) => h + 1);
    if (turn === "escape") {
      escapeStory();
      return;
    }
    walk(1000 * beatsFor(fx));
  };

  const finish = () => {
    clearTimers();
    band.current?.stop();
    const title =
      round.phase === "escaped"
        ? "🎉 Tsunagi escaped! The whole class did it!"
        : `👹 Caught after ${round.safe} safe ${round.safe === 1 ? "card" : "cards"}. Try again!`;
    ctx.finish(round.safe, round.need, { title });
  };

  /* ---------------- screens ---------------- */

  if (available < 4)
    return <p className="u-msg">Tsunagi's forest needs at least 4 different pictures. Choose “All words” above, or add more with Edit words.</p>;

  if (!started)
    return (
      <div className="u-start ib-start">
        {/* the opening picture is the real forest, with Tsunagi already walking at the start of the path.
            (It used to be a few loose drawings with no forest around them: the trees came out black,
            because their colours live on .ib-forest, and Tsunagi was blown up to the full width.) */}
        <Forest p={0} seq="" phase="play" frame={frame} pose={pose} fx={fx} chant={false} intro />
        <h2 className="ib-title">🏮 Tsunagi and the Legend of Ibaraki-dōji</h2>
        <p>
          Tsunagi is lost in an old Japanese forest, and the mischievous oni <b>Ibaraki-dōji</b> is hiding behind a tree.
          One card in {Math.min(available, want)} hides him — the rest are safe.
        </p>
        <p>
          Come to the front, choose a card and <b>read the word aloud</b>. Your teacher turns it over. Every safe card is one
          step along the path. <b>{Math.ceil(Math.min(available, want) * 0.6)} safe cards</b> and the gate opens for everybody!
          <span lang="ja"> みんなでツナギを森から にがそう！ カードの言葉を 大きな声で よんでね。</span>
        </p>
        <div className="u-row">
          <button className="u-btn u-main u-big-btn" onClick={start}>
            ▶ Into the forest
          </button>
        </div>
      </div>
    );

  return (
    <div className="ib-game" data-phase={round.phase}>
      <div className="u-small ib-teach">
        <b>🧑‍🏫 Teacher</b>
        <label className="u-sel">
          Cards
          <select value={want} onChange={(e) => saveCards(+e.target.value)}>
            {IB_CARD_CHOICES.map((n) => (
              <option key={n} value={n}>
                {n > available ? `${n} → all ${available}` : n}
              </option>
            ))}
          </select>
        </label>
        <label className="u-sel">
          Animation
          <select value={fx} onChange={(e) => saveFx(e.target.value)}>
            {FX_LEVELS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="u-sel">
          🎵 Music
          <input type="range" min={0} max={100} value={Math.round(music * 100)} onChange={(e) => saveMusic(+e.target.value / 100)} />
        </label>
        <label className="u-sel">
          🔊 Sounds
          <input type="range" min={0} max={100} value={Math.round((s.sound ? s.volume : 0) * 100)} onChange={(e) => update({ sound: true, volume: +e.target.value / 100 })} />
        </label>
        <label className="u-sel">
          <input type="checkbox" checked={showWords} onChange={(e) => saveWords(e.target.checked)} /> Show the words
        </label>
        <button className="u-btn" onClick={() => newRound()}>
          🔄 Restart round
        </button>
        <button
          className="u-btn"
          onClick={() => {
            saveCards(IB_DEFAULT_CARDS);
            saveFx(reduceMotion() || !juiceOn() ? "calm" : "normal");
            saveWords(true);
            saveMusic(0.55);
            newRound(IB_DEFAULT_CARDS);
          }}
        >
          ♻️ Reset game
        </button>
      </div>

      <div className="ib-bar" role="status" aria-live="polite">
        <b className="ib-mission">
          {round.phase === "escaped"
            ? "🎉 MISSION COMPLETE! TSUNAGI ESCAPED!"
            : round.phase === "caught"
              ? "😱 OH NO! TSUNAGI HAS BEEN CAUGHT!"
              : "🏮 HELP TSUNAGI ESCAPE FROM IBARAKI-DŌJI!"}
        </b>
        <span className="ib-steps" aria-hidden="true">
          {Array.from({ length: round.need }, (_, i) => (
            <i key={i} className={i < round.safe ? "on" : ""}>
              👣
            </i>
          ))}
        </span>
        <span className="ib-count">
          {round.safe} / {round.need}
          {round.phase === "play" && (
            <em>
              {" "}
              · {left} more safe {left === 1 ? "card" : "cards"} to the gate
            </em>
          )}
        </span>
      </div>

      <div className="ib-cards" data-size={round.cards.length}>
        {round.cards.map((c, i) => {
          const open = ibRevealed(round, i);
          const isOni = open && i === round.oniAt;
          return (
            <button
              key={i}
              className={"ib-card" + (open ? (isOni ? " open oni" : " open safe") : "") + (chosen === i ? " chosen" : "")}
              disabled={open || over}
              onClick={() => setChosen(chosen === i ? null : i)}
              aria-label={open ? (isOni ? "Ibaraki-dōji was here" : "safe: " + c.w) : "card " + (i + 1) + ": " + c.w}
            >
              {/* a real two-sided card: it flips over, and the back is clean — no picture showing through */}
              <span className="ib-card-inner">
                <span className="ib-card-face ib-front">
                  <Pic p={c.p} w={c.w} />
                  {showWords && <small>{c.w}</small>}
                </span>
                <span className="ib-card-face ib-back" aria-hidden="true">
                  {isOni ? (
                    <>
                      <span className="ib-back-oni">
                        <IbarakiOni />
                      </span>
                      <b>Ibaraki-dōji!</b>
                    </>
                  ) : (
                    <>
                      <span className="ib-sparks">
                        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                          <i key={k} style={{ "--a": k * 45 + "deg" }} />
                        ))}
                      </span>
                      <span className="ib-back-step">👣</span>
                      <b>SAFE</b>
                      <small>{c.w}</small>
                    </>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {round.phase === "play" && (
        <div className="ib-turn">
          {chosen === null ? (
            <p className="u-small">
              A student comes to the front, chooses a card and reads the word aloud. Then the teacher turns it over.
              <span lang="ja"> カードをえらんで、言葉を よんでから 先生がめくります。</span>
            </p>
          ) : (
            <>
              <span className="ib-turn-word">
                Say it: <b>{round.cards[chosen]?.w}</b>
              </span>
              <button className="u-btn" onClick={() => say(round.cards[chosen]?.w || "")}>
                🔊
              </button>
              <button className="u-btn u-main u-big-btn" onClick={reveal}>
                ✅ Turn it over
              </button>
              <button className="u-btn" onClick={() => setChosen(null)}>
                ✖ Choose another
              </button>
            </>
          )}
        </div>
      )}

      <Forest p={p} seq={seq} phase={round.phase} frame={frame} pose={pose} fx={fx} chant={cheer > 0} hop={hop} />

      {ended && (
        <div className="ib-end">
          <p className="ib-end-line">
            {round.phase === "escaped" ? (
              <>
                The gate is open and the forest spirits are dancing. <b>The whole class wins!</b>
                <span lang="ja"> クラスみんなの勝ち！</span>
              </>
            ) : (
              <>
                Ibaraki-dōji got him this time — but he is only joking. <b>Try again with a new forest!</b>
                <span lang="ja"> もういちど、あたらしい森で ちょうせん！</span>
              </>
            )}
          </p>
          <div className="u-row">
            <button className="u-btn u-main u-big-btn" onClick={() => newRound()}>
              🔄 Play again
            </button>
            <button className="u-btn" onClick={finish}>
              🏁 Finish
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
