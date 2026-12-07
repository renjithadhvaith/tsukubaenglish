import Phaser from 'phaser';
import { AudioController } from '../audio';
import { buildVoyageList, KEY_WORDS } from '../missions';
import { MissionTracker } from '../missionTracker';
import {
  LANDMARKS,
  SKY_BOTTOM_Y,
  WORLD_H,
  WORLD_W,
  getRiverNorthY,
  getRiverSouthY,
  sampleKoiPosition,
} from '../riverLayout';
import { GameHandleState, GameScreen, KoiState, MissionStepType } from '../types';
import { WaterPhysics } from '../waterPhysics';

interface PointerTrack {
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  startTime: number;
  lastTime: number;
  totalDist: number;
  active: boolean;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  size: number;
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  color: number;
}

interface WaterStar {
  x: number;
  y: number;
  phase: number;
  speed: number;
  size: number;
}

interface FloatingLantern {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  baseX: number;
  swayPhase: number;
  swayAmp: number;
  riseSpeed: number;
}

export class RiverScene extends Phaser.Scene {
  private audio!: AudioController;
  private physicsSim = new WaterPhysics();
  private tracker = new MissionTracker(buildVoyageList());
  private screen: GameScreen = 'title';
  private paused = false;

  // World display objects
  private waterTile!: Phaser.GameObjects.TileSprite;
  private waterEffectsGfx!: Phaser.GameObjects.Graphics;
  private atmosphereGfx!: Phaser.GameObjects.Graphics;
  private boatShadow!: Phaser.GameObjects.Ellipse;
  private boatGlow!: Phaser.GameObjects.Image;
  private boatSprite!: Phaser.GameObjects.Image;
  private frogSprite!: Phaser.GameObjects.Image;
  private koiSprite!: Phaser.GameObjects.Sprite;
  private bankLanternGlows: Phaser.GameObjects.Image[] = [];
  private lanternPoolGlow!: Phaser.GameObjects.Image;

  // Ambient / celebration state
  private koi: KoiState = { x: 965, y: 380, angle: 0, t: 0 };
  private fireflies: Firefly[] = [];
  private sparkles: Sparkle[] = [];
  private waterStars: WaterStar[] = [];
  private skyLanterns: FloatingLantern[] = [];
  private skyLanternSpawnTimer = 0;
  private elapsedTime = 0;
  private missionProgress = 0;
  private activeStep: MissionStepType | null = null;
  // Learning Hub (Dec 2026): the instruction is drawn word-group by word-group so the destination word can glow,
  // and the boat wears small L / R signs while a direction word is the job
  private sentenceRow!: Phaser.GameObjects.Container;
  private glowTween: Phaser.Tweens.Tween | null = null;
  private sideL!: Phaser.GameObjects.Container;
  private sideR!: Phaser.GameObjects.Container;
  private pointerTracks = new Map<number, PointerTrack>();

  // HUD / UI containers (scrollFactor 0, positioned in screen coordinates)
  private hudCam!: Phaser.Cameras.Scene2D.Camera;
  private titleContainer!: Phaser.GameObjects.Container;
  private missionContainer!: Phaser.GameObjects.Container;
  private missionPillBg!: Phaser.GameObjects.Graphics;
  private missionText!: Phaser.GameObjects.Text;
  private speakerBtn!: Phaser.GameObjects.Container;
  private speakerRing!: Phaser.GameObjects.Arc;
  private progressDotsGfx!: Phaser.GameObjects.Graphics;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteIconGfx!: Phaser.GameObjects.Graphics;
  private celebrationContainer!: Phaser.GameObjects.Container;

  private uiBlockedPointerIds = new Set<number>();

  constructor() {
    super({ key: 'RiverScene' });
  }

