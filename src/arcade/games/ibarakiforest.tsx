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
   Safe → Tsunagi runs one stretch of the path towards the torii, turns round and cheers the class on.
   Ibaraki's one card → he bursts out of the tree he is hiding in, and the chase is on.
   CEILING(cards × 0.60) safe turns and the gate opens for the whole class.

   v5 (12 Nov 2026) — movement like the island on the Home page (components/island/actor.ts):
   - The forest stands still (no more sliding layers), so the trees stay where they grow. Ibaraki-dōji is no longer
     glued to one tree that travels with Tsunagi: he hides in one of four big cedars along the path, always the one
     just ahead of her, and when she gets close he LEAPS to the next tree.
   - Tsunagi stands ON the path: every picture is placed by its own measured feet line and figure centre (the same
     numbers the island uses), with a soft shadow under her feet. Nothing floats.
   - She only runs when she really goes somewhere, and the view always matches the direction: the side runner
     (run/right-1.png) when she runs right towards the torii, the back cycle when she walks INTO the gate, the front
     poses when she faces the class. Steps are counted by distance, so the feet never slide: one hop of the side
     runner (or two frames of a cycle) is one stride, and every landing puffs a little dust.
   - The chase only uses moves the pictures can really show: Tsunagi runs to the right with the oni right behind
     her, off the edge of the forest and in again from the left (the old cartoon chase), sometimes in front of the
     trees and sometimes behind them. Nobody runs forwards while going sideways any more.
   Tsunagi is Renjith's own artwork from public/tsunagi/ (the approved run cycles and poses), used as it is:
   never redrawn, mirrored or stretched. */
import { picReady, usePicsReady } from "../lib/picready";
import { useEffect, useMemo, useRef, useState } from "react";
import { store } from "../lib/core";
import { speakLine, stopSpeech } from "../lib/speech";
import { sfx } from "../lib/sfx";
import { juiceOn } from "../lib/juice";
import { useSettings } from "../lib/settings";
import { Pic } from "../components/ui";
import { poseById, poseSrc } from "../data/tsunagiPoses";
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
  ibCheer,
  IB_HELP,
  IB_WIN,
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
  Rock,
} from "./ibarakiart";
import "./ibaraki.css";

/* =====================================================================================================
   🐻 TSUNAGI'S PICTURES — placed by their measured feet line and figure centre (as the island does)
   ===================================================================================================== */
const TSU = "/tsunagi/";
/** run frames: size, figure edges and feet line in px (alpha > 24), from components/island/actor.ts PICS */
const RUNPIC = {
  f1: { src: TSU + "run/front-1.png", w: 500, h: 500, x0: 101, x1: 410, foot: 453 },
  f2: { src: TSU + "run/front-2.png", w: 500, h: 500, x0: 101, x1: 406, foot: 448 },
  f3: { src: TSU + "run/front-3.png", w: 500, h: 500, x0: 97, x1: 399, foot: 457 },
  f4: { src: TSU + "run/front-4.png", w: 500, h: 500, x0: 102, x1: 398, foot: 455 },
  b1: { src: TSU + "run/back-1.png", w: 500, h: 500, x0: 88, x1: 406, foot: 454 },
  b2: { src: TSU + "run/back-2.png", w: 500, h: 500, x0: 88, x1: 411, foot: 448 },
  b3: { src: TSU + "run/back-3.png", w: 500, h: 500, x0: 96, x1: 414, foot: 455 },
  /* the side runner: x0/x1 are the BODY (not the swinging arms), so the body stays over the feet */
  r1: { src: TSU + "run/right-1.png", w: 500, h: 500, x0: 135, x1: 380, foot: 473 },
};
/* one scale for all run frames (the chest badge is the same size on every picture, as on the island);
   the side runner was drawn about 10 % bigger, so it gets its own scale with the same badge size */
const RUN_K = (1 / 560) * (163.5 / 110);
const KSCALE = { r1: RUN_K / 1.1 };
const FRONT = ["f1", "f2", "f3", "f4"];
const BACK = ["b3", "b2", "b1", "b2"]; /* starts on the same leg as the front cycle (island/actor.ts) */
/* the side cycle: one picture for now. More side frames (right-2.png …) go into RUNPIC as r2, r3 … and here. */
const SIDE = ["r1"];

/** the poses she uses (data/tsunagiPoses.ts: each pose knows its own feet line and standing height) */
const CHEER_POSES = ["003-thumbs-up", "107-cheer-excited", "060-megaphone", "002-peace-wink", "004-cheer-fists"]; /* 019-wink-fist retired (odd wink), Nov 2026 */
const WAIT_POSE = "006-happy-cheeks"; /* waiting for the next card, looking at the class */
const SURPRISED = "057-surprised";
const PARTY_POSES = ["112-cheer-jump", "083-confetti-cheer"];

