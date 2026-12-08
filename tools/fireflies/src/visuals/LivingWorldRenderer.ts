import Phaser from 'phaser';
import type { LayoutMetrics } from '../types';
import type { ActiveRipple } from './PooledVfx';
import { createSkySample, rgbCss, sampleSkyPalette, type SkySample } from './SkyPalette';

export interface FireflyLightSource {
  x: number;
  y: number;
  intensity: number;
  active: boolean;
}

interface StarNode {
  sprite: Phaser.GameObjects.Image;
  nx: number;
  ny: number;
  phase: number;
  speed: number;
  baseScale: number;
}

interface CloudNode {
  sprite: Phaser.GameObjects.Image;
  rimGlow: Phaser.GameObjects.Image;
  x: number;
  ny: number;
  speed: number;
  scaleX: number;
  scaleY: number;
  baseAlpha: number;
}

interface MistBand {
  sprite: Phaser.GameObjects.Image;
  nx: number;
  ny: number;
  speed: number;
  scaleX: number;
  scaleY: number;
  baseAlpha: number;
}

interface AmbientFireflyNode {
  halo: Phaser.GameObjects.Image;
  core: Phaser.GameObjects.Image;
  refl: Phaser.GameObjects.Image;
  nx: number;
  ny: number;
  riseOffset: number;
  riseSpeed: number;
  phase: number;
  speedX: number;
  ampX: number;
  blinkSpeed: number;
  threshold: number; // skyProgress threshold at which it awakens
  hasReflection: boolean;
}

interface RiceStalkNode {
  sprite: Phaser.GameObjects.Image;
  nx: number;
  ny: number;
  baseAngle: number;
  bendAngle: number;
  bendVel: number;
  heightScale: number;
  phase: number;
}

interface FireflyReflectionSlot {
  reflHalo: Phaser.GameObjects.Image;
  reflCore: Phaser.GameObjects.Image;
  lightPool: Phaser.GameObjects.Image;
}

const STAR_COUNT = 46;
const AMBIENT_FIREFLY_COUNT = 32;
const WORD_REFLECTION_SLOTS = 2;

export class LivingWorldRenderer {
  private scene: Phaser.Scene;
  private width = 1280;
  private height = 720;
  private waterLineY = 320;

  // Sky progression (0 = late sunset, 0.45 = twilight, 1 = deep starry night)
  private skyProgress = 0.05;
  private targetSkyProgress = 0.05;
  private lastBakedSkyProgress = -1;
  private skySample: SkySample = createSkySample();

  // Dynamic gradient textures (tiny 4x64 canvases — ultra fast updates!)
  private skyGradTex: Phaser.Textures.CanvasTexture | null = null;
  private waterGradTex: Phaser.Textures.CanvasTexture | null = null;
  private skySprite: Phaser.GameObjects.Image;
  private waterSprite: Phaser.GameObjects.Image;

  // Celestial layer
  private stars: StarNode[] = [];
  private moonHalo: Phaser.GameObjects.Image;
  private moonSprite: Phaser.GameObjects.Image;
  private clouds: CloudNode[] = [];

  // Far mountains + valley mist
  private mountainLeft: Phaser.GameObjects.Image;
  private mountainRight: Phaser.GameObjects.Image;
  private mistBands: MistBand[] = [];

  // Living water reflections + ripples
  private moonReflHalo: Phaser.GameObjects.Image;
  private moonReflSprite: Phaser.GameObjects.Image;
  private waterRippleGfx: Phaser.GameObjects.Graphics;
  private shrineRefl: Phaser.GameObjects.Image;
  private fireflyReflSlots: FireflyReflectionSlot[] = [];

  // Shrine hill & lanterns
  private shrineSprite: Phaser.GameObjects.Image;
  private lanternGlows: Array<{
    sprite: Phaser.GameObjects.Image;
    refl: Phaser.GameObjects.Image;
    ox: number;
    oy: number;
    phase: number;
    baseScale: number;
  }> = [];

  // Middle paddy dikes (cached offscreen canvas redrawn only on resize)
  private dikesSprite: Phaser.GameObjects.Image;
  private dikesTexKey = 'paddy_dikes_dyn';

  // Jar ground light pool
  private jarGroundPool: Phaser.GameObjects.Image;
  private jarGlowStrength = 0.35;

  // Ambient rising fireflies
  private ambientFireflies: AmbientFireflyNode[] = [];

  // Foreground wind-swaying rice stalks + clusters
  private riceClusters: Array<{
    sprite: Phaser.GameObjects.Image;
    nx: number;
    ny: number;
    baseAngle: number;
    bendAngle: number;
    bendVel: number;
    phase: number;
  }> = [];
  private riceStalks: RiceStalkNode[] = [];

  // Post-processing overlays (vignette + subtle color grade)
  private paintedBackdrop: Phaser.GameObjects.Image | null = null;
  private vignetteSprite: Phaser.GameObjects.Image;
  private colorGradeRect: Phaser.GameObjects.Rectangle;

  // Smooth camera drift + pointer parallax
  private parallaxX = 0;
  private parallaxY = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // 1. Sky gradient canvas texture (4x64)
    if (scene.textures.exists('sky_grad_dyn')) {
      scene.textures.remove('sky_grad_dyn');
    }
    this.skyGradTex = scene.textures.createCanvas('sky_grad_dyn', 4, 64);
    this.skySprite = scene.add
      .image(0, 0, 'sky_grad_dyn')
      .setOrigin(0, 0)
      .setDepth(0);

