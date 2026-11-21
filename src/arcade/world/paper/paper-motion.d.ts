/* Types for the vendored papercraft motion kit (paper-motion.js). */
export class Spring {
  constructor(o?: { value?: number; hz?: number; zeta?: number });
  x: number; v: number; target: number;
  step(dt: number): number; set(target: number): void; reset(x?: number): this;
  readonly p: number; readonly settled: boolean;
}
export class FlapSpring {
  constructor(o?: { p?: number; size?: number; jitter?: number; quiverJitter?: number });
  p: number; v: number; target: number; atRest: boolean;
  step(dt: number): number; set(target: number): void; reset(p?: number): this;
}
export function windSway(t: number, x: number, z: number, o?: { amp?: number; hz?: number; phase?: number; dir?: number; heroHeight?: number }): number;
