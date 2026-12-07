import Phaser from 'phaser';

export type FireworkShape = 'peony' | 'willow' | 'chrysanthemum';

interface SparkParticle {
  sprite: Phaser.GameObjects.Image;
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  age: number;
  life: number;
  startScaleX: number;
  startScaleY: number;
  endScale: number;
  baseAlpha: number;
  alignVel: boolean;
  strobe: boolean;
  strobePhase: number;
}

interface SteamParticle {
  sprite: Phaser.GameObjects.Image;
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  startScale: number;
  endScale: number;
  baseAlpha: number;
  rotSpeed: number;
}

interface PetalParticle {
  sprite: Phaser.GameObjects.Image;
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  flipSpeed: number;
  rotSpeed: number;
  baseScale: number;
}

interface ShockwaveRing {
  sprite: Phaser.GameObjects.Image;
  active: boolean;
  age: number;
  life: number;
  startScale: number;
  endScale: number;
  baseAlpha: number;
}

interface BachiBlurArc {
  sprite: Phaser.GameObjects.Image;
  active: boolean;
  age: number;
  life: number;
  baseAlpha: number;
}

const FIREWORK_PALETTES: ReadonlyArray<readonly [number, number, number]> = [
  [0xffd95c, 0xff6b3d, 0xfff7d6], // Matsuri gold & vermilion
  [0xff7ab8, 0xffd675, 0xfff5fa], // Sakura pink & gold
  [0x6be8ff, 0xffe066, 0xd8a8ff], // Summer cyan & violet
  [0xff5638, 0xffc83b, 0xfff1c9], // Crimson & lantern amber
  [0xa8ff9e, 0xffe56b, 0xffffff], // Festival jade & gold
];

const PETAL_COLORS: readonly number[] = [
  0xffb7d5,
  0xffd6e8,
  0xffe27a,
  0xff8a65,
  0xfff5e4,
];

/**
 * Zero-per-frame-allocation pooled particle & visual-FX manager.
 * Pre-allocates all sprites during create() so mid-range tablets maintain 60fps.
 */
export class ParticlePool {
  private scene: Phaser.Scene;
  private skySparks: SparkParticle[] = [];
  private fgSparks: SparkParticle[] = [];
  private steams: SteamParticle[] = [];
  private petals: PetalParticle[] = [];
  private rings: ShockwaveRing[] = [];
  private bachiArcs: BachiBlurArc[] = [];

  private onFireworkFlash?: (color: number, intensity: number) => void;

  constructor(
    scene: Phaser.Scene,
    onFireworkFlash?: (color: number, intensity: number) => void
  ) {
    this.scene = scene;
    this.onFireworkFlash = onFireworkFlash;
    this.ensureTextures();
    this.initPools();
  }

  private ensureTextures(): void {
    const tex = this.scene.textures;

    if (!tex.exists('fx_streak')) {
      const c = tex.createCanvas('fx_streak', 64, 16);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createLinearGradient(0, 8, 64, 8);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.55, 'rgba(255, 245, 210, 0.72)');
        grad.addColorStop(0.88, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(36, 8, 28, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        c.refresh();
      }
    }

    if (!tex.exists('fx_petal')) {
      const c = tex.createCanvas('fx_petal', 32, 32);
      if (c) {
        const ctx = c.getContext();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(16, 4);
        ctx.bezierCurveTo(26, 8, 28, 20, 16, 28);
        ctx.bezierCurveTo(4, 20, 6, 8, 16, 4);
        ctx.fill();
        // Tiny sakura notch at top
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.moveTo(16, 3);
        ctx.lineTo(13, 8);
        ctx.lineTo(19, 8);
        ctx.closePath();
        ctx.fill();
        c.refresh();
      }
    }

    if (!tex.exists('fx_ring')) {
      const c = tex.createCanvas('fx_ring', 128, 128);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(64, 64, 44, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.45, 'rgba(255, 240, 195, 0.95)');
        grad.addColorStop(0.72, 'rgba(255, 200, 96, 0.6)');
        grad.addColorStop(1, 'rgba(255, 150, 50, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        c.refresh();
      }
    }

    if (!tex.exists('fx_bachi_arc')) {
      const c = tex.createCanvas('fx_bachi_arc', 128, 128);
      if (c) {
        const ctx = c.getContext();
        ctx.strokeStyle = 'rgba(255, 232, 168, 0.9)';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(64, 64, 44, -Math.PI * 0.75, -Math.PI * 0.15);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(64, 64, 44, -Math.PI * 0.65, -Math.PI * 0.18);
        ctx.stroke();
        c.refresh();
      }
    }
  }

