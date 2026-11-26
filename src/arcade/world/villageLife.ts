/* 🏡 Living Tsukuba Village (25 Nov 2026) — tap-for-surprise miniatures & passing village travellers.
   Drawn as tiny cut-paper shapes on the existing cheap live layer (`S.live`), NEVER repainting the static base world:
   - Hard cap: at most `MAX_EXTRA_MOVERS = 2` active movers (surprises + Tsunagi pose bounce + passing traveller) at once.
   - Tap surprises (nothing moves until tapped; one per spot at a time; tapping again while active is a no-op):
       • House: 4 cream paper chimney smoke puffs rise from the thatched roof ridge.
       • Paddy: a little green frog leaps out of the rice paddy with splash rings.
       • Torii: a golden shrine bell swings under the crossbeam (tiny chime if sound is already on).
       • River: a vermilion-and-cream carp leaps in an arc with water rings.
       • Mount Tsukuba: the ropeway gondola slides up the cable to Nyotai summit and back.
       • Tsunagi: swaps to an existing clay pose (cheer / happy / peace) with a springy bounce, then back (nothing drawn over her).
   - Village life passing by: every 12–20 s (never during the intro, never with reduced motion), ONE paper traveller crosses
     a path, paddy, or sky (student on bicycle, small village bus, paddy tractor, or seasonal kite — never kite in winter dusk).
     Tapping the traveller triggers a tiny reaction (bell ring-ring, bus beeps, tractor puffs, kite loop-the-loop). */

import { freeSpot, fracOf, heightToTop, landmarkAt, nodeAt, routeBetween, riverLine, worldAt, type Pt, type WorldLayout } from './worldLayout';

function mulberry32(seed = 1): () => number {
  let a = (seed >>> 0) || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic rice-paddy rectangles `[cx, cz, w, d]`, shared between ground printing and tap/tractor hit-testing. */
export function computePaddies(L: WorldLayout, zBot: number, halfAt: (z: number) => number): [number, number, number, number][] {
  const paddies: [number, number, number, number][] = [];
  const pr = mulberry32(17);
  const fields: [number, number][] = [];
  for (let k = 0; k < 500 && fields.length < (L.name === 'wide' ? 6 : 4); k++) {
    const cz = L.peaks.z + 7 + pr() * (zBot - L.peaks.z - 8);
    const half = halfAt(cz);
    const cx = (pr() * 2 - 1) * (half + 1);
    if (!freeSpot(L, cx, cz, 1.4) || fields.some(([a, b]) => Math.hypot(a - cx, b - cz) < 12)) continue;
    fields.push([cx, cz]);
  }
  for (const [fx, fz] of fields) {
    const cols = 2 + Math.floor(pr() * 2);
    const rows = 1 + Math.floor(pr() * 3);
    const pw = 2.4 + pr() * 1.2;
    const pd = 1.7 + pr() * 0.7;
    const lean = (pr() - 0.5) * 0.5;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const w = pw * (0.85 + pr() * 0.3);
        const cx = fx + (i - (cols - 1) / 2) * (pw + 0.35) + j * lean;
        const cz = fz + (j - (rows - 1) / 2) * (pd + 0.35);
        if (freeSpot(L, cx, cz, 0.4)) paddies.push([cx, cz, w, pd * (0.9 + pr() * 0.2)]);
      }
    }
  }
  return paddies;
}

export const MAX_EXTRA_MOVERS = 2;
export const TRAVELLER_MIN_WAIT = 12;
export const TRAVELLER_MAX_WAIT = 20;

export type SeasonName = 'spring' | 'summer' | 'autumn' | 'winter';
export type MoodName = 'day' | 'dusk';

export type SurpriseSpot = 'house' | 'paddy' | 'torii' | 'river' | 'mountain';
export type TravellerKind = 'bicycle' | 'bus' | 'tractor' | 'kite';
export type TapSoundKind = 'torii-bell' | 'splash' | 'bicycle-bell' | 'bus-beep' | 'tractor-puff' | 'kite-whoosh' | 'tsunagi-pop';

export type ActiveSurprise = {
  spot: SurpriseSpot;
  x: number;
  z: number;
  t: number;
  dur: number;
};

export type TsunagiBounce = {
  poseIdx: number;
  t: number;
  dur: number;
};

export type ActiveTraveller = {
  kind: TravellerKind;
  pts: Pt[];
  cum: number[];
  total: number;
  yBase: number;
  t: number;
  dur: number;
  reacted: boolean;
  reactT: number;
};

export type VillageLifeState = {
  surprises: ActiveSurprise[];
  tsunagi: TsunagiBounce | null;
  traveller: ActiveTraveller | null;
  nextTravellerIn: number;
  spawnSeq: number;
  poseSeq: number;
};

