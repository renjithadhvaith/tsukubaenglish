import { BoatState, WaterCurrent, WaterRipple } from './types';
import { LANDMARKS, isPointInWater, resolveRiverCollision } from './riverLayout';

export const BOAT_RADIUS = 23;
const BOAT_TOUCH_EXCLUSION = 22;

export interface WaterStepResult {
  bumped: boolean;
  bumpX: number;
  bumpY: number;
  speed: number;
}

export class WaterPhysics {
  public boat: BoatState;
  public currents: WaterCurrent[] = [];
  public ripples: WaterRipple[] = [];
  private wakeTimer = 0;

  constructor() {
    this.boat = this.createInitialBoat();
  }

  private createInitialBoat(): BoatState {
    return {
      x: LANDMARKS.dock.moorX,
      y: LANDMARKS.dock.moorY,
      vx: 0,
      vy: 0,
      angle: 0,
      bobPhase: 0,
      glowTimer: 0,
      wake: [],
    };
  }

  public reset(): void {
    this.boat = this.createInitialBoat();
    this.currents = [];
    this.ripples = [];
    this.wakeTimer = 0;
  }

  /** Returns true if a world point is directly on top of the boat (player steers water, not boat). */
  public isTouchingBoat(wx: number, wy: number): boolean {
    const dx = wx - this.boat.x;
    const dy = wy - this.boat.y;
    return dx * dx + dy * dy <= BOAT_TOUCH_EXCLUSION * BOAT_TOUCH_EXCLUSION;
  }

  /** Creates an expanding ripple on the water that gently pushes the boat away from the tap. */
  public addTapRipple(wx: number, wy: number): boolean {
    if (this.isTouchingBoat(wx, wy)) return false;
    if (!isPointInWater(wx, wy, -20)) return false;

    this.ripples.push({
      x: wx,
      y: wy,
      radius: 10,
      maxRadius: 215,
      age: 0,
      maxAge: 1.35,
      strength: 1.0,
      pushed: false,
    });

    // Keep list bounded for performance
    if (this.ripples.length > 24) {
      this.ripples.shift();
    }
    return true;
  }

  /** Creates a visible fading water current along a swipe/drag stroke. */
  public addCurrentStroke(wx: number, wy: number, dx: number, dy: number, dt: number): boolean {
    if (this.isTouchingBoat(wx, wy)) return false;
    if (!isPointInWater(wx, wy, -24)) return false;

    const dist = Math.hypot(dx, dy);
    if (dist < 2.5) return false;

    const safeDt = Math.max(0.014, Math.min(0.08, dt));
    const rawSpeed = dist / safeDt;
    const cappedSpeed = Math.min(480, Math.max(115, rawSpeed * 0.58));
    const ux = dx / dist;
    const uy = dy / dist;

    this.currents.push({
      x: wx,
      y: wy,
      vx: ux * cappedSpeed,
      vy: uy * cappedSpeed,
      radius: 180,
      age: 0,
      maxAge: 2.7,
      strength: 1.0,
    });

    if (this.currents.length > 72) {
      this.currents.shift();
    }
    return true;
  }

  /** Adds a subtle decorative splash ripple (no push force) when bumping a bank or rock. */
  public addAmbientRipple(wx: number, wy: number, maxRadius = 62): void {
    this.ripples.push({
      x: wx,
      y: wy,
      radius: 6,
      maxRadius,
      age: 0,
      maxAge: 0.75,
      strength: 0,
      pushed: true,
    });
  }

  public triggerBoatGlow(duration = 1.8): void {
    this.boat.glowTimer = Math.max(this.boat.glowTimer, duration);
  }

  public step(dt: number): WaterStepResult {
    const boat = this.boat;
    boat.bobPhase += dt * 2.25;
    if (boat.glowTimer > 0) {
      boat.glowTimer = Math.max(0, boat.glowTimer - dt);
    }

    let ax = 0;
    let ay = 0;

    // 1. Update & apply water currents (slowly fading directional streams)
    for (let i = this.currents.length - 1; i >= 0; i--) {
      const c = this.currents[i];
      c.age += dt;
      if (c.age >= c.maxAge) {
        this.currents.splice(i, 1);
        continue;
      }
      const life = 1 - c.age / c.maxAge;
      const fade = life * life; // Smooth ease-out decay
      // Gently drift current center forward along its own flow
      c.x += c.vx * dt * 0.14 * fade;
      c.y += c.vy * dt * 0.14 * fade;

      const dx = boat.x - c.x;
      const dy = boat.y - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist < c.radius) {
        const falloff = 1 - dist / c.radius;
        const influence = falloff * falloff * fade * 4.2;
        ax += (c.vx - boat.vx * 0.3) * influence;
        ay += (c.vy - boat.vy * 0.3) * influence;
      }
    }

