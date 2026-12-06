import Phaser from 'phaser';
import { CUSTOMERS, FOODS } from '../orders';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x261830);
    const label = this.add
      .text(width / 2, height / 2 - 20, "Opening Tsunagi's Stall...", {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '28px',
        color: '#fff4dc',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 26, 280, 18, 0x452b54).setOrigin(0.5);
    const barFill = this.add
      .rectangle(width / 2 - 136, height / 2 + 26, 0, 12, 0xffb84d)
      .setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = 272 * p;
    });

    // Background
    this.load.image('bg_stall', 'assets/backgrounds/festival_stall.webp');

    // Separate customer sprites (gama.png, kitsune.png, usagi.png, hoot.png, tora.png, pan.png, kame.png, shiba.png)
    for (const customer of Object.values(CUSTOMERS)) {
      this.load.image(`customer_${customer.id}`, customer.spritePath);
    }

    // Separate food sprites
    for (const food of FOODS) {
      this.load.image(`food_${food.id}`, food.spritePath);
    }

    // Props
    this.load.image('prop_tray', 'assets/sprites/props/tray.webp');
    this.load.image('prop_coin_jar', 'assets/sprites/props/coin_jar.webp');
    this.load.image('prop_coin', 'assets/sprites/props/coin.webp');

    // Audio
    this.load.audio('festival_bgm', 'assets/audio/festival_bgm.mp3');
    this.load.audio('sfx_drop', 'assets/audio/sfx_drop.mp3');
    this.load.audio('sfx_wobble', 'assets/audio/sfx_wobble.mp3');
    this.load.audio('sfx_crash', 'assets/audio/sfx_crash.mp3');
    this.load.audio('sfx_coin', 'assets/audio/sfx_coin.mp3');
    this.load.audio('sfx_success', 'assets/audio/sfx_success.mp3');
    this.load.audio('sfx_customer', 'assets/audio/sfx_customer.mp3');
    this.load.audio('sfx_firework', 'assets/audio/sfx_firework.mp3');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.mp3');
  }

  create(): void {
    const launch = () => {
      this.scene.start('StallScene');
    };

    if (document.fonts && typeof document.fonts.load === 'function') {
      Promise.race([
        Promise.all([
          document.fonts.load('48px LilitaOne'),
          document.fonts.load('28px VarelaRound'),
          document.fonts.ready,
        ]),
        new Promise<void>((resolve) => setTimeout(resolve, 250)),
      ]).then(launch);
    } else {
      launch();
    }
  }
}
