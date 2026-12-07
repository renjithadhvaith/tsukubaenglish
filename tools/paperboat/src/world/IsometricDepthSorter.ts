/**
 * Consistent 3/4 isometric depth ordering for Moonlit River.
 * Maps world Y coordinates into deterministic Phaser depth bands so floating islands,
 * cliffs, landmarks, vegetation, mechanical structures, koi, and the paper boat
 * overlap naturally from an elevated isometric camera.
 */
export const ISO_DEPTH = {
  BACKDROP: -10,
  SKY: 2,
  MOUNTAINS: 4,
  VALLEY_MIST: 6,
  WATER_BASE: 10,
  WATER_UNDERWATER: 12,
  WATER_CAUSTICS: 14,
  WATER_REFLECTIONS: 17,
  WATER_FOAM: 20,
  WATER_EFFECTS: 25,
  BRIDGE_SHADOW: 26,
  YSORT_BASE: 30,
  OVERHEAD_ARCH: 82,
  FOREGROUND_FRAME: 90,
  ATMOSPHERE: 94,
  SKY_LANTERNS: 96,
  HUD: 100,
} as const;

/**
 * Computes Y-sorted depth inside the [30..78] world play band.
 * Objects further south (larger y) draw in front of objects further north.
 */
export function isoDepth(y: number, layerBias = 0): number {
  const clampedY = Math.max(0, Math.min(1100, y));
  return ISO_DEPTH.YSORT_BASE + clampedY * 0.04 + layerBias;
}