/** how a picture is drawn: its width as a share of Tsunagi's standing height, and the shift that puts its figure
    centre on the middle of her box and its feet on the bottom of it */
function picFor(id) {
  const r = RUNPIC[id];
  if (r) {
    const k = KSCALE[id] || RUN_K;
    return { src: r.src, wPct: r.w * k * 100, tx: (-((r.x0 + r.x1) / 2) / r.w) * 100, ty: ((r.h - 1 - r.foot) / r.h) * 100 };
  }
  const P = poseById(id);
  if (!P) return null;
  return { src: poseSrc(id), wPct: (P.w / P.fig) * 100, tx: (-((P.x0 + P.x1) / 2) / P.w) * 100, ty: ((P.h - 1 - P.foot) / P.h) * 100 };
}
const ALL_PICTURES = [
  ...Object.values(RUNPIC).map((r) => r.src),
  ...[...CHEER_POSES, WAIT_POSE, SURPRISED, ...PARTY_POSES].map((id) => poseSrc(id)),
];

/* =====================================================================================================
   🌲 WHERE THINGS STAND (shares of the forest picture: x = % of the width from the left, b = % of the height
   from the bottom). The camera never moves, so these never change.
   ===================================================================================================== */
const GROUND = 7; /* the line Tsunagi's feet are on: the near half of the path */
const FAR_GROUND = 15; /* the far edge of the path (the chase runs there behind the trees) */
const X_START = 8; /* where she waits at the start */
const X_LAST = 64; /* the last waiting place before the gate */
/** the four big cedars Ibaraki-dōji hides in (tree centres, % of the width) */
const HIDE_TREES = [27, 43, 58, 73];
const wayX = (safe, need) => X_START + ((X_LAST - X_START) * Math.min(safe, Math.max(1, need - 1))) / Math.max(1, need - 1);
/** the tree he hides in: the first one at least a little ahead of Tsunagi (or the last one) */
const hideTreeFor = (x) => {
  const i = HIDE_TREES.findIndex((t) => t > x + 6);
  return i < 0 ? HIDE_TREES.length - 1 : i;
};

const FX_LEVELS = [
  ["calm", "🌙 Calm"],
  ["normal", "🍃 Normal"],
  ["full", "🎆 Full"],
];
const reduceMotion = () => {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};
const sleep = (ms, token) =>
  new Promise((res, rej) => {
    const t = window.setTimeout(() => (token.dead ? rej(new Error("stopped")) : res()), ms);
    token.timers.push(t);
  });
const lerp = (a, b, t) => a + (b - a) * t;

/* =====================================================================================================
   🎬 THE ACTORS — moved by hand (requestAnimationFrame), written straight into the elements, so React never has to
   redraw 60 times a second. React draws the elements once; the actors own their position and picture.
   ===================================================================================================== */
