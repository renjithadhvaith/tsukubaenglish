import Phaser from 'phaser';
import type { LayoutMetrics } from '../types';

export type KeeperMood = 'idle' | 'cheer' | 'worried';

// Frame indices in child_keeper_sheet_4x1.png:
// 0 = idle gentle smile, 1 = blink closed smile, 2 = cheering arms up, 3 = worried pout
const FRAME_IDLE = 0;
const FRAME_BLINK = 1;
const FRAME_CHEER = 2;
const FRAME_WORRIED = 3;

export class ChildKeeper {
  private container: Phaser.GameObjects.Container;
  private sprite: Phaser.GameObjects.Sprite;
  private shadow: Phaser.GameObjects.Image;

  private baseX = 0;
  private baseY = 0;
  private baseScale = 0.45;

  private mood: KeeperMood = 'idle';
  private moodTimer = 0;

  private blinkTimer = 2.6;
  private blinkDuration = 0;

  // Clay squash-and-stretch spring
  private squash = 0;
  private squashVel = 0;
  private hopHeight = 0;
  private hopPhase = 0;
  private hopping = false;
  private leanAngle = 0;

  constructor(scene: Phaser.Scene) {
    this.container = scene.add.container(0, 0).setDepth(21);

    // Subtle soft warm ground shadow under the character
    this.shadow = scene.add
      .image(0, 4, 'mist_puff')
      .setTint(0x061022)
      .setAlpha(0.45)
      .setScale(0.95, 0.28);

    this.sprite = scene.add
      .sprite(0, 0, 'child_keeper', FRAME_IDLE)
      .setOrigin(0.5, 0.94);

    this.container.add([this.shadow, this.sprite]);
  }

  public applyLayout(layout: LayoutMetrics): void {
    const { jarX, jarY, jarScale, isShort, height } = layout;
    // Place the cute clay child snugly just to the left of the jar so:
    // 1. She looks like she is holding/tending the jar
    // 2. She NEVER covers the jar or the firefly play zone even on short phone-landscape screens
    const jarHalfW = 256 * jarScale * 0.5;
    this.baseScale = isShort
      ? Phaser.Math.Clamp(jarScale * 1.02, 0.34, 0.50)
      : Phaser.Math.Clamp(jarScale * 1.08, 0.44, 0.66);

    const offsetX = jarHalfW + 256 * this.baseScale * 0.28;
    this.baseX = jarX - offsetX;
    this.baseY = Math.min(height - (isShort ? 4 : 8), jarY + 256 * jarScale * 0.48);

    this.container.setPosition(this.baseX, this.baseY);
    this.sprite.setScale(this.baseScale);
  }

  public setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  public triggerCheer(duration = 1.25): void {
    this.mood = 'cheer';
    this.moodTimer = duration;
    this.sprite.setFrame(FRAME_CHEER);
    this.squashVel = -8.5; // Stretch up!
    this.hopping = true;
    this.hopPhase = 0;
    this.hopHeight = 24;
  }

  public triggerWorried(duration = 1.45): void {
    this.mood = 'worried';
    this.moodTimer = duration;
    this.sprite.setFrame(FRAME_WORRIED);
    this.squashVel = 5.5; // Little sympathetic squish
    this.hopping = false;
  }

  public triggerNudge(): void {
    this.squashVel = 4.2;
  }

  public update(dt: number, elapsed: number, jarX: number, jarY: number, isFinale: boolean): void {
    // Mood timer
    if (isFinale) {
      if (this.mood !== 'cheer') {
        this.mood = 'cheer';
        this.sprite.setFrame(FRAME_CHEER);
      }
      // Gentle periodic celebratory bounce during finale
      if (!this.hopping && Math.sin(elapsed * 2.2) > 0.92) {
        this.hopping = true;
        this.hopPhase = 0;
        this.hopHeight = 14;
        this.squashVel = -5.5;
      }
    } else if (this.mood !== 'idle') {
      this.moodTimer -= dt;
      if (this.moodTimer <= 0) {
        this.mood = 'idle';
        this.sprite.setFrame(FRAME_IDLE);
      }
    }

    // Natural blinking while idle
    if (this.mood === 'idle') {
      if (this.blinkDuration > 0) {
        this.blinkDuration -= dt;
        if (this.blinkDuration <= 0) {
          this.sprite.setFrame(FRAME_IDLE);
        }
      } else {
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
          this.blinkDuration = 0.14;
          this.blinkTimer = 2.6 + Math.random() * 2.8;
          this.sprite.setFrame(FRAME_BLINK);
        }
      }
    }

    // Elastic clay squash-and-stretch spring
    const springForce = -this.squash * 110 - this.squashVel * 8.5;
    this.squashVel += springForce * dt;
    this.squash += this.squashVel * dt;

    // Breathing rhythm
    const breath = Math.sin(elapsed * 2.4) * 0.024;
    const sx = this.baseScale * (1 + this.squash * 0.14 + breath);
    const sy = this.baseScale * (1 - this.squash * 0.14 - breath);
    this.sprite.setScale(sx, sy);

    // Cheer hop arc
    let hopY = 0;
    if (this.hopping) {
      this.hopPhase += dt * 4.2;
      if (this.hopPhase >= Math.PI) {
        this.hopping = false;
        this.squashVel = 5.2; // Landing squish!
      } else {
        hopY = -Math.sin(this.hopPhase) * this.hopHeight;
      }
    }

    // Gentle lean toward the jar when it's dragged or worried wobble
    let targetAngle = Phaser.Math.Clamp((jarX - this.baseX - 70) * 0.04, -8, 10);
    if (this.mood === 'worried') {
      targetAngle = Math.sin(elapsed * 12) * 3.8;
    } else if (this.mood === 'cheer') {
      targetAngle = Math.sin(elapsed * 9) * 4.5;
    } else {
      targetAngle += Math.sin(elapsed * 1.4) * 1.6;
    }
    this.leanAngle += (targetAngle - this.leanAngle) * Math.min(1, dt * 8);
    this.sprite.setAngle(this.leanAngle);

    // Slight vertical reaction when jar moves higher
    const followY = Phaser.Math.Clamp((jarY - this.baseY) * 0.03, -6, 4);
    this.container.setPosition(this.baseX, this.baseY + followY);
    this.sprite.setPosition(0, hopY);
    this.shadow.setScale(
      this.baseScale * (1.85 - Math.abs(hopY) * 0.015),
      this.baseScale * 0.45
    );
  }
}
