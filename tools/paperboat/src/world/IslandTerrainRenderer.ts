import Phaser from 'phaser';
import {
  LANDMARKS,
  SKY_BOTTOM_Y,
  WORLD_H,
  WORLD_W,
  getRiverNorthY,
  getRiverSouthY,
} from '../riverLayout';
import { ISO_DEPTH, isoDepth } from './IsometricDepthSorter';

/**
 * Ponyo / Studio Ghibli hand-painted gouache terrain & sky renderer:
 * - Real hand-painted Mt. Tsukuba twin peaks + crescent moon sky (`ponyo_tsukuba_sky.webp`)
 * - Soft rolling organic northern hillsides (zero harsh ruler-straight horizon line)
 * - Layered coastal rocky cliffs with warm ink crevices & scalloped shoreline foam
 * - Lush gouache-dabbed grassy floating islands dotted with 5-petal Ghibli wildflowers
 */
export class IslandTerrainRenderer {
  private scene: Phaser.Scene;
  private mistBands: Array<{ img: Phaser.GameObjects.Ellipse; baseX: number; speed: number; amp: number }> = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public ensureTextures(): void {
    this.createArchipelagoBanksTexture();
    this.createCentralBonsaiIslandTexture();
  }

  /**
   * Paints organic Ponyo-style rolling grassy islands with layered gouache brushstrokes,
   * 5-petal wildflowers, and warm-inked coastal rocky cliff faces.
   */
  private createArchipelagoBanksTexture(): void {
    if (this.scene.textures.exists('iso_archipelago_banks')) return;
    const padX = 320;
    const padBottom = 220;
    const w = WORLD_W + padX * 2;
    const h = WORLD_H + padBottom;
    const tex = this.scene.textures.createCanvas('iso_archipelago_banks', w, h);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);

    let seed = 2026;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const sampleNorth = (wx: number) => getRiverNorthY(Math.max(0, Math.min(WORLD_W, wx)));
    const sampleSouth = (wx: number) => getRiverSouthY(Math.max(0, Math.min(WORLD_W, wx)));
    // Softly rolling organic northern hillside top edge so it melts naturally into Mt. Tsukuba's valley mist
    const sampleNorthHorizon = (wx: number) =>
      SKY_BOTTOM_Y - 14 + Math.sin(wx * 0.0045) * 10 + Math.cos(wx * 0.011 + 0.8) * 6;

    const cliffH = 40;