    // 2. Twinkling stars
    const starTints = [0xffffff, 0xfff3cc, 0xcce8ff, 0xffe4d6];
    for (let i = 0; i < STAR_COUNT; i++) {
      const sp = scene.add
        .image(0, 0, 'sparkle_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(1)
        .setTint(starTints[i % starTints.length]);
      this.stars.push({
        sprite: sp,
        nx: (i * 0.1731 + 0.05) % 0.96 + 0.02,
        ny: 0.03 + ((i * 0.2917) % 0.36),
        phase: i * 1.73,
        speed: 1.1 + (i % 7) * 0.32,
        baseScale: 0.14 + (i % 5) * 0.075,
      });
    }

    // 3. Full moon + halo
    this.moonHalo = scene.add
      .image(0, 0, 'glow_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xfff4d4)
      .setDepth(1.8);
    this.moonSprite = scene.add
      .image(0, 0, 'moon_painted')
      .setOrigin(0.5, 0.5)
      .setDepth(2.0);

    // 4. Drifting painted clouds with moonlit edge glow
    const cloudConfigs = [
      { x: 0.18, ny: 0.17, speed: 6.5, sx: 0.85, sy: 0.65, alpha: 0.55 },
      { x: 0.48, ny: 0.13, speed: 4.8, sx: 1.05, sy: 0.72, alpha: 0.48 },
      { x: 0.78, ny: 0.21, speed: 7.2, sx: 0.92, sy: 0.62, alpha: 0.52 },
      { x: 0.34, ny: 0.27, speed: 9.0, sx: 0.72, sy: 0.50, alpha: 0.38 },
      { x: 0.88, ny: 0.11, speed: 5.5, sx: 0.82, sy: 0.56, alpha: 0.42 },
    ];
    for (const cfg of cloudConfigs) {
      const rimGlow = scene.add
        .image(0, 0, 'glow_soft')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xfff1cf)
        .setDepth(2.2)
        .setAlpha(0);
      const sp = scene.add
        .image(0, 0, 'cloud_wisp')
        .setOrigin(0.5, 0.5)
        .setDepth(2.3)
        .setAlpha(cfg.alpha);
      this.clouds.push({
        sprite: sp,
        rimGlow,
        x: cfg.x * 1280,
        ny: cfg.ny,
        speed: cfg.speed,
        scaleX: cfg.sx,
        scaleY: cfg.sy,
        baseAlpha: cfg.alpha,
      });
    }

    // 5. Far mountains (horizontally tileable pair with pre-baked subtle DOF blur)
    // Opaque bottom of layer_mountains.png sits at y=716/1024 (~0.70)
    this.mountainLeft = scene.add
      .image(0, 0, 'layer_mountains')
      .setOrigin(0, 0.7)
      .setDepth(3.0);
    this.mountainRight = scene.add
      .image(0, 0, 'layer_mountains')
      .setOrigin(0, 0.7)
      .setDepth(3.0);

    // 6. Soft drifting valley mist bands
    for (let i = 0; i < 4; i++) {
      const m = scene.add
        .image(0, 0, 'mist_puff')
        .setBlendMode(Phaser.BlendModes.SCREEN)
        .setDepth(3.4);
      this.mistBands.push({
        sprite: m,
        nx: i * 0.28,
        ny: 0.40 + (i % 2) * 0.04,
        speed: 0.008 + i * 0.003,
        scaleX: 5.2 + i * 0.8,
        scaleY: 0.85 + (i % 2) * 0.35,
        baseAlpha: 0.26,
      });
    }

    // 7. Living Water base gradient (4x64)
    if (scene.textures.exists('water_grad_dyn')) {
      scene.textures.remove('water_grad_dyn');
    }
    this.waterGradTex = scene.textures.createCanvas('water_grad_dyn', 4, 64);
    this.waterSprite = scene.add
      .image(0, 0, 'water_grad_dyn')
      .setOrigin(0, 0)
      .setDepth(4.0);

    // 8. Water reflections (moon, shrine, fireflies, wind shimmer lines)
    this.moonReflHalo = scene.add
      .image(0, 0, 'glow_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xfff4d4)
      .setDepth(4.2);
    this.moonReflSprite = scene.add
      .image(0, 0, 'moon_painted')
      .setOrigin(0.5, 0.5)
      .setFlipY(true)
      .setDepth(4.25)
      .setAlpha(0.38);

    // Opaque bottom of layer_shrine_hill.png is at 0.765 -> flipped reflection origin is 0.235
    this.shrineRefl = scene.add
      .image(0, 0, 'layer_shrine_hill')
      .setOrigin(1, 0.235)
      .setFlipY(true)
      .setDepth(4.3)
      .setAlpha(0.26);

    // Reflection & ground light-pool slots for the 2 word fireflies
    for (let i = 0; i < WORD_REFLECTION_SLOTS; i++) {
      this.fireflyReflSlots.push({
        reflHalo: scene.add
          .image(0, 0, 'glow_soft')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(0xffdf78)
          .setDepth(4.45)
          .setVisible(false),
        reflCore: scene.add
          .image(0, 0, 'sparkle_dot')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(0xfff7c2)
          .setDepth(4.46)
          .setVisible(false),
        lightPool: scene.add
          .image(0, 0, 'glow_soft')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(0xffe17a)
          .setDepth(5.4)
          .setVisible(false),
      });
    }

    this.waterRippleGfx = scene.add.graphics().setDepth(4.6);
    // Painted storybook backdrop (moon, stars, mountains, shrine hill and mirror paddies in one picture).
    // It sits above the drawn sky/water/dikes (depth < 5.35) and below the live fireflies, frogs, rice and jar.
    if (scene.textures.exists('paddy_painted')) {
      this.paintedBackdrop = scene.add.image(0, 0, 'paddy_painted').setOrigin(0.5, 0.5).setDepth(5.35);
    }

    // 9. Shrine hill layer + flickering paper lanterns
    // Anchor right-bottom grass line (y=785/1024 = 0.765) cleanly onto the horizon
    this.shrineSprite = scene.add
      .image(0, 0, 'layer_shrine_hill')
      .setOrigin(1, 0.765)
      .setDepth(5.0);

    // Lantern positions relative to shrine hill (origin 1, 0.765)
    const lanternOffsets = [
      { ox: -0.254, oy: -0.205, scale: 0.52 },
      { ox: -0.165, oy: -0.208, scale: 0.48 },
    ];
    for (let i = 0; i < lanternOffsets.length; i++) {
      const def = lanternOffsets[i];
      const sprite = scene.add
        .image(0, 0, 'glow_soft')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xffb84d)
        .setDepth(5.2);
      const refl = scene.add
        .image(0, 0, 'glow_soft')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xffb84d)
        .setDepth(4.35);
      this.lanternGlows.push({
        sprite,
        refl,
        ox: def.ox,
        oy: def.oy,
        phase: i * 2.1 + 0.5,
        baseScale: def.scale,
      });
    }

