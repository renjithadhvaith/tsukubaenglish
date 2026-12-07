import Phaser from 'phaser';

export type ParticleKind = 'spark' | 'trail' | 'mist' | 'petal' | 'firework';

interface PooledParticle {
  active: boolean;
  kind: ParticleKind;
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
  rotSpeed: number;
  flutterPhase: number;
  flutterAmp: number;
}

export interface ActiveRipple {
  active: boolean;
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
  currentRadius: number;
}

interface PooledLightRing {
  active: boolean;
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
}

interface ShootingStar {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  length: number;
}

const PARTICLE_POOL_SIZE = 140;
const RIPPLE_POOL_SIZE = 20;
const LIGHT_RING_POOL_SIZE = 6;
const SHOOTING_STAR_POOL_SIZE = 3;

export class PooledVfx {
  private particles: PooledParticle[] = [];
  private particleCursor = 0;

  private ripples: ActiveRipple[] = [];
  private rippleCursor = 0;

  private lightRings: PooledLightRing[] = [];
  private lightRingCursor = 0;

  private shootingStars: ShootingStar[] = [];
  private shootingStarGfx: Phaser.GameObjects.Graphics;
  private nextShootingStarTimer = 3.5;

  constructor(scene: Phaser.Scene) {
    // Pre-allocate particles
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const sprite = scene.add
        .image(-200, -200, 'sparkle_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(28)
        .setVisible(false);
      this.particles.push({
        active: false,
        kind: 'spark',
        sprite,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 0.96,
        age: 0,
        maxAge: 0.6,
        startScale: 0.4,
        endScale: 0.04,
        startAlpha: 0.9,
        rotSpeed: 0,
        flutterPhase: 0,
        flutterAmp: 0,
      });
    }

    // Pre-allocate water ripples
    for (let i = 0; i < RIPPLE_POOL_SIZE; i++) {
      const sprite = scene.add
        .image(-200, -200, 'water_ring')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(4.8)
        .setVisible(false);
      this.ripples.push({
        active: false,
        sprite,
        x: 0,
        y: 0,
        age: 0,
        maxAge: 0.85,
        startScale: 0.16,
        endScale: 1.5,
        startAlpha: 0.72,
        currentRadius: 0,
      });
    }

    // Pre-allocate field light rings
    for (let i = 0; i < LIGHT_RING_POOL_SIZE; i++) {
      const sprite = scene.add
        .image(-200, -200, 'light_ring')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(12)
        .setVisible(false);
      this.lightRings.push({
        active: false,
        sprite,
        x: 0,
        y: 0,
        age: 0,
        maxAge: 0.9,
        startScale: 0.15,
        endScale: 3.4,
        startAlpha: 0.8,
      });
    }

    // Pre-allocate shooting stars
    this.shootingStarGfx = scene.add.graphics().setDepth(1.5);
    for (let i = 0; i < SHOOTING_STAR_POOL_SIZE; i++) {
      this.shootingStars.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        age: 0,
        maxAge: 0.9,
        length: 90,
      });
    }
  }

  public getRipples(): readonly ActiveRipple[] {
    return this.ripples;
  }

  private allocParticle(): PooledParticle {
    for (let n = 0; n < PARTICLE_POOL_SIZE; n++) {
      const idx = (this.particleCursor + n) % PARTICLE_POOL_SIZE;
      const p = this.particles[idx];
      if (!p.active) {
        this.particleCursor = (idx + 1) % PARTICLE_POOL_SIZE;
        return p;
      }
    }
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    return p;
  }

  public spawnTrailMote(x: number, y: number, scale = 0.36, tint = 0xffe999, depth = 19): void {
    const p = this.allocParticle();
    p.active = true;
    p.kind = 'trail';
    p.x = x;
    p.y = y;
    p.vx = (Math.random() - 0.5) * 18;
    p.vy = -12 - Math.random() * 20;
    p.gravity = -6;
    p.drag = 0.96;
    p.age = 0;
    p.maxAge = 0.45 + Math.random() * 0.25;
    p.startScale = scale;
    p.endScale = 0.03;
    p.startAlpha = 0.85;
    p.rotSpeed = 0;
    p.flutterPhase = Math.random() * Math.PI * 2;
    p.flutterAmp = 0;

    p.sprite
      .setTexture('sparkle_dot')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(depth)
      .setTint(tint)
      .setPosition(x, y)
      .setScale(scale)
      .setAlpha(p.startAlpha)
      .setRotation(0)
      .setVisible(true);
  }

  public spawnSparkBurst(x: number, y: number, count: number, tint = 0xffe47a, speedMul = 1): void {
    for (let i = 0; i < count; i++) {
      const p = this.allocParticle();
      const angle = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.45;
      const speed = (48 + Math.random() * 96) * speedMul;
      p.active = true;
      p.kind = 'spark';
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 18;
      p.gravity = 55;
      p.drag = 0.94;
      p.age = 0;
      p.maxAge = 0.46 + Math.random() * 0.32;
      p.startScale = 0.34 + Math.random() * 0.34;
      p.endScale = 0.02;
      p.startAlpha = 0.98;
      p.rotSpeed = 0;
      p.flutterPhase = 0;
      p.flutterAmp = 0;

      p.sprite
        .setTexture('sparkle_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(28)
        .setTint(tint)
        .setPosition(x, y)
        .setScale(p.startScale)
        .setAlpha(p.startAlpha)
        .setRotation(0)
        .setVisible(true);
    }
  }

  public spawnBlueMistSigh(x: number, y: number, count = 8): void {
    for (let i = 0; i < count; i++) {
      const p = this.allocParticle();
      p.active = true;
      p.kind = 'mist';
      p.x = x + (Math.random() - 0.5) * 42;
      p.y = y + (Math.random() - 0.5) * 24;
      p.vx = (Math.random() - 0.5) * 22;
      p.vy = -26 - Math.random() * 34;
      p.gravity = -8;
      p.drag = 0.98;
      p.age = 0;
      p.maxAge = 0.95 + Math.random() * 0.55;
      p.startScale = 0.28 + Math.random() * 0.22;
      p.endScale = 0.85 + Math.random() * 0.35;
      p.startAlpha = 0.44;
      p.rotSpeed = (Math.random() - 0.5) * 0.8;
      p.flutterPhase = Math.random() * Math.PI * 2;
      p.flutterAmp = 14;

      p.sprite
        .setTexture('mist_puff')
        .setBlendMode(Phaser.BlendModes.SCREEN)
        .setDepth(26)
        .setTint(0x8ec5ff)
        .setPosition(p.x, p.y)
        .setScale(p.startScale)
        .setAlpha(p.startAlpha)
        .setRotation(Math.random() * Math.PI * 2)
        .setVisible(true);
    }
  }

  public spawnFireworkBurst(x: number, y: number, count = 18): void {
    const palette = [0xffe985, 0xffb8d2, 0x9ce3ff, 0xfff5cc, 0xd4b8ff];
    const baseColor = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < count; i++) {
      const p = this.allocParticle();
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const speed = 65 + Math.random() * 115;
      p.active = true;
      p.kind = 'firework';
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.gravity = 42;
      p.drag = 0.945;
      p.age = 0;
      p.maxAge = 0.72 + Math.random() * 0.45;
      p.startScale = 0.36 + Math.random() * 0.3;
      p.endScale = 0.02;
      p.startAlpha = 1.0;
      p.rotSpeed = 0;
      p.flutterPhase = 0;
      p.flutterAmp = 0;

      p.sprite
        .setTexture('sparkle_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(32)
        .setTint(i % 3 === 0 ? 0xffffff : baseColor)
        .setPosition(x, y)
        .setScale(p.startScale)
        .setAlpha(1)
        .setRotation(0)
        .setVisible(true);
    }
  }

  public spawnPetal(x: number, y: number): void {
    const p = this.allocParticle();
    const tints = [0xffd2e5, 0xfff2ba, 0xd8f0ff, 0xffe4c4];
    const tint = tints[Math.floor(Math.random() * tints.length)];
    p.active = true;
    p.kind = 'petal';
    p.x = x;
    p.y = y;
    p.vx = -18 + Math.random() * 36;
    p.vy = 24 + Math.random() * 28;
    p.gravity = 4;
    p.drag = 0.99;
    p.age = 0;
    p.maxAge = 2.8 + Math.random() * 1.8;
    p.startScale = 0.42 + Math.random() * 0.34;
    p.endScale = 0.22;
    p.startAlpha = 0.85;
    p.rotSpeed = (Math.random() - 0.5) * 2.4;
    p.flutterPhase = Math.random() * Math.PI * 2;
    p.flutterAmp = 26 + Math.random() * 22;

    p.sprite
      .setTexture('petal_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(29)
      .setTint(tint)
      .setPosition(x, y)
      .setScale(p.startScale)
      .setAlpha(p.startAlpha)
      .setRotation(Math.random() * Math.PI * 2)
      .setVisible(true);
  }

  public spawnWaterRipple(x: number, y: number, rings = 2): void {
    for (let i = 0; i < rings; i++) {
      const r = this.ripples[this.rippleCursor];
      this.rippleCursor = (this.rippleCursor + 1) % RIPPLE_POOL_SIZE;
      r.active = true;
      r.x = x;
      r.y = y;
      r.age = -i * 0.12; // Stagger second ring slightly
      r.maxAge = 0.85 + i * 0.22;
      r.startScale = 0.16 + i * 0.06;
      r.endScale = 1.45 + i * 0.55;
      r.startAlpha = 0.78 - i * 0.22;
      r.currentRadius = 10;
      r.sprite
        .setPosition(x, y)
        .setScale(r.startScale, r.startScale * 0.82)
        .setAlpha(0)
        .setVisible(false);
    }
  }

  public spawnFieldLightRing(x: number, y: number, endScale = 3.6, tint = 0xffe788): void {
    const lr = this.lightRings[this.lightRingCursor];
    this.lightRingCursor = (this.lightRingCursor + 1) % LIGHT_RING_POOL_SIZE;
    lr.active = true;
    lr.x = x;
    lr.y = y;
    lr.age = 0;
    lr.maxAge = 0.92;
    lr.startScale = 0.2;
    lr.endScale = endScale;
    lr.startAlpha = 0.78;
    lr.sprite
      .setTint(tint)
      .setPosition(x, y)
      .setScale(lr.startScale, lr.startScale * 0.52)
      .setAlpha(lr.startAlpha)
      .setVisible(true);
  }

  public spawnShootingStar(width: number, waterLineY: number): void {
    for (let i = 0; i < SHOOTING_STAR_POOL_SIZE; i++) {
      const s = this.shootingStars[i];
      if (!s.active) {
        s.active = true;
        s.x = width * (0.14 + Math.random() * 0.72);
        s.y = waterLineY * (0.1 + Math.random() * 0.36);
        const goRight = s.x < width * 0.55;
        const speed = 340 + Math.random() * 200;
        const angle = goRight ? 0.32 + Math.random() * 0.2 : Math.PI - (0.32 + Math.random() * 0.2);
        s.vx = Math.cos(angle) * speed;
        s.vy = Math.sin(angle) * speed;
        s.age = 0;
        s.maxAge = 0.65 + Math.random() * 0.35;
        s.length = 72 + Math.random() * 54;
        return;
      }
    }
  }

  public update(dt: number, elapsed: number, width: number, waterLineY: number, starAlpha: number): void {
    // 1. Update pooled particles
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        p.sprite.setVisible(false);
        continue;
      }
      const u = p.age / p.maxAge;
      const damp = Math.pow(p.drag, dt * 60);
      p.vx *= damp;
      p.vy = p.vy * damp + p.gravity * dt;

      const flutterX = p.flutterAmp > 0 ? Math.sin(elapsed * 2.8 + p.flutterPhase) * p.flutterAmp * dt : 0;
      p.x += p.vx * dt + flutterX;
      p.y += p.vy * dt;

      const sc = p.startScale + (p.endScale - p.startScale) * u;
      let alpha = p.startAlpha * (1 - u);
      if (p.kind === 'mist' || p.kind === 'petal') {
        const fadeIn = u < 0.18 ? u / 0.18 : 1;
        alpha = p.startAlpha * fadeIn * (1 - u);
      } else if (p.kind === 'firework') {
        alpha = p.startAlpha * (1 - u * u) * (0.75 + 0.25 * Math.sin(elapsed * 24 + i));
      }

      p.sprite.setPosition(p.x, p.y);
      p.sprite.setScale(sc);
      p.sprite.setAlpha(alpha);
      if (p.rotSpeed !== 0) {
        p.sprite.rotation += p.rotSpeed * dt;
      }
    }

    // 2. Update water ripples
    for (let i = 0; i < RIPPLE_POOL_SIZE; i++) {
      const r = this.ripples[i];
      if (!r.active) continue;
      r.age += dt;
      if (r.age < 0) continue;
      if (r.age >= r.maxAge) {
        r.active = false;
        r.sprite.setVisible(false);
        continue;
      }
      const u = r.age / r.maxAge;
      const easeOut = 1 - (1 - u) * (1 - u);
      const sc = r.startScale + (r.endScale - r.startScale) * easeOut;
      r.currentRadius = sc * 58;
      r.sprite
        .setVisible(true)
        .setPosition(r.x, r.y)
        .setScale(sc, sc * 0.78)
        .setAlpha(r.startAlpha * (1 - u));
    }

    // 3. Update field light rings
    for (let i = 0; i < LIGHT_RING_POOL_SIZE; i++) {
      const lr = this.lightRings[i];
      if (!lr.active) continue;
      lr.age += dt;
      if (lr.age >= lr.maxAge) {
        lr.active = false;
        lr.sprite.setVisible(false);
        continue;
      }
      const u = lr.age / lr.maxAge;
      const ease = 1 - Math.pow(1 - u, 3);
      const sc = lr.startScale + (lr.endScale - lr.startScale) * ease;
      lr.sprite
        .setPosition(lr.x, lr.y)
        .setScale(sc, sc * 0.48)
        .setAlpha(lr.startAlpha * (1 - u));
    }

    // 4. Shooting stars (appear more often as night deepens)
    this.nextShootingStarTimer -= dt;
    if (this.nextShootingStarTimer <= 0) {
      if (starAlpha > 0.24) {
        this.spawnShootingStar(width, waterLineY);
      }
      this.nextShootingStarTimer = 5.5 + Math.random() * 7.5;
    }

    this.shootingStarGfx.clear();
    for (let i = 0; i < SHOOTING_STAR_POOL_SIZE; i++) {
      const s = this.shootingStars[i];
      if (!s.active) continue;
      s.age += dt;
      if (s.age >= s.maxAge) {
        s.active = false;
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const u = s.age / s.maxAge;
      const alpha = Math.sin(u * Math.PI) * Math.min(1, starAlpha * 1.15);
      const speed = Math.hypot(s.vx, s.vy) || 1;
      const dx = (s.vx / speed) * s.length;
      const dy = (s.vy / speed) * s.length;

      // Soft outer tail
      this.shootingStarGfx.lineStyle(3.5, 0xcce8ff, alpha * 0.35);
      this.shootingStarGfx.beginPath();
      this.shootingStarGfx.moveTo(s.x, s.y);
      this.shootingStarGfx.lineTo(s.x - dx, s.y - dy);
      this.shootingStarGfx.strokePath();

      // Bright inner core
      this.shootingStarGfx.lineStyle(1.8, 0xfffbe0, alpha * 0.92);
      this.shootingStarGfx.beginPath();
      this.shootingStarGfx.moveTo(s.x, s.y);
      this.shootingStarGfx.lineTo(s.x - dx * 0.55, s.y - dy * 0.55);
      this.shootingStarGfx.strokePath();

      this.shootingStarGfx.fillStyle(0xffffff, alpha);
      this.shootingStarGfx.fillCircle(s.x, s.y, 2.3);
    }
  }
}
