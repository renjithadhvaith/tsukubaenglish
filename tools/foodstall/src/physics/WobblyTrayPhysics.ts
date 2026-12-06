import Matter from 'matter-js';
import { FOOD_BY_ID } from '../orders';
import type { FoodId, OrderEntry } from '../types';

export interface PhysicsFoodItem {
  id: number;
  foodId: FoodId;
  body: Matter.Body;
  squishX: number;
  squishY: number;
  squishVel: number;
  age: number;
  onTray: boolean;
  hasLanded: boolean;
  fallingOff: boolean;
}

export type TopplePhase = 'idle' | 'wobble' | 'tipping' | 'recovering';

export interface PhysicsCallbacks {
  onFoodImpact: (intensity: number) => void;
  onWobbleStart: (reason: 'wrong' | 'too_many' | 'unbalanced') => void;
  onToppleCrash: () => void;
  onOrderMatched: () => void;
}

export class WobblyTrayPhysics {
  public engine: Matter.Engine;
  public trayBody: Matter.Body;
  public counterBumpers: Matter.Body[] = [];
  public foods: PhysicsFoodItem[] = [];

  public readonly restX = 555;
  public readonly restY = 516;
  public readonly stickBaseX = 555;
  public readonly stickBaseY = 642;
  public readonly trayWidth = 236;
  public readonly trayHeight = 18;

  public topplePhase: TopplePhase = 'idle';
  private toppleTimer = 0;
  private toppleDir = 1;
  private matchHoldTime = 0;
  private nextFoodUid = 1;
  private currentOrder: OrderEntry | null = null;
  private locked = false;
  private callbacks: PhysicsCallbacks;

