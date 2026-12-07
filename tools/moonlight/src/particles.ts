import Phaser from 'phaser';

export type ParticleKind = 'firefly' | 'spark' | 'note' | 'petal' | 'ring' | 'fizzle' | 'star';

interface PooledParticle {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  alpha: number;
  phase: number;
}

interface ScarfNode {
  x: number;
  y: number;
}

const MAX_PARTICLES = 260;
const SCARF_NODES = 22;

/**
 * Zero-allocation pooled particle & flowing comet-tail scarf renderer for 60fps mobile/tablet performance.
 */
export class PooledEffects {
  private pool: PooledParticle[];
  private cursor = 0;
  private gfx: Phaser.GameObjects.Graphics;
  private scarfGfx: Phaser.GameObjects.Graphics;
  private scarfNodes: ScarfNode[];
  private time = 0;

  constructor(scene: Phaser.Scene) {
    this.pool = new Array<PooledParticle>(MAX_PARTICLES);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.pool[i] = {
        active: false,
        kind: 'spark',
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 4,
        color: 0xffffff,
        alpha: 1,
        phase: 0,
      };
    }

    this.scarfNodes = new Array<ScarfNode>(SCARF_NODES);
    for (let i = 0; i < SCARF_NODES; i++) {
      this.scarfNodes[i] = { x: 0, y: 0 };
    }