export type TapOutcome = {
  triggered: SurpriseSpot | 'tsunagi' | 'traveller';
  sound: TapSoundKind | null;
};

const SURPRISE_DUR: Record<SurpriseSpot, number> = {
  house: 2.35,
  paddy: 1.55,
  torii: 2.0,
  river: 1.65,
  mountain: 3.0,
};

function det01(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function nextWaitSec(seq: number): number {
  return TRAVELLER_MIN_WAIT + det01(seq * 17 + 5) * (TRAVELLER_MAX_WAIT - TRAVELLER_MIN_WAIT);
}

export function createVillageLife(initialSeed = 1): VillageLifeState {
  return {
    surprises: [],
    tsunagi: null,
    traveller: null,
    nextTravellerIn: nextWaitSec(initialSeed),
    spawnSeq: initialSeed,
    poseSeq: 0,
  };
}

export function resetVillageLife(life: VillageLifeState): void {
  life.surprises.length = 0;
  life.tsunagi = null;
  life.traveller = null;
  life.nextTravellerIn = nextWaitSec(++life.spawnSeq);
}

/** Count of extra live movers currently active (hard-capped at `MAX_EXTRA_MOVERS = 2`). */
export function activeMoverCount(life: VillageLifeState): number {
  return life.surprises.length + (life.tsunagi ? 1 : 0) + (life.traveller ? 1 : 0);
}

/** Traveller kinds allowed for `(season, mood)`: no tractor in winter snow, no kite in winter dusk. */
export function allowedTravellers(season: SeasonName, mood: MoodName): TravellerKind[] {
  const list: TravellerKind[] = ['bicycle', 'bus'];
  if (season !== 'winter') list.push('tractor');
  if (!(season === 'winter' && mood === 'dusk')) list.push('kite');
  return list;
}

function buildPolyline(pts: Pt[]): { pts: Pt[]; cum: number[]; total: number } {
  const cum: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as Pt, b = pts[i] as Pt;
    total += Math.hypot(b[0] - a[0], b[1] - a[1]);
    cum.push(total);
  }
  return { pts, cum, total: Math.max(0.01, total) };
}

function samplePoly(tr: Pick<ActiveTraveller, 'pts' | 'cum' | 'total'>, u: number): { x: number; z: number; dx: number; dz: number } {
  const d = Math.max(0, Math.min(1, u)) * tr.total;
  let i = 0;
  while (i < tr.cum.length - 2 && (tr.cum[i + 1] ?? 0) < d) i++;
  const a = tr.pts[i] as Pt, b = tr.pts[Math.min(tr.pts.length - 1, i + 1)] as Pt;
  const c0 = tr.cum[i] ?? 0, c1 = tr.cum[i + 1] ?? c0;
  const f = c1 > c0 ? (d - c0) / (c1 - c0) : 0;
  return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, dx: b[0] - a[0], dz: b[1] - a[1] };
}

export function spawnTraveller(
  life: VillageLifeState,
  L: WorldLayout,
  zBot: number,
  halfAt: (z: number) => number,
  season: SeasonName,
  mood: MoodName,
  forcedKind?: TravellerKind,
): ActiveTraveller | null {
  if (life.traveller || activeMoverCount(life) >= MAX_EXTRA_MOVERS) return null;
  const allowed = allowedTravellers(season, mood);
  const seq = ++life.spawnSeq;
  const kind = forcedKind && allowed.includes(forcedKind)
    ? forcedKind
    : (allowed[seq % allowed.length] as TravellerKind);
  const rev = det01(seq * 31) < 0.5;

  let rawPts: Pt[];
  let yBase = 0;
  let dur = 7.2;

  if (kind === 'bicycle') {
    const r = routeBetween(L, 'library', 'arcade');
    rawPts = r.length >= 2 ? (rev ? [...r].reverse() : r) : [nodeAt(L, 'library'), nodeAt(L, 'home')];
    dur = 6.8;
  } else if (kind === 'bus') {
    const r = routeBetween(L, 'map', 'discovery');
    rawPts = r.length >= 2 ? (rev ? [...r].reverse() : r) : [nodeAt(L, 'map'), nodeAt(L, 'discovery')];
    dur = 7.6;
  } else if (kind === 'tractor') {
    const paddies = computePaddies(L, zBot, halfAt);
    const pad = paddies.length > 0 ? paddies[seq % paddies.length] : null;
    if (pad) {
      const [cx, cz, pw, pd] = pad as [number, number, number, number];
      const zRow = cz + pd * 0.42;
      rawPts = rev ? [[cx + pw * 0.65, zRow], [cx - pw * 0.65, zRow]] : [[cx - pw * 0.65, zRow], [cx + pw * 0.65, zRow]];
    } else {
      rawPts = [[-12, -2], [-5, -2]];
    }
    dur = 7.8;
  } else {
    // Kite drifting gently high across the valley
    const half = L.across * 0.44;
    const zSky = L.peaks.z + 7.5 + det01(seq * 13) * 5;
    rawPts = rev ? [[half, zSky], [-half, zSky + 1.2]] : [[-half, zSky], [half, zSky + 1.2]];
    yBase = 5.4;
    dur = 8.4;
  }

  /* 26 Nov 2026: the bicycle and the bus no longer pop into / out of the air in the middle of the map: they ride in from
     the nearest edge of the page, follow their path, then ride on off the other edge, at the same speed as before */
  if (kind === 'bicycle' || kind === 'bus') {
    const speed = buildPolyline(rawPts).total / dur;
    const offEdge = (q: Pt): Pt => { const h = halfAt(q[1]) + 4; return [q[0] < 0 ? -h : h, q[1]]; };
    rawPts = [offEdge(rawPts[0] as Pt), ...rawPts, offEdge(rawPts[rawPts.length - 1] as Pt)];
    dur = buildPolyline(rawPts).total / speed;
  }
  const poly = buildPolyline(rawPts);
  const tr: ActiveTraveller = {
    kind,
    pts: poly.pts,
    cum: poly.cum,
    total: poly.total,
    yBase,
    t: 0,
    dur,
    reacted: false,
    reactT: 0,
  };
  life.traveller = tr;
  return tr;
}

