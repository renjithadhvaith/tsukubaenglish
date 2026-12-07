import Phaser from 'phaser';
import { KEY_WORDS } from '../missions';
import { MissionDef, MissionStepType } from '../types';
import { ISO_DEPTH } from '../world/IsometricDepthSorter';

export interface HudCallbacks {
  onStartVoyage: () => void;
  onReplaySpeech: () => void;
  onToggleMute: () => boolean;
  onBlockPointer: (pointerId: number) => void;
}

/**
 * Premium floating frosted-indigo lantern HUD with Snowball-inspired sentence animation:
 * - Words arrive in staggered spring-eased chunks (Back.easeOut)
 * - Active destination/direction keyword pulses inside a warm golden lantern halo
 * - Completed keywords hop & snap into luminous jade-gold (#9BE7A8)
 * - Responsive across desktop, iPad landscape/portrait, and wide/narrow phones
 */
export class LanternSentenceHud {
  private scene: Phaser.Scene;
  private cb: HudCallbacks;

  public titleContainer!: Phaser.GameObjects.Container;
  public missionContainer!: Phaser.GameObjects.Container;
  public muteBtn!: Phaser.GameObjects.Container;
  public celebrationContainer!: Phaser.GameObjects.Container;

  private missionPillBg!: Phaser.GameObjects.Graphics;
  private sentenceRow!: Phaser.GameObjects.Container;
  private speakerBtn!: Phaser.GameObjects.Container;
  private speakerRing!: Phaser.GameObjects.Arc;
  private progressDotsGfx!: Phaser.GameObjects.Graphics;
  private muteIconGfx!: Phaser.GameObjects.Graphics;
  private activeTweens: Phaser.Tweens.Tween[] = [];
  private lastAnimatedSentence = '';

  constructor(scene: Phaser.Scene, callbacks: HudCallbacks) {
    this.scene = scene;
    this.cb = callbacks;
  }

  public build(): void {
    // 1. Title Overlay (frosted-indigo lantern plaque)
    this.titleContainer = this.scene.add.container(0, 0).setDepth(ISO_DEPTH.HUD);

    const titlePlaque = this.scene.add.graphics();
    titlePlaque.fillStyle(0x09162e, 0.80);
    titlePlaque.fillRoundedRect(-305, -114, 610, 228, 30);
    // Subtle top frosted glass sheen
    titlePlaque.fillStyle(0x9be2f5, 0.08);
    titlePlaque.fillRoundedRect(-299, -108, 598, 56, 24);
    titlePlaque.lineStyle(2.2, 0xffd166, 0.68);
    titlePlaque.strokeRoundedRect(-305, -114, 610, 228, 30);

    const titleText = this.scene.add
      .text(0, -48, 'Paper Boat River', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '54px',
        color: '#fff8e7',
        shadow: { offsetX: 0, offsetY: 3, color: '#040a18', blur: 10, fill: true },
      })
      .setOrigin(0.5);

    const playBtn = this.createPillButton(0, 46, 198, 62, 'Play', () => {
      this.cb.onStartVoyage();
    });

    this.titleContainer.add([titlePlaque, titleText, playBtn]);

    // 2. Playing Mission Banner
    this.missionContainer = this.scene.add.container(0, 0).setDepth(ISO_DEPTH.HUD).setVisible(false);
    this.missionPillBg = this.scene.add.graphics();
    this.sentenceRow = this.scene.add.container(0, 0);

