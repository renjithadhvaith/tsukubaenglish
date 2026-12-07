import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    this.load.image('paddy_bg', 'assets/backgrounds/paddy_night_bg.webp');
    this.load.image('rice_fg', 'assets/backgrounds/rice_foreground.webp');
    this.load.image('glass_jar', 'assets/sprites/glass_jar.webp');
    this.load.image('firefly_static', 'assets/sprites/firefly.webp');
    this.load.image('frog', 'assets/sprites/frog.webp');
    this.load.spritesheet('firefly_flutter', 'assets/sprites/firefly_flutter_8x4.webp', {
      frameWidth: 256,
      frameHeight: 256,
      endFrame: 27,
    });
  }

  create(): void {
    this.createGlowTextures();
    this.createAnimations();

    const startMain = () => {
      this.scene.start('RiceFieldScene');
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
      ]).then(startMain);
    } else {
      startMain();
    }
  }

  private createGlowTextures(): void {
    if (!this.textures.exists('glow_soft')) {
      const tex = this.textures.createCanvas('glow_soft', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 248, 200, 1)');
        grad.addColorStop(0.28, 'rgba(255, 215, 95, 0.72)');
        grad.addColorStop(0.62, 'rgba(245, 175, 55, 0.22)');
        grad.addColorStop(1, 'rgba(245, 175, 55, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
      }
    }

    if (!this.textures.exists('sparkle_dot')) {
      const tex = this.textures.createCanvas('sparkle_dot', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255, 255, 240, 1)');
        grad.addColorStop(0.4, 'rgba(255, 224, 102, 0.85)');
        grad.addColorStop(1, 'rgba(255, 196, 61, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }

    if (!this.textures.exists('water_ring')) {
      const tex = this.textures.createCanvas('water_ring', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        ctx.strokeStyle = 'rgba(186, 238, 255, 0.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(64, 64, 56, 28, 0, 0, Math.PI * 2);
        ctx.stroke();
        tex.refresh();
      }
    }
  }

  private createAnimations(): void {
    if (!this.anims.exists('firefly_hover')) {
      this.anims.create({
        key: 'firefly_hover',
        frames: this.anims.generateFrameNumbers('firefly_flutter', { start: 0, end: 27 }),
        frameRate: 14,
        repeat: -1,
      });
    }
  }
}