    // 2. Update & apply expanding tap ripples (gentle radial push away from tap point)
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.age += dt;
      if (r.age >= r.maxAge) {
        this.ripples.splice(i, 1);
        continue;
      }
      const t = r.age / r.maxAge;
      const easeOut = 1 - Math.pow(1 - t, 2.2);
      const prevRadius = r.radius;
      r.radius = 10 + (r.maxRadius - 10) * easeOut;

      if (r.strength > 0 && !r.pushed) {
        const dx = boat.x - r.x;
        const dy = boat.y - r.y;
        const dist = Math.hypot(dx, dy);
        // Apply impulse as the expanding ripple wavefront reaches the boat
        if (dist > 10 && dist <= r.maxRadius + 24 && r.radius >= dist - 28 && prevRadius <= dist + 24) {
          r.pushed = true;
          const distFactor = Math.max(0.28, 1 - dist / (r.maxRadius + 30));
          const impulse = 225 * distFactor * r.strength;
          boat.vx += (dx / dist) * impulse;
          boat.vy += (dy / dist) * impulse;
        }
      }
    }

    // 3. Integrate boat velocity with smooth water drag and gentle max speed cap
    boat.vx += ax * dt;
    boat.vy += ay * dt;

    const drag = Math.exp(-1.18 * dt);
    boat.vx *= drag;
    boat.vy *= drag;

    const speed = Math.hypot(boat.vx, boat.vy);
    const maxSpeed = 245;
    if (speed > maxSpeed) {
      boat.vx = (boat.vx / speed) * maxSpeed;
      boat.vy = (boat.vy / speed) * maxSpeed;
    } else if (speed < 1.2) {
      boat.vx = 0;
      boat.vy = 0;
    }

    // 4. Advance position and softly resolve bank/rock/island collisions
    boat.x += boat.vx * dt;
    boat.y += boat.vy * dt;

    const col = resolveRiverCollision(boat.x, boat.y, BOAT_RADIUS);
    let bumped = false;
    let bumpX = boat.x;
    let bumpY = boat.y;

    if (col.collided) {
      boat.x = col.x;
      boat.y = col.y;
      const vn = boat.vx * col.nx + boat.vy * col.ny;
      if (vn < 0) {
        // Soft cushioned bounce + smooth sliding along bank/rock
        const restitution = 0.36;
        boat.vx -= (1 + restitution) * vn * col.nx;
        boat.vy -= (1 + restitution) * vn * col.ny;
        // Slight tangential damping
        boat.vx *= 0.88;
        boat.vy *= 0.88;

        if (-vn > 24) {
          bumped = true;
          bumpX = boat.x - col.nx * BOAT_RADIUS;
          bumpY = boat.y - col.ny * BOAT_RADIUS;
          this.addAmbientRipple(bumpX, bumpY, 54);
        }
      }
    }

    // 5. Smoothly turn boat to face its movement direction
    const finalSpeed = Math.hypot(boat.vx, boat.vy);
    if (finalSpeed > 7) {
      const targetAngle = Math.atan2(boat.vy, boat.vx);
      let diff = targetAngle - boat.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const turnRate = Math.min(1, dt * (2.6 + finalSpeed * 0.025));
      boat.angle += diff * turnRate;
    }

    // 6. Emit subtle water wake trail behind the stern
    this.wakeTimer += dt;
    if (finalSpeed > 18 && this.wakeTimer >= 0.055) {
      this.wakeTimer = 0;
      const sternX = boat.x - Math.cos(boat.angle) * 18;
      const sternY = boat.y - Math.sin(boat.angle) * 18;
      boat.wake.push({ x: sternX, y: sternY, alpha: Math.min(0.65, finalSpeed / 190) });
      if (boat.wake.length > 26) {
        boat.wake.shift();
      }
    }
    for (let i = boat.wake.length - 1; i >= 0; i--) {
      boat.wake[i].alpha -= dt * 0.45;
      if (boat.wake[i].alpha <= 0) {
        boat.wake.splice(i, 1);
      }
    }

    return { bumped, bumpX, bumpY, speed: finalSpeed };
  }
}
