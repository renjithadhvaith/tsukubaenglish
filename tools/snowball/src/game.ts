import * as THREE from 'three';
import { AudioManager } from './audio';
import {
  createSnowmanRig,
  SCARF_COLORS,
  SnowballEntity,
  SnowmanRig,
  WordChunkTile,
} from './entities';
import { InputController } from './input';
import { loadSetting, saveSetting } from './platform';
import { formatSentence, SENTENCES } from './sentences';
import { GameHandle, GamePhase, GameStateSnapshot } from './types';
import { ARENA_BOUNDS, buildTsukubaWorld, TsukubaWorld } from './world';

export class SnowballGame {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private timer = new THREE.Timer();

  private audio: AudioManager;
  private input: InputController;
  private world: TsukubaWorld | null = null;
  private snowball: SnowballEntity | null = null;

  private tiles: WordChunkTile[] = [];
  private activeSnowman: SnowmanRig | null = null;
  private endingSnowmen: SnowmanRig[] = [];

  private phase: GamePhase = 'title';
  private paused = false;
  private elapsed = 0;
  private hasSteeredOnce = false;

  private sentenceIndex = 0;
  private collectedChunks: string[] = [];
  private completedCount = 0;
  private ready = false;
  private rafId = 0;

  // Smooth camera targets
  private camPos = new THREE.Vector3(0, 12.5, 16.5);
  private camLook = new THREE.Vector3(0, 1.2, -4.0);
  private desiredCamPos = new THREE.Vector3(0, 12.5, 16.5);
  private desiredCamLook = new THREE.Vector3(0, 1.2, -4.0);

  // DOM Elements
  private titleOverlay: HTMLElement;
  private uiLayer: HTMLElement;
  private roundText: HTMLElement;
  private jaHintBox: HTMLElement;
  private jaHintText: HTMLElement;
  private bottomHud: HTMLElement;
  private controlTip: HTMLElement;
  private sentenceTray: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private completePanel: HTMLElement;
  private completeSentenceEl: HTMLElement;
  private completeJaEl: HTMLElement;
  private replayVoiceBtn: HTMLButtonElement;
  private nextSentenceBtn: HTMLButtonElement;
  private endingOverlay: HTMLElement;
  private endingSentencesEl: HTMLElement;
  private playAgainBtn: HTMLButtonElement;
  private startBtn: HTMLButtonElement;