  public preload(): void {
    this.load.image('night_mountain_sky', 'assets/backgrounds/night_mountain_sky.webp');
    this.load.image('water_tile', 'assets/backgrounds/water_tile.webp');
    this.load.image('bank_tile', 'assets/backgrounds/bank_tile.webp');

    this.load.image('paper_boat', 'assets/sprites/paper_boat.webp');
    this.load.image('bridge', 'assets/sprites/bridge.webp');
    this.load.image('torii_gate', 'assets/sprites/torii_gate.webp');
    this.load.image('island_pine', 'assets/sprites/island_pine.webp');
    this.load.image('river_rock', 'assets/sprites/river_rock.webp');
    this.load.image('frog_lilypad', 'assets/sprites/frog_lilypad.webp');
    this.load.image('stone_lantern', 'assets/sprites/stone_lantern.webp');
    this.load.image('wooden_dock', 'assets/sprites/wooden_dock.webp');
    this.load.image('sky_lantern', 'assets/sprites/sky_lantern.webp');

    this.load.spritesheet('koi_fish_swim', 'assets/sprites/koi_fish_swim_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.audio('bgm', 'assets/audio/river_night_bgm.mp3');
    this.load.audio('sfx_chime', 'assets/audio/sfx_chime.mp3');
    this.load.audio('sfx_step', 'assets/audio/sfx_step.mp3');
    this.load.audio('sfx_ripple', 'assets/audio/sfx_ripple.mp3');
    this.load.audio('sfx_swirl', 'assets/audio/sfx_swirl.mp3');
    this.load.audio('sfx_bump', 'assets/audio/sfx_bump.mp3');
    this.load.audio('sfx_celebration', 'assets/audio/sfx_celebration.mp3');
  }

  public create(): void {
    // Reset per-run state cleanly on restart
    this.screen = 'title';
    this.paused = false;
    this.elapsedTime = 0;
    this.missionProgress = 0;
    this.activeStep = null;
    this.skyLanterns = [];
    this.skyLanternSpawnTimer = 0;
    this.bankLanternGlows = [];
    this.sparkles = [];
    this.pointerTracks.clear();
    this.uiBlockedPointerIds.clear();

    this.physicsSim.reset();
    this.tracker.reset(buildVoyageList());
    this.audio = new AudioController(this);

    // Enable multi-touch (up to 5 simultaneous pointers)
    this.input.addPointer(3);

    // Create procedural helper textures (soft radial glow & masked mossy riverbanks)
    this.ensureHelperTextures();

    // Create koi swimming animation once
    if (!this.anims.exists('koi_swim')) {
      this.anims.create({
        key: 'koi_swim',
        frames: this.anims.generateFrameNumbers('koi_fish_swim', { start: 0, end: 25 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    // Build the nocturnal river world
    this.buildWorld();
    this.initAmbientParticles();

    // Build dedicated HUD camera so world zoom never blurs or offsets screen-space HUD
    this.hudCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.hudCam.setScroll(0, 0);

    // Build minimal, classroom-friendly HUD & overlays
    this.buildHud();
    this.configureCameraVisibility();

    // Setup responsive framing & resize listener
    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);

    // Setup water-only touch & mouse input
    this.setupInput();

    // Clean up listeners on shutdown
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
      this.audio.destroy();
    });
  }

  private ensureHelperTextures(): void {
    // 1. Soft radial golden glow texture (power-of-two 128x128)
    if (!this.textures.exists('soft_glow')) {
      const tex = this.textures.createCanvas('soft_glow', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255, 232, 168, 0.95)');
        grad.addColorStop(0.38, 'rgba(255, 198, 102, 0.45)');
        grad.addColorStop(0.75, 'rgba(244, 155, 68, 0.12)');
        grad.addColorStop(1, 'rgba(244, 155, 68, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
      }
    }

    // 2. Hand-painted mossy riverbanks masked from bank_tile.png
    if (!this.textures.exists('river_banks_mask')) {
      const tex = this.textures.createCanvas('river_banks_mask', WORLD_W, WORLD_H);
      if (tex) {
        const ctx = tex.getContext();
        const bankImg = this.textures.get('bank_tile').getSourceImage() as HTMLImageElement | HTMLCanvasElement;
        const pattern = bankImg ? ctx.createPattern(bankImg, 'repeat') : null;

        // Helper to trace north bank polygon
        const traceNorthBank = () => {
          ctx.beginPath();
          ctx.moveTo(0, SKY_BOTTOM_Y - 12);
          ctx.lineTo(WORLD_W, SKY_BOTTOM_Y - 12);
          for (let x = WORLD_W; x >= 0; x -= 16) {
            ctx.lineTo(x, getRiverNorthY(x));
          }
          ctx.closePath();
        };

        // Helper to trace south bank polygon
        const traceSouthBank = () => {
          ctx.beginPath();
          ctx.moveTo(0, WORLD_H);
          for (let x = 0; x <= WORLD_W; x += 16) {
            ctx.lineTo(x, getRiverSouthY(x));
          }
          ctx.lineTo(WORLD_W, WORLD_H);
          ctx.closePath();
        };

        // Draw textured north & south banks
        ctx.save();
        traceNorthBank();
        ctx.fillStyle = pattern || '#132a24';
        ctx.fill();

        // Darken bank slightly for nocturnal mood and blend top edge smoothly into mountain horizon
        const northShade = ctx.createLinearGradient(0, SKY_BOTTOM_Y - 12, 0, SKY_BOTTOM_Y + 95);
        northShade.addColorStop(0, 'rgba(8, 18, 36, 0.85)');
        northShade.addColorStop(0.45, 'rgba(10, 26, 32, 0.35)');
        northShade.addColorStop(1, 'rgba(10, 24, 30, 0.25)');
        ctx.fillStyle = northShade;
        ctx.fill();
        ctx.restore();

        ctx.save();
        traceSouthBank();
        ctx.fillStyle = pattern || '#132a24';
        ctx.fill();
        ctx.fillStyle = 'rgba(8, 22, 28, 0.34)';
        ctx.fill();
        ctx.restore();

        // Soft shoreline wet stone rim + subtle moonlit edge
        const drawShoreEdge = (getY: (x: number) => number, foamOffset: number) => {
          ctx.save();
          ctx.beginPath();
          for (let x = 0; x <= WORLD_W; x += 16) {
            const y = getY(x);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineWidth = 10;
          ctx.strokeStyle = 'rgba(14, 32, 36, 0.72)';
          ctx.stroke();

          ctx.beginPath();
          for (let x = 0; x <= WORLD_W; x += 16) {
            const y = getY(x) + foamOffset;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = 'rgba(176, 228, 240, 0.24)';
          ctx.stroke();
          ctx.restore();
        };

        drawShoreEdge(getRiverNorthY, 5);
        drawShoreEdge(getRiverSouthY, -5);

        tex.refresh();
      }
    }
  }

  private buildWorld(): void {
    // Extended midnight backdrop behind everything so wide/tall screens never show bare edges
    this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W * 3, WORLD_H * 3, 0x081326).setDepth(-10);

    // Distant night sky + prominent mountain peak silhouette at the top
    const sky = this.add.image(WORLD_W / 2, 102, 'night_mountain_sky');
    sky.setDisplaySize(WORLD_W + 40, 210);
    sky.setDepth(16);

    // Seamless river water surface (starts cleanly below the mountain horizon)
    this.waterTile = this.add.tileSprite(
      WORLD_W / 2,
      SKY_BOTTOM_Y + (WORLD_H - SKY_BOTTOM_Y) / 2,
      WORLD_W + 80,
      WORLD_H - SKY_BOTTOM_Y + 20,
      'water_tile'
    );
    this.waterTile.setDepth(10);
    this.waterTile.setTileScale(0.65, 0.65);

    // Hand-painted mossy riverbanks
    const banks = this.add.image(WORLD_W / 2, WORLD_H / 2, 'river_banks_mask');
    banks.setDepth(15);

    // Subtle extended dark mossy south margin below WORLD_H for taller tablet viewports
    this.add.rectangle(WORLD_W / 2, WORLD_H + 350, WORLD_W * 3, 700, 0x0b1d1c).setDepth(14);

    // Warm paper lanterns glowing along both banks + water reflections
    for (const pos of LANDMARKS.bankLanterns) {
      const glow = this.add.image(pos.x, pos.y, 'soft_glow').setDepth(21);
      glow.setScale(0.75);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      glow.setAlpha(0.55);
      this.bankLanternGlows.push(glow);

      // Soft warm reflection shimmering in the water
      const reflectY = pos.y < 500 ? pos.y + 42 : pos.y - 36;
      const reflect = this.add.image(pos.x, reflectY, 'soft_glow').setDepth(13);
      reflect.setScale(0.65, 0.25);
      reflect.setBlendMode(Phaser.BlendModes.ADD);
      reflect.setAlpha(0.28);

      const lantern = this.add.image(pos.x, pos.y, 'sky_lantern').setDepth(22);
      lantern.setScale(0.13);
    }

    // Dynamic water effects layer (currents, ripples, wake, mission rings, star reflections)
    this.waterEffectsGfx = this.add.graphics().setDepth(25);

    // Bridge underside shadow on the water
    const bridgeShadow = this.add
      .ellipse(LANDMARKS.bridge.x + 8, LANDMARKS.bridge.y + 6, 128, 435, 0x040b18, 0.38)
      .setDepth(26);
    bridgeShadow.setRotation(0.02);

    // Torii gate warm red reflection on the water
    const toriiRefl = this.add
      .ellipse(LANDMARKS.torii.x, LANDMARKS.torii.y + 26, 126, 48, 0x99261b, 0.22)
      .setDepth(24);
    toriiRefl.setRotation(-0.14);

    // 1. Wooden Dock (Start & Home)
    const dock = this.add.image(LANDMARKS.dock.x, LANDMARKS.dock.y, 'wooden_dock').setDepth(28);
    dock.setScale(0.46);
    const dockGlow = this.add.image(LANDMARKS.dock.x + 62, LANDMARKS.dock.y - 26, 'soft_glow').setDepth(29);
    dockGlow.setScale(0.52).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55);
    this.bankLanternGlows.push(dockGlow);

    // 2. Frog on a Lily Pad
    this.frogSprite = this.add.image(LANDMARKS.frog.x, LANDMARKS.frog.y, 'frog_lilypad').setDepth(29);
    this.frogSprite.setScale(0.36);

    // 3. Orange Koi Fish (animated spritesheet)
    const koiStart = sampleKoiPosition(0);
    this.koi = { x: koiStart.x, y: koiStart.y, angle: koiStart.angle, t: 0 };
    this.koiSprite = this.add.sprite(this.koi.x, this.koi.y, 'koi_fish_swim', 0).setDepth(29);
    this.koiSprite.setScale(0.24);
    this.koiSprite.play('koi_swim');

    // 4. Two Big Rocks Close Together
    const rockA = this.add.image(LANDMARKS.rocks.rockA.x, LANDMARKS.rocks.rockA.y, 'river_rock').setDepth(31);
    rockA.setScale(0.36).setRotation(-0.2);
    const rockB = this.add.image(LANDMARKS.rocks.rockB.x, LANDMARKS.rocks.rockB.y, 'river_rock').setDepth(31);
    rockB.setScale(0.38).setRotation(0.55);

    // 5. Small Island with Pine Tree
    const island = this.add.image(LANDMARKS.island.x, LANDMARKS.island.y, 'island_pine').setDepth(32);
    island.setScale(0.56);

    // 6. Stone Lantern on the Bank + warm water glow pool
    this.lanternPoolGlow = this.add
      .image(LANDMARKS.stoneLantern.targetX, LANDMARKS.stoneLantern.targetY, 'soft_glow')
      .setDepth(24);
    this.lanternPoolGlow.setScale(1.35, 0.82).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.42);
    const lanternBankGlow = this.add
      .image(LANDMARKS.stoneLantern.x, LANDMARKS.stoneLantern.y - 4, 'soft_glow')
      .setDepth(32);
    lanternBankGlow.setScale(0.95).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.6);
    this.bankLanternGlows.push(lanternBankGlow);

    const stoneLantern = this.add
      .image(LANDMARKS.stoneLantern.x, LANDMARKS.stoneLantern.y, 'stone_lantern')
      .setDepth(33);
    stoneLantern.setScale(0.42);

    // Player's White Folded Origami Paper Boat
    this.boatShadow = this.add
      .ellipse(this.physicsSim.boat.x + 3, this.physicsSim.boat.y + 6, 62, 34, 0x040b18, 0.42)
      .setDepth(35);
    this.boatGlow = this.add.image(this.physicsSim.boat.x, this.physicsSim.boat.y, 'soft_glow').setDepth(36);
    this.boatGlow.setScale(0.65).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.18);
    this.boatSprite = this.add.image(this.physicsSim.boat.x, this.physicsSim.boat.y, 'paper_boat').setDepth(37);
    const mkSide = (t: string, c: number) => {
      const k = this.add.container(0, 0).setDepth(39).setVisible(false);
      k.add([this.add.circle(0, 0, 15, c, 0.92).setStrokeStyle(2, 0xffffff, 0.9),
        this.add.text(0, 1, t, { fontFamily: 'VarelaRound, sans-serif', fontSize: '18px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5)]);
      return k;
    };
    this.sideL = mkSide('L', 0x2f7de1);
    this.sideR = mkSide('R', 0xe1572f);
    // Elongated origami hull proportion pointing cleanly in direction of travel
    this.boatSprite.setScale(0.29, 0.19);

    // 7. Red Arched Bridge (rendered ABOVE boat so boat visibly glides underneath!)
    const bridge = this.add.image(LANDMARKS.bridge.x, LANDMARKS.bridge.y, 'bridge').setDepth(44);
    bridge.setDisplaySize(154, 468);

    // 8. Red Torii Gate Standing in the Water (rendered ABOVE boat so boat passes cleanly through!)
    const torii = this.add.image(LANDMARKS.torii.x, LANDMARKS.torii.y - 24, 'torii_gate').setDepth(44);
    torii.setScale(0.64);
    torii.setRotation(-0.14);

    // Fireflies & sparkles graphics layer
    this.atmosphereGfx = this.add.graphics().setDepth(55);
  }

  private initAmbientParticles(): void {
    this.fireflies = [];
    for (let i = 0; i < 28; i++) {
      this.fireflies.push({
        x: 60 + Math.random() * (WORLD_W - 120),
        y: 170 + Math.random() * (WORLD_H - 210),
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI * 2,
        speed: 1.4 + Math.random() * 1.8,
        size: 2.2 + Math.random() * 2.4,
      });
    }

    // Twinkling stars reflected on the calm river water
    this.waterStars = [];
    for (let i = 0; i < 42; i++) {
      const sx = 90 + Math.random() * (WORLD_W - 180);
      const ny = getRiverNorthY(sx) + 28;
      const sy = getRiverSouthY(sx) - 28;
      if (sy > ny + 20) {
        this.waterStars.push({
          x: sx,
          y: ny + Math.random() * (sy - ny),
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 2.2,
          size: 1.4 + Math.random() * 1.8,
        });
      }
    }
  }

  private buildHud(): void {
    // 1. Title Overlay (over live animated river)
    this.titleContainer = this.add.container(0, 0).setDepth(100);

    const titlePlaque = this.add.graphics();
    titlePlaque.fillStyle(0x09162e, 0.72);
    titlePlaque.fillRoundedRect(-295, -108, 590, 218, 28);
    titlePlaque.lineStyle(2, 0xe9c46a, 0.55);
    titlePlaque.strokeRoundedRect(-295, -108, 590, 218, 28);

    const titleText = this.add
      .text(0, -48, 'Paper Boat River', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '54px',
        color: '#fff8e7',
        shadow: { offsetX: 0, offsetY: 3, color: '#040a18', blur: 10, fill: true },
      })
      .setOrigin(0.5);

    const playBtn = this.createPillButton(0, 44, 190, 62, 'Play', () => {
      this.startVoyage();
    });

    this.titleContainer.add([titlePlaque, titleText, playBtn]);

    // 2. Playing Mission Banner (top center: big friendly instruction + replay speaker icon)
    this.missionContainer = this.add.container(0, 0).setDepth(100).setVisible(false);

    this.missionPillBg = this.add.graphics();
    this.missionText = this.add
      .text(-26, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '32px',
        color: '#fff9eb',
        align: 'center',
        shadow: { offsetX: 0, offsetY: 2, color: '#050c1a', blur: 4, fill: true },
      })
      .setOrigin(0.5);

    // Replay speaker button right beside the instruction
    this.speakerBtn = this.add.container(0, 0);
    this.speakerRing = this.add.circle(0, 0, 27, 0xe9c46a, 0.16);
    const speakerCircle = this.add.circle(0, 0, 24, 0x162d54, 0.95).setStrokeStyle(2, 0xf3d485, 0.85);
    const speakerIcon = this.add.graphics();
    this.drawSpeakerIcon(speakerIcon, false);
    this.speakerBtn.add([this.speakerRing, speakerCircle, speakerIcon]);
    this.speakerBtn.setSize(56, 56);
    this.speakerBtn.setInteractive({ useHandCursor: true });
    this.speakerBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.uiBlockedPointerIds.add(pointer.id);
      this.audio.unlockAndStartBgm();
      this.audio.replaySpeech();
      this.pulseSpeakerButton();
    });
    this.speakerBtn.on('pointerover', () => this.speakerBtn.setScale(1.08));
    this.speakerBtn.on('pointerout', () => this.speakerBtn.setScale(1.0));

    // Tiny glowing lantern progress dots beneath the banner
    this.progressDotsGfx = this.add.graphics();

    this.sentenceRow = this.add.container(0, 0);
    this.missionText.setVisible(false); // kept only to measure; the row below draws the words
    this.missionContainer.add([this.missionPillBg, this.missionText, this.sentenceRow, this.speakerBtn, this.progressDotsGfx]);

    // 3. Top-right small Mute icon button
    this.muteBtn = this.add.container(0, 0).setDepth(105);
    const muteBg = this.add.circle(0, 0, 22, 0x0b1832, 0.78).setStrokeStyle(1.8, 0xe9c46a, 0.55);
    this.muteIconGfx = this.add.graphics();
    this.drawSpeakerIcon(this.muteIconGfx, false, 0.82);
    this.muteBtn.add([muteBg, this.muteIconGfx]);
    this.muteBtn.setSize(48, 48);
    this.muteBtn.setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.uiBlockedPointerIds.add(pointer.id);
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.muteIconGfx.clear();
      this.drawSpeakerIcon(this.muteIconGfx, muted, 0.82);
    });
    this.muteBtn.on('pointerover', () => this.muteBtn.setScale(1.08));
    this.muteBtn.on('pointerout', () => this.muteBtn.setScale(1.0));

    // 4. Happy Ending Celebration Overlay
    this.celebrationContainer = this.add.container(0, 0).setDepth(100).setVisible(false);
    const celBg = this.add.graphics();
    celBg.fillStyle(0x09162e, 0.76);
    celBg.fillRoundedRect(-245, -88, 490, 178, 26);
    celBg.lineStyle(2, 0xf3d485, 0.65);
    celBg.strokeRoundedRect(-245, -88, 490, 178, 26);

    const celTitle = this.add
      .text(0, -34, 'Welcome Home!', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '46px',
        color: '#fff6dc',
        shadow: { offsetX: 0, offsetY: 2, color: '#040a18', blur: 8, fill: true },
      })
      .setOrigin(0.5);

    const replayBtn = this.createPillButton(0, 38, 210, 56, 'Sail Again', () => {
      this.startVoyage();
    });

    this.celebrationContainer.add([celBg, celTitle, replayBtn]);
  }

  private createPillButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    const drawBg = (hovered: boolean) => {
      bg.clear();
      bg.fillStyle(hovered ? 0xf6cf71 : 0xe9b953, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      bg.lineStyle(2.5, 0xfff4d2, 0.9);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    };
    drawBg(false);

    const txt = this.add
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
      this.uiBlockedPointerIds.add(pointer.id);
      container.setScale(0.97);
      onClick();
    });
    return container;
  }

  private drawSpeakerIcon(g: Phaser.GameObjects.Graphics, muted: boolean, scale = 1): void {
    g.fillStyle(0xfff6dc, 1);
    // Speaker cone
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
      g.lineStyle(2.2 * scale, 0xf3d485, 0.95);
      g.beginPath();
      g.arc(3 * scale, 0, 6 * scale, -0.68, 0.68);
      g.strokePath();
      g.beginPath();
      g.arc(3 * scale, 0, 10.5 * scale, -0.72, 0.72);
      g.strokePath();
    }
  }

  private configureCameraVisibility(): void {
    const hudObjects: Phaser.GameObjects.GameObject[] = [
      this.titleContainer,
      this.missionContainer,
      this.muteBtn,
      this.celebrationContainer,
    ];
    // Main camera renders world only; HUD camera renders HUD only
    this.cameras.main.ignore(hudObjects);
    this.hudCam.ignore(this.children.list.filter((obj) => !hudObjects.includes(obj)));
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const vw = Math.max(320, gameSize.width);
    const vh = Math.max(240, gameSize.height);

    // Fit the full 1600x900 winding river + mountain silhouette cleanly in any viewport
    const zoom = Math.min(vw / WORLD_W, vh / WORLD_H);
    this.cameras.main.setViewport(0, 0, vw, vh);
    this.cameras.main.setZoom(zoom);
    this.cameras.main.centerOn(WORLD_W / 2, WORLD_H / 2);

    this.hudCam.setViewport(0, 0, vw, vh);
    this.hudCam.setScroll(0, 0);

    // Responsive HUD scale for classroom TVs (1280-1920+) and narrower editor panes (~820px)
    const uiScale = Phaser.Math.Clamp(Math.min(vw / 1280, vh / 720), 0.64, 1.15);

    this.titleContainer.setPosition(vw / 2, vh * 0.48).setScale(uiScale);
    this.missionContainer.setPosition(vw / 2, Math.max(46, 54 * uiScale)).setScale(uiScale);
    this.muteBtn.setPosition(vw - Math.max(32, 38 * uiScale), Math.max(32, 38 * uiScale)).setScale(uiScale);
    this.celebrationContainer.setPosition(vw / 2, vh * 0.48).setScale(uiScale);

    this.layoutMissionBanner();
  }

  /** Draws the instruction with its destination / direction word glowing (the job now), done words soft green. */
  private drawSentenceRow(sentence: string, steps: MissionStepType[], stepIndex: number): number {
    if (this.glowTween) { this.glowTween.stop(); this.glowTween = null; }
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
      segs.push({ t: sentence.slice(at, at + key.length), kind: i < stepIndex ? 'done' : i === stepIndex ? 'active' : 'later' });
      cursor = at + key.length;
    });
    if (cursor < sentence.length) segs.push({ t: sentence.slice(cursor), kind: 'plain' });
    let x = 0;
    for (const sg of segs) {
      const style: Phaser.Types.GameObjects.Text.TextStyle = {
        fontFamily: 'VarelaRound, sans-serif', fontSize: '32px',
        color: sg.kind === 'active' ? '#FFF1B8' : sg.kind === 'done' ? '#9BE7A8' : sg.kind === 'later' ? '#F3D9A0' : '#fff9eb',
        fontStyle: sg.kind === 'active' ? 'bold' : 'normal',
        shadow: sg.kind === 'active'
          ? { offsetX: 0, offsetY: 0, color: '#FFB238', blur: 16, fill: true, stroke: true }
          : { offsetX: 0, offsetY: 2, color: '#050c1a', blur: 4, fill: true },
      };
      if (sg.kind === 'active') x += 6;
      const tx = this.add.text(x, 0, sg.t, style).setOrigin(0, 0.5);
      if (sg.kind === 'active') {
        // a warm glowing lozenge behind the word, breathing with it
        const pad = 5, w = tx.width + pad * 2, h = tx.height + 2;
        const halo = this.add.graphics();
        halo.fillStyle(0xffb238, 0.28).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        halo.lineStyle(2, 0xffd86b, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        halo.setPosition(x + tx.width / 2, 0);
        this.sentenceRow.add(halo);
        this.sentenceRow.add(tx);
        tx.setOrigin(0.5, 0.5).setX(x + tx.width / 2);
        this.glowTween = this.tweens.add({ targets: [tx, halo], scale: { from: 1, to: 1.07 }, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      } else {
        this.sentenceRow.add(tx);
      }
      x += tx.width + (sg.kind === 'active' ? 6 : 0);
    }
    return x;
  }

  private layoutMissionBanner(): void {
    const m = this.tracker.getCurrentMission();
    const sentence = m ? m.sentence : '';
    this.missionText.setText(sentence);
    const rowW = this.drawSentenceRow(m ? m.sentence : '', m ? m.steps : [], this.tracker.stepIndex);

    const textW = Math.max(220, rowW);
    const speakerSpace = 68;
    const padX = 30;
    const pillW = textW + speakerSpace + padX * 2;
    const pillH = 66;

    this.missionPillBg.clear();
    this.missionPillBg.fillStyle(0x0a1730, 0.84);
    this.missionPillBg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
    this.missionPillBg.lineStyle(2, 0xe9c46a, 0.65);
    this.missionPillBg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);

    this.missionText.setPosition(-speakerSpace / 2 + 4, 0);
    this.sentenceRow.setPosition(-speakerSpace / 2 + 4 - rowW / 2, 0);
    this.speakerBtn.setPosition(pillW / 2 - 42, 0);

    // Draw tiny glowing lantern voyage progress beads cleanly below the pill
    const total = this.tracker.getTotalMissions();
    const completed = this.tracker.completedCount;
    const spacing = 18;
    const startX = -((total - 1) * spacing) / 2;
    const dotY = pillH / 2 + 14;

    this.progressDotsGfx.clear();
    for (let i = 0; i < total; i++) {
      const dx = startX + i * spacing;
      const isHome = i === total - 1;
      if (i < completed) {
        this.progressDotsGfx.fillStyle(0xf8d26a, 0.95);
        this.progressDotsGfx.fillCircle(dx, dotY, isHome ? 5.2 : 4.2);
      } else if (i === completed) {
        this.progressDotsGfx.fillStyle(0xfff5d6, 0.9);
        this.progressDotsGfx.fillCircle(dx, dotY, isHome ? 5.8 : 4.8);
        this.progressDotsGfx.lineStyle(1.5, 0xf8d26a, 0.85);
        this.progressDotsGfx.strokeCircle(dx, dotY, isHome ? 8 : 7);
      } else {
        this.progressDotsGfx.fillStyle(0x7fa0c8, 0.36);
        this.progressDotsGfx.fillCircle(dx, dotY, isHome ? 4.4 : 3.4);
      }
    }
  }

  private pulseSpeakerButton(): void {
    this.tweens.killTweensOf(this.speakerRing);
    this.speakerRing.setScale(1).setAlpha(0.55);
    this.tweens.add({
      targets: this.speakerRing,
      scale: 1.55,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
    });
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();

      if (this.uiBlockedPointerIds.has(pointer.id)) {
        return;
      }
      if (this.screen === 'title') {
        this.startVoyage();
        return;
      }
      if (this.screen !== 'playing' || this.paused) return;

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      // Never touch the boat directly: steering only starts on the water
      if (this.physicsSim.isTouchingBoat(worldPt.x, worldPt.y)) {
        return;
      }

      const now = this.time.now;
      this.pointerTracks.set(pointer.id, {
        startX: worldPt.x,
        startY: worldPt.y,
        lastX: worldPt.x,
        lastY: worldPt.y,
        startTime: now,
        lastTime: now,
        totalDist: 0,
        active: true,
      });
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      const track = this.pointerTracks.get(pointer.id);
      if (!track || !track.active || !pointer.isDown) return;

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const dx = worldPt.x - track.lastX;
      const dy = worldPt.y - track.lastY;
      const dist = Math.hypot(dx, dy);

      if (dist >= 6) {
        const now = this.time.now;
        const dt = Math.max(0.014, (now - track.lastTime) / 1000);
        const created = this.physicsSim.addCurrentStroke(worldPt.x, worldPt.y, dx, dy, dt);
        if (created) {
          this.audio.playSfx('swirl', Math.min(1, dist / 28));
        }
        track.totalDist += dist;
        track.lastX = worldPt.x;
        track.lastY = worldPt.y;
        track.lastTime = now;
      }
    });

    const handleUp = (pointer: Phaser.Input.Pointer) => {
      if (this.uiBlockedPointerIds.has(pointer.id)) {
        this.uiBlockedPointerIds.delete(pointer.id);
        return;
      }
      const track = this.pointerTracks.get(pointer.id);
      this.pointerTracks.delete(pointer.id);
      if (!track || !track.active || this.screen !== 'playing' || this.paused) return;

      const elapsed = this.time.now - track.startTime;
      // Quick tap on water -> expanding ripple that gently pushes boat away
      if (track.totalDist < 20 && elapsed < 300) {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        if (this.physicsSim.addTapRipple(worldPt.x, worldPt.y)) {
          this.audio.playSfx('ripple');
        }
      }
    };

    this.input.on('pointerup', handleUp);
    this.input.on('pointerupoutside', handleUp);
  }

  public startVoyage(): void {
    this.audio.unlockAndStartBgm();
    this.clearSkyLanterns();
    this.physicsSim.reset();
    this.tracker.reset(buildVoyageList());
    this.missionProgress = 0;
    this.activeStep = this.tracker.getCurrentStep();
    this.screen = 'playing';

    this.titleContainer.setVisible(false);
    this.celebrationContainer.setVisible(false);
    this.missionContainer.setVisible(true);

    this.layoutMissionBanner();
    const first = this.tracker.getCurrentMission();
    if (first) {
      this.audio.speak(first.sentence);
      this.pulseSpeakerButton();
    }
  }

  public replaySpeech(): void {
    this.audio.unlockAndStartBgm();
    this.audio.replaySpeech();
    this.pulseSpeakerButton();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getDebugState(): GameHandleState {
    const m = this.tracker.getCurrentMission();
    const b = this.physicsSim.boat;
    return {
      screen: this.screen,
      score: this.tracker.completedCount,
      missionIndex: this.tracker.missionIndex,
      totalMissions: this.tracker.getTotalMissions(),
      currentSentence: m ? m.sentence : '',
      currentStep: this.tracker.getCurrentStep(),
      stepIndex: this.tracker.stepIndex,
      muted: this.audio.isMuted(),
      player: {
        x: Math.round(b.x),
        y: Math.round(b.y),
        vx: Math.round(b.vx),
        vy: Math.round(b.vy),
        angle: Number(b.angle.toFixed(2)),
      },
    };
  }

  /** Deterministic simulation stepping used by both Phaser update() and window.game.sim(sec). */
  public stepSimulation(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    this.elapsedTime += clampedDt;

    // 1. Gently scroll water surface
    this.waterTile.tilePositionX -= clampedDt * 9;
    this.waterTile.tilePositionY += Math.sin(this.elapsedTime * 0.4) * clampedDt * 2;

    // 2. Swim orange koi fish smoothly along its river loop
    this.koi.t += clampedDt * 0.28;
    const koiPose = sampleKoiPosition(this.koi.t);
    this.koi.x = koiPose.x;
    this.koi.y = koiPose.y;
    this.koi.angle = koiPose.angle;
    this.koiSprite.setPosition(this.koi.x, this.koi.y);
    this.koiSprite.setRotation(this.koi.angle);

    // 3. Gently bob frog on its lily pad
    this.frogSprite.setPosition(
      LANDMARKS.frog.x + Math.sin(this.elapsedTime * 1.1) * 2.2,
      LANDMARKS.frog.y + Math.cos(this.elapsedTime * 1.4) * 1.8
    );
    this.frogSprite.setRotation(Math.sin(this.elapsedTime * 0.8) * 0.05);

    // 4. Flicker warm bank lanterns softly
    for (let i = 0; i < this.bankLanternGlows.length; i++) {
      const g = this.bankLanternGlows[i];
      g.setAlpha(0.48 + Math.sin(this.elapsedTime * 2.6 + i * 1.7) * 0.1);
    }
    this.lanternPoolGlow.setAlpha(0.36 + Math.sin(this.elapsedTime * 2.1) * 0.08);

    // 5. Step water & boat physics
    const stepRes = this.physicsSim.step(clampedDt);
    if (stepRes.bumped) {
      this.audio.playSfx('bump', Math.min(1, stepRes.speed / 120));
    }

    // Sync boat display objects with gentle bobbing and completion glow
    const boat = this.physicsSim.boat;
    const bobScale = 1 + Math.sin(boat.bobPhase) * 0.032;
    const bobOffsetY = Math.sin(boat.bobPhase * 0.9) * 1.6;
    this.boatSprite.setPosition(boat.x, boat.y + bobOffsetY);
    this.boatSprite.setRotation(boat.angle);
    this.boatSprite.setScale(0.29 * bobScale, 0.19 * bobScale);

    this.boatShadow.setPosition(boat.x + 3, boat.y + 6 + bobOffsetY * 0.4);
    this.boatShadow.setRotation(boat.angle);

    const dirStep = this.screen === 'playing' && (this.activeStep === 'turn_left' || this.activeStep === 'turn_right' || this.activeStep === 'go_straight');
    this.sideL.setVisible(dirStep); this.sideR.setVisible(dirStep);
    if (dirStep) { // the boat's own left / right (screen y points down)
      const lx = Math.sin(boat.angle), ly = -Math.cos(boat.angle);
      this.sideL.setPosition(boat.x + lx * 36, boat.y + ly * 36 + bobOffsetY);
      this.sideR.setPosition(boat.x - lx * 36, boat.y - ly * 36 + bobOffsetY);
      const pl = this.activeStep === 'turn_left' ? 1.15 + Math.sin(this.elapsedTime * 6) * 0.12 : 1;
      const pr = this.activeStep === 'turn_right' ? 1.15 + Math.sin(this.elapsedTime * 6) * 0.12 : 1;
      this.sideL.setScale(pl).setAlpha(this.activeStep === 'turn_right' ? 0.55 : 1);
      this.sideR.setScale(pr).setAlpha(this.activeStep === 'turn_left' ? 0.55 : 1);
    }
    this.boatGlow.setPosition(boat.x, boat.y);
    if (boat.glowTimer > 0) {
      const pulse = 0.55 + Math.sin(this.elapsedTime * 10) * 0.2;
      this.boatGlow.setAlpha(Math.min(0.95, boat.glowTimer * 0.65 * pulse));
      this.boatGlow.setScale(1.15 + Math.sin(this.elapsedTime * 8) * 0.12);
    } else {
      this.boatGlow.setAlpha(0.16);
      this.boatGlow.setScale(0.62);
    }

    // 6. Check genuine mission completion during gameplay
    if (this.screen === 'playing') {
      const mRes = this.tracker.update(clampedDt, boat, this.koi);
      this.missionProgress = mRes.progress;
      this.activeStep = mRes.activeStep;

      if (mRes.stepCompleted) {
        this.physicsSim.triggerBoatGlow(1.9);
        this.spawnSparkleBurst(boat.x, boat.y, mRes.missionCompleted ? 26 : 14);

        if (mRes.voyageCompleted) {
          this.onVoyageCompleted();
        } else if (mRes.missionCompleted) {
          this.audio.playSfx('chime');
          this.layoutMissionBanner();
          const next = this.tracker.getCurrentMission();
          if (next) {
            // Brief calm pause before speaking the next English instruction
            this.time.delayedCall(650, () => {
              if (this.screen === 'playing') {
                this.audio.speak(next.sentence);
                this.pulseSpeakerButton();
              }
            });
          }
        } else {
          // First part of a 2-step mission completed!
          this.audio.playSfx('step');
          this.layoutMissionBanner(); // the next word starts to glow
        }
      }
    }

    // 7. Update floating sky lanterns during the happy ending celebration
    if (this.screen === 'celebration') {
      this.updateSkyLanterns(clampedDt);
    }

    // 8. Update fireflies & sparkles
    this.updateFirefliesAndSparkles(clampedDt);

    // 9. Render dynamic water visuals & atmosphere
    this.renderWaterEffects();
    this.renderAtmosphere();
  }

  private onVoyageCompleted(): void {
    this.screen = 'celebration';
    this.missionContainer.setVisible(false);
    this.audio.playSfx('celebration');

    // Launch initial wave of glowing paper lanterns floating up into the night sky
    for (let i = 0; i < 18; i++) {
      this.spawnSkyLantern(120 + Math.random() * (WORLD_W - 240), 560 + Math.random() * 340);
    }

    this.time.delayedCall(1200, () => {
      if (this.screen === 'celebration') {
        this.celebrationContainer.setVisible(true);
      }
    });
  }

  private spawnSkyLantern(x: number, y: number): void {
    const scale = 0.16 + Math.random() * 0.16;
    const glow = this.add.image(x, y, 'soft_glow').setDepth(59);
    glow.setScale(scale * 4.5).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.5);
    const sprite = this.add.image(x, y, 'sky_lantern').setDepth(60);
    sprite.setScale(scale);

    // Ensure HUD camera ignores world lanterns
    this.hudCam.ignore([glow, sprite]);

    this.skyLanterns.push({
      sprite,
      glow,
      baseX: x,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 12 + Math.random() * 22,
      riseSpeed: 28 + Math.random() * 34,
    });
  }

  private updateSkyLanterns(dt: number): void {
    this.skyLanternSpawnTimer += dt;
    if (this.skyLanternSpawnTimer >= 0.45 && this.skyLanterns.length < 44) {
      this.skyLanternSpawnTimer = 0;
      const sx = 90 + Math.random() * (WORLD_W - 180);
      this.spawnSkyLantern(sx, WORLD_H + 40);
    }

    for (let i = this.skyLanterns.length - 1; i >= 0; i--) {
      const l = this.skyLanterns[i];
      l.swayPhase += dt * 1.2;
      const ny = l.sprite.y - l.riseSpeed * dt;
      const nx = l.baseX + Math.sin(l.swayPhase) * l.swayAmp;
      l.sprite.setPosition(nx, ny);
      l.glow.setPosition(nx, ny);
      l.glow.setAlpha(0.42 + Math.sin(l.swayPhase * 2.1) * 0.12);

      if (ny < -90) {
        l.sprite.destroy();
        l.glow.destroy();
        this.skyLanterns.splice(i, 1);
      }
    }
  }

  private clearSkyLanterns(): void {
    for (const l of this.skyLanterns) {
      l.sprite.destroy();
      l.glow.destroy();
    }
    this.skyLanterns = [];
  }

  private spawnSparkleBurst(x: number, y: number, count: number): void {
    const palette = [0xfff6d6, 0xf8d26a, 0x9be7ff, 0xffc773];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 35 + Math.random() * 95;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        age: 0,
        maxAge: 0.75 + Math.random() * 0.65,
        size: 3 + Math.random() * 3.5,
        color: palette[i % palette.length],
      });
    }
  }

  private updateFirefliesAndSparkles(dt: number): void {
    for (const f of this.fireflies) {
      f.phase += dt * f.speed;
      f.x += (f.vx + Math.sin(f.phase * 0.7) * 10) * dt;
      f.y += (f.vy + Math.cos(f.phase * 0.5) * 8) * dt;
      if (f.x < 30) f.x = WORLD_W - 30;
      if (f.x > WORLD_W - 30) f.x = 30;
      if (f.y < 140) f.y = WORLD_H - 40;
      if (f.y > WORLD_H - 30) f.y = 150;
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.age += dt;
      if (s.age >= s.maxAge) {
        this.sparkles.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.exp(-2.2 * dt);
      s.vy *= Math.exp(-2.2 * dt);
    }
  }

  private renderWaterEffects(): void {
    const g = this.waterEffectsGfx;
    g.clear();

    // 1. Twinkling stars reflected on the dark river water
    for (const st of this.waterStars) {
      const a = 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(this.elapsedTime * st.speed + st.phase));
      g.fillStyle(0xd8ecff, a);
      g.fillCircle(st.x, st.y, st.size);
    }

    // 2. Boat moonlight wake trail
    const wake = this.physicsSim.boat.wake;
    for (let i = 0; i < wake.length; i++) {
      const w = wake[i];
      const radius = 5 + (1 - w.alpha) * 14;
      g.lineStyle(1.8, 0xbbe8ff, w.alpha * 0.34);
      g.strokeCircle(w.x, w.y, radius);
    }

    // 3. Visible fading water currents from swipes/drags
    for (const c of this.physicsSim.currents) {
      const life = 1 - c.age / c.maxAge;
      const alpha = life * life * 0.52;
      const speed = Math.hypot(c.vx, c.vy);
      if (speed < 1) continue;
      const ux = c.vx / speed;
      const uy = c.vy / speed;
      const px = -uy;
      const py = ux;
      const len = Math.min(54, 18 + speed * 0.11) * (0.55 + 0.45 * life);

      // Silky triple moonlight current ribbon
      g.lineStyle(3.2 * life + 0.8, 0x9de6ff, alpha);
      g.beginPath();
      g.moveTo(c.x - ux * len * 0.55, c.y - uy * len * 0.55);
      g.lineTo(c.x + ux * len * 0.55, c.y + uy * len * 0.55);
      g.strokePath();

      g.lineStyle(1.6, 0xd8f5ff, alpha * 0.65);
      g.beginPath();
      g.moveTo(c.x - ux * len * 0.35 + px * 8, c.y - uy * len * 0.35 + py * 8);
      g.lineTo(c.x + ux * len * 0.35 + px * 8, c.y + uy * len * 0.35 + py * 8);
      g.moveTo(c.x - ux * len * 0.35 - px * 8, c.y - uy * len * 0.35 - py * 8);
      g.lineTo(c.x + ux * len * 0.35 - px * 8, c.y + uy * len * 0.35 - py * 8);
      g.strokePath();
    }

    // 4. Expanding water ripples from taps
    for (const r of this.physicsSim.ripples) {
      const life = 1 - r.age / r.maxAge;
      const alpha = life * life * (r.strength > 0 ? 0.62 : 0.35);
      g.lineStyle(2.4 * life + 0.6, 0xc9f2ff, alpha);
      g.strokeCircle(r.x, r.y, r.radius);
      if (r.radius > 22) {
        g.lineStyle(1.4 * life + 0.4, 0x9be2ff, alpha * 0.55);
        g.strokeCircle(r.x, r.y, r.radius * 0.66);
      }
    }

    // 5. Gentle diegetic progress rings for continuous missions (zero clutter text)
    if (this.screen === 'playing' && this.missionProgress > 0.02) {
      if (this.activeStep === 'stop_frog') {
        const f = LANDMARKS.frog;
        g.lineStyle(4, 0xf8d26a, 0.72);
        g.beginPath();
        g.arc(f.x, f.y, 64, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.missionProgress);
        g.strokePath();
      } else if (this.activeStep === 'around_island') {
        const isl = LANDMARKS.island;
        g.lineStyle(4, 0x9be7ff, 0.58);
        g.beginPath();
        g.arc(isl.x, isl.y, isl.radius + 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.missionProgress);
        g.strokePath();
      } else if (this.activeStep === 'follow_koi') {
        g.lineStyle(3.5, 0xffbe6b, 0.68);
        g.beginPath();
        g.arc(this.koi.x, this.koi.y, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.missionProgress);
        g.strokePath();
      }
    }
  }

  private renderAtmosphere(): void {
    const g = this.atmosphereGfx;
    g.clear();

    // Drifting golden fireflies
    for (const f of this.fireflies) {
      const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(f.phase));
      g.fillStyle(0xffe27a, glow * 0.24);
      g.fillCircle(f.x, f.y, f.size * 3.1);
      g.fillStyle(0xfff5c0, glow * 0.88);
      g.fillCircle(f.x, f.y, f.size);
    }

    // Celebration / mission-success sparkles
    for (const s of this.sparkles) {
      const life = 1 - s.age / s.maxAge;
      const r = s.size * life;
      g.fillStyle(s.color, life * 0.95);
      // 4-point star sparkle
      g.beginPath();
      g.moveTo(s.x, s.y - r * 2.2);
      g.lineTo(s.x + r * 0.6, s.y - r * 0.6);
      g.lineTo(s.x + r * 2.2, s.y);
      g.lineTo(s.x + r * 0.6, s.y + r * 0.6);
      g.lineTo(s.x, s.y + r * 2.2);
      g.lineTo(s.x - r * 0.6, s.y + r * 0.6);
      g.lineTo(s.x - r * 2.2, s.y);
      g.lineTo(s.x - r * 0.6, s.y - r * 0.6);
      g.closePath();
      g.fillPath();
    }
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }
}
