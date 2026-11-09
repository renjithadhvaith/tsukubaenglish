/* 🐻 The island's own Tsunagi (Stages 2–3, 2026-11), a small resident of the ⛰️ Tsukuba Stage.
   Pictures (Renjith's approved cut-outs, used as they are: never redrawn, mirrored or stretched; see public/tsunagi/run/README.md):
   - run/front-1…4  the front running cycle (toward the student): right knee up, right foot lands, left knee up, left foot lands
   - run/back-1…3   the rear running cycle (away from the student), shown back-3, back-2, back-1, back-2 (2026-11-09:
                    starts on the right foot, like the front cycle)
   - hero.webp      the V-sign standing pose: the arrival, the bows at the torii, the paraglider, and while loading
   - poses/<id>.webp (2026-11-10) Renjith's 50 approved poses (data/tsunagiPoses.ts): every stop shows one of them —
                    a wondering "?" when it looks around, a wave or a jump when it waves, a light bulb or a heart when it
                    admires the mountain, a yawn and then the pillow for a nap, a book / popcorn / juice in the shade
                    of the tree, a cheer at the summit, a happy jump on waking, a hello when the talk starts, and the
                    pointing pose when it shows you the clay book. Loaded a few at a time, only when the island runs.
   All are recoloured for the 🌓 town skin by tintedSrc in tsunagi.tsx (only the cobalt body changes). The running frames
   share one even scale (the chest badge is the same real size as on the standing picture), and each frame stands on its
   own measured feet line, centred on its own measured figure (PICS below), so the frames line up without being moved
   or changed in the files. Colours are not lit by the scene (MeshBasic), so the cobalt body and the emblem look
   exactly like the original; at night only a faint moonlight tint is laid over them.
   Size: FIG = 1.0 world unit standing, a little shorter than the torii (1.1) and the tallest trees, about 2/5 of Nyotai:
   the same world size in the normal and the zoomed view, so the island always keeps its proportions.
   Movement (island/brain.ts + island/route.ts): runs a tested loop on the walkable plain around the trees and the torii.
   The running frame moves on with the distance travelled (two frames per step), so the feet stay planted at any speed.
   The front cycle when coming toward the student, the rear cycle when going away; the view only switches when a foot
   lands (a step boundary), never mid-step. It turns a little toward where it runs; clay dust puffs where the feet land.
   Trees, the torii and the mountain hide it when they are in front (normal depth).
   three.js comes from the CDN at runtime, so its objects are typed `any`. */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { backOut } from "./kit";
import { footY, terrainY } from "./scenery";
import { makeBrain, type Pose } from "./brain";
import { LOOP_LEN, pointAt, tangentAt, TRIPS, tripAt, tripTangentAt, glideAt, GLIDE_END_U } from "./route";
import { makeBook } from "./book";
import { TSU_POSES, poseById, islePoses, POINT_POSE, type IslePart } from "../../data/tsunagiPoses";

export type IsleSrcs = {
  hero: string;
  front: string[];
  back: string[];
  /** a pose picture (data/tsunagiPoses.ts id), recoloured for the town skin; leave out = stops use the V-sign */
  pose?: (id: string) => Promise<string>;
};
export type IslandTsu = {
  /** the standing picture and the running frames (URLs or data URLs, already recoloured for the town skin) */
  setPictures: (s: IsleSrcs) => void;
  /** advance one frame; returns true while it is still moving */
  update: (
    now: number,
    o: { yaw: number; pitch: number; hop: number; introT: number | null; calm: boolean },
  ) => boolean;
  /** a small straight-up jump when the card is tapped (joins the tree ripple; delay in ms) */
  jump: (delay?: number) => void;
  /** someone is near: no nap for a while, and wake up from one */
  poke: () => void;
  /** the student tapped Tsunagi: stop, face them, V-sign */
  greet: () => void;
  /** the conversation (island/talk.ts) takes Tsunagi / gives it back */
  hold: () => void;
  release: (wave: boolean) => void;
  /** a small whole-character dip and rise (no squash: the picture is never deformed) */
  dip: () => void;
  /** a small straight-up hop */
  hop: () => void;
  /** Stage 4B: a playful side-to-side wobble (whole character, no squash) */
  wobble: () => void;
  /** Stage 4B: a happy spin: the front picture turns away, the back picture turns past, the front picture comes back */
  spin: () => void;
  /** Stage 4B: turn and lean toward the book (there is no pointing-arm picture) */
  point: (on: boolean) => void;
  /** Stage 4B: the little clay book beside Tsunagi */
  book: (show: boolean, delay?: number) => void;
  /** where it is on screen (px, relative to the canvas), or null while hidden */
  screenBox: (
    cam: any,
    W: number,
    H: number,
  ) => { x: number; y: number; w: number; h: number } | null;
  /** distance from the mountain's centre right now (for the ripple order) */
  dist: () => number;
  /** where its feet are, or null before it appears */
  pos: () => { x: number; z: number } | null;
  /** the clay book's group while it is on the ground (for the tap test) */
  bookHit: () => any;
  theme: (night: boolean) => void;
  dispose: () => void;
};

