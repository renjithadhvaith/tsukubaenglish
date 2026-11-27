// @ts-nocheck -- checked by Learning Hub tests; three.js comes from the CDN at runtime (loadThree), so it has no types here
/* ⛰️ Tsukuba Stage (v37, 2026-11-07): a small clay diorama behind Tsunagi's greeting on Home (🧸 Clay look only).
   A floating island with Mount Tsukuba's twin peaks (Nantai west, Nyotai east) in 紫峰 violet, rice paddies,
   round trees, a little red torii, clouds and the sun (moon in dark mode).
   - Arrives once: the forested slopes, then the violet ridge rise (bounce, 120 ms apart) while the camera settles. That is the
     page's one "big moment". Then the island's Tsunagi keeps moving (2026-11, Stage 5: runs the loop, looks around,
     waves, admires the mountain, and goes on errands — a bow at the torii, a sleep in the shade of a tree, a climb
     to the saddle of Mount Tsukuba — 12 drawings a second), and little clay dragons cross the sky above the peaks
     every half minute or so. Tsunagi naps after 40 s with nobody near, which stops the drawing completely until
     someone points, taps, zooms in or scrolls back to it.
   - Point or drag over the card: the camera leans softly toward you (spring).
   - 🔍 big island (2026-11-09): drag to turn it all the way round (↺ ↻ buttons, ← → keys); pinch / wheel to zoom.
   - Tap the card (not a button): the peaks hop and the trees follow in a 40 ms ripple.
   - Draws ONLY while something moves, and never while off-screen or in a hidden tab (battery-friendly).
   - Low-end tablet, "reduce motion", 🎛️ Effects off, or no WebGL → a still drawing (SVG), no download.
   Reuses the three.js loader from Tsukuba 3D Ride (same CDN file, downloaded once).
   Parts (2026-11): island/kit.ts = clay helpers, motion curves, springs · island/scenery.ts = the island itself.
   This file keeps the camera, framing, the draw loop, interaction and the still drawing. */
import { useEffect, useRef, useState } from 'react';
import { loadThree, lowEnd } from '../games/ride3d';
import { getLook } from '../lib/look';
import { backOut, isNight, makeKit, smoothOut, spring, still } from './island/kit';
import { buildScenery } from './island/scenery';
import { makeIslandTsu, type IsleSrcs } from './island/actor';
import type { Line } from './island/talk';
import { makeTalkDriver } from './island/talkDriver';
import { FlatIsleTsunagi } from './island/FlatTsunagi';
import { openTsunagiDay } from './tsunagiday/open';
import { openKoiBook } from './koibook/open';
import { openTsunagiHouse } from './tsunagihouse/open';
import { openTsunagiPlanet } from './open';
import { openKakashiFilm } from './kakashi/open';
import { poseSrc } from '../data/tsunagiPoses';
/* ⚡ the storybook scenes (koibook/scenes.ts) load when a book is opened, not with Home (15 Nov 2026) */
import { KAKASHI_TITLE, KAKASHI_PAGES } from './kakashi/tale';
import { critterBy } from '../data/critterTales';
import { playCritter } from '../lib/critters';

/** the island's own Tsunagi: its V-sign standing picture and running frames (front ×4, back ×3), recoloured for the town skin */
export type IsleTsu = IsleSrcs & {
  /** town-skin colour ('' = her own cobalt) and the recolouring function (tintedSrc in tsunagi.tsx). Recolouring is done
      here, only once the 3D island is running, so low-end tablets and the still drawing never pay for it. */
  color: string; tint: (src: string, color: string) => Promise<string>;
};
type IsleLink = { hit: HTMLButtonElement; say: HTMLDivElement; get: () => IsleTsu | null };

/** true while the 🧸 Clay look is on (updates when the teacher switches the look) */
export function useClayLook(): boolean {
  const [on, setOn] = useState(() => getLook() === 'clay');
  useEffect(() => { const f = () => setOn(getLook() === 'clay'); window.addEventListener('ua-look', f); return () => window.removeEventListener('ua-look', f); }, []);
  return on;
}

