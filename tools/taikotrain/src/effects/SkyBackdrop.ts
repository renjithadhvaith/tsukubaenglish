import Phaser from 'phaser';

interface TwinkleStar {
  sprite: Phaser.GameObjects.Image;
  nx: number;
  ny: number;
  phase: number;
  speed: number;
  baseScale: number;
}

interface DriftingCloud {
  sprite: Phaser.GameObjects.Image;
  x: number;
  ny: number;
  speed: number;
  baseAlpha: number;
  scaleX: number;
  scaleY: number;
  baseTint: number;
}

/**
 * Living night sky backdrop:
 * - Animated deep-blue to violet gradient sky
 * - Twinkling pinpoint & 4-point sparkle stars
 * - Drifting glowing clouds that catch firework flashes
 * - Far-layer atmospheric mist for depth-of-field softness
 * - Subtle beat flash & poster vignette
 */
export class SkyBackdrop {
  private scene: Phaser.Scene;
  private gradientSky: Phaser.GameObjects.Image;
  private violetGlow: Phaser.GameObjects.Image;
  private skyFlashRect: Phaser.GameObjects.Rectangle;
  private beatFlashRect: Phaser.GameObjects.Rectangle;
  private mistTile: Phaser.GameObjects.TileSprite;
  private vignette: Phaser.GameObjects.Image;

  private stars: TwinkleStar[] = [];
  private clouds: DriftingCloud[] = [];

  private flashAlpha = 0;
  private flashColor = 0xffd966;
  private beatFlashAlpha = 0;
  private width = 1280;
  private height = 720;

  constructor(scene: Phaser.Scene, width: number, height: number) {
    this.scene = scene;
    this.width = width;
    this.height = height;
    this.ensureTextures();

    // Deep-blue to indigo-violet gradient base (depth -2)
    this.gradientSky = scene.add
      .image(0, 0, 'fx_sky_grad')
      .setOrigin(0, 0)
      .setDepth(-2);

    // Breathing aurora/violet glow band that shifts gently across the night sky (depth -1)
    this.violetGlow = scene.add
      .image(width * 0.5, height * 0.28, 'soft_glow')
      .setTint(0x6b38b5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.24)
      .setDepth(-1);

    // Twinkling stars (depth 2)
    const starTints = [0xfff5d6, 0xdceeff, 0xffe09c, 0xf2d9ff];
    for (let i = 0; i < 46; i++) {
      const isSparkle = i % 5 === 0;
      const nx = Math.random();
      const ny = 0.03 + Math.random() * 0.36;
      const baseScale = isSparkle
        ? Phaser.Math.FloatBetween(0.22, 0.42)
        : Phaser.Math.FloatBetween(0.08, 0.18);
      const spr = scene.add
        .image(nx * width, ny * height, isSparkle ? 'fx_star4' : 'soft_glow')
        .setTint(starTints[i % starTints.length])
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(2);
      this.stars.push({
        sprite: spr,
        nx,
        ny,
        phase: Math.random() * Math.PI * 2,
        speed: Phaser.Math.FloatBetween(1.4, 3.8),
        baseScale,
      });
    }

    // Drifting glowing clouds (depth 3)
    for (let i = 0; i < 7; i++) {
      const ny = 0.08 + (i % 4) * 0.075 + Math.random() * 0.03;
      const x = (i / 7) * width;
      const baseTint = i % 2 === 0 ? 0x3b3578 : 0x523980;
      const scaleX = Phaser.Math.FloatBetween(1.1, 2.2);
      const scaleY = Phaser.Math.FloatBetween(0.75, 1.35);
      const spr = scene.add
        .image(x, ny * height, 'fx_cloud')
        .setTint(baseTint)
        .setAlpha(0.42)
        .setScale(scaleX, scaleY)
        .setDepth(3);
      this.clouds.push({
        sprite: spr,
        x,
        ny,
        speed: Phaser.Math.FloatBetween(6, 16),
        baseAlpha: Phaser.Math.FloatBetween(0.28, 0.48),
        scaleX,
        scaleY,
        baseTint,
      });
    }

    // Firework sky illumination flash (depth 4: tints sky & clouds softly)
    this.skyFlashRect = scene.add
      .rectangle(0, 0, width, height, 0xffd966, 0)
      .setOrigin(0, 0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(4);

    // Atmospheric mist ribbon between far pagoda (depth 5) and mid_yatai (depth 10)
    this.mistTile = scene.add
      .tileSprite(0, height * 0.34, width, 160, 'fx_mist')
      .setOrigin(0, 0.5)
      .setAlpha(0.36)
      .setDepth(6);

    // Gentle warm beat-pulse flash across the whole scene (depth 67)
    this.beatFlashRect = scene.add
      .rectangle(0, 0, width, height, 0xffb84d, 0)
      .setOrigin(0, 0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(67);

    // Subtle poster vignette (depth 68, below HUD at 70 so HUD stays crystal clear)
    this.vignette = scene.add
      .image(0, 0, 'fx_vignette')
      .setOrigin(0, 0)
      .setAlpha(0.44)
      .setDepth(68);
  }

  private ensureTextures(): void {
    const tex = this.scene.textures;

    if (!tex.exists('fx_sky_grad')) {
      const c = tex.createCanvas('fx_sky_grad', 64, 512);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0, '#05091f');
        grad.addColorStop(0.28, '#0f1642');
        grad.addColorStop(0.58, '#231c5c');
        grad.addColorStop(0.84, '#3a225c');
        grad.addColorStop(1, '#261333');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 512);
        c.refresh();
      }
    }

