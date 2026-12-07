import Phaser from 'phaser';
import { SoundEngine } from '../audio';
import { PooledEffects } from '../particles';
import { loadSetting, saveSetting } from '../platform';
import { getPhraseTotalDuration, loadSentences, parseStressSyllables } from '../sentences';
import type { CreatureDef, GameHandle, GamePhase, GameStateSnapshot, ScreenMode, SentenceEntry, SyllableToken } from '../types';
import { CREATURES, FINALE_WORLD_X, FLOATING_ISLANDS } from '../world';

interface TopPill {
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
  x: number;
  y: number;
  w: number;
  h: number;
  color: number;
  borderColor: number;
}

interface BloomInstance {
  sprite: Phaser.GameObjects.Image;
  worldX: number;
  bloomLevel: number;
  baseScale: number;
}

interface LanternInstance {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  worldX: number;
}

interface IslandInstance {
  sprite: Phaser.GameObjects.Image;
  worldX: number;
  yOffset: number;
  bobPhase: number;
}

interface SpeechBubbleTokenRender {
  tokenIndex: number;
  x: number;
  y: number;
  radius: number;
  stressed: boolean;
  textObj: Phaser.GameObjects.Text;
}

interface TrackOrbPos {
  x: number;
  y: number;
  radius: number;
  token: SyllableToken;
}

export class GameScene extends Phaser.Scene {
  private soundEngine = new SoundEngine();
  private fx!: PooledEffects;

  // Game state
  private screenMode: ScreenMode = 'title';
  private phase: GamePhase = 'title';
  private sentences: SentenceEntry[] = [];
  private creatureIndex = 0;
  private score = 0;
  private stars = 0;
  private attemptCount = 0;
  private comboCount = 0;

  // World scroll & player state
  private worldX = 0;
  private playerY = 0; // offset from ground (0 = on ground, negative = in air)
  private playerVy = 0;
  private onGround = true;
  private isHoldingPlay = false;
  private isHoldingRight = false;
  private isHoldingLeft = false;
  private strumTimer = 0;
  private noteEmitTimer = 0;
  private spinTimer = 0;
  private guitarGlowAmount = 0;
  private colorWashAlpha = 0;
  private colorWashTint = 0x6cf2ff;
  private elapsed = 0;
  private fireflyTimer = 0;
  private finaleTimer = 0;
  private fireworkTimer = 0;

  // Encounter state
  private activeTokens: SyllableToken[] = [];
  private phraseTimer = 0;
  private phraseDuration = 3.0;
  private lastPlayedTokenIdx = -1;
  private creaturePulse = 0;
  private phaseTimer = 0;
  private encounterStartWorldX = 0;
  private encounterTargetWorldX = 0;
  private transformProgress = 0;
  private transformType: 'bridge' | 'waterfall' | 'sky' = 'bridge';

  // Layout metrics
  private viewW = 1280;
  private viewH = 800;
  private groundY = 630;
  private rinScreenX = 300;
  private creatureScreenX = 960;
  private uiScale = 1;

  // Background & world display objects
  private bgSkyGarden!: Phaser.GameObjects.TileSprite;
  private bgCosmos!: Phaser.GameObjects.TileSprite;
  private bgFinaleCastle!: Phaser.GameObjects.Image;
  private bgFarBamboo!: Phaser.GameObjects.TileSprite;
  private bgMidBamboo!: Phaser.GameObjects.TileSprite;
  private bgGroundFlowers!: Phaser.GameObjects.TileSprite;
  private auroraGfx!: Phaser.GameObjects.Graphics;
  private worldOverlayGfx!: Phaser.GameObjects.Graphics;
  private colorWashRect!: Phaser.GameObjects.Rectangle;
  private wisteriaLeft!: Phaser.GameObjects.Image;
  private wisteriaRight!: Phaser.GameObjects.Image;
  private bgKoiSprites: { sprite: Phaser.GameObjects.Image; x: number; yFrac: number; speed: number; phase: number }[] = [];

  private islands: IslandInstance[] = [];
  private blooms: BloomInstance[] = [];
  private lanterns: LanternInstance[] = [];
  private creatureSprites: Phaser.GameObjects.Image[] = [];
  private creatureAuras: Phaser.GameObjects.Arc[] = [];

  // Hero Rin
  private rinSprite!: Phaser.GameObjects.Sprite;
  private rinAura!: Phaser.GameObjects.Arc;
  private rinBaseScale = 0.42;
  private rinIsRunningAnim = false;

  // Speech bubble & rhythm track UI
  private bubbleContainer!: Phaser.GameObjects.Container;
  private bubbleGfx!: Phaser.GameObjects.Graphics;
  private bubblePortrait!: Phaser.GameObjects.Image;
  private bubblePortraitRing!: Phaser.GameObjects.Arc;
  private bubblePromptText!: Phaser.GameObjects.Text;
  private bubbleTokenRenders: SpeechBubbleTokenRender[] = [];

  private trackContainer!: Phaser.GameObjects.Container;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private playBtnBg!: Phaser.GameObjects.Graphics;
  private playBtnIcon!: Phaser.GameObjects.Text;
  private playBtnZone!: Phaser.GameObjects.Zone;
  private playBtnX = 80;
  private playBtnY = 720;
  private playBtnRadius = 38;
  private trackOrbPositions: TrackOrbPos[] = [];
  private playBtnPulse = 0;

  // Jump button (exploration only, subtle on right so bottom-left stays PLAY)
  private jumpBtnContainer!: Phaser.GameObjects.Container;
  private jumpBtnBg!: Phaser.GameObjects.Graphics;
  private jumpBtnLabel!: Phaser.GameObjects.Text;
  private jumpBtnZone!: Phaser.GameObjects.Zone;

  // Top HUD pills
  private pillProgress!: TopPill;
  private pillStars!: TopPill;
  private pillListen!: TopPill;
  private pillMusic!: TopPill;

  // Title & Results overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private titleBgGlow!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnText!: Phaser.GameObjects.Text;
  private startBtnZone!: Phaser.GameObjects.Zone;

  private resultsContainer!: Phaser.GameObjects.Container;
  private resultsGfx!: Phaser.GameObjects.Graphics;
  private resultsTitle!: Phaser.GameObjects.Text;
  private resultsStarsText!: Phaser.GameObjects.Text;
  private resultsScoreText!: Phaser.GameObjects.Text;
  private replayBtnBg!: Phaser.GameObjects.Graphics;
  private replayBtnText!: Phaser.GameObjects.Text;
  private replayBtnZone!: Phaser.GameObjects.Zone;

  // Input keys
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyShift?: Phaser.Input.Keyboard.Key;
  private keyEnter?: Phaser.Input.Keyboard.Key;
  private keyRight?: Phaser.Input.Keyboard.Key;
  private keyLeft?: Phaser.Input.Keyboard.Key;
  private keyUp?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyW?: Phaser.Input.Keyboard.Key;
  private prevGamepadButtons: boolean[] = [];

  // Resize handler reference for clean teardown
  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    this.load.image('sky_garden_bg', 'assets/backgrounds/sky_garden_bg.webp');
    this.load.image('sky_cosmos', 'assets/backgrounds/sky_cosmos.webp');
    this.load.image('finale_castle', 'assets/backgrounds/finale_castle.webp');
    this.load.image('far_bamboo', 'assets/backgrounds/far_bamboo.webp');
    this.load.image('mid_bamboo', 'assets/backgrounds/mid_bamboo.webp');
    this.load.image('ground_flowers', 'assets/backgrounds/ground_flowers.webp');

    this.load.image('rin_idle', 'assets/sprites/rin_idle.webp');
    this.load.spritesheet('rin_run', 'assets/sprites/rin_run_new_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.image('creature_owl', 'assets/sprites/creature_owl.webp');
    this.load.image('creature_deer', 'assets/sprites/creature_deer.webp');
    this.load.image('creature_fox', 'assets/sprites/creature_fox.webp');
    this.load.image('creature_whale', 'assets/sprites/creature_whale.webp');
    this.load.image('creature_dragon', 'assets/sprites/creature_dragon.webp');
    this.load.image('creature_crane', 'assets/sprites/creature_crane.webp');
    this.load.image('creature_koi', 'assets/sprites/creature_koi.webp');
    this.load.image('creature_moth', 'assets/sprites/creature_moth.webp');

    this.load.image('island_archway', 'assets/sprites/island_archway.webp');
    this.load.image('floating_island', 'assets/sprites/floating_island.webp');
    this.load.image('wisteria_corner', 'assets/sprites/wisteria_corner.webp');
    this.load.image('stone_lantern', 'assets/sprites/stone_lantern.webp');
    this.load.image('prop_bloom', 'assets/sprites/prop_bloom.webp');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.sentences = loadSentences();
    this.screenMode = 'title';
    this.phase = 'title';
    this.creatureIndex = 0;
    this.score = 0;
    this.stars = 0;
    this.attemptCount = 0;
    this.comboCount = 0;
    this.worldX = 0;
    this.playerY = 0;
    this.playerVy = 0;
    this.onGround = true;
    this.isHoldingPlay = false;
    this.isHoldingRight = false;
    this.isHoldingLeft = false;
    this.guitarGlowAmount = 0;
    this.colorWashAlpha = 0;
    this.elapsed = 0;
    this.finaleTimer = 0;
    this.activeTokens = [];
    this.bubbleTokenRenders = [];
    this.trackOrbPositions = [];
    this.islands = [];
    this.blooms = [];
    this.lanterns = [];
    this.creatureSprites = [];
    this.creatureAuras = [];
    this.bgKoiSprites = [];

    this.viewW = this.scale.width || 1280;
    this.viewH = this.scale.height || 800;

    // Create Rin run animation (seamless mid-cycle frames 4..17 at 12 FPS)
    if (!this.anims.exists('rin_run_loop')) {
      this.anims.create({
        key: 'rin_run_loop',
        frames: this.anims.generateFrameNumbers('rin_run', { start: 4, end: 17 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    this.buildWorldLayers();
    this.buildEntities();
    this.fx = new PooledEffects(this);
    this.buildHudAndOverlays();
    this.setupInput();
    this.layoutAll(this.viewW, this.viewH);
    this.fx.initScarf(this.rinScreenX - 18, this.groundY - 92);

    // Load saved music preference asynchronously without blocking boot
    loadSetting('musicEnabled', '1').then((val) => {
      const enabled = val !== '0';
      this.soundEngine.setMusicEnabled(enabled);
      this.refreshHudLabels();
    });

    // Bind resize listener cleanly
    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutAll(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);

    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
      }
      this.soundEngine.stopSpeech();
    });

    this.registerWindowHandle();
  }

  private buildWorldLayers(): void {
    // Layer 1: Sky Garden Planet-Moon backdrop
    this.bgSkyGarden = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'sky_garden_bg').setOrigin(0, 0).setDepth(1);
    // Layer 2: Cosmic nebula sky (fades in smoothly in Zone 2 & 3)
    this.bgCosmos = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'sky_cosmos').setOrigin(0, 0).setDepth(2).setAlpha(0);
    // Layer 3: World 2 Finale Castle backdrop (fades in at the cosmic concert destination)
    this.bgFinaleCastle = this.add.image(this.viewW / 2, this.viewH / 2, 'finale_castle').setDepth(3).setAlpha(0);

    // Procedural aurora ribbons & light shafts & finale treble-clef staff ribbon
    this.auroraGfx = this.add.graphics().setDepth(6);

    // Slow-moving giant cosmic koi in upper sky (visible in Zone 2 & 3)
    for (let i = 0; i < 3; i++) {
      const koi = this.add.image(200 + i * 460, 160 + i * 55, 'creature_koi').setDepth(8).setAlpha(0).setFlipX(true);
      this.bgKoiSprites.push({
        sprite: koi,
        x: 200 + i * 460,
        yFrac: 0.19 + i * 0.09,
        speed: 18 + i * 9,
        phase: i * 2.1,
      });
    }

    // Layer 4: Far bamboo & misty mountains
    this.bgFarBamboo = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'far_bamboo').setOrigin(0, 0).setDepth(10).setAlpha(0.55);