function makeStage(forest, els, opts) {
  const { tsu, tsuImg, tsuLift, tsuBody, shadow, oni, oniLift, dust, trees } = els;
  const still = () => opts.still();
  const box = () => forest.getBoundingClientRect();
  const raf = [];
  const cancelRafs = () => {
    raf.forEach((id) => cancelAnimationFrame(id));
    raf.length = 0;
  };
  /** run fn(t, dt) every frame for ms; resolves at the end (or right away when motion is reduced) */
  const tween = (ms, fn, token) =>
    new Promise((res, rej) => {
      if (still() || ms <= 0) {
        fn(1, 0);
        res();
        return;
      }
      const t0 = performance.now();
      let last = t0;
      const step = (now) => {
        if (token.dead) {
          rej(new Error("stopped"));
          return;
        }
        const t = Math.min(1, (now - t0) / ms);
        fn(t, now - last);
        last = now;
        if (t < 1) raf.push(requestAnimationFrame(step));
        else res();
      };
      raf.push(requestAnimationFrame(step));
    });

  /* ---------- 🐻 Tsunagi ---------- */
  const T = { x: X_START, b: GROUND, s: 1, z: 5, pic: "" };
  const unitPx = () => tsu.offsetWidth || 60;
  const placeTsu = () => {
    tsu.style.left = T.x + "%";
    tsu.style.bottom = T.b + "%";
    tsu.style.zIndex = String(T.z);
    tsu.style.transform = "translateX(-50%) scale(" + T.s.toFixed(3) + ")";
  };
  const show = (id) => {
    if (T.pic === id) return;
    const p = picFor(id);
    if (!p) return;
    T.pic = id;
    tsuImg.src = p.src;
    tsuImg.style.width = p.wPct.toFixed(2) + "%";
    tsuImg.style.transform = "translate(" + p.tx.toFixed(2) + "%," + p.ty.toFixed(2) + "%)";
  };
  const lift = (px) => {
    tsuLift.style.transform = px ? "translateY(" + (-px).toFixed(1) + "px)" : "";
    const u = unitPx();
    const k = Math.max(0.55, 1 - px / (u * 0.5)); /* the shadow shrinks and fades while she is up in the air */
    shadow.style.transform = "translateX(-50%) scale(" + k.toFixed(3) + ")";
    shadow.style.opacity = String(0.25 + 0.6 * k);
  };
  const anim = (name) => tsuBody.setAttribute("data-anim", name || "");
  const puff = (xPct, bPct, s = 1) => {
    if (opts.fx() === "calm" || still()) return;
    const d = document.createElement("i");
    d.className = "ib-puff";
    d.style.left = xPct + "%";
    d.style.bottom = bPct + "%";
    d.style.setProperty("--s", String(s));
    dust.appendChild(d);
    window.setTimeout(() => d.remove(), 700);
  };

  /** 🏃 run Tsunagi to (x, b, scale) with the cycle that matches the direction, the feet planted:
      the distance is cut into whole strides, each stride is one hop of the side runner or two frames of a cycle,
      and every landing puffs dust. Ends on a landing, so the next picture never starts mid-step. */
  const runTo = async (x, b, s, { view = "side", speed = 20, token, onStride } = {}) => {
    const r = box();
    const W = r.width || 800;
    const H = r.height || 240;
    const x0 = T.x, b0 = T.b, s0 = T.s;
    const dPx = Math.hypot(((x - x0) / 100) * W, ((b - b0) / 100) * H);
    if (dPx < 1) return;
    const u = unitPx();
    const cycle = view === "side" ? SIDE : view === "back" ? BACK : FRONT;
    const strideGoal = view === "side" ? u * 0.62 : view === "back" ? u * 0.22 : u * 0.42; /* a stride: about two thirds of her height (into the gate: short, careful steps) */
    const strides = Math.max(1, Math.round(dPx / strideGoal));
    const stride = dPx / strides;
    const hop = cycle.length === 1 ? u * 0.11 : u * 0.025; /* one picture: the stride is a small hop */
    const ms = (dPx / ((speed / 100) * W)) * 1000;
    let lastStride = 0;
    anim("run");
    show(cycle[0]);
    await tween(
      ms,
      (t) => {
        const e = t; /* steady speed: running does not ease in and out */
        T.x = lerp(x0, x, e);
        T.b = lerp(b0, b, e);
        T.s = lerp(s0, s, e);
        placeTsu();
        const dist = dPx * e;
        const k = dist / stride;
        const n = Math.floor(k + 1e-6);
        if (cycle.length > 1) show(cycle[Math.floor(k * 2) % cycle.length]);
        lift(t >= 1 ? 0 : Math.sin(Math.PI * (k - n)) * hop);
        if (n > lastStride) {
          lastStride = n;
          puff(T.x, T.b, T.s);
          if (onStride) onStride(n);
        }
      },
      token,
    );
    lift(0);
    anim("");
  };
  /** stand still in a pose, facing the class */
  const pose = (id, a = "breathe") => {
    lift(0);
    show(id);
    anim(a);
  };
  const setTsu = (x, b = GROUND, s = 1, z = 5) => {
    T.x = x;
    T.b = b;
    T.s = s;
    T.z = z;
    placeTsu();
  };
  const tsuOpacity = (o) => (tsu.style.opacity = String(o));

  /* ---------- 👹 Ibaraki-dōji ---------- */
  const O = { x: 50, b: 30, s: 0.7, tree: 0 };
  const placeOni = () => {
    oni.style.left = O.x + "%";
    oni.style.bottom = O.b + "%";
    oni.style.transform = "translateX(-50%) scale(" + O.s.toFixed(3) + ")";
  };
  const oniMode = (m, z) => {
    oni.setAttribute("data-mode", m);
    if (z !== undefined) oni.style.zIndex = String(z);
  };
  const oniLiftPx = (px) => (oniLift.style.transform = px ? "translateY(" + (-px).toFixed(1) + "px)" : "");
  /** the tree he is in: its eyes glow there, and only there */
  const markTree = (i) => {
    O.tree = i;
    trees.forEach((t, k) => t && t.setAttribute("data-oni", k === i ? "1" : "0"));
  };
  const shakeTree = (i, on) => trees[i] && trees[i].setAttribute("data-shake", on ? "1" : "0");
  /** a point in the foliage of tree i, in forest % */
  const treeSpot = (i, up = 0.42) => {
    const t = trees[i];
    const r = box();
    if (!t) return { x: HIDE_TREES[i] || 50, b: 30 };
    const q = t.getBoundingClientRect();
    return {
      x: ((q.left + q.width / 2 - r.left) / r.width) * 100,
      b: ((r.bottom - (q.bottom - q.height * up)) / r.height) * 100,
    };
  };
  /** hide in tree i straight away (no jump) */
  const hideIn = (i) => {
    markTree(i);
    oniMode("hide", 2);
    oni.style.opacity = "0";
  };
  /** 🐒 the leap from one cedar to the next: out of the branches, a high arc over the path, into the next tree */
  const leap = async (to, token) => {
    const from = O.tree;
    if (to === from) return;
    const a = treeSpot(from, 0.36), c = treeSpot(to, 0.36);
    shakeTree(from, true);
    markTree(-1);
    oniMode("leap", 6);
    O.s = 0.62;
    sfx.whoosh();
    await tween(
      Math.abs(c.x - a.x) * 28 + 380,
      (t) => {
        O.x = lerp(a.x, c.x, t);
        O.b = lerp(a.b, c.b, t) + Math.sin(Math.PI * t) * 13; /* a quick arc through the branches */
        oni.style.opacity = String(Math.min(1, t * 6, (1 - t) * 6)); /* out of one tree, into the next */
        placeOni();
      },
      token,
    );
    shakeTree(from, false);
    shakeTree(to, true);
    hideIn(to);
    window.setTimeout(() => shakeTree(to, false), 600);
  };
  /** 💥 out of the tree, over Tsunagi's head, landing on the path behind her (on her left) */
  const burst = async (token) => {
    const a = treeSpot(O.tree, 0.4);
    const landX = Math.max(-1, T.x - 14); /* behind her, even if that is half out of the picture */
    markTree(-1);
    oniMode("leap", 6);
    oni.style.opacity = "1";
    await tween(
      720,
      (t) => {
        O.x = lerp(a.x, landX, t);
        O.b = lerp(a.b, GROUND, t) + Math.sin(Math.PI * t) * 30;
        O.s = lerp(0.62, 1, t);
        placeOni();
      },
      token,
    );
    O.b = GROUND;
    placeOni();
    oniMode("stand", 6);
    puff(O.x, O.b, 1.6);
  };
  const setOni = (x, b, s, z) => {
    O.x = x;
    O.b = b;
    O.s = s;
    if (z !== undefined) oni.style.zIndex = String(z);
    placeOni();
  };

  /* ---------- 🏃‍♀️👹 the chase: both run to the right, off the edge and in again from the left ---------- */
  const chase = (token) => {
    const LANES = [
      { b: GROUND - 2, s: 1.12, zT: 7, zO: 7 } /* right at the front, in front of everything */,
      { b: FAR_GROUND, s: 0.8, zT: 2, zO: 2 } /* the far edge of the path: behind the big cedars */,
    ];
    const r0 = box();
    if (still()) {
      /* reduced motion: one still picture of the chase, no running */
      setTsu(Math.max(T.x, 30), GROUND, 1, 5);
      setOni(Math.max(T.x, 30) - 13, GROUND, 1, 6);
      show(SIDE[0]);
      oniMode("run");
      return Promise.resolve();
    }
    let pass = 0;
    let first = true;
    const loop = async () => {
      while (!token.dead) {
        const lane = LANES[pass % LANES.length];
        const W = box().width || r0.width || 800;
        const startT = first ? T.x : -12;
        const startO = first ? O.x : startT - 17;
        T.z = lane.zT;
        oni.style.zIndex = String(lane.zO);
        if (!first) {
          setTsu(startT, lane.b, lane.s, lane.zT);
          setOni(startO, lane.b, lane.s * 1.0, lane.zO);
        }
        first = false;
        oniMode("run");
        /* both run the same pass; the oni runs a little faster and nearly catches her at the far edge */
        const dist = 114 - startT;
        const vT = 26; /* % of the width per second */
        const ms = (dist / vT) * 1000;
        const u = unitPx();
        const strideT = u * 0.62;
        const strideO = u * 0.75;
        const tx0 = T.x, ox0 = O.x, gap0 = tx0 - ox0;
        let nT = 0, nO = 0;
        anim("run");
        show(SIDE[0]);
        await tween(
          ms,
          (t) => {
            T.x = tx0 + dist * t;
            const gap = Math.max(7.5, gap0 * (1 - 0.45 * t)); /* closer and closer… */
            O.x = T.x - gap;
            placeTsu();
            placeOni();
            const dT = (Math.abs(T.x - tx0) / 100) * W, dO = (Math.abs(O.x - ox0) / 100) * W;
            const kT = dT / strideT, kO = dO / strideO;
            lift(Math.sin(Math.PI * (kT % 1)) * u * 0.11 * lane.s);
            oniLiftPx(Math.sin(Math.PI * (kO % 1)) * u * 0.1 * lane.s);
            if (Math.floor(kT) > nT) {
              nT = Math.floor(kT);
              puff(T.x, T.b, lane.s);
            }
            if (Math.floor(kO) > nO) {
              nO = Math.floor(kO);
              puff(O.x, O.b, lane.s * 1.3);
            }
          },
          token,
        );
        lift(0);
        oniLiftPx(0);
        pass++;
        if (opts.onPass) opts.onPass(pass);
        await sleep(still() ? 400 : 650, token); /* the forest is empty for a moment… then here they come again */
      }
    };
    return loop().catch(() => {});
  };

  const stopAll = () => {
    cancelRafs();
  };
  return {
    T,
    O,
    show,
    pose,
    anim,
    lift,
    runTo,
    setTsu,
    tsuOpacity,
    hideIn,
    leap,
    burst,
    setOni,
    oniMode,
    oniLiftPx,
    shakeTree,
    markTree,
    chase,
    stopAll,
    puff,
  };
}

