import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    // Existing assets (kept intact)
    this.load.image('paddy_bg', 'assets/backgrounds/paddy_night_bg.webp');
    this.load.image('rice_fg', 'assets/backgrounds/rice_foreground.webp');
    // Dec 9 2026: hand-painted storybook night (Google Flow) laid over the drawn sky, water and paddies
    this.load.image('paddy_painted', 'assets/backgrounds/paddy_painted.webp');
    this.load.image('glass_jar', 'assets/sprites/glass_jar.webp');
    this.load.image('firefly_static', 'assets/sprites/firefly.webp');
    this.load.image('frog', 'assets/sprites/frog.webp');
    this.load.spritesheet('firefly_flutter', 'assets/sprites/firefly_flutter_8x4.webp', {
      frameWidth: 256,
      frameHeight: 256,
      endFrame: 27,
    });

    // New layered painting & character assets
    this.load.image('layer_mountains', 'assets/backgrounds/layer_mountains.webp');
    this.load.image('layer_shrine_hill', 'assets/backgrounds/layer_shrine_hill.webp');
    this.load.image('moon_painted', 'assets/sprites/moon_painted.webp');
    this.load.image('cloud_wisp', 'assets/sprites/cloud_wisp.webp');
    this.load.spritesheet('child_keeper', 'assets/sprites/child_keeper_sheet_4x1.webp', {
      frameWidth: 256,
      frameHeight: 256,
      endFrame: 3,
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
        grad.addColorStop(0, 'rgba(255, 250, 214, 1)');
        grad.addColorStop(0.26, 'rgba(255, 222, 110, 0.78)');
        grad.addColorStop(0.6, 'rgba(248, 182, 64, 0.24)');
        grad.addColorStop(1, 'rgba(248, 182, 64, 0)');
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
        grad.addColorStop(0, 'rgba(255, 255, 245, 1)');
        grad.addColorStop(0.38, 'rgba(255, 232, 128, 0.88)');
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
        ctx.strokeStyle = 'rgba(204, 242, 255, 0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(64, 64, 56, 28, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 252, 230, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(64, 64, 46, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
        tex.refresh();
      }
    }

    if (!this.textures.exists('light_ring')) {
      const tex = this.textures.createCanvas('light_ring', 256, 256);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(128, 128, 86, 128, 128, 124);
        grad.addColorStop(0, 'rgba(255, 244, 184, 0)');
        grad.addColorStop(0.55, 'rgba(255, 232, 130, 0.75)');
        grad.addColorStop(0.8, 'rgba(255, 248, 210, 0.92)');
        grad.addColorStop(1, 'rgba(255, 224, 102, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        tex.refresh();
      }
    }

    if (!this.textures.exists('mist_puff')) {
      const tex = this.textures.createCanvas('mist_puff', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
        grad.addColorStop(0, 'rgba(235, 246, 255, 0.65)');
        grad.addColorStop(0.5, 'rgba(195, 224, 255, 0.28)');
        grad.addColorStop(1, 'rgba(180, 215, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
      }
    }

    if (!this.textures.exists('petal_soft')) {
      const tex = this.textures.createCanvas('petal_soft', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        ctx.save();
        ctx.translate(16, 16);
        ctx.rotate(-0.3);
        const grad = ctx.createRadialGradient(0, -2, 1, 0, 0, 13);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.6, 'rgba(255, 232, 242, 0.85)');
        grad.addColorStop(1, 'rgba(255, 210, 230, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        tex.refresh();
      }
    }

    if (!this.textures.exists('vignette_tex')) {
      const tex = this.textures.createCanvas('vignette_tex', 512, 256);
      if (tex) {
        const ctx = tex.getContext();
        ctx.save();
        ctx.scale(1, 0.5);
        const grad = ctx.createRadialGradient(256, 256, 130, 256, 256, 340);
        grad.addColorStop(0, 'rgba(4, 10, 24, 0)');
        grad.addColorStop(0.65, 'rgba(4, 10, 24, 0.14)');
        grad.addColorStop(1, 'rgba(4, 10, 24, 0.78)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);
        ctx.restore();
        tex.refresh();
      }
    }

    if (!this.textures.exists('rice_stalk_tex')) {
      const tex = this.textures.createCanvas('rice_stalk_tex', 64, 256);
      if (tex) {
        const ctx = tex.getContext();
        // Graceful curved painterly rice stalk
        ctx.strokeStyle = '#1d4447';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(32, 254);
        ctx.quadraticCurveTo(28, 150, 42, 58);
        ctx.stroke();

        // Highlight edge on stalk
        ctx.strokeStyle = '#4e8a7d';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(33, 250);
        ctx.quadraticCurveTo(30, 150, 43, 62);
        ctx.stroke();

        // Sweeping side leaf blades
        ctx.strokeStyle = '#255553';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(31, 185);
        ctx.quadraticCurveTo(10, 145, 6, 118);
        ctx.moveTo(33, 145);
        ctx.quadraticCurveTo(54, 122, 58, 96);
        ctx.stroke();

        // Drooping golden rice grain panicle at the tip
        const grains = [
          [42, 56], [46, 46], [50, 38], [52, 30], [49, 22], [44, 17],
          [38, 48], [41, 38], [44, 29], [40, 22],
        ];
        for (const [gx, gy] of grains) {
          ctx.fillStyle = '#d9b562';
          ctx.beginPath();
          ctx.ellipse(gx, gy, 3.2, 5.8, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 245, 200, 0.55)';
          ctx.beginPath();
          ctx.ellipse(gx - 0.8, gy - 1.2, 1.3, 2.5, 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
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
