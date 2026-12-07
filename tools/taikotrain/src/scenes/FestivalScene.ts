import Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine';
import { PHRASES, dealPhrases } from '../data/phrases';
import { computeLayout, type LayoutMetrics } from '../layout';
import { vibratePulse } from '../platform';
import type { GameState, PhraseEntry } from '../types';

interface HangingLantern {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  angle: number;
  angVel: number;
  phase: number;
}

interface TrainCarEntity {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  word: string;
  baseX: number;
  targetX: number;
  baseScale: number;
}

interface CouplingEntity {
  index: number;
  x: number;
  y: number;
  hitZone: Phaser.GameObjects.Zone;
  ring: Phaser.GameObjects.Graphics;
  glowBadge?: Phaser.GameObjects.Container;
  resolved: boolean;
  linked: boolean;
}

interface ParadeCar {
  container: Phaser.GameObjects.Container;
  width: number;
}

export class FestivalScene extends Phaser.Scene {
  public audio = new AudioEngine();
  public gameState: GameState = {
    screen: 'title',
    round: 0,
    totalRounds: PHRASES.length,
    score: 0,
    currentPhrase: '',
    currentPhraseId: '',
    bpm: 84,
    combo: 0,
    correctGaps: 0,
    totalGapsAttempted: 0,
    phase: 'idle',
    activeGapIndex: 0,
    musicOn: true,
    stars: 0,
    lives: 3,
    player: { x: 0, y: 0 },
  };

  private layout!: LayoutMetrics;
  private isPaused = false;

  // Background parallax layers
  private skyTile!: Phaser.GameObjects.TileSprite;
  private farTile!: Phaser.GameObjects.TileSprite;
  private midTile!: Phaser.GameObjects.TileSprite;
  private midShade!: Phaser.GameObjects.Rectangle;
  private trackGraphics!: Phaser.GameObjects.Graphics;
  private stageFloor!: Phaser.GameObjects.Graphics;
  private skyHitZone!: Phaser.GameObjects.Zone;
  private starsList: Array<{ dot: Phaser.GameObjects.Arc; phase: number; speed: number }> = [];
  private lanterns: HangingLantern[] = [];
  private lanternWireGfx!: Phaser.GameObjects.Graphics;

  // Scroll speed for parallax & train chugging
  private scrollSpeed = 28;
  private targetScrollSpeed = 28;
  private steamTimer = 0;

  // Active Train
  private trainContainer!: Phaser.GameObjects.Container;
  private locoSprite!: Phaser.GameObjects.Image;
  private locoBaseScale = 0.4;
  private cars: TrainCarEntity[] = [];
  private couplings: CouplingEntity[] = [];
  private currentPhraseEntry: PhraseEntry | null = null;
  private trainOffsetX = 0;
  private trainTargetOffsetX = 0;

  // Title preview train & Finale parade
  private previewTrain?: Phaser.GameObjects.Container;
  private paradeContainer?: Phaser.GameObjects.Container;
  private paradeCars: ParadeCar[] = [];
  private finaleFireworkTimer = 0;

  // Huge Taiko Drum & Bachi
  private drumContainer!: Phaser.GameObjects.Container;
  private drumSprite!: Phaser.GameObjects.Image;
  private drumRippleGfx!: Phaser.GameObjects.Graphics;
  private bachiLeft!: Phaser.GameObjects.Image;
  private bachiRight!: Phaser.GameObjects.Image;
  private drumPromptText!: Phaser.GameObjects.Text;
  private drumHitZone!: Phaser.GameObjects.Zone;
  private beatDots: Phaser.GameObjects.Arc[] = [];
  private beatLabelText!: Phaser.GameObjects.Text;

  // Top HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private roundText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private hintBarText!: Phaser.GameObjects.Text;
  private listenBtn!: Phaser.GameObjects.Container;
  private musicBtn!: Phaser.GameObjects.Container;
  private musicBtnLabel!: Phaser.GameObjects.Text;

  // Phrase meaning / celebration / feedback floating banner
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerMainText!: Phaser.GameObjects.Text;
  private bannerSubText!: Phaser.GameObjects.Text;

  // Overlays (Title & Finale)
  private titleOverlay?: Phaser.GameObjects.Container;
  private finaleOverlay?: Phaser.GameObjects.Container;

