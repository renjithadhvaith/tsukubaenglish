import { Vec2 } from './types';

/** Canonical 16:9 landscape world dimensions. */
export const WORLD_W = 1600;
export const WORLD_H = 900;

/** Top horizon height where the starry night sky and distant mountain peak sit. */
export const SKY_BOTTOM_Y = 195;

export interface CircleObstacle {
  x: number;
  y: number;
  radius: number;
  kind: 'island' | 'rock' | 'pillar' | 'dock';
}

export interface RiverLandmarks {
  dock: { x: number; y: number; moorX: number; moorY: number; radius: number };
  bridge: { x: number; y: number; spanHalfH: number; passHalfW: number };
  stoneLantern: { x: number; y: number; targetX: number; targetY: number; radius: number };
  island: { x: number; y: number; radius: number; orbitMaxDist: number };
  frog: { x: number; y: number; stopRadius: number };
  torii: {
    x: number;
    y: number;
    pillarLeft: Vec2;
    pillarRight: Vec2;
    pillarRadius: number;
  };
  rocks: {
    rockA: { x: number; y: number; radius: number };
    rockB: { x: number; y: number; radius: number };
  };
  bankLanterns: Vec2[];
}

/**
 * Smooth winding riverbanks across x in [0, WORLD_W].
 * The river widens gracefully in the central basin so the boat has generous space
 * to circle the island, pass through the torii gate, and glide between the two rocks.
 */
export function getNorthBankY(x: number): number {
  const t = Math.max(0, Math.min(1, x / WORLD_W));
  // Gentle S-curve along the northern bank, staying below the mountain horizon
  const base = 248;
  const wave1 = Math.sin(t * Math.PI * 2.1 - 0.5) * 34;
  const wave2 = Math.cos(t * Math.PI * 3.8 + 0.4) * 14;
  // Dip slightly near the stone lantern promontory around x = 760
  const promontory = Math.exp(-Math.pow((x - 760) / 105, 2)) * 28;
  // Widen smoothly around the torii gate on the right
  const toriiCove = -Math.exp(-Math.pow((x - 1150) / 160, 2)) * 26;
  return base + wave1 + wave2 + promontory + toriiCove;
}

export function getSouthBankY(x: number): number {
  const t = Math.max(0, Math.min(1, x / WORLD_W));
  const base = 812;
  const wave1 = Math.sin(t * Math.PI * 1.9 + 0.6) * 30;
  const wave2 = Math.cos(t * Math.PI * 3.4 - 0.5) * 14;
  // Gentle cove around the frog lily pad (x ~ 560) and two rocks (x ~ 1210)
  const frogCove = Math.exp(-Math.pow((x - 560) / 150, 2)) * 24;
  const rockCove = Math.exp(-Math.pow((x - 1220) / 180, 2)) * 22;
  // Slightly narrower near the bridge (x ~ 410) so the bridge spans bank-to-bank cleanly
  const bridgePinch = -Math.exp(-Math.pow((x - 410) / 110, 2)) * 55;
  return Math.min(WORLD_H - 28, base + wave1 + wave2 + frogCove + rockCove + bridgePinch);
}

/**
 * Also pinch the north bank down slightly right at the bridge x = 410
 * so the red arched bridge connects organically to both riverbanks.
 */
export function getRiverNorthY(x: number): number {
  const bridgePinch = Math.exp(-Math.pow((x - 410) / 110, 2)) * 68;
  return Math.max(SKY_BOTTOM_Y + 24, getNorthBankY(x) + bridgePinch);
}

export function getRiverSouthY(x: number): number {
  return getSouthBankY(x);
}

export const LANDMARKS: RiverLandmarks = {
  dock: {
    x: 118,
    y: 590,
    moorX: 225,
    moorY: 590,
    radius: 108,
  },
  bridge: {
    x: 410,
    y: 528,
    spanHalfH: 215,
    passHalfW: 54,
  },
  stoneLantern: {
    x: 760,
    y: 236,
    targetX: 760,
    targetY: 328,
    radius: 116,
  },
  island: {
    x: 825,
    y: 558,
    radius: 76,
    orbitMaxDist: 280,
  },
  frog: {
    x: 565,
    y: 745,
    stopRadius: 122,
  },
  torii: {
    x: 1165,
    y: 382,
    pillarLeft: { x: 1112, y: 405 },
    pillarRight: { x: 1218, y: 378 },
    pillarRadius: 14,
  },
  rocks: {
    rockA: { x: 1150, y: 632, radius: 40 },
    rockB: { x: 1298, y: 716, radius: 42 },
  },
  bankLanterns: [
    { x: 185, y: 238 },
    { x: 585, y: 222 },
    { x: 965, y: 215 },
    { x: 1380, y: 220 },
    { x: 260, y: 842 },
    { x: 760, y: 848 },
    { x: 1030, y: 845 },
    { x: 1445, y: 832 },
  ],
};

