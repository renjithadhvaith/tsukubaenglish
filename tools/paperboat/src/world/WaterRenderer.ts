import Phaser from 'phaser';
import {
  LANDMARKS,
  SKY_BOTTOM_Y,
  WORLD_H,
  WORLD_W,
  getRiverNorthY,
  getRiverSouthY,
} from '../riverLayout';
import { KoiState, MissionStepType, WaterCurrent, WaterRipple } from '../types';
import { ISO_DEPTH } from './IsometricDepthSorter';

interface WaterStar {
  x: number;
  y: number;
  phase: number;
  speed: number;
  size: number;
}

interface WaterfallDrop {
  offsetX: number;
  t: number;
  speed: number;
  width: number;
}

/**
 * Studio Ghibli / Ponyo-inspired hand-painted gouache waterway renderer:
 * - Luminous aquamarine-to-sapphire water depth gradient extending full-bleed
 * - Organic hand-painted wavy gouache light ribbons & dappled water glints (no rigid grid)
 * - Submerged mossy river stones & shimmering golden lantern reflections
 * - Scalloped cream-white foam curls lapping gently around islands, rocks, and cliffs
 * - Cascading northern cliff waterfall with mist puffs
 */
export class WaterRenderer {
  private scene: Phaser.Scene;
  private waterTile!: Phaser.GameObjects.TileSprite;
  private rippleLayerA!: Phaser.GameObjects.TileSprite;
  private rippleLayerB!: Phaser.GameObjects.TileSprite;
  private waterEffectsGfx!: Phaser.GameObjects.Graphics;
  private waterfallGfx!: Phaser.GameObjects.Graphics;
  private lanternPoolGlow!: Phaser.GameObjects.Image;
  private waterStars: WaterStar[] = [];
  private waterfallDrops: WaterfallDrop[] = [];
  private reducedMotion = false;

