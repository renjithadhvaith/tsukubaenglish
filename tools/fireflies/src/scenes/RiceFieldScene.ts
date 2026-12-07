import Phaser from 'phaser';
import { SoundManager } from '../audio';
import { buildRoundDeck, TOTAL_ROUNDS } from '../data/wordPairs';
import { loadPrefs, savePrefs } from '../platform';
import type { GameScreen, GameStateSnapshot, LayoutMetrics, RoundSpec, WordOption } from '../types';
import { ChildKeeper } from '../visuals/ChildKeeper';
import { LivingWorldRenderer, type FireflyLightSource } from '../visuals/LivingWorldRenderer';
import { PooledVfx } from '../visuals/PooledVfx';

interface FrogActor {
  sprite: Phaser.GameObjects.Image;
  nx: number;
  ny: number;
  baseX: number;
  baseY: number;
  baseScale: number;
  facingLeft: boolean;
  jumping: boolean;
  bobPhase: number;
}

interface WordFireflyEntity {
  slot: 0 | 1;
  option: WordOption;
  isCorrect: boolean;
  container: Phaser.GameObjects.Container;
  outerBloom: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  coreGlow: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Sprite;
  plaqueBg: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Zone;
  anchorX: number;
  anchorY: number;
  phase: number;
  blinkPhase: number;
  freqX: number;
  freqY: number;
  ampX: number;
  ampY: number;
  grabbed: boolean;
  grabOffsetX: number;
  grabOffsetY: number;
  pointerDownX: number;
  pointerDownY: number;
  pointerDownTime: number;
  squash: number;
  squashVel: number;
  active: boolean;
  trailTimer: number;
}

interface JarOrb {
  dot: Phaser.GameObjects.Image;
  phase: number;
  radiusX: number;
  radiusY: number;
  speed: number;
}

interface FinaleSpirit {
  dot: Phaser.GameObjects.Image;
  core: Phaser.GameObjects.Image;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  heartAngle: number;
  swirlPhase: number;
  swirlAmp: number;
  age: number;
  arriveDuration: number;
  trailAccum: number;
}

export class RiceFieldScene extends Phaser.Scene {
  private soundMgr!: SoundManager;
  private layout!: LayoutMetrics;

  // Game progression state
  private screenState: GameScreen = 'title';
  private deck: RoundSpec[] = [];
  private roundIndex = 0; // 0-based during play
  private score = 0;
  private bestScore = 0;
  private roundLocked = false;
  private elapsedTime = 0;

  // Visual systems (layered living painting, pooled zero-alloc VFX, cute clay child)
  private world!: LivingWorldRenderer;
  private vfx!: PooledVfx;
  private keeper!: ChildKeeper;

  // Parallax & environment actors
  private parallaxTargetX = 0;
  private parallaxTargetY = 0;
  private frogs: FrogActor[] = [];
  private pointerX = 0;
  private pointerY = 0;
  private pointerSeen = false;

  // Pre-allocated firefly light source descriptors (zero per-frame allocations)
  private fireflyLightSources: FireflyLightSource[] = [
    { x: 0, y: 0, intensity: 1, active: false },
    { x: 0, y: 0, intensity: 1, active: false },
  ];

  // Interactive Glass Jar
  private jarContainer!: Phaser.GameObjects.Container;
  private jarGlow!: Phaser.GameObjects.Image;
  private jarSprite!: Phaser.GameObjects.Image;
  private jarHitZone!: Phaser.GameObjects.Zone;
  private jarOrbs: JarOrb[] = [];
  private jarDragging = false;
  private jarWobble = 0;
  private jarWobbleVel = 0;

  // Active word fireflies
  private wordFireflies: WordFireflyEntity[] = [];
  private activeGrabbedFirefly: WordFireflyEntity | null = null;
  private pendingRoundTimer: Phaser.Time.TimerEvent | null = null;

  // Finale spirits & constellation lines
  private finaleSpirits: FinaleSpirit[] = [];
  private constellationGfx!: Phaser.GameObjects.Graphics;
  private finaleTimer = 0;
  private finaleFireworkCooldown = 0;
  private finalePetalCooldown = 0;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private roundText!: Phaser.GameObjects.Text;
  private categoryText!: Phaser.GameObjects.Text;
  private jarCountText!: Phaser.GameObjects.Text;
  private listenBtnContainer!: Phaser.GameObjects.Container;
  private listenRing!: Phaser.GameObjects.Graphics;
  private listenBg!: Phaser.GameObjects.Graphics;
  private musicBtnContainer!: Phaser.GameObjects.Container;
  private musicBtnLabel!: Phaser.GameObjects.Text;
  private speakingPulse = false;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private finaleOverlay!: Phaser.GameObjects.Container;

  // Input state
  private unsubscribeSpeak: (() => void) | null = null;
  private prevGamepadButtons: boolean[] = [];

  constructor() {
    super('RiceFieldScene');
  }