/** Advance active surprises, Tsunagi bounce, and the 12–20 s traveller clock. Never spawns during intro or calm motion. */
export function stepVillageLife(
  life: VillageLifeState,
  dt: number,
  opts: {
    calm: boolean;
    introActive: boolean;
    L: WorldLayout;
    zBot: number;
    halfAt: (z: number) => number;
    season: SeasonName;
    mood: MoodName;
  },
): void {
  if (opts.calm) {
    if (life.surprises.length || life.tsunagi || life.traveller) resetVillageLife(life);
    return;
  }

  for (let i = life.surprises.length - 1; i >= 0; i--) {
    const s = life.surprises[i]!;
    s.t += dt;
    if (s.t >= s.dur) life.surprises.splice(i, 1);
  }

  if (life.tsunagi) {
    life.tsunagi.t += dt;
    if (life.tsunagi.t >= life.tsunagi.dur) life.tsunagi = null;
  }

  if (life.traveller) {
    if (opts.introActive) {
      life.traveller = null;
    } else {
      life.traveller.t += dt;
      if (life.traveller.reacted) life.traveller.reactT += dt;
      if (life.traveller.t >= life.traveller.dur) {
        life.traveller = null;
        life.nextTravellerIn = nextWaitSec(++life.spawnSeq);
      }
    }
  } else if (!opts.introActive && activeMoverCount(life) < MAX_EXTRA_MOVERS) {
    life.nextTravellerIn -= dt;
    if (life.nextTravellerIn <= 0) {
      const spawned = spawnTraveller(life, opts.L, opts.zBot, opts.halfAt, opts.season, opts.mood);
      if (!spawned) life.nextTravellerIn = 2.0;
    }
  }
}

/** Current position of the passing traveller (including kite loop offset when tapped). */
export function travellerWorldPos(tr: ActiveTraveller): { x: number; y: number; z: number; dir: 1 | -1 } {
  const u = Math.max(0, Math.min(1, tr.t / tr.dur));
  const s = samplePoly(tr, u);
  const dir: 1 | -1 = s.dx >= 0 ? 1 : -1;
  let x = s.x, y = tr.yBase, z = s.z;
  if (tr.kind === 'kite') {
    y += Math.sin(tr.t * 1.9) * 0.32;
    if (tr.reacted && tr.reactT < 1.1) {
      const a = (tr.reactT / 1.1) * Math.PI * 2;
      x += Math.sin(a) * 0.9 * dir;
      y += (1 - Math.cos(a)) * 0.85;
    }
  } else if (tr.reacted && tr.reactT < 0.7) {
    const p = tr.reactT / 0.7;
    y += Math.abs(Math.sin(p * Math.PI * 2)) * 0.36 * (1 - p * 0.4);
  }
  return { x, y, z, dir };
}

function isRiverHit(L: WorldLayout, wx: number, wz: number): boolean {
  const [px, pz] = L.at.rivers;
  return riverLine(L).dist(wx, wz) < 2.6 || Math.hypot((wx - px) / 5.4, (wz - pz) / 3.4) < 1;
}

