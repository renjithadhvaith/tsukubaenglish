import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager';
import { CUSTOMERS, FOOD_BY_ID, FOODS, ORDERS } from '../orders';
import { WobblyTrayPhysics } from '../physics/WobblyTrayPhysics';
import type { CustomerId, FoodId, GameScreen } from '../types';

const DESIGN_W = 1280;
const DESIGN_H = 720;

interface DragState {
  foodId: FoodId;
  sprite: Phaser.GameObjects.Image;
  pointerId: number;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  life: number;
  maxLife: number;
  size: number;
}

export class StallScene extends Phaser.Scene {
  private soundMgr!: SoundManager;
  private physicsWorld!: WobblyTrayPhysics;

  // Root responsive world container (1280x720 design space)
  private world!: Phaser.GameObjects.Container;
  private bgImage!: Phaser.GameObjects.Image;

  // Game state
  public screen: GameScreen = 'title';
  public coins = 0;
  public customerIndex = 0;
  private elapsed = 0;
  private transitioningCustomer = false;
  private customerIdleTime = 0;
  private customerBaseY = 516;
  private customerTargetX = 248;

  // Visual layers
  private lanternGlowGfx!: Phaser.GameObjects.Graphics;
  private stickGfx!: Phaser.GameObjects.Graphics;
  private dropZoneGfx!: Phaser.GameObjects.Graphics;
  private fireworkGfx!: Phaser.GameObjects.Graphics;
  private customerSprite!: Phaser.GameObjects.Image;
  private customerNameBadge!: Phaser.GameObjects.Container;
  private customerNameText!: Phaser.GameObjects.Text;
  private traySprite!: Phaser.GameObjects.Image;
  private coinJarSprite!: Phaser.GameObjects.Image;
  private coinJarCountText!: Phaser.GameObjects.Text;

  // Speech bubble & buttons
  private speechContainer!: Phaser.GameObjects.Container;
  private speechBg!: Phaser.GameObjects.Graphics;
  private speechText!: Phaser.GameObjects.Text;
  private replayBtn!: Phaser.GameObjects.Container;
  private askBtn!: Phaser.GameObjects.Container;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private progressText!: Phaser.GameObjects.Text;
  private coinHudText!: Phaser.GameObjects.Text;
  private musicBtnText!: Phaser.GameObjects.Text;
  private voiceBtnText!: Phaser.GameObjects.Text;

  // Shelves & Foods
  private shelfContainer!: Phaser.GameObjects.Container;
  private foodSprites = new Map<number, Phaser.GameObjects.Image>();
  private activeDrag: DragState | null = null;

  // Toast / Floating feedback
  private toastContainer!: Phaser.GameObjects.Container;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  // Title overlay & Celebration overlay
  private titleOverlay!: Phaser.GameObjects.Container;
  private celebrationOverlay!: Phaser.GameObjects.Container;
  private celebrationCoinsText!: Phaser.GameObjects.Text;
  private celebrationSprites: Phaser.GameObjects.Image[] = [];
  private fireworks: FireworkParticle[] = [];
  private fireworkTimer = 0;