  create(): void {
    // Reset per-run state cleanly
    this.screenState = 'title';
    this.deck = [];
    this.roundIndex = 0;
    this.score = 0;
    this.roundLocked = false;
    this.elapsedTime = 0;
    this.wordFireflies = [];
    this.activeGrabbedFirefly = null;
    this.jarOrbs = [];
    this.finaleSpirits = [];
    this.frogs = [];
    this.jarDragging = false;
    this.jarWobble = 0;
    this.jarWobbleVel = 0;
    this.parallaxTargetX = 0;
    this.parallaxTargetY = 0;
    this.pointerSeen = false;
    this.speakingPulse = false;
    this.prevGamepadButtons = [];
    this.pendingRoundTimer = null;
    this.finaleTimer = 0;
    this.finaleFireworkCooldown = 0;
    this.finalePetalCooldown = 0;

    this.soundMgr = new SoundManager();
    this.unsubscribeSpeak = this.soundMgr.onSpeakingChange((speaking) => {
      this.speakingPulse = speaking;
    });

    // Hydrate saved preferences asynchronously without blocking boot
    void loadPrefs().then((prefs) => {
      this.bestScore = prefs.bestScore;
      this.soundMgr.setMusicEnabled(prefs.musicEnabled);
      this.updateMusicButtonVisual();
    });

    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    // Build layered living world, pooled VFX, frogs, clay child keeper, jar, HUD, overlays
    this.world = new LivingWorldRenderer(this);
    this.world.setSkyTargetProgress(0.12, true); // Warm late-sunset / magic-hour title screen
    this.vfx = new PooledVfx(this);
    this.buildFrogs();
    this.keeper = new ChildKeeper(this);
    this.buildGlassJar();
    this.constellationGfx = this.add.graphics().setDepth(29);
    this.buildTopHud();
    this.buildTitleOverlay();
    this.buildFinaleOverlay();
    this.bindInputs();

    this.hudContainer.setVisible(false);
    this.finaleOverlay.setVisible(false);
    this.titleOverlay.setVisible(true);

    this.applyLayout();

    this.scale.off('resize', this.handleResize, this);
    this.scale.on('resize', this.handleResize, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
      if (this.unsubscribeSpeak) {
        this.unsubscribeSpeak();
        this.unsubscribeSpeak = null;
      }
      this.soundMgr.destroy();
    });
  }

  private computeLayout(width: number, height: number): LayoutMetrics {
    const safeW = Math.max(320, width);
    const safeH = Math.max(260, height);
    const isShort = safeH < 460;
    const isNarrow = safeW < 760;
    const safePad = isShort ? 10 : 16;
    const topBarHeight = isShort ? 64 : 76;

    const jarScale = isShort
      ? Phaser.Math.Clamp(safeH / 980, 0.34, 0.48)
      : Phaser.Math.Clamp(safeH / 1150, 0.44, 0.62);

    const jarHeightPx = 256 * jarScale;
    const jarX = safeW * 0.5;
    const jarY = safeH - jarHeightPx * 0.52 - (isShort ? 8 : 14);

    // Strictly reserve space below top HUD bar and above the jar so fireflies never hide behind UI
    const playLeft = Math.max(safePad + 76, safeW * 0.11);
    const playRight = Math.min(safeW - safePad - 76, safeW * 0.89);
    const playTop = topBarHeight + (isShort ? 44 : 62);
    const playBottom = Math.max(playTop + 60, jarY - jarHeightPx * 0.58 - (isShort ? 46 : 64));
    const waterLineY = safeH * 0.44;

    return {
      width: safeW,
      height: safeH,
      isShort,
      isNarrow,
      safePad,
      topBarHeight,
      jarX,
      jarY,
      jarScale,
      playLeft,
      playRight,
      playTop,
      playBottom,
      waterLineY,
    };
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene || !this.scene.isActive()) return;
    this.layout = this.computeLayout(gameSize.width, gameSize.height);
    this.applyLayout();
  }

  private buildFrogs(): void {
    // Three adorable paddy tree frogs along the dikes
    const frogConfigs = [
      { nx: 0.16, ny: 0.72, facingLeft: false, scaleMul: 0.28 },
      { nx: 0.78, ny: 0.61, facingLeft: true, scaleMul: 0.24 },
      { nx: 0.30, ny: 0.55, facingLeft: false, scaleMul: 0.20 },
    ];
    for (const cfg of frogConfigs) {
      const sprite = this.add
        .image(0, 0, 'frog')
        .setOrigin(0.5, 0.85)
        .setDepth(6.2)
        .setFlipX(cfg.facingLeft);
      this.frogs.push({
        sprite,
        nx: cfg.nx,
        ny: cfg.ny,
        baseX: 0,
        baseY: 0,
        baseScale: cfg.scaleMul,
        facingLeft: cfg.facingLeft,
        jumping: false,
        bobPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  private buildGlassJar(): void {
    this.jarContainer = this.add.container(0, 0).setDepth(22);

    this.jarGlow = this.add
      .image(0, 12, 'glow_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.35)
      .setScale(1.15);

    this.jarSprite = this.add.image(0, 0, 'glass_jar').setOrigin(0.5, 0.5);

    this.jarHitZone = this.add
      .zone(0, 0, 180, 220)
      .setInteractive({ useHandCursor: true, draggable: true });

    this.jarContainer.add([this.jarGlow, this.jarSprite, this.jarHitZone]);

    this.jarHitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing') {
        this.wobbleJar(12);
        this.keeper.triggerNudge();
        this.soundMgr.playJarClink();
        return;
      }
      this.jarDragging = true;
      this.wobbleJar(10);
      this.keeper.triggerNudge();
      this.soundMgr.playJarClink();
      this.soundMgr.vibrate(12);
      this.jarContainer.setPosition(pointer.x, pointer.y);
    });
  }

  private buildTopHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(40);
    this.hudContainer.setScrollFactor(0, 0, true);

    // Round badge (left)
    const roundBg = this.add.graphics();
    roundBg.setName('roundBg');

    this.roundText = this.add
      .text(0, 0, '1 / 10', {
        fontFamily: 'VarelaWord, sans-serif',
        fontSize: '22px',
        color: '#FFF8E7',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    this.categoryText = this.add
      .text(0, 0, 'L/R', {
        fontFamily: 'VarelaWord, sans-serif',
        fontSize: '14px',
        color: '#FFE066',
      })
      .setOrigin(0, 0.5);

    // Jar catch count badge
    const jarBadgeBg = this.add.graphics();
    jarBadgeBg.setName('jarBadgeBg');

    const miniJar = this.add.image(0, 0, 'glass_jar').setName('miniJar').setOrigin(0.5, 0.5);
    this.jarCountText = this.add
      .text(0, 0, '0', {
        fontFamily: 'VarelaWord, sans-serif',
        fontSize: '22px',
        color: '#FFE066',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    // Listen replay button (minimum 64px touch target)
    this.listenBtnContainer = this.add.container(0, 0);
    this.listenRing = this.add.graphics();
    this.listenBg = this.add.graphics();
    const listenLabel = this.add
      .text(0, 0, '🔊 Listen', {
        fontFamily: 'VarelaWord, sans-serif',
        fontSize: '20px',
        color: '#FFF9EB',
      })
      .setOrigin(0.5, 0.5)
      .setName('listenLabel');
    const listenHit = this.add
      .zone(0, 0, 140, 64)
      .setInteractive({ useHandCursor: true })
      .setName('listenHit');

    listenHit.on('pointerdown', () => {
      this.soundMgr.unlock();
      this.replayCurrentWord();
      this.tweens.add({
        targets: this.listenBtnContainer,
        scaleX: 0.92,
        scaleY: 0.92,
        duration: 80,
        yoyo: true,
        ease: 'Sine.easeOut',
      });
    });

    this.listenBtnContainer.add([this.listenRing, this.listenBg, listenLabel, listenHit]);

    // Music toggle button (minimum 64x64 touch target)
    this.musicBtnContainer = this.add.container(0, 0);
    const musicBg = this.add.graphics().setName('musicBg');
    this.musicBtnLabel = this.add
      .text(0, 0, '♪', {
        fontFamily: 'VarelaWord, sans-serif',
        fontSize: '26px',
        color: '#FFF9EB',
      })
      .setOrigin(0.5, 0.5);
    const musicHit = this.add
      .zone(0, 0, 64, 64)
      .setInteractive({ useHandCursor: true })
      .setName('musicHit');

    musicHit.on('pointerdown', () => {
      this.soundMgr.unlock();
      const enabled = this.soundMgr.toggleMusic();
      this.updateMusicButtonVisual();
      savePrefs({ bestScore: this.bestScore, musicEnabled: enabled });
      this.soundMgr.playJarClink();
      this.tweens.add({
        targets: this.musicBtnContainer,
        scaleX: 0.9,
        scaleY: 0.9,
        duration: 80,
        yoyo: true,
      });
    });

    this.musicBtnContainer.add([musicBg, this.musicBtnLabel, musicHit]);

    this.hudContainer.add([
      roundBg,
      this.roundText,
      this.categoryText,
      jarBadgeBg,
      miniJar,
      this.jarCountText,
      this.listenBtnContainer,
      this.musicBtnContainer,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(50);

    const panel = this.add.graphics().setName('titlePanel');
    const titleGlow = this.add
      .image(0, -82, 'glow_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.35)
      .setScale(2.8, 1.1)
      .setName('titleGlow');

    const titleText = this.add
      .text(0, -88, 'Firefly Rice Fields', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '50px',
        color: '#FFF8DF',
        stroke: '#0B162C',
        strokeThickness: 6,
        shadow: { offsetX: 0, offsetY: 4, color: '#060D1C', blur: 12, fill: true },
      })
      .setOrigin(0.5, 0.5)
      .setName('titleText');

    const jpSub = this.add
      .text(0, -40, 'ホタルの棚田', {
        fontFamily: '"Hiragino Maru Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif',
        fontSize: '20px',
        color: '#F5D576',
        letterSpacing: 4,
      })
      .setOrigin(0.5, 0.5)
      .setName('jpSub');

    const instructionText = this.add
      .text(
        0,
        12,
        'Listen and catch the right firefly!\n聞いて、正しいホタルをつかまえよう!',
        {
          fontFamily: 'VarelaWord, "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif',
          fontSize: '19px',
          color: '#E6F2FF',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5, 0.5)
      .setName('instructionText');

    // Big golden Start button (256x68 — well over 64px)
    const startBtn = this.add.container(0, 96).setName('startBtn');
    const btnBg = this.add.graphics().setName('startBtnBg');
    this.drawGoldenButton(btnBg, 256, 68, false);

    const btnLabel = this.add
      .text(0, 0, 'Start  はじめる', {
        fontFamily: 'VarelaWord, "Hiragino Maru Gothic ProN", sans-serif',
        fontSize: '24px',
        color: '#171C2E',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const btnHit = this.add
      .zone(0, 0, 264, 74)
      .setInteractive({ useHandCursor: true })
      .setName('startHit');

    btnHit.on('pointerover', () => {
      this.drawGoldenButton(btnBg, 256, 68, true);
      startBtn.setScale(1.03);
    });
    btnHit.on('pointerout', () => {
      this.drawGoldenButton(btnBg, 256, 68, false);
      startBtn.setScale(1);
    });
    btnHit.on('pointerdown', () => {
      this.startGame();
    });

    startBtn.add([btnBg, btnLabel, btnHit]);

    this.titleOverlay.add([panel, titleGlow, titleText, jpSub, instructionText, startBtn]);
  }

  private buildFinaleOverlay(): void {
    this.finaleOverlay = this.add.container(0, 0).setDepth(55);

    const panel = this.add.graphics().setName('finalePanel');
    const starsText = this.add
      .text(0, -88, '★★★', {
        fontFamily: 'VarelaWord, sans-serif',
        fontSize: '48px',
        color: '#FFE066',
        stroke: '#3A2600',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setName('finaleStars');

    const scoreText = this.add
      .text(0, -28, '10 / 10 Fireflies!', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '36px',
        color: '#FFF8DF',
        stroke: '#0A1529',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setName('finaleScore');

    const praiseText = this.add
      .text(0, 20, 'Wonderful! すばらしい!', {
        fontFamily: 'VarelaWord, "Hiragino Maru Gothic ProN", sans-serif',
        fontSize: '20px',
        color: '#CBE8FF',
      })
      .setOrigin(0.5, 0.5)
      .setName('finalePraise');

    const againBtn = this.add.container(0, 92).setName('againBtn');
    const againBg = this.add.graphics();
    this.drawGoldenButton(againBg, 260, 68, false);

    const againLabel = this.add
      .text(0, 0, 'Play again  もういちど', {
        fontFamily: 'VarelaWord, "Hiragino Maru Gothic ProN", sans-serif',
        fontSize: '22px',
        color: '#171C2E',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const againHit = this.add
      .zone(0, 0, 268, 74)
      .setInteractive({ useHandCursor: true });

    againHit.on('pointerover', () => {
      this.drawGoldenButton(againBg, 260, 68, true);
      againBtn.setScale(1.03);
    });
    againHit.on('pointerout', () => {
      this.drawGoldenButton(againBg, 260, 68, false);
      againBtn.setScale(1);
    });
    againHit.on('pointerdown', () => {
      this.startGame();
    });

    againBtn.add([againBg, againLabel, againHit]);
    this.finaleOverlay.add([panel, starsText, scoreText, praiseText, againBtn]);
  }

  private drawGoldenButton(g: Phaser.GameObjects.Graphics, w: number, h: number, hover: boolean): void {
    g.clear();
    g.fillStyle(hover ? 0xffeb85 : 0xf7cf5c, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(3, 0xfff5c2, 0.95);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  }

  private applyLayout(): void {
    const { width, height, safePad, topBarHeight, jarX, jarY, jarScale, isShort } = this.layout;

    // Living world layered layout
    this.world.applyLayout(this.layout);

    // Frogs
    const frogRefScale = Math.min(width / 1280, height / 720);
    for (const f of this.frogs) {
      f.baseX = width * f.nx;
      f.baseY = height * f.ny;
      const sc = Phaser.Math.Clamp(f.baseScale * frogRefScale * 1.15, 0.16, 0.36);
      f.sprite.setScale(sc);
      if (!f.jumping) {
        f.sprite.setPosition(f.baseX, f.baseY);
      }
    }

    // Cute clay child keeper + glass jar
    this.keeper.applyLayout(this.layout);
    this.jarContainer.setScale(jarScale);
    if (!this.jarDragging) {
      this.jarContainer.setPosition(jarX, jarY);
    }

    // Top HUD layout (strictly preserved positions)
    const pillH = isShort ? 48 : 54;
    const centerY = safePad + pillH * 0.5;

    const roundBg = this.hudContainer.getByName('roundBg') as Phaser.GameObjects.Graphics;
    const roundW = isShort ? 132 : 154;
    roundBg.clear();
    roundBg.fillStyle(0x0b1730, 0.72);
    roundBg.fillRoundedRect(safePad, safePad, roundW, pillH, 16);
    roundBg.lineStyle(1.5, 0xf2cf66, 0.5);
    roundBg.strokeRoundedRect(safePad, safePad, roundW, pillH, 16);

    this.roundText.setFontSize(isShort ? '19px' : '22px').setPosition(safePad + 14, centerY);
    this.categoryText
      .setFontSize(isShort ? '13px' : '15px')
      .setPosition(safePad + (isShort ? 84 : 98), centerY);

    // Jar counter pill
    const jarPillX = safePad + roundW + 10;
    const jarPillW = isShort ? 84 : 94;
    const jarBadgeBg = this.hudContainer.getByName('jarBadgeBg') as Phaser.GameObjects.Graphics;
    jarBadgeBg.clear();
    jarBadgeBg.fillStyle(0x0b1730, 0.72);
    jarBadgeBg.fillRoundedRect(jarPillX, safePad, jarPillW, pillH, 16);
    jarBadgeBg.lineStyle(1.5, 0xf2cf66, 0.5);
    jarBadgeBg.strokeRoundedRect(jarPillX, safePad, jarPillW, pillH, 16);

    const miniJar = this.hudContainer.getByName('miniJar') as Phaser.GameObjects.Image;
    miniJar.setScale(isShort ? 0.13 : 0.15).setPosition(jarPillX + 24, centerY);
    this.jarCountText
      .setFontSize(isShort ? '20px' : '22px')
      .setPosition(jarPillX + 46, centerY);

    // Right side: Music button (64x64) + Listen button (≥128x64 touch target)
    const musicW = 64;
    const musicH = Math.max(54, Math.min(64, topBarHeight - safePad));
    const musicX = width - safePad - musicW * 0.5;
    const musicY = safePad + musicH * 0.5;
    this.musicBtnContainer.setPosition(musicX, musicY);
    const musicBg = this.musicBtnContainer.getByName('musicBg') as Phaser.GameObjects.Graphics;
    musicBg.clear();
    musicBg.fillStyle(0x0b1730, 0.76);
    musicBg.fillRoundedRect(-musicW / 2, -musicH / 2, musicW, musicH, 16);
    musicBg.lineStyle(1.5, 0x89c4f4, 0.55);
    musicBg.strokeRoundedRect(-musicW / 2, -musicH / 2, musicW, musicH, 16);

    const listenW = isShort ? 128 : 144;
    const listenH = musicH;
    const listenX = musicX - musicW * 0.5 - 10 - listenW * 0.5;
    const listenY = musicY;
    this.listenBtnContainer.setPosition(listenX, listenY);
    this.listenBg.clear();
    this.listenBg.fillStyle(0x163254, 0.86);
    this.listenBg.fillRoundedRect(-listenW / 2, -listenH / 2, listenW, listenH, 18);
    this.listenBg.lineStyle(2, 0xffe066, 0.85);
    this.listenBg.strokeRoundedRect(-listenW / 2, -listenH / 2, listenW, listenH, 18);
    const listenLabel = this.listenBtnContainer.getByName('listenLabel') as Phaser.GameObjects.Text;
    listenLabel.setFontSize(isShort ? '18px' : '20px');

    // Title overlay framing
    const titleScale = Phaser.Math.Clamp(Math.min(width / 760, height / 460), 0.68, 1.05);
    this.titleOverlay.setPosition(width * 0.5, height * 0.48).setScale(titleScale);
    const titlePanel = this.titleOverlay.getByName('titlePanel') as Phaser.GameObjects.Graphics;
    titlePanel.clear();
    titlePanel.fillStyle(0x081327, 0.72);
    titlePanel.fillRoundedRect(-300, -148, 600, 308, 28);
    titlePanel.lineStyle(2, 0xf2cf66, 0.65);
    titlePanel.strokeRoundedRect(-300, -148, 600, 308, 28);

    // Finale overlay framing (positioned slightly lower so the glowing constellation heart shines above!)
    const finaleScale = Phaser.Math.Clamp(Math.min(width / 740, height / 460), 0.68, 1.02);
    this.finaleOverlay.setPosition(width * 0.5, height * 0.56).setScale(finaleScale);
    const finalePanel = this.finaleOverlay.getByName('finalePanel') as Phaser.GameObjects.Graphics;
    finalePanel.clear();
    finalePanel.fillStyle(0x081327, 0.78);
    finalePanel.fillRoundedRect(-270, -140, 540, 294, 28);
    finalePanel.lineStyle(2, 0xffe066, 0.75);
    finalePanel.strokeRoundedRect(-270, -140, 540, 294, 28);

    // Reposition active fireflies inside updated safe play zone
    this.reclampFirefliesToPlayZone();
  }

  private reclampFirefliesToPlayZone(): void {
    const { playLeft, playRight, playTop, playBottom } = this.layout;
    const midX = (playLeft + playRight) * 0.5;
    const midY = (playTop + playBottom) * 0.5;
    const halfSpanX = Math.max(40, (playRight - playLeft) * 0.25);

    for (const ff of this.wordFireflies) {
      if (!ff.active) continue;
      ff.anchorX = ff.slot === 0 ? midX - halfSpanX : midX + halfSpanX;
      ff.anchorY = midY;
      ff.ampX = Math.min(62, halfSpanX * 0.42);
      ff.ampY = Math.min(48, (playBottom - playTop) * 0.34);
    }
  }

  private bindInputs(): void {
    // Global pointer move: parallax + firefly drag + jar drag + wind/finger rice sway
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      this.pointerSeen = true;

      const nx = (pointer.x / Math.max(1, this.layout.width) - 0.5) * 2;
      const ny = (pointer.y / Math.max(1, this.layout.height) - 0.5) * 2;
      this.parallaxTargetX = -nx * 16;
      this.parallaxTargetY = -ny * 8;

      if (pointer.isDown) {
        const nudged = this.world.nudgeRiceNear(pointer.x, pointer.y);
        if (nudged && Math.random() < 0.35) {
          this.vfx.spawnTrailMote(pointer.x + Phaser.Math.Between(-12, 12), pointer.y - 8, 0.32);
        }
      }

      if (this.jarDragging) {
        this.jarContainer.setPosition(pointer.x, pointer.y);
        this.checkJarScoopCollision();
      }
    });

    // Background tactile touch (water ripples + frog jump + rice sway)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      this.pointerSeen = true;

      if (currentlyOver.length > 0) return;

      this.soundMgr.unlock();

      // Check rice touch near bottom banks
      const touchedRice = this.world.nudgeRiceNear(pointer.x, pointer.y);
      if (touchedRice) {
        this.soundMgr.playRiceRustle();
        this.vfx.spawnTrailMote(pointer.x, pointer.y - 10, 0.38);
      }

      // Check water touch
      if (pointer.y >= this.layout.waterLineY) {
        this.vfx.spawnWaterRipple(pointer.x, pointer.y, 2);
        this.soundMgr.playWaterPlop();
        this.soundMgr.vibrate(10);
        this.jumpNearestFrog(pointer.x, pointer.y);
      } else if (!touchedRice) {
        // Gentle night sparkle tap in the sky
        this.vfx.spawnSparkBurst(pointer.x, pointer.y, 5, 0xfff0b0, 0.7);
      }
    });

    // Global pointer up: release grabbed firefly or dragged jar
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.jarDragging) {
        this.jarDragging = false;
        this.checkJarScoopCollision();
        this.tweens.add({
          targets: this.jarContainer,
          x: this.layout.jarX,
          y: this.layout.jarY,
          duration: 320,
          ease: 'Back.easeOut',
        });
      }

      if (this.activeGrabbedFirefly) {
        const ff = this.activeGrabbedFirefly;
        this.activeGrabbedFirefly = null;
        ff.grabbed = false;

        if (this.screenState === 'playing' && !this.roundLocked && ff.active) {
          const distToJar = Phaser.Math.Distance.Between(
            ff.container.x,
            ff.container.y,
            this.jarContainer.x,
            this.jarContainer.y
          );
          const dragDist = Phaser.Math.Distance.Between(
            ff.pointerDownX,
            ff.pointerDownY,
            pointer.x,
            pointer.y
          );
          const elapsed = this.time.now - ff.pointerDownTime;

          // Catch on direct tap/click OR dragging toward the jar OR deliberate grab-and-release
          if (elapsed < 450 || dragDist < 36 || distToJar < 150 || dragDist >= 36) {
            this.attemptCatchFirefly(ff);
          }
        }
      }
    });

    // Keyboard controls: 1 / ArrowLeft, 2 / ArrowRight, Space (replay/start), Enter (start)
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screenState === 'title' || this.screenState === 'gameover') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          ev.preventDefault();
          this.startGame();
        }
        return;
      }

      if (this.screenState === 'playing') {
        if (ev.code === 'Space') {
          ev.preventDefault();
          this.replayCurrentWord();
        } else if (ev.code === 'Digit1' || ev.code === 'ArrowLeft') {
          ev.preventDefault();
          this.pickFireflyBySide('left');
        } else if (ev.code === 'Digit2' || ev.code === 'ArrowRight') {
          ev.preventDefault();
          this.pickFireflyBySide('right');
        }
      }
    });
  }

  public startGame(): void {
    this.soundMgr.unlock();
    this.soundMgr.playJarClink();
    this.soundMgr.vibrate(15);

    if (this.pendingRoundTimer) {
      this.pendingRoundTimer.remove(false);
      this.pendingRoundTimer = null;
    }

    this.clearWordFireflies();
    this.clearFinaleSpirits();
    this.clearJarOrbs();
    this.constellationGfx.clear();

    this.deck = buildRoundDeck(TOTAL_ROUNDS);
    this.roundIndex = 0;
    this.score = 0;
    this.roundLocked = false;
    this.screenState = 'playing';

    // Round 1 begins at warm late sunset (0.0) and smoothly journeys to deep starry night (1.0)
    this.world.setSkyTargetProgress(0.0, false);
    this.world.setJarGlowStrength(0.32);

    this.titleOverlay.setVisible(false);
    this.finaleOverlay.setVisible(false);
    this.hudContainer.setVisible(true);
    this.jarContainer.setVisible(true);
    this.keeper.setVisible(true);
    this.jarGlow.setAlpha(0.34).setScale(1.15);

    this.updateHudCounters();
    this.startCurrentRound();
  }

  public replayCurrentWord(): void {
    if (this.screenState !== 'playing') return;
    const spec = this.deck[this.roundIndex];
    if (!spec) return;
    this.soundMgr.speakWord(spec.targetWord);
    this.soundMgr.vibrate(10);
  }

  public getStateSnapshot(): GameStateSnapshot {
    const spec = this.screenState === 'playing' ? this.deck[this.roundIndex] : null;
    return {
      screen: this.screenState,
      round: this.screenState === 'playing' ? this.roundIndex + 1 : this.screenState === 'gameover' ? TOTAL_ROUNDS : 0,
      totalRounds: TOTAL_ROUNDS,
      score: this.score,
      currentWord: spec ? spec.targetWord : '',
      currentCategory: spec ? spec.pair.category : '',
      currentPair: spec ? [spec.displayLeft.word, spec.displayRight.word] : null,
      lives: 1,
      musicEnabled: this.soundMgr.isMusicEnabled(),
      player: {
        jarX: Math.round(this.jarContainer?.x ?? 0),
        jarY: Math.round(this.jarContainer?.y ?? 0),
      },
    };
  }

  private updateHudCounters(): void {
    const displayRound = Math.min(TOTAL_ROUNDS, this.roundIndex + 1);
    this.roundText.setText(`${displayRound} / ${TOTAL_ROUNDS}`);
    const spec = this.deck[this.roundIndex];
    this.categoryText.setText(spec ? spec.pair.category : '');
    this.jarCountText.setText(`${this.score}`);
  }

  private updateMusicButtonVisual(): void {
    if (!this.musicBtnLabel) return;
    const on = this.soundMgr.isMusicEnabled();
    this.musicBtnLabel.setText(on ? '♪' : '♪×');
    this.musicBtnLabel.setColor(on ? '#FFE066' : '#7E93B0');
  }

  private startCurrentRound(): void {
    this.clearWordFireflies();
    this.roundLocked = false;

    const spec = this.deck[this.roundIndex];
    if (!spec) {
      this.enterFinale();
      return;
    }

    // Smoothly advance the sky from late sunset (0.0) -> blue twilight (0.45) -> deep starry night (1.0)
    const skyT = this.roundIndex / Math.max(1, TOTAL_ROUNDS - 1);
    this.world.setSkyTargetProgress(skyT, false);

    this.updateHudCounters();

    const { playLeft, playRight, playTop, playBottom } = this.layout;
    const midX = (playLeft + playRight) * 0.5;
    const midY = (playTop + playBottom) * 0.5;
    const halfSpanX = Math.max(44, (playRight - playLeft) * 0.25);

    // Faster drift in later rounds (gentle progression from 1.0x to 1.85x)
    const speedFactor = 1 + skyT * 0.85;

    const leftFf = this.createWordFirefly(
      0,
      spec.displayLeft,
      spec.correctSlot === 0,
      midX - halfSpanX,
      midY,
      speedFactor
    );
    const rightFf = this.createWordFirefly(
      1,
      spec.displayRight,
      spec.correctSlot === 1,
      midX + halfSpanX,
      midY,
      speedFactor
    );

    this.wordFireflies = [leftFf, rightFf];

    // Speak the target word clearly after a brief natural beat
    this.time.delayedCall(260, () => {
      if (this.screenState === 'playing' && !this.roundLocked) {
        this.soundMgr.speakWord(spec.targetWord);
      }
    });
  }

  private createWordFirefly(
    slot: 0 | 1,
    option: WordOption,
    isCorrect: boolean,
    anchorX: number,
    anchorY: number,
    speedFactor: number
  ): WordFireflyEntity {
    const { isShort, playRight, playLeft, playBottom, playTop } = this.layout;
    const container = this.add.container(anchorX, anchorY).setDepth(20);
    container.setAlpha(0);
    container.setScale(0.6);

    // Wide atmospheric additive bloom halo
    const outerBloom = this.add
      .image(0, -16, 'glow_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffcf5c)
      .setScale(isShort ? 1.85 : 2.25)
      .setAlpha(0.36);

    // Inner warm firefly glow
    const glow = this.add
      .image(0, -16, 'glow_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffe988)
      .setScale(isShort ? 1.2 : 1.48)
      .setAlpha(0.78);

    // Hot luminous bioluminescent core
    const coreGlow = this.add
      .image(0, -12, 'sparkle_dot')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xfffff0)
      .setScale(isShort ? 0.95 : 1.15)
      .setAlpha(0.92);

    const halo = this.add.graphics();

    const sprite = this.add
      .sprite(0, -18, 'firefly_flutter', 0)
      .setOrigin(0.5, 0.5)
      .setScale(isShort ? 0.34 : 0.42);
    sprite.play('firefly_hover');

    // Build word plaque with softly highlighted tricky letters
    const plaqueY = isShort ? 36 : 46;
    const fontSize = isShort ? 28 : 34;
    const { word, highlightStart, highlightEnd } = option;
    const prefixStr = word.slice(0, highlightStart);
    const highStr = word.slice(highlightStart, highlightEnd);
    const suffixStr = word.slice(highlightEnd);

    const baseStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaWord, sans-serif',
      fontSize: `${fontSize}px`,
      color: '#F8FAFC',
      fontStyle: 'bold',
    };
    const highStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaWord, sans-serif',
      fontSize: `${fontSize}px`,
      color: '#FFE066',
      fontStyle: 'bold',
      stroke: '#5C3B00',
      strokeThickness: 3,
    };

    const tPre = this.add.text(0, plaqueY, prefixStr, baseStyle).setOrigin(0, 0.5);
    const tHigh = this.add.text(0, plaqueY, highStr, highStyle).setOrigin(0, 0.5);
    const tSuf = this.add.text(0, plaqueY, suffixStr, baseStyle).setOrigin(0, 0.5);

    const totalTextW = tPre.width + tHigh.width + tSuf.width;
    let curX = -totalTextW * 0.5;
    tPre.setX(curX);
    curX += tPre.width;
    tHigh.setX(curX);
    curX += tHigh.width;
    tSuf.setX(curX);

    const plaqueW = Math.max(118, totalTextW + 38);
    const plaqueH = isShort ? 44 : 52;
    const plaqueBg = this.add.graphics();
    plaqueBg.fillStyle(0x0b1830, 0.82);
    plaqueBg.fillRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, plaqueH / 2);
    plaqueBg.lineStyle(2, 0xf5d576, 0.72);
    plaqueBg.strokeRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, plaqueH / 2);

    // Soft highlight underline under the tricky letters
    plaqueBg.fillStyle(0xffe066, 0.22);
    plaqueBg.fillRoundedRect(
      tHigh.x - 3,
      plaqueY - plaqueH * 0.34,
      tHigh.width + 6,
      plaqueH * 0.68,
      8
    );

    // Generous touch target (well over 64px)
    const hitW = Math.max(148, plaqueW + 24);
    const hitH = isShort ? 124 : 148;
    const hitZone = this.add
      .zone(0, 12, hitW, hitH)
      .setInteractive({ useHandCursor: true });

    container.add([outerBloom, glow, halo, sprite, coreGlow, plaqueBg, tPre, tHigh, tSuf, hitZone]);

    const halfSpanX = Math.max(40, (playRight - playLeft) * 0.25);
    const entity: WordFireflyEntity = {
      slot,
      option,
      isCorrect,
      container,
      outerBloom,
      glow,
      coreGlow,
      halo,
      sprite,
      plaqueBg,
      hitZone,
      anchorX,
      anchorY,
      phase: slot === 0 ? 0.4 : 2.9,
      blinkPhase: slot === 0 ? 0 : 1.7,
      freqX: (0.75 + Math.random() * 0.25) * speedFactor,
      freqY: (1.05 + Math.random() * 0.3) * speedFactor,
      ampX: Math.min(62, halfSpanX * 0.42),
      ampY: Math.min(48, (playBottom - playTop) * 0.34),
      grabbed: false,
      grabOffsetX: 0,
      grabOffsetY: 0,
      pointerDownX: 0,
      pointerDownY: 0,
      pointerDownTime: 0,
      squash: 0,
      squashVel: 0,
      active: true,
      trailTimer: 0,
    };

    hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.roundLocked || !entity.active) return;
      this.soundMgr.unlock();
      entity.grabbed = true;
      entity.grabOffsetX = container.x - pointer.x;
      entity.grabOffsetY = container.y - pointer.y;
      entity.pointerDownX = pointer.x;
      entity.pointerDownY = pointer.y;
      entity.pointerDownTime = this.time.now;
      entity.squashVel = 7.5;
      this.activeGrabbedFirefly = entity;
      this.soundMgr.vibrate(10);
      this.vfx.spawnSparkBurst(container.x, container.y - 10, 6, 0xffe985, 0.75);
    });

    // Gentle entrance pop
    this.tweens.add({
      targets: container,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 380,
      ease: 'Back.easeOut',
    });

    return entity;
  }

  private pickFireflyBySide(side: 'left' | 'right'): void {
    if (this.roundLocked || this.wordFireflies.length === 0) return;
    const active = this.wordFireflies.filter((f) => f.active);
    if (active.length === 0) return;
    active.sort((a, b) => a.container.x - b.container.x);
    const chosen = side === 'left' ? active[0] : active[active.length - 1];
    this.attemptCatchFirefly(chosen);
  }

  private checkJarScoopCollision(): void {
    if (this.roundLocked || this.screenState !== 'playing') return;
    for (const ff of this.wordFireflies) {
      if (!ff.active) continue;
      const dist = Phaser.Math.Distance.Between(
        this.jarContainer.x,
        this.jarContainer.y,
        ff.container.x,
        ff.container.y
      );
      if (dist < 105) {
        this.jarDragging = false;
        this.tweens.add({
          targets: this.jarContainer,
          x: this.layout.jarX,
          y: this.layout.jarY,
          duration: 300,
          ease: 'Back.easeOut',
        });
        this.attemptCatchFirefly(ff);
        return;
      }
    }
  }

  private attemptCatchFirefly(chosen: WordFireflyEntity): void {
    if (this.roundLocked || !chosen.active) return;
    this.roundLocked = true;
    chosen.grabbed = false;
    chosen.active = false;
    this.activeGrabbedFirefly = null;

    const other = this.wordFireflies.find((f) => f !== chosen) ?? null;

    if (chosen.isCorrect) {
      this.handleCorrectCatch(chosen, other);
    } else {
      this.handleWrongCatch(chosen, other);
    }
  }

  private handleCorrectCatch(chosen: WordFireflyEntity, other: WordFireflyEntity | null): void {
    this.score += 1;
    this.updateHudCounters();
    this.soundMgr.playCorrectChime();
    this.soundMgr.vibrate([22, 28, 42]);

    // Immediate burst of sparks at catch location!
    const startX = chosen.container.x;
    const startY = chosen.container.y;
    this.vfx.spawnSparkBurst(startX, startY - 10, 14, 0xffe97d, 1.15);

    // Fade out the other firefly peacefully
    if (other) {
      other.active = false;
      this.tweens.add({
        targets: other.container,
        alpha: 0,
        y: other.container.y - 35,
        duration: 420,
        ease: 'Sine.easeOut',
      });
    }

    // Swirl the caught firefly in a luminous spiral into the glass jar!
    const targetX = this.layout.jarX;
    const targetY = this.layout.jarY - 12;
    const ctrlX = (startX + targetX) * 0.5 + (startX < targetX ? -105 : 105);
    const ctrlY = Math.min(startY, targetY) - 75;

    const progress = { t: 0 };
    let lastTrail = 0;

    this.tweens.add({
      targets: progress,
      t: 1,
      duration: 620,
      ease: 'Cubic.easeInOut',
      onUpdate: () => {
        const t = progress.t;
        const inv = 1 - t;
        const bx = inv * inv * startX + 2 * inv * t * ctrlX + t * t * targetX;
        const by = inv * inv * startY + 2 * inv * t * ctrlY + t * t * targetY;
        // Add tightening spiral ribbon around the flight path
        const spiralRad = Math.sin(t * Math.PI) * 34 * (1 - t * 0.5);
        const spiralAngle = t * Math.PI * 4.5;
        const x = bx + Math.cos(spiralAngle) * spiralRad;
        const y = by + Math.sin(spiralAngle) * spiralRad * 0.65;

        chosen.container.setPosition(x, y);
        chosen.container.setScale(1 - t * 0.72);
        chosen.container.setRotation(t * Math.PI * 1.6);

        if (t - lastTrail > 0.035) {
          lastTrail = t;
          this.vfx.spawnTrailMote(x, y, 0.52, 0xfff0a0, 27);
          // Second counter-spiraling light mote
          const sx2 = bx - Math.cos(spiralAngle) * spiralRad * 0.85;
          const sy2 = by - Math.sin(spiralAngle) * spiralRad * 0.55;
          this.vfx.spawnTrailMote(sx2, sy2, 0.34, 0xffd266, 27);
        }
      },
      onComplete: () => {
        chosen.container.setVisible(false);
        this.wobbleJar(18);
        this.soundMgr.playJarClink();
        this.addOrbToJar();

        // Burst of golden sparks at the jar!
        this.vfx.spawnSparkBurst(targetX, targetY, 18, 0xffe478, 1.1);

        // Ring of light pulses out over the rice field!
        this.vfx.spawnFieldLightRing(targetX, targetY + 18, 4.2, 0xffe98a);

        // Cute clay child cheers!
        this.keeper.triggerCheer(1.3);

        // Brighten jar glow & ground light pool with every catch
        const targetAlpha = Math.min(0.98, 0.36 + this.score * 0.065);
        this.world.setJarGlowStrength(0.35 + this.score * 0.065);
        this.tweens.add({
          targets: this.jarGlow,
          alpha: targetAlpha,
          scaleX: 1.2 + this.score * 0.055,
          scaleY: 1.2 + this.score * 0.055,
          duration: 300,
        });

        // Happy frogs hop!
        this.jumpRandomFrog();
        this.time.delayedCall(150, () => this.jumpRandomFrog());

        // Rice field lights up along a glowing path toward the shrine!
        this.triggerRiceFieldLightPath();
      },
    });

    this.pendingRoundTimer = this.time.delayedCall(1280, () => {
      this.advanceRound();
    });
  }

  private handleWrongCatch(chosen: WordFireflyEntity, correctFf: WordFireflyEntity | null): void {
    this.soundMgr.playWrongSoft();
    this.soundMgr.vibrate(14);

    // Cute clay child looks worried
    this.keeper.triggerWorried(1.55);

    // Wrong firefly dims softly and drifts up like a sigh with soft blue mist!
    chosen.outerBloom.setTint(0x7ab4e8);
    chosen.glow.setTint(0x8bc2f5);
    chosen.coreGlow.setTint(0xb6dcff);
    this.vfx.spawnBlueMistSigh(chosen.container.x, chosen.container.y - 10, 9);

    this.tweens.add({
      targets: chosen.container,
      alpha: 0,
      y: chosen.container.y - 90,
      scaleX: 0.72,
      scaleY: 0.72,
      duration: 780,
      ease: 'Sine.easeInOut',
    });

    // Correct firefly pulses softly with a golden halo and speaks the word again
    if (correctFf) {
      correctFf.active = false;
      correctFf.halo.clear();
      correctFf.halo.lineStyle(4, 0xffe066, 0.9);
      correctFf.halo.strokeCircle(0, -14, 58);

      this.tweens.add({
        targets: correctFf.container,
        scaleX: 1.16,
        scaleY: 1.16,
        duration: 280,
        yoyo: true,
        repeat: 2,
        ease: 'Sine.easeInOut',
      });

      this.vfx.spawnSparkBurst(correctFf.container.x, correctFf.container.y - 12, 8, 0xffe680, 0.8);
    }

    // Re-speak the target word gently so the student hears it clearly
    const spec = this.deck[this.roundIndex];
    if (spec) {
      this.time.delayedCall(260, () => {
        if (this.screenState === 'playing') {
          this.soundMgr.speakWord(spec.targetWord);
        }
      });
    }

    this.pendingRoundTimer = this.time.delayedCall(1850, () => {
      this.advanceRound();
    });
  }

  private advanceRound(): void {
    this.roundIndex += 1;
    if (this.roundIndex >= TOTAL_ROUNDS) {
      this.enterFinale();
    } else {
      this.startCurrentRound();
    }
  }

  private enterFinale(): void {
    this.clearWordFireflies();
    this.screenState = 'gameover';
    this.roundLocked = true;
    this.hudContainer.setVisible(false);
    this.finaleTimer = 0;
    this.finaleFireworkCooldown = 0.55;
    this.finalePetalCooldown = 0.2;

    // Deepest starry night for the grand finale
    this.world.setSkyTargetProgress(1.0, false);

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      savePrefs({ bestScore: this.bestScore, musicEnabled: this.soundMgr.isMusicEnabled() });
    }

    this.soundMgr.playFinaleSparkle();
    this.wobbleJar(18);
    this.soundMgr.playJarClink();
    this.keeper.triggerCheer(3.0);
    this.vfx.spawnFieldLightRing(this.jarContainer.x, this.jarContainer.y, 4.8, 0xffe98a);

    // Release all caught fireflies into a glowing constellation HEART in the starry sky!
    const releaseCount = Math.max(16, this.score * 2 + 6);
    this.clearJarOrbs();
    for (let i = 0; i < releaseCount; i++) {
      const idx = i;
      this.time.delayedCall(idx * 65, () => {
        if (this.screenState !== 'gameover') return;
        this.spawnFinaleSpirit(idx, releaseCount);
      });
    }

    // Celebratory frog chorus
    this.jumpRandomFrog();
    this.time.delayedCall(280, () => this.jumpRandomFrog());

    // Populate star rating and encouraging bilingual message
    const starCount = this.score >= 9 ? 3 : this.score >= 6 ? 2 : 1;
    const starStr = '★'.repeat(starCount) + '☆'.repeat(3 - starCount);
    const praise =
      starCount === 3
        ? 'Wonderful! すばらしい!'
        : starCount === 2
          ? 'Great job! よくできました!'
          : 'Nice try! つぎもがんばろう!';

    const starsText = this.finaleOverlay.getByName('finaleStars') as Phaser.GameObjects.Text;
    const scoreText = this.finaleOverlay.getByName('finaleScore') as Phaser.GameObjects.Text;
    const praiseText = this.finaleOverlay.getByName('finalePraise') as Phaser.GameObjects.Text;

    starsText.setText(starStr);
    scoreText.setText(`${this.score} / ${TOTAL_ROUNDS} Fireflies!`);
    praiseText.setText(praise);

    // Let the fireflies swirl up into the constellation first, then smoothly reveal star rating
    this.finaleOverlay.setVisible(true).setAlpha(0);
    this.tweens.add({
      targets: this.finaleOverlay,
      alpha: 1,
      duration: 680,
      delay: 1150,
      ease: 'Sine.easeOut',
    });
  }

  private spawnFinaleSpirit(index: number, total: number): void {
    const startX = this.jarContainer.x + Phaser.Math.Between(-16, 16);
    const startY = this.jarContainer.y - 26;

    // Parametric heart constellation in the upper sky
    const t = (index / total) * Math.PI * 2;
    const heartX = 16 * Math.pow(Math.sin(t), 3);
    const heartY = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const heartScale = Math.min(this.layout.width, this.layout.height) * 0.0115;
    const centerX = this.layout.width * 0.5;
    const centerY = this.layout.height * 0.27;

    const targetX = centerX + heartX * heartScale;
    const targetY = centerY + heartY * heartScale;

    const tintPalette = [0xffe785, 0xfff3b8, 0xffd2e5, 0xc8ebff];
    const tint = tintPalette[index % tintPalette.length];

    const dot = this.add
      .image(startX, startY, 'glow_soft')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(tint)
      .setDepth(30)
      .setScale(0.46 + (index % 3) * 0.14)
      .setAlpha(0.92);
    const core = this.add
      .image(startX, startY, 'sparkle_dot')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffffff)
      .setDepth(31)
      .setScale(0.5);

    this.finaleSpirits.push({
      dot,
      core,
      x: startX,
      y: startY,
      startX,
      startY,
      targetX,
      targetY,
      heartAngle: t,
      swirlPhase: index * 0.7,
      swirlAmp: 36 + (index % 4) * 14,
      age: 0,
      arriveDuration: 1.05 + (index % 5) * 0.12,
      trailAccum: 0,
    });
  }

  private addOrbToJar(): void {
    const dot = this.add
      .image(0, 18, 'sparkle_dot')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.68);
    this.jarContainer.add(dot);
    this.jarOrbs.push({
      dot,
      phase: Math.random() * Math.PI * 2,
      radiusX: 16 + Math.random() * 24,
      radiusY: 12 + Math.random() * 24,
      speed: 1.3 + Math.random() * 1.4,
    });
  }

  private clearJarOrbs(): void {
    for (const orb of this.jarOrbs) {
      orb.dot.destroy();
    }
    this.jarOrbs = [];
  }

  private clearWordFireflies(): void {
    for (const ff of this.wordFireflies) {
      ff.container.destroy();
    }
    this.wordFireflies = [];
    this.activeGrabbedFirefly = null;
  }

  private clearFinaleSpirits(): void {
    for (const sp of this.finaleSpirits) {
      sp.dot.destroy();
      sp.core.destroy();
    }
    this.finaleSpirits = [];
  }

  private wobbleJar(impulse: number): void {
    this.jarWobbleVel += impulse;
  }

  private triggerRiceFieldLightPath(): void {
    // Sweeping golden bioluminescent path along the terraced paddy dike toward the shrine!
    const { width, height } = this.layout;
    const waypoints = [
      [0.24, 0.84],
      [0.36, 0.68],
      [0.48, 0.56],
      [0.62, 0.51],
      [0.74, 0.44],
      [0.84, 0.34],
    ];

    waypoints.forEach(([nx, ny], idx) => {
      this.time.delayedCall(idx * 85, () => {
        const px = width * nx;
        const py = height * ny;
        this.vfx.spawnSparkBurst(px, py, 4, 0xffe680, 0.55);
        this.vfx.spawnTrailMote(px, py, 0.52, 0xfff0a8, 12);
      });
    });
  }

  private jumpNearestFrog(x: number, y: number): void {
    let best: FrogActor | null = null;
    let bestDist = Infinity;
    for (const f of this.frogs) {
      if (f.jumping) continue;
      const d = Phaser.Math.Distance.Between(x, y, f.baseX, f.baseY);
      if (d < bestDist) {
        bestDist = d;
        best = f;
      }
    }
    if (best) {
      this.triggerFrogJump(best);
    }
  }

  private jumpRandomFrog(): void {
    const idle = this.frogs.filter((f) => !f.jumping);
    if (idle.length === 0) return;
    const frog = idle[Math.floor(Math.random() * idle.length)];
    this.triggerFrogJump(frog);
  }

  private triggerFrogJump(frog: FrogActor): void {
    frog.jumping = true;
    this.soundMgr.playFrogCroak();
    this.vfx.spawnWaterRipple(frog.baseX, frog.baseY, 1);

    const startX = frog.baseX;
    const startY = frog.baseY;
    const jumpHeight = 52 + Math.random() * 24;
    const progress = { t: 0 };

    this.tweens.add({
      targets: progress,
      t: 1,
      duration: 540,
      ease: 'Linear',
      onUpdate: () => {
        const t = progress.t;
        const arc = Math.sin(t * Math.PI);
        frog.sprite.setPosition(startX, startY - arc * jumpHeight);
        const stretch = 1 + arc * 0.16;
        const sc = Math.abs(frog.sprite.scaleX);
        frog.sprite.setScale(sc, sc * stretch);
      },
      onComplete: () => {
        frog.sprite.setPosition(startX, startY);
        const sc = Math.abs(frog.sprite.scaleX);
        frog.sprite.setScale(sc, sc);
        frog.jumping = false;
        this.vfx.spawnWaterRipple(startX, startY, 1);
      },
    });
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number) => Boolean(pressed[idx] && !this.prevGamepadButtons[idx]);

    if (this.screenState === 'title' || this.screenState === 'gameover') {
      if (justPressed(0) || justPressed(9)) {
        this.startGame();
      }
    } else if (this.screenState === 'playing') {
      if (justPressed(14) || justPressed(2) || ((pad.axes[0] ?? 0) < -0.7 && !this.prevGamepadButtons[20])) {
        this.pickFireflyBySide('left');
      } else if (justPressed(15) || justPressed(1) || ((pad.axes[0] ?? 0) > 0.7 && !this.prevGamepadButtons[21])) {
        this.pickFireflyBySide('right');
      } else if (justPressed(0) || justPressed(3)) {
        this.replayCurrentWord();
      }
    }

    this.prevGamepadButtons = pressed;
    this.prevGamepadButtons[20] = (pad.axes[0] ?? 0) < -0.7;
    this.prevGamepadButtons[21] = (pad.axes[0] ?? 0) > 0.7;
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(0.05, Math.max(0.001, dtSec));
    this.elapsedTime += dt;
    const t = this.elapsedTime;
    const { width, height, playLeft, playRight, playTop, playBottom, waterLineY } = this.layout;

    // 1. Active word fireflies drift + tactile grab + pulsing blink + soft light trails
    const pointer = this.input.activePointer;
    for (let i = 0; i < this.fireflyLightSources.length; i++) {
      this.fireflyLightSources[i].active = false;
    }

    for (let i = 0; i < this.wordFireflies.length; i++) {
      const ff = this.wordFireflies[i];
      if (!ff.active) continue;

      // Elastic squash-stretch spring
      const sqForce = -ff.squash * 120 - ff.squashVel * 9.5;
      ff.squashVel += sqForce * dt;
      ff.squash += ff.squashVel * dt;
      const sx = 1 + ff.squash * 0.14;
      const sy = 1 - ff.squash * 0.14;
      ff.container.setScale(sx, sy);

      // Organic bioluminescent firefly pulse rhythm
      const pulse = 0.55 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.8 + ff.blinkPhase), 1.4);
      ff.outerBloom.setAlpha(0.24 + 0.24 * pulse);
      ff.glow.setAlpha(0.55 + 0.36 * pulse);
      ff.coreGlow.setAlpha(0.65 + 0.35 * pulse);

      if (ff.grabbed && pointer) {
        const targetX = Phaser.Math.Clamp(pointer.x + ff.grabOffsetX * 0.4, 52, width - 52);
        const targetY = Phaser.Math.Clamp(pointer.y + ff.grabOffsetY * 0.4, playTop - 20, height - 48);
        ff.container.x += (targetX - ff.container.x) * Math.min(1, dt * 14);
        ff.container.y += (targetY - ff.container.y) * Math.min(1, dt * 14);
        ff.sprite.setAngle(Phaser.Math.Clamp((targetX - ff.container.x) * 0.35, -18, 18));

        ff.trailTimer += dt;
        if (ff.trailTimer > 0.055) {
          ff.trailTimer = 0;
          this.vfx.spawnTrailMote(ff.container.x, ff.container.y - 10, 0.38, 0xfff0a0, 19);
        }
      } else {
        const dx = Math.sin(t * ff.freqX + ff.phase) * ff.ampX;
        const dy = Math.cos(t * ff.freqY + ff.phase * 1.4) * ff.ampY;
        const targetX = Phaser.Math.Clamp(ff.anchorX + dx, playLeft, playRight);
        const targetY = Phaser.Math.Clamp(ff.anchorY + dy, playTop, playBottom);
        ff.container.x += (targetX - ff.container.x) * Math.min(1, dt * 6);
        ff.container.y += (targetY - ff.container.y) * Math.min(1, dt * 6);
        ff.sprite.setAngle(Math.sin(t * ff.freqX + ff.phase) * 7);

        // Soft fading trail while drifting gently through the night air
        ff.trailTimer += dt;
        if (ff.trailTimer > 0.14) {
          ff.trailTimer = 0;
          this.vfx.spawnTrailMote(ff.container.x, ff.container.y - 12, 0.28, 0xffe478, 19);
        }
      }

      if (i < this.fireflyLightSources.length) {
        const src = this.fireflyLightSources[i];
        src.x = ff.container.x;
        src.y = ff.container.y - 12;
        src.intensity = pulse;
        src.active = true;
      }
    }

    // 2. Update pooled VFX (sparks, trails, ripples, rings, blue mist, petals, shooting stars)
    this.vfx.update(dt, t, width, waterLineY, this.world.getStarAlpha());

    // 3. Update layered living painting (sky, clouds, mountains, water reflections, wind rice, vignette)
    this.world.update(
      dt,
      t,
      this.parallaxTargetX,
      this.parallaxTargetY,
      this.pointerX,
      this.pointerY,
      this.pointerSeen,
      this.jarContainer.x,
      this.jarContainer.y,
      this.fireflyLightSources,
      this.vfx.getRipples()
    );

    // 4. Gentle breathing bob for idle frogs
    for (const f of this.frogs) {
      if (!f.jumping) {
        const bob = Math.sin(t * 2.1 + f.bobPhase) * 1.8;
        f.sprite.setPosition(f.baseX, f.baseY + bob);
      }
    }

    // 5. Glass jar spring wobble + orbiting caught fireflies inside
    const jarSpring = -this.jarWobble * 95 - this.jarWobbleVel * 7.5;
    this.jarWobbleVel += jarSpring * dt;
    this.jarWobble += this.jarWobbleVel * dt;
    this.jarContainer.setAngle(this.jarWobble);

    for (const orb of this.jarOrbs) {
      const ox = Math.sin(t * orb.speed + orb.phase) * orb.radiusX;
      const oy = 20 + Math.cos(t * orb.speed * 1.2 + orb.phase) * orb.radiusY;
      orb.dot.setPosition(ox, oy);
      orb.dot.setAlpha(0.55 + 0.45 * Math.sin(t * 3.5 + orb.phase));
    }

    // 6. Cute clay child keeper animation
    this.keeper.update(dt, t, this.jarContainer.x, this.jarContainer.y, this.screenState === 'gameover');

    // 7. Listen button sound-wave pulse when speaking
    this.listenRing.clear();
    if (this.speakingPulse && this.screenState === 'playing') {
      const pulse = (t * 2.2) % 1;
      const rw = 136 + pulse * 28;
      const rh = 56 + pulse * 20;
      this.listenRing.lineStyle(2.5, 0xffe066, (1 - pulse) * 0.85);
      this.listenRing.strokeRoundedRect(-rw / 2, -rh / 2, rw, rh, 22);
    }

    // 8. Finale glowing constellation heart, fireworks bursts & floating petals
    this.constellationGfx.clear();
    if (this.screenState === 'gameover' && this.finaleSpirits.length > 0) {
      this.finaleTimer += dt;

      let settledCount = 0;
      for (let i = 0; i < this.finaleSpirits.length; i++) {
        const sp = this.finaleSpirits[i];
        sp.age += dt;
        const u = Math.min(1, sp.age / sp.arriveDuration);
        const ease = 1 - Math.pow(1 - u, 3);

        // Swirl up from jar into the heart constellation
        const swirl = (1 - ease) * sp.swirlAmp * Math.sin(sp.age * 4.5 + sp.swirlPhase);
        const gentleFloatX = ease * Math.sin(t * 1.4 + sp.swirlPhase) * 4.5;
        const gentleFloatY = ease * Math.cos(t * 1.8 + sp.swirlPhase) * 4.5;

        sp.x = sp.startX + (sp.targetX - sp.startX) * ease + swirl + gentleFloatX;
        sp.y = sp.startY + (sp.targetY - sp.startY) * ease + gentleFloatY;

        sp.dot.setPosition(sp.x, sp.y);
        sp.core.setPosition(sp.x, sp.y);
        const pulse = 0.72 + 0.28 * Math.sin(t * 4.2 + sp.swirlPhase);
        sp.dot.setAlpha(pulse * 0.9);
        sp.core.setAlpha(pulse);

        if (u >= 0.88) settledCount++;

        sp.trailAccum += dt;
        if (u < 0.95 && sp.trailAccum > 0.08) {
          sp.trailAccum = 0;
          this.vfx.spawnTrailMote(sp.x, sp.y, 0.3, 0xffe999, 28);
        }
      }

      // Draw delicate golden constellation lines connecting the heart stars once formed
      if (settledCount >= 4 && this.finaleSpirits.length > 2) {
        const lineAlpha = Math.min(0.45, (settledCount / this.finaleSpirits.length) * 0.45);
        this.constellationGfx.lineStyle(1.6, 0xffe89e, lineAlpha);
        this.constellationGfx.beginPath();
        const first = this.finaleSpirits[0];
        this.constellationGfx.moveTo(first.x, first.y);
        for (let i = 1; i < this.finaleSpirits.length; i++) {
          this.constellationGfx.lineTo(this.finaleSpirits[i].x, this.finaleSpirits[i].y);
        }
        this.constellationGfx.closePath();
        this.constellationGfx.strokePath();
      }

      // Periodic celebratory light bursts around the constellation
      this.finaleFireworkCooldown -= dt;
      if (this.finaleFireworkCooldown <= 0) {
        this.finaleFireworkCooldown = 0.9 + Math.random() * 0.9;
        const fx = width * (0.18 + Math.random() * 0.64);
        const fy = height * (0.12 + Math.random() * 0.32);
        this.vfx.spawnFireworkBurst(fx, fy, 16);
      }

      // Floating glowing petals / light motes
      this.finalePetalCooldown -= dt;
      if (this.finalePetalCooldown <= 0) {
        this.finalePetalCooldown = 0.22;
        this.vfx.spawnPetal(width * (0.08 + Math.random() * 0.84), -12);
      }
    }
  }

  update(_time: number, delta: number): void {
    this.pollHardwareGamepad();
    this.stepSimulation(delta / 1000);
  }
}