    // 10. Painterly terraced paddy dikes (drawn onto cached canvas on resize)
    if (!scene.textures.exists(this.dikesTexKey)) {
      scene.textures.createCanvas(this.dikesTexKey, 64, 64);
    }
    this.dikesSprite = scene.add
      .image(0, 0, this.dikesTexKey)
      .setOrigin(0.5, 0)
      .setDepth(5.3);

    // 11. Warm ground light pool under the jar
    this.jarGroundPool = scene.add
      .image(0, 0, 'glow_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffd966)
      .setDepth(7.5)
      .setAlpha(0.28);

    // 12. Ambient rising fireflies (more awaken as night falls!)
    for (let i = 0; i < AMBIENT_FIREFLY_COUNT; i++) {
      const hasReflection = i < 12;
      const halo = scene.add
        .image(0, 0, 'glow_soft')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(i % 4 === 0 ? 0xd8ff8a : 0xffe066)
        .setDepth(6.6)
        .setScale(0.18 + (i % 4) * 0.06);
      const core = scene.add
        .image(0, 0, 'sparkle_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xfffbe0)
        .setDepth(6.7)
        .setScale(0.2 + (i % 3) * 0.08);
      const refl = scene.add
        .image(0, 0, 'glow_soft')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xffe066)
        .setDepth(4.42)
        .setScale(0.16, 0.07)
        .setVisible(hasReflection);

      this.ambientFireflies.push({
        halo,
        core,
        refl,
        nx: 0.05 + ((i * 0.1937) % 0.9),
        ny: 0.34 + ((i * 0.2713) % 0.56),
        riseOffset: (i * 19) % 100,
        riseSpeed: 7 + (i % 5) * 3.2,
        phase: i * 1.47,
        speedX: 0.35 + (i % 5) * 0.14,
        ampX: 14 + (i % 4) * 10,
        blinkSpeed: 1.8 + (i % 6) * 0.45,
        threshold: i / AMBIENT_FIREFLY_COUNT,
        hasReflection,
      });
    }

    // 13. Foreground swaying rice clusters (existing rice_fg art on bottom banks)
    const riceDefs = [
      { nx: 0.05, ny: 1.04, angle: -4 },
      { nx: 0.16, ny: 1.06, angle: 3 },
      { nx: 0.27, ny: 1.08, angle: -2 },
      { nx: 0.73, ny: 1.08, angle: 2 },
      { nx: 0.84, ny: 1.06, angle: -3 },
      { nx: 0.95, ny: 1.04, angle: 4 },
    ];
    for (let i = 0; i < riceDefs.length; i++) {
      const def = riceDefs[i];
      const sp = scene.add
        .image(0, 0, 'rice_fg')
        .setOrigin(0.5, 1.0)
        .setDepth(8.0)
        .setAlpha(0.92);
      this.riceClusters.push({
        sprite: sp,
        nx: def.nx,
        ny: def.ny,
        baseAngle: def.angle,
        bendAngle: 0,
        bendVel: 0,
        phase: i * 0.85,
      });
    }

    // 14. Individual wind-wave & finger-reactive foreground rice stalks (left & right corners only — clear of jar & play zone!)
    const stalkXPositions = [
      0.015, 0.04, 0.068, 0.095, 0.122, 0.15, 0.178, 0.205, 0.232, 0.26, 0.29, 0.318,
      0.682, 0.71, 0.74, 0.768, 0.795, 0.822, 0.85, 0.878, 0.905, 0.932, 0.96, 0.985,
    ];
    for (let i = 0; i < stalkXPositions.length; i++) {
      const nx = stalkXPositions[i];
      const edgeBias = nx < 0.5 ? 1 - nx / 0.35 : (nx - 0.65) / 0.35;
      const heightScale = 0.55 + Math.max(0, edgeBias) * 0.52 + (i % 3) * 0.1;
      const sp = scene.add
        .image(0, 0, 'rice_stalk_tex')
        .setOrigin(0.5, 1.0)
        .setDepth(8.5)
        .setFlipX(nx > 0.5);
      this.riceStalks.push({
        sprite: sp,
        nx,
        ny: 1.03 + (i % 3) * 0.012,
        baseAngle: (nx < 0.5 ? 1 : -1) * (4 + (i % 4) * 2.2),
        bendAngle: 0,
        bendVel: 0,
        heightScale,
        phase: nx * 9.5,
      });
    }

    // 15. Subtle vignette + soft color grading (below HUD at depth 40, above gameplay)
    this.colorGradeRect = scene.add
      .rectangle(0, 0, 1280, 720, 0x3056a4, 0.06)
      .setOrigin(0, 0)
      .setBlendMode(Phaser.BlendModes.SCREEN)
      .setDepth(35)
      .setScrollFactor(0);

    this.vignetteSprite = scene.add
      .image(0, 0, 'vignette_tex')
      .setOrigin(0, 0)
      .setDepth(36)
      .setAlpha(0.42)
      .setScrollFactor(0);

    this.bakeGradients(true);
  }