    // --- 1. NORTH FLOATING ISLAND CLIFF + ROLLING GHIBLI MEADOW ---
    // 1a. Soft cream-white shoreline foam lapping against the rocky cliff base
    ctx.save();
    ctx.beginPath();
    for (let x = 0; x <= w; x += 10) {
      const wx = x - padX;
      const y = sampleNorth(wx) + 4 + Math.sin(wx * 0.09) * 1.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 11;
    ctx.strokeStyle = 'rgba(226, 250, 255, 0.52)';
    ctx.stroke();
    ctx.restore();

    // 1b. Hand-painted coastal rocky cliff wall
    ctx.save();
    ctx.beginPath();
    for (let x = 0; x <= w; x += 14) {
      const y = sampleNorthHorizon(x - padX);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = w; x >= 0; x -= 12) {
      ctx.lineTo(x, sampleNorth(x - padX));
    }
    ctx.closePath();

    const cliffGrad = ctx.createLinearGradient(0, SKY_BOTTOM_Y, 0, SKY_BOTTOM_Y + 140);
    cliffGrad.addColorStop(0, '#5a727f');
    cliffGrad.addColorStop(0.55, '#3b5060');
    cliffGrad.addColorStop(1, '#203140');
    ctx.fillStyle = cliffGrad;
    ctx.fill();

    // Painterly faceted stone strata & warm ink crevices along the cliff face
    ctx.clip();
    for (let x = 0; x < w; x += 24) {
      const base = sampleNorth(x - padX);
      const rw = 14 + rand() * 18;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(154, 198, 212, 0.22)' : 'rgba(24, 30, 42, 0.30)';
      ctx.beginPath();
      ctx.moveTo(x, base - cliffH - 6);
      ctx.lineTo(x + rw, base - cliffH + 3);
      ctx.lineTo(x + rw - 5, base + 5);
      ctx.lineTo(x + 2, base + 5);
      ctx.closePath();
      ctx.fill();

      // Subtle Ghibli warm-ink vertical rock fissure line
      ctx.strokeStyle = 'rgba(34, 28, 38, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + rw * 0.5, base - cliffH + 2);
      ctx.lineTo(x + rw * 0.42, base - 2);
      ctx.stroke();
    }
    ctx.restore();

    // 1c. Lush overhanging Ghibli gouache meadow crown
    ctx.save();
    ctx.beginPath();
    for (let x = 0; x <= w; x += 14) {
      const y = sampleNorthHorizon(x - padX);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = w; x >= 0; x -= 10) {
      const wx = x - padX;
      const scallop = Math.sin(wx * 0.045) * 4.5 + Math.cos(wx * 0.11) * 2.5;
      ctx.lineTo(x, sampleNorth(wx) - cliffH + scallop);
    }
    ctx.closePath();

    const northGrassGrad = ctx.createLinearGradient(0, SKY_BOTTOM_Y - 24, 0, SKY_BOTTOM_Y + 95);
    northGrassGrad.addColorStop(0, '#225942');
    northGrassGrad.addColorStop(0.45, '#34884f');
    northGrassGrad.addColorStop(0.84, '#54b460');
    northGrassGrad.addColorStop(1, '#7bd472');
    ctx.fillStyle = northGrassGrad;
    ctx.fill();

    // Warm dark-green anime ink rim + moonlit grass edge
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(176, 240, 148, 0.55)';
    ctx.stroke();

    ctx.clip();
    this.paintGouacheMeadow(ctx, 0, w, SKY_BOTTOM_Y - 18, SKY_BOTTOM_Y + 96, 360, rand);
    ctx.restore();

    // --- 2. SOUTH FOREGROUND FLOATING ISLAND MEADOW ---
    ctx.save();
    ctx.beginPath();
    for (let x = 0; x <= w; x += 10) {
      const wx = x - padX;
      const y = sampleSouth(wx) - 3 + Math.sin(wx * 0.085) * 1.4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(226, 250, 255, 0.44)';
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 10) {
      const wx = x - padX;
      const scallop = Math.sin(wx * 0.04 + 1.2) * 4.5;
      ctx.lineTo(x, sampleSouth(wx) + scallop);
    }
    ctx.lineTo(w, h);
    ctx.closePath();

    const southGrassGrad = ctx.createLinearGradient(0, WORLD_H - 130, 0, h);
    southGrassGrad.addColorStop(0, '#62c068');
    southGrassGrad.addColorStop(0.22, '#3d9352');
    southGrassGrad.addColorStop(0.62, '#23603e');
    southGrassGrad.addColorStop(1, '#123326');
    ctx.fillStyle = southGrassGrad;
    ctx.fill();

    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(34, 48, 56, 0.72)';
    ctx.stroke();

    ctx.clip();
    this.paintGouacheMeadow(ctx, 0, w, WORLD_H - 125, WORLD_H + 115, 420, rand);
    ctx.restore();

    tex.refresh();
  }

  /**
   * Hero Ponyo-Style Floating Bonsai Sanctuary Island:
   * Layered coastal rock cliff pedestal with warm ink fissures, thick gouache-dabbed
   * emerald meadow dome, mossy shoreline rocks, and 5-petal wildflowers.
   */
  private createCentralBonsaiIslandTexture(): void {
    if (this.scene.textures.exists('iso_bonsai_island')) return;
    const w = 330;
    const h = 250;
    const cx = w / 2;
    const cy = h * 0.56;
    const tex = this.scene.textures.createCanvas('iso_bonsai_island', w, h);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);

    // Underwater turquoise shadow
    ctx.fillStyle = 'rgba(8, 32, 48, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx + 4, cy + 34, 114, 64, 0, 0, Math.PI * 2);
    ctx.fill();