    if (!tex.exists('fx_star4')) {
      const c = tex.createCanvas('fx_star4', 32, 32);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 14);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.4, 'rgba(255, 245, 210, 0.5)');
        grad.addColorStop(1, 'rgba(255, 245, 210, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.moveTo(16, 1);
        ctx.lineTo(18.2, 13.8);
        ctx.lineTo(31, 16);
        ctx.lineTo(18.2, 18.2);
        ctx.lineTo(16, 31);
        ctx.lineTo(13.8, 18.2);
        ctx.lineTo(1, 16);
        ctx.lineTo(13.8, 13.8);
        ctx.closePath();
        ctx.fill();
        c.refresh();
      }
    }

    if (!tex.exists('fx_cloud')) {
      const c = tex.createCanvas('fx_cloud', 256, 96);
      if (c) {
        const ctx = c.getContext();
        const blobs = [
          [74, 56, 54],
          [124, 44, 62],
          [178, 56, 52],
          [104, 60, 48],
          [156, 62, 46],
        ];
        for (const [bx, by, br] of blobs) {
          const g = ctx.createRadialGradient(bx, by, 4, bx, by, br);
          g.addColorStop(0, 'rgba(255, 244, 255, 0.62)');
          g.addColorStop(0.55, 'rgba(210, 200, 255, 0.25)');
          g.addColorStop(1, 'rgba(180, 170, 255, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 256, 96);
        }
        c.refresh();
      }
    }

    if (!tex.exists('fx_mist')) {
      const c = tex.createCanvas('fx_mist', 512, 128);
      if (c) {
        const ctx = c.getContext();
        const g = ctx.createLinearGradient(0, 0, 0, 128);
        g.addColorStop(0, 'rgba(110, 118, 210, 0)');
        g.addColorStop(0.45, 'rgba(145, 135, 225, 0.42)');
        g.addColorStop(0.7, 'rgba(255, 185, 130, 0.22)');
        g.addColorStop(1, 'rgba(90, 80, 160, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 128);
        c.refresh();
      }
    }

    if (!tex.exists('fx_vignette')) {
      const c = tex.createCanvas('fx_vignette', 512, 512);
      if (c) {
        const ctx = c.getContext();
        const g = ctx.createRadialGradient(256, 256, 155, 256, 256, 360);
        g.addColorStop(0, 'rgba(8, 6, 22, 0)');
        g.addColorStop(0.68, 'rgba(8, 6, 22, 0.16)');
        g.addColorStop(1, 'rgba(5, 4, 18, 0.78)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
        c.refresh();
      }
    }
  }

  public triggerFireworkFlash(color: number, intensity: number): void {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, Math.min(0.4, intensity));
  }

  public triggerBeatFlash(isAccent: boolean): void {
    this.beatFlashAlpha = isAccent ? 0.11 : 0.055;
  }

  public resize(width: number, height: number, trackY: number): void {
    this.width = width;
    this.height = height;

    this.gradientSky.setDisplaySize(width, height);
    this.violetGlow
      .setPosition(width * 0.5, height * 0.28)
      .setDisplaySize(width * 1.15, height * 0.62);
    this.skyFlashRect.setSize(width, height);
    this.beatFlashRect.setSize(width, height);
    this.mistTile
      .setPosition(0, trackY - height * 0.34)
      .setSize(width, Math.max(96, height * 0.24));
    this.vignette.setDisplaySize(width, height);

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.sprite.setPosition(s.nx * width, s.ny * height);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const cl = this.clouds[i];
      cl.sprite.setY(cl.ny * height);
    }
  }

  public update(dt: number, nowSec: number, scrollSpeed: number): void {
    // Animate breathing violet aurora tint
    const wave = 0.5 + 0.5 * Math.sin(nowSec * 0.45);
    this.violetGlow
      .setAlpha(0.18 + wave * 0.12)
      .setX(this.width * (0.42 + 0.16 * Math.sin(nowSec * 0.22)));

    // Twinkle stars
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(nowSec * s.speed + s.phase));
      s.sprite.setAlpha(tw).setScale(s.baseScale * (0.82 + 0.3 * tw));
    }

    // Drift glowing clouds & tint them with active firework light!
    const hasFlash = this.flashAlpha > 0.02;
    for (let i = 0; i < this.clouds.length; i++) {
      const cl = this.clouds[i];
      cl.x -= (cl.speed + scrollSpeed * 0.08) * dt;
      if (cl.x < -220) {
        cl.x = this.width + 220;
      }
      cl.sprite.setX(cl.x);
      if (hasFlash) {
        cl.sprite
          .setTint(this.flashColor)
          .setAlpha(Math.min(0.78, cl.baseAlpha + this.flashAlpha * 0.95));
      } else {
        cl.sprite.setTint(cl.baseTint).setAlpha(cl.baseAlpha);
      }
    }

    // Decay firework sky flash
    if (this.flashAlpha > 0.002) {
      this.flashAlpha *= Math.pow(0.86, dt * 60);
      this.skyFlashRect.setFillStyle(this.flashColor, this.flashAlpha * 0.55);
    } else if (this.flashAlpha > 0) {
      this.flashAlpha = 0;
      this.skyFlashRect.setFillStyle(this.flashColor, 0);
    }

    // Decay gentle beat color flash
    if (this.beatFlashAlpha > 0.002) {
      this.beatFlashAlpha *= Math.pow(0.84, dt * 60);
      this.beatFlashRect.setFillStyle(0xffbe55, this.beatFlashAlpha);
    } else if (this.beatFlashAlpha > 0) {
      this.beatFlashAlpha = 0;
      this.beatFlashRect.setFillStyle(0xffbe55, 0);
    }

    // Drift atmospheric mist
    this.mistTile.tilePositionX += (12 + scrollSpeed * 0.32) * dt;
  }
}