/* =====================================================================================================
   🌲 THE FOREST — drawn once; the actors move inside it
   ===================================================================================================== */
function useScenery(fx) {
  return useMemo(() => {
    const thin = fx === "calm";
    /* the wood behind the path: small pale cedars high up the slope, bigger ones nearer the path */
    const trees = Array.from({ length: thin ? 9 : 15 }, (_, i) => {
      const back = i % 2 === 0;
      return {
        seed: i * 7 + 3,
        left: -2 + i * (thin ? 11.6 : 7) + ((i * 3) % 4) * 0.8,
        size: back ? 32 + ((i * 13) % 18) : 52 + ((i * 37) % 24),
        bottom: back ? 24 + ((i * 7) % 5) : 17 + ((i * 11) % 4),
        back,
      };
    });
    const lamps = [16, 50, 67].slice(0, thin ? 2 : 3).map((left, i) => ({ left, i }));
    /* bushes along the far edge of the path, behind Tsunagi */
    const bushes = Array.from({ length: thin ? 5 : 9 }, (_, i) => ({
      seed: i * 5 + 11,
      left: 2 + i * (thin ? 19 : 10.5) + (i % 2) * 2,
      size: 60 + ((i * 29) % 40),
    }));
    /* little things right at the front, below her feet line */
    const rocks = Array.from({ length: thin ? 2 : 4 }, (_, i) => ({ seed: i * 9 + 2, left: 12 + i * 24 }));
    const flowers = Array.from({ length: thin ? 4 : 11 }, (_, i) => ({ seed: i * 3 + 5, left: 3 + i * 9.1, bottom: ((i * 11) % 3) - 1 }));
    const spirits = Array.from({ length: thin ? 2 : 4 }, (_, i) => ({ seed: i * 13 + 4, left: 12 + i * 21, bottom: 20 + ((i * 17) % 7), delay: i * 2.6 }));
    return { trees, lamps, bushes, rocks, flowers, spirits };
  }, [fx]);
}