  public readonly handle: GameHandle;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#f4d8bc');

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 320);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.audio = new AudioManager();
    this.input = new InputController(canvas, () => this.audio.unlock());

    // Bind DOM elements
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.uiLayer = document.getElementById('ui-layer')!;
    this.roundText = document.getElementById('round-text')!;
    this.jaHintBox = document.getElementById('ja-hint-box')!;
    this.jaHintText = document.getElementById('ja-hint-text')!;
    this.bottomHud = document.getElementById('bottom-hud')!;
    this.controlTip = document.getElementById('control-tip')!;
    this.sentenceTray = document.getElementById('sentence-tray')!;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
    this.completePanel = document.getElementById('complete-panel')!;
    this.completeSentenceEl = document.getElementById('complete-sentence')!;
    this.completeJaEl = document.getElementById('complete-ja')!;
    this.replayVoiceBtn = document.getElementById('replay-voice-btn') as HTMLButtonElement;
    this.nextSentenceBtn = document.getElementById('next-sentence-btn') as HTMLButtonElement;
    this.endingOverlay = document.getElementById('ending-overlay')!;
    this.endingSentencesEl = document.getElementById('ending-sentences')!;
    this.playAgainBtn = document.getElementById('play-again-btn') as HTMLButtonElement;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;

    this.bindUIEvents();
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('webglcontextlost', this.handleContextLost);
    this.handleResize();

    this.handle = {
      state: this.buildSnapshot(),
      sim: (seconds: number) => this.simulateFixed(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      nextSentence: () => this.advanceAfterComplete(),
      collectNextChunk: () => this.debugCollectNextChunk(),
      triggerWrongChunk: () => this.debugTriggerWrongChunk(),
      jumpToEnding: () => this.enterEnding(),
    };
  }

  public async init(): Promise<void> {
    // Hydrate mute preference without blocking startup
    loadSetting('snowball_muted').then((val) => {
      if (val === '1') {
        this.audio.setMuted(true);
        this.updateMuteButton();
      }
    });

    this.world = await buildTsukubaWorld(this.scene, () => {
      this.audio.playFireworkTwinkle();
    });

    this.snowball = new SnowballEntity(this.world.snowMaterial);
    this.scene.add(this.snowball.root);
    this.scene.add(this.snowball.getPuffObject());

    // Place a cheerful preview snowball & sample tiles on the title screen so the live 3D world feels alive
    this.spawnSentenceTiles(0);
    this.snowball.reset(0, 4.4);
    this.ready = true;
    this.syncHandleState();

    this.rafId = requestAnimationFrame(this.loop);
  }

  private bindUIEvents(): void {
    this.startBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.startGame();
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.updateMuteButton();
      void saveSetting('snowball_muted', muted ? '1' : '0');
    });

    // tap the hint pill to hear the sentence (all sentences)
    this.jaHintBox.style.cursor = 'pointer';
    this.jaHintBox.addEventListener('click', () => {
      this.audio.unlock();
      const item = SENTENCES[this.sentenceIndex];
      if (item) this.audio.speakEnglish(formatSentence(item.chunks));
    });

    this.replayVoiceBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      const item = SENTENCES[this.sentenceIndex];
      if (item) {
        this.audio.speakEnglish(formatSentence(item.chunks));
        if (this.activeSnowman) {
          this.activeSnowman.extraBounce = 1.0;
        }
      }
    });

    this.nextSentenceBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.advanceAfterComplete();
    });

    this.playAgainBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.startGame();
    });

    window.addEventListener('keydown', this.handleGlobalKeys);
  }

  private handleGlobalKeys = (e: KeyboardEvent): void => {
    if (e.code === 'Enter' || e.code === 'Space') {
      if (this.phase === 'title') {
        this.audio.unlock();
        this.audio.playClick();
        this.startGame();
      } else if (this.phase === 'sentence_complete') {
        this.audio.unlock();
        this.audio.playClick();
        this.advanceAfterComplete();
      } else if (this.phase === 'ending') {
        this.audio.unlock();
        this.audio.playClick();
        this.startGame();
      }
    }
  };

  private handleResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    // Widen vertical FOV slightly on narrower/portrait screens so all tiles stay framed
    this.camera.fov = aspect < 1.1 ? 56 : aspect < 1.45 ? 50 : 45;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private updateMuteButton(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  public startGame(): void {
    this.audio.stopSpeech();
    this.clearEndingSnowmen();
    this.clearActiveSnowman();
    this.world?.fireworks.setActive(false);

    this.sentenceIndex = 0;
    this.completedCount = 0;
    this.hasSteeredOnce = false;
    this.controlTip.classList.remove('faded');

    this.titleOverlay.classList.add('hidden');
    this.endingOverlay.classList.add('hidden');
    this.completePanel.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
    this.jaHintBox.classList.remove('hidden');
    this.bottomHud.classList.remove('hidden');

    this.startSentence(0);
  }

  private startSentence(index: number): void {
    this.sentenceIndex = index;
    this.collectedChunks = [];
    this.phase = 'playing';

    this.clearActiveSnowman();
    this.world?.trails.clear();

    if (this.snowball) {
      this.snowball.root.visible = true;
      this.snowball.reset(0, 5.2);
    }

    this.spawnSentenceTiles(index);

    const item = SENTENCES[index];
    this.roundText.textContent = `${index + 1} / ${SENTENCES.length}`;
    // Learning Hub: sentences from the Fun Zone have no Japanese → the hint is to listen (tap the pill to hear it again)
    this.jaHintText.textContent = item.ja || '🔊 Listen! 聞いてみよう';
    if (!item.ja) window.setTimeout(() => { if (this.sentenceIndex === index) this.audio.speakEnglish(formatSentence(item.chunks)); }, 700);
    this.jaHintBox.classList.remove('hidden');
    this.bottomHud.classList.remove('hidden');
    this.completePanel.classList.add('hidden');
    this.renderSentenceTray();
    this.syncHandleState();
  }

  private spawnSentenceTiles(sentenceIdx: number): void {
    this.clearTiles();
    const item = SENTENCES[sentenceIdx];
    if (!item) return;

    const count = item.chunks.length;
    // Curated scenic candidate positions across the sunny snowy meadow (well-spaced & away from spawn (0, 5.2))
    const candidateSlots: Array<[number, number]> = [
      [-7.2, -4.4],
      [7.0, -4.2],
      [-6.8, 1.8],
      [6.8, 1.6],
      [0.0, -5.8],
      [-2.6, -1.6],
      [2.8, -1.8],
    ];

    // Deterministic-yet-varied shuffle per sentence index so chunks aren't trivially left-to-right
    const slots = candidateSlots.slice(0, Math.max(count, 5));
    const seed = (sentenceIdx + 1) * 137;
    for (let i = slots.length - 1; i > 0; i--) {
      const j = (seed + i * 31) % (i + 1);
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }

    for (let i = 0; i < count; i++) {
      const [tx, tz] = slots[i % slots.length];
      const tile = new WordChunkTile(item.chunks[i], i, tx, tz);
      this.scene.add(tile.root);
      this.tiles.push(tile);
    }
  }

  private clearTiles(): void {
    for (const tile of this.tiles) {
      this.scene.remove(tile.root);
      tile.dispose();
    }
    this.tiles.length = 0;
  }

  private clearActiveSnowman(): void {
    if (this.activeSnowman) {
      this.scene.remove(this.activeSnowman.root);
      this.activeSnowman = null;
    }
  }

  private clearEndingSnowmen(): void {
    for (const rig of this.endingSnowmen) {
      this.scene.remove(rig.root);
    }
    this.endingSnowmen.length = 0;
  }

  private renderSentenceTray(): void {
    const item = SENTENCES[this.sentenceIndex];
    if (!item) return;

    this.sentenceTray.innerHTML = '';
    item.chunks.forEach((_, idx) => {
      const slot = document.createElement('div');
      if (idx < this.collectedChunks.length) {
        slot.className = 'tray-slot filled';
        slot.textContent = this.collectedChunks[idx];
      } else {
        slot.className = 'tray-slot empty';
        slot.textContent = '❄';
      }
      this.sentenceTray.appendChild(slot);
    });
  }

  private onCollectTile(tile: WordChunkTile): void {
    if (!this.snowball) return;
    tile.collected = true;
    tile.root.visible = false;

    const slotIdx = this.collectedChunks.length;
    this.collectedChunks.push(tile.word);
    this.snowball.attachWordSticker(tile.word, slotIdx);
    this.audio.playChime(slotIdx);
    this.renderSentenceTray();

    const item = SENTENCES[this.sentenceIndex];
    if (this.collectedChunks.length >= item.chunks.length) {
      // All chunks collected in order! Roll smoothly to the center to build the snowman!
      this.phase = 'rolling_to_center';
      this.input.hideDragIndicator();
      this.bottomHud.classList.add('hidden');
    }
    this.syncHandleState();
  }

  private onWrongTile(tile: WordChunkTile): void {
    if (!this.snowball) return;
    // Gentle, calm, warm feedback: soft wobble + snow puff + tile hops away. No penalty, no buzzer!
    this.snowball.triggerSoftWobble();
    this.audio.playSnowPuff();
    tile.bounceAway(this.snowball.x, this.snowball.z);

    // Gentle pushback on snowball velocity so it doesn't keep grinding into the tile
    const dx = this.snowball.x - tile.x;
    const dz = this.snowball.z - tile.z;
    const len = Math.max(0.01, Math.hypot(dx, dz));
    this.snowball.vx = (dx / len) * 2.4;
    this.snowball.vz = (dz / len) * 2.4;
  }

  private enterSentenceComplete(): void {
    if (!this.world || !this.snowball) return;
    this.phase = 'sentence_complete';
    this.completedCount = Math.max(this.completedCount, this.sentenceIndex + 1);

    // Transform the snowball at center into an adorable snowman!
    const baseRadius = Math.max(1.05, Math.min(1.28, this.snowball.radius));
    this.snowball.root.visible = false;

    const scarfColor = SCARF_COLORS[this.sentenceIndex % SCARF_COLORS.length];
    this.activeSnowman = createSnowmanRig(this.world.snowMaterial, baseRadius, scarfColor);
    this.activeSnowman.root.position.set(0, 0, 0);
    this.scene.add(this.activeSnowman.root);

    this.snowball.emitSnowPuff(26, 3.0);
    this.audio.playSnowmanPop();

    const item = SENTENCES[this.sentenceIndex];
    const fullText = formatSentence(item.chunks);
    this.completeSentenceEl.textContent = fullText;
    this.completeJaEl.textContent = item.ja;
    this.completeJaEl.style.display = item.ja ? '' : 'none';
    this.nextSentenceBtn.textContent =
      this.sentenceIndex + 1 < SENTENCES.length ? 'Next →' : 'See All Snowmen! →';

    this.jaHintBox.classList.add('hidden');
    this.completePanel.classList.remove('hidden');

    // Read the completed sentence aloud in en-US!
    this.audio.speakEnglish(fullText);
    this.syncHandleState();
  }

  private advanceAfterComplete(): void {
    if (this.phase !== 'sentence_complete') return;
    this.audio.stopSpeech();
    if (this.sentenceIndex + 1 < SENTENCES.length) {
      this.startSentence(this.sentenceIndex + 1);
    } else {
      this.enterEnding();
    }
  }

  private enterEnding(): void {
    if (!this.world) return;
    this.phase = 'ending';
    this.completedCount = SENTENCES.length;
    this.audio.stopSpeech();

    this.clearTiles();
    this.clearActiveSnowman();
    this.clearEndingSnowmen();
    this.world.trails.clear();
    if (this.snowball) {
      this.snowball.root.visible = false;
    }

    this.roundText.textContent = `${SENTENCES.length} / ${SENTENCES.length}`;
    this.titleOverlay.classList.add('hidden');
    this.completePanel.classList.add('hidden');
    this.jaHintBox.classList.add('hidden');
    this.bottomHud.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
    this.endingOverlay.classList.remove('hidden');

    // Arrange all 6 cute snowmen in a joyful gentle arc facing the camera!
    const count = SENTENCES.length;
    const spacing = 3.55;
    const startX = -((count - 1) * spacing) / 2;

    this.endingSentencesEl.innerHTML = '';

    SENTENCES.forEach((item, idx) => {
      const fullText = formatSentence(item.chunks);
      const rig = createSnowmanRig(
        this.world!.snowMaterial,
        0.92,
        SCARF_COLORS[idx % SCARF_COLORS.length],
        fullText
      );
      const sx = startX + idx * spacing;
      const norm = count > 1 ? (idx / (count - 1)) * 2 - 1 : 0;
      const sz = -1.2 + norm * norm * 1.4;
      rig.root.position.set(sx, 0, sz);
      rig.root.rotation.y = -norm * 0.22;
      rig.popProgress = 0.05;
      this.scene.add(rig.root);
      this.endingSnowmen.push(rig);

      // Interactive sentence button in the ending strip so kids can hear any sentence again
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'ending-pill';
      pill.innerHTML = `<span>🔊</span><span>${fullText}</span>`;
      pill.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.speakEnglish(fullText);
        rig.extraBounce = 1.0;
      });
      this.endingSentencesEl.appendChild(pill);
    });

    this.audio.playSnowmanPop();
    this.world.fireworks.setActive(true);
    this.syncHandleState();
  }

  private debugCollectNextChunk(): boolean {
    if (this.phase !== 'playing' || !this.snowball) return false;
    const nextIdx = this.collectedChunks.length;
    const target = this.tiles.find((t) => !t.collected && t.orderIndex === nextIdx);
    if (!target) return false;
    const dx = target.x - this.snowball.x;
    const dz = target.z - this.snowball.z;
    this.snowball.rollBy(dx, dz);
    this.world?.trails.stamp(this.snowball.x, this.snowball.z, this.snowball.radius);
    this.onCollectTile(target);
    return true;
  }

  private debugTriggerWrongChunk(): boolean {
    if (this.phase !== 'playing' || !this.snowball) return false;
    const nextIdx = this.collectedChunks.length;
    const wrong = this.tiles.find((t) => !t.collected && t.orderIndex !== nextIdx);
    if (!wrong) return false;
    this.onWrongTile(wrong);
    return true;
  }

  private simulateFixed(seconds: number): void {
    const step = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / step));
    for (let i = 0; i < steps; i++) {
      this.stepSimulation(step);
    }
    this.syncHandleState();
  }

  private stepSimulation(dt: number): void {
    if (!this.ready || !this.world || !this.snowball) return;
    this.elapsed += dt;
    this.world.update(dt, this.elapsed);

    let speedRatio = 0;

    if (this.phase === 'title') {
      // Gentle scenic showcase orbit on the title screen
      const sway = Math.sin(this.elapsed * 0.25) * 3.5;
      this.desiredCamPos.set(sway, 10.2, 16.5);
      this.desiredCamLook.set(0, 1.8, -8.0);
      for (const tile of this.tiles) {
        tile.update(dt, this.elapsed, ARENA_BOUNDS.halfW, ARENA_BOUNDS.halfD);
      }
      this.snowball.updateVisuals(dt);
    } else if (this.phase === 'playing') {
      const steer = this.input.getSteer();
      if (steer.active && !this.hasSteeredOnce) {
        this.hasSteeredOnce = true;
        this.controlTip.classList.add('faded');
      }

      // Real-feeling snowball rolling physics (inertia + snow friction)
      const accel = 22.5;
      const maxSpeed = 8.4;
      this.snowball.vx += steer.x * accel * dt;
      this.snowball.vz += steer.z * accel * dt;

      // Soft snow rolling resistance
      const damping = steer.active ? Math.pow(0.08, dt) : Math.pow(0.025, dt);
      this.snowball.vx *= damping;
      this.snowball.vz *= damping;

      const speed = Math.hypot(this.snowball.vx, this.snowball.vz);
      if (speed > maxSpeed) {
        this.snowball.vx = (this.snowball.vx / speed) * maxSpeed;
        this.snowball.vz = (this.snowball.vz / speed) * maxSpeed;
      }

      const dx = this.snowball.vx * dt;
      const dz = this.snowball.vz * dt;
      this.snowball.rollBy(dx, dz);

      // Soft snowbank perimeter cushion so the snowball stays comfortably in the clearing
      const limitX = ARENA_BOUNDS.halfW - this.snowball.radius;
      const limitZ = ARENA_BOUNDS.halfD - this.snowball.radius;
      if (this.snowball.x < -limitX) {
        this.snowball.x = -limitX;
        this.snowball.vx = Math.abs(this.snowball.vx) * 0.35;
      } else if (this.snowball.x > limitX) {
        this.snowball.x = limitX;
        this.snowball.vx = -Math.abs(this.snowball.vx) * 0.35;
      }
      if (this.snowball.z < -limitZ) {
        this.snowball.z = -limitZ;
        this.snowball.vz = Math.abs(this.snowball.vz) * 0.35;
      } else if (this.snowball.z > limitZ) {
        this.snowball.z = limitZ;
        this.snowball.vz = -Math.abs(this.snowball.vz) * 0.35;
      }

      // Leave a visible track in the snow as the snowball rolls
      if (speed > 0.25) {
        this.world.trails.stamp(this.snowball.x, this.snowball.z, this.snowball.radius);
      }
      speedRatio = Math.min(1, speed / maxSpeed);

      this.snowball.updateVisuals(dt);

      // Update tiles & check snowball collisions
      const expectedIdx = this.collectedChunks.length;
      for (const tile of this.tiles) {
        tile.update(dt, this.elapsed, ARENA_BOUNDS.halfW, ARENA_BOUNDS.halfD);
        if (tile.collected) continue;

        const dist = Math.hypot(this.snowball.x - tile.x, this.snowball.z - tile.z);
        const hitDist = this.snowball.radius + 1.28;
        if (dist < hitDist) {
          if (tile.orderIndex === expectedIdx) {
            this.onCollectTile(tile);
            break;
          } else if (tile.bounceCooldown <= 0) {
            this.onWrongTile(tile);
          }
        }
      }

      // Smooth camera follow keeping the snowy field, nearby chunks, and Mt. Tsukuba framed nicely
      this.desiredCamPos.set(
        this.snowball.x * 0.4,
        8.2 + this.snowball.radius * 0.55,
        this.snowball.z * 0.45 + 14.4
      );
      this.desiredCamLook.set(this.snowball.x * 0.36, 1.35, this.snowball.z * 0.32 - 6.2);
    } else if (this.phase === 'rolling_to_center') {
      // Smoothly roll the finished snowball to the center of the clearing!
      const tx = 0;
      const tz = 0;
      const dx = tx - this.snowball.x;
      const dz = tz - this.snowball.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.14) {
        this.snowball.x = 0;
        this.snowball.z = 0;
        this.snowball.vx = 0;
        this.snowball.vz = 0;
        this.enterSentenceComplete();
      } else {
        const rollSpeed = Math.min(7.5, Math.max(2.6, dist * 2.8));
        const stepDist = Math.min(dist, rollSpeed * dt);
        this.snowball.rollBy((dx / dist) * stepDist, (dz / dist) * stepDist);
        this.world.trails.stamp(this.snowball.x, this.snowball.z, this.snowball.radius);
        speedRatio = rollSpeed / 8.0;
      }

      this.snowball.updateVisuals(dt);
      this.desiredCamPos.set(0, 5.2, 10.2);
      this.desiredCamLook.set(0, 1.5, -2.0);
    } else if (this.phase === 'sentence_complete') {
      this.snowball.updateVisuals(dt);
      this.activeSnowman?.update(dt, this.elapsed);
      // Warm close-up framing the cute snowman in front of Mt. Tsukuba!
      const gentlePan = Math.sin(this.elapsed * 0.55) * 0.9;
      this.desiredCamPos.set(gentlePan, 3.6, 8.6);
      this.desiredCamLook.set(0, 1.55, -1.8);
    } else if (this.phase === 'ending') {
      for (const rig of this.endingSnowmen) {
        rig.update(dt, this.elapsed);
      }
      // Joyful panoramic shot of all 6 snowmen + Mt. Tsukuba + snowflake fireworks
      const sway = Math.sin(this.elapsed * 0.32) * 1.2;
      this.desiredCamPos.set(sway, 5.2, 16.0);
      this.desiredCamLook.set(0, 2.3, -2.4);
    }

    // Smooth camera interpolation
    const camLerp = 1 - Math.exp(-dt * 4.5);
    this.camPos.lerp(this.desiredCamPos, camLerp);
    this.camLook.lerp(this.desiredCamLook, camLerp);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.audio.update(dt, speedRatio);
  }

  private loop = (time: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    this.timer.update(time);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
      this.syncHandleState();
    }
    this.renderer.render(this.scene, this.camera);
  };

  private buildSnapshot(): GameStateSnapshot {
    const item = SENTENCES[this.sentenceIndex] ?? SENTENCES[0];
    const screen =
      this.phase === 'title' ? 'title' : this.phase === 'ending' ? 'gameover' : 'playing';
    return {
      screen,
      phase: this.phase,
      score: this.completedCount * 100 + this.collectedChunks.length * 25,
      lives: 99,
      sentenceIndex: this.sentenceIndex,
      totalSentences: SENTENCES.length,
      collectedCount: this.collectedChunks.length,
      totalChunks: item.chunks.length,
      currentSentenceJa: item.ja,
      collectedChunks: [...this.collectedChunks],
      player: {
        x: Number((this.snowball?.x ?? 0).toFixed(2)),
        y: Number((this.snowball?.radius ?? 0.72).toFixed(2)),
        z: Number((this.snowball?.z ?? 0).toFixed(2)),
        vx: Number((this.snowball?.vx ?? 0).toFixed(2)),
        vz: Number((this.snowball?.vz ?? 0).toFixed(2)),
        radius: Number((this.snowball?.radius ?? 0.72).toFixed(2)),
        distanceRolled: Number((this.snowball?.distanceRolled ?? 0).toFixed(2)),
      },
    };
  }

  private syncHandleState(): void {
    if (!this.handle) return;
    this.handle.state = this.buildSnapshot();
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleGlobalKeys);
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.input.dispose();
    this.clearTiles();
    this.clearActiveSnowman();
    this.clearEndingSnowmen();
    this.renderer.dispose();
  }
}
