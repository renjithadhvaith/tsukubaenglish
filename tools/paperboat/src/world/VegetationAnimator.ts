import Phaser from 'phaser';
import { LANDMARKS, getRiverNorthY, getRiverSouthY } from '../riverLayout';
import { isoDepth } from './IsometricDepthSorter';

interface SwayNode {
  obj: Phaser.GameObjects.Image;
  baseRot: number;
  phase: number;
  speed: number;
  amp: number;
}

/**
 * Animates individual island vegetation clusters independently:
 * - Stylized 3D grass tufts & wildflowers on north/south banks and central bonsai island
 * - Reeds & cattails bending near the waterline
 * - Soft foreground weeping-willow fronds framing the top corners
 * Each node uses its own phase & speed so vegetation never sways in unison.
 */
export class VegetationAnimator {
  private scene: Phaser.Scene;
  private nodes: SwayNode[] = [];
  private reducedMotion = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }

  public ensureTextures(): void {
    // 1. Stylized 3D grass + tiny flower tuft (64x64)
    if (!this.scene.textures.exists('iso_grass_tuft')) {
      const tex = this.scene.textures.createCanvas('iso_grass_tuft', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 64, 64);
        const blades = [
          { dx: -14, h: 28, bend: -10, c: '#2e7d47' },
          { dx: -6, h: 38, bend: -5, c: '#48a858' },
          { dx: 2, h: 42, bend: 3, c: '#65c969' },
          { dx: 10, h: 34, bend: 9, c: '#3f9651' },
          { dx: 16, h: 24, bend: 13, c: '#2b7042' },
        ];
        for (const b of blades) {
          ctx.fillStyle = b.c;
          ctx.beginPath();
          ctx.moveTo(32 + b.dx - 4, 60);
          ctx.quadraticCurveTo(32 + b.dx + b.bend * 0.4, 60 - b.h * 0.6, 32 + b.dx + b.bend, 60 - b.h);
          ctx.quadraticCurveTo(32 + b.dx + b.bend * 0.2 + 4, 60 - b.h * 0.5, 32 + b.dx + 4, 60);
          ctx.closePath();
          ctx.fill();
        }
        // Tiny flower bud on one blade
        ctx.fillStyle = '#fff5cc';
        ctx.beginPath();
        ctx.arc(35, 22, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(35, 22, 1.3, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
      }
    }

    // 2. Stylized lakeside reed & cattail cluster (64x96)
    if (!this.scene.textures.exists('iso_reed_cluster')) {
      const tex = this.scene.textures.createCanvas('iso_reed_cluster', 64, 96);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 64, 96);
        const stalks = [
          { x: 18, h: 66, bend: -8, cattail: true },
          { x: 30, h: 80, bend: -2, cattail: false },
          { x: 38, h: 74, bend: 5, cattail: true },
          { x: 48, h: 58, bend: 10, cattail: false },
        ];
        for (const s of stalks) {
          ctx.strokeStyle = s.cattail ? '#2c6e46' : '#4ba65c';
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(s.x, 92);
          ctx.quadraticCurveTo(s.x + s.bend * 0.4, 92 - s.h * 0.5, s.x + s.bend, 92 - s.h);
          ctx.stroke();

          if (s.cattail) {
            ctx.fillStyle = '#6e4028';
            ctx.beginPath();
            ctx.ellipse(s.x + s.bend * 0.88, 92 - s.h + 11, 3.8, 10, s.bend * 0.02, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        tex.refresh();
      }
    }
  }

  public build(): void {
    this.ensureTextures();
    this.nodes = [];

    // 1. North bank tufts & reeds (staying clear of bridge & lantern)
    const northXs = [105, 315, 515, 650, 860, 1040, 1245, 1465];
    northXs.forEach((x, idx) => {
      const y = getRiverNorthY(x) - 24;
      const key = idx % 2 === 0 ? 'iso_grass_tuft' : 'iso_reed_cluster';
      const img = this.scene.add
        .image(x, y, key)
        .setOrigin(0.5, 0.92)
        .setScale(key === 'iso_reed_cluster' ? 0.62 : 0.72)
        .setDepth(isoDepth(y, 0.7));
      this.nodes.push({
        obj: img,
        baseRot: (idx % 3 - 1) * 0.04,
        phase: idx * 1.15,
        speed: 1.35 + (idx % 4) * 0.28,
        amp: 0.055 + (idx % 3) * 0.015,
      });
    });

    // 2. South bank reeds & grass tufts (foreground depth)
    const southXs = [95, 220, 355, 485, 685, 845, 995, 1140, 1340, 1505];
    southXs.forEach((x, idx) => {
      const y = getRiverSouthY(x) + 18;
      const key = idx % 3 === 0 ? 'iso_reed_cluster' : 'iso_grass_tuft';
      const img = this.scene.add
        .image(x, y, key)
        .setOrigin(0.5, 0.94)
        .setScale(key === 'iso_reed_cluster' ? 0.82 : 0.85)
        .setDepth(isoDepth(y, 0.9));
      this.nodes.push({
        obj: img,
        baseRot: ((idx % 3) - 1) * 0.03,
        phase: 0.6 + idx * 0.92,
        speed: 1.2 + (idx % 5) * 0.24,
        amp: 0.06 + (idx % 3) * 0.016,
      });
    });

    // 3. Central Bonsai Floating Island grass tufts (independent sway on the hero island)
    const isl = LANDMARKS.island;
    const islandTufts = [
      { dx: -56, dy: -8, scale: 0.58 },
      { dx: 52, dy: -4, scale: 0.6 },
      { dx: -24, dy: 18, scale: 0.52 },
      { dx: 30, dy: 16, scale: 0.54 },
    ];
    islandTufts.forEach((t, idx) => {
      const y = isl.y + t.dy;
      const img = this.scene.add
        .image(isl.x + t.dx, y, 'iso_grass_tuft')
        .setOrigin(0.5, 0.92)
        .setScale(t.scale)
        .setDepth(isoDepth(y, 0.9));
      this.nodes.push({
        obj: img,
        baseRot: 0,
        phase: 2.2 + idx * 1.4,
        speed: 1.55 + idx * 0.22,
        amp: 0.065,
      });
    });
  }

  public update(elapsed: number): void {
    const mult = this.reducedMotion ? 0.2 : 1.0;
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      n.obj.setRotation(n.baseRot + Math.sin(elapsed * n.speed + n.phase) * n.amp * mult);
    }
  }
}
