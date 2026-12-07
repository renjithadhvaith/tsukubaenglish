import { BoatState, KoiState, MissionDef, MissionStepType, Vec2 } from './types';
import { LANDMARKS } from './riverLayout';

export interface MissionUpdateResult {
  stepCompleted: boolean;
  missionCompleted: boolean;
  voyageCompleted: boolean;
  /** Progress in [0, 1] for continuous steps (stop_frog, around_island, follow_koi). */
  progress: number;
  activeStep: MissionStepType | null;
}

/** Returns true if segment AB intersects segment CD (used for bridge, torii gate, two rocks). */
function segmentsIntersect(a: Vec2, b: Vec2, c: Vec2, d: Vec2): boolean {
  const cross = (p: Vec2, q: Vec2, r: Vec2) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);

  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    return true;
  }
  return false;
}

function wrapAngle(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

export class MissionTracker {
  private missions: MissionDef[];
  public missionIndex = 0;
  public stepIndex = 0;
  public completedCount = 0;

  private prevBoatPos: Vec2 | null = null;
  private frogStopTimer = 0;
  private koiFollowTimer = 0;
  private islandAngleSum = 0;
  private lastIslandAngle: number | null = null;
  private cooldownTimer = 0;
  // direction steps (Learning Hub): heading change while moving, and distance sailed straight
  private turnSum = 0;
  private lastHeading: number | null = null;
  private straightStart: number | null = null;
  private straightDist = 0;

  constructor(missions: MissionDef[]) {
    this.missions = missions;
  }

  public reset(missions: MissionDef[]): void {
    this.missions = missions;
    this.missionIndex = 0;
    this.stepIndex = 0;
    this.completedCount = 0;
    this.resetStepState();
    this.prevBoatPos = null;
    this.cooldownTimer = 0;
  }

  private resetStepState(): void {
    this.frogStopTimer = 0;
    this.koiFollowTimer = 0;
    this.islandAngleSum = 0;
    this.lastIslandAngle = null;
    this.turnSum = 0;
    this.lastHeading = null;
    this.straightStart = null;
    this.straightDist = 0;
  }

  public getCurrentMission(): MissionDef | null {
    return this.missions[this.missionIndex] ?? null;
  }

  public getCurrentStep(): MissionStepType | null {
    const m = this.getCurrentMission();
    if (!m) return null;
    return m.steps[this.stepIndex] ?? null;
  }

  public getTotalMissions(): number {
    return this.missions.length;
  }

  public update(dt: number, boat: BoatState, koi: KoiState): MissionUpdateResult {
    const currPos: Vec2 = { x: boat.x, y: boat.y };
    const prevPos = this.prevBoatPos ?? currPos;
    this.prevBoatPos = { x: boat.x, y: boat.y };

    if (this.cooldownTimer > 0) {
      this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
      return {
        stepCompleted: false,
        missionCompleted: false,
        voyageCompleted: false,
        progress: 0,
        activeStep: this.getCurrentStep(),
      };
    }

    const step = this.getCurrentStep();
    if (!step) {
      return {
        stepCompleted: false,
        missionCompleted: false,
        voyageCompleted: false,
        progress: 0,
        activeStep: null,
      };
    }

    let done = false;
    let progress = 0;
    const speed = Math.hypot(boat.vx, boat.vy);

    switch (step) {
      case 'under_bridge': {
        const b = LANDMARKS.bridge;
        const spanTop: Vec2 = { x: b.x, y: b.y - b.spanHalfH };
        const spanBot: Vec2 = { x: b.x, y: b.y + b.spanHalfH };
        if (segmentsIntersect(prevPos, currPos, spanTop, spanBot)) {
          done = true;
        }
        break;
      }

      case 'through_torii': {
        const t = LANDMARKS.torii;
        if (segmentsIntersect(prevPos, currPos, t.pillarLeft, t.pillarRight)) {
          done = true;
        }
        break;
      }

      case 'between_rocks': {
        const { rockA, rockB } = LANDMARKS.rocks;
        if (segmentsIntersect(prevPos, currPos, rockA, rockB)) {
          done = true;
        }
        break;
      }

      case 'stop_frog': {
        const f = LANDMARKS.frog;
        const dist = Math.hypot(boat.x - f.x, boat.y - f.y);
        if (dist <= f.stopRadius && speed < 42) {
          this.frogStopTimer += dt;
        } else {
          this.frogStopTimer = Math.max(0, this.frogStopTimer - dt * 1.4);
        }
        progress = Math.min(1, this.frogStopTimer / 1.0);
        if (this.frogStopTimer >= 1.0) {
          done = true;
        }
        break;
      }

      case 'around_island': {
        const isl = LANDMARKS.island;
        const dist = Math.hypot(boat.x - isl.x, boat.y - isl.y);
        if (dist <= isl.orbitMaxDist) {
          const ang = Math.atan2(boat.y - isl.y, boat.x - isl.x);
          if (this.lastIslandAngle !== null) {
            const delta = wrapAngle(ang - this.lastIslandAngle);
            this.islandAngleSum += delta;
          }
          this.lastIslandAngle = ang;
        } else if (dist > isl.orbitMaxDist + 85) {
          // Gently reset if the boat sails far away from the island
          this.islandAngleSum = 0;
          this.lastIslandAngle = null;
        } else {
          this.lastIslandAngle = null;
        }
        const targetArc = 5.45; // ~312 degrees = genuine full circle around island
        progress = Math.min(1, Math.abs(this.islandAngleSum) / targetArc);
        if (Math.abs(this.islandAngleSum) >= targetArc) {
          done = true;
        }
        break;
      }

      case 'to_lantern': {
        const l = LANDMARKS.stoneLantern;
        const dPool = Math.hypot(boat.x - l.targetX, boat.y - l.targetY);
        const dLantern = Math.hypot(boat.x - l.x, boat.y - l.y);
        if (dPool <= l.radius || dLantern <= l.radius + 18) {
          done = true;
        }
        break;
      }

      case 'follow_koi': {
        const dist = Math.hypot(boat.x - koi.x, boat.y - koi.y);
        if (dist <= 165) {
          this.koiFollowTimer += dt;
        } else {
          this.koiFollowTimer = Math.max(0, this.koiFollowTimer - dt * 0.35);
        }
        const needed = 2.0;
        progress = Math.min(1, this.koiFollowTimer / needed);
        if (this.koiFollowTimer >= needed) {
          done = true;
        }
        break;
      }

      /* Learning Hub (Dec 2026): direction words. Screen y points down, so a LEFT turn (counter-clockwise on
         screen, from the boat's own view) makes the heading angle smaller. Wrong-way turns just start again. */
      case 'turn_left':
      case 'turn_right': {
        const want = step === 'turn_left' ? -1 : 1;
        if (speed > 22) {
          if (this.lastHeading !== null) this.turnSum += wrapAngle(boat.angle - this.lastHeading);
          this.lastHeading = boat.angle;
        } else {
          this.lastHeading = speed > 8 ? boat.angle : null;
        }
        if (this.turnSum * want < -1.05) this.turnSum = 0; // turned the other way a lot: start again
        const target = 1.2; // about 70 degrees
        progress = Math.max(0, Math.min(1, (this.turnSum * want) / target));
        if (this.turnSum * want >= target) done = true;
        break;
      }

      case 'go_straight': {
        if (speed > 22) {
          if (this.straightStart === null) this.straightStart = boat.angle;
          const off = Math.abs(wrapAngle(boat.angle - this.straightStart));
          if (off > 0.55) { // more than ~30 degrees off the line: a new straight line starts here
            this.straightStart = boat.angle;
            this.straightDist = 0;
          } else {
            this.straightDist += Math.hypot(currPos.x - prevPos.x, currPos.y - prevPos.y);
          }
        }
        const need = 230;
        progress = Math.min(1, this.straightDist / need);
        if (this.straightDist >= need) done = true;
        break;
      }

      case 'home_dock': {
        const d = LANDMARKS.dock;
        const dist = Math.hypot(boat.x - d.moorX, boat.y - d.moorY);
        if (dist <= d.radius) {
          done = true;
        }
        break;
      }
    }

    if (!done) {
      return {
        stepCompleted: false,
        missionCompleted: false,
        voyageCompleted: false,
        progress,
        activeStep: step,
      };
    }

    // Step completed!
    this.resetStepState();
    const currentMission = this.getCurrentMission()!;
    if (this.stepIndex + 1 < currentMission.steps.length) {
      this.stepIndex += 1;
      this.cooldownTimer = 0.25;
      return {
        stepCompleted: true,
        missionCompleted: false,
        voyageCompleted: false,
        progress: 1,
        activeStep: this.getCurrentStep(),
      };
    }

    // Entire mission completed!
    this.completedCount += 1;
    this.missionIndex += 1;
    this.stepIndex = 0;
    this.cooldownTimer = 0.85;

    const voyageCompleted = this.missionIndex >= this.missions.length;
    return {
      stepCompleted: true,
      missionCompleted: true,
      voyageCompleted,
      progress: 1,
      activeStep: this.getCurrentStep(),
    };
  }
}