    // Layer 5: Floating islands with moss, pines, wooden archway & waterfall
    for (const def of FLOATING_ISLANDS) {
      const key = def.hasArchway ? 'island_archway' : 'floating_island';
      const spr = this.add.image(0, 0, key).setDepth(14).setOrigin(0.5, 0.5);
      this.islands.push({
        sprite: spr,
        worldX: def.x,
        yOffset: def.yOffset,
        bobPhase: Math.random() * Math.PI * 2,
      });
    }

    // Layer 6: Mid bamboo & glowing lanterns
    this.bgMidBamboo = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'mid_bamboo').setOrigin(0, 0).setDepth(16).setAlpha(0.32);

    // World reactive effects (neon bamboo rings, light bridges, star waterfalls, treble-clef gateway)
    this.worldOverlayGfx = this.add.graphics().setDepth(24);

    // Layer 7: Foreground grassy flower cliff path
    this.bgGroundFlowers = this.add.tileSprite(0, 0, this.viewW, 300, 'ground_flowers').setOrigin(0, 0).setDepth(28);

    // Color wash overlay (reacts when Rin plays crystal guitar)
    this.colorWashRect = this.add
      .rectangle(0, 0, this.viewW, this.viewH, 0x6cf2ff, 0)
      .setOrigin(0, 0)
      .setDepth(32)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Top-corner glowing purple wisteria canopies (framing the Sky Garden)
    this.wisteriaLeft = this.add.image(0, 0, 'wisteria_corner').setOrigin(0, 0).setDepth(66);
    this.wisteriaRight = this.add.image(this.viewW, 0, 'wisteria_corner').setOrigin(1, 0).setFlipX(true).setDepth(66);
  }

  private buildEntities(): void {
    // Interactive glowing flower/mushroom blooms along the path
    for (let x = 220; x < FINALE_WORLD_X; x += 310) {
      const spr = this.add.image(0, 0, 'prop_bloom').setOrigin(0.5, 1).setDepth(35);
      this.blooms.push({
        sprite: spr,
        worldX: x + (Math.random() - 0.5) * 70,
        bloomLevel: 0,
        baseScale: 0.24 + Math.random() * 0.1,
      });
    }

    // Warm-lit stone garden lanterns on the right of each encounter cliff
    for (let i = 0; i < CREATURES.length; i++) {
      const c = CREATURES[i];
      const lx = c.worldX + 185;
      const glow = this.add.circle(0, 0, 56, 0xff9e2c, 0.24).setDepth(33).setBlendMode(Phaser.BlendModes.ADD);
      const spr = this.add.image(0, 0, 'stone_lantern').setOrigin(0.5, 1).setDepth(34);
      this.lanterns.push({ sprite: spr, glow, worldX: lx });
    }

    // 8 Giant Cosmic Creatures
    for (let i = 0; i < CREATURES.length; i++) {
      const c = CREATURES[i];
      const aura = this.add.circle(0, 0, 115, c.glowColor, 0.18).setDepth(37).setBlendMode(Phaser.BlendModes.ADD);
      const spr = this.add.image(0, 0, c.textureKey).setOrigin(0.5, 1).setDepth(39);
      this.creatureAuras.push(aura);
      this.creatureSprites.push(spr);
    }

    // Hero Rin
    this.rinAura = this.add.circle(0, 0, 62, 0x6cf2ff, 0.15).setDepth(41).setBlendMode(Phaser.BlendModes.ADD);
    this.rinSprite = this.add.sprite(0, 0, 'rin_idle').setOrigin(0.5, 1).setDepth(45);
  }

  private buildHudAndOverlays(): void {
    // --- TOP HUD PILLS ---
    this.pillProgress = this.createTopPill('⭐ 1/8', 0x161b40, 0x7c8cff);
    this.pillStars = this.createTopPill('⭐ 0', 0x161b40, 0xffd166);
    this.pillListen = this.createTopPill('🔊 Listen', 0x1b4f9c, 0x6cf2ff, () => {
      this.soundEngine.unlock();
      this.replayCurrentSentence();
    });
    this.pillMusic = this.createTopPill('♫ ON', 0x1c254d, 0x7cf2d4, () => {
      this.soundEngine.unlock();
      const enabled = this.soundEngine.toggleMusic();
      saveSetting('musicEnabled', enabled ? '1' : '0');
      this.refreshHudLabels();
    });

    // --- SPEECH BUBBLE CONTAINER (Creature's English sentence with stressed orbs) ---
    this.bubbleContainer = this.add.container(0, 0).setDepth(75).setVisible(false);
    this.bubbleGfx = this.add.graphics();
    this.bubblePortraitRing = this.add.circle(0, 0, 28, 0x262c5e, 1).setStrokeStyle(3, 0x8be9fd, 0.95);
    this.bubblePortrait = this.add.image(0, 0, 'creature_owl').setOrigin(0.5, 0.5);
    this.bubblePromptText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaUI, "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif',
        fontSize: '15px',
        color: '#c7f4ff',
        stroke: '#0d1030',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1);

    this.bubbleContainer.add([this.bubbleGfx, this.bubblePortraitRing, this.bubblePortrait, this.bubblePromptText]);

    // --- BOTTOM GLOWING RHYTHM TRACK & BIG ROUND PLAY BUTTON (LEFT) ---
    this.trackContainer = this.add.container(0, 0).setDepth(78).setVisible(false);
    this.trackGfx = this.add.graphics();
    this.playBtnBg = this.add.graphics();
    this.playBtnIcon = this.add
      .text(0, 0, '▶', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '34px',
        color: '#ffffff',
        stroke: '#3b82f6',
        strokeThickness: 4,
      })
      .setOrigin(0.45, 0.5);
    this.playBtnZone = this.add.zone(0, 0, 96, 96).setInteractive({ useHandCursor: true });

    this.playBtnZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.soundEngine.unlock();
      this.onPlayButtonDown();
    });
    this.playBtnZone.on('pointerup', () => {
      this.onPlayButtonUp();
    });
    this.playBtnZone.on('pointerout', () => {
      this.onPlayButtonUp();
    });

    this.trackContainer.add([this.trackGfx, this.playBtnBg, this.playBtnIcon, this.playBtnZone]);

    // --- EXPLORATION JUMP BUTTON (BOTTOM-RIGHT, >= 68px) ---
    this.jumpBtnContainer = this.add.container(0, 0).setDepth(78).setVisible(false);
    this.jumpBtnBg = this.add.graphics();
    this.jumpBtnLabel = this.add
      .text(0, 0, '⬆\nJUMP', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '14px',
        color: '#e0f7ff',
        align: 'center',
        stroke: '#161b40',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);
    this.jumpBtnZone = this.add.zone(0, 0, 84, 84).setInteractive({ useHandCursor: true });
    this.jumpBtnZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.soundEngine.unlock();
      this.tryJump();
    });
    this.jumpBtnContainer.add([this.jumpBtnBg, this.jumpBtnLabel, this.jumpBtnZone]);

    // --- WELCOME TITLE OVERLAY (OVER LIVE ANIMATED WORLD) ---
    this.titleContainer = this.add.container(0, 0).setDepth(90);
    this.titleBgGlow = this.add.graphics();
    this.titleText = this.add
      .text(0, 0, 'Moonlight Encore', {
        fontFamily: 'SpectralDisplay, Georgia, serif',
        fontSize: '64px',
        color: '#fff6d6',
        stroke: '#2e1d6e',
        strokeThickness: 10,
        shadow: { offsetX: 0, offsetY: 6, color: '#6cf2ff', blur: 18, fill: true },
      })
      .setOrigin(0.5, 0.5);

    this.subtitleText = this.add
      .text(0, 0, 'Play the BIG beats!  強い音でギターを鳴らそう!', {
        fontFamily: 'VarelaUI, "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif',
        fontSize: '22px',
        color: '#d9f4ff',
        stroke: '#12153a',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    this.startBtnBg = this.add.graphics();
    this.startBtnText = this.add
      .text(0, 0, '▶  START  はじめる', {
        fontFamily: 'VarelaUI, "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        stroke: '#2b1c66',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    this.startBtnZone = this.add.zone(0, 0, 290, 80).setInteractive({ useHandCursor: true });
    this.startBtnZone.on('pointerdown', () => {
      this.startGame();
    });

    this.titleContainer.add([
      this.titleBgGlow,
      this.titleText,
      this.subtitleText,
      this.startBtnBg,
      this.startBtnText,
      this.startBtnZone,
    ]);

    // --- FINALE RESULTS OVERLAY ---
    this.resultsContainer = this.add.container(0, 0).setDepth(92).setVisible(false);
    this.resultsGfx = this.add.graphics();
    this.resultsTitle = this.add
      .text(0, 0, 'Cosmic Concert Complete!\nステキな演奏だったよ！', {
        fontFamily: 'SpectralDisplay, "Hiragino Maru Gothic ProN", serif',
        fontSize: '36px',
        color: '#fff6d6',
        align: 'center',
        stroke: '#241759',
        strokeThickness: 7,
      })
      .setOrigin(0.5, 0.5);
    this.resultsStarsText = this.add
      .text(0, 0, '★ ★ ★', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '54px',
        color: '#ffd166',
        stroke: '#3b1f6e',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);
    this.resultsScoreText = this.add
      .text(0, 0, 'Stars: 0   Score: 0', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '22px',
        color: '#d9f4ff',
        stroke: '#12153a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    this.replayBtnBg = this.add.graphics();
    this.replayBtnText = this.add
      .text(0, 0, '↻  Play Again  もういちど', {
        fontFamily: 'VarelaUI, "Hiragino Maru Gothic ProN", sans-serif',
        fontSize: '24px',
        color: '#ffffff',
        stroke: '#2b1c66',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    this.replayBtnZone = this.add.zone(0, 0, 300, 74).setInteractive({ useHandCursor: true });
    this.replayBtnZone.on('pointerdown', () => {
      this.restartJourney();
    });
    this.resultsContainer.add([
      this.resultsGfx,
      this.resultsTitle,
      this.resultsStarsText,
      this.resultsScoreText,
      this.replayBtnBg,
      this.replayBtnText,
      this.replayBtnZone,
    ]);

    this.setTopHudVisible(false);
  }

  private createTopPill(text: string, fillColor: number, borderColor: number, onClick?: () => void): TopPill {
    const bg = this.add.graphics().setDepth(82);
    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'VarelaUI, "Hiragino Maru Gothic ProN", sans-serif',
        fontSize: '18px',
        color: '#f2f7ff',
        stroke: '#0d1030',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(83);
    const zone = this.add.zone(0, 0, 100, 52).setDepth(84);
    if (onClick) {
      zone.setInteractive({ useHandCursor: true });
      zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        onClick();
      });
    }
    return { bg, label, zone, x: 0, y: 0, w: 100, h: 42, color: fillColor, borderColor };
  }

  private drawTopPill(pill: TopPill, x: number, y: number, w: number, h: number): void {
    pill.x = x;
    pill.y = y;
    pill.w = w;
    pill.h = h;
    pill.bg.clear();
    // Outer soft glow
    pill.bg.lineStyle(4, pill.borderColor, 0.28);
    pill.bg.strokeRoundedRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, h / 2 + 2);
    // Pill body
    pill.bg.fillStyle(pill.color, 0.88);
    pill.bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, h / 2);
    // Crisp glowing border
    pill.bg.lineStyle(2, pill.borderColor, 0.92);
    pill.bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, h / 2);

    pill.label.setPosition(x, y);
    pill.zone.setPosition(x, y).setSize(Math.max(64, w + 8), Math.max(64, h + 16));
  }

  private setTopHudVisible(visible: boolean): void {
    const pills = [this.pillProgress, this.pillStars, this.pillListen, this.pillMusic];
    for (const p of pills) {
      p.bg.setVisible(visible);
      p.label.setVisible(visible);
      p.zone.setVisible(visible);
    }
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyShift = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
      this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.keyRight = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
      this.keyLeft = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
      this.keyUp = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);

      this.keySpace.on('down', () => {
        this.soundEngine.unlock();
        if (this.phase === 'title') {
          this.startGame();
        } else if (this.phase === 'play' || this.phase === 'finale') {
          this.triggerPlayTap();
        } else if (this.phase === 'explore') {
          this.tryJump();
        }
      });

      this.keyEnter.on('down', () => {
        this.soundEngine.unlock();
        if (this.phase === 'title') {
          this.startGame();
        } else if (this.phase === 'play' || this.phase === 'finale') {
          this.triggerPlayTap();
        } else if (this.phase === 'results') {
          this.restartJourney();
        }
      });

      this.keyShift.on('down', () => {
        this.soundEngine.unlock();
        this.onPlayButtonDown();
      });
      this.keyShift.on('up', () => {
        this.onPlayButtonUp();
      });

      this.keyUp.on('down', () => {
        if (this.phase === 'explore') this.tryJump();
      });
      this.keyW.on('down', () => {
        if (this.phase === 'explore') this.tryJump();
      });
    }

    // Enable two-finger touch support cleanly
    this.input.addPointer(1);

    // Canvas pointer interactions (tap anywhere to jump while exploring, or tap rhythm beat during play)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.phase === 'title') return;
      this.soundEngine.unlock();
      // Ignore top HUD region
      if (pointer.y < 68) return;

      // Two-finger hold plays guitar
      if (this.input.pointer1?.isDown && this.input.pointer2?.isDown) {
        this.onPlayButtonDown();
        return;
      }

      if (this.phase === 'play' || this.phase === 'finale') {
        this.triggerPlayTap();
      } else if (this.phase === 'explore') {
        // Left-bottom corner is PLAY button (handled by zone); tapping elsewhere jumps!
        const distToPlay = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.playBtnX, this.playBtnY);
        if (distToPlay > this.playBtnRadius + 18) {
          this.tryJump();
        }
      }
    });

    this.input.on('pointerup', () => {
      if (!this.input.pointer1?.isDown && !this.input.pointer2?.isDown) {
        this.isHoldingPlay = false;
      }
    });
  }

  private pollGamepad(): void {
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (!pad) return;
      const btnA = Boolean(pad.buttons[0]?.pressed);
      const btnB = Boolean(pad.buttons[1]?.pressed || pad.buttons[2]?.pressed || pad.buttons[5]?.pressed);
      const prevA = this.prevGamepadButtons[0] ?? false;
      const prevB = this.prevGamepadButtons[1] ?? false;

      if (btnA && !prevA) {
        this.soundEngine.unlock();
        if (this.phase === 'title') this.startGame();
        else if (this.phase === 'explore') this.tryJump();
        else if (this.phase === 'play' || this.phase === 'finale') this.triggerPlayTap();
      }
      if (btnB && !prevB) {
        this.soundEngine.unlock();
        this.onPlayButtonDown();
      } else if (!btnB && prevB) {
        this.onPlayButtonUp();
      }

      const axisX = pad.axes[0] ?? 0;
      this.isHoldingRight = axisX > 0.35;
      this.isHoldingLeft = axisX < -0.35;

      this.prevGamepadButtons[0] = btnA;
      this.prevGamepadButtons[1] = btnB;
    } catch {
      // Ignore gamepad API errors
    }
  }

  private layoutAll(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);
    this.uiScale = Phaser.Math.Clamp(Math.min(this.viewW / 1120, this.viewH / 680), 0.62, 1.15);

    const isShortPhone = this.viewH < 460;
    // Keep clear vertical bands:
    // Top HUD: 0..64
    // Speech bubble: ~16%..34%
    // Characters (Rin & Creature) standing on groundY (~80%-82% height)
    // Bottom rhythm track: height - 48
    this.groundY = Math.round(this.viewH * (isShortPhone ? 0.77 : 0.79));
    this.rinScreenX = Math.round(this.viewW * 0.24);
    this.creatureScreenX = Math.round(this.viewW * 0.74);

    // Resize TileSprites & backgrounds
    this.bgSkyGarden.setSize(this.viewW, this.viewH);
    const skyScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgSkyGarden.setTileScale(skyScale, skyScale);

    this.bgCosmos.setSize(this.viewW, this.viewH);
    this.bgCosmos.setTileScale(skyScale, skyScale);

    this.bgFinaleCastle.setPosition(this.viewW / 2, this.viewH / 2);
    const finaleScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgFinaleCastle.setScale(finaleScale);

    this.bgFarBamboo.setSize(this.viewW, this.viewH);
    this.bgFarBamboo.setTileScale(skyScale, skyScale);

    this.bgMidBamboo.setSize(this.viewW, this.viewH);
    this.bgMidBamboo.setTileScale(skyScale, skyScale);

    // Flower cliff ground strip: position top grassy edge right under Rin's boots
    const groundScale = Math.max(0.55, (this.viewH * 0.36) / 512);
    const groundH = Math.max(180, this.viewH - this.groundY + 70);
    this.bgGroundFlowers.setPosition(0, this.groundY - 46 * groundScale);
    this.bgGroundFlowers.setSize(this.viewW, groundH);
    this.bgGroundFlowers.setTileScale(groundScale, groundScale);

    this.colorWashRect.setSize(this.viewW, this.viewH);

    // Wisteria top-corner framing (offset top transparent margin y0=189 so foliage hangs flush from top corners)
    const wisteriaScale = (isShortPhone ? 0.36 : 0.56) * this.uiScale;
    const wisteriaTopY = -Math.round(189 * wisteriaScale) - 4;
    this.wisteriaLeft.setPosition(-24, wisteriaTopY).setScale(wisteriaScale);
    this.wisteriaRight.setPosition(this.viewW + 24, wisteriaTopY).setScale(wisteriaScale);

    // Rin uniform base scale (opaque height ~338px -> target ~160px on 720p, ~105px on 375p phone)
    this.rinBaseScale = Phaser.Math.Clamp((this.viewH * 0.28) / 338, 0.28, 0.54);
    this.rinSprite.setScale(this.rinBaseScale);

    // Top HUD pills
    const hudY = isShortPhone ? 28 : 34;
    const pillH = isShortPhone ? 34 : 40;
    const fontSz = isShortPhone ? '14px' : '17px';
    const margin = Math.max(14, Math.round(this.viewW * 0.018));

    [this.pillProgress, this.pillStars, this.pillListen, this.pillMusic].forEach((p) => {
      p.label.setFontSize(fontSz);
    });

    const wProg = isShortPhone ? 76 : 92;
    const wStars = isShortPhone ? 68 : 82;
    const wListen = isShortPhone ? 96 : 114;
    const wMusic = isShortPhone ? 78 : 92;
    const gap = isShortPhone ? 8 : 12;

    const xProg = margin + wProg / 2;
    const xStars = xProg + wProg / 2 + gap + wStars / 2;
    const xListen = xStars + wStars / 2 + gap + wListen / 2;
    const xMusic = this.viewW - margin - wMusic / 2;

    this.drawTopPill(this.pillProgress, xProg, hudY, wProg, pillH);
    this.drawTopPill(this.pillStars, xStars, hudY, wStars, pillH);
    this.drawTopPill(this.pillListen, xListen, hudY, wListen, pillH);
    this.drawTopPill(this.pillMusic, xMusic, hudY, wMusic, pillH);

    // Bottom rhythm track & PLAY button (LEFT side, >= 68px touch target)
    this.playBtnRadius = isShortPhone ? 32 : 38;
    this.playBtnX = Math.max(54, margin + this.playBtnRadius + 8);
    this.playBtnY = this.viewH - (isShortPhone ? 40 : 48);
    this.playBtnIcon.setPosition(this.playBtnX, this.playBtnY).setFontSize(isShortPhone ? '28px' : '34px');
    this.playBtnZone.setPosition(this.playBtnX, this.playBtnY).setSize(this.playBtnRadius * 2 + 24, this.playBtnRadius * 2 + 24);
    this.drawPlayButton(false);

    // Exploration Jump button (bottom-right)
    const jumpR = isShortPhone ? 32 : 36;
    const jumpX = this.viewW - margin - jumpR - 6;
    const jumpY = this.playBtnY;
    this.jumpBtnBg.clear();
    this.jumpBtnBg.lineStyle(3, 0x6cf2ff, 0.4);
    this.jumpBtnBg.strokeCircle(jumpX, jumpY, jumpR + 3);
    this.jumpBtnBg.fillStyle(0x18214d, 0.82);
    this.jumpBtnBg.fillCircle(jumpX, jumpY, jumpR);
    this.jumpBtnBg.lineStyle(2, 0x7cf2d4, 0.9);
    this.jumpBtnBg.strokeCircle(jumpX, jumpY, jumpR);
    this.jumpBtnLabel.setPosition(jumpX, jumpY).setFontSize(isShortPhone ? '12px' : '14px');
    this.jumpBtnZone.setPosition(jumpX, jumpY).setSize(jumpR * 2 + 22, jumpR * 2 + 22);

    // Title overlay layout
    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    this.titleBgGlow.clear();
    this.titleBgGlow.fillStyle(0x0c1030, 0.42);
    this.titleBgGlow.fillRoundedRect(cx - Math.min(340, this.viewW * 0.44), cy - 130 * this.uiScale, Math.min(680, this.viewW * 0.88), 260 * this.uiScale, 32);
    this.titleBgGlow.lineStyle(2, 0x7c8cff, 0.55);
    this.titleBgGlow.strokeRoundedRect(cx - Math.min(340, this.viewW * 0.44), cy - 130 * this.uiScale, Math.min(680, this.viewW * 0.88), 260 * this.uiScale, 32);

    this.titleText.setPosition(cx, cy - 64 * this.uiScale).setFontSize(`${Math.round(58 * this.uiScale)}px`);
    this.subtitleText.setPosition(cx, cy - 4 * this.uiScale).setFontSize(`${Math.round(20 * this.uiScale)}px`);

    const btnW = Math.round(280 * this.uiScale);
    const btnH = Math.max(66, Math.round(74 * this.uiScale));
    const btnY = cy + 68 * this.uiScale;
    this.startBtnBg.clear();
    this.startBtnBg.lineStyle(6, 0x6cf2ff, 0.35);
    this.startBtnBg.strokeRoundedRect(cx - btnW / 2 - 3, btnY - btnH / 2 - 3, btnW + 6, btnH + 6, btnH / 2 + 3);
    this.startBtnBg.fillStyle(0x3a2a8c, 0.94);
    this.startBtnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, btnH / 2);
    this.startBtnBg.lineStyle(2.5, 0x8be9fd, 0.98);
    this.startBtnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, btnH / 2);
    this.startBtnText.setPosition(cx, btnY).setFontSize(`${Math.round(24 * this.uiScale)}px`);
    this.startBtnZone.setPosition(cx, btnY).setSize(btnW + 20, btnH + 20);

    // Results overlay layout
    const panelW = Math.min(540, this.viewW * 0.84);
    const panelH = Math.min(330, this.viewH * 0.78);
    this.resultsGfx.clear();
    this.resultsGfx.fillStyle(0x10143b, 0.92);
    this.resultsGfx.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 28);
    this.resultsGfx.lineStyle(3, 0xffd166, 0.9);
    this.resultsGfx.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 28);

    this.resultsTitle.setPosition(cx, cy - panelH * 0.28).setFontSize(`${Math.round(30 * this.uiScale)}px`);
    this.resultsStarsText.setPosition(cx, cy - panelH * 0.02).setFontSize(`${Math.round(48 * this.uiScale)}px`);
    this.resultsScoreText.setPosition(cx, cy + panelH * 0.14).setFontSize(`${Math.round(20 * this.uiScale)}px`);

    const rBtnW = Math.round(280 * this.uiScale);
    const rBtnH = Math.max(64, Math.round(68 * this.uiScale));
    const rBtnY = cy + panelH * 0.34;
    this.replayBtnBg.clear();
    this.replayBtnBg.fillStyle(0x3a2a8c, 0.95);
    this.replayBtnBg.fillRoundedRect(cx - rBtnW / 2, rBtnY - rBtnH / 2, rBtnW, rBtnH, rBtnH / 2);
    this.replayBtnBg.lineStyle(2.5, 0x6cf2ff, 0.95);
    this.replayBtnBg.strokeRoundedRect(cx - rBtnW / 2, rBtnY - rBtnH / 2, rBtnW, rBtnH, rBtnH / 2);
    this.replayBtnText.setPosition(cx, rBtnY).setFontSize(`${Math.round(22 * this.uiScale)}px`);
    this.replayBtnZone.setPosition(cx, rBtnY).setSize(rBtnW + 16, rBtnH + 16);

    // Rebuild speech bubble & track geometry if active
    if (this.activeTokens.length > 0 && (this.phase === 'listen' || this.phase === 'play' || this.phase === 'retry')) {
      this.rebuildSpeechBubble();
      this.computeTrackOrbPositions();
    }
  }

  private drawPlayButton(pressed: boolean): void {
    const g = this.playBtnBg;
    const x = this.playBtnX;
    const y = this.playBtnY;
    const r = this.playBtnRadius + (pressed ? 4 : 0) + this.playBtnPulse * 5;
    g.clear();

    // Neon outer glow ring
    g.lineStyle(8, 0x6cf2ff, pressed ? 0.55 : 0.25);
    g.strokeCircle(x, y, r + 5);
    g.lineStyle(3.5, 0xa78bfa, 0.85);
    g.strokeCircle(x, y, r + 2);

    // Button core gradient feel
    g.fillStyle(pressed ? 0x4f46e5 : 0x252063, 0.94);
    g.fillCircle(x, y, r);
    g.lineStyle(2.5, pressed ? 0xffd166 : 0x6cf2ff, 1);
    g.strokeCircle(x, y, r);
  }

  // =========================================================================
  // GAME FLOW & ENCOUNTERS
  // =========================================================================

  public startGame(): void {
    if (this.phase !== 'title') return;
    this.soundEngine.unlock();
    this.soundEngine.playCorrectChord(0);

    this.screenMode = 'playing';
    this.phase = 'explore';
    this.titleContainer.setVisible(false);
    this.setTopHudVisible(true);
    this.trackContainer.setVisible(true);
    this.jumpBtnContainer.setVisible(true);
    this.refreshHudLabels();
    this.fx.emitBurst(this.rinScreenX, this.groundY - 70, 0x6cf2ff, 22);
  }

  private restartJourney(): void {
    this.soundEngine.stopSpeech();
    this.soundEngine.unlock();
    this.creatureIndex = 0;
    this.score = 0;
    this.stars = 0;
    this.attemptCount = 0;
    this.comboCount = 0;
    this.worldX = 0;
    this.playerY = 0;
    this.playerVy = 0;
    this.onGround = true;
    this.finaleTimer = 0;
    this.screenMode = 'playing';
    this.phase = 'explore';
    this.soundEngine.setProgressLayer(0);

    this.resultsContainer.setVisible(false);
    this.bubbleContainer.setVisible(false);
    this.trackContainer.setVisible(true);
    this.jumpBtnContainer.setVisible(true);
    this.setTopHudVisible(true);
    this.refreshHudLabels();
  }

  private onPlayButtonDown(): void {
    if (this.phase === 'title') {
      this.startGame();
      return;
    }
    this.isHoldingPlay = true;
    this.playBtnPulse = 1;
    this.drawPlayButton(true);

    if (this.phase === 'play' || this.phase === 'finale') {
      this.triggerPlayTap();
    } else if (this.phase === 'explore') {
      this.soundEngine.playStrumNote(0.85);
      this.colorWashAlpha = Math.max(this.colorWashAlpha, 0.14);
      this.fx.emitGuitarStream(this.rinScreenX + 26, this.groundY + this.playerY - 65, true);
    }
  }

  private onPlayButtonUp(): void {
    this.isHoldingPlay = false;
    this.drawPlayButton(false);
  }

  private tryJump(): void {
    if (!this.onGround) return;
    const powered = this.isHoldingPlay || this.guitarGlowAmount > 0.35;
    this.onGround = false;
    this.playerVy = powered ? -690 : -510;
    this.soundEngine.playJump(powered);
    this.fx.emitBurst(this.rinScreenX, this.groundY - 10, powered ? 0xff7ae5 : 0x6cf2ff, powered ? 18 : 10);
  }

  private getCurrentSentence(): SentenceEntry {
    if (this.sentences.length === 0) {
      return { text: 'I want to go to Kyoto.', stress: 'I WANT to GO to ky-O-to.' };
    }
    return this.sentences[this.creatureIndex % this.sentences.length];
  }

  private beginEncounter(creature: CreatureDef): void {
    this.phase = 'approach';
    this.encounterStartWorldX = this.worldX;
    this.encounterTargetWorldX = creature.worldX - (this.creatureScreenX - this.rinScreenX);
    this.phaseTimer = 0;
    this.attemptCount = 0;
    this.jumpBtnContainer.setVisible(false);
    this.refreshHudLabels();
  }

  private startListenPhase(): void {
    const sentence = this.getCurrentSentence();
    this.activeTokens = parseStressSyllables(sentence.stress);
    this.phraseDuration = getPhraseTotalDuration(this.activeTokens);
    this.phraseTimer = 0;
    this.lastPlayedTokenIdx = -1;
    this.phase = 'listen';

    this.rebuildSpeechBubble();
    this.computeTrackOrbPositions();
    this.bubbleContainer.setVisible(true);
    this.bubblePromptText.setText('Listen!  きいてね');
    this.refreshHudLabels();

    this.soundEngine.speakSentence(sentence.text, this.activeTokens);
  }

  private startPlayPhase(): void {
    for (const t of this.activeTokens) {
      t.state = 'pending';
    }
    this.phraseTimer = 0;
    this.lastPlayedTokenIdx = -1;
    this.phase = 'play';
    this.bubblePromptText.setText('Tap ▶ on BIG beats!  大きい丸でタップ！');
    this.refreshHudLabels();
  }

  public replayCurrentSentence(): void {
    if (this.phase === 'listen' || this.phase === 'play' || this.phase === 'retry') {
      const sentence = this.getCurrentSentence();
      this.soundEngine.speakSentence(sentence.text, this.activeTokens);
      this.creaturePulse = 1.0;
    } else if (this.phase === 'explore' && this.creatureIndex < CREATURES.length) {
      const sentence = this.getCurrentSentence();
      this.soundEngine.speakSentence(sentence.text);
    }
  }

  /**
   * Public play-tap trigger (called by PLAY button, Space/Enter/Shift, canvas tap, or window.game.triggerPlayTap()).
   */
  public triggerPlayTap(): void {
    this.soundEngine.unlock();
    this.playBtnPulse = 1;

    if (this.phase === 'finale') {
      this.comboCount++;
      this.score += 50;
      this.soundEngine.playCorrectChord(this.comboCount);
      this.soundEngine.playFirework();
      this.guitarGlowAmount = 1;
      this.colorWashAlpha = 0.2;
      this.fx.emitGuitarStream(this.rinScreenX + 26, this.groundY + this.playerY - 68, true);
      this.fx.emitFirework(
        this.viewW * (0.2 + Math.random() * 0.6),
        this.viewH * (0.15 + Math.random() * 0.35)
      );
      this.creaturePulse = 1.0;
      this.refreshHudLabels();
      return;
    }

    if (this.phase !== 'play') return;

    // Find closest pending stressed token within generous timing window (±0.28s)
    const hitWindow = 0.28;
    let bestToken: SyllableToken | null = null;
    let bestDist = Infinity;
    let bestIdx = -1;

    for (let i = 0; i < this.activeTokens.length; i++) {
      const t = this.activeTokens[i];
      if (!t.stressed || t.state === 'hit') continue;
      const centerTime = t.timeSec + t.durationSec * 0.28;
      const dist = Math.abs(this.phraseTimer - centerTime);
      if (dist <= hitWindow && dist < bestDist) {
        bestDist = dist;
        bestToken = t;
        bestIdx = i;
      }
    }

    if (bestToken && bestIdx >= 0) {
      bestToken.state = 'hit';
      this.comboCount++;
      this.score += 100;
      this.stars += 1;
      this.guitarGlowAmount = 1;
      this.colorWashAlpha = 0.22;
      this.colorWashTint = CREATURES[this.creatureIndex]?.accentColor ?? 0x6cf2ff;
      this.soundEngine.playCorrectChord(this.comboCount);
      this.creaturePulse = 0.9;

      // Burst from Rin's guitar AND from the rhythm track orb & speech bubble orb!
      this.fx.emitBurst(this.rinScreenX + 32, this.groundY - 68, 0xffd166, 16);
      const trackOrb = this.trackOrbPositions[bestIdx];
      if (trackOrb) {
        this.fx.emitBurst(trackOrb.x, trackOrb.y, 0x6cf2ff, 14);
      }
      const bubbleTok = this.bubbleTokenRenders[bestIdx];
      if (bubbleTok) {
        this.fx.emitBurst(bubbleTok.x, bubbleTok.y, 0xff7ae5, 10);
      }
      this.refreshHudLabels();
    } else {
      // Soft fizzle — no punishment, no lives lost!
      this.soundEngine.playFizzle();
      this.fx.emitFizzle(this.rinScreenX + 30, this.groundY - 64);
    }
  }

  private evaluatePlayAttempt(): void {
    const stressed = this.activeTokens.filter((t) => t.stressed);
    const hits = stressed.filter((t) => t.state === 'hit').length;
    const ratio = stressed.length > 0 ? hits / stressed.length : 1;

    if (ratio >= 0.5 || this.attemptCount >= 1) {
      // Success (or second try gentle pass)!
      this.startTransformPhase();
    } else {
      // Gentle retry (max 2 tries)
      this.attemptCount++;
      this.phase = 'retry';
      this.phaseTimer = 0;
      this.bubblePromptText.setText('Nice try! One more time!  もういちど きこう！');
    }
  }

  private startTransformPhase(): void {
    const creature = CREATURES[this.creatureIndex];
    this.phase = 'transform';
    this.phaseTimer = 0;
    this.transformProgress = 0;
    this.transformType = creature.transformType;
    this.spinTimer = 1.0;
    this.stars += 2;
    this.score += 200;
    this.colorWashAlpha = 0.32;
    this.colorWashTint = creature.glowColor;

    this.soundEngine.playTransformFanfare();
    this.soundEngine.setProgressLayer(this.creatureIndex + 1);
    this.bubblePromptText.setText(`Wonderful! ${creature.name} joins the song! すごい！`);

    this.fx.emitBurst(this.creatureScreenX, this.groundY - 120, creature.glowColor, 28);
    this.fx.emitBurst(this.rinScreenX, this.groundY - 80, 0xffd166, 20);
    this.refreshHudLabels();
  }

  private finishTransformAndContinue(): void {
    this.creatureIndex++;
    this.bubbleContainer.setVisible(false);
    this.activeTokens = [];
    this.trackOrbPositions = [];

    if (this.creatureIndex >= CREATURES.length) {
      // Head straight into World 2 Cosmic Concert Finale!
      this.enterFinale();
    } else {
      this.phase = 'explore';
      this.jumpBtnContainer.setVisible(true);
      this.refreshHudLabels();
    }
  }

  private enterFinale(): void {
    this.screenMode = 'finale';
    this.phase = 'finale';
    this.finaleTimer = 0;
    this.fireworkTimer = 0;
    this.worldX = FINALE_WORLD_X;
    this.jumpBtnContainer.setVisible(false);
    this.bubbleContainer.setVisible(false);
    this.soundEngine.playTransformFanfare();
    this.soundEngine.setProgressLayer(8);
    this.refreshHudLabels();
  }

  private showResults(): void {
    this.screenMode = 'gameover';
    this.phase = 'results';
    const maxPossibleStars = CREATURES.length * 5;
    const starCount = this.stars >= maxPossibleStars * 0.65 ? 3 : this.stars >= maxPossibleStars * 0.35 ? 2 : 1;
    const starStr = '★ '.repeat(starCount).trim() + (starCount < 3 ? ' ' + '☆ '.repeat(3 - starCount).trim() : '');
    this.resultsStarsText.setText(starStr);
    this.resultsScoreText.setText(`⭐ ${this.stars} Stars   •   Score: ${this.score}`);
    this.resultsContainer.setVisible(true);
    this.trackContainer.setVisible(false);
  }

  // =========================================================================
  // SPEECH BUBBLE & BOTTOM RHYTHM TRACK RENDERING
  // =========================================================================

  private rebuildSpeechBubble(): void {
    // Destroy previous token text objects
    for (const r of this.bubbleTokenRenders) {
      r.textObj.destroy();
    }
    this.bubbleTokenRenders = [];

    const isShortPhone = this.viewH < 460;
    const creature = CREATURES[Math.min(this.creatureIndex, CREATURES.length - 1)];
    this.bubblePortrait.setTexture(creature.textureKey);
    const portScale = (isShortPhone ? 36 : 46) / Math.max(this.bubblePortrait.width, this.bubblePortrait.height);
    this.bubblePortrait.setScale(portScale);

    const stressedFont = isShortPhone ? 17 : 22;
    const weakFont = isShortPhone ? 14 : 18;
    const padX = isShortPhone ? 10 : 14;
    const portraitAreaW = isShortPhone ? 54 : 68;

    // Measure each syllable token width
    const items: { token: SyllableToken; idx: number; w: number; r: number; txt: Phaser.GameObjects.Text }[] = [];
    let totalW = portraitAreaW + 18;

    for (let i = 0; i < this.activeTokens.length; i++) {
      const t = this.activeTokens[i];
      const prev = this.activeTokens[i - 1];
      const next = this.activeTokens[i + 1];
      const sameWordPrev = prev && prev.wordIndex === t.wordIndex;
      const sameWordNext = next && next.wordIndex === t.wordIndex;
      let displayStr = t.display;
      if (!t.stressed) {
        if (sameWordPrev && prev?.stressed) displayStr = `-${displayStr}`;
        if (sameWordNext) displayStr = `${displayStr}-`;
      }

      const txt = this.add
        .text(0, 0, displayStr, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: `${t.stressed ? stressedFont : weakFont}px`,
          fontStyle: t.stressed ? 'bold' : 'normal',
          color: t.stressed ? '#ffffff' : '#dce6ff',
          stroke: t.stressed ? '#2e1a6b' : '#11163b',
          strokeThickness: t.stressed ? 4 : 3,
        })
        .setOrigin(0.5, 0.5);

      this.bubbleContainer.add(txt);

      const radius = t.stressed ? Math.max(isShortPhone ? 21 : 27, txt.width * 0.5 + (isShortPhone ? 8 : 11)) : 0;
      const itemW = t.stressed ? radius * 2 + 6 : txt.width + (sameWordNext ? 4 : 12);
      items.push({ token: t, idx: i, w: itemW, r: radius, txt });
      totalW += itemW;
    }

    totalW += padX;
    const bubbleW = Math.min(this.viewW - 36, Math.max(260, totalW));
    const bubbleH = isShortPhone ? 60 : 76;
    const bubbleCenterX = this.viewW * 0.5;
    const bubbleCenterY = Math.max(isShortPhone ? 90 : 112, this.viewH * 0.23);

    // Scale down slightly if very long sentence on narrow phone
    const fitScale = totalW > bubbleW ? (bubbleW - 20) / totalW : 1;

    // Position creature portrait at the start of the speech bubble
    const leftEdge = bubbleCenterX - bubbleW / 2;
    const portX = leftEdge + (isShortPhone ? 30 : 38);
    this.bubblePortraitRing.setPosition(portX, bubbleCenterY).setRadius(isShortPhone ? 21 : 26);
    this.bubblePortrait.setPosition(portX, bubbleCenterY);
    this.bubblePromptText.setPosition(bubbleCenterX, bubbleCenterY - bubbleH / 2 - 6);

    // Position syllable texts inside the bubble
    let cursorX = leftEdge + portraitAreaW * fitScale + 12;
    for (const item of items) {
      const cx = cursorX + (item.w * fitScale) / 2;
      item.txt.setPosition(cx, bubbleCenterY).setScale(fitScale);
      this.bubbleTokenRenders.push({
        tokenIndex: item.idx,
        x: cx,
        y: bubbleCenterY,
        radius: item.r * fitScale,
        stressed: item.token.stressed,
        textObj: item.txt,
      });
      cursorX += item.w * fitScale;
    }

    this.drawSpeechBubbleGraphics(bubbleCenterX, bubbleCenterY, bubbleW, bubbleH);
  }

  private drawSpeechBubbleGraphics(cx: number, cy: number, w: number, h: number): void {
    const g = this.bubbleGfx;
    g.clear();

    // Soft outer luminous aura
    g.lineStyle(6, 0x8b5cf6, 0.26);
    g.strokeRoundedRect(cx - w / 2 - 3, cy - h / 2 - 3, w + 6, h + 6, h / 2 + 3);

    // Translucent deep indigo speech bubble body
    g.fillStyle(0x161942, 0.88);
    g.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, h / 2);

    // Speech pointer tail toward creature on right
    const tailX = Math.min(cx + w * 0.34, this.creatureScreenX - 40);
    g.fillStyle(0x161942, 0.88);
    g.fillTriangle(tailX - 14, cy + h / 2 - 2, tailX + 12, cy + h / 2 - 2, tailX + 22, cy + h / 2 + 18);

    // Glowing cyan-violet rim
    g.lineStyle(2.5, 0x8be9fd, 0.9);
    g.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, h / 2);

    // Draw ONLY STRESSED syllables inside big glowing purple/blue circles!
    for (const r of this.bubbleTokenRenders) {
      if (!r.stressed) continue;
      const tok = this.activeTokens[r.tokenIndex];
      const isHit = tok?.state === 'hit';
      const isActive = tok?.state === 'active';

      const fillCol = isHit ? 0xffb703 : isActive ? 0x6cf2ff : 0x5b3fd9;
      const rimCol = isHit ? 0xfff3b0 : isActive ? 0xffffff : 0x8be9fd;
      const rad = r.radius * (isActive ? 1.12 : 1.0);

      g.fillStyle(fillCol, isActive || isHit ? 0.35 : 0.22);
      g.fillCircle(r.x, r.y, rad + 5);
      g.fillStyle(fillCol, 0.92);
      g.fillCircle(r.x, r.y, rad);
      g.lineStyle(2.5, rimCol, 0.98);
      g.strokeCircle(r.x, r.y, rad);
    }
  }

  private computeTrackOrbPositions(): void {
    this.trackOrbPositions = [];
    if (this.activeTokens.length === 0) return;

    const startX = this.playBtnX + this.playBtnRadius + 38;
    const endX = this.viewW - 42;
    const span = Math.max(120, endX - startX);
    const totalDur = Math.max(1, this.phraseDuration);

    for (const tok of this.activeTokens) {
      const frac = Phaser.Math.Clamp(tok.timeSec / totalDur, 0.05, 0.95);
      const x = startX + frac * span;
      const radius = tok.stressed ? (this.viewH < 460 ? 15 : 19) : this.viewH < 460 ? 6 : 8;
      this.trackOrbPositions.push({ x, y: this.playBtnY, radius, token: tok });
    }
  }

  private renderBottomRhythmTrack(): void {
    const g = this.trackGfx;
    g.clear();

    const startX = this.playBtnX + this.playBtnRadius + 14;
    const endX = this.viewW - 30;
    const y = this.playBtnY;

    // Glowing horizontal track line
    g.lineStyle(8, 0x6cf2ff, 0.16);
    g.beginPath();
    g.moveTo(startX, y);
    g.lineTo(endX, y);
    g.strokePath();

    g.lineStyle(2.5, 0x8be9fd, 0.85);
    g.beginPath();
    g.moveTo(startX, y);
    g.lineTo(endX, y);
    g.strokePath();

    if (this.phase === 'listen' || this.phase === 'play' || this.phase === 'retry') {
      // Draw syllable orbs along the line (BIG glowing orbs = stressed, small = weak)
      for (const orb of this.trackOrbPositions) {
        const tok = orb.token;
        const isHit = tok.state === 'hit';
        const isActive = tok.state === 'active';
        const r = orb.radius * (isActive ? 1.22 : 1.0);

        if (tok.stressed) {
          const glowCol = isHit ? 0xffd166 : isActive ? 0xffffff : 0x7c5cff;
          g.fillStyle(glowCol, 0.3);
          g.fillCircle(orb.x, orb.y, r + 7);
          g.fillStyle(isHit ? 0xffb703 : isActive ? 0x6cf2ff : 0x5b3fd9, 0.95);
          g.fillCircle(orb.x, orb.y, r);
          g.lineStyle(2.5, isHit ? 0xfff5c0 : 0xa5f3fc, 1);
          g.strokeCircle(orb.x, orb.y, r);
        } else {
          g.fillStyle(isActive ? 0xffffff : 0x94a3e8, isActive ? 0.95 : 0.72);
          g.fillCircle(orb.x, orb.y, r);
        }
      }

      // Playhead comet gliding along the line during listen & play
      if (this.phase === 'listen' || this.phase === 'play') {
        const frac = Phaser.Math.Clamp(this.phraseTimer / Math.max(0.1, this.phraseDuration), 0, 1);
        const span = Math.max(120, endX - 12 - (this.playBtnX + this.playBtnRadius + 38));
        const px = this.playBtnX + this.playBtnRadius + 38 + frac * span;
        g.fillStyle(0xffd166, 0.38);
        g.fillCircle(px, y, 14);
        g.fillStyle(0xffffff, 0.98);
        g.fillCircle(px, y, 6);
      }
    } else if (this.phase === 'explore') {
      // Subtle journey progress indicator along the glowing bottom line
      const prog = Phaser.Math.Clamp(this.worldX / FINALE_WORLD_X, 0, 1);
      const px = startX + prog * (endX - startX - 96);
      g.fillStyle(0xffd166, 0.35);
      g.fillCircle(px, y, 12);
      g.fillStyle(0xffd166, 0.98);
      g.fillCircle(px, y, 5);
    }
  }

  private refreshHudLabels(): void {
    const shownIdx = Math.min(this.creatureIndex + 1, CREATURES.length);
    this.pillProgress.label.setText(`⭐ ${shownIdx}/${CREATURES.length}`);
    this.pillStars.label.setText(`⭐ ${this.stars}`);
    this.pillMusic.label.setText(this.soundEngine.isMusicEnabled() ? '♫ ON' : '♫ OFF');
  }

  // =========================================================================
  // MAIN FIXED-FRIENDLY UPDATE LOOP
  // =========================================================================

  public update(_time: number, delta: number): void {
    const dtSec = Math.min(0.05, delta / 1000);
    this.stepSimulation(dtSec);
  }

  public stepSimulation(dtSec: number): void {
    this.elapsed += dtSec;
    this.pollGamepad();
    this.soundEngine.updateAmbientLayer(dtSec, this.phase === 'finale');

    // Keyboard directional checks
    const rightHeld = Boolean(this.keyRight?.isDown || this.keyD?.isDown || this.isHoldingRight);
    const leftHeld = Boolean(this.keyLeft?.isDown || this.keyA?.isDown || this.isHoldingLeft);

    // Smooth button pulse decay
    if (this.playBtnPulse > 0) {
      this.playBtnPulse = Math.max(0, this.playBtnPulse - dtSec * 4.5);
      this.drawPlayButton(this.isHoldingPlay);
    }

    // Smooth creature pulse decay
    if (this.creaturePulse > 0) {
      this.creaturePulse = Math.max(0, this.creaturePulse - dtSec * 3.2);
    }

    // Smooth guitar glow & color wash
    const targetGlow = this.isHoldingPlay || this.phase === 'finale' ? 1 : 0;
    this.guitarGlowAmount = Phaser.Math.Linear(this.guitarGlowAmount, targetGlow, Math.min(1, dtSec * 6));
    if (this.colorWashAlpha > 0) {
      this.colorWashAlpha = Math.max(0, this.colorWashAlpha - dtSec * 0.45);
    }

    let scrollDx = 0;

    // --- PHASE STATE MACHINE ---
    if (this.phase === 'title') {
      // Gentle living world animation behind title
      scrollDx = 14 * dtSec;
      this.worldX = (this.worldX + scrollDx) % 400;
    } else if (this.phase === 'explore') {
      const baseSpeed = this.isHoldingPlay ? 225 : 165;
      let speed = baseSpeed;
      if (rightHeld) speed = baseSpeed * 1.38;
      else if (leftHeld) speed = -90;

      scrollDx = speed * dtSec;
      this.worldX = Math.max(0, this.worldX + scrollDx);

      // Guitar strumming world reactions
      if (this.isHoldingPlay) {
        this.strumTimer += dtSec;
        if (this.strumTimer >= 0.28) {
          this.strumTimer = 0;
          this.soundEngine.playStrumNote(0.7);
        }
        this.colorWashAlpha = Math.max(this.colorWashAlpha, 0.12);
      }

      // Floating glowing music notes ♪ stream from crystal guitar while walking
      this.noteEmitTimer += dtSec;
      const noteInterval = this.isHoldingPlay ? 0.1 : 0.42;
      if (this.noteEmitTimer >= noteInterval) {
        this.noteEmitTimer = 0;
        this.fx.emitGuitarStream(this.rinScreenX + 24, this.groundY + this.playerY - 62, this.isHoldingPlay);
      }

      // Check creature encounter trigger
      if (this.creatureIndex < CREATURES.length) {
        const nextC = CREATURES[this.creatureIndex];
        const screenDist = nextC.worldX - this.worldX;
        if (screenDist <= this.creatureScreenX - this.rinScreenX + 40) {
          this.beginEncounter(nextC);
        }
      } else if (this.worldX >= FINALE_WORLD_X - 200) {
        this.enterFinale();
      }
    } else if (this.phase === 'approach') {
      this.phaseTimer += dtSec;
      const t = Phaser.Math.Clamp(this.phaseTimer / 0.55, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      const prevX = this.worldX;
      this.worldX = Phaser.Math.Linear(this.encounterStartWorldX, this.encounterTargetWorldX, ease);
      scrollDx = this.worldX - prevX;
      if (t >= 1) {
        this.startListenPhase();
      }
    } else if (this.phase === 'listen' || this.phase === 'play') {
      this.phraseTimer += dtSec;

      // Update active syllable token
      let currentIdx = -1;
      for (let i = 0; i < this.activeTokens.length; i++) {
        const tok = this.activeTokens[i];
        const isNow = this.phraseTimer >= tok.timeSec && this.phraseTimer < tok.timeSec + tok.durationSec;
        if (isNow) {
          currentIdx = i;
          if (tok.state !== 'hit') tok.state = 'active';
        } else if (tok.state === 'active') {
          tok.state = this.phraseTimer > tok.timeSec + tok.durationSec ? 'missed' : 'pending';
        }
      }

      if (currentIdx !== this.lastPlayedTokenIdx && currentIdx >= 0) {
        this.lastPlayedTokenIdx = currentIdx;
        const tok = this.activeTokens[currentIdx];
        if (this.phase === 'listen') {
          // Creature body pulses BIG on stressed syllables, small on weak ones!
          this.creaturePulse = tok.stressed ? 1.0 : 0.3;
          this.soundEngine.playBeatTick(tok.stressed);
          if (tok.stressed) {
            const c = CREATURES[this.creatureIndex];
            this.fx.emitBurst(this.creatureScreenX, this.groundY - 125, c.glowColor, 10);
          }
        } else {
          // Beat track during Rin's turn
          this.soundEngine.playBeatTick(tok.stressed);
        }
      }

      // Redraw speech bubble circles to reflect active/hit highlights
      if (this.bubbleTokenRenders.length > 0) {
        const isShortPhone = this.viewH < 460;
        const bubbleH = isShortPhone ? 60 : 76;
        const bubbleCenterY = Math.max(isShortPhone ? 90 : 112, this.viewH * 0.23);
        const leftX = this.bubblePortraitRing.x - (isShortPhone ? 30 : 38);
        const bubbleW = (this.viewW * 0.5 - leftX) * 2;
        this.drawSpeechBubbleGraphics(this.viewW * 0.5, bubbleCenterY, bubbleW, bubbleH);
      }

      if (this.phraseTimer >= this.phraseDuration) {
        if (this.phase === 'listen') {
          this.startPlayPhase();
        } else {
          this.evaluatePlayAttempt();
        }
      }
    } else if (this.phase === 'retry') {
      this.phaseTimer += dtSec;
      if (this.phaseTimer >= 1.1) {
        this.startListenPhase();
      }
    } else if (this.phase === 'transform') {
      this.phaseTimer += dtSec;
      this.transformProgress = Phaser.Math.Clamp(this.phaseTimer / 1.9, 0, 1);
      if (this.phaseTimer >= 2.0) {
        this.finishTransformAndContinue();
      }
    } else if (this.phase === 'finale') {
      this.finaleTimer += dtSec;
      this.fireworkTimer += dtSec;
      if (this.fireworkTimer >= 0.72) {
        this.fireworkTimer = 0;
        this.fx.emitFirework(
          this.viewW * (0.15 + Math.random() * 0.7),
          this.viewH * (0.14 + Math.random() * 0.36)
        );
        this.soundEngine.playFirework();
      }
      if (this.finaleTimer >= 9.0) {
        this.showResults();
      }
    }

    // --- JUMP PHYSICS ---
    if (!this.onGround) {
      const gravity = this.isHoldingPlay ? 1120 : 1450; // floatier jumps while playing guitar!
      this.playerVy += gravity * dtSec;
      this.playerY += this.playerVy * dtSec;
      if (this.playerY >= 0) {
        this.playerY = 0;
        this.playerVy = 0;
        this.onGround = true;
      }
    }

    // --- AMBIENT FIREFLIES & STARDUST ---
    this.fireflyTimer += dtSec;
    if (this.fireflyTimer >= 0.16) {
      this.fireflyTimer = 0;
      const palette = [0x6cf2ff, 0xffd166, 0xff7ae5, 0xa78bfa];
      const col = palette[Math.floor(Math.random() * palette.length)];
      this.fx.spawn(
        'firefly',
        Math.random() * this.viewW,
        this.viewH * (0.15 + Math.random() * 0.7),
        (Math.random() - 0.5) * 18,
        -10 - Math.random() * 16,
        2.4 + Math.random() * 1.8,
        2.6 + Math.random() * 2.4,
        col,
        0.85
      );
    }

    this.updateVisualLayers(dtSec, scrollDx);
    this.updateHeroVisuals(dtSec, scrollDx);
    this.fx.update(dtSec, scrollDx);
    this.renderBottomRhythmTrack();
  }

  private updateVisualLayers(dtSec: number, scrollDx: number): void {
    const progress = Phaser.Math.Clamp(this.worldX / FINALE_WORLD_X, 0, 1);
    const inFinale = this.phase === 'finale' || this.phase === 'results';

    // Parallax scrolling
    this.bgSkyGarden.tilePositionX += scrollDx * 0.05;
    this.bgCosmos.tilePositionX += scrollDx * 0.08;
    this.bgFarBamboo.tilePositionX += scrollDx * 0.18;
    this.bgMidBamboo.tilePositionX += scrollDx * 0.42;
    this.bgGroundFlowers.tilePositionX += scrollDx * 1.0;

    // Smooth crossfade from Sky Garden -> Cosmos -> World 2 Finale Castle
    const cosmosAlpha = inFinale ? 0 : Phaser.Math.Clamp((progress - 0.35) / 0.45, 0, 0.78);
    this.bgCosmos.setAlpha(cosmosAlpha);
    this.bgFinaleCastle.setAlpha(inFinale ? 1 : 0);

    const bambooFade = inFinale ? 0 : Phaser.Math.Clamp(1 - (progress - 0.25) / 0.45, 0, 1);
    this.bgFarBamboo.setAlpha(0.52 * bambooFade);
    this.bgMidBamboo.setAlpha(0.3 * bambooFade);
    this.bgGroundFlowers.setAlpha(inFinale ? 0.18 : 1);

    // Gentle breeze sway on top-corner purple wisteria canopies
    const sway = Math.sin(this.elapsed * 1.4) * 0.025;
    this.wisteriaLeft.setRotation(sway);
    this.wisteriaRight.setRotation(-sway);

    // Giant slow-moving cosmic koi in upper sky (Zone 2 & 3)
    const koiAlpha = inFinale ? 0.65 : Phaser.Math.Clamp((progress - 0.3) / 0.35, 0, 0.52);
    for (const k of this.bgKoiSprites) {
      k.x += k.speed * dtSec;
      if (k.x > this.viewW + 220) k.x = -220;
      k.sprite.setPosition(k.x, this.viewH * k.yFrac + Math.sin(this.elapsed * 1.3 + k.phase) * 16);
      k.sprite.setScale(0.32 * this.uiScale);
      k.sprite.setAlpha(koiAlpha);
    }

    // Floating islands with moss, pines, archway & waterfall
    for (const isl of this.islands) {
      const sx = isl.worldX - this.worldX + this.rinScreenX + 260;
      const visible = !inFinale && sx > -320 && sx < this.viewW + 320;
      isl.sprite.setVisible(visible);
      if (visible) {
        const bob = Math.sin(this.elapsed * 1.2 + isl.bobPhase) * 9;
        isl.sprite.setPosition(sx, this.groundY + isl.yOffset * this.uiScale - 125 * this.uiScale + bob);
        isl.sprite.setScale(0.46 * this.uiScale);
      }
    }

    // Interactive blooming flowers & mushrooms around Rin
    for (const b of this.blooms) {
      const sx = b.worldX - this.worldX + this.rinScreenX;
      const visible = !inFinale && sx > -120 && sx < this.viewW + 120;
      b.sprite.setVisible(visible);
      if (visible) {
        const dist = Math.abs(sx - this.rinScreenX);
        if (dist < 220 && (this.isHoldingPlay || this.guitarGlowAmount > 0.3)) {
          b.bloomLevel = Math.min(1, b.bloomLevel + dtSec * 2.5);
        }
        const sc = b.baseScale * this.uiScale * (0.78 + 0.44 * b.bloomLevel);
        b.sprite.setPosition(sx, this.groundY + 34 * this.uiScale);
        b.sprite.setScale(sc);
        b.sprite.setAlpha(0.75 + 0.25 * b.bloomLevel);
      }
    }

    // Warm-lit stone garden lanterns on right of each creature
    for (const l of this.lanterns) {
      const sx = l.worldX - this.worldX + this.rinScreenX;
      const visible = !inFinale && sx > -140 && sx < this.viewW + 140;
      l.sprite.setVisible(visible);
      l.glow.setVisible(visible);
      if (visible) {
        const lanternScale = 0.46 * this.uiScale;
        l.sprite.setPosition(sx, this.groundY + 18).setScale(lanternScale);
        const flicker = 0.22 + 0.08 * Math.sin(this.elapsed * 5.2 + l.worldX);
        l.glow.setPosition(sx, this.groundY - 56 * this.uiScale).setAlpha(flicker).setScale(this.uiScale);
      }
    }

    // 8 Giant Cosmic Creatures
    for (let i = 0; i < CREATURES.length; i++) {
      const c = CREATURES[i];
      const spr = this.creatureSprites[i];
      const aura = this.creatureAuras[i];

      if (inFinale) {
        // All 8 creatures gather in a radiant cosmic semicircle around the Castle!
        const angle = Math.PI * (0.14 + (i / (CREATURES.length - 1)) * 0.72);
        const rx = this.viewW * 0.4;
        const ry = this.viewH * 0.3;
        const cx = this.viewW * 0.5 + Math.cos(Math.PI - angle) * rx;
        const cy = this.viewH * 0.62 - Math.sin(angle) * ry + Math.sin(this.elapsed * 2.2 + i) * 10;
        const baseScale = (this.viewH * 0.24) / Math.max(spr.width, spr.height);
        const pulse = 1 + 0.14 * Math.abs(Math.sin(this.elapsed * 3.1 + i * 0.7)) + this.creaturePulse * 0.12;
        spr.setVisible(true).setPosition(cx, cy + 55).setScale(baseScale * pulse);
        spr.setFlipX(cx < this.viewW * 0.5);
        aura.setVisible(true).setPosition(cx, cy).setScale(0.75 * this.uiScale * pulse);
        continue;
      }

      const sx = c.worldX - this.worldX + this.rinScreenX;
      const visible = sx > -260 && sx < this.viewW + 260;
      spr.setVisible(visible);
      aura.setVisible(visible);
      if (visible) {
        const isCurrent = i === this.creatureIndex;
        const bob = Math.sin(this.elapsed * 2.1 + i) * 8;
        const targetH = this.viewH * 0.36;
        const baseScale = targetH / Math.max(spr.height, 256);
        const pulseMult = isCurrent ? 1 + this.creaturePulse * 0.24 : 1;
        const cy = this.groundY + c.floatOffsetY * this.uiScale + bob;

        spr.setFlipX(false);
        spr.setPosition(sx, cy + 12).setScale(baseScale * pulseMult);
        aura
          .setPosition(sx, cy - targetH * 0.45)
          .setScale(this.uiScale * (0.85 + (isCurrent ? this.creaturePulse * 0.4 : 0)))
          .setAlpha(0.18 + (isCurrent ? this.creaturePulse * 0.28 : 0));
      }
    }

    // Draw procedural aurora ribbons, neon bamboo rings, world transformations, & finale musical staff path
    this.renderAtmosphericEffects(progress, inFinale);

    // Color wash overlay
    this.colorWashRect.setFillStyle(this.colorWashTint, this.colorWashAlpha);
  }

  private renderAtmosphericEffects(progress: number, inFinale: boolean): void {
    const ag = this.auroraGfx;
    ag.clear();

    // Soft aurora ribbons across the upper sky (brighter as you climb & when playing guitar)
    const auroraAlpha = inFinale ? 0.42 : 0.14 + progress * 0.24 + this.guitarGlowAmount * 0.14;
    const ribbonColors = [0x5eead4, 0xa78bfa, 0xff7ae5];
    for (let r = 0; r < 3; r++) {
      ag.lineStyle(18 * this.uiScale, ribbonColors[r], auroraAlpha * 0.45);
      ag.beginPath();
      for (let x = 0; x <= this.viewW; x += 48) {
        const y =
          this.viewH * (0.14 + r * 0.08) +
          Math.sin(x * 0.0045 + this.elapsed * (0.7 + r * 0.25) + r) * (24 * this.uiScale);
        if (x === 0) ag.moveTo(x, y);
        else ag.lineTo(x, y);
      }
      ag.strokePath();
    }

    const wg = this.worldOverlayGfx;
    wg.clear();

    // Reactive neon rings lighting up bamboo stalks when Rin plays guitar!
    if (!inFinale && this.guitarGlowAmount > 0.15) {
      const ringAlpha = this.guitarGlowAmount * 0.55;
      for (let i = 0; i < 6; i++) {
        const rx = ((i * 230 - (this.worldX * 0.42) % 230) + this.viewW) % this.viewW;
        const ry = this.groundY - 90 - (i % 3) * 75;
        wg.lineStyle(3, i % 2 === 0 ? 0x6cf2ff : 0xff7ae5, ringAlpha);
        wg.strokeEllipse(rx, ry, 28, 10);
      }
    }

    // Creature World Transformation VFX (bridge of light / star waterfall / aurora bloom)
    if (this.phase === 'transform') {
      const tp = this.transformProgress;
      if (this.transformType === 'bridge') {
        const bx0 = this.rinScreenX;
        const bx1 = this.rinScreenX + (this.viewW - this.rinScreenX) * tp;
        wg.lineStyle(18, 0x6cf2ff, 0.35);
        wg.beginPath();
        wg.moveTo(bx0, this.groundY);
        wg.lineTo(bx1, this.groundY - 40 * tp);
        wg.strokePath();
        wg.lineStyle(5, 0xfff3b0, 0.95);
        wg.beginPath();
        wg.moveTo(bx0, this.groundY);
        wg.lineTo(bx1, this.groundY - 40 * tp);
        wg.strokePath();
      } else if (this.transformType === 'waterfall') {
        for (let i = 0; i < 14; i++) {
          const sx = this.creatureScreenX - 60 + i * 12;
          const sy = this.groundY - 260 + ((this.elapsed * 260 + i * 47) % 280);
          wg.fillStyle(i % 2 === 0 ? 0x6cf2ff : 0xffd166, 0.85 * (1 - tp * 0.3));
          wg.fillCircle(sx, sy, 4 + (i % 3) * 2);
        }
      } else {
        wg.lineStyle(6, 0xff7ae5, (1 - tp) * 0.85);
        wg.strokeCircle(this.creatureScreenX, this.groundY - 110, 40 + tp * 340);
      }
    }

    // WORLD 2 FINALE: Glowing golden TREBLE-CLEF gateway & spiralling musical staff ribbon path!
    if (inFinale) {
      const cx = this.viewW * 0.5;
      const cy = this.viewH * 0.52;

      // Spiralling ribbon of 5 glowing musical staff lines winding up to the castle
      for (let line = -2; line <= 2; line++) {
        wg.lineStyle(line === 0 ? 3.5 : 2, line === 0 ? 0xffd166 : 0x8be9fd, 0.72);
        wg.beginPath();
        for (let step = 0; step <= 40; step++) {
          const t = step / 40;
          const px = this.viewW * 0.08 + t * (cx - this.viewW * 0.08);
          const py = this.viewH * 0.88 - t * (this.viewH * 0.36) + Math.sin(t * Math.PI * 2.2 - this.elapsed * 1.4) * 24 + line * 6;
          if (step === 0) wg.moveTo(px, py);
          else wg.lineTo(px, py);
        }
        wg.strokePath();
      }

      // Glowing golden treble-clef archway portal in front of the moonlit castle
      const gateR = 66 * this.uiScale;
      wg.lineStyle(10, 0xffd166, 0.25);
      wg.strokeCircle(cx, cy, gateR + 10);
      wg.lineStyle(4, 0xfff3b0, 0.92);
      wg.strokeCircle(cx, cy, gateR);

      // Stylized golden treble-clef spiral inside the gateway
      wg.lineStyle(5, 0xffd166, 0.95);
      wg.beginPath();
      wg.moveTo(cx, cy + gateR * 0.65);
      wg.lineTo(cx, cy - gateR * 0.62);
      wg.strokePath();
      wg.strokeCircle(cx, cy + gateR * 0.14, gateR * 0.28);
      wg.strokeCircle(cx + gateR * 0.06, cy - gateR * 0.34, gateR * 0.18);
    }
  }

  private updateHeroVisuals(dtSec: number, scrollDx: number): void {
    const isMoving = Math.abs(scrollDx) > 0.45 && (this.phase === 'explore' || this.phase === 'approach');
    const inFinale = this.phase === 'finale' || this.phase === 'results';

    // Switch cleanly between animated run cycle and idle pose
    if (isMoving && this.onGround && !this.rinIsRunningAnim) {
      this.rinIsRunningAnim = true;
      this.rinSprite.play('rin_run_loop', true);
    } else if ((!isMoving || !this.onGround) && this.rinIsRunningAnim) {
      this.rinIsRunningAnim = false;
      this.rinSprite.stop();
      this.rinSprite.setTexture('rin_idle');
    }

    // Expressive squash & stretch + joyful spin!
    let sx = 1;
    let sy = 1;
    let rot = 0;

    if (this.spinTimer > 0) {
      this.spinTimer = Math.max(0, this.spinTimer - dtSec * 1.4);
      sx = Math.cos(this.spinTimer * Math.PI * 2);
      sy = 1.08;
    } else if (!this.onGround) {
      const stretch = Phaser.Math.Clamp(-this.playerVy / 1400, -0.14, 0.18);
      sx = 1 - stretch * 0.6;
      sy = 1 + stretch;
      rot = Phaser.Math.Clamp(this.playerVy / 3500, -0.12, 0.12);
    } else if (isMoving) {
      const bounce = Math.sin(this.elapsed * 14) * 0.04;
      sx = 1 + bounce;
      sy = 1 - bounce;
      rot = this.isHoldingPlay ? 0.06 : 0.03;
    } else {
      // Gentle idle sway
      const breath = Math.sin(this.elapsed * 3.1) * 0.025;
      sx = 1 + breath;
      sy = 1 - breath;
      rot = Math.sin(this.elapsed * 1.9) * 0.02;
    }

    const rinX = inFinale ? this.viewW * 0.5 : this.rinScreenX;
    const rinY = (inFinale ? this.viewH * 0.78 : this.groundY) + this.playerY + 10;

    this.rinSprite.setPosition(rinX, rinY);
    this.rinSprite.setScale(this.rinBaseScale * sx, this.rinBaseScale * sy);
    this.rinSprite.setRotation(rot);

    // Crystal guitar radiant glow aura
    const auraAlpha = 0.16 + this.guitarGlowAmount * 0.34;
    this.rinAura
      .setPosition(rinX + 18 * this.uiScale, rinY - 68 * this.uiScale)
      .setScale(this.uiScale * (0.8 + this.guitarGlowAmount * 0.55))
      .setAlpha(auraAlpha);

    // Dynamic long flowing yellow-orange comet-tail scarf
    const scarfAnchorX = rinX - 10 * this.uiScale;
    const scarfAnchorY = rinY - 94 * this.uiScale;
    this.fx.updateScarf(
      scarfAnchorX,
      scarfAnchorY,
      Math.max(40, Math.abs(scrollDx) / Math.max(0.008, dtSec)),
      this.isHoldingPlay || this.guitarGlowAmount > 0.35,
      dtSec
    );
  }

  // =========================================================================
  // WINDOW.GAME TESTING & PLAYTEST API
  // =========================================================================

  private getStateSnapshot(): GameStateSnapshot {
    const sentence = this.getCurrentSentence();
    return {
      screen: this.screenMode,
      phase: this.phase,
      creatureIndex: this.creatureIndex,
      totalCreatures: CREATURES.length,
      score: this.score,
      stars: this.stars,
      lives: 99,
      currentSentence: sentence.text,
      musicEnabled: this.soundEngine.isMusicEnabled(),
      player: {
        x: Math.round(this.worldX),
        y: Math.round(this.playerY),
        isPlayingGuitar: this.isHoldingPlay,
        onGround: this.onGround,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state(): GameStateSnapshot {
        return self.getStateSnapshot();
      },
      startGame: () => {
        self.startGame();
      },
      triggerPlayTap: () => {
        self.triggerPlayTap();
      },
      replaySentence: () => {
        self.replayCurrentSentence();
      },
      toggleMusic: () => {
        self.soundEngine.toggleMusic();
        self.refreshHudLabels();
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause: () => {
        self.scene.pause();
      },
      resume: () => {
        self.scene.resume();
      },
    };
    window.game = handle;
  }
}