    this.scarfGfx = scene.add.graphics().setDepth(42);
    this.gfx = scene.add.graphics().setDepth(58);
  }

  public initScarf(x: number, y: number): void {
    for (let i = 0; i < SCARF_NODES; i++) {
      this.scarfNodes[i].x = x - i * 6;
      this.scarfNodes[i].y = y;
    }
  }

  public spawn(
    kind: ParticleKind,
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    size: number,
    color: number,
    alpha = 1
  ): void {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.life = 0;
    p.maxLife = maxLife;
    p.size = size;
    p.color = color;
    p.alpha = alpha;
    p.phase = Math.random() * Math.PI * 2;
  }

  public emitBurst(x: number, y: number, color: number, count = 18): void {
    this.spawn('ring', x, y, 0, 0, 0.55, 16, color, 0.9);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 70 + Math.random() * 190;
      const kind: ParticleKind = i % 4 === 0 ? 'note' : i % 3 === 0 ? 'star' : 'spark';
      this.spawn(
        kind,
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 35,
        0.55 + Math.random() * 0.45,
        4 + Math.random() * 5,
        i % 2 === 0 ? color : 0xfff0a6,
        1
      );
    }
  }

  public emitFizzle(x: number, y: number): void {
    for (let i = 0; i < 6; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 45;
      this.spawn('fizzle', x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, 0.35, 3 + Math.random() * 2, 0x9aa8d6, 0.65);
    }
  }

  public emitGuitarStream(x: number, y: number, intense: boolean): void {
    const colors = [0x6cf2ff, 0xff7ae5, 0xffd166, 0xb18cff];
    const col = colors[Math.floor(Math.random() * colors.length)];
    this.spawn(
      Math.random() < 0.45 ? 'note' : 'spark',
      x + (Math.random() - 0.5) * 14,
      y + (Math.random() - 0.5) * 14,
      -40 - Math.random() * 90,
      -35 - Math.random() * 65,
      intense ? 1.1 : 0.75,
      intense ? 7 : 5,
      col,
      0.95
    );
  }

  public emitFirework(x: number, y: number): void {
    const palette = [0x6cf2ff, 0xff7ae5, 0xffd166, 0xa78bfa, 0x5eead4];
    const col = palette[Math.floor(Math.random() * palette.length)];
    this.emitBurst(x, y, col, 24);
  }

  public updateScarf(
    anchorX: number,
    anchorY: number,
    scrollSpeed: number,
    isPlayingGuitar: boolean,
    dtSec: number
  ): void {
    this.time += dtSec;
    const nodes = this.scarfNodes;
    nodes[0].x = anchorX;
    nodes[0].y = anchorY;

    const segLen = isPlayingGuitar ? 8.5 : 6.2;
    const windX = Math.max(45, scrollSpeed * 0.65) + (isPlayingGuitar ? 75 : 20);

    for (let i = 1; i < SCARF_NODES; i++) {
      const prev = nodes[i - 1];
      const cur = nodes[i];

      cur.x -= windX * dtSec;
      const wave = Math.sin(this.time * (isPlayingGuitar ? 9.5 : 5.2) - i * 0.45) * (isPlayingGuitar ? 2.4 : 1.1);
      cur.y += wave;

      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      cur.x = prev.x + (dx / dist) * segLen;
      cur.y = prev.y + (dy / dist) * segLen;
    }

    const g = this.scarfGfx;
    g.clear();

    // Outer luminous golden-orange comet glow
    for (let i = 0; i < SCARF_NODES - 1; i++) {
      const t = 1 - i / (SCARF_NODES - 1);
      const wOuter = (isPlayingGuitar ? 20 : 13) * t;
      const wInner = (isPlayingGuitar ? 11 : 7) * t;
      const n0 = nodes[i];
      const n1 = nodes[i + 1];

      g.lineStyle(wOuter, isPlayingGuitar ? 0xffb703 : 0xff9e2c, 0.28 * t);
      g.beginPath();
      g.moveTo(n0.x, n0.y);
      g.lineTo(n1.x, n1.y);
      g.strokePath();

      g.lineStyle(wInner, i % 3 === 0 && isPlayingGuitar ? 0xffe680 : 0xffb833, 0.92 * t);
      g.beginPath();
      g.moveTo(n0.x, n0.y);
      g.lineTo(n1.x, n1.y);
      g.strokePath();
    }
  }

  public update(dtSec: number, scrollDx: number): void {
    const g = this.gfx;
    g.clear();

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      p.life += dtSec;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }

      const progress = p.life / p.maxLife;
      const fade = 1 - progress;

      p.x += p.vx * dtSec - scrollDx;
      p.y += p.vy * dtSec;

      if (p.kind === 'firefly') {
        p.x += Math.sin(this.time * 2.2 + p.phase) * 14 * dtSec;
        p.y += Math.cos(this.time * 1.8 + p.phase) * 10 * dtSec;
        const pulse = 0.45 + 0.55 * Math.sin(this.time * 4.5 + p.phase);
        const a = p.alpha * Math.sin(progress * Math.PI) * pulse;
        g.fillStyle(p.color, a * 0.35);
        g.fillCircle(p.x, p.y, p.size * 2.4);
        g.fillStyle(0xffffff, a);
        g.fillCircle(p.x, p.y, p.size * 0.7);
      } else if (p.kind === 'ring') {
        const radius = p.size + progress * 95;
        g.lineStyle(3.5 * fade, p.color, p.alpha * fade);
        g.strokeCircle(p.x, p.y, radius);
      } else if (p.kind === 'note') {
        p.vy -= 18 * dtSec;
        const a = p.alpha * fade;
        const s = p.size;
        g.fillStyle(p.color, a * 0.35);
        g.fillCircle(p.x, p.y, s * 1.9);
        // Draw cute glowing eighth-note ♪
        g.fillStyle(p.color, a);
        g.fillEllipse(p.x, p.y, s * 1.3, s * 0.95);
        g.lineStyle(2.2, p.color, a);
        g.beginPath();
        g.moveTo(p.x + s * 0.5, p.y);
        g.lineTo(p.x + s * 0.5, p.y - s * 2.1);
        g.lineTo(p.x + s * 1.4, p.y - s * 1.4);
        g.strokePath();
      } else if (p.kind === 'star') {
        p.vy += 60 * dtSec;
        const a = p.alpha * fade;
        const r = p.size * (0.6 + 0.4 * fade);
        g.fillStyle(p.color, a * 0.35);
        g.fillCircle(p.x, p.y, r * 2.1);
        g.fillStyle(0xffffff, a);
        g.fillCircle(p.x, p.y, r * 0.7);
      } else if (p.kind === 'fizzle') {
        g.fillStyle(p.color, p.alpha * fade * 0.7);
        g.fillCircle(p.x, p.y, p.size * fade);
      } else {
        // spark / petal
        p.vy += 40 * dtSec;
        const a = p.alpha * fade;
        g.fillStyle(p.color, a * 0.35);
        g.fillCircle(p.x, p.y, p.size * 1.8);
        g.fillStyle(p.color, a);
        g.fillCircle(p.x, p.y, p.size * 0.85);
      }
    }
  }

  public setScarfVisible(visible: boolean): void {
    this.scarfGfx.setVisible(visible);
  }
}