/** Hit-test a canvas tap `(fx, fy)` in `[0..1]` and start at most one surprise (respecting `MAX_EXTRA_MOVERS = 2`). */
export function tapVillageWorld(
  life: VillageLifeState,
  opts: {
    calm: boolean;
    introActive: boolean;
    L: WorldLayout;
    zBot: number;
    halfAt: (z: number) => number;
    fx: number;
    fy: number;
    lockedIds: Set<string>;
    poseCount: number;
  },
): TapOutcome | null {
  if (opts.calm || opts.introActive) return null;
  const { L, fx, fy, lockedIds } = opts;

  // 1. Tap an active passing traveller -> tiny reaction (adds 0 new movers!)
  if (life.traveller && !life.traveller.reacted) {
    const pos = travellerWorldPos(life.traveller);
    const [tx, ty] = fracOf(L, pos.x, pos.y + 0.7, pos.z);
    if (Math.hypot(fx - tx, (fy - ty) * L.aspect) < 0.055) {
      life.traveller.reacted = true;
      life.traveller.reactT = 0;
      const snd: TapSoundKind =
        life.traveller.kind === 'bicycle' ? 'bicycle-bell'
        : life.traveller.kind === 'bus' ? 'bus-beep'
        : life.traveller.kind === 'tractor' ? 'tractor-puff'
        : 'kite-whoosh';
      return { triggered: 'traveller', sound: snd };
    }
  }

  // Enforce strict <= 2 simultaneous extra movers cap before starting any new mover
  if (activeMoverCount(life) >= MAX_EXTRA_MOVERS) return null;

  const [wx, wz] = worldAt(L, fx, fy);
  const [hx, hz] = L.at.home;
  const homeOpen = !lockedIds.has('home');

  const hasSpot = (sp: SurpriseSpot) => life.surprises.some(s => s.spot === sp);
  const startSpot = (spot: SurpriseSpot, x: number, z: number, sound: TapSoundKind | null = null): TapOutcome | null => {
    if (hasSpot(spot)) return null;
    life.surprises.push({ spot, x, z, t: 0, dur: SURPRISE_DUR[spot] });
    return { triggered: spot, sound };
  };

  // 2–4. Home Village spots (Tsunagi, Torii gate, Farmhouse): pick whichever landmark the tap is closest to
  if (homeOpen) {
    const [lmx, lmz] = landmarkAt(L, 'home');
    const [tsx, tsy] = fracOf(L, hx + 1.0, 1.3, hz + 0.6);
    const [trx, try_] = fracOf(L, hx + 3.4, 1.45, hz - 0.4);
    const [hsx, hsy] = fracOf(L, lmx, 2.1, lmz);
    const dTsu = opts.poseCount > 0 ? Math.hypot(fx - tsx, (fy - tsy) * L.aspect) : Infinity;
    const dTorii = Math.hypot(fx - trx, (fy - try_) * L.aspect);
    const dHouse = Math.hypot(fx - hsx, (fy - hsy) * L.aspect);
    const best = Math.min(dTsu, dTorii, dHouse);
    if (best < 0.062) {
      if (best === dTsu && dTsu < 0.036) {
        if (life.tsunagi) return null;
        const poseIdx = (life.poseSeq++) % opts.poseCount;
        life.tsunagi = { poseIdx, t: 0, dur: 2.3 };
        return { triggered: 'tsunagi', sound: 'tsunagi-pop' };
      }
      if (best === dTorii && dTorii < 0.044) {
        return startSpot('torii', hx + 3.4, hz - 0.4, 'torii-bell');
      }
      if (dHouse < 0.062) {
        return startSpot('house', lmx, lmz, null);
      }
    }
  }

  // 5. Mount Tsukuba twin peaks -> ropeway car slides up the cable and back
  const pk = L.peaks;
  if ((fy < 0.23 && Math.abs(fx - 0.5) < 0.36) || (wz < pk.z + 3.6 && Math.abs(wx - pk.x) < L.across * 0.38)) {
    return startSpot('mountain', pk.x, pk.z - 1.2, null);
  }

  // 6. River or pond -> carp jumps
  if (isRiverHit(L, wx, wz)) {
    return startSpot('river', wx, wz, 'splash');
  }

  // 7. Rice paddy -> frog jumps out with a splash ring
  const paddies = computePaddies(L, opts.zBot, opts.halfAt);
  for (const pad of paddies) {
    const [cx, cz, pw, pd] = pad as [number, number, number, number];
    if (Math.abs(wx - cx) <= pw / 2 + 0.45 && Math.abs(wz - cz) <= pd / 2 + 0.45) {
      return startSpot('paddy', wx, wz, 'splash');
    }
  }

  return null;
}