export type PicId = "hero" | "f1" | "f2" | "f3" | "f4" | "b1" | "b2" | "b3";
const IDS: PicId[] = ["hero", "f1", "f2", "f3", "f4", "b1", "b2", "b3"];
export const FRONT: PicId[] = ["f1", "f2", "f3", "f4"]; /* F2 → F4 → F3 → F5 */
/* 2026-11-09: the rear loop now starts on the SAME leg as the front loop. Front frame 0 lifts the right knee
   (front-1), so rear frame 0 must lift the right foot too (back-3), then the left (back-1). Before, both views
   lifted the leg on the same side of the screen, which from behind is the other leg — it looked like the very
   same leg movement whichever way Tsunagi ran, and the legs swapped over at every turn. */
export const BACK: PicId[] = ["b3", "b2", "b1", "b2"]; /* R4 → R2 → R3 → R2 */
/* measured from the pictures (px, alpha > 24): size, the figure's left/right edges and its feet line */
export const PICS: Record<PicId, { w: number; h: number; x0: number; x1: number; foot: number }> = {
  hero: { w: 573, h: 560, x0: 0, x1: 572, foot: 559 },
  f1: { w: 500, h: 500, x0: 101, x1: 410, foot: 453 },
  f2: { w: 500, h: 500, x0: 101, x1: 406, foot: 448 },
  f3: { w: 500, h: 500, x0: 97, x1: 399, foot: 457 },
  f4: { w: 500, h: 500, x0: 102, x1: 398, foot: 455 },
  b1: { w: 500, h: 500, x0: 88, x1: 406, foot: 454 },
  b2: { w: 500, h: 500, x0: 88, x1: 411, foot: 448 },
  b3: { w: 500, h: 500, x0: 96, x1: 414, foot: 455 },
};
export const FIG = 1.0; /* standing height in world units (hero picture = 560 px) */
/* the running frames carry the original badge at 110 px (163.5 px on hero.webp): one shared scale keeps it the same size */
export const RUN_K = (FIG / PICS.hero.h) * (163.5 / 110);
export const PX = (id: PicId) => (id === "hero" ? FIG / PICS.hero.h : RUN_K);
const POP_AT = 800,
  POP_MS = 450; /* pops in once the ridge has risen, done before the arrival ends (1.3 s) */
const STEP_H = 0.07; /* one hop (waving, waking) */