export const SOLID_OBSTACLES: CircleObstacle[] = [
  { x: LANDMARKS.island.x, y: LANDMARKS.island.y, radius: LANDMARKS.island.radius, kind: 'island' },
  { x: LANDMARKS.rocks.rockA.x, y: LANDMARKS.rocks.rockA.y, radius: LANDMARKS.rocks.rockA.radius, kind: 'rock' },
  { x: LANDMARKS.rocks.rockB.x, y: LANDMARKS.rocks.rockB.y, radius: LANDMARKS.rocks.rockB.radius, kind: 'rock' },
  { x: LANDMARKS.torii.pillarLeft.x, y: LANDMARKS.torii.pillarLeft.y, radius: LANDMARKS.torii.pillarRadius, kind: 'pillar' },
  { x: LANDMARKS.torii.pillarRight.x, y: LANDMARKS.torii.pillarRight.y, radius: LANDMARKS.torii.pillarRadius, kind: 'pillar' },
];

/** Smooth closed swimming path for the orange koi fish in open water, clear of island and rocks. */
export function sampleKoiPosition(t: number): { x: number; y: number; angle: number } {
  const evalPt = (u: number): Vec2 => {
    // Graceful open-water loop circling around the central-right basin & island
    const cx = 845;
    const cy = 540;
    const rx = 215;
    const ry = 152;
    let x = cx + Math.cos(u) * rx + Math.sin(u * 2) * 28;
    let y = cy + Math.sin(u) * ry - Math.cos(u * 2) * 14;

    // Gentle clearance push from the island and rockA so koi never clips them
    for (const obs of SOLID_OBSTACLES) {
      const dx = x - obs.x;
      const dy = y - obs.y;
      const d = Math.hypot(dx, dy);
      const minD = obs.radius + 46;
      if (d < minD && d > 0.001) {
        x = obs.x + (dx / d) * minD;
        y = obs.y + (dy / d) * minD;
      }
    }
    return { x, y };
  };

  const p0 = evalPt(t);
  const p1 = evalPt(t + 0.02);
  return {
    x: p0.x,
    y: p0.y,
    angle: Math.atan2(p1.y - p0.y, p1.x - p0.x),
  };
}

/** Returns true if a world point is in the navigable water (for water-only steering). */
export function isPointInWater(x: number, y: number, margin = 0): boolean {
  if (x < 42 + margin || x > WORLD_W - 42 - margin) return false;
  const north = getRiverNorthY(x) + margin;
  const south = getRiverSouthY(x) - margin;
  if (y < north || y > south) return false;
  for (const obs of SOLID_OBSTACLES) {
    const dx = x - obs.x;
    const dy = y - obs.y;
    const minDist = obs.radius + margin;
    if (dx * dx + dy * dy < minDist * minDist) return false;
  }
  return true;
}

/**
 * Resolves soft collisions against riverbanks, left/right river ends, and solid obstacles.
 */
export function resolveRiverCollision(
  x: number,
  y: number,
  boatRadius: number
): { x: number; y: number; nx: number; ny: number; collided: boolean } {
  let rx = x;
  let ry = y;
  let nx = 0;
  let ny = 0;
  let collided = false;

  // Left/right soft river boundaries
  const minX = 68 + boatRadius;
  const maxX = WORLD_W - 58 - boatRadius;
  if (rx < minX) {
    rx = minX;
    nx += 1;
    collided = true;
  } else if (rx > maxX) {
    rx = maxX;
    nx -= 1;
    collided = true;
  }

  // North & south curved riverbanks with analytical slope normal
  const northY = getRiverNorthY(rx) + boatRadius + 4;
  if (ry < northY) {
    const slope = (getRiverNorthY(rx + 4) - getRiverNorthY(rx - 4)) / 8;
    const len = Math.hypot(-slope, 1);
    ry = northY;
    nx += -slope / len;
    ny += 1 / len;
    collided = true;
  }

  const southY = getRiverSouthY(rx) - boatRadius - 4;
  if (ry > southY) {
    const slope = (getRiverSouthY(rx + 4) - getRiverSouthY(rx - 4)) / 8;
    const len = Math.hypot(slope, -1);
    ry = southY;
    nx += slope / len;
    ny += -1 / len;
    collided = true;
  }

  // Solid circular obstacles (island, rocks, torii pillars)
  for (const obs of SOLID_OBSTACLES) {
    const dx = rx - obs.x;
    const dy = ry - obs.y;
    const dist = Math.hypot(dx, dy);
    const minDist = obs.radius + boatRadius;
    if (dist < minDist) {
      const ux = dist > 0.001 ? dx / dist : 1;
      const uy = dist > 0.001 ? dy / dist : 0;
      rx = obs.x + ux * minDist;
      ry = obs.y + uy * minDist;
      nx += ux;
      ny += uy;
      collided = true;
    }
  }

  // Wooden dock soft bumper (only on the pier planks itself, leaving moorX clear)
  if (rx < 176 + boatRadius && Math.abs(ry - LANDMARKS.dock.y) < 42 + boatRadius) {
    const dx = rx - 118;
    const dy = ry - LANDMARKS.dock.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      rx = 176 + boatRadius;
      nx += 1;
    } else {
      const sign = dy >= 0 ? 1 : -1;
      ry = LANDMARKS.dock.y + sign * (42 + boatRadius);
      ny += sign;
    }
    collided = true;
  }

  const nLen = Math.hypot(nx, ny);
  if (nLen > 0.001) {
    nx /= nLen;
    ny /= nLen;
  }

  return { x: rx, y: ry, nx, ny, collided };
}