  // Rhythm state
  private beatTimer = 0;
  private beatCount = 0;
  private phaseTimer = 0;
  private gapResolvedThisMeasure = false;
  private gamepadWasDown = false;
  private bachiAlternator = false;
  private _onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'FestivalScene' });
  }

  public preload(): void {
    this.load.image('sky_night', 'assets/backgrounds/sky_night.webp');
    this.load.image('far_festival', 'assets/backgrounds/far_festival.webp');
    this.load.image('mid_yatai', 'assets/backgrounds/mid_yatai.webp');
    this.load.image('locomotive', 'assets/sprites/locomotive.webp');
    this.load.image('lantern_car', 'assets/sprites/lantern_car.webp');
    this.load.image('taiko_drum', 'assets/sprites/taiko_drum.webp');
    this.load.image('bachi_stick', 'assets/sprites/bachi_stick.webp');
    this.load.image('chochin_red', 'assets/sprites/chochin_red.webp');
    this.load.image('chochin_white', 'assets/sprites/chochin_white.webp');
  }

  public create(): void {
    // Reset per-run flags cleanly on scene create/restart
    this.isPaused = false;
    this.cars = [];
    this.couplings = [];
    this.lanterns = [];
    this.starsList = [];
    this.paradeCars = [];
    this.beatDots = [];
    this.scrollSpeed = 26;
    this.targetScrollSpeed = 26;

    this.layout = computeLayout(this.scale.width, this.scale.height);
    this.gameState.player = { x: this.layout.drumX, y: this.layout.drumY };

    this.ensureParticleTextures();
    this.buildParallaxWorld();
    this.buildHangingLanterns();
    this.buildTrainLayer();
    this.buildTaikoDrum();
    this.buildBanner();
    this.buildTopHud();
    this.buildTitleOverlay();

    this.setupKeyboard();
    this.applyLayout();

    // Clean resize handler (removed on shutdown)
    this._onResizeBound = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.layout = computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this._onResizeBound);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this._onResizeBound) {
        this.scale.off('resize', this._onResizeBound);
      }
    });

    this.showTitleScreen();
  }

  private ensureParticleTextures(): void {
    if (!this.textures.exists('soft_glow')) {
      const c = this.textures.createCanvas('soft_glow', 64, 64);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 252, 224, 1)');
        grad.addColorStop(0.35, 'rgba(255, 210, 96, 0.85)');
        grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        c.refresh();
      }
    }
    if (!this.textures.exists('steam_puff')) {
      const c = this.textures.createCanvas('steam_puff', 48, 48);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(24, 24, 3, 24, 24, 22);
        grad.addColorStop(0, 'rgba(255, 250, 240, 0.92)');
        grad.addColorStop(0.6, 'rgba(235, 238, 255, 0.5)');
        grad.addColorStop(1, 'rgba(235, 238, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 48, 48);
        c.refresh();
      }
    }
  }

  private buildParallaxWorld(): void {
    const { width, height } = this.layout;

    this.skyTile = this.add
      .tileSprite(0, 0, width, height, 'sky_night')
      .setOrigin(0, 0)
      .setDepth(0);

    // Interactive sky hit zone: tapping sky launches fireworks!
    this.skyHitZone = this.add
      .zone(0, 0, width, height * 0.58)
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true })
      .setDepth(1);
    this.skyHitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.y < this.layout.topBarH) return;
      this.audio.unlock();
      this.launchFirework(pointer.x, pointer.y, true);
    });

    // Subtle twinkling stars in upper sky
    for (let i = 0; i < 28; i++) {
      const sx = Phaser.Math.Between(20, Math.max(40, width - 20));
      const sy = Phaser.Math.Between(36, Math.max(80, Math.round(height * 0.34)));
      const r = Phaser.Math.FloatBetween(1.1, 2.4);
      const dot = this.add.circle(sx, sy, r, 0xfff3c4, 0.85).setDepth(2);
      this.starsList.push({
        dot,
        phase: Math.random() * Math.PI * 2,
        speed: Phaser.Math.FloatBetween(1.5, 3.6),
      });
    }

    this.farTile = this.add
      .tileSprite(0, 0, width, height, 'far_festival')
      .setOrigin(0, 0)
      .setDepth(5);

    this.midTile = this.add
      .tileSprite(0, 0, width, height, 'mid_yatai')
      .setOrigin(0, 0)
      .setDepth(10);

    // Gentle midnight atmospheric glaze over yatai stalls so foreground train pops
    this.midShade = this.add
      .rectangle(0, 0, width, height, 0x0b102c, 0.28)
      .setOrigin(0, 0)
      .setDepth(11);

    // Wooden festival stage floor & iron railway track
    this.stageFloor = this.add.graphics().setDepth(15);
    this.trackGraphics = this.add.graphics().setDepth(16);
  }

  private buildHangingLanterns(): void {
    this.lanternWireGfx = this.add.graphics().setDepth(19);
    const count = 9;
    for (let i = 0; i < count; i++) {
      const key = i % 2 === 0 ? 'chochin_red' : 'chochin_white';
      const sprite = this.add
        .image(0, 0, key)
        .setOrigin(0.5, 0.08)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });

      const item: HangingLantern = {
        sprite,
        baseX: 0,
        baseY: 0,
        angle: 0,
        angVel: 0,
        phase: i * 0.75,
      };
      sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.audio.unlock();
        const dir = pointer.x >= item.baseX ? -1 : 1;
        item.angVel += dir * 0.16;
        this.audio.playLanternChime();
        vibratePulse(12);
        this.spawnMiniSparks(item.baseX, item.baseY + 26, 0xffd66b, 6);
      });
      this.lanterns.push(item);
    }
  }

  private buildTrainLayer(): void {
    this.trainContainer = this.add.container(0, 0).setDepth(30);
    this.locoSprite = this.add.image(0, 0, 'locomotive').setOrigin(0.5, 0.98);
    this.trainContainer.add(this.locoSprite);
    this.trainContainer.setVisible(false);
  }

  private buildTaikoDrum(): void {
    this.drumContainer = this.add.container(0, 0).setDepth(50);
    this.drumRippleGfx = this.add.graphics().setDepth(49);

    this.drumSprite = this.add.image(0, 0, 'taiko_drum').setOrigin(0.5, 0.5);
    this.bachiLeft = this.add
      .image(-65, -24, 'bachi_stick')
      .setOrigin(0.15, 0.85)
      .setFlipX(false);
    this.bachiRight = this.add
      .image(65, -24, 'bachi_stick')
      .setOrigin(0.85, 0.85)
      .setFlipX(true);

    this.drumPromptText = this.add
      .text(0, 0, 'ドン!\nTAP / SPACE', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#5a160c',
        align: 'center',
        stroke: '#fff7dd',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    this.drumContainer.add([
      this.drumSprite,
      this.drumPromptText,
      this.bachiLeft,
      this.bachiRight,
    ]);

    // Large generous hit zone (>= 110px)
    this.drumHitZone = this.add
      .zone(0, 0, 180, 180)
      .setDepth(52)
      .setInteractive({ useHandCursor: true });
    this.drumHitZone.on('pointerdown', () => {
      this.handleDrumHit();
    });

    // 4-Beat visual indicator dots to the left/right of the drum
    for (let i = 0; i < 4; i++) {
      const dot = this.add
        .circle(0, 0, 10, 0x3b2740, 0.9)
        .setStrokeStyle(2.5, 0xffd26a, 0.7)
        .setDepth(51);
      this.beatDots.push(dot);
    }
    this.beatLabelText = this.add
      .text(0, 0, 'BEAT', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#ffd984',
        stroke: '#120b24',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(51);

    this.setDrumVisible(false);
  }

  private buildBanner(): void {
    this.bannerContainer = this.add.container(0, 0).setDepth(60);
    this.bannerBg = this.add.graphics();
    this.bannerMainText = this.add
      .text(0, -10, '', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '26px',
        color: '#fff6d6',
        stroke: '#2b0d14',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.bannerSubText = this.add
      .text(0, 16, '', {
        fontFamily: 'VarelaRound, "Hiragino Maru Gothic ProN", sans-serif',
        fontSize: '16px',
        color: '#ffd670',
        stroke: '#1a0c24',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.bannerContainer.add([
      this.bannerBg,
      this.bannerMainText,
      this.bannerSubText,
    ]);
    this.bannerContainer.setVisible(false);
  }

  private buildTopHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(70);
    this.hudBg = this.add.graphics();

    this.roundText = this.add
      .text(0, 0, '1 / 10', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#fff3cc',
        stroke: '#220b12',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#ffd35c',
        stroke: '#220b12',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);

    this.hintBarText = this.add
      .text(0, 0, 'つながる音でドン！ / Tap on Consonant+Vowel', {
        fontFamily: 'VarelaRound, "Hiragino Maru Gothic ProN", sans-serif',
        fontSize: '15px',
        color: '#ffe9b8',
        stroke: '#160b24',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    // Big touch-friendly Listen button (hit area >= 64px)
    this.listenBtn = this.createHudButton('🔊 Listen', 0xd93829, () => {
      this.audio.unlock();
      this.speakCurrentPhrase();
    });

    // Music On/Off toggle (hit area >= 64px)
    this.musicBtn = this.createHudButton('🎵 ON', 0x264673, () => {
      this.audio.unlock();
      const on = this.audio.toggleMusic();
      this.gameState.musicOn = on;
      this.musicBtnLabel.setText(on ? '🎵 ON' : '🎵 OFF');
    });
    this.musicBtnLabel = this.musicBtn.getAt(1) as Phaser.GameObjects.Text;

    this.hudContainer.add([
      this.hudBg,
      this.roundText,
      this.scoreText,
      this.hintBarText,
      this.listenBtn,
      this.musicBtn,
    ]);
    this.hudContainer.setVisible(false);
  }

  private createHudButton(
    label: string,
    bgColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const w = 112;
    const h = 40;
    const bg = this.add.graphics();
    bg.fillStyle(bgColor, 0.95);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.lineStyle(2.5, 0xffd26a, 0.95);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '17px',
        color: '#fff8e7',
        stroke: '#240b0e',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    const hit = this.add
      .zone(0, 0, Math.max(w, 64), Math.max(h, 64))
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      this.tweens.add({
        targets: c,
        scaleX: 0.92,
        scaleY: 0.92,
        duration: 70,
        yoyo: true,
      });
      onClick();
    });

    c.add([bg, txt, hit]);
    return c;
  }

  private buildTitleOverlay(): void {
    this.titleOverlay?.destroy();
    const { width, height, isShortScreen } = this.layout;
    const c = this.add.container(width / 2, height * 0.275).setDepth(85);

    // Warm festival wooden plaque (no generic dark-slate web card)
    const panelW = Math.min(width - 40, isShortScreen ? 520 : 620);
    const panelH = Math.min(height * 0.46, isShortScreen ? 178 : 228);
    const bg = this.add.graphics();
    bg.fillStyle(0x1b1033, 0.84);
    bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
    bg.lineStyle(4, 0xffc857, 0.95);
    bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
    bg.lineStyle(2, 0xe84a33, 0.85);
    bg.strokeRoundedRect(-panelW / 2 + 7, -panelH / 2 + 7, panelW - 14, panelH - 14, 18);

    const titleSize = isShortScreen ? 34 : 50;
    const title = this.add
      .text(0, -panelH * 0.28, 'Taiko Festival Train', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: `${titleSize}px`,
        color: '#ffe27a',
        stroke: '#7c1712',
        strokeThickness: 8,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const subSize = isShortScreen ? 15 : 19;
    const subtitle = this.add
      .text(
        0,
        -panelH * 0.01,
        'Words that join, ride together!\nつながる音は、くっつけよう!',
        {
          fontFamily: 'VarelaRound, "Hiragino Maru Gothic ProN", sans-serif',
          fontSize: `${subSize}px`,
          color: '#fff6e0',
          stroke: '#1c0d29',
          strokeThickness: 4,
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5, 0.5);

    // Big tactile START button (min 64px height)
    const btnW = isShortScreen ? 230 : 270;
    const btnH = isShortScreen ? 64 : 70;
    const btnY = panelH * 0.29;
    const btnContainer = this.add.container(0, btnY);
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xd93829, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 22);
    btnBg.lineStyle(4, 0xffdb70, 1);
    btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 22);

    const btnText = this.add
      .text(0, 0, 'START  はじめる', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: isShortScreen ? '24px' : '28px',
        color: '#fff9e6',
        stroke: '#4a0d0a',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);

    const btnHit = this.add
      .zone(0, 0, btnW + 16, btnH + 16)
      .setInteractive({ useHandCursor: true });
    btnHit.on('pointerdown', () => {
      this.startGame();
    });
    btnHit.on('pointerover', () => {
      btnContainer.setScale(1.05);
    });
    btnHit.on('pointerout', () => {
      btnContainer.setScale(1.0);
    });

    btnContainer.add([btnBg, btnText, btnHit]);
    this.tweens.add({
      targets: btnContainer,
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    c.add([bg, title, subtitle, btnContainer]);
    this.titleOverlay = c;
  }

  private buildPreviewTrain(): void {
    this.previewTrain?.destroy();
    const { width, trackY, carDisplayH, locoDisplayH } = this.layout;
    const c = this.add.container(width * 0.62, trackY).setDepth(28);
    const locoScale = locoDisplayH / 512;
    const carScale = carDisplayH / 512;

    const words = ['Check', 'it', 'out!'];
    const spacing = carDisplayH * 0.62;
    for (let i = 0; i < words.length; i++) {
      const cx = -(words.length - i) * spacing - 35;
      const car = this.add
        .image(cx, 0, 'lantern_car')
        .setOrigin(0.5, 0.98)
        .setScale(carScale);
      const lbl = this.add
        .text(cx, -carDisplayH * 0.34, words[i], {
          fontFamily: 'LilitaOne, VarelaRound, sans-serif',
          fontSize: `${Math.round(carDisplayH * 0.2)}px`,
          color: '#2b100c',
        })
        .setOrigin(0.5, 0.5);
      c.add([car, lbl]);
    }
    const loco = this.add
      .image(30, 0, 'locomotive')
      .setOrigin(0.5, 0.98)
      .setScale(locoScale);
    c.add(loco);
    this.previewTrain = c;
  }

  private showTitleScreen(): void {
    this.gameState.screen = 'title';
    this.gameState.phase = 'idle';
    this.hudContainer.setVisible(false);
    this.setDrumVisible(false);
    this.trainContainer.setVisible(false);
    this.bannerContainer.setVisible(false);
    this.finaleOverlay?.destroy();
    this.finaleOverlay = undefined;
    this.paradeContainer?.destroy();
    this.paradeContainer = undefined;
    this.titleOverlay?.setVisible(true);
    this.buildPreviewTrain();
    this.targetScrollSpeed = 26;
  }

  public startGame(): void {
    this.audio.unlock();
    this.audio.playTaikoBoom(0.85);
    vibratePulse(30);

    this.titleOverlay?.setVisible(false);
    this.previewTrain?.destroy();
    this.previewTrain = undefined;
    this.finaleOverlay?.destroy();
    this.finaleOverlay = undefined;
    this.paradeContainer?.destroy();
    this.paradeContainer = undefined;

    this.gameState.screen = 'playing';
    this.gameState.round = 0;
    dealPhrases();
    this.gameState.totalRounds = PHRASES.length;
    this.gameState.score = 0;
    this.gameState.combo = 0;
    this.gameState.correctGaps = 0;
    this.gameState.totalGapsAttempted = 0;
    this.gameState.stars = 0;
    this.gameState.lives = 3;

    this.hudContainer.setVisible(true);
    this.setDrumVisible(true);
    this.trainContainer.setVisible(true);

    this.launchFirework(this.layout.width * 0.25, this.layout.height * 0.24, false);
    this.launchFirework(this.layout.width * 0.75, this.layout.height * 0.22, false);

    this.startNextRound();
  }

  private startNextRound(): void {
    this.gameState.round += 1;
    if (this.gameState.round > PHRASES.length) {
      this.startFinale();
      return;
    }

    const phrase = PHRASES[this.gameState.round - 1];
    this.currentPhraseEntry = phrase;
    this.gameState.currentPhrase = phrase.words.join(' ');
    this.gameState.currentPhraseId = phrase.id;
    this.gameState.bpm = 84 + (this.gameState.round - 1) * 3;
    this.gameState.activeGapIndex = 0;
    this.gameState.phase = 'entering';
    this.phaseTimer = 0;
    this.beatTimer = 0;
    this.beatCount = 0;
    this.gapResolvedThisMeasure = false;

    this.updateHudTexts();
    this.buildPhraseTrain(phrase);

    // Train enters smoothly from the left
    this.trainOffsetX = -this.layout.width * 0.72;
    this.trainTargetOffsetX = 0;
    this.trainContainer.x = this.layout.width / 2 + this.trainOffsetX;
    this.targetScrollSpeed = 115;

    this.showBanner(phrase.jpMeaning, '聞いてみよう！ Listen...', false);
  }

  private buildPhraseTrain(phrase: PhraseEntry): void {
    // Clear old cars and couplings
    for (const car of this.cars) {
      car.container.destroy();
    }
    for (const cp of this.couplings) {
      cp.hitZone.destroy();
      cp.ring.destroy();
      cp.glowBadge?.destroy();
    }
    this.cars = [];
    this.couplings = [];

    const { width, carDisplayH, locoDisplayH } = this.layout;
    const wordCount = phrase.words.length;

    // Fit locomotive + all word cars + comfortable couplings within 88% of viewport width
    const usableW = width * 0.86;
    const rawCarSpan = carDisplayH * 0.66;
    const rawGap = carDisplayH * 0.24;
    const rawLocoSpan = locoDisplayH * 0.85;
    const rawTotal = rawLocoSpan + wordCount * rawCarSpan + wordCount * rawGap;
    const fitScale = rawTotal > usableW ? usableW / rawTotal : 1;

    const effCarH = carDisplayH * fitScale;
    const effLocoH = locoDisplayH * fitScale;
    const carSpan = effCarH * 0.62;
    const gapSpan = Math.max(46, effCarH * 0.24);
    const stepX = carSpan + gapSpan;

    this.locoBaseScale = effLocoH / 512;
    this.locoSprite.setScale(this.locoBaseScale);

    // Compute positions relative to trainContainer center (locomotive at right front!)
    const totalCarsW = (wordCount - 1) * stepX + carSpan;
    const locoGap = effCarH * 0.34;
    const fullW = totalCarsW + locoGap + effLocoH * 0.68;
    const startX = -fullW / 2 + carSpan / 2;

    const wordFontSize = Math.round(
      Phaser.Math.Clamp(effCarH * 0.21, 16, 32)
    );

    for (let i = 0; i < wordCount; i++) {
      const cx = startX + i * stepX;
      const carC = this.add.container(cx, 0);
      const baseScale = effCarH / 512;
      const spr = this.add
        .image(0, 0, 'lantern_car')
        .setOrigin(0.5, 0.98)
        .setScale(baseScale);

      const lbl = this.add
        .text(0, -effCarH * 0.345, phrase.words[i], {
          fontFamily: 'LilitaOne, VarelaRound, sans-serif',
          fontSize: `${wordFontSize}px`,
          color: '#2b100c',
          stroke: '#fff7de',
          strokeThickness: 3,
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      // Shrink text slightly if a word is very long (e.g. "please")
      const maxLabelW = effCarH * 0.44;
      if (lbl.width > maxLabelW) {
        lbl.setScale(maxLabelW / lbl.width);
      }

      carC.add([spr, lbl]);
      this.trainContainer.add(carC);
      this.cars.push({
        container: carC,
        sprite: spr,
        label: lbl,
        word: phrase.words[i],
        baseX: cx,
        targetX: cx,
        baseScale,
      });
    }

    // Place locomotive at the right end pulling the word cars
    const lastCarX = startX + (wordCount - 1) * stepX;
    this.locoSprite.setPosition(lastCarX + carSpan * 0.5 + locoGap + effLocoH * 0.16, 0);
    this.trainContainer.bringToTop(this.locoSprite);

    // Create interactive couplings between each adjacent pair of cars
    for (let i = 0; i < wordCount - 1; i++) {
      const midX = (this.cars[i].baseX + this.cars[i + 1].baseX) / 2;
      const midY = -effCarH * 0.26;
      const ring = this.add.graphics();
      const hitZone = this.add
        .zone(midX, midY, Math.max(72, gapSpan + 28), Math.max(88, effCarH * 0.65))
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => {
        if (
          this.gameState.screen === 'playing' &&
          this.gameState.phase === 'deciding' &&
          this.gameState.activeGapIndex === i
        ) {
          this.handleDrumHit();
        }
      });

      this.trainContainer.add([ring, hitZone]);
      this.couplings.push({
        index: i,
        x: midX,
        y: midY,
        hitZone,
        ring,
        resolved: false,
        linked: false,
      });
    }
  }

  public handleDrumHit(): void {
    this.audio.unlock();
    if (this.gameState.screen === 'title') {
      this.startGame();
      return;
    }
    if (this.gameState.screen !== 'playing') return;

    // Tactile Taiko feedback EVERY time the drum is tapped!
    this.audio.playTaikoBoom(1.0);
    vibratePulse(35);
    this.animateTaikoStrike();

    if (this.gameState.phase !== 'deciding' || this.gapResolvedThisMeasure) {
      return;
    }

    // Player chose to LINK the active coupling!
    this.resolveActiveGap(true);
  }

  private animateTaikoStrike(): void {
    // Huge bouncy drum squash & rebound
    this.tweens.killTweensOf(this.drumSprite);
    const baseS = this.layout.drumSize / 512;
    this.drumSprite.setScale(baseS * 1.16, baseS * 0.9);
    this.tweens.add({
      targets: this.drumSprite,
      scaleX: baseS,
      scaleY: baseS,
      duration: 210,
      ease: 'Back.easeOut',
    });

    // Bachi drumstick swing animation (alternating left/right sticks)
    this.bachiAlternator = !this.bachiAlternator;
    const stick = this.bachiAlternator ? this.bachiLeft : this.bachiRight;
    const restAngle = this.bachiAlternator ? -22 : 22;
    const hitAngle = this.bachiAlternator ? 18 : -18;
    this.tweens.killTweensOf(stick);
    stick.setAngle(hitAngle);
    this.tweens.add({
      targets: stick,
      angle: restAngle,
      duration: 180,
      ease: 'Cubic.easeOut',
    });

    // Subtle camera shake
    this.cameras.main.shake(105, 0.0038);

    // Expanding golden ripple from drum
    const ripple = { r: this.layout.drumSize * 0.36, alpha: 0.9 };
    this.tweens.add({
      targets: ripple,
      r: this.layout.drumSize * 0.82,
      alpha: 0,
      duration: 320,
      ease: 'Quad.easeOut',
      onUpdate: () => {
        this.drumRippleGfx.clear();
        this.drumRippleGfx.lineStyle(5, 0xffd66b, ripple.alpha);
        this.drumRippleGfx.strokeCircle(
          this.layout.drumX,
          this.layout.drumY,
          ripple.r
        );
      },
      onComplete: () => {
        this.drumRippleGfx.clear();
      },
    });
  }

  private resolveActiveGap(playerLinked: boolean): void {
    if (!this.currentPhraseEntry) return;
    const idx = this.gameState.activeGapIndex;
    const gapData = this.currentPhraseEntry.gaps[idx];
    const cp = this.couplings[idx];
    if (!gapData || !cp || cp.resolved) return;

    this.gapResolvedThisMeasure = true;
    cp.resolved = true;
    this.gameState.totalGapsAttempted += 1;

    const isCorrect = playerLinked === gapData.links;

    if (isCorrect) {
      this.gameState.correctGaps += 1;
      this.gameState.combo += 1;
      const pts = 100 + Math.min(50, (this.gameState.combo - 1) * 10);
      this.gameState.score += pts;
      this.updateHudTexts();

      if (gapData.links) {
        // Satisfying SNAP + shared glowing lantern!
        this.snapCouplingTogether(idx, gapData.joinSound || '‿', true);
        this.audio.playLinkSnap();
        vibratePulse([25, 30, 40]);
        this.showFloatingScore(
          this.trainContainer.x + cp.x,
          this.trainContainer.y + cp.y - 34,
          `+${pts} LINK!`,
          '#ffe066'
        );
        this.showBanner(
          `つながった！ "${gapData.joinSound || '‿'}"`,
          gapData.hintJp || 'Great link!',
          false
        );
      } else {
        // Correctly kept apart!
        cp.linked = false;
        this.audio.playSeparateOk();
        this.spawnMiniSparks(
          this.trainContainer.x + cp.x,
          this.trainContainer.y + cp.y,
          0x9be7ff,
          10
        );
        this.showFloatingScore(
          this.trainContainer.x + cp.x,
          this.trainContainer.y + cp.y - 34,
          `+${pts} OK!`,
          '#9be7ff'
        );
        this.showBanner(
          'ナイス！ はなしてOK!',
          gapData.hintJp || 'Keep apart!',
          false
        );
      }

      this.gameState.phase = 'feedback';
      this.phaseTimer = 0.72;
    } else {
      // Gentle, encouraging mistake! Car wobbles, right answer glows, phrase spoken again
      this.gameState.combo = 0;
      this.audio.playGentleWobble();
      vibratePulse(18);
      this.wobbleCarPair(idx);

      if (gapData.links) {
        // Missed a link -> show the glowing right answer & gently snap them together
        this.snapCouplingTogether(idx, gapData.joinSound || '‿', false);
        this.showBanner(
          `ここは くっつくよ！ → "${gapData.joinSound || '‿'}"`,
          gapData.hintJp || 'Consonant + Vowel links!',
          false
        );
      } else {
        // Linked when shouldn't -> show gentle blue "keep apart" cue
        cp.linked = false;
        this.showBanner(
          'ここは はなれるよ！ (Keep apart)',
          gapData.hintJp || 'No link here!',
          false
        );
      }

      // Speak phrase again so the student hears the natural rhythm
      this.audio.speakPhrase(this.currentPhraseEntry.spokenText);
      this.gameState.phase = 'feedback';
      this.phaseTimer = 1.65;
    }
  }

  private snapCouplingTogether(
    gapIdx: number,
    joinSound: string,
    isCelebration: boolean
  ): void {
    const cp = this.couplings[gapIdx];
    if (!cp) return;
    cp.linked = true;

    // Pull cars on the right side closer to close the gap visually!
    const pullDist = Math.max(16, this.layout.carDisplayH * 0.12);
    for (let i = 0; i <= gapIdx; i++) {
      this.cars[i].targetX += pullDist * 0.45;
    }
    for (let i = gapIdx + 1; i < this.cars.length; i++) {
      this.cars[i].targetX -= pullDist * 0.55;
    }
    // Pull locomotive slightly left too
    this.tweens.add({
      targets: this.locoSprite,
      x: this.locoSprite.x - pullDist * 0.55,
      duration: 240,
      ease: 'Back.easeOut',
    });

    for (const car of this.cars) {
      this.tweens.add({
        targets: car.container,
        x: car.targetX,
        duration: 240,
        ease: 'Back.easeOut',
      });
    }

    // Recompute coupling center after pull
    const newMidX = (this.cars[gapIdx].targetX + this.cars[gapIdx + 1].targetX) / 2;
    cp.x = newMidX;

    // Spawn shared glowing mini-lantern badge showing the joined sound (e.g. "ki")
    cp.glowBadge?.destroy();
    const badge = this.add.container(newMidX, cp.y - 8);
    const halo = this.add
      .image(0, 0, 'soft_glow')
      .setScale(1.45)
      .setTint(0xffb830)
      .setAlpha(0.85);
    const pill = this.add.graphics();
    pill.fillStyle(0xe83f25, 1);
    pill.fillRoundedRect(-26, -18, 52, 36, 15);
    pill.lineStyle(3, 0xffe478, 1);
    pill.strokeRoundedRect(-26, -18, 52, 36, 15);

    const soundTxt = this.add
      .text(0, 0, joinSound, {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#fff9df',
        stroke: '#521108',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    badge.add([halo, pill, soundTxt]);
    badge.setScale(0.2);
    this.trainContainer.add(badge);
    this.trainContainer.bringToTop(badge);
    cp.glowBadge = badge;

    this.tweens.add({
      targets: badge,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 260,
      ease: 'Back.easeOut',
    });

    // Golden sparks at the coupling!
    this.spawnMiniSparks(
      this.trainContainer.x + newMidX,
      this.trainContainer.y + cp.y,
      isCelebration ? 0xffd95c : 0xffaa44,
      isCelebration ? 18 : 10
    );
  }

  private wobbleCarPair(gapIdx: number): void {
    const targets = [this.cars[gapIdx]?.container, this.cars[gapIdx + 1]?.container].filter(
      Boolean
    );
    for (const t of targets) {
      this.tweens.add({
        targets: t,
        angle: { from: -6, to: 6 },
        duration: 75,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          t.setAngle(0);
        },
      });
    }
  }

  private advanceAfterFeedback(): void {
    if (!this.currentPhraseEntry) return;
    if (this.gameState.activeGapIndex + 1 < this.currentPhraseEntry.gaps.length) {
      this.gameState.activeGapIndex += 1;
      this.gameState.phase = 'deciding';
      this.beatTimer = 0;
      this.beatCount = 0;
      this.gapResolvedThisMeasure = false;
      this.showBanner(
        this.currentPhraseEntry.jpMeaning,
        'つぎの つなぎ目！ Next gap!',
        false
      );
    } else {
      this.startPhraseCelebration();
    }
  }

  private startPhraseCelebration(): void {
    if (!this.currentPhraseEntry) return;
    this.gameState.phase = 'celebrating';
    this.phaseTimer = 2.65;
    this.targetScrollSpeed = 240;

    // Build highlighted linked preview text
    const phrase = this.currentPhraseEntry;
    const joinedParts: string[] = [];
    for (let i = 0; i < phrase.words.length; i++) {
      joinedParts.push(phrase.words[i]);
      if (i < phrase.gaps.length) {
        joinedParts.push(phrase.gaps[i].links ? ' ‿ ' : '   ');
      }
    }
    this.showBanner(
      joinedParts.join(''),
      `🔊 ${phrase.linkedPreview}  （${phrase.jpMeaning}）`,
      true
    );

    this.audio.playTrainWhistle();
    this.audio.speakPhrase(phrase.spokenText);

    // Burst celebratory fireworks!
    this.launchFirework(this.layout.width * 0.24, this.layout.height * 0.22, false);
    this.time.delayedCall(260, () => {
      if (this.gameState.screen === 'playing') {
        this.launchFirework(this.layout.width * 0.76, this.layout.height * 0.2, false);
      }
    });
    this.time.delayedCall(540, () => {
      if (this.gameState.screen === 'playing') {
        this.launchFirework(this.layout.width * 0.5, this.layout.height * 0.18, false);
      }
    });

    // Train speeds cheerfully off to the right!
    this.trainTargetOffsetX = this.layout.width * 0.95;
  }

  private startFinale(): void {
    this.gameState.screen = 'finale';
    this.gameState.phase = 'idle';
    this.trainContainer.setVisible(false);
    this.setDrumVisible(false);
    this.bannerContainer.setVisible(false);
    this.hudContainer.setVisible(false);
    this.targetScrollSpeed = 120;

    // Calculate star rating (1-3 stars)
    const ratio =
      this.gameState.totalGapsAttempted > 0
        ? this.gameState.correctGaps / this.gameState.totalGapsAttempted
        : 1;
    const stars = ratio >= 0.85 ? 3 : ratio >= 0.55 ? 2 : 1;
    this.gameState.stars = stars;

    this.audio.playTrainWhistle();
    this.buildFinaleParade();
    this.buildFinaleOverlay(stars);
  }

  private buildFinaleParade(): void {
    this.paradeContainer?.destroy();
    this.paradeCars = [];
    const { trackY, carDisplayH, locoDisplayH } = this.layout;
    const scaleMult = 0.85;
    const c = this.add.container(0, trackY).setDepth(30);

    const locoScale = (locoDisplayH * scaleMult) / 512;
    const carScale = (carDisplayH * scaleMult) / 512;
    const carSpan = carDisplayH * scaleMult * 0.72;

    let cursorX = this.layout.width + 140;
    const loco = this.add
      .image(cursorX, 0, 'locomotive')
      .setOrigin(0.5, 0.98)
      .setScale(locoScale);
    c.add(loco);
    cursorX -= carSpan * 1.18;

    for (const p of PHRASES) {
      const carC = this.add.container(cursorX, 0);
      const spr = this.add
        .image(0, 0, 'lantern_car')
        .setOrigin(0.5, 0.98)
        .setScale(carScale);
      const txt = this.add
        .text(0, -carDisplayH * scaleMult * 0.34, p.linkedPreview.replace(/\s*\/\s*/g, ' · '), {
          fontFamily: 'LilitaOne, VarelaRound, sans-serif',
          fontSize: `${Math.round(carDisplayH * 0.145)}px`,
          color: '#2b100c',
          stroke: '#fff7de',
          strokeThickness: 2,
          align: 'center',
        })
        .setOrigin(0.5, 0.5);
      // Learning Hub: one line per car, and each car is as wide as its phrase so the labels never overlap
      const span = Math.max(carSpan, txt.width + carDisplayH * 0.2);
      carC.x = cursorX - (span - carSpan) / 2;
      carC.add([spr, txt]);
      c.add(carC);
      this.paradeCars.push({ container: carC, width: span });
      cursorX -= span;
    }

    this.paradeContainer = c;
  }

  private buildFinaleOverlay(stars: number): void {
    this.finaleOverlay?.destroy();
    const { width, height, isShortScreen } = this.layout;
    const c = this.add.container(width / 2, height * 0.33).setDepth(86);

    const panelW = Math.min(width - 44, isShortScreen ? 520 : 600);
    const panelH = Math.min(height * 0.54, isShortScreen ? 210 : 258);
    const bg = this.add.graphics();
    bg.fillStyle(0x1b1033, 0.88);
    bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
    bg.lineStyle(4, 0xffd26a, 1);
    bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);

    const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const starsTxt = this.add
      .text(0, -panelH * 0.3, starStr, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isShortScreen ? '38px' : '48px',
        color: '#ffd94a',
        stroke: '#6e1d0f',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    const title = this.add
      .text(0, -panelH * 0.05, 'Matsuri Complete! まつり大成功!', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: isShortScreen ? '24px' : '30px',
        color: '#fff6d6',
        stroke: '#3a0d16',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);

    const stats = this.add
      .text(
        0,
        panelH * 0.13,
        `Score: ${this.gameState.score}   •   Correct: ${this.gameState.correctGaps} / ${this.gameState.totalGapsAttempted}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: isShortScreen ? '16px' : '19px',
          color: '#ffd685',
          stroke: '#160a24',
          strokeThickness: 3,
        }
      )
      .setOrigin(0.5, 0.5);

    const btnW = isShortScreen ? 220 : 250;
    const btnH = isShortScreen ? 56 : 64;
    const btnC = this.add.container(0, panelH * 0.35);
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xd93829, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);
    btnBg.lineStyle(3.5, 0xffdb70, 1);
    btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);

    const btnLabel = this.add
      .text(0, 0, 'Play Again  もういちど', {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: isShortScreen ? '20px' : '24px',
        color: '#fff9e6',
        stroke: '#4a0d0a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    const btnHit = this.add
      .zone(0, 0, btnW + 16, Math.max(btnH + 16, 64))
      .setInteractive({ useHandCursor: true });
    btnHit.on('pointerdown', () => {
      this.startGame();
    });
    btnC.add([btnBg, btnLabel, btnHit]);

    c.add([bg, starsTxt, title, stats, btnC]);
    this.finaleOverlay = c;
  }

  public speakCurrentPhrase(): void {
    if (this.currentPhraseEntry) {
      this.audio.speakPhrase(this.currentPhraseEntry.spokenText);
      // Gentle pulse on train cars when replaying speech
      for (const car of this.cars) {
        this.tweens.add({
          targets: car.container,
          scaleY: 1.07,
          scaleX: 0.95,
          duration: 120,
          yoyo: true,
        });
      }
    }
  }

  private showBanner(main: string, sub: string, isGold: boolean): void {
    this.bannerMainText.setText(main);
    this.bannerSubText.setText(sub);
    this.bannerMainText.setColor(isGold ? '#ffe46b' : '#fff6df');

    const padX = 28;
    const boxW = Math.max(
      240,
      Math.min(
        this.layout.width - 36,
        Math.max(this.bannerMainText.width, this.bannerSubText.width) + padX * 2
      )
    );
    const boxH = this.layout.isShortScreen ? 52 : 62;
    this.bannerBg.clear();
    this.bannerBg.fillStyle(isGold ? 0x45161a : 0x161233, 0.84);
    this.bannerBg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 18);
    this.bannerBg.lineStyle(2.5, isGold ? 0xffe066 : 0xffb85c, 0.92);
    this.bannerBg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 18);

    this.bannerMainText.setY(this.layout.isShortScreen ? -10 : -12);
    this.bannerSubText.setY(this.layout.isShortScreen ? 12 : 15);
    this.bannerContainer.setVisible(true);
  }

  private showFloatingScore(
    x: number,
    y: number,
    text: string,
    color: string
  ): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, VarelaRound, sans-serif',
        fontSize: '26px',
        color,
        stroke: '#240b12',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(80);
    this.tweens.add({
      targets: t,
      y: y - 48,
      alpha: 0,
      duration: 780,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  public launchFirework(x: number, y: number, playSound = true): void {
    if (playSound) {
      this.audio.playFireworkPop();
    }
    const palettes = [
      [0xffd859, 0xff6b4a, 0xfff4c2],
      [0xff69b4, 0xffd275, 0xffffff],
      [0x66e3ff, 0xffe066, 0xd4a6ff],
      [0xff5938, 0xffc83b, 0xfff2cc],
    ];
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 20;

    // Bright center flash
    const flash = this.add
      .image(x, y, 'soft_glow')
      .setScale(1.8)
      .setTint(palette[0])
      .setDepth(18);
    this.tweens.add({
      targets: flash,
      scale: 0.2,
      alpha: 0,
      duration: 280,
      onComplete: () => flash.destroy(),
    });

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.1, 0.1);
      const dist = Phaser.Math.FloatBetween(42, 108);
      const col = palette[i % palette.length];
      const spark = this.add
        .image(x, y, 'soft_glow')
        .setScale(Phaser.Math.FloatBetween(0.22, 0.38))
        .setTint(col)
        .setDepth(18);

      this.tweens.add({
        targets: spark,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist + 24,
        alpha: 0,
        scale: 0.05,
        duration: Phaser.Math.Between(560, 880),
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }
  }

  private spawnMiniSparks(
    x: number,
    y: number,
    color: number,
    count: number
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Phaser.Math.FloatBetween(24, 72);
      const sp = this.add
        .image(x, y, 'soft_glow')
        .setScale(Phaser.Math.FloatBetween(0.18, 0.32))
        .setTint(color)
        .setDepth(75);
      this.tweens.add({
        targets: sp,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist - 10,
        alpha: 0,
        scale: 0.04,
        duration: Phaser.Math.Between(360, 620),
        ease: 'Quad.easeOut',
        onComplete: () => sp.destroy(),
      });
    }
  }

  private spawnSteamPuff(worldX: number, worldY: number): void {
    const puff = this.add
      .image(worldX, worldY, 'steam_puff')
      .setScale(Phaser.Math.FloatBetween(0.28, 0.45))
      .setAlpha(0.78)
      .setDepth(29);
    this.tweens.add({
      targets: puff,
      x: worldX - Phaser.Math.FloatBetween(28, 64),
      y: worldY - Phaser.Math.FloatBetween(36, 72),
      scale: Phaser.Math.FloatBetween(0.95, 1.4),
      alpha: 0,
      duration: Phaser.Math.Between(750, 1100),
      ease: 'Sine.easeOut',
      onComplete: () => puff.destroy(),
    });
  }

  private setupKeyboard(): void {
    this.input.keyboard?.on('keydown-SPACE', (event: KeyboardEvent) => {
      event.preventDefault();
      this.handleDrumHit();
    });
    this.input.keyboard?.on('keydown-ENTER', (event: KeyboardEvent) => {
      event.preventDefault();
      this.audio.unlock();
      if (this.gameState.screen === 'title' || this.gameState.screen === 'finale') {
        this.startGame();
      } else if (this.gameState.screen === 'playing') {
        this.speakCurrentPhrase();
      }
    });
  }

  private setDrumVisible(visible: boolean): void {
    this.drumContainer.setVisible(visible);
    this.drumHitZone.setActive(visible).setVisible(visible);
    if (visible) {
      this.drumHitZone.setInteractive({ useHandCursor: true });
    } else {
      this.drumHitZone.disableInteractive();
    }
    this.beatLabelText.setVisible(visible);
    for (const d of this.beatDots) {
      d.setVisible(visible);
    }
  }

  private updateHudTexts(): void {
    this.roundText.setText(
      `Phrase ${Math.max(1, this.gameState.round)} / ${this.gameState.totalRounds}`
    );
    this.scoreText.setText(`Score ${this.gameState.score}`);
  }

  private applyLayout(): void {
    const L = this.layout;
    const { width, height, topBarH, safeMargin, trackY, drumX, drumY, drumSize } = L;

    // 1. Parallax TileSprites scaled cleanly to viewport height
    this.skyTile.setSize(width, height);
    const skyScale = height / 1024;
    this.skyTile.setTileScale(skyScale, skyScale);

    this.farTile.setSize(width, height);
    const farScale = (height * 0.78) / 1024;
    this.farTile.setPosition(0, height * 0.14);
    this.farTile.setTileScale(farScale, farScale);

    this.midTile.setSize(width, height * 0.68);
    const midScale = (height * 0.66) / 1024;
    this.midTile.setPosition(0, trackY - height * 0.56);
    this.midTile.setTileScale(midScale, midScale);

    this.midShade.setSize(width, height);
    this.skyHitZone.setSize(width, trackY - 30);

    // 2. Illustrated wooden matsuri taiko stage floor & kohaku festival bunting
    this.stageFloor.clear();
    this.stageFloor.fillStyle(0x28131d, 1);
    this.stageFloor.fillRect(0, trackY - 4, width, height - trackY + 8);

    const stageTop = trackY + 12;
    const stageH = Math.max(40, height - stageTop);
    const plankCount = 5;
    for (let i = 0; i < plankCount; i++) {
      const py = stageTop + (stageH * i) / plankCount;
      this.stageFloor.fillStyle(i % 2 === 0 ? 0x3b1d28 : 0x2a141d, 1);
      this.stageFloor.fillRect(0, py, width, stageH / plankCount + 1);
      this.stageFloor.lineStyle(2, 0x160910, 0.8);
      this.stageFloor.lineBetween(0, py, width, py);
    }

    // Traditional festival kohaku (red & white) striped bunting on far left & right apron
    const buntingW = Math.min(width * 0.17, 196);
    const stripeW = 24;
    const drawBunting = (startX: number, spanW: number) => {
      for (let x = 0; x < spanW; x += stripeW) {
        const isRed = Math.floor(x / stripeW) % 2 === 0;
        this.stageFloor.fillStyle(isRed ? 0xc42c28 : 0xf2e3c8, 0.42);
        this.stageFloor.fillRect(startX + x, stageTop + 6, Math.min(stripeW, spanW - x), stageH - 6);
      }
    };
    drawBunting(0, buntingW);
    drawBunting(width - buntingW, buntingW);

    // Warm golden lantern spotlight behind the huge Taiko drum
    this.stageFloor.fillStyle(0xffb84d, 0.22);
    this.stageFloor.fillEllipse(drumX, drumY + 6, drumSize * 2.5, stageH * 0.96);
    this.stageFloor.fillStyle(0xffdc80, 0.18);
    this.stageFloor.fillEllipse(drumX, drumY + 6, drumSize * 1.45, stageH * 0.72);

    // Gleaming gold-trimmed wooden stage rail border
    this.stageFloor.fillStyle(0x4d251b, 1);
    this.stageFloor.fillRect(0, stageTop, width, 6);
    this.stageFloor.lineStyle(2.5, 0xe8ae54, 0.88);
    this.stageFloor.lineBetween(0, stageTop + 6, width, stageTop + 6);

    this.drawTrack();

    // 3. Hanging chochin lanterns across upper street
    this.lanternWireGfx.clear();
    this.lanternWireGfx.lineStyle(2.5, 0x3a2438, 0.9);
    const lanternCount = this.lanterns.length;
    const lanternScale = Phaser.Math.Clamp(height * 0.00038, 0.15, 0.28);
    const wireStartY = L.lanternWireY;
    for (let i = 0; i < lanternCount; i++) {
      const t = (i + 0.5) / lanternCount;
      const lx = width * t;
      const sag = Math.sin(t * Math.PI) * Phaser.Math.Clamp(height * 0.045, 10, 28);
      const ly = wireStartY + sag;
      this.lanterns[i].baseX = lx;
      this.lanterns[i].baseY = ly;
      this.lanterns[i].sprite.setPosition(lx, ly).setScale(lanternScale);
      if (i > 0) {
        this.lanternWireGfx.lineBetween(
          this.lanterns[i - 1].baseX,
          this.lanterns[i - 1].baseY + 2,
          lx,
          ly + 2
        );
      } else {
        this.lanternWireGfx.lineBetween(0, wireStartY, lx, ly + 2);
      }
      if (i === lanternCount - 1) {
        this.lanternWireGfx.lineBetween(lx, ly + 2, width, wireStartY);
      }
    }

    // 4. Train Y position
    this.trainContainer.setPosition(width / 2 + this.trainOffsetX, trackY);
    if (this.previewTrain) {
      this.previewTrain.setY(trackY);
    }
    if (this.paradeContainer) {
      this.paradeContainer.setY(trackY);
    }

    // 5. Huge Taiko Drum below track (guaranteed zero overlap with train!)
    this.drumContainer.setPosition(drumX, drumY);
    const drumScale = drumSize / 512;
    this.drumSprite.setScale(drumScale);
    const bachiScale = drumScale * 1.05;
    this.bachiLeft
      .setPosition(-drumSize * 0.42, drumSize * 0.08)
      .setScale(bachiScale)
      .setAngle(-22);
    this.bachiRight
      .setPosition(drumSize * 0.42, drumSize * 0.08)
      .setScale(bachiScale)
      .setAngle(22);
    this.drumPromptText
      .setPosition(0, -drumSize * 0.02)
      .setFontSize(`${Math.round(Phaser.Math.Clamp(drumSize * 0.125, 13, 22))}px`);
    this.drumHitZone.setPosition(drumX, drumY).setSize(drumSize * 1.15, drumSize * 1.05);
    this.gameState.player = { x: drumX, y: drumY };

    // Beat dots flanking the drum
    const dotOffsetStart = drumSize * 0.72;
    const dotGap = Phaser.Math.Clamp(width * 0.036, 22, 34);
    for (let i = 0; i < 4; i++) {
      const side = i < 2 ? -1 : 1;
      const idxOnSide = i < 2 ? 1 - i : i - 2;
      const dx = drumX + side * (dotOffsetStart + idxOnSide * dotGap);
      this.beatDots[i].setPosition(dx, drumY + 4);
      this.beatDots[i].setRadius(L.isShortScreen ? 8 : 11);
    }
    this.beatLabelText.setPosition(drumX - dotOffsetStart - dotGap * 0.5, drumY - 18);

    // 6. Top HUD bar
    this.hudBg.clear();
    this.hudBg.fillStyle(0x130b26, 0.82);
    this.hudBg.fillRect(0, 0, width, topBarH);
    this.hudBg.lineStyle(2, 0xffc857, 0.75);
    this.hudBg.lineBetween(0, topBarH, width, topBarH);

    const hudY = topBarH / 2;
    this.roundText.setPosition(safeMargin, hudY).setFontSize(`${L.hudFontSize}px`);
    this.scoreText
      .setPosition(safeMargin + (L.isShortScreen ? 116 : 146), hudY)
      .setFontSize(`${L.hudFontSize}px`);

    this.hintBarText
      .setPosition(width * 0.5, hudY)
      .setVisible(width >= 880);

    this.musicBtn.setPosition(width - safeMargin - 56, hudY);
    this.listenBtn.setPosition(width - safeMargin - 178, hudY);

    // 7. Banner sits neatly below hanging lanterns and above the train
    const bannerY = Math.round(
      topBarH + (trackY - L.carDisplayH - topBarH) * 0.55
    );
    this.bannerContainer.setPosition(
      width / 2,
      Math.max(topBarH + 34, bannerY)
    );

    if (this.titleOverlay && this.titleOverlay.visible) {
      this.buildTitleOverlay();
    }
    if (this.finaleOverlay && this.gameState.screen === 'finale') {
      this.buildFinaleOverlay(this.gameState.stars || 3);
    }
  }

  private drawTrack(): void {
    const { width, trackY } = this.layout;
    this.trackGraphics.clear();
    // Wooden railway ties
    this.trackGraphics.fillStyle(0x4a2a1e, 1);
    for (let x = 0; x < width + 40; x += 28) {
      this.trackGraphics.fillRect(x, trackY - 2, 14, 12);
    }
    // Gleaming brass-steel rail
    this.trackGraphics.fillStyle(0xd9b37c, 1);
    this.trackGraphics.fillRect(0, trackY - 4, width, 5);
    this.trackGraphics.fillStyle(0x6b4530, 1);
    this.trackGraphics.fillRect(0, trackY + 1, width, 4);
  }

  public update(_time: number, deltaMs: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  /** Deterministic simulation step — also callable via window.game.sim(seconds) */
  public stepSimulation(dt: number): void {
    const nowSec = this.time.now / 1000;

    // Poll hardware gamepad (A button = Taiko drum)
    this.pollGamepad();

    // Smooth parallax scrolling
    this.scrollSpeed = Phaser.Math.Linear(this.scrollSpeed, this.targetScrollSpeed, dt * 3.5);
    this.skyTile.tilePositionX += this.scrollSpeed * 0.08 * dt;
    this.farTile.tilePositionX += this.scrollSpeed * 0.25 * dt;
    this.midTile.tilePositionX += this.scrollSpeed * 0.65 * dt;

    // Twinkle stars
    for (const s of this.starsList) {
      s.dot.setAlpha(0.45 + 0.5 * Math.sin(nowSec * s.speed + s.phase));
    }

    // Sway hanging chochin lanterns (damped pendulum physics + gentle summer breeze)
    for (const l of this.lanterns) {
      const breeze = Math.sin(nowSec * 1.4 + l.phase) * 0.055;
      const acc = -9.5 * (l.angle - breeze) - 2.6 * l.angVel;
      l.angVel += acc * dt;
      l.angle += l.angVel * dt;
      l.sprite.setRotation(l.angle);
    }

    // Preview train on Title screen
    if (this.gameState.screen === 'title' && this.previewTrain) {
      this.previewTrain.x += 75 * dt;
      if (this.previewTrain.x > this.layout.width + 380) {
        this.previewTrain.x = -260;
      }
      this.steamTimer += dt;
      if (this.steamTimer >= 0.34) {
        this.steamTimer = 0;
        this.spawnSteamPuff(
          this.previewTrain.x + 56,
          this.layout.trackY - this.layout.locoDisplayH * 0.56
        );
      }
      return;
    }

    // Finale parade & continuous fireworks
    if (this.gameState.screen === 'finale') {
      if (this.paradeContainer) {
        this.paradeContainer.x -= 115 * dt;
        const totalSpan = PHRASES.length * this.layout.carDisplayH * 0.8 + this.layout.width + 500;
        if (this.paradeContainer.x < -totalSpan) {
          this.paradeContainer.x = 120;
        }
      }
      this.finaleFireworkTimer += dt;
      if (this.finaleFireworkTimer >= 0.85) {
        this.finaleFireworkTimer = 0;
        this.launchFirework(
          Phaser.Math.Between(90, Math.max(120, this.layout.width - 90)),
          Phaser.Math.Between(55, Math.max(95, Math.round(this.layout.height * 0.34))),
          false
        );
      }
      return;
    }

    if (this.gameState.screen !== 'playing') return;

    // Smooth train X movement
    this.trainOffsetX = Phaser.Math.Linear(
      this.trainOffsetX,
      this.trainTargetOffsetX,
      Math.min(1, dt * 4.2)
    );
    this.trainContainer.x = this.layout.width / 2 + this.trainOffsetX;

    // Periodic steam puffs from the locomotive chimney
    this.steamTimer += dt;
    const steamInterval = this.gameState.phase === 'celebrating' ? 0.14 : 0.42;
    if (this.steamTimer >= steamInterval) {
      this.steamTimer = 0;
      const chimX =
        this.trainContainer.x +
        this.locoSprite.x +
        this.layout.locoDisplayH * 0.12;
      const chimY =
        this.layout.trackY - this.layout.locoDisplayH * 0.55;
      this.spawnSteamPuff(chimX, chimY);
    }

    // State machine for each round
    if (this.gameState.phase === 'entering') {
      this.phaseTimer += dt;
      if (this.phaseTimer >= 0.72) {
        this.gameState.phase = 'listening';
        this.phaseTimer = 0;
        this.targetScrollSpeed = 30;
        if (this.currentPhraseEntry) {
          this.audio.speakPhrase(this.currentPhraseEntry.spokenText);
        }
      }
    } else if (this.gameState.phase === 'listening') {
      this.phaseTimer += dt;
      if (this.phaseTimer >= 1.15) {
        this.gameState.phase = 'deciding';
        this.beatTimer = 0;
        this.beatCount = 0;
        this.gapResolvedThisMeasure = false;
        if (this.currentPhraseEntry) {
          this.showBanner(
            this.currentPhraseEntry.jpMeaning,
            'つながる音ならドン！ / Link? Tap Drum!',
            false
          );
        }
        this.onBeatPulse(0);
      }
    } else if (this.gameState.phase === 'deciding') {
      const secPerBeat = 60 / this.gameState.bpm;
      this.beatTimer += dt;

      if (this.beatTimer >= secPerBeat) {
        this.beatTimer -= secPerBeat;
        this.beatCount += 1;

        if (this.beatCount < 4) {
          this.onBeatPulse(this.beatCount);
        } else {
          // End of the 4-beat measure: player chose NOT to link (leave apart)
          if (!this.gapResolvedThisMeasure) {
            this.resolveActiveGap(false);
          }
        }
      }
      this.drawActiveCouplingGuide(nowSec);
    } else if (this.gameState.phase === 'feedback') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.advanceAfterFeedback();
      }
    } else if (this.gameState.phase === 'celebrating') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.startNextRound();
      }
    }
  }

  private onBeatPulse(beatIndex: number): void {
    this.audio.playBeatTick(beatIndex);

    // Update 4 beat indicator dots
    for (let i = 0; i < 4; i++) {
      const isLit = i <= beatIndex;
      const isLast = i === 3;
      this.beatDots[i].setFillStyle(
        isLit ? (isLast ? 0xff4d36 : 0xffd257) : 0x3b2740,
        isLit ? 1 : 0.85
      );
      if (i === beatIndex) {
        this.tweens.add({
          targets: this.beatDots[i],
          scale: 1.35,
          duration: 110,
          yoyo: true,
        });
      }
    }

    // Playful squash-and-stretch bounce on train cars + locomotive on every beat!
    for (const car of this.cars) {
      this.tweens.add({
        targets: car.container,
        scaleX: 1.045,
        scaleY: 0.94,
        duration: 95,
        yoyo: true,
        ease: 'Sine.easeOut',
      });
    }
    this.tweens.add({
      targets: this.locoSprite,
      scaleX: this.locoBaseScale * 1.04,
      scaleY: this.locoBaseScale * 0.95,
      duration: 95,
      yoyo: true,
    });
  }

  private drawActiveCouplingGuide(nowSec: number): void {
    const activeIdx = this.gameState.activeGapIndex;
    for (const cp of this.couplings) {
      cp.ring.clear();
      if (cp.resolved || cp.index !== activeIdx) continue;

      const pulse = 0.5 + 0.5 * Math.sin(nowSec * 9);
      const r = 22 + pulse * 8;
      cp.ring.lineStyle(4, 0xffd95c, 0.95);
      cp.ring.strokeCircle(cp.x, cp.y, r);
      cp.ring.fillStyle(0xffaa33, 0.22 + pulse * 0.15);
      cp.ring.fillCircle(cp.x, cp.y, r - 4);

      // Small golden arrow pointing down to the active coupling
      const arrowY = cp.y - r - 12 - pulse * 5;
      cp.ring.fillStyle(0xffe066, 0.95);
      cp.ring.fillTriangle(
        cp.x - 9,
        arrowY - 10,
        cp.x + 9,
        arrowY - 10,
        cp.x,
        arrowY + 2
      );
    }
  }

  private pollGamepad(): void {
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (!pad) return;
      const down = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);
      if (down && !this.gamepadWasDown) {
        this.handleDrumHit();
      }
      this.gamepadWasDown = down;
    } catch {
      // Ignore unavailable gamepad API
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }
}