function Forest({ p, seq, phase, fx, chant, intro = false, talk = "", onStage }) {
  const S = useScenery(fx);
  const picsOK = usePicsReady(ALL_PICTURES); /* 🖼️ Tsunagi's pictures first, then her speech bubble (Nov 2026) */
  const full = fx === "full";
  const flying = seq === "shake" || seq === "eyes" || seq === "jump";
  const refs = useRef({ trees: [] });
  const forestRef = useRef(null);
  const fxRef = useRef(fx);
  fxRef.current = fx;
  useEffect(() => {
    const r = refs.current;
    if (!forestRef.current || !r.tsu) return;
    const stage = makeStage(forestRef.current, r, { still: reduceMotion, fx: () => fxRef.current });
    if (onStage) onStage(stage);
    return () => {
      stage.stopAll();
      if (onStage) onStage(null);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k) => (el) => (refs.current[k] = el);
  return (
    <div
      ref={forestRef}
      className={"ib-forest" + (intro ? " ib-intro" : "")}
      style={{ "--p": p }}
      data-seq={seq}
      data-phase={phase}
      data-fx={fx}
    >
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
        {S.bushes.map((b) => (
          <span key={b.seed} className="ib-bushspot" style={{ left: b.left + "%", width: b.size + "px" }}>
            <Bush seed={b.seed} />
          </span>
        ))}
      </div>

      {/* 🌲 the four big cedars along the path: Ibaraki-dōji hides in one of them (his eyes show in its branches) */}
      {HIDE_TREES.map((x, i) => (
        <span key={x} className="ib-hidetree" ref={(el) => (refs.current.trees[i] = el)} style={{ left: x + "%" }} aria-hidden="true">
          <span className="ib-hidetree-tree">
            <Cedar seed={91 + i * 6} />
          </span>
          <span className="ib-hidetree-eyes">
            <OniEyes />
          </span>
        </span>
      ))}

      {/* ⛩️ the way out: it stands still, and glows brighter the nearer she gets */}
      <div className="ib-gate" aria-hidden="true">
        <span className="ib-gate-glow" />
        <span className="ib-gate-burst" />
        <EscapeGate />
      </div>

      {/* 👹 Ibaraki-dōji (moved by the stage) */}
      <div className="ib-oni" ref={set("oni")} data-mode="hide" aria-hidden="true">
        <span className="ib-oni-shadow" />
        <span className="ib-oni-lift" ref={set("oniLift")}>
          <span className="ib-oni-body">
            <IbarakiOni />
          </span>
        </span>
        {seq === "chase" && <span className="ib-haha">HA HA HA!</span>}
      </div>

      {/* 🐻 Tsunagi (moved by the stage): her box is as wide as she is tall, her feet on its bottom edge */}
      <div className="ib-tsu" ref={set("tsu")} aria-hidden="true">
        <span className="ib-shadow" ref={set("shadow")} />
        <span className="ib-tsu-lift" ref={set("tsuLift")}>
          <span className="ib-tsu-body" ref={set("tsuBody")}>
            <img className="ib-tsu-img" ref={set("tsuImg")} alt="" draggable={false} />
          </span>
        </span>
        <span className="ib-tsu-mark">!</span>
        {talk && picsOK && (
          <span className="ib-say" key={talk}>
            {talk}
          </span>
        )}
        {seq === "chase" && <span className="ib-help">HELP!</span>}
      </div>

      {/* 💨 dust from the feet */}
      <div className="ib-dust-layer" ref={set("dust")} aria-hidden="true" />

      {/* right at the front: a few flowers and stones below her feet */}
      <div className="ib-layer ib-near" aria-hidden="true">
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

      {flying && (
        <div className="ib-birds" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="ib-birdspot" style={{ "--i": i }}>
              <Bird seed={i} />
            </span>
          ))}
        </div>
      )}
      {seq === "party" && fx !== "calm" && (
        <div className="ib-confetti" aria-hidden="true">
          {Array.from({ length: fx === "full" ? 46 : 22 }, (_, i) => (
            <span key={i} style={{ "--i": i, "--x": ((i * 37) % 100) + "%", "--d": ((i * 13) % 9) / 10 + "s", "--h": (i * 47) % 360 }} />
          ))}
        </div>
      )}
      <div className="ib-fireflies" aria-hidden="true">
        {Array.from({ length: fx === "calm" ? 0 : full ? 16 : 8 }, (_, i) => (
          <span key={i} style={{ "--x": ((i * 29) % 96) + 2 + "%", "--y": ((i * 17) % 44) + 18 + "%", "--d": ((i * 7) % 11) / 2 + "s" }} />
        ))}
      </div>
      <div className="ib-beams" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {fx !== "calm" && (
        <div className="ib-leaves" aria-hidden="true">
          {Array.from({ length: full ? 9 : 5 }, (_, i) => (
            <span key={i} style={{ "--x": ((i * 23) % 92) + 4 + "%", "--d": -((i * 3.7) % 14) + "s", "--s": 11 + ((i * 5) % 7) + "s" }} />
          ))}
        </div>
      )}
      <div className="ib-vignette" aria-hidden="true" />
      <div className="ib-flash" aria-hidden="true" />
      {(seq === "party" || seq === "chase") && (
        <div className={"ib-banner " + (seq === "party" ? "win" : "lose")} aria-hidden="true">
          {seq === "party" ? (
            <>
              <b>MISSION COMPLETE!</b>
              <span>Tsunagi escaped! 🎉</span>
            </>
          ) : (
            <>
              <b>RUN, TSUNAGI, RUN!</b>
              <span>Ibaraki-dōji is chasing Tsunagi! 👹</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* =====================================================================================================
   🎮 THE GAME
   ===================================================================================================== */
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
  const [talk, setTalk] = useState(""); /* what Tsunagi is saying (speech bubble) */
  const [cheer, setCheer] = useState(0);
  const [ended, setEnded] = useState(false);
  const [busy, setBusy] = useState(false); /* she is running: the next card waits until she has arrived */

  const band = useRef(null);
  const stage = useRef(null);
  const token = useRef({ dead: false, timers: [] });
  const roundRef = useRef(round);
  roundRef.current = round;
  const soundOn = () => s.sound !== false;

  /** a fresh story: everything that was still running stops */
  const newToken = () => {
    token.current.dead = true;
    token.current.timers.forEach((t) => clearTimeout(t));
    stage.current?.stopAll();
    token.current = { dead: false, timers: [] };
    return token.current;
  };
  const say = (line, ms, tk) => {
    setTalk(line);
    if (soundOn()) speakLine(line, 0.95);
    tk.timers.push(window.setTimeout(() => !tk.dead && setTalk(""), ms));
  };

  /* the band and the pictures are made ready once; the pictures are warmed so no beat of the story flickers */
  useEffect(() => {
    band.current = createIbarakiBand();
    band.current.setVolume(s.sound ? music : 0);
    ALL_PICTURES.forEach((src) => void picReady(src, 8000)); /* warmed AND remembered: the bubble waits for them (picready.ts) */
    return () => {
      newToken();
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

  /** where everybody stands at the start of a round, and Tsunagi running in from the left */
  const setTheScene = async (st, r, enter) => {
    const tk = newToken();
    st.tsuOpacity(1);
    st.lift(0);
    st.oniLiftPx(0);
    for (let i = 0; i < HIDE_TREES.length; i++) st.shakeTree(i, false);
    st.hideIn(hideTreeFor(X_START));
    try {
      if (enter && !reduceMotion()) {
        st.setTsu(-10, GROUND, 1, 5);
        await sleep(250, tk);
        await st.runTo(X_START, GROUND, 1, { view: "side", speed: 20, token: tk });
      } else st.setTsu(X_START, GROUND, 1, 5);
      st.pose(WAIT_POSE);
    } catch {
      /* a new round started */
    }
  };
  const onStage = (st) => {
    stage.current = st;
    if (st) setTheScene(st, roundRef.current, true);
  };

  const newRound = (cards = want) => {
    newToken();
    stopSpeech();
    const r = ibStart(pool, cards);
    setRound(r);
    setChosen(null);
    setSeq("");
    setTalk("");
    setEnded(false);
    setCheer(0);
    setBusy(false);
    band.current?.setTension(0);
    band.current?.setMood("forest");
    if (started) {
      band.current?.stop(); /* the chase music may still be playing */
      band.current?.play("forest");
    }
    if (stage.current) setTheScene(stage.current, r, true);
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

  /* ---------- 🏃 a safe card: run to the next place, turn round, cheer the class on ---------- */
  const safeStory = async (next) => {
    const st = stage.current;
    if (!st) return;
    const tk = newToken();
    setBusy(true);
    setTalk("");
    try {
      const x = wayX(next.safe, next.need);
      const target = hideTreeFor(x);
      let leapt = false;
      await st.runTo(x, GROUND, 1, {
        view: "side",
        speed: 16,
        token: tk,
        /* when she comes close to his tree, Ibaraki-dōji leaps on to the next one */
        onStride: () => {
          if (!leapt && target !== st.O.tree && st.T.x > HIDE_TREES[st.O.tree] - 9) {
            leapt = true;
            st.leap(target, tk).catch(() => {});
          }
        },
      });
      if (!leapt && target !== st.O.tree) st.leap(target, tk).catch(() => {});
      setBusy(false);
      /* she lands, turns round to the class and cheers them on … then waits, looking at them */
      st.pose(CHEER_POSES[(next.safe - 1) % CHEER_POSES.length], "cheer");
      say(ibCheer(next.safe, ibLeft(next)), 2400, tk);
      await sleep(2400, tk);
      st.pose(WAIT_POSE);
    } catch {
      /* the next card came first */
    } finally {
      if (!tk.dead) setBusy(false);
    }
  };

  /* ---------- 👹 Ibaraki's card: the tree shakes, he bursts out over her head, and the chase is on ---------- */
  const captureStory = async () => {
    const st = stage.current;
    if (!st) return;
    const tk = newToken();
    setBusy(true);
    setTalk("");
    band.current?.hush(); /* the forest goes quiet and the music stops */
    sfx.whoosh();
    try {
      setSeq("hush");
      /* she sets off as usual … */
      await st.runTo(Math.min(X_LAST, st.T.x + 5), GROUND, 1, { view: "side", speed: 16, token: tk });
      st.pose(WAIT_POSE, "");
      setSeq("shake");
      st.shakeTree(st.O.tree, true);
      await sleep(800, tk);
      setSeq("eyes"); /* two eyes in the branches */
      sfx.tick();
      await sleep(800, tk);
      st.pose(SURPRISED, "shiver"); /* she sees him */
      await sleep(350, tk);
      setSeq("jump"); /* out he comes, right over her head */
      band.current?.oni();
      st.shakeTree(st.O.tree, false);
      await st.burst(tk);
      setSeq("freeze");
      await sleep(500, tk);
      /* RUN! to the right, the oni right behind her, laughing his big demon laugh */
      setSeq("chase");
      band.current?.laugh();
      if (soundOn()) speakLine(IB_HELP, 1.05);
      band.current?.play("chase");
      tk.timers.push(window.setTimeout(() => !tk.dead && setEnded(true), 1200));
      let n = 0;
      st.chase(tk);
      /* every second pass, another laugh or another cry for help (but not for ever) */
      const nag = async () => {
        while (!tk.dead && n < 6) {
          await sleep(4300, tk);
          n++;
          if (n % 2) band.current?.laugh();
          else if (soundOn()) speakLine(IB_HELP, 1.05);
        }
      };
      nag().catch(() => {});
    } catch {
      /* a new round */
    }
  };

  /* ---------- 🎉 the last safe card: to the gate, in through it, and out again to celebrate ---------- */
  const escapeStory = async () => {
    const st = stage.current;
    if (!st) return;
    const tk = newToken();
    setBusy(true);
    setTalk("");
    try {
      setSeq("arrive");
      const gate = document.querySelector(".ib-forest:not(.ib-intro) .ib-gate");
      const fr = gate?.closest(".ib-forest")?.getBoundingClientRect();
      const gr = gate?.getBoundingClientRect();
      const gx = fr && gr ? ((gr.left + gr.width / 2 - fr.left) / fr.width) * 100 : 88;
      const gb = fr && gr ? ((fr.bottom - gr.bottom) / fr.height) * 100 + 2 : GROUND;
      /* the oni gives up: one leap back into the wood */
      st.oniMode("hide", 2);
      await st.runTo(gx - 9, GROUND, 1, { view: "side", speed: 22, token: tk });
      setSeq("bright"); /* the forest brightens, the gate glows */
      band.current?.hush();
      sfx.coin();
      st.pose(CHEER_POSES[1], "cheer");
      await sleep(600, tk);
      setSeq("open"); /* the gate opens */
      sfx.whoosh();
      band.current?.escape();
      await sleep(500, tk);
      /* a few steps to the middle of the gate, then in she goes: the back cycle, smaller and smaller */
      await st.runTo(gx, GROUND, 1, { view: "side", speed: 14, token: tk });
      setSeq("run");
      st.setTsu(gx, GROUND, 1, 3); /* behind the gate posts */
      await st.runTo(gx, gb + 11, 0.62, { view: "back", speed: 3.2, token: tk });
      st.tsuOpacity(0);
      await sleep(500, tk);
      /* out she comes again, jumping for joy in front of the gate */
      setSeq("party");
      setCheer((c) => c + 1);
      sfx.win();
      st.setTsu(gx - 13, GROUND, 1.05, 6);
      st.tsuOpacity(1);
      st.pose(PARTY_POSES[0], "party");
      say(IB_WIN, 3200, tk);
      setEnded(true);
      setBusy(false);
      for (let k = 1; k < 9; k++) {
        await sleep(520, tk);
        st.pose(PARTY_POSES[k % 2], "party");
      }
    } catch {
      /* a new round */
    }
  };

  /** the teacher turns the chosen card over */
  const reveal = () => {
    if (chosen === null || over || busy) return;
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
    if (turn === "escape") escapeStory();
    else safeStory(next);
  };

  const finish = () => {
    newToken();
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
        <Forest p={0} seq="" phase="play" fx={fx} chant={false} intro onStage={onStage} />
        <h2 className="ib-title">🏮 Tsunagi and the Legend of Ibaraki-dōji</h2>
        <p>
          Tsunagi is lost in an old Japanese forest, and the mischievous oni <b>Ibaraki-dōji</b> is hiding in the trees.
          One card in {Math.min(available, want)} hides him — the rest are safe.
        </p>
        <p>
          Come to the front, choose a card and <b>read the word aloud</b>. Your teacher turns it over. Every safe card is one
          stretch of the path. <b>{Math.ceil(Math.min(available, want) * 0.6)} safe cards</b> and the gate opens for everybody!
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
              ? "😱 OH NO! IBARAKI-DŌJI IS CHASING TSUNAGI!"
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
                  {showWords && (
                    <small className={c.w.length >= 13 ? "ib-word-long" : undefined}>{c.w}</small>
                  )}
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
                      <small className={c.w.length >= 13 ? "ib-word-long" : undefined}>{c.w}</small>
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
              <button className="u-btn" onClick={() => speakLine(round.cards[chosen]?.w || "")}>
                🔊
              </button>
              <button className="u-btn u-main u-big-btn" onClick={reveal} disabled={busy}>
                {busy ? "🏃 …" : "✅ Turn it over"}
              </button>
              <button className="u-btn" onClick={() => setChosen(null)}>
                ✖ Choose another
              </button>
            </>
          )}
        </div>
      )}

      <Forest p={p} seq={seq} phase={round.phase} fx={fx} chant={cheer > 0} talk={talk} onStage={onStage} />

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
                Ibaraki-dōji is chasing Tsunagi through the forest — he only wants to play tag! <b>Try again with a new forest!</b>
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