export function makeIslandTsu(
  T: any,
  parent: any,
  hooks: { calm: boolean; onShown: (on: boolean) => void; kick: () => void; onAdmire: () => void },
): IslandTsu {
  /* Stage 5 (2026-11): besides the running loop, Tsunagi goes on short errands — a bow at the torii, a sleep in
     the shade, a climb to the saddle of Mount Tsukuba. The paths are in island/route.ts; the brain only counts
     distance along them. Its feet are on terrainY(), which knows the mountain, so the climb really is a climb. */
  const brain = makeBrain({
    loopLen: LOOP_LEN,
    u0: 0,
    trips: {
      torii: { u: TRIPS.torii.u, len: TRIPS.torii.len, stay: TRIPS.torii.stay },
      tree: { u: TRIPS.tree.u, len: TRIPS.tree.len, stay: TRIPS.tree.stay },
      peak: { u: TRIPS.peak.u, len: TRIPS.peak.len, stay: TRIPS.peak.stay },
      glide: {
        u: TRIPS.glide.u,
        len: TRIPS.glide.len,
        stay: TRIPS.glide.stay,
        endU: GLIDE_END_U, /* it does not walk home: it lands here and runs on */
      },
    },
  });
  const root = new T.Group();
  root.visible = false;
  parent.add(root);
  const tilt = new T.Group();
  root.add(tilt);
  const body = new T.Group();
  tilt.add(body); /* turn and sway happen here, around the feet */

  /* one flat card per picture (pivot at the feet), only one visible at a time */
  const geo = new T.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const cards = {} as Record<PicId, { m: any; mat: any; tex: any; ok: boolean }>;
  IDS.forEach((id) => {
    const P = PICS[id],
      k = PX(id);
    const mat = new T.MeshBasicMaterial({
      transparent: true,
      alphaTest: 0.04,
      depthWrite: true,
      toneMapped: false,
      /* drawn a hair in front of whatever it touches, so the clay it stands on never cuts off the feet */
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -4,
    });
    const m = new T.Mesh(geo, mat);
    m.visible = false;
    m.scale.set(P.w * k, P.h * k, 1);
    m.position.set(
      (P.w / 2 - (P.x0 + P.x1) / 2) * k,
      -(P.h - 1 - P.foot) * k,
      0,
    ); /* figure centred, feet on the ground */
    body.add(m);
    cards[id] = { m, mat, tex: null, ok: false };
  });
  /* 🧸 the pose cards (2026-11-10): made the first time a pose is needed, same flat card and pivot as above */
  type Card = { m: any; mat: any; tex: any; ok: boolean };
  let night0 = false; /* the moonlight tint, for pose cards made after the theme was set */
  const pcards: Record<string, Card & { busy: boolean }> = {};
  let poseLoad: ((id: string) => Promise<string>) | null = null;
  const loadPose = (id: string) => {
    const P = poseById(id);
    if (!P || !poseLoad || pcards[id] || hooks.calm) return;
    const k = FIG / P.fig;
    const mat = new T.MeshBasicMaterial({
      transparent: true, alphaTest: 0.04, depthWrite: true, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
    });
    mat.color.set(night0 ? 0xe2e6ff : 0xffffff);
    const m = new T.Mesh(geo, mat);
    m.visible = false;
    m.scale.set(P.w * k, P.h * k, 1);
    m.position.set((P.w / 2 - (P.x0 + P.x1) / 2) * k, -(P.h - 1 - P.foot) * k, 0);
    body.add(m);
    const c: Card & { busy: boolean } = { m, mat, tex: null, ok: false, busy: true };
    pcards[id] = c;
    poseLoad(id).then((url) => {
      new T.TextureLoader().load(url, (t: any) => {
        if (!alive || pcards[id] !== c) { t.dispose(); return; }
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 4;
        c.tex = t; c.mat.map = t; c.mat.needsUpdate = true; c.ok = true; c.busy = false;
        hooks.kick();
      }, undefined, () => { c.busy = false; /* that pose stays unused */ });
    }).catch(() => { c.busy = false; });
  };
  const dropPoses = () => {
    Object.keys(pcards).forEach((id) => {
      const c = pcards[id]!;
      body.remove(c.m); c.mat.dispose(); if (c.tex) c.tex.dispose();
      delete pcards[id];
    });
  };
  /** a few poses ready before they are needed (and the pointing one for the book), the rest come later */
  const warm = (n: number) => {
    const ids = TSU_POSES.filter((p) => p.isle.length && !pcards[p.id]).map((p) => p.id);
    for (let i = 0; i < n && ids.length; i++) loadPose(ids.splice(Math.floor(Math.random() * ids.length), 1)[0]!);
  };
  /* which stop shows which kind of pose */
  const PART: Partial<Record<string, IslePart>> = { look: "look", wave: "wave", admire: "admire", nap: "nap", rest: "rest", summit: "summit", wake: "wake", greet: "greet", held: "greet" };
  let stopMode = "", stopPart: IslePart | null = null, stopPose: string | null = null;
  const choosePose = (part: IslePart) => {
    const all = islePoses(part).map((p) => p.id);
    const ready = all.filter((id) => pcards[id]?.ok);
    all.filter((id) => !pcards[id]).slice(0, 2).forEach(loadPose); /* fetch a couple more of this kind for next time */
    if (!ready.length) return null;
    const fresh = ready.filter((id) => id !== stopPose);
    const pool = fresh.length ? fresh : ready;
    return pool[Math.floor(Math.random() * pool.length)]!;
  };
  let showing: string = "hero";
  const cardOf = (id: string): Card => (cards as Record<string, Card>)[id] || pcards[id]!;
  const metaOf = (id: string) => (PICS as Record<string, { w: number; h: number; x0: number; x1: number; foot: number }>)[id] || poseById(id)!;
  let shown = false;
  let alive = true;

  /* soft contact shadow lying on the slope */
  const radial = (stops: [number, string][]) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    const g = cv.getContext("2d");
    if (g) {
      const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      stops.forEach(([o, c]) => rg.addColorStop(o, c));
      g.fillStyle = rg;
      g.fillRect(0, 0, 64, 64);
    }
    return new T.CanvasTexture(cv);
  };
  const shTex = radial([
    [0, "rgba(20,24,60,.45)"],
    [0.55, "rgba(20,24,60,.22)"],
    [1, "rgba(20,24,60,0)"],
  ]);
  const shGeo = new T.CircleGeometry(0.5, 20);
  const shMat = new T.MeshBasicMaterial({
    map: shTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const shadow = new T.Mesh(shGeo, shMat);
  shadow.renderOrder = 1;
  shadow.visible = false;
  parent.add(shadow);

  /* clay dust puffs where the feet land (a small pool, reused) */
  const puffGeo = new T.IcosahedronGeometry(0.05, 0);
  const puffs = Array.from({ length: 6 }, () => {
    const m = new T.MeshStandardMaterial({
      color: 0xf1e3cc,
      flatShading: true,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0,
    });
    const o = new T.Mesh(puffGeo, m);
    o.visible = false;
    parent.add(o);
    return { o, m, at: 0, x: 0, z: 0, y: 0, side: 1 };
  });
  let puffI = 0;
  const PUFF_MS = 420;

  /* nap: three soft "z"s floating up beside the head */
  const zTex = (() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    const g = cv.getContext("2d");
    if (g) {
      g.font = "800 46px Fredoka, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = 8;
      g.strokeStyle = "rgba(31,37,71,.55)";
      g.strokeText("z", 32, 34);
      g.fillStyle = "#FFFFFF";
      g.fillText("z", 32, 34);
    }
    return new T.CanvasTexture(cv);
  })();
  const zs = [0, 1, 2].map(() => {
    const m = new T.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false, opacity: 0 });
    const s = new T.Sprite(m);
    s.visible = false;
    root.add(s);
    return { s, m };
  });

  /* 🪂 the paraglider: a curved clay wing with lines down to Tsunagi's shoulders. It only exists while the
     flight home is happening, and it opens with a little bounce as Tsunagi steps off the crest. */
  const glider = (() => {
    const g = new T.Group();
    g.visible = false;
    body.add(g); /* rides with Tsunagi, so it turns and leans with it */
    const geos: any[] = [];
    const warm = new T.MeshStandardMaterial({ color: 0xff8f3f, flatShading: true, roughness: 1, metalness: 0 });
    const cream = new T.MeshStandardMaterial({ color: 0xfff0d8, flatShading: true, roughness: 1, metalness: 0 });
    const cord = new T.MeshStandardMaterial({ color: 0x55507a, flatShading: true, roughness: 1, metalness: 0 });
    const CELLS = 9,
      SPAN = 2.3,
      TOP = FIG * 1.78;
    /* the curve of the wing: highest and deepest in the middle, tips swept down and forward, like a real canopy */
    const cellY = (t: number) => TOP - t * t * 0.46;
    const cellZ = (t: number) => -0.06 - t * t * 0.16;
    for (let i = 0; i < CELLS; i++) {
      const t = (i / (CELLS - 1)) * 2 - 1;
      const geo = new T.BoxGeometry((SPAN / CELLS) * 0.94, 0.11, 0.6 - t * t * 0.16);
      geos.push(geo);
      const m = new T.Mesh(geo, i % 2 ? cream : warm);
      m.position.set((t * SPAN) / 2, cellY(t), cellZ(t));
      m.rotation.set(t * t * 0.18, 0, -t * 0.78);
      g.add(m);
    }
    [-1, -0.42, 0.42, 1].forEach((t) => {
      const x = (t * SPAN) / 2;
      const geo = new T.CylinderGeometry(0.016, 0.016, 1, 5);
      geos.push(geo);
      const a = new T.Vector3(x, cellY(t) - 0.14, cellZ(t));
      const b = new T.Vector3(x * 0.14, FIG * 0.76, -0.02);
      const m = new T.Mesh(geo, cord);
      m.position.copy(a.clone().add(b).multiplyScalar(0.5));
      m.scale.set(1, a.distanceTo(b), 1);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      g.add(m);
    });
    return {
      g,
      show: (on: boolean, k: number) => {
        g.visible = on;
        if (on) g.scale.set(Math.min(1, k * 1.6), Math.min(1, k * 2.2), 1);
      },
      dispose: () => {
        geos.forEach((x) => x.dispose());
        [warm, cream, cord].forEach((m) => m.dispose());
      },
    };
  })();

  let pop = 0;
  let jumpAt = 0,
    jumpH = 0.12;
  const jumpMs = 320;
  let dipAt = 0;
  const DIP_MS = 380,
    DIP = 0.035; /* down a little, up a little past, settle */
  let wobAt = 0;
  const WOB_MS = 650;
  let spinAt = 0;
  const SPIN_MS = 760;
  let pointOn = false,
    pointK = 0;
  const bookObj = makeBook(T, parent);
  let dir = 0; /* smoothed screen direction: −1 = running left, +1 = running right */
  let facing: "front" | "back" = "front",
    wasRunning = false;
  /* 🔄 turning round (2026-11-09): front ↔ back used to be an instant swap of pictures. Now the flat figure turns
     on the spot like a paper puppet: the old view turns away to edge-on, the new view turns in from edge-on
     (a real 3-D turn of the card, so nothing is ever mirrored or stretched). */
  let turnAt = 0,
    turnSign = 1,
    turnFrom: "front" | "back" = "front",
    lastTurn = -1e9;
  const TURN_MS = 290;
  let feetY = NaN; /* eased height of the feet, so stepping up onto a paddy is a step, not a jump */
  const runReady = () =>
    IDS.every((id) => cards[id].ok); /* all frames loaded (they are preloaded together) */
  let px = 0,
    pz = 0;

  const setPictures = (s: IsleSrcs) => {
    /* new pictures (a new town skin): the pose cards are made again, recoloured, as they are needed */
    dropPoses();
    stopPose = null;
    poseLoad = s.pose || null;
    if (poseLoad) {
      /* one of every kind ready before the first stop (so no stop falls back to the V-sign), plus the pointing pose */
      loadPose(POINT_POSE);
      (["greet", "wave", "look", "admire", "nap", "sleep", "rest", "summit", "wake"] as IslePart[]).forEach((k) => {
        const ids = islePoses(k).map((p) => p.id);
        loadPose(ids[Math.floor(Math.random() * ids.length)]!);
      });
      warm(3);
    }
    const src: Record<PicId, string | undefined> = {
      hero: s.hero,
      f1: s.front[0],
      f2: s.front[1],
      f3: s.front[2],
      f4: s.front[3],
      b1: s.back[0],
      b2: s.back[1],
      b3: s.back[2],
    };
    IDS.forEach((id) => {
      const url = src[id];
      if (!url) return;
      if (hooks.calm && id !== "hero")
        return; /* motion off: it only stands, so the running frames are never loaded */
      new T.TextureLoader().load(
        url,
        (t: any) => {
          if (!alive) {
            t.dispose();
            return;
          }
          t.colorSpace = T.SRGBColorSpace;
          t.anisotropy = 4;
          const c = cards[id];
          const old = c.tex;
          c.tex = t;
          c.mat.map = t;
          c.mat.needsUpdate = true;
          c.ok = true;
          if (old) old.dispose();
          hooks.kick();
        },
        undefined,
        () => {
          /* a picture failed: that pose stays hidden; the welcome Tsunagi is unaffected */
        },
      );
    });
  };

  const puff = (now: number, x: number, z: number, y: number) => {
    const p = puffs[puffI]!;
    puffI = (puffI + 1) % puffs.length;
    p.at = now;
    p.x = x;
    p.z = z;
    p.y = y;
    p.side = puffI % 2 ? 1 : -1;
    p.o.visible = true;
  };

  const update: IslandTsu["update"] = (now, o) => {
    if (!cards.hero.ok) return false; /* wait for the standing picture at least */
    let busy = false;
    if (o.introT == null) pop = 1;
    else {
      const k = Math.min(1, Math.max(0, (o.introT - POP_AT) / POP_MS));
      pop = k <= 0 ? 0 : backOut(k);
      if (k < 1) busy = true;
    }
    if (!shown && pop > 0) {
      shown = true;
      root.visible = true;
      shadow.visible = true;
      hooks.onShown(true);
    }
    if (o.introT == null && !o.calm && runReady())
      brain.begin(now); /* runs only once every frame is loaded */

    const pose: Pose = brain.tick(now);
    if (pose.cue === "admire") hooks.onAdmire();
    if (brain.busy(now)) busy = true;

    /* where on the route (or part-way along an errand), and which way that is for the student */
    let tx: number, tz: number;
    const flying = pose.mode === "fly";
    let airY = 0;
    if (flying) {
      const [gx, gy, gz] = glideAt(pose.tripS);
      px = gx;
      pz = gz;
      airY = gy;
      const [ax, , az] = glideAt(Math.min(1, pose.tripS + 0.02));
      const [bx, , bz] = glideAt(Math.max(0, pose.tripS - 0.02));
      const l = Math.hypot(ax - bx, az - bz) || 1;
      tx = (ax - bx) / l;
      tz = (az - bz) / l;
    } else if (pose.trip) {
      const tp = TRIPS[pose.trip];
      [px, pz] = tripAt(tp, pose.tripS);
      [tx, tz] = tripTangentAt(tp, pose.tripS, pose.tripBack);
    } else {
      [px, pz] = pointAt(pose.u);
      [tx, tz] = tangentAt(pose.u);
    }
    const toward = tx * Math.sin(o.yaw) + tz * Math.cos(o.yaw); /* + = coming toward the camera */
    const side = tx * Math.cos(o.yaw) - tz * Math.sin(o.yaw); /* + = going right on screen */
    const running = (pose.mode === "run" || pose.mode === "walk") && pose.frame >= 0;
    /* front ↔ back only at a step boundary (a foot has just landed) or when starting to run, never mid-step */
    if (running && (pose.landed || !wasRunning)) {
      /* a clear margin either way (no flicker when running across the screen), and not twice in a row */
      const want = toward > 0.25 ? "front" : toward < -0.25 ? "back" : facing;
      if (want !== facing) {
        if (wasRunning && !o.calm && now - lastTurn > 650) {
          turnAt = now;
          turnFrom = facing;
          turnSign = side >= 0 ? 1 : -1;
          lastTurn = now;
        }
        facing = want;
      }
    }
    if (!running) turnAt = 0;
    wasRunning = running;
    let turnA = 0,
      viewFacing = facing;
    if (turnAt) {
      const k = (now - turnAt) / TURN_MS;
      if (k >= 1) turnAt = 0;
      else {
        busy = true;
        if (k < 0.5) {
          viewFacing = turnFrom;
          turnA = turnSign * k * Math.PI;           /* old view turns away … */
        } else turnA = turnSign * (k - 1) * Math.PI; /* … new view turns in */
      }
    }
    dir += ((running ? Math.max(-1, Math.min(1, side * 1.4)) : 0) - dir) * 0.35;
    /* happy spin (Stage 4B): angle 0 → 2π; while Tsunagi faces away the approved back picture is shown (turned so its
       own front faces the camera), so no picture is ever seen mirrored or from behind */
    let spinA = 0;
    if (spinAt) {
      const k = (now - spinAt) / SPIN_MS;
      if (k >= 1) spinAt = 0;
      else if (k > 0) {
        spinA = 2 * Math.PI * (1 - Math.pow(1 - k, 2));
        busy = true;
      }
    }
    const away = spinA > 0 && Math.cos(spinA) < 0 && cards.b2.ok;
    /* 🧸 a stop: pick a pose for it once, as it begins (the nap turns from the yawn to the pillow once the z's are up) */
    const part: IslePart | null = running || flying ? null
      : pose.mode === "nap" && pose.sleep >= 1 ? "sleep" : PART[pose.mode] || null;
    if (pose.mode !== stopMode || part !== stopPart) {
      stopMode = pose.mode;
      stopPart = part;
      stopPose = part ? choosePose(part) : null;
      if (stopPose) warm(1);
    } else if (part && !stopPose) stopPose = choosePose(part); /* it was still loading: it may be ready now */
    const pointing = pointK > 0.5 && !!pcards[POINT_POSE]?.ok;
    const posed = !running && !away && (pointing || !!stopPose);
    const want: string = running
      ? (viewFacing === "front" ? FRONT : BACK)[pose.frame]!
      : away
        ? "b2"
        : pointing
          ? POINT_POSE
          : stopPose || "hero";
    if (want !== showing) {
      cardOf(showing).m.visible = false;
      showing = want;
    }
    cardOf(showing).m.visible = true;
    /* dev only (stripped from production builds): what is shown, for the browser checks */
    if (import.meta.env.DEV) {
      const w = window as unknown as { __tsuIsle?: unknown[] };
      (w.__tsuIsle ||= []).push({
        t: Math.round(now),
        mode: pose.mode,
        frame: pose.frame,
        pic: showing,
        facing,
        landed: pose.landed,
        u: +pose.u.toFixed(5),
        toward: +toward.toFixed(2),
      });
      if (w.__tsuIsle.length > 4000) w.__tsuIsle.splice(0, 2000);
    }

    /* feet on the highest clay under the whole width of the picture (screen-right = (cos yaw, −sin yaw)), so the
       edge of a paddy or a lump of clay can never hide them; ride the peaks' hop. Eased a little, so a step up onto
       a terrace reads as a step. */
    const footT = footY(px, pz, Math.cos(o.yaw), -Math.sin(o.yaw)) * o.hop - 0.005;
    feetY = Number.isNaN(feetY) || flying || o.calm || Math.abs(footT - feetY) > 0.4 ? footT : feetY + (footT - feetY) * 0.6;
    if (Math.abs(footT - feetY) > 1e-3) busy = true;
    const land = Math.max(feetY, footT - 0.03); /* never more than a hair below the clay */
    const ground = flying ? airY : land;
    let jy = 0;
    if (jumpAt) {
      const t = (now - jumpAt) / jumpMs;
      if (t >= 1) jumpAt = 0;
      else if (t > 0) jy = jumpH * Math.sin(Math.PI * t);
      busy = true;
    }
    if (dipAt) {
      const t = (now - dipAt) / DIP_MS;
      if (t >= 1) dipAt = 0;
      else if (t > 0) jy += -DIP * Math.sin(2 * Math.PI * t) * (1 - t);
      busy = true;
    }
    /* a little bounce in the stride: up on the frames where a knee is raised, down when the foot lands */
    const bob = running && !o.calm && pose.frame % 2 === 0 ? 0.022 : 0;
    const lift = pose.lift * STEP_H + jy + bob;

    root.scale.setScalar(Math.max(0.0001, pop));
    root.position.set(px, ground, pz);
    /* face the student (camera), tilt back by its pitch around the feet, bow / look up */
    root.rotation.y = o.yaw;
    tilt.rotation.x = -o.pitch + (posed ? 0 : pose.bow); /* a pose picture already shows what it is doing */
    body.position.y = lift;
    /* turn a little toward where it runs (and look around); lean very slightly into the run; the legs are in the frames */
    /* Stage 4B: wobble, point (turn + lean toward the book on Tsunagi's right on screen) */
    let wob = 0;
    if (wobAt) {
      const k = (now - wobAt) / WOB_MS;
      if (k >= 1) wobAt = 0;
      else if (k > 0) {
        wob = 0.13 * Math.sin(2 * Math.PI * 3 * k) * (1 - k);
        busy = true;
      }
    }
    const pk = pointOn ? 1 : 0; /* calm: the turn happens at once instead of easing */
    if (Math.abs(pk - pointK) > 0.002) {
      pointK += (pk - pointK) * (hooks.calm ? 1 : 0.3);
      busy = true;
    } else pointK = pk;
    body.rotation.set(
      0,
      /* only a slight turn toward where it runs: a flat picture turned further just looks squeezed */
      dir * 0.1 + pose.turn * (posed ? 0.35 : 1) + (pointing ? 0 : pointK * 0.42) + spinA + (away ? Math.PI : 0) + turnA,
      pose.roll * 0.7 - dir * 0.04 + wob - (pointing ? 0 : pointK * 0.07),
    );

    /* the clay book: beside Tsunagi, on the screen right, a little toward the student, on the ground */
    const rx = Math.cos(o.yaw),
      rz = -Math.sin(o.yaw),
      cx = Math.sin(o.yaw),
      cz = Math.cos(o.yaw);
    const bx = px + rx * 0.62 + cx * 0.22,
      bz = pz + rz * 0.62 + cz * 0.22;
    bookObj.root.position.set(bx, terrainY(bx, bz) * o.hop - 0.005, bz);
    bookObj.root.rotation.y = o.yaw - 0.45; /* cover turned a little toward Tsunagi */
    bookObj.root.scale.setScalar(Math.max(0.0001, pop));
    if (bookObj.update(now, hooks.calm)) busy = true;

    /* shadow under the feet, lying on the slope, fainter in the air */
    const e = 0.05,
      gx = (terrainY(px + e, pz) - terrainY(px - e, pz)) / (2 * e),
      gz = (terrainY(px, pz + e) - terrainY(px, pz - e)) / (2 * e);
    shadow.position.set(px, land + 0.03, pz); /* the shadow stays on the ground, even in the air */
    shadow.rotation.set(-Math.PI / 2 + Math.atan(gz), 0, -Math.atan(gx), "XYZ");
    const high = flying ? Math.min(1, Math.max(0, (ground - land) / 2.2)) : 0;
    shadow.scale.set(FIG * 0.62 * pop * (1 + high * 0.5), FIG * 0.24 * pop * (1 + high * 0.5), 1);
    shMat.opacity = (1 - Math.min(0.6, (lift / FIG) * 1.6)) * (1 - high * 0.72);

    /* the wing: opens over the first fifth of the flight, folds away the moment the feet touch down */
    glider.show(flying, flying ? pose.tripS / 0.18 : 0);
    if (pose.landed && !o.calm && !flying) puff(now, px, pz, ground);
    puffs.forEach((p) => {
      if (!p.o.visible) return;
      const t = (now - p.at) / PUFF_MS;
      if (t >= 1) {
        p.o.visible = false;
        p.m.opacity = 0;
        return;
      }
      busy = true;
      p.o.position.set(p.x + p.side * 0.14 * t, p.y + 0.05 + 0.1 * t, p.z + 0.05);
      p.o.scale.setScalar(0.6 + 0.9 * t);
      p.m.opacity = 0.75 * (1 - t);
    });

    zs.forEach((z, i) => {
      if (pose.sleep < 0 || posed) { /* the sleepy poses draw their own z's */
        z.s.visible = false;
        return;
      }
      const q = Math.min(1, Math.max(0, pose.sleep * 1.6 - i * 0.3));
      const stay = pose.sleep >= 1 && i === 0;
      z.s.visible = q > 0 || stay;
      const k = stay ? 0.35 : q;
      z.s.position.set(FIG * 0.4 + k * 0.25, FIG * 1.0 + k * 0.45, 0);
      z.s.scale.setScalar(0.3 + k * 0.16 + i * 0.04);
      z.m.opacity = stay ? 0.8 : Math.sin(Math.PI * q) * 0.95;
    });
    return busy;
  };

  const jump = (delay = 0) => {
    jumpAt = performance.now() + delay;
    jumpH = 0.12;
  };
  const hop = () => {
    if (hooks.calm) return;
    jumpAt = performance.now();
    jumpH = 0.16;
  };
  const wobble = () => {
    if (hooks.calm) return;
    wobAt = performance.now();
  };
  const spin = () => {
    if (hooks.calm) return;
    spinAt = performance.now();
  };
  const point = (on: boolean) => {
    pointOn = on;
    hooks.kick();
  };
  const book = (show: boolean, delay = 0) => {
    bookObj.show(show, performance.now(), hooks.calm ? 0 : delay);
    hooks.kick();
  };
  const dip = () => {
    if (hooks.calm) return;
    dipAt = performance.now();
  };
  const hold = () => brain.hold(performance.now());
  const release = (wave: boolean) => brain.release(performance.now(), wave && !hooks.calm);
  const poke = () => brain.poke(performance.now());
  const greet = () => brain.greet(performance.now());

  const v = new T.Vector3();
  const screenBox: IslandTsu["screenBox"] = (cam, W, H) => {
    if (!shown || pop <= 0.05) return null;
    root.updateWorldMatrix(true, true);
    const m = cardOf(showing).m,
      P = metaOf(showing);
    /* the figure's own box inside the picture: feet line to top, left to right edge */
    const toPx = (x: number, y: number): [number, number] => {
      v.set(x, y, 0);
      m.localToWorld(v);
      v.project(cam);
      return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
    };
    const foot = 1 - (P.foot + 1) / P.h,
      l = P.x0 / P.w - 0.5,
      r = P.x1 / P.w - 0.5;
    const [ax, ay] = toPx(l, foot),
      [bx, by] = toPx(r, 1);
    return { x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax), h: Math.abs(by - ay) };
  };

  const theme = (night: boolean) => {
    bookObj.theme(night);
    IDS.forEach((id) => cards[id].mat.color.set(night ? 0xe2e6ff : 0xffffff));
    night0 = night;
    Object.values(pcards).forEach((c) => c.mat.color.set(night ? 0xe2e6ff : 0xffffff));
    puffs.forEach((p) => p.m.color.set(night ? 0xb9c0e6 : 0xf1e3cc));
  };

  const dispose = () => {
    glider.dispose();
    bookObj.dispose();
    alive = false;
    parent.remove(root);
    parent.remove(shadow);
    puffs.forEach((p) => {
      parent.remove(p.o);
      p.m.dispose();
    });
    geo.dispose();
    IDS.forEach((id) => {
      cards[id].mat.dispose();
      if (cards[id].tex) cards[id].tex.dispose();
    });
    dropPoses();
    shGeo.dispose();
    shMat.dispose();
    shTex.dispose();
    puffGeo.dispose();
    zs.forEach((z) => z.m.dispose());
    zTex.dispose();
    if (shown) hooks.onShown(false);
  };

  return {
    setPictures,
    update,
    jump,
    poke,
    greet,
    hold,
    release,
    dip,
    hop,
    wobble,
    spin,
    point,
    book,
    /** the little clay book's group while it is on the ground, so the stage can let a tap on it open the story */
    bookHit: () => (bookObj.visible() ? bookObj.root : null),
    screenBox,
    dist: () => Math.hypot(px, pz + 1.4),
    /** where its feet are (x, z), so the creatures can step out of the way */
    pos: () => (shown ? { x: px, z: pz } : null),
    theme,
    dispose,
  };
}