  constructor(callbacks: PhysicsCallbacks) {
    this.callbacks = callbacks;
    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.35, scale: 0.001 },
      positionIterations: 8,
      velocityIterations: 6,
    });

    // Build compound wooden tray: wide flat base + two small end rims
    const base = Matter.Bodies.rectangle(this.restX, this.restY, this.trayWidth, this.trayHeight, {
      chamfer: { radius: 4 },
      friction: 0.92,
      frictionStatic: 1.5,
      restitution: 0.08,
    });
    const leftRim = Matter.Bodies.rectangle(
      this.restX - this.trayWidth / 2 + 7,
      this.restY - 12,
      14,
      20,
      { chamfer: { radius: 4 }, friction: 0.85, restitution: 0.1 }
    );
    const rightRim = Matter.Bodies.rectangle(
      this.restX + this.trayWidth / 2 - 7,
      this.restY - 12,
      14,
      20,
      { chamfer: { radius: 4 }, friction: 0.85, restitution: 0.1 }
    );

    this.trayBody = Matter.Body.create({
      parts: [base, leftRim, rightRim],
      density: 0.009,
      frictionAir: 0.06,
      label: 'tray',
    });

    // Subtle soft counter bumper below so toppled foods bounce playfully before tumbling off-screen
    const counterLedge = Matter.Bodies.rectangle(this.restX, 705, 420, 24, {
      isStatic: true,
      restitution: 0.45,
      friction: 0.15,
      angle: 0.04,
      label: 'counter_bounce',
      collisionFilter: { category: 0x0004, mask: 0x0002 },
    });
    this.counterBumpers.push(counterLedge);

    // Tray collides with foods (category 0x0001 with 0x0002)
    this.trayBody.collisionFilter = { category: 0x0001, mask: 0x0002 };

    Matter.Composite.add(this.engine.world, [this.trayBody, ...this.counterBumpers]);

    Matter.Events.on(this.engine, 'collisionStart', (event) => {
      for (const pair of event.pairs) {
        this.handleCollision(pair.bodyA, pair.bodyB);
      }
    });
  }

  private handleCollision(bodyA: Matter.Body, bodyB: Matter.Body): void {
    const foodA = this.foods.find((f) => f.body === bodyA || f.body === bodyA.parent);
    const foodB = this.foods.find((f) => f.body === bodyB || f.body === bodyB.parent);
    const speed = Math.hypot(
      bodyA.velocity.x - bodyB.velocity.x,
      bodyA.velocity.y - bodyB.velocity.y
    );

    if (speed > 0.9) {
      const intensity = Math.min(1, speed / 8);
      if (foodA) {
        foodA.hasLanded = true;
        foodA.squishX = Math.min(1.28, 1 + intensity * 0.24);
        foodA.squishY = Math.max(0.74, 1 - intensity * 0.22);
        foodA.squishVel = 0;
      }
      if (foodB) {
        foodB.hasLanded = true;
        foodB.squishX = Math.min(1.28, 1 + intensity * 0.24);
        foodB.squishY = Math.max(0.74, 1 - intensity * 0.22);
        foodB.squishVel = 0;
      }
      if ((foodA || foodB) && this.topplePhase !== 'tipping') {
        this.callbacks.onFoodImpact(intensity);
      }
    }
  }

  public setOrder(order: OrderEntry | null): void {
    this.currentOrder = order;
    this.matchHoldTime = 0;
    this.topplePhase = 'idle';
    this.toppleTimer = 0;
    this.locked = false;
  }

  public setLocked(locked: boolean): void {
    this.locked = locked;
  }

  public spawnFood(foodId: FoodId, x: number, y: number): PhysicsFoodItem {
    const meta = FOOD_BY_ID[foodId];
    const body = Matter.Bodies.rectangle(x, y, meta.bodyWidth, meta.bodyHeight, {
      chamfer: { radius: Math.min(12, meta.bodyHeight * 0.35) },
      friction: 0.88,
      frictionStatic: 1.35,
      restitution: 0.14,
      density: 0.0014,
      frictionAir: 0.018,
      label: `food:${foodId}`,
      collisionFilter: { category: 0x0002, mask: 0x0001 | 0x0002 },
    });

    // Slight initial downward velocity and tiny cute random spin
    Matter.Body.setVelocity(body, { x: 0, y: 1.5 });
    Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.025);

    const item: PhysicsFoodItem = {
      id: this.nextFoodUid++,
      foodId,
      body,
      squishX: 0.9,
      squishY: 1.12,
      squishVel: 0,
      age: 0,
      onTray: false,
      hasLanded: false,
      fallingOff: false,
    };

    this.foods.push(item);
    Matter.Composite.add(this.engine.world, body);
    return item;
  }

  public removeFood(id: number): void {
    const idx = this.foods.findIndex((f) => f.id === id);
    if (idx === -1) return;
    const [removed] = this.foods.splice(idx, 1);
    Matter.Composite.remove(this.engine.world, removed.body);
  }

  public clearAllFoods(): void {
    for (const f of this.foods) {
      Matter.Composite.remove(this.engine.world, f.body);
    }
    this.foods = [];
    this.matchHoldTime = 0;
    this.topplePhase = 'idle';
    this.toppleTimer = 0;
    Matter.Body.setPosition(this.trayBody, { x: this.restX, y: this.restY });
    Matter.Body.setAngle(this.trayBody, 0);
    Matter.Body.setVelocity(this.trayBody, { x: 0, y: 0 });
    Matter.Body.setAngularVelocity(this.trayBody, 0);
  }

  public getTrayCounts(): Partial<Record<FoodId, number>> {
    const counts: Partial<Record<FoodId, number>> = {};
    for (const f of this.foods) {
      if (f.onTray && !f.fallingOff) {
        counts[f.foodId] = (counts[f.foodId] ?? 0) + 1;
      }
    }
    return counts;
  }

  public step(dtSeconds: number): PhysicsFoodItem[] {
    const dt = Math.min(dtSeconds, 0.033);
    const ms = dt * 1000;

    // 1. Apply springy-stick forces & torsional balance to the wooden tray
    this.applyTraySpringForces(dt);

    // 2. Step Matter.js physics engine
    Matter.Engine.update(this.engine, ms);

    // Keep tray safely attached to its springy stick within natural range
    const clampedX = Math.max(this.restX - 36, Math.min(this.restX + 36, this.trayBody.position.x));
    const clampedY = Math.max(this.restY - 26, Math.min(this.restY + 34, this.trayBody.position.y));
    if (clampedX !== this.trayBody.position.x || clampedY !== this.trayBody.position.y) {
      Matter.Body.setPosition(this.trayBody, { x: clampedX, y: clampedY });
    }

    const maxAngle = 0.88;
    if (this.trayBody.angle > maxAngle) {
      Matter.Body.setAngle(this.trayBody, maxAngle);
      Matter.Body.setAngularVelocity(this.trayBody, Math.min(0, this.trayBody.angularVelocity));
    } else if (this.trayBody.angle < -maxAngle) {
      Matter.Body.setAngle(this.trayBody, -maxAngle);
      Matter.Body.setAngularVelocity(this.trayBody, Math.max(0, this.trayBody.angularVelocity));
    }

    // 3. Update food squish springs, tray membership, and cull fallen foods
    const despawned: PhysicsFoodItem[] = [];
    const trayX = this.trayBody.position.x;
    const trayY = this.trayBody.position.y;

    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      f.age += dt;

      // Elastic squish-and-stretch spring recovery
      const targetX = 1.0;
      const springK = 150;
      const damp = 14;
      const accel = (targetX - f.squishX) * springK - f.squishVel * damp;
      f.squishVel += accel * dt;
      f.squishX += f.squishVel * dt;
      f.squishY = Math.max(0.72, Math.min(1.28, 2.0 - f.squishX));

      const px = f.body.position.x;
      const py = f.body.position.y;
      const withinTrayColumn =
        Math.abs(px - trayX) < this.trayWidth * 0.62 &&
        py < trayY + 26 &&
        py > trayY - 360;

      f.onTray = withinTrayColumn && f.hasLanded && !f.fallingOff;

      // Once a food drops below the tray level, let it bounce off the counter bumper and fall out
      if (py > trayY + 42) {
        if (!f.fallingOff) {
          f.fallingOff = true;
          f.onTray = false;
          f.body.collisionFilter.mask = 0x0002 | 0x0004;
        }
        // Gentle roll-off impulse so fallen foods never get stuck resting at the bottom
        if (Math.abs(f.body.velocity.x) < 1.6) {
          const pushDir = f.body.position.x >= trayX ? 1 : -1;
          Matter.Body.setVelocity(f.body, { x: pushDir * 3.2, y: f.body.velocity.y });
        }
      }

      if (py > 745 || px < -140 || px > 1420 || (f.fallingOff && f.age > 3.5)) {
        Matter.Composite.remove(this.engine.world, f.body);
        this.foods.splice(i, 1);
        despawned.push(f);
      }
    }

    // 4. Evaluate topple or exact order match
    if (!this.locked && this.currentOrder) {
      this.evaluateTrayState(dt);
    }

    return despawned;
  }

  private applyTraySpringForces(dt: number): void {
    const pos = this.trayBody.position;
    const vel = this.trayBody.velocity;

    // Cancel gravity on the tray itself so the springy stick supports it
    const gForce = -this.trayBody.mass * this.engine.gravity.y * this.engine.gravity.scale;
    Matter.Body.applyForce(this.trayBody, pos, { x: 0, y: gForce });

    // Count items on tray to make the springy stick sag slightly under weight
    let trayCount = 0;
    for (const f of this.foods) {
      if (f.onTray) trayCount++;
    }
    const weightSag = Math.min(20, trayCount * 3.5);

    // Critically-damped velocity spring (unconditionally stable at 60Hz!)
    const dx = this.restX - pos.x;
    const dy = this.restY + weightSag - pos.y;
    const nextVx = vel.x * Math.exp(-8.5 * dt) + dx * 0.14;
    const nextVy = vel.y * Math.exp(-9.0 * dt) + dy * 0.18;
    Matter.Body.setVelocity(this.trayBody, {
      x: Math.max(-14, Math.min(14, nextVx)),
      y: Math.max(-14, Math.min(14, nextVy)),
    });

    // Torsional spring depending on topple phase
    let targetAngle = 0;
    let angGain = 0.085;
    let angDamp = 6.2;

    if (this.topplePhase === 'wobble') {
      this.toppleTimer += dt;
      // Comical escalating teeter-totter wobble before tipping!
      const osc = Math.sin(this.toppleTimer * 18) * (0.14 + this.toppleTimer * 0.28);
      targetAngle = osc + this.toppleDir * 0.16;
      angGain = 0.14;
      angDamp = 4.0;

      if (this.toppleTimer >= 0.65) {
        this.topplePhase = 'tipping';
        this.toppleTimer = 0;
        this.callbacks.onToppleCrash();
        // Give foods on tray a soft, funny sideways tumble nudge
        for (const f of this.foods) {
          if (f.onTray || f.body.position.y < this.restY + 20) {
            f.fallingOff = true;
            Matter.Body.setVelocity(f.body, {
              x: this.toppleDir * (3.0 + Math.random() * 2.2),
              y: -2.4 - Math.random() * 1.8,
            });
            Matter.Body.setAngularVelocity(f.body, this.toppleDir * (0.09 + Math.random() * 0.08));
          }
        }
      }
    } else if (this.topplePhase === 'tipping') {
      this.toppleTimer += dt;
      targetAngle = this.toppleDir * 0.82;
      angGain = 0.12;
      angDamp = 5.0;

      if (this.toppleTimer >= 1.05) {
        this.topplePhase = 'recovering';
        this.toppleTimer = 0;
      }
    } else if (this.topplePhase === 'recovering') {
      this.toppleTimer += dt;
      targetAngle = 0;
      angGain = 0.1;
      angDamp = 6.5;

      if (this.toppleTimer >= 0.65 && Math.abs(this.trayBody.angle) < 0.08) {
        this.topplePhase = 'idle';
        this.toppleTimer = 0;
      }
    }

    const angleErr = targetAngle - this.trayBody.angle;
    const nextAngVel = this.trayBody.angularVelocity * Math.exp(-angDamp * dt) + angleErr * angGain;
    Matter.Body.setAngularVelocity(
      this.trayBody,
      Math.max(-0.22, Math.min(0.22, nextAngVel))
    );
  }

  private evaluateTrayState(dt: number): void {
    if (!this.currentOrder) return;
    if (this.topplePhase !== 'idle') {
      this.matchHoldTime = 0;
      return;
    }

    const expected = this.currentOrder.items;
    const onTrayFoods = this.foods.filter((f) => f.onTray);

    if (onTrayFoods.length === 0) {
      this.matchHoldTime = 0;
      return;
    }

    // Check if the tray naturally tilted too far from an unbalanced stack
    if (Math.abs(this.trayBody.angle) > 0.44) {
      this.triggerTopple(this.trayBody.angle >= 0 ? 1 : -1, 'unbalanced');
      return;
    }

    // Count items on the tray
    const counts: Partial<Record<FoodId, number>> = {};
    let allSettled = true;
    let avgOffsetX = 0;

    for (const f of onTrayFoods) {
      counts[f.foodId] = (counts[f.foodId] ?? 0) + 1;
      avgOffsetX += f.body.position.x - this.trayBody.position.x;
      const spd = Math.hypot(f.body.velocity.x, f.body.velocity.y);
      if (spd > 1.7 || f.age < 0.25) {
        allSettled = false;
      }
    }
    avgOffsetX /= onTrayFoods.length;

    // Check for wrong item or too many of any item
    let hasWrongItem = false;
    let hasTooMany = false;
    for (const [foodKey, count] of Object.entries(counts) as [FoodId, number][]) {
      const want = expected[foodKey] ?? 0;
      if (want === 0) {
        hasWrongItem = true;
      } else if (count > want) {
        hasTooMany = true;
      }
    }

    if (hasWrongItem || hasTooMany) {
      // Wait a tiny beat so the kid sees the extra/wrong food land and squish before wobbling!
      const newestAge = Math.min(...onTrayFoods.map((f) => f.age));
      if (newestAge > 0.28) {
        const dir = avgOffsetX >= 0 ? 1 : -1;
        this.triggerTopple(dir, hasWrongItem ? 'wrong' : 'too_many');
      }
      this.matchHoldTime = 0;
      return;
    }

    // Check for exact match!
    let exactMatch = true;
    for (const [foodKey, want] of Object.entries(expected) as [FoodId, number][]) {
      if ((counts[foodKey] ?? 0) !== want) {
        exactMatch = false;
        break;
      }
    }

    if (exactMatch && allSettled && Math.abs(this.trayBody.angle) < 0.36) {
      this.matchHoldTime += dt;
      if (this.matchHoldTime >= 0.45) {
        this.locked = true;
        this.matchHoldTime = 0;
        this.callbacks.onOrderMatched();
      }
    } else {
      this.matchHoldTime = Math.max(0, this.matchHoldTime - dt * 1.5);
    }
  }

  private triggerTopple(dir: number, reason: 'wrong' | 'too_many' | 'unbalanced'): void {
    this.topplePhase = 'wobble';
    this.toppleTimer = 0;
    this.toppleDir = dir;
    this.matchHoldTime = 0;
    this.callbacks.onWobbleStart(reason);
  }
}