  public setSkyTargetProgress(progress: number, immediate = false): void {
    this.targetSkyProgress = Phaser.Math.Clamp(progress, 0, 1);
    if (immediate) {
      this.skyProgress = this.targetSkyProgress;
      this.bakeGradients(true);
    }
  }

  public setJarGlowStrength(strength: number): void {
    this.jarGlowStrength = Phaser.Math.Clamp(strength, 0.25, 1.0);
  }

  public getStarAlpha(): number {
    return this.skySample.starAlpha;
  }

  public applyLayout(layout: LayoutMetrics): void {
    this.width = layout.width;
    this.height = layout.height;
    this.waterLineY = layout.waterLineY;

    // Sky & Water planes
    this.skySprite.setPosition(0, 0).setDisplaySize(this.width, this.waterLineY + 28);
    this.waterSprite
      .setPosition(0, this.waterLineY)
      .setDisplaySize(this.width, this.height - this.waterLineY + 8);

    // Stars
    for (const s of this.stars) {
      s.sprite.setPosition(this.width * s.nx, this.height * s.ny);
    }

    // Moon sizing
    const moonSize = Phaser.Math.Clamp(Math.min(this.width, this.height) * 0.19, 74, 156);
    this.moonSprite.setDisplaySize(moonSize, moonSize);
    this.moonHalo.setDisplaySize(moonSize * 2.9, moonSize * 2.9);
    this.moonReflSprite.setDisplaySize(moonSize * 1.06, moonSize * 0.72);
    this.moonReflHalo.setDisplaySize(moonSize * 2.4, moonSize * 1.35);

    // Far mountains (full-width seamless coverage at every aspect ratio)
    const mtnW = Math.max(this.width * 1.12, this.height * 1.35);
    const mtnH = mtnW * 0.5;
    this.mountainLeft.setDisplaySize(mtnW, mtnH);
    this.mountainRight.setDisplaySize(mtnW, mtnH);

    // Shrine hill (gracefully scaled on the right horizon, clear of center moon & top HUD)
    const shrineScale = Phaser.Math.Clamp(Math.min(this.width / 2350, this.height / 1450), 0.24, 0.56);
    this.shrineSprite.setScale(shrineScale);
    this.shrineRefl.setScale(shrineScale, shrineScale * 0.54);

    // Rebuild cached terraced dikes canvas to match viewport cleanly
    this.rebuildPaddyDikesTexture();

    // Foreground rice clusters
    const riceScaleX = Phaser.Math.Clamp(this.width / 5200, 0.16, 0.32);
    const riceScaleY = Phaser.Math.Clamp(this.height / 3600, 0.14, 0.28);
    for (const r of this.riceClusters) {
      r.sprite.setScale(riceScaleX, riceScaleY);
      r.sprite.setPosition(this.width * r.nx, this.height * r.ny);
    }

    // Individual foreground rice stalks
    const baseStalkH = Phaser.Math.Clamp(this.height * (layout.isShort ? 0.22 : 0.25), 76, 195);
    for (const st of this.riceStalks) {
      const targetH = baseStalkH * st.heightScale;
      const sc = targetH / 256;
      st.sprite.setScale(sc);
      st.sprite.setPosition(this.width * st.nx, this.height * st.ny);
    }

    if (this.paintedBackdrop) {
      const src = this.paintedBackdrop.texture.getSourceImage() as { width: number; height: number };
      const k = Math.max(this.width / src.width, this.height / src.height);
      // keep the moon in view: anchor a little above centre when the screen is wider than the picture
      this.paintedBackdrop.setScale(k).setPosition(this.width / 2, Math.min(this.height / 2, (src.height * k) / 2 - (src.height * k - this.height) * 0.35));
    }

    // Post-processing overlays
    this.colorGradeRect.setDisplaySize(this.width, this.height);
    this.vignetteSprite.setDisplaySize(this.width, this.height);

    this.bakeGradients(true);
  }

  private rebuildPaddyDikesTexture(): void {
    const texW = Math.min(1024, Math.max(512, Math.round(this.width * 0.85)));
    const waterH = Math.max(120, this.height - this.waterLineY);
    const texH = Math.min(512, Math.max(256, Math.round(waterH * 0.85)));

    if (this.scene.textures.exists(this.dikesTexKey)) {
      this.scene.textures.remove(this.dikesTexKey);
    }
    const canvasTex = this.scene.textures.createCanvas(this.dikesTexKey, texW, texH);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, texW, texH);