  private simAccumulator = 0;
  private paused = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StallScene' });
  }

  create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.coins = 0;
    this.customerIndex = 0;
    this.elapsed = 0;
    this.transitioningCustomer = false;
    this.activeDrag = null;
    this.foodSprites.clear();
    this.fireworks = [];
    this.fireworkTimer = 0;
    this.toastTimer = 0;
    this.paused = false;

    this.soundMgr = new SoundManager(this);

    // Full-bleed background image (covers entire viewport)
    this.bgImage = this.add.image(0, 0, 'bg_stall').setOrigin(0.5);

    // Design-space world container (1280 x 720)
    this.world = this.add.container(0, 0);

    // Soft warm lantern glow layer
    this.lanternGlowGfx = this.add.graphics();
    this.world.add(this.lanternGlowGfx);

    // Fireworks particle layer (over the dusk sky, behind awning/counter)
    this.fireworkGfx = this.add.graphics();
    this.world.add(this.fireworkGfx);

    // Customer standing behind the counter (left-center)
    this.customerSprite = this.add
      .image(this.customerTargetX, this.customerBaseY, 'customer_gama')
      .setOrigin(0.5, 0.85)
      .setScale(0.62);
    this.world.add(this.customerSprite);

    // Counter foreground lip mask so customers look genuinely behind the counter
    const counterMask = this.add.graphics();
    counterMask.fillStyle(0xb97b45, 0.96);
    counterMask.fillRoundedRect(16, 566, 868, 22, 6);
    counterMask.lineStyle(3, 0x5c3419, 1);
    counterMask.strokeRoundedRect(16, 566, 868, 22, 6);
    counterMask.fillStyle(0x8d5529, 0.96);
    counterMask.fillRect(16, 588, 868, 132);
    // Subtle wooden vertical plank lines on counter front
    counterMask.lineStyle(2, 0x6b3d1e, 0.55);
    for (let px = 80; px < 880; px += 72) {
      counterMask.lineBetween(px, 588, px, 720);
    }
    this.world.add(counterMask);

    // Customer name badge resting on the counter edge
    this.customerNameBadge = this.add.container(this.customerTargetX, 594);
    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0xfff5df, 1);
    badgeBg.fillRoundedRect(-68, -18, 136, 36, 16);
    badgeBg.lineStyle(3, 0x5c3419, 1);
    badgeBg.strokeRoundedRect(-68, -18, 136, 36, 16);
    this.customerNameText = this.add
      .text(0, 0, 'Gama', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#4e2a14',
      })
      .setOrigin(0.5);
    this.customerNameBadge.add([badgeBg, this.customerNameText]);
    this.world.add(this.customerNameBadge);

    // Coin jar on the far left of the counter
    this.coinJarSprite = this.add.image(96, 550, 'prop_coin_jar').setOrigin(0.5, 0.78).setScale(0.48);
    this.world.add(this.coinJarSprite);
    this.coinJarCountText = this.add
      .text(96, 566, '0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#ffe47a',
        stroke: '#5a2f12',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.world.add(this.coinJarCountText);

    // Subtle drop zone highlight (visible while dragging food)
    this.dropZoneGfx = this.add.graphics();
    this.world.add(this.dropZoneGfx);

    // Springy stick graphics (redrawn every frame)
    this.stickGfx = this.add.graphics();
    this.world.add(this.stickGfx);

    // Wooden tray sprite synced to Matter.js tray body
    this.traySprite = this.add.image(560, 534, 'prop_tray').setOrigin(0.5, 0.54).setScale(0.58);
    this.world.add(this.traySprite);

    // Physics world
    this.physicsWorld = new WobblyTrayPhysics({
      onFoodImpact: (intensity) => {
        this.soundMgr.playSfx('sfx_drop', 0.35 + intensity * 0.35, 0.92 + Math.random() * 0.16);
      },
      onWobbleStart: (reason) => {
        this.soundMgr.playSfx('sfx_wobble', 0.65, 0.95 + Math.random() * 0.12);
        const msg =
          reason === 'wrong'
            ? 'Whoa! Wrong food!'
            : reason === 'too_many'
              ? 'Whoa! Too many!'
              : 'Whoa! Too wobbly!';
        this.showToast(msg, 0xfff0c2, '#7a3b12');
      },
      onToppleCrash: () => {
        this.soundMgr.playSfx('sfx_crash', 0.7, 0.96 + Math.random() * 0.08);
        this.showToast('Oops! Try again!', 0xffe8d6, '#8b2f1f');
      },
      onOrderMatched: () => {
        this.handleOrderCompleted();
      },
    });

    // Build right-side wooden food shelves (2 cols x 4 rows)
    this.buildFoodShelves();

    // Build speech bubble + Replay + "What would you like?" controls
    this.buildSpeechUI();

    // Build top HUD (progress, coins, music/voice toggles)
    this.buildHud();

    // Build friendly toast banner (over tray area)
    this.buildToast();

    // Build live animated Title Overlay
    this.buildTitleOverlay();

    // Build Celebration Finale Overlay (hidden until all 8 customers served)
    this.buildCelebrationOverlay();

    // Pointer drag handlers
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.activeDrag || pointer.id !== this.activeDrag.pointerId) return;
      const local = this.screenToWorld(pointer.x, pointer.y);
      this.activeDrag.sprite.setPosition(local.x, local.y);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.activeDrag || pointer.id !== this.activeDrag.pointerId) return;
      this.releaseDraggedFood(pointer);
    });

    // Responsive layout
    this.updateLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.soundMgr.destroy();
    });

    // Register window.game handle for deterministic testing and inspection
    this.registerGameHandle();
  }

  private buildFoodShelves(): void {
    this.shelfContainer = this.add.container(0, 0);
    this.world.add(this.shelfContainer);

    const panelX = 900;
    const panelY = 104;
    const panelW = 362;
    const panelH = 598;

    // Warm wooden stall shelf frame on the right
    const frame = this.add.graphics();
    frame.fillStyle(0x5b3218, 0.94);
    frame.fillRoundedRect(panelX, panelY, panelW, panelH, 18);
    frame.lineStyle(4, 0x3b1e0c, 1);
    frame.strokeRoundedRect(panelX, panelY, panelW, panelH, 18);

    // Inner recessed wood backing
    frame.fillStyle(0x7c4826, 0.95);
    frame.fillRoundedRect(panelX + 10, panelY + 46, panelW - 20, panelH - 56, 12);
    this.shelfContainer.add(frame);

    const header = this.add
      .text(panelX + panelW / 2, panelY + 24, 'FOOD SHELVES  (DRAG!)', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#ffe8b6',
        stroke: '#3b1e0c',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.shelfContainer.add(header);

    const cols = 2;
    const slotW = 162;
    const slotH = 128;
    const startX = panelX + 22 + slotW / 2;
    const startY = panelY + 58 + slotH / 2;

    FOODS.forEach((food, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const sx = startX + col * (slotW + 14);
      const sy = startY + row * (slotH + 8);

      const slot = this.add.container(sx, sy);

      // Cozy cream-tinted wooden cubby with shelf lip
      const card = this.add.graphics();
      card.fillStyle(0xfff5e0, 0.95);
      card.fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH - 6, 14);
      card.lineStyle(3, 0x4e2912, 1);
      card.strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH - 6, 14);
      // Bottom wooden shelf ledge
      card.fillStyle(0xb6763f, 1);
      card.fillRoundedRect(-slotW / 2 - 2, slotH / 2 - 34, slotW + 4, 30, 8);
      card.lineStyle(2, 0x4e2912, 1);
      card.strokeRoundedRect(-slotW / 2 - 2, slotH / 2 - 34, slotW + 4, 30, 8);
      slot.add(card);

      // Food sprite
      const img = this.add.image(0, -16, `food_${food.id}`).setOrigin(0.5);
      const maxIconW = 104;
      const maxIconH = 74;
      const scale = Math.min(maxIconW / img.width, maxIconH / img.height);
      img.setScale(scale);
      slot.add(img);

      // Big readable English food label on the shelf lip
      const lbl = this.add
        .text(0, slotH / 2 - 19, food.label, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: food.label.length > 10 ? '18px' : '21px',
          fontStyle: 'bold',
          color: '#fffaf0',
          stroke: '#4e2912',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      slot.add(lbl);

      // Interactive hit area covering the whole cubby
      const hitZone = this.add
        .zone(0, 0, slotW, slotH)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerover', () => {
        if (this.screen === 'playing') {
          this.tweens.add({ targets: img, scale: scale * 1.12, duration: 100, ease: 'Back.easeOut' });
        }
      });
      hitZone.on('pointerout', () => {
        this.tweens.add({ targets: img, scale, duration: 100 });
      });
      hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing' || this.transitioningCustomer || this.activeDrag) return;
        this.soundMgr.unlockAndStartBgm();
        this.soundMgr.playSfx('sfx_click', 0.45, 1.1);
        this.startDraggingFood(food.id, pointer);
      });

      slot.add(hitZone);
      this.shelfContainer.add(slot);
    });

    this.shelfContainer.setVisible(false);
  }

  private buildSpeechUI(): void {
    this.speechContainer = this.add.container(0, 0);
    this.world.add(this.speechContainer);

    const bx = 132;
    const by = 104;
    const bw = 720;
    const bh = 144;

    this.speechBg = this.add.graphics();
    // Drop shadow
    this.speechBg.fillStyle(0x2a1408, 0.32);
    this.speechBg.fillRoundedRect(bx + 5, by + 6, bw, bh, 26);
    // Warm cream speech bubble
    this.speechBg.fillStyle(0xfffaf0, 0.98);
    this.speechBg.fillRoundedRect(bx, by, bw, bh, 26);
    this.speechBg.lineStyle(5, 0x542c14, 1);
    this.speechBg.strokeRoundedRect(bx, by, bw, bh, 26);
    // Speech tail pointing down-left toward customer
    this.speechBg.fillStyle(0xfffaf0, 1);
    this.speechBg.fillTriangle(bx + 92, by + bh - 2, bx + 136, by + bh - 2, bx + 104, by + bh + 28);
    this.speechBg.lineStyle(5, 0x542c14, 1);
    this.speechBg.lineBetween(bx + 92, by + bh - 1, bx + 104, by + bh + 28);
    this.speechBg.lineBetween(bx + 136, by + bh - 1, bx + 104, by + bh + 28);
    this.speechContainer.add(this.speechBg);

    // Big classroom-TV readable rounded order text
    this.speechText = this.add
      .text(bx + 28, by + 22, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '31px',
        fontStyle: 'bold',
        color: '#3f1e0e',
        wordWrap: { width: bw - 196 },
        lineSpacing: 8,
      })
      .setOrigin(0, 0);
    this.speechContainer.add(this.speechText);

    // Replay audio button (inside right edge of speech bubble)
    this.replayBtn = this.createPillButton(
      bx + bw - 88,
      by + bh / 2,
      144,
      58,
      0xf49d37,
      0x542c14,
      '🔊 Replay',
      '22px',
      () => {
        this.soundMgr.unlockAndStartBgm();
        this.soundMgr.playSfx('sfx_click', 0.45);
        const order = ORDERS[this.customerIndex];
        if (order) {
          this.soundMgr.speak(order.sentence);
          this.pulseSpeechBubble();
        }
      }
    );
    this.speechContainer.add(this.replayBtn);

    // "What would you like?" practice button right below the right side of the bubble
    this.askBtn = this.createPillButton(
      bx + bw - 172,
      by + bh + 36,
      328,
      48,
      0x4ca69e,
      0x234c49,
      '💬 "What would you like?"',
      '21px',
      () => {
        this.soundMgr.unlockAndStartBgm();
        this.soundMgr.playSfx('sfx_click', 0.45);
        const order = ORDERS[this.customerIndex];
        if (order) {
          this.soundMgr.speak('What would you like?', {
            pitch: 1.0,
            rate: 0.92,
            onEnd: () => {
              if (this.screen === 'playing' && !this.transitioningCustomer) {
                this.pulseSpeechBubble();
                this.soundMgr.speak(order.sentence);
              }
            },
          });
        }
      }
    );
    this.speechContainer.add(this.askBtn);

    this.speechContainer.setVisible(false);
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0);
    this.world.add(this.hudContainer);

    // Top-left Customer Progress plaque
    const leftPlaque = this.add.graphics();
    leftPlaque.fillStyle(0x4b2414, 0.92);
    leftPlaque.fillRoundedRect(18, 16, 232, 50, 16);
    leftPlaque.lineStyle(3, 0xffd580, 0.9);
    leftPlaque.strokeRoundedRect(18, 16, 232, 50, 16);
    this.hudContainer.add(leftPlaque);

    this.progressText = this.add
      .text(134, 41, `Customer 1 / ${ORDERS.length}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '25px',
        color: '#fff6de',
      })
      .setOrigin(0.5);
    this.hudContainer.add(this.progressText);

    // Top-right Coins plaque
    const coinPlaque = this.add.graphics();
    coinPlaque.fillStyle(0x4b2414, 0.92);
    coinPlaque.fillRoundedRect(900, 16, 140, 50, 16);
    coinPlaque.lineStyle(3, 0xffd580, 0.9);
    coinPlaque.strokeRoundedRect(900, 16, 140, 50, 16);
    this.hudContainer.add(coinPlaque);

    const miniCoin = this.add.image(930, 41, 'prop_coin').setScale(0.14);
    this.hudContainer.add(miniCoin);

    this.coinHudText = this.add
      .text(984, 41, '0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#ffe272',
      })
      .setOrigin(0.5);
    this.hudContainer.add(this.coinHudText);

    // Music toggle button
    const musicBtn = this.createPillButton(
      1100,
      41,
      102,
      46,
      0x6b3822,
      0xffd580,
      '🎵 ON',
      '18px',
      () => {
        this.soundMgr.unlockAndStartBgm();
        const on = this.soundMgr.toggleMusic();
        this.musicBtnText.setText(on ? '🎵 ON' : '🎵 OFF');
      }
    );
    this.musicBtnText = musicBtn.getAt(1) as Phaser.GameObjects.Text;
    this.hudContainer.add(musicBtn);

    // Voice toggle button
    const voiceBtn = this.createPillButton(
      1210,
      41,
      102,
      46,
      0x6b3822,
      0xffd580,
      '🗣 ON',
      '18px',
      () => {
        this.soundMgr.unlockAndStartBgm();
        const on = this.soundMgr.toggleSpeech();
        this.voiceBtnText.setText(on ? '🗣 ON' : '🗣 OFF');
      }
    );
    this.voiceBtnText = voiceBtn.getAt(1) as Phaser.GameObjects.Text;
    this.hudContainer.add(voiceBtn);

    // Subtle friendly "Clear Tray" button tucked on the lower counter right of the tray
    const clearBtn = this.createPillButton(
      786,
      648,
      154,
      46,
      0xd67c3b,
      0x4e2610,
      '🧹 Clear Tray',
      '19px',
      () => {
        if (this.screen !== 'playing' || this.transitioningCustomer) return;
        this.soundMgr.playSfx('sfx_click', 0.45);
        this.clearPhysicsFoods();
      }
    );
    this.hudContainer.add(clearBtn);

    this.hudContainer.setVisible(false);
  }

  private buildToast(): void {
    this.toastContainer = this.add.container(560, 354);
    const bg = this.add.graphics();
    bg.fillStyle(0xfff0c2, 0.96);
    bg.fillRoundedRect(-170, -28, 340, 56, 22);
    bg.lineStyle(4, 0x5c2f14, 1);
    bg.strokeRoundedRect(-170, -28, 340, 56, 22);
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '28px',
        color: '#7a3b12',
      })
      .setOrigin(0.5);
    this.toastContainer.add([bg, this.toastText]);
    this.toastContainer.setVisible(false);
    this.world.add(this.toastContainer);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0);
    this.world.add(this.titleOverlay);

    // Subtle warm dusk vignette scrim so the live festival stall shines through
    const scrim = this.add
      .rectangle(DESIGN_W / 2, DESIGN_H / 2, DESIGN_W, DESIGN_H, 0x1e0e26, 0.36)
      .setInteractive({ useHandCursor: true });
    scrim.on('pointerdown', () => {
      if (this.screen === 'title') {
        this.startGame();
      }
    });
    this.titleOverlay.add(scrim);

    // Keyboard shortcut (Space / Enter) for classroom TV keyboards or remotes
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'title' || this.screen === 'celebration') {
        this.startGame();
      }
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.screen === 'title' || this.screen === 'celebration') {
        this.startGame();
      }
    });

    // Festive wooden festival signboard banner
    const board = this.add.graphics();
    board.fillStyle(0x3a180d, 0.42);
    board.fillRoundedRect(268, 126, 760, 260, 34);
    board.fillStyle(0xfff5de, 0.98);
    board.fillRoundedRect(260, 118, 760, 260, 34);
    board.lineStyle(8, 0xc8392b, 1);
    board.strokeRoundedRect(260, 118, 760, 260, 34);
    board.lineStyle(3, 0xf2b949, 1);
    board.strokeRoundedRect(272, 130, 736, 236, 26);
    this.titleOverlay.add(board);

    const title = this.add
      .text(DESIGN_W / 2, 198, "TSUNAGI'S WOBBLY\nFOOD STALL", {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '60px',
        align: 'center',
        color: '#c8392b',
        stroke: '#fff9ed',
        strokeThickness: 8,
        lineSpacing: 4,
      })
      .setOrigin(0.5);
    this.titleOverlay.add(title);

    const subtitle = this.add
      .text(DESIGN_W / 2, 326, 'Listen to each ninja customer and stack their order on the wobbly tray!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#5a2d15',
      })
      .setOrigin(0.5);
    this.titleOverlay.add(subtitle);

    // Big tactile PLAY button
    const playBtn = this.createPillButton(
      DESIGN_W / 2,
      468,
      290,
      82,
      0xe64b35,
      0xfff4d4,
      '▶  PLAY!',
      '40px',
      () => {
        this.startGame();
      }
    );
    this.titleOverlay.add(playBtn);

    // Gentle bounce on the Play button
    this.tweens.add({
      targets: playBtn,
      scale: 1.04,
      duration: 850,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private buildCelebrationOverlay(): void {
    this.celebrationOverlay = this.add.container(0, 0);
    this.world.add(this.celebrationOverlay);

    // Soft celebratory dusk tint (fireworks render behind this or we keep alpha light)
    const scrim = this.add.rectangle(DESIGN_W / 2, DESIGN_H / 2, DESIGN_W, DESIGN_H, 0x160a24, 0.25);
    this.celebrationOverlay.add(scrim);

    // All 8 cute animal ninja customers cheering across the counter!
    const ids: CustomerId[] = ['gama', 'kitsune', 'usagi', 'hoot', 'tora', 'pan', 'kame', 'shiba'];
    this.celebrationSprites = [];
    ids.forEach((id, idx) => {
      const cx = 136 + idx * 144;
      const cy = 588;
      const spr = this.add.image(cx, cy, `customer_${id}`).setOrigin(0.5, 1).setScale(0.42);
      this.celebrationOverlay.add(spr);
      this.celebrationSprites.push(spr);
    });

    // Celebration banner card
    const card = this.add.graphics();
    card.fillStyle(0xfff6e0, 0.96);
    card.fillRoundedRect(320, 114, 640, 238, 30);
    card.lineStyle(7, 0xe89c24, 1);
    card.strokeRoundedRect(320, 114, 640, 238, 30);
    this.celebrationOverlay.add(card);

    const headline = this.add
      .text(DESIGN_W / 2, 176, 'YAY! GREAT JOB!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '58px',
        color: '#d9412e',
      })
      .setOrigin(0.5);
    this.celebrationOverlay.add(headline);

    const sub = this.add
      .text(DESIGN_W / 2, 236, 'You served all 8 ninja customers!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#4e2712',
      })
      .setOrigin(0.5);
    this.celebrationOverlay.add(sub);

    this.celebrationCoinsText = this.add
      .text(DESIGN_W / 2, 286, 'Total Coins: 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: '#c97810',
      })
      .setOrigin(0.5);
    this.celebrationOverlay.add(this.celebrationCoinsText);

    const playAgainBtn = this.createPillButton(
      DESIGN_W / 2,
      398,
      280,
      72,
      0x4aa85c,
      0xfff8e6,
      '↻  Play Again',
      '32px',
      () => {
        this.soundMgr.playSfx('sfx_click', 0.5);
        this.startGame();
      }
    );
    this.celebrationOverlay.add(playAgainBtn);

    this.celebrationOverlay.setVisible(false);
  }

  private createPillButton(
    x: number,
    y: number,
    w: number,
    h: number,
    fillColor: number,
    strokeColor: number,
    label: string,
    fontSize: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    const drawBg = (color: number) => {
      bg.clear();
      bg.fillStyle(0x2a1208, 0.3);
      bg.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, h / 2);
      bg.fillStyle(color, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      bg.lineStyle(4, strokeColor, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    };
    drawBg(fillColor);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize,
        color: '#fffaf0',
        stroke: '#3f1e0e',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const zone = this.add.zone(0, 0, w, h).setOrigin(0.5).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => {
      c.setScale(1.04);
    });
    zone.on('pointerout', () => {
      c.setScale(1.0);
    });
    zone.on('pointerdown', () => {
      c.setScale(0.95);
      onClick();
    });
    zone.on('pointerup', () => {
      c.setScale(1.0);
    });

    c.add([bg, txt, zone]);
    return c;
  }

  public startGame(): void {
    this.soundMgr.unlockAndStartBgm();
    this.soundMgr.playSfx('sfx_click', 0.55);

    this.screen = 'playing';
    this.coins = 0;
    this.customerIndex = 0;
    this.transitioningCustomer = false;
    this.clearPhysicsFoods();

    this.titleOverlay.setVisible(false);
    this.celebrationOverlay.setVisible(false);
    this.hudContainer.setVisible(true);
    this.speechContainer.setVisible(true);
    this.shelfContainer.setVisible(true);
    this.customerSprite.setVisible(true);
    this.customerNameBadge.setVisible(true);
    this.traySprite.setVisible(true);
    this.coinJarSprite.setVisible(true);
    this.coinJarCountText.setVisible(true);

    this.updateCoinDisplays();
    this.loadCustomer(0);
  }

  private loadCustomer(index: number): void {
    if (index >= ORDERS.length) {
      this.enterCelebration();
      return;
    }

    this.customerIndex = index;
    const order = ORDERS[index];
    const meta = CUSTOMERS[order.who];

    this.progressText.setText(`Customer ${index + 1} / ${ORDERS.length}`);
    this.customerNameText.setText(meta.name);
    this.speechText.setText(order.sentence);
    this.physicsWorld.setOrder(order);

    // Entrance bounce animation
    this.customerSprite.setTexture(`customer_${order.who}`);
    this.customerSprite.setPosition(-120, this.customerBaseY);
    this.customerSprite.setScale(0.62);
    this.transitioningCustomer = true;

    this.soundMgr.playSfx('sfx_customer', 0.55);

    this.tweens.add({
      targets: this.customerSprite,
      x: this.customerTargetX,
      duration: 520,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.transitioningCustomer = false;
        this.pulseSpeechBubble();
        this.soundMgr.speak(order.sentence);
      },
    });
  }

  private pulseSpeechBubble(): void {
    this.tweens.add({
      targets: this.speechContainer,
      scale: 1.02,
      duration: 120,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private startDraggingFood(foodId: FoodId, pointer: Phaser.Input.Pointer): void {
    const local = this.screenToWorld(pointer.x, pointer.y);
    const meta = FOOD_BY_ID[foodId];
    const sprite = this.add.image(local.x, local.y, `food_${foodId}`).setOrigin(0.5);
    const scale = Math.min(meta.displayWidth / sprite.width, meta.displayHeight / sprite.height);
    sprite.setScale(scale * 1.15);
    this.world.add(sprite);

    this.activeDrag = {
      foodId,
      sprite,
      pointerId: pointer.id,
    };
  }

  private releaseDraggedFood(pointer: Phaser.Input.Pointer): void {
    if (!this.activeDrag) return;
    const { foodId, sprite } = this.activeDrag;
    this.activeDrag = null;

    const local = this.screenToWorld(pointer.x, pointer.y);
    sprite.destroy();

    // If dropped back on the right shelf area, cancel cleanly
    if (local.x > 892) {
      return;
    }

    // Clamp drop height so food falls naturally onto the tray
    const dropX = Phaser.Math.Clamp(local.x, 360, 760);
    const dropY = Phaser.Math.Clamp(local.y, 160, 465);
    this.dropPhysicsFood(foodId, dropX, dropY);
  }

  public dropPhysicsFood(foodId: FoodId, x: number, y: number): void {
    const item = this.physicsWorld.spawnFood(foodId, x, y);
    const meta = FOOD_BY_ID[foodId];
    const spr = this.add.image(x, y, `food_${foodId}`).setOrigin(0.5);
    const baseScale = Math.min(meta.displayWidth / spr.width, meta.displayHeight / spr.height);
    spr.setData('baseScale', baseScale);
    spr.setScale(baseScale);
    this.world.add(spr);
    this.foodSprites.set(item.id, spr);
  }

  private clearPhysicsFoods(): void {
    this.physicsWorld.clearAllFoods();
    for (const spr of this.foodSprites.values()) {
      spr.destroy();
    }
    this.foodSprites.clear();
  }

  private handleOrderCompleted(): void {
    this.transitioningCustomer = true;
    this.soundMgr.playSfx('sfx_success', 0.72);
    this.speechText.setText('Thank you! ♪');
    this.soundMgr.speak('Thank you!', { pitch: 1.18, rate: 0.96 });

    // Happy customer jump!
    this.tweens.add({
      targets: this.customerSprite,
      y: this.customerBaseY - 38,
      duration: 210,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeOut',
    });

    // Reward coins proportional to order size (minimum 3)
    const order = ORDERS[this.customerIndex];
    const totalItems = Object.values(order.items).reduce((s, n) => s + (n ?? 0), 0);
    const rewardCoins = Math.max(3, totalItems + 2);

    for (let i = 0; i < rewardCoins; i++) {
      this.time.delayedCall(120 + i * 130, () => {
        this.spawnFlyingCoin();
      });
    }

    // After coins clink in, slide customer out and bring in the next customer
    this.time.delayedCall(1550 + rewardCoins * 90, () => {
      if (this.screen !== 'playing') return;
      this.clearPhysicsFoods();
      this.tweens.add({
        targets: this.customerSprite,
        x: -140,
        duration: 420,
        ease: 'Back.easeIn',
        onComplete: () => {
          if (this.screen === 'playing') {
            this.loadCustomer(this.customerIndex + 1);
          }
        },
      });
    });
  }

  private spawnFlyingCoin(): void {
    const startX = this.customerTargetX + 20;
    const startY = this.customerBaseY - 90;
    const endX = this.coinJarSprite.x;
    const endY = this.coinJarSprite.y - 38;

    const coin = this.add.image(startX, startY, 'prop_coin').setScale(0.18);
    this.world.add(coin);

    const ctrlX = (startX + endX) / 2;
    const ctrlY = Math.min(startY, endY) - 110;
    const proxy = { t: 0 };

    this.tweens.add({
      targets: proxy,
      t: 1,
      duration: 460,
      ease: 'Quad.easeInOut',
      onUpdate: () => {
        const t = proxy.t;
        const omt = 1 - t;
        coin.x = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
        coin.y = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;
        coin.rotation += 0.22;
      },
      onComplete: () => {
        coin.destroy();
        this.coins += 1;
        this.updateCoinDisplays();
        this.soundMgr.playSfx('sfx_coin', 0.55, 0.96 + Math.random() * 0.14);

        // Jar bounce!
        this.tweens.add({
          targets: this.coinJarSprite,
          scaleX: 0.54,
          scaleY: 0.43,
          duration: 85,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      },
    });
  }

  private updateCoinDisplays(): void {
    this.coinHudText.setText(String(this.coins));
    this.coinJarCountText.setText(String(this.coins));
  }

  private showToast(message: string, bgColor: number, textColor: string): void {
    const bg = this.toastContainer.getAt(0) as Phaser.GameObjects.Graphics;
    bg.clear();
    bg.fillStyle(bgColor, 0.96);
    bg.fillRoundedRect(-175, -28, 350, 56, 22);
    bg.lineStyle(4, 0x5c2f14, 1);
    bg.strokeRoundedRect(-175, -28, 350, 56, 22);

    this.toastText.setText(message).setColor(textColor);
    this.toastContainer.setVisible(true).setAlpha(1).setScale(0.85);
    this.toastTimer = 1.6;
    this.tweens.add({
      targets: this.toastContainer,
      scale: 1,
      duration: 160,
      ease: 'Back.easeOut',
    });
  }

  public enterCelebration(): void {
    this.screen = 'celebration';
    this.clearPhysicsFoods();
    this.speechContainer.setVisible(false);
    this.shelfContainer.setVisible(false);
    this.customerSprite.setVisible(false);
    this.customerNameBadge.setVisible(false);
    this.traySprite.setVisible(false);
    this.coinJarSprite.setVisible(false);
    this.coinJarCountText.setVisible(false);
    this.toastContainer.setVisible(false);
    this.hudContainer.setVisible(false);

    this.celebrationCoinsText.setText(`Total Coins Earned: ${this.coins}`);
    this.celebrationOverlay.setVisible(true);

    this.soundMgr.playSfx('sfx_success', 0.8);
    this.soundMgr.speak('Yay! Great job! Thank you for playing!', { pitch: 1.12, rate: 0.94 });

    // Launch initial festive fireworks burst
    this.launchFirework(280, 190);
    this.launchFirework(640, 150);
    this.launchFirework(980, 210);
  }

  private launchFirework(x: number, y: number): void {
    const palette = [0xff5964, 0xffd166, 0x06d6a0, 0x56cfe1, 0xff9f1c, 0xf77fbe];
    const baseColor = palette[Math.floor(Math.random() * palette.length)];
    const count = 34;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 75 + Math.random() * 145;
      this.fireworks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: i % 3 === 0 ? 0xfff8d6 : baseColor,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.45,
        size: 3.5 + Math.random() * 3.5,
      });
    }
    this.soundMgr.playSfx('sfx_firework', 0.45, 0.88 + Math.random() * 0.25);
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;
    this.customerIdleTime += dt;

    // 1. Warm pulsing lantern glow
    this.lanternGlowGfx.clear();
    const pulse = 0.14 + Math.sin(this.elapsed * 2.4) * 0.04;
    const lanternXs = [150, 415, 680, 945, 1190];
    for (const lx of lanternXs) {
      this.lanternGlowGfx.fillStyle(0xffb44c, pulse);
      this.lanternGlowGfx.fillCircle(lx, 120, 68);
    }

    // 2. Customer gentle breathing bob (when standing at counter)
    if (this.screen === 'playing' && !this.transitioningCustomer) {
      const bob = Math.sin(this.customerIdleTime * 3.4) * 4.5;
      this.customerSprite.y = this.customerBaseY + bob;
    } else if (this.screen === 'title') {
      const bob = Math.sin(this.customerIdleTime * 2.8) * 5;
      this.customerSprite.y = this.customerBaseY + bob;
    }

    // 3. Step Matter.js physics at fixed 60 Hz substeps
    if (this.screen === 'playing') {
      this.simAccumulator += dt;
      const fixedDt = 1 / 60;
      while (this.simAccumulator >= fixedDt) {
        this.simAccumulator -= fixedDt;
        const despawned = this.physicsWorld.step(fixedDt);
        for (const f of despawned) {
          const spr = this.foodSprites.get(f.id);
          if (spr) {
            spr.destroy();
            this.foodSprites.delete(f.id);
          }
        }
      }

      // Sync tray sprite
      const trayPos = this.physicsWorld.trayBody.position;
      this.traySprite.setPosition(trayPos.x, trayPos.y);
      this.traySprite.setRotation(this.physicsWorld.trayBody.angle);

      // Draw springy stick + coiled brass spring
      this.drawSpringyStick(trayPos.x, trayPos.y, this.physicsWorld.trayBody.angle);

      // Sync food sprites with squishy scale
      for (const f of this.physicsWorld.foods) {
        const spr = this.foodSprites.get(f.id);
        if (!spr) continue;
        const baseScale = (spr.getData('baseScale') as number) || 0.3;
        spr.setPosition(f.body.position.x, f.body.position.y);
        spr.setRotation(f.body.angle);
        spr.setScale(baseScale * f.squishX, baseScale * f.squishY);
      }

      // Draw subtle glowing drop guide while dragging food
      this.dropZoneGfx.clear();
      if (this.activeDrag) {
        const glowAlpha = 0.24 + Math.sin(this.elapsed * 8) * 0.08;
        this.dropZoneGfx.fillStyle(0xffe699, glowAlpha);
        this.dropZoneGfx.fillRoundedRect(trayPos.x - 125, trayPos.y - 175, 250, 155, 24);
        this.dropZoneGfx.lineStyle(4, 0xfff3c4, 0.75);
        this.dropZoneGfx.strokeRoundedRect(trayPos.x - 125, trayPos.y - 175, 250, 155, 24);
      }
    } else {
      this.stickGfx.clear();
      this.dropZoneGfx.clear();
    }

    // 4. Toast fade-out
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0.35) {
        this.toastContainer.setAlpha(Math.max(0, this.toastTimer / 0.35));
      }
      if (this.toastTimer <= 0) {
        this.toastContainer.setVisible(false);
      }
    }

    // 5. Celebration fireworks & cheering ninjas
    this.fireworkGfx.clear();
    if (this.screen === 'celebration') {
      this.fireworkTimer += dt;
      if (this.fireworkTimer >= 0.72) {
        this.fireworkTimer = 0;
        this.launchFirework(180 + Math.random() * 920, 110 + Math.random() * 210);
      }

      // Happy wave bounce for all 8 cheering ninjas
      this.celebrationSprites.forEach((spr, idx) => {
        spr.y = 592 - Math.abs(Math.sin(this.elapsed * 5.2 + idx * 0.7)) * 22;
      });
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const p = this.fireworks[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.fireworks.splice(i, 1);
        continue;
      }
      p.vy += 120 * dt;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = 1 - p.life / p.maxLife;
      this.fireworkGfx.fillStyle(p.color, alpha);
      this.fireworkGfx.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * alpha));
    }
  }

  private drawSpringyStick(trayX: number, trayY: number, trayAngle: number): void {
    const g = this.stickGfx;
    g.clear();

    const baseX = this.physicsWorld.stickBaseX;
    const baseY = this.physicsWorld.stickBaseY;

    // Wooden socket mount on the counter
    g.fillStyle(0x6b3a1b, 1);
    g.fillRoundedRect(baseX - 42, baseY - 12, 84, 24, 8);
    g.lineStyle(3, 0x3b1e0c, 1);
    g.strokeRoundedRect(baseX - 42, baseY - 12, 84, 24, 8);

    // Coiled brass spring at the base that flexes with the tray!
    const topX = trayX + Math.sin(trayAngle) * 10;
    const topY = trayY + 10;
    const coils = 6;
    g.lineStyle(5, 0xe8b44c, 1);
    g.beginPath();
    g.moveTo(baseX, baseY - 10);
    for (let i = 1; i <= coils; i++) {
      const t = i / (coils + 1);
      const cx = Phaser.Math.Linear(baseX, topX, t * 0.55) + (i % 2 === 0 ? -16 : 16);
      const cy = Phaser.Math.Linear(baseY - 12, topY + 26, t);
      g.lineTo(cx, cy);
    }
    g.lineTo(topX, topY + 18);
    g.strokePath();

    // Springy wooden stick shaft up to tray underside
    g.lineStyle(12, 0x4b2610, 1);
    g.lineBetween(baseX + (topX - baseX) * 0.35, baseY - 38, topX, topY);
    g.lineStyle(7, 0xd89c5a, 1);
    g.lineBetween(baseX + (topX - baseX) * 0.35, baseY - 38, topX, topY);

    // Pivot cap under tray
    g.fillStyle(0xd89c5a, 1);
    g.fillCircle(topX, topY, 10);
    g.lineStyle(3, 0x4b2610, 1);
    g.strokeCircle(topX, topY, 10);
  }

  private screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    const scale = this.world.scaleX || 1;
    return {
      x: (screenX - this.world.x) / scale,
      y: (screenY - this.world.y) / scale,
    };
  }

  private updateLayout(width: number, height: number): void {
    // Cover-scale background so there are never black bars on any aspect ratio
    const bgScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
    this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);

    // Fit 1280x720 design world cleanly inside the viewport
    const worldScale = Math.min(width / DESIGN_W, height / DESIGN_H);
    this.world.setScale(worldScale);
    this.world.setPosition(
      (width - DESIGN_W * worldScale) / 2,
      (height - DESIGN_H * worldScale) / 2
    );
  }

  private registerGameHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const order = ORDERS[self.customerIndex];
        return {
          screen: self.screen,
          score: self.coins,
          lives: 99,
          customerIndex: self.customerIndex,
          totalCustomers: ORDERS.length,
          currentCustomer: self.screen === 'playing' && order ? order.who : null,
          trayItems: self.physicsWorld.getTrayCounts(),
          trayAngleDeg: Math.round(Phaser.Math.RadToDeg(self.physicsWorld.trayBody.angle)),
          isToppling: self.physicsWorld.topplePhase !== 'idle',
          player: {
            x: Math.round(self.physicsWorld.trayBody.position.x),
            y: Math.round(self.physicsWorld.trayBody.position.y),
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(1 / 60);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      dropFood(foodId: FoodId, offsetX = 0) {
        if (self.screen !== 'playing') return;
        self.dropPhysicsFood(foodId, self.physicsWorld.restX + offsetX, 340);
      },
      skipToCelebration() {
        self.enterCelebration();
      },
    };
  }
}