    // Layered vertical rocky cliff pedestal
    const cliffGrad = ctx.createLinearGradient(cx, cy - 10, cx, cy + 64);
    cliffGrad.addColorStop(0, '#688291');
    cliffGrad.addColorStop(0.45, '#425968');
    cliffGrad.addColorStop(1, '#203240');
    ctx.fillStyle = cliffGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 106, cy - 6);
    ctx.quadraticCurveTo(cx - 100, cy + 46, cx - 54, cy + 60);
    ctx.quadraticCurveTo(cx, cy + 74, cx + 58, cy + 58);
    ctx.quadraticCurveTo(cx + 104, cy + 42, cx + 106, cy - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 28, 38, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Faceted rock planes & warm ink cracks
    const facets = [
      { x0: -92, x1: -54, light: true },
      { x0: -54, x1: -16, light: false },
      { x0: -16, x1: 26, light: true },
      { x0: 26, x1: 64, light: false },
      { x0: 64, x1: 96, light: true },
    ];
    for (const f of facets) {
      ctx.fillStyle = f.light ? 'rgba(182, 222, 236, 0.22)' : 'rgba(18, 28, 40, 0.28)';
      ctx.beginPath();
      ctx.moveTo(cx + f.x0, cy - 2);
      ctx.lineTo(cx + f.x1, cy - 2);
      ctx.lineTo(cx + f.x1 * 0.9, cy + 54);
      ctx.lineTo(cx + f.x0 * 0.9, cy + 54);
      ctx.closePath();
      ctx.fill();
    }

    // Thick lush Ghibli grass dome overhanging the cliff
    const grassGrad = ctx.createRadialGradient(cx - 18, cy - 30, 14, cx, cy - 8, 118);
    grassGrad.addColorStop(0, '#88df78');
    grassGrad.addColorStop(0.55, '#48a85c');
    grassGrad.addColorStop(1, '#256642');
    ctx.fillStyle = grassGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 10, 110, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(186, 246, 158, 0.62)';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Painterly mossy stones perched along the island rim
    const stones = [
      { x: cx - 78, y: cy + 8, rx: 15, ry: 9.5 },
      { x: cx + 70, y: cy + 12, rx: 17, ry: 10.5 },
      { x: cx - 32, y: cy + 28, rx: 13, ry: 7.5 },
      { x: cx + 22, y: cy + 26, rx: 14, ry: 8.5 },
    ];
    for (const st of stones) {
      ctx.fillStyle = '#536b78';
      ctx.beginPath();
      ctx.ellipse(st.x, st.y, st.rx, st.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(34, 28, 38, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#7bd07a';
      ctx.beginPath();
      ctx.ellipse(st.x - 2, st.y - 3, st.rx * 0.65, st.ry * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute 5-petal Ghibli wildflowers
    const flowers = [
      { x: cx - 56, y: cy - 12, c: '#fff8d4' },
      { x: cx - 42, y: cy - 26, c: '#ffa6be' },
      { x: cx - 26, y: cy + 10, c: '#ffe77a' },
      { x: cx + 46, y: cy - 18, c: '#a2e4ff' },
      { x: cx + 58, y: cy - 3, c: '#fff8d4' },
      { x: cx + 16, y: cy + 14, c: '#ffa6be' },
      { x: cx - 64, y: cy - 2, c: '#a2e4ff' },
      { x: cx + 32, y: cy - 28, c: '#ffe77a' },
    ];
    for (const fl of flowers) {
      this.drawGhibliFlower(ctx, fl.x, fl.y, 4.0, fl.c);
    }

    tex.refresh();
  }

  private paintGouacheMeadow(
    ctx: CanvasRenderingContext2D,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    count: number,
    rand: () => number
  ): void {
    const foliageTones = [
      'rgba(136, 224, 118, 0.30)',
      'rgba(82, 184, 96, 0.32)',
      'rgba(34, 108, 66, 0.34)',
      'rgba(22, 68, 46, 0.30)',
    ];
    const flowerColors = ['#fff8d4', '#ffa6be', '#a2e4ff', '#ffe77a'];

    for (let i = 0; i < count; i++) {
      const fx = x0 + rand() * (x1 - x0);
      const fy = y0 + rand() * (y1 - y0);
      if (rand() < 0.76) {
        // Overlapping painterly gouache foliage brushstroke dabs
        ctx.fillStyle = foliageTones[Math.floor(rand() * foliageTones.length)];
        ctx.beginPath();
        ctx.ellipse(fx, fy, 8 + rand() * 14, 4 + rand() * 6, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 5-petal Ponyo wildflower with tiny leaf cushion
        ctx.fillStyle = 'rgba(22, 74, 44, 0.55)';
        ctx.beginPath();
        ctx.ellipse(fx, fy + 2, 5.5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        this.drawGhibliFlower(ctx, fx, fy, 2.8 + rand() * 1.4, flowerColors[Math.floor(rand() * flowerColors.length)]);
      }
    }
  }

  private drawGhibliFlower(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    petalColor: string
  ): void {
    ctx.fillStyle = petalColor;
    for (let p = 0; p < 5; p++) {
      const ang = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * r * 0.55, y + Math.sin(ang) * r * 0.55, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffcb47';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }

  public build(): void {
    this.ensureTextures();

    // 1. Deep starry twilight sky backdrop for ultra-tall iPad viewports
    this.scene.add
      .rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W * 3, WORLD_H * 3, 0x0f1f3d)
      .setDepth(ISO_DEPTH.BACKDROP);

    // 2. Real hand-painted Studio Ghibli / Ponyo Mt. Tsukuba twin peaks + crescent moon sky
    // Positioned so the crescent moon & twin peaks stay cleanly visible on both 1180x820 iPad & 844x390 phone!
    this.scene.add
      .image(WORLD_W / 2, SKY_BOTTOM_Y - 122, 'ponyo_tsukuba_sky')
      .setDisplaySize(WORLD_W + 420, 325)
      .setDepth(ISO_DEPTH.WATER_FOAM + 1);

    // 3. Soft drifting valley mist bands blending Mt. Tsukuba smoothly into the rolling north hills
    this.mistBands = [];
    const mistSpecs = [
      { x: 320, y: SKY_BOTTOM_Y - 16, w: 580, h: 42, speed: 0.22, amp: 52 },
      { x: 960, y: SKY_BOTTOM_Y - 22, w: 660, h: 46, speed: 0.18, amp: 58 },
      { x: 1440, y: SKY_BOTTOM_Y - 14, w: 520, h: 38, speed: 0.25, amp: 44 },
    ];
    for (const m of mistSpecs) {
      const img = this.scene.add
        .ellipse(m.x, m.y, m.w, m.h, 0x9ce2f2, 0.20)
        .setDepth(ISO_DEPTH.WATER_FOAM + 2);
      this.mistBands.push({ img, baseX: m.x, speed: m.speed, amp: m.amp });
    }

    // 4. Blender Cycles 3D sculpted floating-island banks, rocky cliffs, shrubs, wildflowers & warm lanterns
    // Seamless mirrored edge extensions on left, right, and bottom for ultra-wide phones & tall iPads!
    this.scene.add
      .image(-WORLD_W / 2, WORLD_H / 2, 'banks_3d')
      .setFlipX(true)
      .setDepth(ISO_DEPTH.WATER_FOAM + 3.0);
    this.scene.add
      .image(WORLD_W * 1.5, WORLD_H / 2, 'banks_3d')
      .setFlipX(true)
      .setDepth(ISO_DEPTH.WATER_FOAM + 3.0);
    // Soft deep-moss foreground apron extending seamlessly below y=900 on 4:3 / iPad screens
    this.scene.add
      .rectangle(WORLD_W / 2, WORLD_H + 160, WORLD_W * 3, 340, 0x2f5331)
      .setDepth(ISO_DEPTH.WATER_FOAM + 2.8);
    this.scene.add
      .image(WORLD_W / 2, WORLD_H + 100, 'banks_3d')
      .setCrop(0, 820, 1600, 80)
      .setDisplaySize(WORLD_W, 240)
      .setFlipY(true)
      .setDepth(ISO_DEPTH.WATER_FOAM + 2.9);
    this.scene.add
      .image(WORLD_W / 2, WORLD_H / 2, 'banks_3d')
      .setDepth(ISO_DEPTH.WATER_FOAM + 3.2);

    // 5. Hero Blender Cycles 3D Central Bonsai Sanctuary Island (rocky pedestal + meadow + pine tree)
    const isl = LANDMARKS.island;
    this.scene.add
      .image(isl.x, isl.y - 42, 'island_bonsai_3d')
      .setDepth(isoDepth(isl.y, 0.55));
  }

  public update(elapsed: number): void {
    for (let i = 0; i < this.mistBands.length; i++) {
      const m = this.mistBands[i];
      m.img.setX(m.baseX + Math.sin(elapsed * m.speed + i * 2.1) * m.amp);
      m.img.setAlpha(0.15 + 0.06 * Math.sin(elapsed * 0.6 + i));
    }
  }
}