  public readonly waterfallX = 915;
  public readonly waterfallTopY = 194;
  public readonly waterfallBottomY = 266;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }

  public ensureTextures(): void {
    // 1. Soft warm golden radial lantern glow (128x128)
    if (!this.scene.textures.exists('soft_glow')) {
      const tex = this.scene.textures.createCanvas('soft_glow', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255, 240, 186, 0.96)');
        grad.addColorStop(0.36, 'rgba(255, 200, 104, 0.48)');
        grad.addColorStop(0.72, 'rgba(244, 152, 64, 0.14)');
        grad.addColorStop(1, 'rgba(244, 152, 64, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
      }
    }

    // 2. Ponyo hand-painted gouache water light ribbons & dappled glints (512x512 seamless)
    if (!this.scene.textures.exists('ponyo_water_ribbons')) {
      const size = 512;
      const tex = this.scene.textures.createCanvas('ponyo_water_ribbons', size, size);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, size, size);

        let seed = 7331;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };

        // Helper to draw seamlessly wrapped across all 4 toroidal edges
        const drawWrapped = (fn: (ox: number, oy: number) => void) => {
          for (const ox of [-size, 0, size]) {
            for (const oy of [-size, 0, size]) {
              fn(ox, oy);
            }
          }
        };

        // Soft painterly aquamarine brush dabs
        for (let i = 0; i < 42; i++) {
          const cx = rand() * size;
          const cy = rand() * size;
          const rx = 26 + rand() * 54;
          const ry = 5 + rand() * 9;
          const alpha = 0.08 + rand() * 0.12;
          drawWrapped((ox, oy) => {
            ctx.fillStyle = `rgba(124, 232, 244, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(cx + ox, cy + oy, rx, ry, (rand() - 0.5) * 0.12, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Organic Ponyo-style undulating cream-cyan hand-painted wave crests
        for (let i = 0; i < 34; i++) {
          const sx = rand() * size;
          const sy = rand() * size;
          const len = 46 + rand() * 78;
          const amp = 4 + rand() * 7;
          const lw = 1.6 + rand() * 2.2;
          const alpha = 0.18 + rand() * 0.24;
          drawWrapped((ox, oy) => {
            ctx.strokeStyle = `rgba(218, 250, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = lw;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(sx + ox, sy + oy);
            ctx.bezierCurveTo(
              sx + ox + len * 0.33,
              sy + oy - amp,
              sx + ox + len * 0.66,
              sy + oy + amp,
              sx + ox + len,
              sy + oy
            );
            ctx.stroke();
          });
        }

        // Tiny glowing moonlit water droplets / gouache sparkle dots
        for (let i = 0; i < 36; i++) {
          const dx = rand() * size;
          const dy = rand() * size;
          const rx = 4 + rand() * 9;
          const ry = 1.6 + rand() * 2.6;
          drawWrapped((ox, oy) => {
            ctx.fillStyle = 'rgba(238, 252, 255, 0.34)';
            ctx.beginPath();
            ctx.ellipse(dx + ox, dy + oy, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        tex.refresh();
      }
    }

    // 3. Luminous Ponyo cerulean-to-aquamarine river depth gradient (512x512)
    if (!this.scene.textures.exists('iso_water_gradient')) {
      const tex = this.scene.textures.createCanvas('iso_water_gradient', 512, 512);
      if (tex) {
        const ctx = tex.getContext();
        const g = ctx.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, '#0e3758');
        g.addColorStop(0.26, '#175e80');
        g.addColorStop(0.54, '#24829c');
        g.addColorStop(0.82, '#165576');
        g.addColorStop(1, '#0d2e49');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);

        // Warm moonlit aquamarine glow in the heart of the river
        const rad = ctx.createRadialGradient(268, 235, 24, 260, 245, 245);
        rad.addColorStop(0, 'rgba(104, 228, 240, 0.34)');
        rad.addColorStop(0.52, 'rgba(54, 174, 202, 0.16)');
        rad.addColorStop(1, 'rgba(14, 48, 76, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, 512, 512);
        tex.refresh();
      }
    }
  }

  public build(): void {
    this.ensureTextures();

    const waterTop = SKY_BOTTOM_Y - 8;
    const waterH = WORLD_H - waterTop + 320;
    const waterCenterY = waterTop + waterH / 2;

    // 1. Full-bleed luminous Ponyo aquamarine-sapphire depth bed for ultra-wide viewports
    this.scene.add
      .image(WORLD_W / 2, waterCenterY, 'iso_water_gradient')
      .setDisplaySize(WORLD_W + 960, waterH)
      .setDepth(ISO_DEPTH.WATER_BASE)
      .setAlpha(0.99);

    // 2. Blender Cycles 3D turquoise Voronoi-caustic water surface with real cast shadows & lantern reflections
    // Mirrored left/right extensions ensure zero vertical seam on ultra-wide phone screens!
    this.scene.add
      .image(-WORLD_W / 2, WORLD_H / 2, 'water_3d_base')
      .setFlipX(true)
      .setDepth(ISO_DEPTH.WATER_BASE + 1);
    this.scene.add
      .image(WORLD_W * 1.5, WORLD_H / 2, 'water_3d_base')
      .setFlipX(true)
      .setDepth(ISO_DEPTH.WATER_BASE + 1);
    this.scene.add
      .image(WORLD_W / 2, WORLD_H / 2, 'water_3d_base')
      .setDepth(ISO_DEPTH.WATER_BASE + 1.1);

    // 2b. Subtle drifting surface shimmer texture across full-bleed margins
    this.waterTile = this.scene.add
      .tileSprite(WORLD_W / 2, waterCenterY, WORLD_W + 960, waterH, 'water_tile')
      .setDepth(ISO_DEPTH.WATER_BASE + 2)
      .setTileScale(0.75, 0.6)
      .setAlpha(0.14)
      .setTint(0x6ae4f2);

    // 3. Gentle animated Ponyo gouache water shimmer ribbons gliding over the Cycles caustics
    this.rippleLayerA = this.scene.add
      .tileSprite(WORLD_W / 2, waterCenterY, WORLD_W + 960, waterH, 'ponyo_water_ribbons')
      .setDepth(ISO_DEPTH.WATER_CAUSTICS)
      .setTileScale(0.78, 0.66)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.24);

    this.rippleLayerB = this.scene.add
      .tileSprite(WORLD_W / 2, waterCenterY, WORLD_W + 960, waterH, 'ponyo_water_ribbons')
      .setDepth(ISO_DEPTH.WATER_CAUSTICS + 1)
      .setTileScale(1.1, 0.92)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.14);

    // 4. Stone lantern warm golden reflection pool (pulses softly in update)
    this.lanternPoolGlow = this.scene.add
      .image(LANDMARKS.stoneLantern.targetX, LANDMARKS.stoneLantern.targetY - 12, 'soft_glow')
      .setDepth(ISO_DEPTH.WATER_REFLECTIONS)
      .setScale(1.35, 0.72)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.36);

    // 5. Subtle bridge/torii shimmer accents (main shadows are raytraced in water_3d_base.webp!)
    this.scene.add
      .ellipse(LANDMARKS.bridge.x + 12, LANDMARKS.bridge.y + 10, 120, 410, 0x06192c, 0.04)
      .setDepth(ISO_DEPTH.BRIDGE_SHADOW)
      .setRotation(0.02);

    this.scene.add
      .ellipse(LANDMARKS.torii.x, LANDMARKS.torii.y + 30, 130, 44, 0xc83e2b, 0.26)
      .setDepth(ISO_DEPTH.WATER_REFLECTIONS)
      .setRotation(-0.14);

    // 7. Waterfall & dynamic water effects graphics
    this.waterfallGfx = this.scene.add.graphics().setDepth(ISO_DEPTH.WATER_FOAM + 4);
    this.waterEffectsGfx = this.scene.add.graphics().setDepth(ISO_DEPTH.WATER_EFFECTS);

    this.initAmbientWater();
  }

  private initAmbientWater(): void {
    this.waterStars = [];
    for (let i = 0; i < 42; i++) {
      const sx = 80 + Math.random() * (WORLD_W - 160);
      const ny = getRiverNorthY(sx) + 26;
      const sy = getRiverSouthY(sx) - 26;
      if (sy > ny + 20) {
        this.waterStars.push({
          x: sx,
          y: ny + Math.random() * (sy - ny),
          phase: Math.random() * Math.PI * 2,
          speed: 1.3 + Math.random() * 2.0,
          size: 1.3 + Math.random() * 1.9,
        });
      }
    }

    this.waterfallDrops = [];
    for (let i = 0; i < 16; i++) {
      this.waterfallDrops.push({
        offsetX: (Math.random() - 0.5) * 32,
        t: Math.random(),
        speed: 0.85 + Math.random() * 0.65,
        width: 2.8 + Math.random() * 3.8,
      });
    }
  }

  public update(
    dt: number,
    elapsed: number,
    currents: WaterCurrent[],
    ripples: WaterRipple[],
    wake: Array<{ x: number; y: number; alpha: number }>,
    koi: KoiState,
    screen: string,
    activeStep: MissionStepType | null,
    missionProgress: number
  ): void {
    const motionScale = this.reducedMotion ? 0.25 : 1.0;

    this.waterTile.tilePositionX -= dt * 10 * motionScale;
    this.waterTile.tilePositionY += Math.sin(elapsed * 0.45) * dt * 2.4 * motionScale;

    this.rippleLayerA.tilePositionX -= dt * 16 * motionScale;
    this.rippleLayerA.tilePositionY += Math.sin(elapsed * 0.6) * dt * 3.2 * motionScale;
    this.rippleLayerB.tilePositionX -= dt * 9.5 * motionScale;
    this.rippleLayerB.tilePositionY -= Math.cos(elapsed * 0.5) * dt * 2.6 * motionScale;

    this.lanternPoolGlow.setAlpha(0.44 + Math.sin(elapsed * 2.2) * 0.08);

    this.renderWaterfall(dt * motionScale, elapsed);
    this.renderWaterEffects(elapsed, currents, ripples, wake, koi, screen, activeStep, missionProgress);
  }

  private renderWaterfall(dt: number, elapsed: number): void {
    const g = this.waterfallGfx;
    g.clear();

    const wx = this.waterfallX;
    const topY = this.waterfallTopY;
    const botY = this.waterfallBottomY;
    const h = botY - topY;

    // Soft Ponyo aquamarine-to-cream cascade ribbons
    g.fillStyle(0x7be8f6, 0.50);
    g.fillRoundedRect(wx - 21, topY, 42, h, 9);
    g.fillStyle(0xd8fbff, 0.42);
    g.fillRoundedRect(wx - 13, topY + 2, 26, h - 2, 7);

    for (const d of this.waterfallDrops) {
      d.t = (d.t + dt * d.speed) % 1;
      const y0 = topY + d.t * h;
      const len = Math.min(24, botY - y0);
      if (len > 2) {
        g.fillStyle(0xf6feff, 0.80 * (1 - d.t * 0.3));
        g.fillRoundedRect(wx + d.offsetX - d.width / 2, y0, d.width, len, 2.5);
      }
    }

    // Painterly bubbly foam cloud at waterfall plunge pool
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.0);
    g.lineStyle(2.6, 0xe8fbff, 0.58 - pulse * 0.16);
    g.strokeEllipse(wx, botY + 3, 58 + pulse * 14, 19 + pulse * 5);
    g.fillStyle(0xf2fdff, 0.68);
    g.fillEllipse(wx, botY, 44, 14);
    g.fillStyle(0xffffff, 0.55);
    g.fillCircle(wx - 15 + Math.sin(elapsed * 2.4) * 3, botY - 2, 7);
    g.fillCircle(wx + 15 + Math.cos(elapsed * 2.8) * 3, botY - 1, 6.5);
    g.fillCircle(wx, botY - 4 + Math.sin(elapsed * 3.1) * 1.5, 8);
  }

  private renderWaterEffects(
    elapsed: number,
    currents: WaterCurrent[],
    ripples: WaterRipple[],
    wake: Array<{ x: number; y: number; alpha: number }>,
    koi: KoiState,
    screen: string,
    activeStep: MissionStepType | null,
    missionProgress: number
  ): void {
    const g = this.waterEffectsGfx;
    g.clear();

    // 1. Ponyo-style scalloped cream-white shoreline foam rings around bonsai island & boulders
    const foamPulse = 0.5 + 0.5 * Math.sin(elapsed * 2.0);
    const island = LANDMARKS.island;
    g.lineStyle(3.0, 0xe4fbff, 0.48 + foamPulse * 0.18);
    g.strokeEllipse(
      island.x,
      island.y + 18,
      (island.radius + 14 + foamPulse * 5) * 2,
      (island.radius * 0.62 + 8 + foamPulse * 3) * 2
    );
    g.lineStyle(1.6, 0xbef4ff, 0.28 + (1 - foamPulse) * 0.14);
    g.strokeEllipse(
      island.x,
      island.y + 18,
      (island.radius + 24 + (1 - foamPulse) * 5) * 2,
      (island.radius * 0.62 + 14 + (1 - foamPulse) * 3) * 2
    );

    for (const rk of [LANDMARKS.rocks.rockA, LANDMARKS.rocks.rockB]) {
      g.lineStyle(2.5, 0xe6fbff, 0.50 + foamPulse * 0.16);
      g.strokeEllipse(rk.x, rk.y + 10, (rk.radius + 8 + foamPulse * 3) * 2, (rk.radius * 0.58 + 5 + foamPulse * 2) * 2);
    }

    // 2. Shimmering golden water-reflection ribbons ONLY under the Hero Stone Lantern
    const ltPos = LANDMARKS.stoneLantern;
    for (let k = 0; k < 4; k++) {
      const sway = Math.sin(elapsed * 2.6 + k * 1.1) * 6;
      const rw = (36 - k * 6) * (0.88 + 0.14 * Math.sin(elapsed * 3.1 + k));
      g.fillStyle(0xffda7b, 0.36 - k * 0.06);
      g.fillEllipse(ltPos.x + sway, ltPos.y + 46 + k * 8, rw, 4.5);
    }

    // 3. Twinkling moonlight sparkles on the aquamarine river
    for (const st of this.waterStars) {
      const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(elapsed * st.speed + st.phase));
      g.fillStyle(0xe8fbff, a);
      g.fillCircle(st.x, st.y, st.size);
    }

    // 4. Curved painterly cream-white foam wake behind the paper boat
    for (let i = 0; i < wake.length; i++) {
      const w = wake[i];
      const radius = 5 + (1 - w.alpha) * 16;
      g.lineStyle(2.4, 0xe4fbff, w.alpha * 0.48);
      g.strokeEllipse(w.x, w.y, radius * 2.1, radius * 1.35);
    }

    // 5. Silky curved swipe water currents
    for (const c of currents) {
      const life = 1 - c.age / c.maxAge;
      const alpha = life * life * 0.66;
      const speed = Math.hypot(c.vx, c.vy);
      if (speed < 1) continue;
      const ux = c.vx / speed;
      const uy = c.vy / speed;
      const px = -uy;
      const py = ux;
      const len = Math.min(60, 22 + speed * 0.12) * (0.55 + 0.45 * life);

      g.lineStyle(3.8 * life + 1.0, 0xbef5ff, alpha);
      g.beginPath();
      g.moveTo(c.x - ux * len * 0.55, c.y - uy * len * 0.55);
      g.lineTo(c.x + ux * len * 0.55, c.y + uy * len * 0.55);
      g.strokePath();

      g.lineStyle(1.8, 0xf2fdff, alpha * 0.78);
      g.beginPath();
      g.moveTo(c.x - ux * len * 0.35 + px * 8, c.y - uy * len * 0.35 + py * 8);
      g.lineTo(c.x + ux * len * 0.35 + px * 8, c.y + uy * len * 0.35 + py * 8);
      g.moveTo(c.x - ux * len * 0.35 - px * 8, c.y - uy * len * 0.35 - py * 8);
      g.lineTo(c.x + ux * len * 0.35 - px * 8, c.y + uy * len * 0.35 - py * 8);
      g.strokePath();
    }

    // 6. Pearlescent double-ring tap ripples
    for (const r of ripples) {
      const life = 1 - r.age / r.maxAge;
      const alpha = life * life * (r.strength > 0 ? 0.75 : 0.44);
      g.lineStyle(2.8 * life + 0.8, 0xe4fbff, alpha);
      g.strokeEllipse(r.x, r.y, r.radius * 2, r.radius * 1.48);
      if (r.radius > 20) {
        g.lineStyle(1.6 * life + 0.4, 0xa8f0ff, alpha * 0.64);
        g.strokeEllipse(r.x, r.y, r.radius * 1.32, r.radius * 0.98);
      }
    }

    // 7. Gentle diegetic mission beacons & progress rings
    if (screen === 'playing' && activeStep === 'lantern') {
      const lt = LANDMARKS.stoneLantern;
      const pulse = (elapsed * 0.85) % 1;
      const pulse2 = (elapsed * 0.85 + 0.5) % 1;
      this.lanternPoolGlow
        .setScale(1.85 + Math.sin(elapsed * 4.5) * 0.28, 1.05 + Math.sin(elapsed * 4.5) * 0.16)
        .setAlpha(0.74 + Math.sin(elapsed * 5.2) * 0.18);
      g.lineStyle(4.2, 0xffe07d, (1 - pulse) * 0.92);
      g.strokeEllipse(lt.targetX, lt.targetY, (28 + pulse * 68) * 2, (18 + pulse * 44) * 2);
      g.lineStyle(2.8, 0xfff4bd, (1 - pulse2) * 0.78);
      g.strokeEllipse(lt.targetX, lt.targetY, (28 + pulse2 * 68) * 2, (18 + pulse2 * 44) * 2);
    } else if (screen === 'playing' && activeStep === 'stop_frog') {
      const f = LANDMARKS.frog;
      const pulse = (elapsed * 0.9) % 1;
      const pulse2 = (elapsed * 0.9 + 0.5) % 1;
      g.lineStyle(4.2, 0xb8ff7a, (1 - pulse) * 0.90);
      g.strokeEllipse(f.x, f.y, (38 + pulse * 64) * 2, (24 + pulse * 42) * 2);
      g.lineStyle(2.8, 0xfff4bd, (1 - pulse2) * 0.75);
      g.strokeEllipse(f.x, f.y, (38 + pulse2 * 64) * 2, (24 + pulse2 * 42) * 2);
    }

    if (screen === 'playing' && missionProgress > 0.02) {
      if (activeStep === 'stop_frog') {
        const f = LANDMARKS.frog;
        g.lineStyle(4.5, 0xffdf73, 0.85);
        g.beginPath();
        g.arc(f.x, f.y, 64, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * missionProgress);
        g.strokePath();
      } else if (activeStep === 'around_island') {
        const isl = LANDMARKS.island;
        g.lineStyle(4.5, 0xbef5ff, 0.72);
        g.beginPath();
        g.arc(isl.x, isl.y, isl.radius + 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * missionProgress);
        g.strokePath();
      } else if (activeStep === 'follow_koi') {
        g.lineStyle(4, 0xffc470, 0.78);
        g.beginPath();
        g.arc(koi.x, koi.y, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * missionProgress);
        g.strokePath();
      }
    }
  }
}