/** Check whether pointer `(fx, fy)` hovers any interactive map spot (for cursor feedback). */
export function canTapVillageSpot(
  life: VillageLifeState,
  L: WorldLayout,
  zBot: number,
  halfAt: (z: number) => number,
  fx: number,
  fy: number,
  lockedIds: Set<string>,
): boolean {
  if (life.traveller) {
    const pos = travellerWorldPos(life.traveller);
    const [tx, ty] = fracOf(L, pos.x, pos.y + 0.7, pos.z);
    if (Math.hypot(fx - tx, (fy - ty) * L.aspect) < 0.055) return true;
  }
  const [wx, wz] = worldAt(L, fx, fy);
  const [hx, hz] = L.at.home;
  if (!lockedIds.has('home')) {
    const [tsx, tsy] = fracOf(L, hx + 1.0, 1.3, hz + 0.6);
    if (Math.hypot(fx - tsx, (fy - tsy) * L.aspect) < 0.048) return true;
    const [trx, try_] = fracOf(L, hx + 3.4, 1.45, hz - 0.4);
    if (Math.hypot(fx - trx, (fy - try_) * L.aspect) < 0.052) return true;
    const [lmx, lmz] = landmarkAt(L, 'home');
    const [hsx, hsy] = fracOf(L, lmx, 2.1, lmz);
    if (Math.hypot(fx - hsx, (fy - hsy) * L.aspect) < 0.068) return true;
  }
  if (fy < 0.23 && Math.abs(fx - 0.5) < 0.36) return true;
  if (isRiverHit(L, wx, wz)) return true;
  const paddies = computePaddies(L, zBot, halfAt);
  return paddies.some(([cx, cz, pw, pd]) => Math.abs(wx - cx) <= pw / 2 + 0.45 && Math.abs(wz - cz) <= pd / 2 + 0.45);
}

/** Tsunagi's vertical springy bounce offset (`y` in world units) and active pose index (`-1` = default `001-wave`). */
export function tsunagiTapPoseState(life: VillageLifeState): { poseIdx: number; bounceY: number } {
  const b = life.tsunagi;
  if (!b) return { poseIdx: -1, bounceY: 0 };
  const u = Math.max(0, Math.min(1, b.t / b.dur));
  // Hop up (0..0.24) into cheerful pose, hold (0.24..0.76), hop back (0.76..1.0) into 001-wave
  let bounceY = 0;
  if (u < 0.24) bounceY = Math.sin((u / 0.24) * Math.PI) * 0.85;
  else if (u > 0.76) bounceY = Math.sin(((u - 0.76) / 0.24) * Math.PI) * 0.72;
  const poseIdx = u < 0.88 ? b.poseIdx : -1;
  return { poseIdx, bounceY };
}

/* ------------------------------------------------------------------------- cheap live-layer paper drawing */

