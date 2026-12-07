import Phaser from 'phaser';

interface CrowdWalker {
  sprite: Phaser.GameObjects.Image;
  x: number;
  dir: 1 | -1;
  speed: number;
  bobPhase: number;
  bobSpeed: number;
  baseScale: number;
  isKid: boolean;
  cheerPhase: number;
}

const CROWD_KEYS = [
  'crowd_yukata',
  'crowd_goldfish',
  'crowd_apple',
  'crowd_kid',
  'crowd_fan',
] as const;

/**
 * Moving summer-matsuri crowd silhouettes in yukata walking both ways
 * along the yatai street behind the railway track (depth 13).
 * Kids wave, festival-goers carry goldfish bags and candy apples, and
 * everyone jumps and cheers on correct word links and during the finale!
 */
export class CrowdSystem {
  private scene: Phaser.Scene;
  private walkers: CrowdWalker[] = [];
  private width = 1280;
  private groundY = 460;
  private cheerTimer = 0;
  private continuousCheer = false;

  constructor(scene: Phaser.Scene, width: number, groundY: number) {
    this.scene = scene;
    this.width = width;
    this.groundY = groundY;
    this.ensureTextures();
    this.initCrowd();
  }

  private ensureTextures(): void {
    const tex = this.scene.textures;

    const makeSilhouette = (
      key: string,
      drawFn: (ctx: CanvasRenderingContext2D) => void
    ) => {
      if (tex.exists(key)) return;
      const c = tex.createCanvas(key, 64, 96);
      if (!c) return;
      const ctx = c.getContext();
      drawFn(ctx);
      c.refresh();
    };

    const silColor = '#140c24';
    const rimColor = 'rgba(255, 194, 110, 0.35)';

    // 1. Adult in yukata
    makeSilhouette('crowd_yukata', (ctx) => {
      ctx.fillStyle = silColor;
      // Head + hair bun
      ctx.beginPath();
      ctx.arc(32, 20, 9, 0, Math.PI * 2);
      ctx.arc(24, 16, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Yukata torso & flowing skirt
      ctx.beginPath();
      ctx.moveTo(23, 30);
      ctx.lineTo(41, 30);
      ctx.lineTo(46, 52);
      ctx.lineTo(42, 86);
      ctx.lineTo(22, 86);
      ctx.lineTo(18, 52);
      ctx.closePath();
      ctx.fill();
      // Feet / geta
      ctx.fillRect(23, 86, 6, 8);
      ctx.fillRect(35, 86, 6, 8);
      // Warm rim highlight + subtle obi sash
      ctx.fillStyle = 'rgba(218, 66, 64, 0.5)';
      ctx.fillRect(22, 48, 20, 6);
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(32, 20, 9.2, -1.2, 0.8);
      ctx.stroke();
    });

    // 2. Yukata person holding a glowing goldfish bag (kingyo-sukui)
    makeSilhouette('crowd_goldfish', (ctx) => {
      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.arc(28, 20, 9, 0, Math.PI * 2);
      ctx.fill();
      // Yukata body
      ctx.beginPath();
      ctx.moveTo(20, 30);
      ctx.lineTo(37, 30);
      ctx.lineTo(40, 86);
      ctx.lineTo(18, 86);
      ctx.closePath();
      ctx.fill();
      // Outstretched arm holding bag
      ctx.strokeStyle = silColor;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(36, 38);
      ctx.lineTo(48, 45);
      ctx.stroke();
      // Feet
      ctx.fillRect(21, 86, 6, 8);
      ctx.fillRect(32, 86, 6, 8);
      // Translucent glowing goldfish bag!
      ctx.strokeStyle = 'rgba(215, 245, 255, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(48, 45);
      ctx.lineTo(48, 52);
      ctx.stroke();
      const g = ctx.createRadialGradient(48, 60, 2, 48, 60, 10);
      g.addColorStop(0, 'rgba(175, 240, 255, 0.85)');
      g.addColorStop(0.7, 'rgba(110, 210, 255, 0.45)');
      g.addColorStop(1, 'rgba(110, 210, 255, 0.05)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(48, 60, 9, 0, Math.PI * 2);
      ctx.fill();
      // Tiny bright orange goldfish dot inside!
      ctx.fillStyle = '#ff6b2b';
      ctx.beginPath();
      ctx.ellipse(48, 61, 3.2, 1.8, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Yukata person holding a glossy crimson candy apple (ringo-ame)
    makeSilhouette('crowd_apple', (ctx) => {
      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.arc(28, 21, 8.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(20, 31);
      ctx.lineTo(37, 31);
      ctx.lineTo(41, 86);
      ctx.lineTo(17, 86);
      ctx.closePath();
      ctx.fill();
      // Raised arm holding candy apple
      ctx.strokeStyle = silColor;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(35, 39);
      ctx.lineTo(47, 31);
      ctx.stroke();
      ctx.fillRect(21, 86, 6, 8);
      ctx.fillRect(32, 86, 6, 8);
      // Stick
      ctx.strokeStyle = '#f2d9a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(47, 31);
      ctx.lineTo(49, 21);
      ctx.stroke();
      // Glossy red candy apple
      ctx.fillStyle = '#e82e2e';
      ctx.beginPath();
      ctx.arc(49, 17, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 240, 220, 0.85)';
      ctx.beginPath();
      ctx.arc(47, 15, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Child waving excitedly
    makeSilhouette('crowd_kid', (ctx) => {
      ctx.fillStyle = silColor;
      // Shorter stature, bigger cute head
      ctx.beginPath();
      ctx.arc(32, 42, 8.5, 0, Math.PI * 2);
      ctx.fill();
      // Jinbei tunic
      ctx.beginPath();
      ctx.moveTo(23, 51);
      ctx.lineTo(41, 51);
      ctx.lineTo(43, 76);
      ctx.lineTo(21, 76);
      ctx.closePath();
      ctx.fill();
      // Waving arm raised high!
      ctx.strokeStyle = silColor;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(39, 55);
      ctx.lineTo(48, 36);
      ctx.stroke();
      // Other arm
      ctx.beginPath();
      ctx.moveTo(24, 55);
      ctx.lineTo(17, 63);
      ctx.stroke();
      // Legs
      ctx.fillRect(24, 76, 5, 16);
      ctx.fillRect(35, 76, 5, 16);
      // Warm rim on hair
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(32, 42, 8.7, -1.2, 0.7);
      ctx.stroke();
    });

    // 5. Yukata adult holding an uchiwa summer fan
    makeSilhouette('crowd_fan', (ctx) => {
      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.arc(29, 20, 8.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(20, 30);
      ctx.lineTo(38, 30);
      ctx.lineTo(42, 86);
      ctx.lineTo(18, 86);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = silColor;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(36, 38);
      ctx.lineTo(46, 33);
      ctx.stroke();
      ctx.fillRect(21, 86, 6, 8);
      ctx.fillRect(33, 86, 6, 8);
      // Warm golden-red uchiwa fan
      ctx.fillStyle = 'rgba(255, 208, 108, 0.75)';
      ctx.beginPath();
      ctx.ellipse(49, 24, 7, 8.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(218, 56, 42, 0.65)';
      ctx.beginPath();
      ctx.arc(49, 24, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  private initCrowd(): void {
    const count = 14;
    for (let i = 0; i < count; i++) {
      const key = CROWD_KEYS[i % CROWD_KEYS.length];
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const isKid = key === 'crowd_kid';
      const x = (i / count) * (this.width + 120) - 60;
      const baseScale = Phaser.Math.FloatBetween(0.76, 1.04);
      const spr = this.scene.add
        .image(x, this.groundY, key)
        .setOrigin(0.5, 0.98)
        .setScale(baseScale)
        .setFlipX(dir === -1)
        .setAlpha(0.88)
        .setDepth(13);

      this.walkers.push({
        sprite: spr,
        x,
        dir,
        speed: Phaser.Math.FloatBetween(20, 44),
        bobPhase: Math.random() * Math.PI * 2,
        bobSpeed: Phaser.Math.FloatBetween(5.2, 7.8),
        baseScale,
        isKid,
        cheerPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  public triggerCheer(durationSec = 1.4): void {
    this.cheerTimer = Math.max(this.cheerTimer, durationSec);
  }

  public setContinuousCheer(active: boolean): void {
    this.continuousCheer = active;
  }

  public resize(width: number, height: number, trackY: number): void {
    this.width = width;
    // Stand along the street just behind the railway track
    this.groundY = trackY - 2;
    const heightScale = Phaser.Math.Clamp(height / 660, 0.52, 1.15);
    for (let i = 0; i < this.walkers.length; i++) {
      const w = this.walkers[i];
      w.sprite.setY(this.groundY);
      w.sprite.setScale(w.baseScale * heightScale);
    }
  }

  public update(dt: number, nowSec: number, scrollSpeed: number, height: number): void {
    if (this.cheerTimer > 0) {
      this.cheerTimer = Math.max(0, this.cheerTimer - dt);
    }
    const cheering = this.continuousCheer || this.cheerTimer > 0;
    const heightScale = Phaser.Math.Clamp(height / 660, 0.52, 1.15);

    for (let i = 0; i < this.walkers.length; i++) {
      const w = this.walkers[i];
      // Walk both ways while also drifting subtly with parallax street scroll
      const netVx = w.dir * w.speed - scrollSpeed * 0.42;
      w.x += netVx * dt;
      if (w.x < -70) w.x = this.width + 70;
      if (w.x > this.width + 70) w.x = -70;

      let jumpY = 0;
      let rot = 0;
      let sx = w.baseScale * heightScale;
      let sy = sx;

      if (cheering) {
        const jumpWave = Math.abs(Math.sin(nowSec * 9.5 + w.cheerPhase));
        jumpY = -jumpWave * (w.isKid ? 18 : 14) * heightScale;
        rot = Math.sin(nowSec * 12 + w.cheerPhase) * 0.14;
        sy *= 1 + jumpWave * 0.08;
        sx *= 1 - jumpWave * 0.04;
      } else {
        const walkBob = Math.abs(Math.sin(nowSec * w.bobSpeed + w.bobPhase));
        jumpY = -walkBob * 3.5 * heightScale;
        rot = w.isKid
          ? Math.sin(nowSec * 7.5 + w.bobPhase) * 0.1
          : Math.sin(nowSec * w.bobSpeed * 0.5 + w.bobPhase) * 0.035;
      }

      w.sprite
        .setPosition(w.x, this.groundY + jumpY)
        .setRotation(rot)
        .setScale(sx, sy);
    }
  }
}