    this.speakerBtn = this.scene.add.container(0, 0);
    this.speakerRing = this.scene.add.circle(0, 0, 27, 0xffd166, 0.18);
    const speakerCircle = this.scene.add
      .circle(0, 0, 24, 0x132b52, 0.96)
      .setStrokeStyle(2.2, 0xffdf85, 0.9);
    const speakerIcon = this.scene.add.graphics();
    this.drawSpeakerIcon(speakerIcon, false);
    this.speakerBtn.add([this.speakerRing, speakerCircle, speakerIcon]);
    this.speakerBtn.setSize(56, 56);
    this.speakerBtn.setInteractive({ useHandCursor: true });
    this.speakerBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.cb.onBlockPointer(pointer.id);
      this.cb.onReplaySpeech();
      this.pulseSpeakerButton();
    });
    this.speakerBtn.on('pointerover', () => this.speakerBtn.setScale(1.08));
    this.speakerBtn.on('pointerout', () => this.speakerBtn.setScale(1.0));

    this.progressDotsGfx = this.scene.add.graphics();
    this.missionContainer.add([
      this.missionPillBg,
      this.sentenceRow,
      this.speakerBtn,
      this.progressDotsGfx,
    ]);

    // 3. Top-right Mute Button
    this.muteBtn = this.scene.add.container(0, 0).setDepth(ISO_DEPTH.HUD + 5);
    const muteBg = this.scene.add
      .circle(0, 0, 22, 0x0b1832, 0.82)
      .setStrokeStyle(1.8, 0xffd166, 0.6);
    this.muteIconGfx = this.scene.add.graphics();
    this.drawSpeakerIcon(this.muteIconGfx, false, 0.82);
    this.muteBtn.add([muteBg, this.muteIconGfx]);
    this.muteBtn.setSize(48, 48);
    this.muteBtn.setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.cb.onBlockPointer(pointer.id);
      const muted = this.cb.onToggleMute();
      this.muteIconGfx.clear();
      this.drawSpeakerIcon(this.muteIconGfx, muted, 0.82);
    });
    this.muteBtn.on('pointerover', () => this.muteBtn.setScale(1.08));
    this.muteBtn.on('pointerout', () => this.muteBtn.setScale(1.0));

    // 4. Celebration Overlay
    this.celebrationContainer = this.scene.add.container(0, 0).setDepth(ISO_DEPTH.HUD).setVisible(false);
    const celBg = this.scene.add.graphics();
    celBg.fillStyle(0x09162e, 0.82);
    celBg.fillRoundedRect(-255, -92, 510, 184, 28);
    celBg.fillStyle(0x9be2f5, 0.08);
    celBg.fillRoundedRect(-249, -86, 498, 48, 22);
    celBg.lineStyle(2.2, 0xffdf85, 0.72);
    celBg.strokeRoundedRect(-255, -92, 510, 184, 28);

    const celTitle = this.scene.add
      .text(0, -34, 'Welcome Home!', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '46px',
        color: '#fff6dc',
        shadow: { offsetX: 0, offsetY: 2, color: '#040a18', blur: 8, fill: true },
      })
      .setOrigin(0.5);

    const replayBtn = this.createPillButton(0, 38, 214, 56, 'Sail Again', () => {
      this.cb.onStartVoyage();
    });

    this.celebrationContainer.add([celBg, celTitle, replayBtn]);
  }

  public getHudObjects(): Phaser.GameObjects.GameObject[] {
    return [this.titleContainer, this.missionContainer, this.muteBtn, this.celebrationContainer];
  }

  public resize(vw: number, vh: number): void {
    const uiScale = Phaser.Math.Clamp(Math.min(vw / 1280, vh / 720), 0.62, 1.15);
    this.titleContainer.setPosition(vw / 2, vh * 0.48).setScale(uiScale);
    this.missionContainer.setPosition(vw / 2, Math.max(42, 48 * uiScale)).setScale(uiScale);
    this.muteBtn.setPosition(vw - Math.max(30, 38 * uiScale), Math.max(30, 38 * uiScale)).setScale(uiScale);
    this.celebrationContainer.setPosition(vw / 2, vh * 0.48).setScale(uiScale);
  }

  public layoutMissionBanner(
    mission: MissionDef | null,
    stepIndex: number,
    completedCount: number,
    totalMissions: number,
    animateEntrance = false
  ): void {
    const sentence = mission ? mission.sentence : '';
    const steps = mission ? mission.steps : [];
    const isNewSentence = animateEntrance || sentence !== this.lastAnimatedSentence;
    this.lastAnimatedSentence = sentence;

    const rowW = this.drawSentenceRow(sentence, steps, stepIndex, isNewSentence);
    const textW = Math.max(220, rowW);
    const speakerSpace = 68;
    const padX = 30;
    const pillW = textW + speakerSpace + padX * 2;
    const pillH = 66;

    this.missionPillBg.clear();
    // Soft outer lantern glow shadow
    this.missionPillBg.fillStyle(0x040b18, 0.48);
    this.missionPillBg.fillRoundedRect(-pillW / 2, -pillH / 2 + 4, pillW, pillH, pillH / 2);
    // Frosted indigo body
    this.missionPillBg.fillStyle(0x0b1a36, 0.86);
    this.missionPillBg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
    // Subtle top glass sheen
    this.missionPillBg.fillStyle(0x9be2f5, 0.09);
    this.missionPillBg.fillRoundedRect(-pillW / 2 + 6, -pillH / 2 + 3, pillW - 12, pillH * 0.44, pillH / 2);
    // Warm gold lantern trim
    this.missionPillBg.lineStyle(2, 0xffd166, 0.72);
    this.missionPillBg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);

    this.sentenceRow.setPosition(-speakerSpace / 2 + 4 - rowW / 2, 0);
    this.speakerBtn.setPosition(pillW / 2 - 42, 0);

    // Glowing lantern voyage progress beads below banner
    const spacing = 18;
    const startX = -((totalMissions - 1) * spacing) / 2;
    const dotY = pillH / 2 + 13;

    this.progressDotsGfx.clear();
    for (let i = 0; i < totalMissions; i++) {
      const dx = startX + i * spacing;
      const isHome = i === totalMissions - 1;
      if (i < completedCount) {
        this.progressDotsGfx.fillStyle(0x9be7a8, 0.96);
        this.progressDotsGfx.fillCircle(dx, dotY, isHome ? 5.2 : 4.2);
      } else if (i === completedCount) {
        this.progressDotsGfx.fillStyle(0xfff5d6, 0.95);
        this.progressDotsGfx.fillCircle(dx, dotY, isHome ? 5.8 : 4.8);
        this.progressDotsGfx.lineStyle(1.6, 0xffd166, 0.9);
        this.progressDotsGfx.strokeCircle(dx, dotY, isHome ? 8.2 : 7.2);
      } else {
        this.progressDotsGfx.fillStyle(0x7fa0c8, 0.38);
        this.progressDotsGfx.fillCircle(dx, dotY, isHome ? 4.4 : 3.4);
      }
    }
  }

  private clearActiveTweens(): void {
    for (const tw of this.activeTweens) {
      tw.stop();
    }
    this.activeTweens = [];
  }

  /**
   * Snowball-inspired staggered word-chunk animation:
   * - Splits sentence into plain + keyword chunks
   * - Staggers entrance with Back.easeOut spring pop
   * - Active keyword breathes inside a glowing amber-gold halo
   * - Completed keyword snaps into luminous jade-gold (#9BE7A8)
   */
  private drawSentenceRow(
    sentence: string,
    steps: MissionStepType[],
    stepIndex: number,
    animateChunks: boolean
  ): number {
    this.clearActiveTweens();
    this.sentenceRow.removeAll(true);

    type Seg = { t: string; kind: 'plain' | 'active' | 'done' | 'later' };
    const segs: Seg[] = [];
    let cursor = 0;
    const low = sentence.toLowerCase();
    steps.forEach((st, i) => {
      const key = KEY_WORDS[st];
      if (!key) return;
      const at = low.indexOf(key, cursor);
      if (at < 0) return;
      if (at > cursor) segs.push({ t: sentence.slice(cursor, at), kind: 'plain' });
      segs.push({
        t: sentence.slice(at, at + key.length),
        kind: i < stepIndex ? 'done' : i === stepIndex ? 'active' : 'later',
      });
      cursor = at + key.length;
    });
    if (cursor < sentence.length) segs.push({ t: sentence.slice(cursor), kind: 'plain' });

    let x = 0;
    segs.forEach((sg, idx) => {
      const style: Phaser.Types.GameObjects.Text.TextStyle = {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '32px',
        color:
          sg.kind === 'active'
            ? '#FFF2BD'
            : sg.kind === 'done'
              ? '#9BE7A8'
              : sg.kind === 'later'
                ? '#F3D9A0'
                : '#fff9eb',
        fontStyle: sg.kind === 'active' || sg.kind === 'done' ? 'bold' : 'normal',
        shadow:
          sg.kind === 'active'
            ? { offsetX: 0, offsetY: 0, color: '#FFB238', blur: 16, fill: true, stroke: true }
            : sg.kind === 'done'
              ? { offsetX: 0, offsetY: 0, color: '#4AD98D', blur: 10, fill: true }
              : { offsetX: 0, offsetY: 2, color: '#050c1a', blur: 4, fill: true },
      };

      if (sg.kind === 'active' || sg.kind === 'done') x += 6;
      const tx = this.scene.add.text(x, 0, sg.t, style).setOrigin(0, 0.5);
      const centerX = x + tx.width / 2;
      tx.setOrigin(0.5, 0.5).setX(centerX);

      const targets: Phaser.GameObjects.GameObject[] = [tx];

      if (sg.kind === 'active' || sg.kind === 'done') {
        const pad = 6;
        const w = tx.width + pad * 2;
        const h = tx.height + 4;
        const halo = this.scene.add.graphics();
        if (sg.kind === 'active') {
          halo.fillStyle(0xffb238, 0.28).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
          halo.lineStyle(2, 0xffd86b, 0.92).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        } else {
          halo.fillStyle(0x4ad98d, 0.2).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
          halo.lineStyle(1.8, 0x9be7a8, 0.85).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        }
        halo.setPosition(centerX, 0);
        this.sentenceRow.add(halo);
        targets.unshift(halo);
      }

      this.sentenceRow.add(tx);

      if (animateChunks) {
        // Snowball-style staggered spring pop-in
        for (const obj of targets) {
          (obj as Phaser.GameObjects.Components.Transform).setScale(0.72);
          (obj as Phaser.GameObjects.Components.Transform).setY(-8);
          (obj as Phaser.GameObjects.Components.Alpha).setAlpha(0);
        }
        const entryTw = this.scene.tweens.add({
          targets,
          scale: 1,
          y: 0,
          alpha: 1,
          delay: idx * 55,
          duration: 320,
          ease: 'Back.easeOut',
          onComplete: () => {
            if (sg.kind === 'active') {
              const pulseTw = this.scene.tweens.add({
                targets,
                scale: { from: 1, to: 1.07 },
                duration: 640,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
              });
              this.activeTweens.push(pulseTw);
            }
          },
        });
        this.activeTweens.push(entryTw);
      } else if (sg.kind === 'done') {
        // Celebratory jade-gold snap hop when a step finishes
        const snapTw = this.scene.tweens.add({
          targets,
          scale: { from: 1.2, to: 1.0 },
          duration: 280,
          ease: 'Back.easeOut',
        });
        this.activeTweens.push(snapTw);
      } else if (sg.kind === 'active') {
        const pulseTw = this.scene.tweens.add({
          targets,
          scale: { from: 1, to: 1.07 },
          duration: 640,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
        this.activeTweens.push(pulseTw);
      }

      x += tx.width + (sg.kind === 'active' || sg.kind === 'done' ? 6 : 0);
    });

    return x;
  }

  public pulseSpeakerButton(): void {
    this.scene.tweens.killTweensOf(this.speakerRing);
    this.speakerRing.setScale(1).setAlpha(0.58);
    this.scene.tweens.add({
      targets: this.speakerRing,
      scale: 1.55,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
    });
  }

  private createPillButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();
    const drawBg = (hovered: boolean) => {
      bg.clear();
      bg.fillStyle(hovered ? 0xf8d474 : 0xe9b953, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      bg.lineStyle(2.5, 0xfff4d2, 0.92);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    };
    drawBg(false);

    const txt = this.scene.add
      .text(0, 1, label, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '26px',
        color: '#101d36',
      })
      .setOrigin(0.5);

    container.add([bg, txt]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => {
      drawBg(true);
      container.setScale(1.04);
    });
    container.on('pointerout', () => {
      drawBg(false);
      container.setScale(1.0);
    });
    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.cb.onBlockPointer(pointer.id);
      container.setScale(0.97);
      onClick();
    });
    return container;
  }

  private drawSpeakerIcon(g: Phaser.GameObjects.Graphics, muted: boolean, scale = 1): void {
    g.fillStyle(0xfff6dc, 1);
    g.beginPath();
    g.moveTo(-10 * scale, -4 * scale);
    g.lineTo(-4 * scale, -4 * scale);
    g.lineTo(2 * scale, -9 * scale);
    g.lineTo(2 * scale, 9 * scale);
    g.lineTo(-4 * scale, 4 * scale);
    g.lineTo(-10 * scale, 4 * scale);
    g.closePath();
    g.fillPath();

    if (muted) {
      g.lineStyle(2.4 * scale, 0xf28b82, 1);
      g.beginPath();
      g.moveTo(6 * scale, -5 * scale);
      g.lineTo(13 * scale, 5 * scale);
      g.moveTo(13 * scale, -5 * scale);
      g.lineTo(6 * scale, 5 * scale);
      g.strokePath();
    } else {
      g.lineStyle(2.2 * scale, 0xffdf85, 0.95);
      g.beginPath();
      g.arc(3 * scale, 0, 6 * scale, -0.68, 0.68);
      g.strokePath();
      g.beginPath();
      g.arc(3 * scale, 0, 10.5 * scale, -0.72, 0.72);
      g.strokePath();
    }
  }
}