export function drawVillageLife(
  S: any,
  g: CanvasRenderingContext2D,
  L: WorldLayout,
  life: VillageLifeState,
  mood: MoodName,
): void {
  const unit = S.canvas.width / S.view.across;

  // 1. Draw active tap surprises
  for (const s of life.surprises) {
    const u = Math.max(0, Math.min(1, s.t / s.dur));
    if (s.spot === 'house') {
      // 4 soft cut-paper smoke puffs curling up from the farmhouse ridge
      for (let k = 0; k < 4; k++) {
        const start = k * 0.14;
        const p = (u - start) / (1 - start * 0.7);
        if (p <= 0 || p >= 1) continue;
        const wx = s.x - 1.15 + p * 1.45 + Math.sin(p * 5 + k) * 0.22;
        const wy = 4.15 + p * 3.1;
        const [sx, sy, kk] = S.proj(wx, wy, s.z);
        const r = Math.max(3, unit * kk * (0.26 + p * 0.42));
        const alpha = Math.sin(p * Math.PI) * 0.88;
        g.save();
        g.globalAlpha = alpha;
        g.fillStyle = '#faf6ec';
        g.strokeStyle = 'rgba(74,48,32,0.55)';
        g.lineWidth = Math.max(1, unit * kk * 0.05);
        g.beginPath();
        g.arc(sx, sy, r, 0, Math.PI * 2);
        g.arc(sx + r * 0.55, sy + r * 0.12, r * 0.72, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
      }
    } else if (s.spot === 'paddy') {
      // Splash rings + little green paper frog leaping in an arc
      const [gx, gy, gk] = S.proj(s.x, 0.03, s.z);
      for (const ring of [1, 0.58]) {
        g.strokeStyle = `rgba(250,244,226,${0.85 * (1 - u)})`;
        g.lineWidth = Math.max(1.3, unit * gk * 0.09);
        g.beginPath();
        g.ellipse(gx, gy, unit * gk * (0.3 + 1.35 * u) * ring, unit * gk * (0.18 + 0.85 * u) * ring * 0.65, 0, 0, Math.PI * 2);
        g.stroke();
      }
      if (u < 0.88) {
        const ju = u / 0.88;
        const fx = s.x + (ju - 0.5) * 1.5;
        const fy = 4 * ju * (1 - ju) * 1.55;
        const [sx, sy, kk] = S.proj(fx, fy, s.z);
        const r = Math.max(3, unit * kk * 0.34);
        g.save();
        g.translate(sx, sy);
        g.rotate((ju - 0.5) * 0.9);
        g.fillStyle = '#5eb346';
        g.strokeStyle = '#2d5222';
        g.lineWidth = Math.max(1, r * 0.14);
        g.beginPath(); g.ellipse(0, 0, r * 1.05, r * 0.72, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        // Stretched frog hind legs & bright eyes
        g.beginPath(); g.moveTo(-r * 0.8, r * 0.2); g.lineTo(-r * 1.45, r * 0.65); g.stroke();
        g.beginPath(); g.moveTo(-r * 0.7, -r * 0.1); g.lineTo(-r * 1.35, r * 0.35); g.stroke();
        g.fillStyle = '#fef9c3';
        g.beginPath(); g.arc(r * 0.55, -r * 0.42, r * 0.28, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1f2937';
        g.beginPath(); g.arc(r * 0.62, -r * 0.42, r * 0.13, 0, Math.PI * 2); g.fill();
        g.restore();
      }
    } else if (s.spot === 'torii') {
      // Golden shrine bell (suzu) swinging under the torii crossbeam + two tiny musical notes
      const [px, py, kk] = S.proj(s.x, 2.34, s.z);
      const swing = Math.sin(u * Math.PI * 7) * (1 - u) * 0.68;
      const len = Math.max(5, unit * kk * 0.62);
      const r = Math.max(3.2, unit * kk * 0.28);
      g.save();
      g.translate(px, py);
      g.rotate(swing);
      g.strokeStyle = '#c9452e';
      g.lineWidth = Math.max(1.5, r * 0.28);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.stroke();
      g.fillStyle = '#f5c242';
      g.strokeStyle = '#5a3a18';
      g.lineWidth = Math.max(1, r * 0.16);
      g.beginPath(); g.arc(0, len * 0.62, r, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.7, len * 0.68); g.lineTo(r * 0.7, len * 0.68); g.stroke();
      g.restore();
      // Tiny golden chime sparks
      for (const side of [-1, 1]) {
        const nx = px + side * unit * kk * (0.55 + u * 0.9);
        const ny = py - unit * kk * (0.2 + u * 0.85);
        g.save();
        g.globalAlpha = Math.sin(u * Math.PI) * 0.9;
        g.fillStyle = '#f2b544';
        g.beginPath(); g.arc(nx, ny, Math.max(2, r * 0.35), 0, Math.PI * 2); g.fill();
        g.restore();
      }
    } else if (s.spot === 'river') {
      // Water splash rings + vermilion-and-cream koi carp arcing out of the river
      const [gx, gy, gk] = S.proj(s.x, 0.03, s.z);
      g.strokeStyle = `rgba(246,238,216,${0.9 * (1 - u)})`;
      g.lineWidth = Math.max(1.5, unit * gk * 0.1);
      for (const ring of [1, 0.62]) {
        g.beginPath();
        g.ellipse(gx, gy, unit * gk * (0.42 + 1.5 * u) * ring, unit * gk * (0.26 + 0.95 * u) * ring * 0.64, 0, 0, Math.PI * 2);
        g.stroke();
      }
      if (u < 0.86) {
        const ju = u / 0.86;
        const kx = s.x + (ju - 0.5) * 2.1;
        const ky = 4 * ju * (1 - ju) * 2.15;
        const [sx, sy, kk] = S.proj(kx, ky, s.z);
        const r = Math.max(4, unit * kk * 0.48);
        const pitch = Math.atan2(-(8 * ju - 4) * 0.75, 1.2);
        g.save();
        g.translate(sx, sy);
        g.rotate(pitch);
        // Tail fin
        g.fillStyle = '#f6ecd4';
        g.strokeStyle = '#4a2818';
        g.lineWidth = Math.max(1, r * 0.11);
        g.beginPath();
        g.moveTo(-r * 0.85, 0); g.lineTo(-r * 1.55, -r * 0.52); g.lineTo(-r * 1.32, 0); g.lineTo(-r * 1.55, r * 0.52);
        g.closePath(); g.fill(); g.stroke();
        // Carp body with vermilion kohaku markings
        g.fillStyle = '#fbf4e4';
        g.beginPath(); g.ellipse(0, 0, r * 1.05, r * 0.44, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#d9482e';
        g.beginPath(); g.ellipse(r * 0.22, -r * 0.06, r * 0.46, r * 0.28, 0.15, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1f2937';
        g.beginPath(); g.arc(r * 0.72, -r * 0.1, Math.max(1.2, r * 0.1), 0, Math.PI * 2); g.fill();
        g.restore();
      }
    } else if (s.spot === 'mountain') {
      // Mount Tsukuba Ropeway: cable from east shoulder station up to Nyotai summit and back
      const pk = L.peaks;
      const hB = heightToTop(L, pk.z - 1.2, 0.03);
      const wB = Math.min(hB * 3.9, L.across * 1.05);
      const p0: [number, number, number] = [pk.x + wB * 0.30, hB * 0.34, pk.z + 0.2];
      const p1: [number, number, number] = [pk.x + wB * 0.17, hB * 0.93, pk.z - 1.0];
      const [ax, ay] = S.proj(p0[0], p0[1], p0[2]);
      const [bx, by, bk] = S.proj(p1[0], p1[1], p1[2]);

      const prog = u < 0.44 ? (u / 0.44) : u < 0.56 ? 1 : 1 - ((u - 0.56) / 0.44);
      const ease = 0.5 - 0.5 * Math.cos(Math.max(0, Math.min(1, prog)) * Math.PI);
      const cx = ax + (bx - ax) * ease;
      const cy = ay + (by - ay) * ease;
      const sz = Math.max(4.5, unit * bk * 0.62);

      g.save();
      g.globalAlpha = Math.min(1, Math.sin(u * Math.PI) * 3.2);
      // Cable
      g.strokeStyle = 'rgba(46,36,34,0.72)';
      g.lineWidth = Math.max(1, sz * 0.12);
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      // Hanger arm + red/cream gondola cabin
      g.strokeStyle = '#2e2422';
      g.lineWidth = Math.max(1.2, sz * 0.15);
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + sz * 0.55); g.stroke();
      g.fillStyle = '#c9452e';
      g.fillRect(cx - sz * 0.62, cy + sz * 0.55, sz * 1.24, sz * 0.82);
      g.fillStyle = mood === 'dusk' ? '#ffd166' : '#fbf4e4';
      g.fillRect(cx - sz * 0.48, cy + sz * 0.66, sz * 0.96, sz * 0.36);
      g.strokeRect(cx - sz * 0.62, cy + sz * 0.55, sz * 1.24, sz * 0.82);
      g.restore();
    }
  }

  // 2. Draw passing village traveller (at most 1)
  const tr = life.traveller;
  if (!tr) return;
  const pos = travellerWorldPos(tr);
  const [sx, sy, kk] = S.proj(pos.x, pos.y, pos.z);
  const s = Math.max(4, unit * kk * 0.58);
  const fade = Math.min(1, tr.t / 0.35, (tr.dur - tr.t) / 0.35);

  // Soft ground shadow
  const [shx, shy, shk] = S.proj(pos.x + (tr.kind === 'kite' ? 1.1 : 0.1), 0.02, pos.z + (tr.kind === 'kite' ? 2.0 : 0.1));
  g.save();
  g.globalAlpha = fade * (tr.kind === 'kite' ? 0.14 : 0.22);
  g.fillStyle = '#4a2812';
  g.beginPath(); g.ellipse(shx, shy, unit * shk * 0.72, unit * shk * 0.24, 0, 0, Math.PI * 2); g.fill();
  g.restore();

  g.save();
  g.globalAlpha = fade;
  g.translate(sx, sy);
  g.scale(pos.dir, 1);
  g.strokeStyle = '#3a2412';
  g.lineWidth = Math.max(1, s * 0.1);
  g.lineJoin = 'round';

  if (tr.kind === 'bicycle') {
    // Two wheels, red frame, student in navy jacket & yellow school cap
    g.fillStyle = '#f6ecd4';
    g.beginPath(); g.arc(-s * 0.72, -s * 0.38, s * 0.36, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(s * 0.72, -s * 0.38, s * 0.36, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#c9452e'; g.lineWidth = Math.max(1.4, s * 0.13);
    g.beginPath(); g.moveTo(-s * 0.72, -s * 0.38); g.lineTo(0, -s * 0.92); g.lineTo(s * 0.72, -s * 0.38); g.moveTo(s * 0.42, -s * 1.18); g.lineTo(s * 0.72, -s * 0.38); g.stroke();
    // Rider
    g.fillStyle = '#2f487a'; g.strokeStyle = '#241a14'; g.lineWidth = Math.max(1, s * 0.09);
    g.beginPath(); g.ellipse(-s * 0.08, -s * 1.25, s * 0.28, s * 0.42, 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#f3d9b8';
    g.beginPath(); g.arc(s * 0.08, -s * 1.82, s * 0.24, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#f4c430';
    g.beginPath(); g.ellipse(s * 0.12, -s * 1.98, s * 0.3, s * 0.14, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
    // Tap reaction: golden bell "ring-ring" arcs!
    if (tr.reacted && tr.reactT < 0.95) {
      g.strokeStyle = '#f2b544'; g.lineWidth = Math.max(1.4, s * 0.11);
      for (const rMul of [0.35, 0.62]) {
        g.beginPath(); g.arc(s * 0.58, -s * 1.48, s * rMul, -1.2, 0.2); g.stroke();
      }
    }
  } else if (tr.kind === 'bus') {
    // Small sky-blue & cream village bus
    g.fillStyle = '#fbf3df';
    g.beginPath(); g.roundRect(-s * 1.25, -s * 1.42, s * 2.5, s * 1.18, s * 0.22); g.fill(); g.stroke();
    g.fillStyle = '#4a88c7';
    g.fillRect(-s * 1.23, -s * 0.76, s * 2.46, s * 0.5);
    g.fillStyle = mood === 'dusk' ? '#ffd166' : '#cde6f8';
    for (let k = 0; k < 3; k++) g.fillRect(-s * 1.02 + k * s * 0.72, -s * 1.26, s * 0.55, s * 0.42);
    g.fillStyle = '#2e2422';
    g.beginPath(); g.arc(-s * 0.72, -s * 0.24, s * 0.26, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(s * 0.72, -s * 0.24, s * 0.26, 0, Math.PI * 2); g.fill();
    if (tr.reacted && tr.reactT < 0.9) {
      g.strokeStyle = '#e8732c'; g.lineWidth = Math.max(1.4, s * 0.11);
      g.beginPath(); g.moveTo(s * 1.42, -s * 0.65); g.lineTo(s * 1.82, -s * 0.85);
      g.moveTo(s * 1.45, -s * 0.48); g.lineTo(s * 1.88, -s * 0.48); g.stroke();
    }
  } else if (tr.kind === 'tractor') {
    // Little vermilion paddy tractor + straw-hat farmer
    g.fillStyle = '#c9452e';
    g.fillRect(-s * 0.85, -s * 1.05, s * 1.65, s * 0.68); g.strokeRect(-s * 0.85, -s * 1.05, s * 1.65, s * 0.68);
    g.fillStyle = '#2e2422';
    g.fillRect(s * 0.45, -s * 1.48, s * 0.14, s * 0.45);
    g.beginPath(); g.arc(-s * 0.48, -s * 0.42, s * 0.42, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(s * 0.58, -s * 0.28, s * 0.28, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2d578';
    g.beginPath(); g.arc(-s * 0.28, -s * 1.42, s * 0.26, Math.PI, Math.PI * 2); g.fill(); g.stroke();
    if (tr.reacted && tr.reactT < 1.0) {
      const pu = tr.reactT / 1.0;
      g.fillStyle = `rgba(250,246,236,${1 - pu})`;
      g.beginPath(); g.arc(s * 0.52, -s * (1.65 + pu * 0.7), s * (0.2 + pu * 0.18), 0, Math.PI * 2); g.fill();
    }
  } else {
    // Paper diamond kite with crimson sun & two fluttering paper tails
    const loopSpin = tr.reacted && tr.reactT < 1.1 ? (tr.reactT / 1.1) * Math.PI * 2 : 0;
    g.rotate(-0.22 + loopSpin);
    g.fillStyle = '#fbf4e4';
    g.beginPath();
    g.moveTo(0, -s * 0.85); g.lineTo(s * 0.68, 0); g.lineTo(0, s * 0.85); g.lineTo(-s * 0.68, 0);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c9452e';
    g.beginPath(); g.arc(0, -s * 0.08, s * 0.28, 0, Math.PI * 2); g.fill();
    // Trailing ribbons
    g.strokeStyle = '#e8732c'; g.lineWidth = Math.max(1.2, s * 0.1);
    for (const off of [-0.18, 0.18]) {
      g.beginPath();
      g.moveTo(off * s, s * 0.75);
      g.quadraticCurveTo((-0.5 + off) * s, s * (1.2 + Math.sin(tr.t * 5 + off * 6) * 0.22), (-0.95 + off) * s, s * 1.65);
      g.stroke();
    }
  }
  g.restore();
}