function makeStage(T: any, host: HTMLElement, card: HTMLElement, onReady: () => void, link: IsleLink) {
  const low = lowEnd();
  const renderer = new T.WebGLRenderer({ antialias: !low, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.domElement.className = 'tsu-stage-canvas'; renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1.6, 0.5, 120);

  const kit = makeKit(T, scene);
  const scenery = buildScenery(T, scene, kit);
  const { peaks, trees } = scenery;

  /* ---- camera, framing and springs ---- */
  const S = { yaw: -0.28, pitch: 0.3, dist: 26, tYaw: -0.28, tPitch: 0.3, tDist: 26, vYaw: 0, vPitch: 0, vDist: 0, hop: 1, vHop: 0 };
  const BASE_YAW = -0.28, BASE_PITCH = 0.3, DIST = 26;
  /* 🔄 360° turning (2026-11-09): in the 🔍 big island, drag to turn the island all the way round (and a little up
     and down) — the back of Mount Tsukuba has the terraced rice fields and a farmhouse. orbit = how far it has been
     turned; lean = the soft hover tilt on the home page. The camera aims at BASE + orbit + lean. */
  const O = { yaw: 0, pitch: 0, leanYaw: 0, leanPitch: 0, turned: false };
  const PITCH_MIN = 0.1, PITCH_MAX = 0.9;
  const aim = () => {
    S.tYaw = BASE_YAW + O.yaw + O.leanYaw;
    S.tPitch = Math.max(PITCH_MIN, Math.min(PITCH_MAX, BASE_PITCH + O.pitch + O.leanPitch));
  };
  const calm = still();
  let W = 1, H = 1, intro0 = calm ? -1 : performance.now();
  /* half the island's on-screen width, as a share of the frame height (measured: ≈0.64, plus a little air) */
  const HALF = 0.68, GAP = 16;
  const layout = () => {
    /* the layout size (clientWidth/Height), not the on-screen box: the zoom-in animation scales the stage for a moment,
       and measuring that scaled box left the 3D view (and the tap target) about 6% off for the whole zoom */
    const r = host.getBoundingClientRect(); W = Math.max(1, host.clientWidth || Math.round(r.width)); H = Math.max(1, host.clientHeight || Math.round(r.height));
    renderer.setSize(W, H, false);
    /* wide card: the island floats on the right of the text; narrow (phone): a band at the top.
       CSS decides which (--tsu-mode) and how tall the band is (padding-top), so text and island never disagree. */
    const cs = getComputedStyle(card);
    const mode = cs.getPropertyValue('--tsu-mode').trim();
    const wide = mode !== 'narrow';
    let boxH: number, cx: number, cy: number;
    if (mode === 'zoom') {
      /* 🔍 zoomed in: the island fills the stage, centred, a little below the middle so the sky has room
         (HALF already includes a little air, so on a tall phone the island may reach the side edges) */
      boxH = Math.max(120, Math.min(H * 0.86, (W * 1.04) / (2 * HALF))); cx = W / 2; cy = H * 0.53;
    } else if (wide) {
      /* right edge of everything that is not the stage (Tsunagi, bubble, buttons, story) */
      let textR = 0;
      card.querySelectorAll(':scope > :not(.tsu-stage-3d), .tsu-bubble').forEach((el: Element) => { textR = Math.max(textR, el.getBoundingClientRect().right - r.left); });
      const room = W - GAP - Math.max(textR + GAP, W * 0.5); /* never cross the text, never past the middle */
      boxH = Math.max(H * 0.5, Math.min(H * 0.98, room / (2 * HALF)));
      cx = W - GAP - boxH * HALF; cy = H * 0.5;
    } else {
      const band = Math.max(80, parseFloat(cs.paddingTop) || W / 1.5);
      boxH = Math.min(band - 8, W / 1.5); cx = W / 2; cy = boxH * 0.5 + 4;
    }
    const FH = boxH, FW = boxH * 1.6;
    cam.aspect = FW / FH; cam.setViewOffset(FW, FH, FW / 2 - cx, FH / 2 - cy, W, H); cam.updateProjectionMatrix();
    /* Where the island's lower right corner is: the 🔍 and 📖 buttons hang from it (CSS reads these).
       Clamped so both buttons always land inside the stage: the pair needs 44 + 8 + 44 px of width and 44 px of
       height, and before the clamp a short card could push them off the top-left corner, where nothing could be
       tapped. CSS has its own sane default for these two, so the buttons also work before the first layout(). */
    const BTN = 44, PAIR = BTN * 2 + 8;
    host.style.setProperty('--isle-x', Math.round(Math.max(PAIR + 4, Math.min(W - 8, cx + boxH * HALF * 0.92))) + 'px');
    host.style.setProperty('--isle-y', Math.round(Math.max(BTN + 8, Math.min(H - 8, cy + boxH * 0.42))) + 'px');
  };
  /* 🤏 pinch zoom (2026-11): the camera can come closer (S.tDist) and look at another spot on the island (F), both on
     soft springs so zooming glides instead of jumping */
  const ZMIN = 8.5;
  const F = { x: 0, z: 0, tx: 0, tz: 0 };
  const place = () => {
    const cp = Math.cos(S.pitch);
    cam.position.set(F.x + Math.sin(S.yaw) * cp * S.dist, 1.4 + Math.sin(S.pitch) * S.dist, F.z + Math.cos(S.yaw) * cp * S.dist);
    cam.lookAt(F.x, 1.6 - (1 - (S.dist - ZMIN) / (DIST - ZMIN)) * 1.1, F.z); /* closer = look a little lower, at the ground */
  };

  let raf = 0, timer = 0, visible = true, alive = true, paused = false;
  /* 🐻 the island's Tsunagi moves in stop-motion: 12 drawings a second ("on twos"), like clay animation. When only
     Tsunagi is moving, the stage draws 12 times a second (a timer, not every screen refresh); camera springs, the hop
     and the arrival still draw every frame. */
  const ACTOR_MS = 83;
  const frame = (now: number) => {
    raf = 0; if (!alive) return;
    let busy = false;
    /* intro: peaks rise one after another, camera settles (≈1.2 s, once) */
    if (intro0 > 0) {
      const t = now - intro0;
      peaks.forEach((p, i) => { const k = Math.min(1, Math.max(0, (t - 120 - i * 40 * 3) / 500)); p.scale.set(1, 0.04 + 0.96 * backOut(k), 1); });
      const k = Math.min(1, t / 1200); const e = smoothOut(k);
      S.dist = 38 - (38 - DIST) * e; S.pitch = 0.08 + (BASE_PITCH - 0.08) * e; S.tDist = S.dist;
      if (t < 1300) busy = true; else { intro0 = 0; S.dist = S.tDist = DIST; }
    } else if (!calm) {
      const sk = big() ? 0.16 : 0.06; /* dragging the big island round follows the finger closely */
      let r = spring(S.yaw, S.vYaw, S.tYaw, sk, 0.72 + (big() ? 0 : 0.08)); S.yaw = r[0]; S.vYaw = r[1];
      r = spring(S.pitch, S.vPitch, S.tPitch, sk, 0.72 + (big() ? 0 : 0.08)); S.pitch = r[0]; S.vPitch = r[1];
      r = spring(S.hop, S.vHop, 1, 0.22, 0.8); S.hop = r[0]; S.vHop = r[1];
      if (!card.classList.contains('tsu-zoom') && (S.tDist !== DIST || F.tx || F.tz)) { S.tDist = DIST; F.tx = 0; F.tz = 0; }
      if (!card.classList.contains('tsu-zoom') && (O.yaw || O.pitch)) resetOrbit();
      /* the pinch-zoom glide */
      S.dist += (S.tDist - S.dist) * 0.2; F.x += (F.tx - F.x) * 0.2; F.z += (F.tz - F.z) * 0.2;
      if (Math.abs(S.tDist - S.dist) + Math.abs(F.tx - F.x) + Math.abs(F.tz - F.z) > 1e-3) busy = true;
      const sq = 1 / Math.sqrt(Math.max(0.5, S.hop));
      peaks.forEach(p => p.scale.set(sq, S.hop, sq));
      trees.forEach(tr => {
        if (tr.at && now >= tr.at) { tr.v += 0.32; tr.at = 0; }
        const q = spring(tr.s, tr.v, 1, 0.25, 0.78); tr.s = q[0]; tr.v = q[1];
        tr.o.scale.set(1 / Math.sqrt(Math.max(0.5, tr.s)), tr.s, 1 / Math.sqrt(Math.max(0.5, tr.s)));
        if (tr.at || Math.abs(tr.v) > 1e-4 || Math.abs(tr.s - 1) > 1e-4) busy = true;
      });
      if (Math.abs(S.vYaw) + Math.abs(S.vPitch) + Math.abs(S.vHop) > 1e-5 || Math.abs(S.tYaw - S.yaw) + Math.abs(S.tPitch - S.pitch) + Math.abs(S.hop - 1) > 1e-4) busy = true;
    } else {
      /* 🎛️ Effects off: no springs, the island simply is where it was turned to */
      if (!card.classList.contains('tsu-zoom') && (O.yaw || O.pitch)) resetOrbit();
      S.yaw = S.tYaw; S.pitch = S.tPitch;
    }
    const tq = calm ? now : Math.floor(now / ACTOR_MS) * ACTOR_MS; /* stop-motion time for Tsunagi */
    const awake = tsu.update(tq, { yaw: S.yaw, pitch: S.pitch, hop: peaks[0].scale.y, introT: intro0 > 0 ? now - intro0 : null, calm });
    /* 🐉 the dragons cross the sky on the same 12-a-second clay clock. They never fly while 🎛️ Effects are off,
       and once Tsunagi has settled into its nap no new one sets off — so the nap still stops the drawing. */
    const flying = !calm && scenery.dragons.update(tq, awake);
    /* 🦊 the island's little residents breathe while the stage is already drawing; they never ask for a frame
       of their own, so they cost nothing and freeze with everything else during the nap */
    if (!calm) scenery.critters.update(tq, tsu.pos(), S.yaw); /* the creatures go about their day (and step out of Tsunagi's way) */
    const moving = awake || flying;
    place(); renderer.render(scene, cam); placeHit();
    /* dev only (stripped from production builds): hand a full-resolution still of the canvas to a waiting browser check */
    if (import.meta.env.DEV) { const w = window as any; if (w.__tsuSnapWant) { const cb = w.__tsuSnapWant; w.__tsuSnapWant = null; cb(renderer.domElement.toDataURL('image/png'), hit.getBoundingClientRect(), host.getBoundingClientRect()); } }
    if (!visible || document.hidden || paused) return; /* off-screen, hidden tab or comic open: stop; kick() starts again */
    if (busy) raf = requestAnimationFrame(frame);
    else if (moving) timer = window.setTimeout(() => { timer = 0; kick(); }, ACTOR_MS - (now - tq));
  };
  const kick = () => { if (!raf && alive && !paused) { if (timer) { clearTimeout(timer); timer = 0; } raf = requestAnimationFrame(frame); } };

  /* 🐻 the island's own Tsunagi (island/actor.ts). The tap target is a real button over the picture
     (keyboard and screen readers reach it too); while the picture is hidden, so is the button. */
  const hit = link.hit;
  const tsu = makeIslandTsu(T, scenery.island, { calm,
    onShown: on => { hit.hidden = !on; },
    kick: () => kick(),
    /* Tsunagi stops to admire the mountain: the peaks answer with a tiny hop */
    onAdmire: () => { if (!calm && intro0 <= 0) { S.vHop -= 0.05; kick(); } },
  });
  const theme = () => { scenery.theme(); tsu.theme(isNight()); };
  theme();
  let hitKey = '';
  /* 💬 the conversation's caption, just above Tsunagi (kept inside the stage) */
  const sayEl = link.say;
  const placeSay = (b: { x: number; y: number; w: number; h: number }) => {
    if (sayEl.hidden) return;
    const sw = sayEl.offsetWidth, sh = sayEl.offsetHeight;
    const x = Math.round(Math.max(6, Math.min(W - sw - 6, b.x + b.w / 2 - sw / 2))), y = Math.round(Math.max(6, b.y - sh - 10));
    sayEl.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    sayEl.style.setProperty('--tail-x', Math.round(Math.max(14, Math.min(sw - 14, b.x + b.w / 2 - x))) + 'px');
  };
  /* who the caption bubble points at: Tsunagi (null) or a creature that was just tapped */
  let sayAt: any = null;
  const v3 = new T.Vector3();
  const toScreen = (o: any, up: number) => { o.updateWorldMatrix(true, false); v3.setFromMatrixPosition(o.matrixWorld); v3.y += up; v3.project(cam); return { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H, z: v3.z }; };
  if (import.meta.env.DEV) (window as any).__isleDbg = () => ({ /* dev only: where things are, for browser checks */
    critters: scenery.critters.actors.map(a2 => ({ key: a2.key, ...toScreen(a2.root, 0.25 * (a2.root.scale.y || 1)) })),
    dist: S.dist, tDist: S.tDist, fx: F.x, fz: F.z, W, H, touch: host.style.touchAction });
  const critterBox = (o: any) => { const top = toScreen(o, o.userData.critter === 'dragon' ? 0.5 : o.userData.critter === 'house' ? 1.25 : 0.62 * (o.scale.y || 1)); return { x: top.x - 18, y: top.y, w: 36, h: 36 }; };
  const placeHit = () => {
    const b = tsu.screenBox(cam, W, H);
    if (sayAt) placeSay(critterBox(sayAt)); else if (b) placeSay(b);
    if (!b) return;
    const MIN = 48; /* never a smaller target than a finger */
    const w = Math.max(MIN, b.w), h = Math.max(MIN, b.h); /* the figure itself (measured), at least a finger wide */
    const x = Math.round(b.x + b.w / 2 - w / 2), y = Math.round(b.y + b.h - h);
    const key = x + ',' + y + ',' + Math.round(w) + ',' + Math.round(h); if (key === hitKey) return; hitKey = key;
    hit.style.transform = 'translate(' + x + 'px,' + y + 'px)'; hit.style.width = Math.round(w) + 'px'; hit.style.height = Math.round(h) + 'px';
  };
  /* 💬 Stage 4A: the three-tap conversation (island/talk.ts). The stage only carries out its effects: move Tsunagi,
     show the caption, speak with the voice pack only (sayPackOnly: a missing clip = caption only, never the tablet voice).
     The conversation has its own small clock (10 a second, only while it is going on), so it also works when nothing
     is being drawn (🎛️ Effects off). */
  /* the caption bubble above the 3D Tsunagi (the conversation itself runs in island/talkDriver.ts + talk.ts) */
  const caption = (line: Line | null, at: any = null) => {
    sayAt = line ? at : null;
    if (!line) { sayEl.hidden = true; sayEl.textContent = ''; return; }
    sayEl.replaceChildren(); const en = document.createElement('b'); en.lang = 'en'; en.textContent = line.en;
    const ja = document.createElement('span'); ja.lang = 'ja'; ja.textContent = line.ja; sayEl.append(en, ja);
    sayEl.hidden = false; const b = at ? critterBox(at) : tsu.screenBox(cam, W, H); if (b) placeSay(b);
  };
  const driver = makeTalkDriver({
    hold: tsu.hold, release: tsu.release, dip: tsu.dip, hop: tsu.hop, wobble: tsu.wobble, spin: tsu.spin, point: tsu.point, book: tsu.book,
    caption, kick: () => kick(),
    comic: closed => { void openTsunagiDay(closed); }, /* 📖 Tsunagi's Day; "See you tomorrow!" when it closes */
  }, '3d');
  const resetTalk = (why: string) => driver.reset(why);
  const onHit = () => { tsu.poke(); driver.tap(); kick(); };
  hit.addEventListener('click', onHit);

  /* interaction (on the whole greeting card; buttons and Tsunagi keep their own taps) */
  const onMove = (e: PointerEvent) => {
    if (calm || intro0 > 0) return;
    tsu.poke();
    const r = host.getBoundingClientRect(); const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    const k = big() ? 0 : 1; /* 🔍 big island: no hover tilt — dragging turns it there, and it holds still under a finger */
    O.leanYaw = Math.max(-1, Math.min(1, nx)) * 0.22 * k; O.leanPitch = -Math.max(-1, Math.min(1, ny)) * 0.06 * k; aim(); kick();
  };
  const onLeave = () => { O.leanYaw = 0; O.leanPitch = 0; aim(); kick(); };
  /* turn the island (radians; + = the island turns to the left on screen) */
  const turnBy = (dy: number, dp = 0) => {
    O.yaw += dy; O.pitch = Math.max(PITCH_MIN - BASE_PITCH, Math.min(PITCH_MAX - BASE_PITCH, O.pitch + dp));
    if (Math.abs(dy) + Math.abs(dp) > 0.02 && !O.turned) { O.turned = true; host.classList.add('is-turned'); }
    aim(); if (calm) { S.yaw = S.tYaw; S.pitch = S.tPitch; } tsu.poke(); kick();
  };
  /* back to the usual front view, the short way round (so it never spins several laps home) */
  const resetOrbit = () => {
    const laps = Math.round(O.yaw / (2 * Math.PI));
    if (laps) { S.yaw -= laps * 2 * Math.PI; }
    O.yaw = 0; O.pitch = 0; O.turned = false; host.classList.remove('is-turned'); aim();
  };
  /* 🦊🐇🦝🐦📖 Tapping the island itself (2026-11). A ray from the camera through the finger finds the creature or the
     clay book under it — no extra buttons, nothing to see until a child touches one.
       creature, 1st tap  → it turns to the class, hops, makes its OWN animal sound and shows a caption
       creature, 2nd tap  → its two-panel tale opens in the storybook (data/critterTales.ts)
       the clay book      → 🎏 Tsunagi and the Koi opens
     The caption is the same bubble Tsunagi uses, so it needs no new furniture on screen. */
  const ray = new T.Raycaster(); const ndc = new T.Vector2();
  let tapKey = ''; let tapAt = 0; let sayT = 0;
  const critterSay = (c: { hi: { en: string; ja: string } }, at: any) => {
    caption({ en: c.hi.en, ja: c.hi.ja }, at);
    if (sayT) clearTimeout(sayT);
    sayT = window.setTimeout(() => { sayT = 0; caption(null); }, 3600);
  };
  const islandTap = (e: PointerEvent): boolean => {
    const r = host.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1; ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, cam);
    /* small things are hard to hit with a finger, so a tap counts for the nearest creature (or the book) within a
       finger's reach of it on screen, not only when it lands exactly on the model */
    const px = e.clientX - r.left, py = e.clientY - r.top; const REACH = Math.max(34, Math.min(W, H) * 0.07);
    const near = (o: any, up: number) => { const q = toScreen(o, up); return q.z > 1 ? 1e9 : Math.hypot(q.x - px, q.y - py); };
    /* ☀️ the sun (moon at night): ONE tap is enough — it is a door to 🪐 Tsunagi's Planet (TsunagiPlanet.tsx). It sits alone
       in the sky, so a tap near it (a finger's reach) counts too; nothing else up there could be meant. */
    const sn = scenery.sun;
    if (sn && (ray.intersectObject(sn, false).length || near(sn, 0) < REACH * 1.3)) {
      tapKey = ''; if (sayT) { clearTimeout(sayT); sayT = 0; } caption(null); resetTalk('sun'); void openTsunagiPlanet(); return true;
    }
    /* 🏠 Tsunagi's house: the 1st tap says whose house it is, the 2nd tap (within 6 s) goes inside */
    const hs = scenery.house;
    /* only when you can SEE the house: from the front it hides behind the mountain, and a tap there is the mountain's */
    const inHouse = (o: any) => { while (o) { if (o === hs) return true; o = o.parent; } return false; };
    const firstHit = ray.intersectObject(scenery.island, true)[0];
    const houseSeen = () => {
      hs.updateWorldMatrix(true, false); const hp = new T.Vector3().setFromMatrixPosition(hs.matrixWorld); hp.y += 0.4;
      const r2 = new T.Raycaster(cam.position.clone(), hp.clone().sub(cam.position).normalize()); r2.camera = cam; /* sprites (the nap z's) need it */
      const h2 = r2.intersectObject(scenery.island, true)[0]; return !!h2 && inHouse(h2.object);
    };
    if (hs && ((firstHit && inHouse(firstHit.object)) || (near(hs, 0.5) < REACH && houseSeen()))) {
      const now = performance.now();
      if (tapKey === 'house' && now - tapAt < 6000) { tapKey = ''; if (sayT) { clearTimeout(sayT); sayT = 0; } caption(null); resetTalk('house'); void openTsunagiHouse(); return true; }
      tapKey = 'house'; tapAt = now; void playCritter('knock');
      critterSay({ hi: { en: "This is Tsunagi's house! Tap again to go in.", ja: 'ツナギの家だよ！もう一度タップして中へ。' } }, hs);
      return true;
    }
    /* 🧑‍🌾 Kakashi the scarecrow (in the terraces behind the mountain): the 1st tap says hello with a sparrow's chirp,
       the 2nd tap (within 6 s) opens his film, "On watch for 24 hours". Like the house, only when you can SEE him. */
    const sc = scenery.scarecrow;
    if (sc) {
      /* "is this object part of the scarecrow?" (the thin pole, the coat, the hat are all separate meshes) */
      const inSc = (o: any) => { while (o) { if (o === sc) return true; o = o.parent; } return false; };
      /* can the camera see him? tried on several points (pole, coat, face, hat): the old test used ONE point on the thin
         pole, which a paddy bank in front of him can hide even while the coat and hat are plainly on screen */
      const scSeen = () => {
        sc.updateWorldMatrix(true, false); const base = new T.Vector3().setFromMatrixPosition(sc.matrixWorld);
        return [0.35, 0.45, 0.6, 0.7].some(up => {
          const p = base.clone(); p.y += up;
          const rc = new T.Raycaster(cam.position.clone(), p.clone().sub(cam.position).normalize()); rc.camera = cam; /* sprites (the nap z's) need it: without it three.js threw “reading 'matrixWorld'” */
          const h = rc.intersectObject(scenery.island, true)[0];
          return !h || inSc(h.object);
        });
      };
      /* a tap that lands exactly on what the finger sees is enough; a tap NEAR him (he is small) needs him in view */
      const direct = !!firstHit && inSc(firstHit.object);
      if (direct || (near(sc, 0.42) < REACH * 1.25 && scSeen())) {
        const now = performance.now();
        if (tapKey === 'kakashi' && now - tapAt < 6000) {
          /* 2nd tap: his storybook, like the other island tales. Its last page is a little cinema —
             tapping the screen there plays the real film (KoiBook's story.tap → openKakashiFilm). */
          tapKey = ''; if (sayT) { clearTimeout(sayT); sayT = 0; } caption(null); resetTalk('kakashi tale');
          void import('./koibook/scenes').then(S => openKoiBook(undefined, { pages: KAKASHI_PAGES, title: KAKASHI_TITLE, sound: 'bird', scenes: S.KAKASHI_SCENES, tap: { ...S.KAKASHI_TAP, run: () => openKakashiFilm() } }));
          return true;
        }
        tapKey = 'kakashi'; tapAt = now; void playCritter('bird');   /* 'bird' is the clip (sparrow.mp3 does not exist, so the old chirp was silent) */
        critterSay({ hi: { en: "I'm Kakashi, the scarecrow! Tap again to open my storybook.", ja: 'ぼくはかかしのカカシ！もう一度タップして、ぼくの絵本をひらこう。' } }, sc);
        return true;
      }
    }
    const bk = tsu.bookHit();
    if (bk && (ray.intersectObject(bk, true).length || near(bk, 0.08) < REACH * 1.2)) { resetTalk('book tapped'); void openKoiBook(); return true; }
    let found = null as null | (typeof scenery.critters.actors)[number];
    /* 🐉 the dragons count too, while one is crossing the sky (they are small and quick: a wider reach) */
    const flyers = scenery.dragons.actors();
    const tappable = [...scenery.critters.actors, ...flyers];
    const hits = ray.intersectObjects(tappable.map(a2 => a2.root), true);
    if (hits.length) { let o = hits[0].object; while (o && !o.userData.critter) o = o.parent; found = tappable.find(a2 => a2.root === o) || null; }
    if (!found) {
      let best = REACH;
      scenery.critters.actors.forEach(a2 => { const d = near(a2.root, 0.25 * (a2.root.scale.y || 1)); if (d < best) { best = d; found = a2; } });
      flyers.forEach(a2 => { const d = near(a2.root, 0) * 0.7; if (d < best) { best = d; found = a2; } });
    }
    if (!found) return false;
    const now = performance.now();
    const again = tapKey === found.key && now - tapAt < 6000;
    tapKey = found.key; tapAt = now;
    const c = critterBy(found.key); if (!c) return false;
    found.greet(now); kick();
    if (again) { /* the second tap tells the tale */
      tapKey = ''; if (sayT) { clearTimeout(sayT); sayT = 0; } caption(null); resetTalk('critter tale');
      void import('./koibook/scenes').then(S => openKoiBook(undefined, { pages: c.pages, title: c.title, sound: c.sound, scenes: S.TALE_SCENES[c.key] }));
      return true;
    }
    void playCritter(c.sound); critterSay(c, found.root);
    return true;
  };
  /* 🤏 In the 🔍 big island: pinch with two fingers (or pinch a trackpad / ctrl+wheel / plain wheel on a laptop) to
     come closer to any spot, pinch the other way to go back out, and — once closer — drag with one finger to look
     around. The browser's own page zoom is switched off there (touch-action: none), so it can never get stuck
     zoomed in. On the home page the island stays as it was (no pinch), but its creatures and book still answer taps. */
  const pts = new Map<number, { x: number; y: number; x0: number; y0: number }>();
  let pinch: null | { d0: number; dist0: number; gx: number; gz: number } = null;
  let gesture = false;           /* this touch became a pinch or a drag, so it is not a tap */
  const zoomed = () => S.tDist < DIST - 0.4;
  const groundAt = (cx: number, cy: number) => { /* the island point under a screen point (a flat plane is plenty) */
    const r = host.getBoundingClientRect(); ndc.x = ((cx - r.left) / r.width) * 2 - 1; ndc.y = -((cy - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, cam); const o = ray.ray.origin, d = ray.ray.direction; if (Math.abs(d.y) < 1e-4) return { x: F.x, z: F.z };
    const t = (0.3 - o.y) / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t };
  };
  const setZoom = (dist: number, gx: number, gz: number) => {
    S.tDist = Math.max(ZMIN, Math.min(DIST, dist));
    const k = (DIST - S.tDist) / (DIST - ZMIN); /* 0 = whole island, 1 = as close as it goes */
    const lim = 5.2; let x = gx * k, z = gz * k; const m = Math.hypot(x, z); if (m > lim) { x *= lim / m; z *= lim / m; }
    F.tx = x; F.tz = z;
    if (calm) { S.dist = S.tDist; F.x = F.tx; F.z = F.tz; } /* 🎛️ Effects off: no glide, straight there */
    tsu.poke(); kick();
  };
  const pan = (dx: number, dy: number) => {
    const k = S.dist / Math.max(200, H) * 0.9; const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw);
    let x = F.tx - (dx * cy + dy * sy) * k, z = F.tz - (-dx * sy + dy * cy) * k;
    const lim = 5.2; const m = Math.hypot(x, z); if (m > lim) { x *= lim / m; z *= lim / m; }
    F.tx = x; F.tz = z; if (calm) { F.x = x; F.z = z; } kick();
  };
  const big = () => card.classList.contains('tsu-zoom');
  const onUi = (t: HTMLElement | null) => !!(t && t.closest && t.closest('button, a, .tsu-fig, .tsu-bubble, .tsu-story, input, select, textarea'));
  const onPtrDown = (e: PointerEvent) => {
    if (intro0 > 0) return;
    const t = e.target as HTMLElement;
    if (onUi(t) || (t === card && big())) return;      /* buttons keep their own taps; the dim backdrop is not the island */
    const r = host.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    if (pts.size === 1) gesture = false;
    if (pts.size === 2 && big()) {
      const [a1, b1] = [...pts.values()]; const g = groundAt((a1.x + b1.x) / 2, (a1.y + b1.y) / 2);
      pinch = { d0: Math.max(10, Math.hypot(a1.x - b1.x, a1.y - b1.y)), dist0: S.tDist, gx: g.x, gz: g.z }; gesture = true;
    }
  };
  const onPtrMove = (e: PointerEvent) => {
    const p0 = pts.get(e.pointerId); if (!p0) return;
    const dx = e.clientX - p0.x, dy = e.clientY - p0.y; p0.x = e.clientX; p0.y = e.clientY;
    if (pinch && pts.size >= 2) {
      const [a1, b1] = [...pts.values()]; const d = Math.max(10, Math.hypot(a1.x - b1.x, a1.y - b1.y));
      setZoom(pinch.dist0 * (pinch.d0 / d), pinch.gx, pinch.gz);
      if (zoomed()) pan(dx / 2, dy / 2); /* two fingers moving together slide the view (each finger reports half) */
      return;
    }
    if (pts.size === 1 && big()) {
      if (gesture || Math.hypot(e.clientX - p0.x0, e.clientY - p0.y0) > 10) {
        gesture = true;
        /* one finger (or the mouse): turn the island round; with Shift (laptop) slide the view instead */
        if (e.shiftKey && zoomed()) pan(dx, dy);
        else turnBy(-dx * (5.2 / Math.max(320, W)), dy * 0.004);
      }
    }
  };
  const onPtrUp = (e: PointerEvent) => {
    const p0 = pts.get(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
    if (!p0 || calm || intro0 > 0) return;
    if (gesture || pts.size > 0 || Math.hypot(e.clientX - p0.x0, e.clientY - p0.y0) > 12) return; /* a pinch or a drag, not a tap */
    tsu.poke();
    if (!calm && islandTap(e)) return;
    if (!calm) islandRipple();
  };
  const onPtrCancel = (e: PointerEvent) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  const onWheel = (e: WheelEvent) => {
    /* a trackpad pinch arrives as ctrl+wheel; a plain wheel only zooms the 🔍 big island (on the home page it scrolls) */
    if (intro0 > 0) return;
    if (!big()) return; /* on the home page the wheel scrolls the page, as always */
    e.preventDefault();
    const g = groundAt(e.clientX, e.clientY);
    setZoom(S.tDist * Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), g.x, g.z);
  };
  card.addEventListener('pointerdown', onPtrDown); window.addEventListener('pointermove', onPtrMove);
  window.addEventListener('pointerup', onPtrUp); window.addEventListener('pointercancel', onPtrCancel);
  card.addEventListener('wheel', onWheel, { passive: false });
  /* the island's answer to a tap on empty ground: the peaks bounce and the trees ripple outward */
  const islandRipple = () => {
    S.vHop -= 0.16; const now = performance.now();
    trees.forEach(tr => { tr.at = now + 80 + Math.round(tr.d) * 40; });
    tsu.jump(80 + Math.round(tsu.dist()) * 40);
    kick();
  };
  /* a finger on the card wakes Tsunagi at once; what the tap DOES (a creature, the book, or the ripple) is decided
     when the finger lifts (onPtrUp), so a pinch or a drag never counts as a tap */
  const onDown = () => { if (calm || intro0 > 0) return; tsu.poke(); kick(); };
  card.addEventListener('pointermove', onMove); card.addEventListener('pointerleave', onLeave); card.addEventListener('pointerdown', onDown);
  const ro = new ResizeObserver(() => { layout(); kick(); }); ro.observe(host);
  const io = new IntersectionObserver(es => { const was = visible; visible = es.some(x => x.isIntersecting); if (visible) { if (!was) tsu.poke(); kick(); } else resetTalk('island off-screen'); }); io.observe(host);
  const onDay = (e: Event) => { paused = !!(e as CustomEvent).detail?.open; if (paused) { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (timer) { clearTimeout(timer); timer = 0; } } else kick(); };
  window.addEventListener('tsu-day', onDay);
  const onVis = () => { if (!document.hidden) kick(); else resetTalk('tab hidden'); }; document.addEventListener('visibilitychange', onVis);
  const mo = new MutationObserver(() => { theme(); kick(); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null; const onMq = () => { theme(); kick(); }; mq?.addEventListener?.('change', onMq);

  layout(); place(); renderer.render(scene, cam); onReady(); if (intro0 > 0) { intro0 = performance.now(); kick(); }

  return {
    setPictures: (p: IsleSrcs) => tsu.setPictures(p),
    poke: () => { tsu.poke(); kick(); },
    resetTalk: (why: string) => resetTalk(why),
    turn: (d: number) => turnBy(d),
    stop: () => {
    driver.dispose(); window.removeEventListener('tsu-day', onDay); if (sayT) clearTimeout(sayT);
    alive = false; if (raf) cancelAnimationFrame(raf); if (timer) clearTimeout(timer);
    hit.removeEventListener('click', onHit); hit.hidden = true; tsu.dispose();
    card.removeEventListener('pointermove', onMove); card.removeEventListener('pointerleave', onLeave); card.removeEventListener('pointerdown', onDown);
    card.removeEventListener('pointerdown', onPtrDown); window.removeEventListener('pointermove', onPtrMove);
    window.removeEventListener('pointerup', onPtrUp); window.removeEventListener('pointercancel', onPtrCancel); card.removeEventListener('wheel', onWheel);
    ro.disconnect(); io.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', onVis); mq?.removeEventListener?.('change', onMq);
    kit.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch { /* ignore */ }
    renderer.domElement.remove();
    },
  };
}

/** the still drawing: shown first, and kept when 3D is off or cannot run */
function StageSketch() {
  return (
    <svg className="tsu-stage-sketch" viewBox="0 0 320 200" aria-hidden="true" focusable="false">
      <ellipse cx="160" cy="150" rx="150" ry="26" fill="#9EDC9A" />
      <path d="M12 152 Q160 214 308 152 L250 184 Q160 222 70 184 Z" fill="#E7B98C" />
      {/* the same ridge line as the 3D model: Nantai's rounded hump (west, left), a shallow saddle,
          Nyotai's higher, sharper top (east, right), its steep east face and the long tail to the plain */}
      <defs><linearGradient id="tsu-ridge" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#A28DE8" /><stop offset="1" stopColor="#8F79DD" /></linearGradient></defs>
      <path d="M40 140 C58 129 84 114 100 105 C108 100 118 94 129 93 C136 93 141 96 148 97 C156 96 166 88 179 82 C182 80 186 79 188 81 C192 85 194 89 198 92 C210 100 240 116 280 140 Z" fill="url(#tsu-ridge)" />
      <path d="M30 147 C70 128 112 120 160 119 C208 120 250 128 290 147 Z" fill="#7FCB98" />
      <circle cx="268" cy="44" r="12" fill="#FFD45C" />
    </svg>
  );
}

export function TsukubaStage({ tsu }: { tsu?: IsleTsu | undefined } = {}) {
  const host = useRef<HTMLDivElement | null>(null);
  const hit = useRef<HTMLButtonElement | null>(null);
  const zoomBtn = useRef<HTMLButtonElement | null>(null);
  const backBtn = useRef<HTMLButtonElement | null>(null);
  const tsuRef = useRef<IsleTsu | null>(tsu || null); tsuRef.current = tsu || null;
  const say = useRef<HTMLDivElement | null>(null);
  const api = useRef<{ setPictures: (p: IsleSrcs) => void; poke: () => void; resetTalk: (why: string) => void; turn: (d: number) => void; stop: () => void } | null>(null);
  const turnL = useRef<HTMLButtonElement | null>(null);
  const turnR = useRef<HTMLButtonElement | null>(null);
  const [on3d, setOn3d] = useState(false);
  /* Stage 4C: no 3D here (low-end tablet / reduce motion, no WebGL, 3D library blocked): a flat island Tsunagi stands on
     the still drawing and has the same conversation */
  const [flat, setFlat] = useState(false);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    const el = host.current; const card = el?.parentElement; const b = hit.current; const sy = say.current; if (!el || !card || !b || !sy) return;
    if (lowEnd()) { setFlat(true); return; } /* old tablets / reduce motion: keep the drawing (+ the flat island Tsunagi) */
    let dead = false;
    loadThree().then(T => {
      if (dead) return;
      try { api.current = makeStage(T, el, card, () => setOn3d(true), { hit: b, say: sy, get: () => tsuRef.current }); } catch { setOn3d(false); setFlat(true); }
    }).catch(() => { if (!dead) setFlat(true); /* CDN blocked: keep the drawing */ });
    return () => { dead = true; if (api.current) { api.current.stop(); api.current = null; } };
  }, []);
  /* a new town skin (recoloured picture) */
  /* one key for all eight pictures, so they load again only when one really changes (a new town skin) */
  const picKey = tsu ? [tsu.color, tsu.hero, ...tsu.front, ...tsu.back].join('|') : '';
  useEffect(() => {
    const t = tsuRef.current; if (!t || !on3d || !api.current) return; /* only once the 3D island runs */
    let live = true;
    const one = (u: string) => (t.color ? t.tint(u, t.color) : Promise.resolve(u));
    void Promise.all([one(t.hero), Promise.all(t.front.map(one)), Promise.all(t.back.map(one))])
      .then(([hero, front, back]) => { if (live && api.current) api.current.setPictures({ hero, front, back, pose: (id: string) => one(poseSrc(id)) }); });
    return () => { live = false; };
  }, [picKey, on3d]);

  /* 🔍 zoom: the island (with its own Tsunagi) fills the screen; the welcome Tsunagi, bubble and buttons are hidden in place
     (visibility only, so they come back exactly where they were). Back: the ✕ Back button, Esc, or a tap on the dimmed edge. */
  useEffect(() => {
    const el = host.current; const card = el?.parentElement; if (!el || !card || !zoom) return;
    card.classList.add('tsu-zoom'); api.current?.poke(); /* zooming in wakes Tsunagi */
    api.current?.resetTalk('zoom opened');
    const root = document.documentElement; const oldOverflow = root.style.overflow; root.style.overflow = 'hidden';
    const back = () => setZoom(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); back(); return; }
      /* ← → turn the island a quarter of the way round */
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); api.current?.turn(e.key === 'ArrowLeft' ? Math.PI / 2 : -Math.PI / 2); return; }
      if (e.key !== 'Tab') return; /* keep the keyboard inside the zoomed island */
      const list = [hit.current, turnL.current, turnR.current, backBtn.current].filter((x): x is HTMLButtonElement => !!x && !x.hidden);
      if (!list.length) return;
      const i = list.indexOf(document.activeElement as HTMLButtonElement);
      const n = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : (i === -1 || i === list.length - 1 ? 0 : i + 1);
      e.preventDefault(); list[n]?.focus();
    };
    const onEdge = (e: MouseEvent) => { if (e.target === card) back(); };
    document.addEventListener('keydown', onKey); card.addEventListener('click', onEdge);
    backBtn.current?.focus({ preventScroll: true });
    return () => {
      card.classList.remove('tsu-zoom'); root.style.overflow = oldOverflow; api.current?.resetTalk('zoom closed');
      document.removeEventListener('keydown', onKey); card.removeEventListener('click', onEdge);
      /* the 🔍 button is rendered again after zooming out, so read the ref on the next frame (not a copy from now) */
      // eslint-disable-next-line react-hooks/exhaustive-deps
      requestAnimationFrame(() => zoomBtn.current?.focus({ preventScroll: true }));
    };
  }, [zoom]);
  useEffect(() => { if (!on3d) setZoom(false); }, [on3d]);

  return (
    <div ref={host} className={'tsu-stage-3d' + (on3d ? ' is-3d' : '')}
      /* 🔎 for checking a machine where the buttons misbehave: in DevTools, the stage's data-stage says whether the
         3D island is running ('3d'), whether this device fell back to the still drawing ('flat'), or whether
         three.js is still loading ('loading'). */
      data-stage={on3d ? '3d' : flat ? 'flat' : 'loading'}
      {...(zoom ? { role: 'dialog', 'aria-modal': true, 'aria-label': "Tsunagi's island" } : {})}>
      <div className="tsu-sketch-box">
        <StageSketch />
        {flat && !on3d && tsu && <FlatIsleTsunagi tsu={tsu} host={host} />}
        {/* ☀️ without 3D the still drawing's sun is the door to 🪐 Tsunagi's Planet */}
        {flat && !on3d && <button type="button" className="tsu-sun-hit" onClick={() => { void openTsunagiPlanet(); }}
          aria-label="The sun: fly to Tsunagi's Planet" title="☀️ Tsunagi's Planet · ツナギの星へ" />}
      </div>
      <button ref={hit} type="button" className="tsu-isle-hit" aria-label="Tsunagi on the island" hidden />
      <div ref={say} className="tsu-isle-say" role="status" aria-live="polite" hidden />
      {/* 📖 the clay comic. It used to wait for (on3d || flat) — so on a laptop where three.js was still loading, or
          where makeStage had failed before setting either flag, there was simply no button to press. The comic needs
          nothing from the 3D island, so it is always here. */}
      {!zoom && <button type="button" className={'u-btn tsu-day-btn' + (flat && !on3d ? ' is-flat' : '')} onClick={() => { void openTsunagiDay(); }}
        aria-label="Tsunagi's Day: read today's clay comic" title="📖 Tsunagi's Day · ツナギの一日"><span aria-hidden="true">📖</span></button>}
      {flat && !on3d && !zoom && (
        <div className="tsu-flat-doors" role="group" aria-label="Island places">
          <button type="button" className="u-btn tsu-flat-door" onClick={() => { void openTsunagiHouse(); }} title="🏡 Tsunagi's House · ツナギの家">🏡</button>
          <button type="button" className="u-btn tsu-flat-door" onClick={() => { void openKoiBook(); }} title="🎏 Tsunagi and the Koi · コイの物語">🎏</button>
          <button type="button" className="u-btn tsu-flat-door" onClick={() => { openKakashiFilm(); }} title="🌾 Kakashi 24h Film · かかしの映画">🌾</button>
        </div>
      )}
      {on3d && !zoom && <button ref={zoomBtn} type="button" className="u-btn tsu-zoom-in" onClick={() => setZoom(true)}
        aria-label="Explore the island (zoom in)" title="Explore the island · 島を見てみよう"><span aria-hidden="true">🔍</span></button>}
      {zoom && <button ref={backBtn} type="button" className="u-btn tsu-zoom-out" onClick={() => setZoom(false)}
        aria-label="Back to the home screen (zoom out)"><span aria-hidden="true">✕</span> Back <span lang="ja">もどる</span></button>}
      {/* 🔄 turn the island round (dragging does the same; ← → on a keyboard) */}
      {zoom && <div className="tsu-turn">
        <button ref={turnL} type="button" className="u-btn tsu-turn-btn" onClick={() => api.current?.turn(Math.PI / 2)}
          aria-label="Turn the island left" title="Turn · まわす"><span aria-hidden="true">↺</span></button>
        <span className="tsu-turn-hint" aria-hidden="true">Drag to turn · <span lang="ja">ドラッグでまわそう</span></span>
        <button ref={turnR} type="button" className="u-btn tsu-turn-btn" onClick={() => api.current?.turn(-Math.PI / 2)}
          aria-label="Turn the island right" title="Turn · まわす"><span aria-hidden="true">↻</span></button>
      </div>}
    </div>
  );
}