  private initPools(): void {
    // 1. Sky fireworks pool (depth 8: behind mid_yatai stalls & lanterns, in front of sky/clouds/pagoda)
    for (let i = 0; i < 240; i++) {
      const spr = this.scene.add
        .image(-999, -999, 'fx_streak')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(8)
        .setVisible(false);
      this.skySparks.push(this.makeEmptySpark(spr));
    }

    // 2. Foreground sparks pool (depth 74: coupling snaps, lantern chimes, drum sparks)
    for (let i = 0; i < 90; i++) {
      const spr = this.scene.add
        .image(-999, -999, 'soft_glow')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(74)
        .setVisible(false);
      this.fgSparks.push(this.makeEmptySpark(spr));
    }

    // 3. Steam puffs pool (depth 29: just behind locomotive chimney)
    for (let i = 0; i < 36; i++) {
      const spr = this.scene.add
        .image(-999, -999, 'steam_puff')
        .setDepth(29)
        .setVisible(false);
      this.steams.push({
        sprite: spr,
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        age: 0,
        life: 1,
        startScale: 0.3,
        endScale: 1.4,
        baseAlpha: 0.7,
        rotSpeed: 0,
      });
    }

    // 4. Sakura / festival confetti petals pool (depth 62)
    for (let i = 0; i < 110; i++) {
      const spr = this.scene.add
        .image(-999, -999, 'fx_petal')
        .setDepth(62)
        .setVisible(false);
      this.petals.push({
        sprite: spr,
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        age: 0,
        life: 1,
        swayPhase: 0,
        swaySpeed: 3,
        swayAmp: 24,
        flipSpeed: 5,
        rotSpeed: 2,
        baseScale: 0.5,
      });
    }

    // 5. Shockwave & drumhead ripple rings pool (depth 51)
    for (let i = 0; i < 12; i++) {
      const spr = this.scene.add
        .image(-999, -999, 'fx_ring')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(51)
        .setVisible(false);
      this.rings.push({
        sprite: spr,
        active: false,
        age: 0,
        life: 0.4,
        startScale: 0.5,
        endScale: 3.0,
        baseAlpha: 0.9,
      });
    }

    // 6. Bachi motion-blur arcs (depth 52)
    for (let i = 0; i < 6; i++) {
      const spr = this.scene.add
        .image(-999, -999, 'fx_bachi_arc')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(52)
        .setVisible(false);
      this.bachiArcs.push({
        sprite: spr,
        active: false,
        age: 0,
        life: 0.18,
        baseAlpha: 0.75,
      });
    }
  }

  private makeEmptySpark(sprite: Phaser.GameObjects.Image): SparkParticle {
    return {
      sprite,
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      gravity: 0,
      drag: 0.96,
      age: 0,
      life: 1,
      startScaleX: 0.5,
      startScaleY: 0.5,
      endScale: 0.05,
      baseAlpha: 1,
      alignVel: false,
      strobe: false,
      strobePhase: 0,
    };
  }

  private acquireSpark(pool: SparkParticle[]): SparkParticle | null {
    for (let i = 0; i < pool.length; i++) {
      if (!pool[i].active) return pool[i];
    }
    return null;
  }

  /**
   * Launches a rich hanabi firework burst in peony, willow, or chrysanthemum shape.
   */
  public spawnFirework(
    x: number,
    y: number,
    scale = 1.0,
    shape?: FireworkShape,
    isSoftAmbient = false
  ): void {
    const shapes: readonly FireworkShape[] = ['peony', 'willow', 'chrysanthemum'];
    const chosenShape =
      shape ?? shapes[Math.floor(Math.random() * shapes.length)];
    const palette =
      FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];

    // Notify sky & clouds to flash briefly with the firework's light!
    this.onFireworkFlash?.(
      palette[0],
      isSoftAmbient ? 0.14 * scale : Math.min(0.42, 0.28 * scale)
    );

