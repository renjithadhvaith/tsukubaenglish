import Phaser from 'phaser';
import { AudioController } from '../audio';
import { LanternSentenceHud } from '../hud/LanternSentenceHud';
import { buildVoyageList } from '../missions';
import { MissionTracker } from '../missionTracker';
import {
  LANDMARKS,
  WORLD_H,
  WORLD_W,
  sampleKoiPosition,
} from '../riverLayout';
import { GameHandleState, GameScreen, KoiState, MissionStepType } from '../types';
import { WaterPhysics } from '../waterPhysics';
import { IslandTerrainRenderer } from '../world/IslandTerrainRenderer';
import { ISO_DEPTH, isoDepth } from '../world/IsometricDepthSorter';
import { MechanicalObjectAnimator } from '../world/MechanicalObjectAnimator';
import { PaperBoatController } from '../world/PaperBoatController';
import { VegetationAnimator } from '../world/VegetationAnimator';
import { WaterRenderer } from '../world/WaterRenderer';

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

  // Modular isometric world systems
  private waterRenderer!: WaterRenderer;
  private terrainRenderer!: IslandTerrainRenderer;
  private vegetationAnimator!: VegetationAnimator;
  private mechanicalAnimator!: MechanicalObjectAnimator;
  private boatController!: PaperBoatController;
  private hud!: LanternSentenceHud;

  // World landmarks & atmosphere
  private atmosphereGfx!: Phaser.GameObjects.Graphics;
  private frogSprite!: Phaser.GameObjects.Image;
  private koiSprite!: Phaser.GameObjects.Sprite;
  private stoneLanternGlow!: Phaser.GameObjects.Image;
  private bankLanternGlows: Phaser.GameObjects.Image[] = [];

  // Ambient / celebration state
  private koi: KoiState = { x: 965, y: 380, angle: 0, t: 0 };
  private fireflies: Firefly[] = [];
  private sparkles: Sparkle[] = [];
  private skyLanterns: FloatingLantern[] = [];
  private skyLanternSpawnTimer = 0;
  private elapsedTime = 0;
  private hitStopTimer = 0;
  private missionProgress = 0;
  private activeStep: MissionStepType | null = null;
  private pointerTracks = new Map<number, PointerTrack>();
  private uiBlockedPointerIds = new Set<number>();

  // Dedicated HUD camera (scrollFactor 0, screen space)
  private hudCam!: Phaser.Cameras.Scene2D.Camera;

  constructor() {
    super({ key: 'RiverScene' });
  }

  public preload(): void {
    this.load.image('night_mountain_sky', 'assets/backgrounds/night_mountain_sky.webp');
    this.load.image('ponyo_tsukuba_sky', 'assets/backgrounds/ponyo_tsukuba_sky.webp');
    this.load.image('water_tile', 'assets/backgrounds/water_tile.webp');
    this.load.image('bank_tile', 'assets/backgrounds/bank_tile.webp');
    this.load.image('water_3d_base', 'assets/backgrounds/water_3d_base.webp');
    this.load.image('banks_3d', 'assets/backgrounds/banks_3d.webp');

    this.load.image('paper_boat', 'assets/sprites/paper_boat.webp');
    this.load.image('paper_boat_3d', 'assets/sprites/paper_boat_3d.webp');
    this.load.image('bridge_3d', 'assets/sprites/bridge_3d.webp');
    this.load.image('torii_3d', 'assets/sprites/torii_3d.webp');
    this.load.image('island_bonsai_3d', 'assets/sprites/island_bonsai_3d.webp');
    this.load.image('rock_a_3d', 'assets/sprites/rock_a_3d.webp');
    this.load.image('rock_b_3d', 'assets/sprites/rock_b_3d.webp');
    this.load.image('frog_lotus_3d', 'assets/sprites/frog_lotus_3d.webp');
    this.load.image('stone_lantern_3d', 'assets/sprites/stone_lantern_3d.webp');
    this.load.image('dock_3d', 'assets/sprites/dock_3d.webp');
    this.load.image('mech_pump_3d', 'assets/sprites/mech_pump_3d.webp');
    this.load.image('mech_wheel_3d', 'assets/sprites/mech_wheel_3d.webp');
    this.load.image('mech_sluice_3d', 'assets/sprites/mech_sluice_3d.webp');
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
    this.screen = 'title';
    this.paused = false;
    this.elapsedTime = 0;
    this.hitStopTimer = 0;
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

    // Create koi swimming animation once
    if (!this.anims.exists('koi_swim')) {
      this.anims.create({
        key: 'koi_swim',
        frames: this.anims.generateFrameNumbers('koi_fish_swim', { start: 0, end: 25 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    // Build modular isometric 3D diorama world
    this.buildIsometricWorld();
    this.initAmbientFireflies();

    // Dedicated HUD camera so world zoom never blurs or offsets screen-space HUD
    this.hudCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.hudCam.setScroll(0, 0);

    // Build frosted-indigo Snowball-animated HUD
    this.hud = new LanternSentenceHud(this, {
      onStartVoyage: () => this.startVoyage(),
      onReplaySpeech: () => this.replaySpeech(),
      onToggleMute: () => {
        this.audio.unlockAndStartBgm();
        return this.audio.toggleMute();
      },
      onBlockPointer: (id) => {
        this.uiBlockedPointerIds.add(id);
      },
    });
    this.hud.build();
    this.configureCameraVisibility();

    // Responsive framing across desktop, iPad, and phones
    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);

    // Water-only touch & mouse input
    this.setupInput();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
      this.audio.destroy();
    });
  }

  private buildIsometricWorld(): void {
    // 1. Water & caustics (creates shared soft_glow texture too)
    this.waterRenderer = new WaterRenderer(this);
    this.waterRenderer.build();

    // 2. Mt. Tsukuba sky, drifting mist, floating islands & layered cliffs
    this.terrainRenderer = new IslandTerrainRenderer(this);
    this.terrainRenderer.build();

    // 3. Independent swaying grass, reeds, cattails, and corner willow framing
    this.vegetationAnimator = new VegetationAnimator(this);
    this.vegetationAnimator.build();

    // 4. Interactive red/steel/blue miniature mechanical structures
    this.mechanicalAnimator = new MechanicalObjectAnimator(this);
    this.mechanicalAnimator.build();

    // 5. Subtle breathing lantern halos (the 3D wooden lanterns are sculpted & lit in banks_3d.webp!)
    for (const pos of LANDMARKS.bankLanterns) {
      const glow = this.add
        .image(pos.x, pos.y - 26, 'soft_glow')
        .setDepth(isoDepth(pos.y, 0.75))
        .setScale(0.36)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.18);
      this.bankLanternGlows.push(glow);
    }

    // 6. Unified Blender Cycles 3D Isometric Japanese River Landmarks (1:1 world pixel alignment)
    // Wooden Dock (Start & Home)
    const dock = this.add
      .image(LANDMARKS.dock.x, LANDMARKS.dock.y - 18, 'dock_3d')
      .setDepth(isoDepth(LANDMARKS.dock.y, 0.4));
    const dockGlow = this.add
      .image(LANDMARKS.dock.x + 56, LANDMARKS.dock.y - 54, 'soft_glow')
      .setDepth(isoDepth(LANDMARKS.dock.y, 0.6))
      .setScale(0.32)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.18);
    this.bankLanternGlows.push(dockGlow);
    void dock;

    // Frog on blooming 3D pink lotus lily pad
    this.frogSprite = this.add
      .image(LANDMARKS.frog.x, LANDMARKS.frog.y - 8, 'frog_lotus_3d')
      .setDepth(isoDepth(LANDMARKS.frog.y, 0.45));

    // Orange Koi Fish (animated spritesheet)
    const koiStart = sampleKoiPosition(0);
    this.koi = { x: koiStart.x, y: koiStart.y, angle: koiStart.angle, t: 0 };
    this.koiSprite = this.add
      .sprite(this.koi.x, this.koi.y, 'koi_fish_swim', 0)
      .setDepth(isoDepth(this.koi.y, 0.3))
      .setScale(0.24);
    this.koiSprite.play('koi_swim');

    // Two Distinct Sculpted 3D Mossy River Boulders
    this.add
      .image(LANDMARKS.rocks.rockA.x, LANDMARKS.rocks.rockA.y - 6, 'rock_a_3d')
      .setDepth(isoDepth(LANDMARKS.rocks.rockA.y, 0.5));
    this.add
      .image(LANDMARKS.rocks.rockB.x, LANDMARKS.rocks.rockB.y - 6, 'rock_b_3d')
      .setDepth(isoDepth(LANDMARKS.rocks.rockB.y, 0.5));

    // Carved 3D Stone Lantern (Toro) on north cliff promontory (brightens dramatically during "lantern" mission!)
    this.stoneLanternGlow = this.add
      .image(LANDMARKS.stoneLantern.x, LANDMARKS.stoneLantern.y - 26, 'soft_glow')
      .setDepth(isoDepth(LANDMARKS.stoneLantern.y, 0.85))
      .setScale(0.65)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.32);

    this.add
      .image(LANDMARKS.stoneLantern.x, LANDMARKS.stoneLantern.y - 42, 'stone_lantern_3d')
      .setDepth(isoDepth(LANDMARKS.stoneLantern.y, 0.7));

    // 7. Hero 3D Candle-Lit Origami Paper Boat
    this.boatController = new PaperBoatController(this);
    this.boatController.build(this.physicsSim.boat);

    // 8. Overhead 3D Vermilion Arched Bridge & Standing Water Torii (boat passes underneath/through!)
    this.add
      .image(LANDMARKS.bridge.x, LANDMARKS.bridge.y - 28, 'bridge_3d')
      .setDepth(ISO_DEPTH.OVERHEAD_ARCH);

    this.add
      .image(LANDMARKS.torii.x, LANDMARKS.torii.y - 48, 'torii_3d')
      .setDepth(ISO_DEPTH.OVERHEAD_ARCH);

    // 9. Atmospheric fireflies & celebration sparkles
    this.atmosphereGfx = this.add.graphics().setDepth(ISO_DEPTH.ATMOSPHERE);
  }

  private initAmbientFireflies(): void {
    this.fireflies = [];
    for (let i = 0; i < 30; i++) {
      this.fireflies.push({
        x: 60 + Math.random() * (WORLD_W - 120),
        y: 165 + Math.random() * (WORLD_H - 205),
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI * 2,
        speed: 1.4 + Math.random() * 1.8,
        size: 2.2 + Math.random() * 2.4,
      });
    }
  }

  private configureCameraVisibility(): void {
    const hudObjects = this.hud.getHudObjects();
    this.cameras.main.ignore(hudObjects);
    this.hudCam.ignore(this.children.list.filter((obj) => !hudObjects.includes(obj)));
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const vw = Math.max(320, gameSize.width);
    const vh = Math.max(240, gameSize.height);

    const zoom = Math.min(vw / WORLD_W, vh / WORLD_H);
    this.cameras.main.setViewport(0, 0, vw, vh);
    this.cameras.main.setZoom(zoom);
    this.cameras.main.centerOn(WORLD_W / 2, WORLD_H / 2);

    this.hudCam.setViewport(0, 0, vw, vh);
    this.hudCam.setScroll(0, 0);

    this.hud.resize(vw, vh);
    this.hud.layoutMissionBanner(
      this.tracker.getCurrentMission(),
      this.tracker.stepIndex,
      this.tracker.completedCount,
      this.tracker.getTotalMissions(),
      false
    );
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

    this.hud.titleContainer.setVisible(false);
    this.hud.celebrationContainer.setVisible(false);
    this.hud.missionContainer.setVisible(true);

    this.hud.layoutMissionBanner(
      this.tracker.getCurrentMission(),
      this.tracker.stepIndex,
      this.tracker.completedCount,
      this.tracker.getTotalMissions(),
      true
    );
    const first = this.tracker.getCurrentMission();
    if (first) {
      this.audio.speak(first.sentence);
      this.hud.pulseSpeakerButton();
    }
  }

  public replaySpeech(): void {
    this.audio.unlockAndStartBgm();
    this.audio.replaySpeech();
    this.hud.pulseSpeakerButton();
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

  public stepSimulation(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));

    // Brief 65 ms celebratory hit-stop on step/mission completion for tactile Snowball feel
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - clampedDt);
      this.renderAtmosphere();
      return;
    }

    this.elapsedTime += clampedDt;

    // 1. Koi swimming smoothly along open-water curved loop + dynamic Y-sorting
    this.koi.t += clampedDt * 0.28;
    const koiPose = sampleKoiPosition(this.koi.t);
    this.koi.x = koiPose.x;
    this.koi.y = koiPose.y;
    this.koi.angle = koiPose.angle;
    this.koiSprite
      .setPosition(this.koi.x, this.koi.y)
      .setRotation(this.koi.angle)
      .setDepth(isoDepth(this.koi.y, 0.3));

    // 2. Frog gently bobbing on its blooming lotus pad
    this.frogSprite.setPosition(
      LANDMARKS.frog.x + Math.sin(this.elapsedTime * 1.1) * 2.2,
      LANDMARKS.frog.y + Math.cos(this.elapsedTime * 1.4) * 1.8
    );
    this.frogSprite.setRotation(Math.sin(this.elapsedTime * 0.8) * 0.05);

    // 3. Flicker riverside lanterns softly (gentle warm pulse over Cycles-baked lantern glow)
    for (let i = 0; i < this.bankLanternGlows.length; i++) {
      const g = this.bankLanternGlows[i];
      g.setAlpha(0.16 + Math.sin(this.elapsedTime * 2.6 + i * 1.7) * 0.06);
    }

    // 3b. Stone Lantern glows brightly & pulses unmistakably when "Go to the lantern" is active!
    const isLanternMission = this.screen === 'playing' && this.activeStep === 'lantern';
    if (isLanternMission) {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 5.2);
      this.stoneLanternGlow.setScale(1.15 + pulse * 0.55);
      this.stoneLanternGlow.setAlpha(0.68 + pulse * 0.28);
    } else {
      this.stoneLanternGlow.setScale(0.62);
      this.stoneLanternGlow.setAlpha(0.26 + Math.sin(this.elapsedTime * 2.4) * 0.08);
    }

    // 4. Step water & paper boat physics
    const stepRes = this.physicsSim.step(clampedDt);
    if (stepRes.bumped) {
      this.audio.playSfx('bump', Math.min(1, stepRes.speed / 120));
    }

    const boat = this.physicsSim.boat;
    this.boatController.update(clampedDt, this.elapsedTime, boat, this.screen, this.activeStep);

    // 5. Update independent isometric environment animators
    const progressRatio = this.tracker.completedCount / Math.max(1, this.tracker.getTotalMissions());
    this.terrainRenderer.update(this.elapsedTime);
    this.vegetationAnimator.update(this.elapsedTime);
    this.mechanicalAnimator.update(clampedDt, this.elapsedTime, progressRatio);
    this.waterRenderer.update(
      clampedDt,
      this.elapsedTime,
      this.physicsSim.currents,
      this.physicsSim.ripples,
      boat.wake,
      this.koi,
      this.screen,
      this.activeStep,
      this.missionProgress
    );

    // 6. Check genuine mission completion during gameplay
    if (this.screen === 'playing') {
      const mRes = this.tracker.update(clampedDt, boat, this.koi);
      this.missionProgress = mRes.progress;
      this.activeStep = mRes.activeStep;

      if (mRes.stepCompleted) {
        this.hitStopTimer = 0.065; // 65 ms celebratory hit-stop
        this.physicsSim.triggerBoatGlow(1.9);
        this.mechanicalAnimator.triggerCelebrationBoost(2.6);
        this.spawnSparkleBurst(boat.x, boat.y, mRes.missionCompleted ? 28 : 16);

        if (mRes.voyageCompleted) {
          this.onVoyageCompleted();
        } else if (mRes.missionCompleted) {
          this.audio.playSfx('chime');
          this.hud.layoutMissionBanner(
            this.tracker.getCurrentMission(),
            this.tracker.stepIndex,
            this.tracker.completedCount,
            this.tracker.getTotalMissions(),
            true
          );
          const next = this.tracker.getCurrentMission();
          if (next) {
            this.time.delayedCall(650, () => {
              if (this.screen === 'playing') {
                this.audio.speak(next.sentence);
                this.hud.pulseSpeakerButton();
              }
            });
          }
        } else {
          this.audio.playSfx('step');
          this.hud.layoutMissionBanner(
            this.tracker.getCurrentMission(),
            this.tracker.stepIndex,
            this.tracker.completedCount,
            this.tracker.getTotalMissions(),
            false
          );
        }
      }
    }

    // 7. Celebration floating sky lanterns
    if (this.screen === 'celebration') {
      this.updateSkyLanterns(clampedDt);
    }

    // 8. Fireflies & sparkles
    this.updateFirefliesAndSparkles(clampedDt);
    this.renderAtmosphere();
  }

  private onVoyageCompleted(): void {
    this.screen = 'celebration';
    this.hud.missionContainer.setVisible(false);
    this.audio.playSfx('celebration');

    for (let i = 0; i < 18; i++) {
      this.spawnSkyLantern(120 + Math.random() * (WORLD_W - 240), 560 + Math.random() * 340);
    }

    this.time.delayedCall(1200, () => {
      if (this.screen === 'celebration') {
        this.hud.celebrationContainer.setVisible(true);
      }
    });
  }

  private spawnSkyLantern(x: number, y: number): void {
    const scale = 0.16 + Math.random() * 0.16;
    const glow = this.add.image(x, y, 'soft_glow').setDepth(ISO_DEPTH.SKY_LANTERNS - 1);
    glow.setScale(scale * 4.5).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.5);
    const sprite = this.add.image(x, y, 'sky_lantern').setDepth(ISO_DEPTH.SKY_LANTERNS);
    sprite.setScale(scale);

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
    const palette = [0xfff6d6, 0xf8d26a, 0x9be7ff, 0x9be7a8];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 38 + Math.random() * 98;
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

  private renderAtmosphere(): void {
    const g = this.atmosphereGfx;
    g.clear();

    for (const f of this.fireflies) {
      const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(f.phase));
      g.fillStyle(0xffe27a, glow * 0.24);
      g.fillCircle(f.x, f.y, f.size * 3.1);
      g.fillStyle(0xfff5c0, glow * 0.88);
      g.fillCircle(f.x, f.y, f.size);
    }

    for (const s of this.sparkles) {
      const life = 1 - s.age / s.maxAge;
      const r = s.size * life;
      g.fillStyle(s.color, life * 0.95);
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