export const STAGE_CSS = `
html.ua-clay .tsu-hello.tsu-stage{ position:relative; isolation:isolate; max-width:none; min-height:17.5rem; margin:.6rem 0 1.4rem;
  padding:1.6rem clamp(1rem,3vw,2rem) 1.1rem; border:0; border-radius:34px;
  background:linear-gradient(180deg, var(--clay-sky1) 0%, var(--clay-sky2) 55%, var(--clay-sky3) 100%);
  box-shadow:var(--clay-drop), inset 0 -8px 18px rgba(38,54,120,.10), inset 0 6px 12px rgba(255,255,255,.7); }
/* The stage used to be one z-index:-1 layer. Everything inside it — including the 🔍 and 📖 buttons — was then
   painted and hit-tested behind the card's own text, which is why the two buttons could be impossible to press on
   some machines. Now the stage itself creates no stacking context (z-index:auto) and only the two picture layers go
   behind the text; the buttons, the tap target and the caption sit above it, where they can always be reached.
   --isle-x / --isle-y are the island's lower-right corner, set by layout(); the defaults here are a plain corner
   inset, so the buttons are in the right place even before the first layout() (or with no 3D at all). */
html.ua-clay .tsu-stage-3d{ position:absolute; inset:0; z-index:auto; overflow:hidden; border-radius:inherit; pointer-events:none;
  --isle-x:calc(100% - 14px); --isle-y:calc(100% - 14px); }
html.ua-clay .tsu-stage-canvas{ position:absolute; inset:0; z-index:-1; width:100%!important; height:100%!important; opacity:0; transition:opacity var(--ua-emph) var(--ua-smooth); }
html.ua-clay .tsu-stage-3d.is-3d .tsu-stage-canvas{ opacity:1; }
html.ua-clay .tsu-sketch-box{ position:absolute; z-index:-1; right:3%; bottom:2%; width:min(34%, 380px); height:auto; transition:opacity var(--ua-emph) var(--ua-smooth); }
html.ua-clay .tsu-stage-sketch{ display:block; width:100%; height:auto; }
html.ua-clay .tsu-stage-3d.is-3d .tsu-sketch-box{ opacity:0; }
html.ua-clay .tsu-stage .tsu{ justify-content:flex-start; }
html.ua-clay .tsu-stage .tsu-hello-row{ justify-content:flex-start; }
html.ua-clay .tsu-stage .tsu-story{ max-width:62ch; padding:.6rem .9rem; border-radius:20px; background:color-mix(in srgb, var(--u-card) 88%, transparent); box-shadow:var(--clay-drop), var(--clay-in); }
/* --tsu-mode tells layout() which arrangement CSS chose, so the island and the text always agree */
@media (min-width:900px){
  html.ua-clay .tsu-hello.tsu-stage{ --tsu-mode:wide; }
  html.ua-clay .tsu-stage > :not(.tsu-stage-3d){ max-width:min(62%, 620px); }
  /* the bubble keeps its fixed height but fits inside the text column (it used to spill onto the island) */
  html.ua-clay .tsu-stage .tsu-bubble{ flex:1 1 auto; width:auto; min-width:0; max-width:440px; }
}
@media (max-width:899px){
  /* the island's band = this padding (layout() reads it), so the bubble never sits on the island */
  html.ua-clay .tsu-hello.tsu-stage{ --tsu-mode:narrow; padding-top:min(52vw, 14rem); }
  html.ua-clay .tsu-stage .tsu, html.ua-clay .tsu-stage .tsu-hello-row{ justify-content:center; }
  html.ua-clay .tsu-sketch-box{ left:50%; right:auto; top:.4rem; bottom:auto; transform:translateX(-50%); width:min(70%, 300px); }
}
/* 🐻 the island's own Tsunagi: the tap target over the picture (placed by the stage) */
html.ua-clay .tsu-isle-hit{ position:absolute; left:0; top:0; z-index:3; margin:0; padding:0; border:0; border-radius:42% 42% 30% 30%;
  background:transparent; box-shadow:none; cursor:pointer; pointer-events:auto; -webkit-tap-highlight-color:transparent; }
html.ua-clay .tsu-isle-hit[hidden]{ display:none!important; }
html.ua-clay .tsu-isle-hit:focus-visible{ outline:3px solid var(--u-gold,#f5b400); outline-offset:3px; }
/* 🔍 zoom in: a small round clay button at the island's lower right (layout() sets --isle-x / --isle-y) */
/* 💬 the island Tsunagi's caption (Stage 4A): a small clay bubble above Tsunagi, placed by the stage */
html.ua-clay .tsu-isle-say{ position:absolute; left:0; top:0; z-index:5; box-sizing:border-box; width:max-content; max-width:min(250px, 72%);
  padding:.45rem .75rem .5rem; border-radius:16px; pointer-events:none; text-align:left;
  background:linear-gradient(180deg, var(--tsu-bub-top, var(--clay-top, #fff)), var(--tsu-bub-bottom, var(--u-card, #fff)));
  color:var(--tsu-bub-ink, var(--u-ink, #1F2547)); box-shadow:var(--tsu-bub-drop, var(--clay-drop)), var(--tsu-bub-in, var(--clay-in));
  font:800 clamp(.85rem, 1.9vw, 1rem)/1.25 var(--u-display, "Fredoka", system-ui); animation:tsuPop 250ms cubic-bezier(.34,1.56,.64,1) both; }
html.ua-clay .tsu-isle-say[hidden]{ display:none!important; }
html.ua-clay .tsu-isle-say b{ display:block; font-weight:800; }
html.ua-clay .tsu-isle-say [lang=ja]{ display:block; margin-top:.1rem; font-weight:600; font-size:.8em; color:var(--tsu-bub-ja, inherit); opacity:var(--tsu-bub-ja-op, .8); }
html.ua-clay .tsu-isle-say::after{ content:""; position:absolute; left:var(--tail-x, 50%); bottom:-6px; width:12px; height:12px; transform:translateX(-50%) rotate(45deg);
  background:var(--tsu-bub-bottom, var(--u-card, #fff)); border-radius:0 0 3px 0; }
@media (prefers-reduced-motion: reduce){ html.ua-clay .tsu-isle-say{ animation:none; } }
/* Placed with left/top from the island's corner, then pulled back by their own size with the CSS translate property.
   (The old rule fed --isle-x to translate(), where a percentage means a share of the BUTTON, not of the stage — so
   the moment --isle-x was missing the pair jumped to the top-left corner, half of it outside the card.) */
html.ua-clay .tsu-zoom-in{ position:absolute; left:var(--isle-x); top:var(--isle-y); translate:-100% -100%;
  z-index:4; pointer-events:auto; width:44px; height:44px; min-width:0; min-height:0; margin:0; padding:0!important;
  border-radius:50%!important; display:grid; place-items:center; font-size:1.25rem; line-height:1; }
/* 📖 Tsunagi's Day (the clay comic), straight away: beside the 🔍 on the 3D island, on the still drawing's corner without 3D */
html.ua-clay .tsu-day-btn{ position:absolute; left:calc(var(--isle-x) - 52px); top:var(--isle-y); translate:-100% -100%;
  z-index:4; pointer-events:auto; width:44px; height:44px; min-width:0; min-height:0; margin:0; padding:0!important;
  border-radius:50%!important; display:grid; place-items:center; font-size:1.2rem; line-height:1; }
/* ☀️ the still drawing's sun (no 3D): a round tap target over it, a soft glow so it can be found */
html.ua-clay .tsu-sun-hit{ position:absolute; left:83.75%; top:22%; translate:-50% -50%; width:44px; height:44px; min-width:0; min-height:0; margin:0; padding:0;
  border:0; border-radius:50%; background:transparent; cursor:pointer; pointer-events:auto; box-shadow:0 0 0 0 rgba(255,212,92,.55); animation:tsuSunGlow 2.4s ease-in-out infinite; }
html.ua-clay .tsu-sun-hit:focus-visible{ outline:3px solid var(--u-gold,#f5b400); outline-offset:2px; }
@keyframes tsuSunGlow{ 50%{ box-shadow:0 0 0 10px rgba(255,212,92,0); } }
@media (prefers-reduced-motion: reduce){ html.ua-clay .tsu-sun-hit{ animation:none; } }
html.ua-clay .tsu-day-btn.is-flat{ left:auto; top:auto; right:3%; bottom:2%; translate:none; }
html.ua-clay .tsu-flat-doors{ position:absolute; left:3%; bottom:2%; z-index:4; display:flex; gap:.35rem; pointer-events:auto; }
html.ua-clay .tsu-flat-door{ width:38px; height:38px; min-width:0; min-height:0; margin:0; padding:0!important; border-radius:50%!important; display:grid; place-items:center; font-size:1.05rem; line-height:1; }
/* zoomed: the stage leaves the card and fills the screen over a dimmed page; the card keeps its size and place */
html.ua-clay .tsu-hello.tsu-stage.tsu-zoom{ --tsu-mode:zoom; z-index:1000; contain:none; overflow:visible; }
html.ua-clay .tsu-zoom > :not(.tsu-stage-3d){ visibility:hidden; }
html.ua-clay .tsu-zoom::before{ content:""; position:fixed; inset:0; z-index:-2; background:rgba(14,20,56,.55); animation:tsuZoomFade var(--ua-fast) var(--ua-smooth) both; }
html.ua-clay .tsu-zoom .tsu-stage-3d{ position:fixed; inset:max(10px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left));
  z-index:0; border-radius:28px; pointer-events:auto; touch-action:none;
  background:linear-gradient(180deg, var(--clay-sky1) 0%, var(--clay-sky2) 55%, var(--clay-sky3) 100%);
  box-shadow:var(--clay-drop), inset 0 -8px 18px rgba(38,54,120,.10), inset 0 6px 12px rgba(255,255,255,.7);
  animation:tsuZoomIn var(--ua-emph) var(--ua-smooth) both; }
@media (min-width:700px){ html.ua-clay .tsu-zoom .tsu-stage-3d{ inset:clamp(16px, 4vh, 40px) clamp(16px, 5vw, 72px); } }
html.ua-clay .tsu-zoom-out{ position:absolute; top:12px; right:12px; z-index:6; margin:0; pointer-events:auto; }
html.ua-clay .tsu-zoom .tsu-stage-3d{ cursor:grab; }
html.ua-clay .tsu-zoom .tsu-stage-3d:active{ cursor:grabbing; }
/* 🔄 the turn buttons + a one-line hint, bottom centre of the big island (the hint goes once the island has been turned) */
html.ua-clay .tsu-turn{ position:absolute; left:50%; bottom:max(12px, env(safe-area-inset-bottom)); translate:-50% 0; z-index:6;
  display:flex; align-items:center; gap:.5rem; pointer-events:none; }
html.ua-clay .tsu-turn-btn{ pointer-events:auto; width:48px; height:48px; min-width:0; min-height:0; margin:0; padding:0!important;
  border-radius:50%!important; display:grid; place-items:center; font-size:1.45rem; line-height:1; }
html.ua-clay .tsu-turn-hint{ padding:.35rem .7rem; border-radius:999px; white-space:nowrap;
  background:color-mix(in srgb, var(--u-card, #fff) 85%, transparent); color:var(--u-ink, #1F2547);
  font:700 .85rem/1.2 var(--u-display, "Fredoka", system-ui); box-shadow:var(--clay-drop);
  transition:opacity var(--ua-emph, .4s) var(--ua-smooth, ease); }
html.ua-clay .tsu-turn-hint [lang=ja]{ font-weight:600; opacity:.8; }
html.ua-clay .tsu-stage-3d.is-turned .tsu-turn-hint{ opacity:0; }
@media (max-width:420px){ html.ua-clay .tsu-turn-hint{ font-size:.75rem; } }
html.ua-clay .tsu-zoom-out [lang=ja]{ font-size:.8em; opacity:.8; }
@keyframes tsuZoomIn{ from{ opacity:0; transform:scale(.94); } }
@keyframes tsuZoomFade{ from{ opacity:0; } }
@media (prefers-reduced-motion: reduce){ html.ua-clay .tsu-zoom .tsu-stage-3d, html.ua-clay .tsu-zoom::before{ animation:none; } }
@media (prefers-reduced-motion: reduce){ html.ua-clay .tsu-stage-canvas, html.ua-clay .tsu-sketch-box{ transition:none; } }
`;
(function start() {
  if (typeof document === 'undefined' || document.getElementById('ua-stage-css')) return;
  const st = document.createElement('style'); st.id = 'ua-stage-css'; st.textContent = STAGE_CSS; document.head.appendChild(st);
})();