    // Core bloom flash in the sky
    const flash = this.acquireSpark(this.skySparks);
    if (flash) {
      flash.active = true;
      flash.x = x;
      flash.y = y;
      flash.vx = 0;
      flash.vy = 0;
      flash.gravity = 0;
      flash.drag = 1;
      flash.age = 0;
      flash.life = 0.28;
      flash.startScaleX = 2.6 * scale;
      flash.startScaleY = 2.6 * scale;
      flash.endScale = 0.2;
      flash.baseAlpha = isSoftAmbient ? 0.55 : 0.92;
      flash.alignVel = false;
      flash.strobe = false;
      flash.sprite
        .setTexture('soft_glow')
        .setTint(palette[2])
        .setPosition(x, y)
        .setRotation(0)
        .setVisible(true);
    }

    const alphaMult = isSoftAmbient ? 0.65 : 1.0;

    if (chosenShape === 'peony') {
      const count = Math.round((isSoftAmbient ? 16 : 26) * Math.min(1.3, scale));
      for (let i = 0; i < count; i++) {
        const p = this.acquireSpark(this.skySparks);
        if (!p) break;
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const spd = (95 + Math.random() * 95) * scale;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd;
        p.gravity = 68;
        p.drag = 0.965;
        p.age = 0;
        p.life = 0.85 + Math.random() * 0.45;
        p.startScaleX = (0.48 + Math.random() * 0.28) * scale;
        p.startScaleY = (0.38 + Math.random() * 0.2) * scale;
        p.endScale = 0.08;
        p.baseAlpha = alphaMult;
        p.alignVel = true;
        p.strobe = i % 3 === 0;
        p.strobePhase = Math.random() * 6.28;
        p.sprite
          .setTexture('fx_streak')
          .setTint(palette[i % 3])
          .setPosition(x, y)
          .setVisible(true);
      }
    } else if (chosenShape === 'willow') {
      // Long drooping golden weeping tendrils
      const count = Math.round((isSoftAmbient ? 14 : 24) * Math.min(1.3, scale));
      for (let i = 0; i < count; i++) {
        const p = this.acquireSpark(this.skySparks);
        if (!p) break;
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const spd = (80 + Math.random() * 70) * scale;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd - 20;
        p.gravity = 115;
        p.drag = 0.972;
        p.age = 0;
        p.life = 1.35 + Math.random() * 0.55;
        p.startScaleX = (0.78 + Math.random() * 0.35) * scale;
        p.startScaleY = 0.32 * scale;
        p.endScale = 0.1;
        p.baseAlpha = alphaMult * 0.95;
        p.alignVel = true;
        p.strobe = true;
        p.strobePhase = Math.random() * 6.28;
        p.sprite
          .setTexture('fx_streak')
          .setTint(i % 4 === 0 ? 0xfff4c2 : 0xffc852)
          .setPosition(x, y)
          .setVisible(true);
      }
    } else {
      // Chrysanthemum: double concentric ring with crackling tips
      const outerCount = Math.round((isSoftAmbient ? 14 : 22) * Math.min(1.25, scale));
      const innerCount = Math.round(outerCount * 0.55);
      for (let i = 0; i < outerCount; i++) {
        const p = this.acquireSpark(this.skySparks);
        if (!p) break;
        const ang = (Math.PI * 2 * i) / outerCount;
        const spd = (150 + Math.random() * 30) * scale;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd;
        p.gravity = 62;
        p.drag = 0.962;
        p.age = 0;
        p.life = 1.0 + Math.random() * 0.35;
        p.startScaleX = 0.72 * scale;
        p.startScaleY = 0.36 * scale;
        p.endScale = 0.08;
        p.baseAlpha = alphaMult;
        p.alignVel = true;
        p.strobe = true;
        p.strobePhase = i * 0.7;
        p.sprite
          .setTexture('fx_streak')
          .setTint(palette[0])
          .setPosition(x, y)
          .setVisible(true);
      }
      for (let i = 0; i < innerCount; i++) {
        const p = this.acquireSpark(this.skySparks);
        if (!p) break;
        const ang = (Math.PI * 2 * i) / innerCount + 0.2;
        const spd = (78 + Math.random() * 20) * scale;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd;
        p.gravity = 48;
        p.drag = 0.96;
        p.age = 0;
        p.life = 0.75 + Math.random() * 0.25;
        p.startScaleX = 0.45 * scale;
        p.startScaleY = 0.45 * scale;
        p.endScale = 0.06;
        p.baseAlpha = alphaMult;
        p.alignVel = false;
        p.strobe = false;
        p.sprite
          .setTexture('soft_glow')
          .setTint(palette[1])
          .setPosition(x, y)
          .setVisible(true);
      }
    }
  }

  public spawnFgSparks(
    x: number,
    y: number,
    color: number,
    count: number,
    speedMult = 1.0
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.acquireSpark(this.fgSparks);
      if (!p) break;
      const ang = Math.random() * Math.PI * 2;
      const spd = (60 + Math.random() * 140) * speedMult;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd - 35;
      p.gravity = 160;
      p.drag = 0.94;
      p.age = 0;
      p.life = 0.36 + Math.random() * 0.32;
      p.startScaleX = 0.22 + Math.random() * 0.22;
      p.startScaleY = p.startScaleX;
      p.endScale = 0.03;
      p.baseAlpha = 1;
      p.alignVel = false;
      p.strobe = false;
      p.sprite
        .setTexture('soft_glow')
        .setTint(color)
        .setPosition(x, y)
        .setVisible(true);
    }
  }

  public spawnSteam(x: number, y: number, trainSpeed: number): void {
    for (let i = 0; i < this.steams.length; i++) {
      const s = this.steams[i];
      if (!s.active) {
        s.active = true;
        s.x = x + (Math.random() - 0.5) * 6;
        s.y = y;
        s.vx = -22 - trainSpeed * 0.32 - Math.random() * 18;
        s.vy = -44 - Math.random() * 26;
        s.age = 0;
        s.life = 0.95 + Math.random() * 0.45;
        s.startScale = 0.3 + Math.random() * 0.16;
        s.endScale = 1.35 + Math.random() * 0.55;
        s.baseAlpha = 0.72;
        s.rotSpeed = (Math.random() - 0.5) * 1.4;
        s.sprite
          .setPosition(s.x, s.y)
          .setScale(s.startScale)
          .setAlpha(s.baseAlpha)
          .setTint(0xfff1dc)
          .setVisible(true);
        return;
      }
    }
  }

  public spawnPetalBurst(x: number, y: number, count: number, spreadSpeed = 190): void {
    let spawned = 0;
    for (let i = 0; i < this.petals.length && spawned < count; i++) {
      const p = this.petals[i];
      if (!p.active) {
        const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const spd = spreadSpeed * (0.45 + Math.random() * 0.85);
        p.active = true;
        p.x = x + (Math.random() - 0.5) * 26;
        p.y = y + (Math.random() - 0.5) * 18;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd - 40;
        p.age = 0;
        p.life = 1.1 + Math.random() * 0.85;
        p.swayPhase = Math.random() * 6.28;
        p.swaySpeed = 3.2 + Math.random() * 2.5;
        p.swayAmp = 22 + Math.random() * 22;
        p.flipSpeed = 5 + Math.random() * 4;
        p.rotSpeed = (Math.random() - 0.5) * 4.5;
        p.baseScale = 0.38 + Math.random() * 0.34;
        p.sprite
          .setTint(PETAL_COLORS[spawned % PETAL_COLORS.length])
          .setPosition(p.x, p.y)
          .setRotation(Math.random() * 6.28)
          .setVisible(true);
        spawned++;
      }
    }
  }

  public spawnFallingPetal(width: number): void {
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      if (!p.active) {
        p.active = true;
        p.x = Math.random() * width;
        p.y = -18;
        p.vx = -16 - Math.random() * 28;
        p.vy = 52 + Math.random() * 54;
        p.age = 0;
        p.life = 5.2 + Math.random() * 2.5;
        p.swayPhase = Math.random() * 6.28;
        p.swaySpeed = 2.0 + Math.random() * 2.2;
        p.swayAmp = 26 + Math.random() * 26;
        p.flipSpeed = 3.5 + Math.random() * 3.5;
        p.rotSpeed = (Math.random() - 0.5) * 2.6;
        p.baseScale = 0.38 + Math.random() * 0.34;
        p.sprite
          .setTint(PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)])
          .setPosition(p.x, p.y)
          .setRotation(Math.random() * 6.28)
          .setVisible(true);
        return;
      }
    }
  }

  public spawnShockwave(
    x: number,
    y: number,
    startPx: number,
    endPx: number,
    color: number,
    life = 0.42,
    alpha = 0.85,
    depth = 51
  ): void {
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (!r.active) {
        r.active = true;
        r.age = 0;
        r.life = life;
        r.startScale = startPx / 128;
        r.endScale = endPx / 128;
        r.baseAlpha = alpha;
        r.sprite
          .setDepth(depth)
          .setPosition(x, y)
          .setTint(color)
          .setScale(r.startScale)
          .setAlpha(alpha)
          .setVisible(true);
        return;
      }
    }
  }

  public spawnBachiBlur(
    x: number,
    y: number,
    isLeft: boolean,
    sizePx: number
  ): void {
    for (let i = 0; i < this.bachiArcs.length; i++) {
      const a = this.bachiArcs[i];
      if (!a.active) {
        a.active = true;
        a.age = 0;
        a.life = 0.19;
        a.baseAlpha = 0.82;
        const sc = sizePx / 128;
        a.sprite
          .setPosition(x, y)
          .setScale(isLeft ? sc : -sc, sc)
          .setAngle(isLeft ? 18 : -18)
          .setTint(0xffdf80)
          .setAlpha(a.baseAlpha)
          .setVisible(true);
        return;
      }
    }
  }

  public update(dt: number, viewportHeight: number): void {
    this.updateSparkPool(this.skySparks, dt);
    this.updateSparkPool(this.fgSparks, dt);

    // Update steam puffs
    for (let i = 0; i < this.steams.length; i++) {
      const s = this.steams[i];
      if (!s.active) continue;
      s.age += dt;
      if (s.age >= s.life) {
        s.active = false;
        s.sprite.setVisible(false);
        continue;
      }
      const t = s.age / s.life;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy *= 0.985;
      const sc = s.startScale + (s.endScale - s.startScale) * (1 - (1 - t) * (1 - t));
      const alpha = s.baseAlpha * (1 - t) * (1 - t * 0.4);
      s.sprite
        .setPosition(s.x, s.y)
        .setScale(sc)
        .setAlpha(alpha)
        .setRotation(s.sprite.rotation + s.rotSpeed * dt);
    }

    // Update sakura petals / confetti
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life || p.y > viewportHeight + 28) {
        p.active = false;
        p.sprite.setVisible(false);
        continue;
      }
      const t = p.age / p.life;
      p.vy += 120 * dt;
      if (p.vy > 115) p.vy = 115;
      p.vx *= 0.985;
      const swayX = Math.sin(p.age * p.swaySpeed + p.swayPhase) * p.swayAmp;
      p.x += (p.vx + swayX) * dt;
      p.y += p.vy * dt;
      const flipY = Math.cos(p.age * p.flipSpeed + p.swayPhase);
      const alpha = t > 0.78 ? (1 - t) / 0.22 : 1;
      p.sprite
        .setPosition(p.x, p.y)
        .setScale(p.baseScale, p.baseScale * (0.25 + 0.75 * Math.abs(flipY)))
        .setRotation(p.sprite.rotation + p.rotSpeed * dt)
        .setAlpha(alpha);
    }

    // Update shockwave rings
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (!r.active) continue;
      r.age += dt;
      if (r.age >= r.life) {
        r.active = false;
        r.sprite.setVisible(false);
        continue;
      }
      const t = r.age / r.life;
      const easeOut = 1 - (1 - t) * (1 - t);
      const sc = r.startScale + (r.endScale - r.startScale) * easeOut;
      r.sprite.setScale(sc).setAlpha(r.baseAlpha * (1 - t));
    }

    // Update bachi motion blur arcs
    for (let i = 0; i < this.bachiArcs.length; i++) {
      const a = this.bachiArcs[i];
      if (!a.active) continue;
      a.age += dt;
      if (a.age >= a.life) {
        a.active = false;
        a.sprite.setVisible(false);
        continue;
      }
      const t = a.age / a.life;
      a.sprite.setAlpha(a.baseAlpha * (1 - t) * (1 - t));
    }
  }

  private updateSparkPool(pool: SparkParticle[], dt: number): void {
    const dragPow = dt * 60;
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        p.sprite.setVisible(false);
        continue;
      }
      const t = p.age / p.life;
      const d = Math.pow(p.drag, dragPow);
      p.vx *= d;
      p.vy = p.vy * d + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      let alpha = p.baseAlpha * (1 - t * t);
      if (p.strobe && t > 0.35) {
        alpha *= 0.45 + 0.55 * Math.sin(p.age * 28 + p.strobePhase);
      }
      const sx = p.startScaleX + (p.endScale - p.startScaleX) * t;
      const sy = p.startScaleY + (p.endScale - p.startScaleY) * t;
      p.sprite.setPosition(p.x, p.y).setScale(sx, sy).setAlpha(alpha);
      if (p.alignVel) {
        p.sprite.setRotation(Math.atan2(p.vy, p.vx));
      }
    }
  }
}