    // Soft organic hand-painted watercolor dike embankments
    const drawOrganicDike = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      w0: number,
      w1: number,
      wobbleAmp: number,
      seed: number
    ) => {
      const steps = 28;
      const pts: Array<[number, number, number]> = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const wob = Math.sin(t * Math.PI * 3.5 + seed) * wobbleAmp * Math.sin(t * Math.PI);
        const px = x0 + (x1 - x0) * t + wob;
        const py = y0 + (y1 - y0) * t + Math.cos(t * Math.PI * 2.5 + seed) * (wobbleAmp * 0.35);
        const w = w0 + (w1 - w0) * Math.pow(t, 1.15);
        pts.push([px, py, w]);
      }

      // Pass 1: Soft dark water reflection shadow under the grassy bank
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < steps; i++) {
        const [px0, py0, w] = pts[i];
        const [px1, py1] = pts[i + 1];
        ctx.strokeStyle = 'rgba(8, 22, 34, 0.45)';
        ctx.lineWidth = w * 1.65;
        ctx.beginPath();
        ctx.moveTo(px0, py0 + w * 0.32);
        ctx.lineTo(px1, py1 + w * 0.32);
        ctx.stroke();
      }

      // Pass 2: Deep mossy earthen bank body
      for (let i = 0; i < steps; i++) {
        const [px0, py0, w] = pts[i];
        const [px1, py1] = pts[i + 1];
        ctx.strokeStyle = 'rgba(22, 54, 58, 0.9)';
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.lineTo(px1, py1);
        ctx.stroke();
      }

      // Pass 3: Soft painterly grass crown + moonlight top rim
      for (let i = 0; i < steps; i++) {
        const [px0, py0, w] = pts[i];
        const [px1, py1] = pts[i + 1];
        ctx.strokeStyle = 'rgba(54, 102, 92, 0.65)';
        ctx.lineWidth = Math.max(1.5, w * 0.52);
        ctx.beginPath();
        ctx.moveTo(px0, py0 - w * 0.16);
        ctx.lineTo(px1, py1 - w * 0.16);
        ctx.stroke();
      }

      // Pass 4: Organic painterly grass tufts along the bund
      ctx.strokeStyle = 'rgba(34, 78, 72, 0.82)';
      ctx.lineWidth = 1.8;
      for (let i = 1; i < steps; i++) {
        const [px, py, w] = pts[i];
        const tuftH = Math.max(3, w * 0.62);
        const lean = Math.sin(i * 1.7 + seed) * (tuftH * 0.45);
        ctx.beginPath();
        ctx.moveTo(px - w * 0.18, py - w * 0.1);
        ctx.lineTo(px - w * 0.18 + lean - 2, py - tuftH);
        ctx.moveTo(px + w * 0.14, py - w * 0.08);
        ctx.lineTo(px + w * 0.14 + lean + 2, py - tuftH * 0.85);
        ctx.stroke();
      }
    };

    // Soft misty far shoreline bank blending sky & water
    drawOrganicDike(-20, texH * 0.025, texW + 20, texH * 0.025, 4.5, 4.5, 2.5, 0.4);
    // Mid-terrace gentle curving bund
    drawOrganicDike(-20, texH * 0.21, texW + 20, texH * 0.20, 6.5, 7.5, 4.0, 1.8);

    // Perspective receding grassy dikes framing the wide central moonlit mirror pool
    drawOrganicDike(texW * 0.35, texH * 0.025, texW * 0.04, texH * 1.02, 4, 24, 6.5, 0.9);
    drawOrganicDike(texW * 0.65, texH * 0.025, texW * 0.96, texH * 1.02, 4, 24, 6.5, 2.6);
    drawOrganicDike(texW * 0.17, texH * 0.025, -texW * 0.09, texH * 0.56, 3.5, 14, 4.5, 3.4);
    drawOrganicDike(texW * 0.83, texH * 0.025, texW * 1.09, texH * 0.56, 3.5, 14, 4.5, 4.2);

    canvasTex.refresh();
    this.dikesSprite
      .setTexture(this.dikesTexKey)
      .setPosition(this.width * 0.5, this.waterLineY - 2)
      .setDisplaySize(this.width + 48, waterH + 10);
  }

  private bakeGradients(force = false): void {
    if (!force && Math.abs(this.skyProgress - this.lastBakedSkyProgress) < 0.003) {
      return;
    }
    this.lastBakedSkyProgress = this.skyProgress;
    sampleSkyPalette(this.skyProgress, this.skySample);

    // Sky vertical gradient
    if (this.skyGradTex) {
      const ctx = this.skyGradTex.getContext();
      const grad = ctx.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0.0, rgbCss(this.skySample.zenith));
      grad.addColorStop(0.52, rgbCss(this.skySample.mid));
      grad.addColorStop(1.0, rgbCss(this.skySample.horizon));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 4, 64);
      this.skyGradTex.refresh();
    }

    // Water vertical reflection gradient
    if (this.waterGradTex) {
      const ctx = this.waterGradTex.getContext();
      const grad = ctx.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0.0, rgbCss(this.skySample.waterTop));
      grad.addColorStop(0.45, rgbCss(this.skySample.waterMid));
      grad.addColorStop(1.0, rgbCss(this.skySample.waterBottom));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 4, 64);
      this.waterGradTex.refresh();
    }

    // Tint atmospheric layers cleanly
    this.mountainLeft.setTint(this.skySample.mountainTint);
    this.mountainRight.setTint(this.skySample.mountainTint);
    this.shrineSprite.setTint(this.skySample.shrineTint);
    this.shrineRefl.setTint(this.skySample.shrineTint);
    this.moonSprite.setAlpha(this.skySample.moonAlpha);
    this.colorGradeRect.setFillStyle(this.skySample.gradeTint, this.skySample.gradeAlpha);
  }

  public nudgeRiceNear(x: number, y: number): boolean {
    let nudged = false;
    for (const r of this.riceClusters) {
      const rx = r.sprite.x;
      const ry = r.sprite.y - r.sprite.displayHeight * 0.45;
      const dist = Phaser.Math.Distance.Between(x, y, rx, ry);
      if (dist < 155) {
        const dir = x < rx ? 1 : -1;
        r.bendVel += dir * 22;
        nudged = true;
      }
    }
    for (const st of this.riceStalks) {
      const sx = st.sprite.x;
      const sy = st.sprite.y - st.sprite.displayHeight * 0.48;
      const dist = Phaser.Math.Distance.Between(x, y, sx, sy);
      if (dist < 135) {
        const dir = x < sx ? 1 : -1;
        const strength = (1 - dist / 135) * 44;
        st.bendVel += dir * strength;
        nudged = true;
      }
    }
    return nudged;
  }

  public update(
    dt: number,
    elapsed: number,
    targetParallaxX: number,
    targetParallaxY: number,
    pointerX: number,
    pointerY: number,
    pointerActive: boolean,
    jarX: number,
    jarY: number,
    wordFireflies: readonly FireflyLightSource[],
    ripples: readonly ActiveRipple[]
  ): void {
    // Smooth sky progression toward target round time-of-evening
    if (Math.abs(this.targetSkyProgress - this.skyProgress) > 0.0005) {
      this.skyProgress += (this.targetSkyProgress - this.skyProgress) * Math.min(1, dt * 0.85);
      this.bakeGradients(false);
    }

    // Gentle living camera drift + pointer parallax
    const driftX = Math.sin(elapsed * 0.28) * 7.5;
    const driftY = Math.cos(elapsed * 0.21) * 3.5;
    this.parallaxX += (targetParallaxX + driftX - this.parallaxX) * Math.min(1, dt * 3.6);
    this.parallaxY += (targetParallaxY + driftY - this.parallaxY) * Math.min(1, dt * 3.6);

    const w = this.width;
    const h = this.height;
    const wl = this.waterLineY;

    // 1. Twinkling stars (fade in as sky darkens)
    const starVis = this.skySample.starAlpha;
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.45 + 0.55 * Math.sin(elapsed * s.speed + s.phase);
      s.sprite.setPosition(w * s.nx + this.parallaxX * 0.08, h * s.ny + this.parallaxY * 0.06);
      s.sprite.setScale(s.baseScale * (0.85 + 0.25 * twinkle));
      s.sprite.setAlpha(starVis * twinkle);
    }

    // 2. Moon + Halo
    const moonX = w * 0.49 + this.parallaxX * 0.14;
    const moonY = wl * 0.44 + this.parallaxY * 0.10;
    this.moonSprite.setPosition(moonX, moonY);
    this.moonHalo
      .setPosition(moonX, moonY)
      .setAlpha((0.36 + 0.08 * Math.sin(elapsed * 0.9)) * this.skySample.moonAlpha);

    // 3. Drifting clouds with glowing edges near the moon
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += c.speed * dt;
      if (c.x > w + 280) {
        c.x = -280;
      }
      const cx = c.x + this.parallaxX * 0.18;
      const cy = wl * (0.28 + c.ny * 1.45) + this.parallaxY * 0.12;
      c.sprite
        .setPosition(cx, cy)
        .setScale(c.scaleX * (w / 1280), c.scaleY * (h / 720))
        .setTint(this.skySample.cloudTint)
        .setAlpha(c.baseAlpha);

      // Glowing silver/gold cloud edge when passing near the moon
      const distMoon = Math.hypot(cx - moonX, cy - moonY);
      const moonProximity = Math.max(0, 1 - distMoon / (w * 0.28));
      c.rimGlow
        .setPosition(cx + (moonX - cx) * 0.22, cy + (moonY - cy) * 0.22)
        .setScale(c.scaleX * 1.8 * (w / 1280), c.scaleY * 1.15 * (h / 720))
        .setAlpha(moonProximity * this.skySample.cloudRimAlpha * 0.52);
    }

    // 4. Far mountains (parallax 0.25x, tiled seamlessly full-width right on horizon)
    const mtnW = this.mountainLeft.displayWidth;
    const mtnY = wl + 4 + this.parallaxY * 0.18;
    const mtnOffset = ((this.parallaxX * 0.25) % mtnW + mtnW) % mtnW;
    this.mountainLeft.setPosition(mtnOffset - mtnW, mtnY);
    this.mountainRight.setPosition(mtnOffset, mtnY);

    // 5. Drifting valley mist
    for (let i = 0; i < this.mistBands.length; i++) {
      const m = this.mistBands[i];
      m.nx += m.speed * dt;
      if (m.nx > 1.25) m.nx = -0.25;
      m.sprite
        .setPosition(w * m.nx + this.parallaxX * 0.34, wl * (0.94 + (i % 2) * 0.05) + this.parallaxY * 0.2)
        .setScale(m.scaleX * (w / 1280), m.scaleY * (h / 720))
        .setTint(this.skySample.mistTint)
        .setAlpha(this.skySample.mistAlpha * (0.75 + 0.25 * Math.sin(elapsed * 0.7 + i)));
    }

    // 6. Shrine hill + flickering paper lanterns (parallax 0.44x, grounded cleanly on horizon)
    const shrineX = w + 28 + this.parallaxX * 0.44;
    const shrineY = wl + 6 + this.parallaxY * 0.26;
    this.shrineSprite.setPosition(shrineX, shrineY);
    this.shrineRefl.setPosition(shrineX, wl + 8 + this.parallaxY * 0.26);

    const shrineDispW = this.shrineSprite.displayWidth;
    const shrineDispH = this.shrineSprite.displayHeight;
    for (let i = 0; i < this.lanternGlows.length; i++) {
      const l = this.lanternGlows[i];
      const lx = shrineX + l.ox * shrineDispW;
      const ly = shrineY + l.oy * shrineDispH;
      const flicker = 0.84 + 0.16 * Math.sin(elapsed * 6.4 + l.phase) * Math.cos(elapsed * 2.9 + l.phase);
      const sc = l.baseScale * (h / 720) * (0.94 + 0.08 * flicker);
      l.sprite.setPosition(lx, ly).setScale(sc).setAlpha(0.68 * flicker);

      // Mirrored lantern shimmer in the right paddy water
      const reflY = wl + Math.max(22, (wl - ly) * 0.72);
      const waveX = Math.sin(elapsed * 2.2 + l.phase) * 5;
      l.refl
        .setPosition(lx + waveX, reflY)
        .setScale(sc * 0.9, sc * 0.42)
        .setAlpha(0.36 * flicker);
    }

    // 7. Middle terraced dikes (parallax 0.56x)
    this.dikesSprite.setPosition(w * 0.5 + this.parallaxX * 0.56, wl - 2 + this.parallaxY * 0.34);

    // 8. Living Water Reflections (moon + touch-ripple distortion + wind shimmer lines)
    const moonReflY = wl + (wl - moonY) * 0.72;
    let moonDistortX = Math.sin(elapsed * 1.9) * 4.5;
    let moonDistortY = 0;
    for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
      const r = ripples[rIdx];
      if (!r.active || r.age < 0) continue;
      const dx = moonX - r.x;
      const dy = moonReflY - r.y;
      const dist = Math.hypot(dx, dy);
      const band = Math.abs(dist - r.currentRadius);
      if (band < 38) {
        const push = (1 - band / 38) * (1 - r.age / r.maxAge) * 14;
        moonDistortX += (dx >= 0 ? 1 : -1) * push;
        moonDistortY += (dy >= 0 ? 1 : -1) * push * 0.35;
      }
    }
    this.moonReflSprite.setPosition(moonX + moonDistortX, moonReflY + moonDistortY);
    this.moonReflHalo
      .setPosition(moonX + moonDistortX * 0.6, moonReflY)
      .setAlpha((0.26 + 0.06 * Math.sin(elapsed * 1.4)) * this.skySample.moonAlpha);

    // Soft wind ripple shimmer lines across the water
    this.waterRippleGfx.clear();
    for (let i = 0; i < 9; i++) {
      const frac = 0.08 + i * 0.1;
      const sy = wl + (h - wl) * frac;
      const gust = Math.sin(elapsed * 1.55 - i * 0.85) * 18;
      const lineW = (46 + i * 18) * (0.82 + 0.18 * Math.cos(elapsed * 1.1 + i));
      const alpha = (0.1 + 0.06 * Math.sin(elapsed * 2.1 + i)) * this.skySample.moonAlpha;
      this.waterRippleGfx.fillStyle(0xeaf7ff, alpha);
      this.waterRippleGfx.fillRoundedRect(moonX - lineW * 0.5 + gust + moonDistortX * 0.5, sy, lineW, 2.4, 2);
    }

    // Traveling wind ripples across entire paddy water
    for (let i = 0; i < 10; i++) {
      const u = ((elapsed * 0.06 + i * 0.13) % 1);
      const rx = w * (0.08 + ((i * 0.23 + elapsed * 0.025) % 0.84));
      const ry = wl + (h - wl) * (0.12 + u * 0.8);
      const rw = 26 + u * 54;
      const rAlpha = Math.sin(u * Math.PI) * 0.14;
      this.waterRippleGfx.fillStyle(0xd4eeff, rAlpha);
      this.waterRippleGfx.fillRoundedRect(rx - rw * 0.5, ry, rw, 1.8, 1);
    }

    // 9. Mirrored reflections + light pools for active word fireflies!
    for (let i = 0; i < WORD_REFLECTION_SLOTS; i++) {
      const slot = this.fireflyReflSlots[i];
      const src = wordFireflies[i];
      if (!src || !src.active) {
        slot.reflHalo.setVisible(false);
        slot.reflCore.setVisible(false);
        slot.lightPool.setVisible(false);
        continue;
      }

      // Compute mirrored reflection below water line (or right beneath if already over water)
      const reflXBase = src.x;
      const reflYBase = src.y < wl
        ? wl + Math.min(h - wl - 28, (wl - src.y) * 0.65 + 24)
        : Math.min(h - 24, src.y + 42);

      let distX = Math.sin(elapsed * 3.1 + i * 2.2) * 6;
      let distScaleX = 1;
      for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
        const r = ripples[rIdx];
        if (!r.active || r.age < 0) continue;
        const dist = Math.hypot(reflXBase - r.x, reflYBase - r.y);
        const band = Math.abs(dist - r.currentRadius);
        if (band < 44) {
          const k = (1 - band / 44) * (1 - r.age / r.maxAge);
          distX += Math.sin(elapsed * 18 + i) * 14 * k;
          distScaleX += k * 0.45;
        }
      }

      const shimmer = (0.72 + 0.28 * Math.sin(elapsed * 4.4 + i * 1.9)) * src.intensity;
      slot.reflHalo
        .setVisible(true)
        .setPosition(reflXBase + distX, reflYBase)
        .setScale(1.05 * distScaleX, 0.36)
        .setAlpha(0.36 * shimmer);
      slot.reflCore
        .setVisible(true)
        .setPosition(reflXBase + distX * 1.2, reflYBase)
        .setScale(0.9 * distScaleX, 0.28)
        .setAlpha(0.45 * shimmer);

      // Soft warm light pool cast on water/rice directly beneath the firefly
      const poolY = Math.max(wl + 14, Math.min(h - 18, src.y + 62));
      slot.lightPool
        .setVisible(true)
        .setPosition(src.x, poolY)
        .setScale(1.35, 0.44)
        .setAlpha(0.24 * shimmer);
    }

    // 10. Jar ground illumination pool
    this.jarGroundPool
      .setPosition(jarX, Math.min(h - 6, jarY + 46))
      .setScale(1.6 + this.jarGlowStrength * 1.8, 0.55 + this.jarGlowStrength * 0.55)
      .setAlpha(0.18 + this.jarGlowStrength * 0.42);

    // 11. Ambient rising fireflies (more wake up as night falls!)
    const ffFactor = this.skySample.ambientFireflyFactor;
    for (let i = 0; i < this.ambientFireflies.length; i++) {
      const af = this.ambientFireflies[i];
      const awake = Phaser.Math.Clamp((ffFactor - af.threshold * 0.72) * 3.5, 0, 1);
      if (awake <= 0.02) {
        af.halo.setVisible(false);
        af.core.setVisible(false);
        af.refl.setVisible(false);
        continue;
      }

      af.riseOffset += af.riseSpeed * dt;
      if (af.riseOffset > h * 0.55) {
        af.riseOffset = 0;
      }

      const ax = w * af.nx + Math.sin(elapsed * af.speedX + af.phase) * af.ampX + this.parallaxX * 0.65;
      const ay = h * (0.94 - (af.riseOffset / h)) - (1 - af.ny) * h * 0.2;
      const blink = 0.18 + 0.82 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * af.blinkSpeed + af.phase), 1.6);
      const riseFade = Math.sin(Math.min(1, af.riseOffset / (h * 0.55)) * Math.PI);
      const alpha = awake * blink * riseFade;

      af.halo.setVisible(true).setPosition(ax, ay).setAlpha(alpha * 0.55);
      af.core.setVisible(true).setPosition(ax, ay).setAlpha(alpha * 0.95);

      if (af.hasReflection && ay < h - 30) {
        const ry = Math.max(wl + 10, Math.min(h - 14, wl + Math.abs(wl - ay) * 0.55 + 16));
        af.refl
          .setVisible(true)
          .setPosition(ax + Math.sin(elapsed * 2.8 + af.phase) * 4, ry)
          .setAlpha(alpha * 0.26);
      } else {
        af.refl.setVisible(false);
      }
    }

    // 12. Wind waves in the rice + finger repulsion!
    const windWaveSpeed = 2.35;
    for (let i = 0; i < this.riceClusters.length; i++) {
      const r = this.riceClusters[i];
      const gust = Math.sin(r.nx * 7.2 - elapsed * windWaveSpeed) * 4.2 + Math.sin(elapsed * 1.2 + r.phase) * 1.8;
      const spring = -r.bendAngle * 28 - r.bendVel * 4.5;
      r.bendVel += spring * dt;
      r.bendAngle = Phaser.Math.Clamp(r.bendAngle + r.bendVel * dt, -24, 24);
      r.sprite.setPosition(w * r.nx + this.parallaxX * 0.92, h * r.ny + this.parallaxY * 0.5);
      r.sprite.setAngle(r.baseAngle + gust + r.bendAngle);
    }

    for (let i = 0; i < this.riceStalks.length; i++) {
      const st = this.riceStalks[i];
      const sx = w * st.nx + this.parallaxX * 1.05;
      const sy = h * st.ny + this.parallaxY * 0.55;
      st.sprite.setPosition(sx, sy);

      // Traveling wind gust wave across the field
      const wave =
        Math.sin(st.nx * 9.0 - elapsed * windWaveSpeed) * 7.5 +
        Math.sin(st.nx * 16.0 - elapsed * 3.8 + st.phase) * 2.5;

      // Individual stalks bend away from the player's finger/cursor!
      let fingerPush = 0;
      if (pointerActive) {
        const dx = sx - pointerX;
        const dy = (sy - st.sprite.displayHeight * 0.5) - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const factor = 1 - dist / 140;
          fingerPush = (dx >= 0 ? 1 : -1) * factor * 26;
        }
      }

      const targetBend = fingerPush;
      const spring = (targetBend - st.bendAngle) * 42 - st.bendVel * 6.2;
      st.bendVel += spring * dt;
      st.bendAngle = Phaser.Math.Clamp(st.bendAngle + st.bendVel * dt, -34, 34);
      st.sprite.setAngle(st.baseAngle + wave + st.bendAngle);
    }
  }
}
