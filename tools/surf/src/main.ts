import { SoundEngine } from './audio';
import { platform } from './platform';
import { OceanRenderer } from './renderer';
import {
  getBeatDurationForSentence,
  LEAD_IN_BEATS,
  parseSentence,
  SENTENCES,
} from './sentences';
import {
  FireworkRocket,
  FloatingFeedback,
  GameScreen,
  ParsedSentence,
  Particle,
  PlayPhase,
  SurferState,
} from './types';
import { clamp, evaluateWaveHeight, evaluateWaveSlope, lerp } from './waveMath';

const FIREWORK_COLORS = ['#ffd966', '#ff7b8a', '#48f5ff', '#c59bff', '#7dffb3', '#ffae52'];

class SoundWaveSurfGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer: OceanRenderer;
  private audio: SoundEngine;

  // DOM UI references
  private topHud: HTMLElement;
  private waveCounter: HTMLElement;
  private starCounter: HTMLElement;
  private phaseBanner: HTMLElement;
  private bottomHint: HTMLElement;
  private btnReplay: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private titleScreen: HTMLElement;
  private summaryScreen: HTMLElement;
  private finaleScreen: HTMLElement;
  private summaryKicker: HTMLElement;
  private summaryStars: HTMLElement;
  private summarySentence: HTMLElement;
  private finaleStars: HTMLElement;
  private btnNextWave: HTMLButtonElement;

  // Viewport
  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Core game state
  private screen: GameScreen = 'title';
  private phase: PlayPhase = 'listen';
  private paused = false;
  private time = 0;
  private lastTimestamp = 0;
  private rafId = 0;

  // Progression across the 8 sentences
  private sentenceIndex = 0;
  private sentence: ParsedSentence = parseSentence(SENTENCES[0]);
  private nightProgress = 0;
  private targetNightProgress = 0;
  private score = 0;
  private totalStars = 0;
  private bestStars = 0;

  // Per-sentence tracking
  private sentencePerfects = 0;
  private sentenceGoods = 0;
  private sentenceWobbles = 0;
  private lastBeatTick = -1;

  // Listen phase state
  private listenElapsed = 0;
  private listenActiveIndex = -1;
  private listenDoneTimer = -1;

  // Camera & Surfer
  private cameraBeat = 0;
  private surfer: SurferState = {
    beat: 0,
    worldY: 0,
    jumpOffset: 0,
    jumpVel: 0,
    slopeAngle: 0,
    trickTimer: 0,
    wobbleTimer: 0,
    pose: 'ride',
  };

  // Visual effects
  private particles: Particle[] = [];
  private feedbacks: FloatingFeedback[] = [];
  private fireworks: FireworkRocket[] = [];
  private feedbackIdCounter = 1;
  private sprayAccum = 0;
  private fireworkTimer = 0;

  // Hardware gamepad polling edge detector
  private prevGamepadPressed = false;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D canvas context');
    this.ctx = ctx;

    this.topHud = document.getElementById('top-hud') as HTMLElement;
    this.waveCounter = document.getElementById('wave-counter') as HTMLElement;
    this.starCounter = document.getElementById('star-counter') as HTMLElement;
    this.phaseBanner = document.getElementById('phase-banner') as HTMLElement;
    this.bottomHint = document.getElementById('bottom-hint') as HTMLElement;
    this.btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.titleScreen = document.getElementById('title-screen') as HTMLElement;
    this.summaryScreen = document.getElementById('summary-screen') as HTMLElement;
    this.finaleScreen = document.getElementById('finale-screen') as HTMLElement;
    this.summaryKicker = document.getElementById('summary-kicker') as HTMLElement;
    this.summaryStars = document.getElementById('summary-stars') as HTMLElement;
    this.summarySentence = document.getElementById('summary-sentence') as HTMLElement;
    this.finaleStars = document.getElementById('finale-stars') as HTMLElement;
    this.btnNextWave = document.getElementById('btn-next-wave') as HTMLButtonElement;

    this.renderer = new OceanRenderer();
    this.audio = new SoundEngine();

    this.handleResize();
    this.bindEvents();
    this.registerWindowHandle();

    // Non-blocking storage hydration
    platform.loadBestStars().then((best) => {
      this.bestStars = best;
    });

    // Wait briefly for offline OFL fonts, then start loop immediately
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.catch(() => {});
    }

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private getPixelsPerBeat(): number {
    // During Listen phase, fit the entire sentence comfortably on screen so kids see the whole wave shape!
    if (this.screen === 'playing' && this.phase === 'listen') {
      const count = Math.max(5, this.sentence.syllables.length);
      return clamp((this.width * 0.72) / count, 96, 195);
    }
    return clamp(this.width * 0.175, 138, 230);
  }

  private handleResize = (): void => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);

    // Primary Start CTA
    const btnStart = document.getElementById('btn-start');
    btnStart?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startNewRun();
    });

    // Next Wave CTA
    this.btnNextWave.addEventListener('click', (e) => {
      e.stopPropagation();
      this.advanceToNextSentence();
    });

    // Play Again CTA
    const btnPlayAgain = document.getElementById('btn-play-again');
    btnPlayAgain?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startNewRun();
    });

    // Replay Speaker buttons (in HUD and on Summary card)
    this.btnReplay.addEventListener('click', (e) => {
      e.stopPropagation();
      this.replayCurrentSentenceAudio();
    });

    const btnSummaryReplay = document.getElementById('btn-summary-replay');
    btnSummaryReplay?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.unlock();
      this.audio.speakSentence(this.sentence.config.text, 3600);
    });

    // Mute toggle
    this.btnMute.addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? '🔇 Off' : '🎵 On';
    });

    // Canvas pointer (mouse click & touch tap anywhere on the wave ocean)
    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.audio.unlock();
      if (this.screen === 'playing') {
        this.handleSurfAction();
      }
    });

    // Spacebar / Enter keyboard controls
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        this.audio.unlock();
        if (this.screen === 'title') {
          this.startNewRun();
        } else if (this.screen === 'playing') {
          this.handleSurfAction();
        } else if (this.screen === 'summary') {
          this.advanceToNextSentence();
        } else if (this.screen === 'finale') {
          this.startNewRun();
        }
      } else if (e.code === 'KeyR' && this.screen === 'playing') {
        this.replayCurrentSentenceAudio();
      } else if (e.code === 'KeyM') {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? '🔇 Off' : '🎵 On';
      }
    });
  }

  private startNewRun(): void {
    this.audio.unlock();
    this.sentenceIndex = 0;
    this.score = 0;
    this.totalStars = 0;
    this.fireworks = [];
    this.particles = [];
    this.feedbacks = [];

    this.titleScreen.classList.remove('active');
    this.summaryScreen.classList.remove('active');
    this.finaleScreen.classList.remove('active');
    this.topHud.classList.remove('hidden');

    this.loadSentence(0);
  }

  private loadSentence(idx: number): void {
    this.sentenceIndex = idx;
    this.sentence = parseSentence(SENTENCES[idx]);
    this.screen = 'playing';
    this.phase = 'listen';

    // Smooth sunset (0.0) -> twilight (0.5) -> glowing bioluminescent night (1.0)
    this.targetNightProgress = SENTENCES.length > 1 ? idx / (SENTENCES.length - 1) : 0;
    if (idx === 0) {
      this.nightProgress = 0;
    }

    this.sentencePerfects = 0;
    this.sentenceGoods = 0;
    this.sentenceWobbles = 0;
    this.lastBeatTick = -1;

    this.surfer = {
      beat: 0.3,
      worldY: 0,
      jumpOffset: 0,
      jumpVel: 0,
      slopeAngle: 0,
      trickTimer: 0,
      wobbleTimer: 0,
      pose: 'ride',
    };
    this.cameraBeat = 1.6;

    this.updateHud();
    this.startListenPhase();
  }

  private startListenPhase(): void {
    this.phase = 'listen';
    this.listenElapsed = 0;
    this.listenActiveIndex = -1;
    this.listenDoneTimer = -1;

    // Position surfer calmly on the left while the whole sentence wave shape is displayed
    this.surfer.beat = 0.25;
    this.surfer.jumpOffset = 0;
    this.surfer.jumpVel = 0;
    this.surfer.pose = 'ride';

    this.phaseBanner.textContent = '🔊 LISTEN FIRST...';
    this.phaseBanner.className = 'listen';
    this.bottomHint.textContent = 'Watch the BIG stressed waves light up as you listen!';
    this.bottomHint.classList.remove('hidden');
    this.btnReplay.classList.add('speaking');

    const beatDur = getBeatDurationForSentence(this.sentenceIndex) * 0.72;
    const totalListenMs = Math.round((this.sentence.syllables.length * beatDur + 0.9) * 1000);

    this.audio.speakSentence(this.sentence.config.text, totalListenMs, () => {
      this.btnReplay.classList.remove('speaking');
    });
  }

  private replayCurrentSentenceAudio(): void {
    this.audio.unlock();
    if (this.screen !== 'playing') return;
    // Reset current sentence back into Listen First phase so kids can hear it clearly and surf fresh!
    this.sentence = parseSentence(SENTENCES[this.sentenceIndex]);
    this.sentencePerfects = 0;
    this.sentenceGoods = 0;
    this.sentenceWobbles = 0;
    this.lastBeatTick = -1;
    this.startListenPhase();
  }

  private startSurfPhase(): void {
    this.phase = 'surf';
    this.btnReplay.classList.remove('speaking');
    this.surfer.beat = 0;
    this.surfer.jumpOffset = 0;
    this.surfer.jumpVel = 0;
    this.surfer.pose = 'ride';
    this.lastBeatTick = -1;

    this.phaseBanner.textContent = '🌊 SURF THE BIG WAVES!';
    this.phaseBanner.className = 'surf';
    this.bottomHint.textContent = 'Tap or press Space on BIG waves — glide over small ones!';
    this.bottomHint.classList.remove('hidden');
  }

  private handleSurfAction(): void {
    // Allow tapping during Listen phase only after the sentence has played once to jump right in
    if (this.phase === 'listen') {
      if (this.listenElapsed > 1.2) {
        this.audio.stopSpeech();
        this.startSurfPhase();
      }
      return;
    }

    if (this.phase !== 'surf') return;

    const currentBeat = this.surfer.beat;
    const layout = this.renderer.getWaveLayout(this.width, this.height);
    const ppb = this.getPixelsPerBeat();
    const surferX = layout.surferScreenX + (this.surfer.beat - this.cameraBeat) * ppb;
    const waveH = evaluateWaveHeight(
      this.surfer.beat,
      this.sentence.syllables,
      this.time,
      layout.bigWavePx,
      layout.smallWavePx
    );
    const surferY = layout.waterBaseY - waveH - this.surfer.jumpOffset;

    // Find closest syllable wave
    let nearestIdx = -1;
    let nearestDist = Infinity;
    for (let i = 0; i < this.sentence.syllables.length; i++) {
      const s = this.sentence.syllables[i];
      const dist = Math.abs(currentBeat - s.beatPos);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    }

    if (nearestIdx >= 0) {
      const target = this.sentence.syllables[nearestIdx];

      if (target.stressed && target.hitState === 'pending') {
        if (nearestDist <= 0.24) {
          // PERFECT!
          target.hitState = 'perfect';
          target.glowPulse = 1.0;
          this.sentencePerfects += 1;
          this.score += 100;
          this.triggerJumpTrick(surferX, surferY, true);
          return;
        } else if (nearestDist <= 0.44) {
          // GOOD!
          target.hitState = 'good';
          target.glowPulse = 0.85;
          this.sentenceGoods += 1;
          this.score += 70;
          this.triggerJumpTrick(surferX, surferY, false);
          return;
        }
      } else if (!target.stressed && nearestDist <= 0.38) {
        // Tapped on a small unstressed wave -> soft splash & cute wobble!
        target.hitState = 'wobbled';
        this.triggerSoftSplash(surferX, surferY, 'Glide small waves!');
        return;
      }
    }

    // Mistimed tap in trough between waves -> soft splash & gentle wobble (never a fail!)
    this.triggerSoftSplash(surferX, surferY, 'Wait for BIG wave!');
  }

  private triggerJumpTrick(x: number, y: number, perfect: boolean): void {
    this.surfer.jumpVel = perfect ? 560 : 480;
    this.surfer.trickTimer = 0.58;
    this.surfer.wobbleTimer = 0;
    this.surfer.pose = 'trick';

    this.audio.playJumpChime(perfect);

    // Expanding light ring
    this.particles.push({
      x,
      y: y - 10,
      vx: 0,
      vy: 0,
      size: 16,
      life: 0.48,
      maxLife: 0.48,
      color: perfect ? '#ffe066' : '#6ef7ff',
      alpha: 0.95,
      kind: 'ring',
      gravity: 0,
    });

    // Golden / bioluminescent burst of sparkles
    const count = perfect ? 24 : 15;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const speed = (perfect ? 140 : 100) + Math.random() * 190;
      this.particles.push({
        x,
        y: y - 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: (perfect ? 5 : 4) + Math.random() * 4.5,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.85,
        color: i % 3 === 0 ? '#ffffff' : perfect ? '#ffd94a' : '#7ef9ff',
        alpha: 1,
        kind: 'sparkle',
        gravity: 220,
      });
    }

    this.spawnFeedback(
      perfect ? 'Perfect!' : 'Good!',
      x,
      y - 95,
      perfect ? '#ffe46b' : '#8bf9ff',
      perfect ? 1.15 : 0.98
    );
  }

  private triggerSoftSplash(x: number, y: number, hint: string): void {
    this.sentenceWobbles += 1;
    this.surfer.wobbleTimer = 0.48;
    this.surfer.pose = 'wobble';
    if (this.surfer.jumpOffset < 5) {
      this.surfer.jumpVel = 130; // Cute tiny hop-wobble
    }

    this.audio.playSoftSplash();

    // Soft water spray droplets
    for (let i = 0; i < 16; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = 70 + Math.random() * 140;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y - 4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 4,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.65,
        color: this.nightProgress > 0.55 ? '#9bfaff' : '#fff6e8',
        alpha: 0.88,
        kind: 'spray',
        gravity: 420,
      });
    }

    this.spawnFeedback(hint, x, y - 78, '#ffd4c2', 0.82);
  }

  private spawnFeedback(text: string, x: number, y: number, color: string, scale = 1): void {
    this.feedbacks.push({
      id: this.feedbackIdCounter++,
      text,
      x,
      y,
      vy: -54,
      life: 0.95,
      maxLife: 0.95,
      color,
      scale,
    });
  }

  private finishSentence(): void {
    this.screen = 'summary';
    this.bottomHint.classList.add('hidden');
    this.phaseBanner.textContent = '✨ WAVE COMPLETE!';
    this.phaseBanner.className = 'listen';

    const totalStressed = Math.max(1, this.sentence.stressedCount);
    const hitRatio = (this.sentencePerfects + this.sentenceGoods) / totalStressed;

    let stars = 1; // Always encouraging!
    if (hitRatio >= 0.85 && this.sentenceWobbles <= 1) {
      stars = 3;
    } else if (hitRatio >= 0.55) {
      stars = 2;
    }

    this.totalStars += stars;
    if (this.totalStars > this.bestStars) {
      this.bestStars = this.totalStars;
      platform.saveBestStars(this.bestStars);
    }

    this.audio.playSummaryFanfare(stars);
    this.updateHud();

    // Populate celebratory summary card with stressed syllables BIG & CAPITALS
    this.summaryKicker.textContent =
      stars === 3 ? 'AMAZING RHYTHM!' : stars === 2 ? 'GREAT SURFING!' : 'NICE WAVE! KEEP RIDING!';

    const starEls = this.summaryStars.querySelectorAll('.star-icon');
    starEls.forEach((el, idx) => {
      if (idx < stars) el.classList.add('lit');
      else el.classList.remove('lit');
    });

    this.renderSummarySentenceDOM();
    this.btnNextWave.textContent =
      this.sentenceIndex < SENTENCES.length - 1 ? 'Next Wave →' : 'Night Finale ✨';

    this.summaryScreen.classList.add('active');
  }

  private renderSummarySentenceDOM(): void {
    this.summarySentence.innerHTML = '';

    // Group syllables back into words so multi-syllable words stay together cleanly
    const wordsMap = new Map<number, typeof this.sentence.syllables>();
    for (const s of this.sentence.syllables) {
      const list = wordsMap.get(s.wordIndex) || [];
      list.push(s);
      wordsMap.set(s.wordIndex, list);
    }

    wordsMap.forEach((syls) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'word-group';
      syls.forEach((s) => {
        const span = document.createElement('span');
        span.className = s.stressed ? 'syl-stressed' : 'syl-weak';
        span.textContent = s.stressed ? s.cleanText.toUpperCase() : s.cleanText;
        wordSpan.appendChild(span);
      });
      this.summarySentence.appendChild(wordSpan);
    });
  }

  private advanceToNextSentence(): void {
    this.audio.unlock();
    this.summaryScreen.classList.remove('active');

    if (this.sentenceIndex < SENTENCES.length - 1) {
      this.loadSentence(this.sentenceIndex + 1);
    } else {
      this.enterNightFinale();
    }
  }

  private enterNightFinale(): void {
    this.screen = 'finale';
    this.targetNightProgress = 1.0;
    this.topHud.classList.add('hidden');
    this.bottomHint.classList.add('hidden');

    const maxStars = SENTENCES.length * 3;
    this.finaleStars.textContent = `★ ${this.totalStars} / ${maxStars} Stars`;
    this.finaleScreen.classList.add('active');

    // Launch immediate celebratory fireworks
    this.fireworkTimer = 0.05;
    this.audio.playSummaryFanfare(3);
  }

  private updateHud(): void {
    this.waveCounter.innerHTML = `Wave <span class="accent">${this.sentenceIndex + 1} / ${SENTENCES.length}</span>`;
    this.starCounter.innerHTML = `★ <span class="accent">${this.totalStars}</span>`;
  }

  private pollGamepad(): void {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    let pressed = false;
    for (let i = 0; i < pads.length; i++) {
      const pad = pads[i];
      if (!pad) continue;
      if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed || pad.buttons[2]?.pressed) {
        pressed = true;
        break;
      }
    }
    if (pressed && !this.prevGamepadPressed) {
      this.audio.unlock();
      if (this.screen === 'title') this.startNewRun();
      else if (this.screen === 'playing') this.handleSurfAction();
      else if (this.screen === 'summary') this.advanceToNextSentence();
      else if (this.screen === 'finale') this.startNewRun();
    }
    this.prevGamepadPressed = pressed;
  }

  private step(dt: number): void {
    this.time += dt;
    this.pollGamepad();

    // Smoothly transition sky & ocean lighting
    this.nightProgress = lerp(this.nightProgress, this.targetNightProgress, clamp(dt * 1.4, 0, 1));

    // Update synthesized chill-tropical / synthwave ambient soundtrack
    this.audio.updateMusic(dt, this.nightProgress, this.audio.isSpeaking());

    const layout = this.renderer.getWaveLayout(this.width, this.height);
    const ppb = this.getPixelsPerBeat();

    // Decay syllable glow pulses
    for (let i = 0; i < this.sentence.syllables.length; i++) {
      const s = this.sentence.syllables[i];
      if (s.glowPulse > 0) {
        s.glowPulse = Math.max(0, s.glowPulse - dt * 1.9);
      }
    }

    if (this.screen === 'title' || this.screen === 'finale') {
      // Surfer cruises endlessly on serene sunset / bioluminescent night waves
      const cruiseSpeed = 1.05;
      this.surfer.beat += dt * cruiseSpeed;
      this.cameraBeat = this.surfer.beat;
      this.surfer.pose = 'ride';
      this.surfer.slopeAngle = lerp(
        this.surfer.slopeAngle,
        evaluateWaveSlope(this.surfer.beat, [], this.time, layout.bigWavePx, layout.smallWavePx, ppb),
        clamp(dt * 10, 0, 1)
      );

      // Ambient spray & bioluminescent plankton trail
      this.emitSurferTrail(dt, layout, ppb, []);

      if (this.screen === 'finale') {
        this.updateFireworks(dt);
      }
    } else if (this.screen === 'playing') {
      if (this.phase === 'listen') {
        this.updateListenPhase(dt, layout, ppb);
      } else {
        this.updateSurfPhase(dt, layout, ppb);
      }
    } else if (this.screen === 'summary') {
      // Gentle idle float behind summary card
      this.surfer.slopeAngle = lerp(this.surfer.slopeAngle, 0, clamp(dt * 5, 0, 1));
    }

    this.updateParticles(dt);
    this.updateFeedbacks(dt);
  }

  private updateListenPhase(
    dt: number,
    layout: ReturnType<OceanRenderer['getWaveLayout']>,
    ppb: number
  ): void {
    this.listenElapsed += dt;

    // Frame the full sentence across the ocean so kids see the entire stress shape!
    const firstBeat = LEAD_IN_BEATS;
    const targetCam = firstBeat - 0.85;
    this.cameraBeat = lerp(this.cameraBeat, targetCam, clamp(dt * 4.5, 0, 1));
    this.surfer.beat = this.cameraBeat - 0.55;
    this.surfer.slopeAngle = lerp(
      this.surfer.slopeAngle,
      evaluateWaveSlope(
        this.surfer.beat,
        this.sentence.syllables,
        this.time,
        layout.bigWavePx,
        layout.smallWavePx,
        ppb
      ),
      clamp(dt * 8, 0, 1)
    );

    // Light up each syllable wave in rhythm while the sentence is read aloud
    const listenStepDur = getBeatDurationForSentence(this.sentenceIndex) * 0.66;
    const startDelay = 0.25;
    const activeIdx = Math.floor((this.listenElapsed - startDelay) / listenStepDur);

    if (activeIdx >= 0 && activeIdx < this.sentence.syllables.length) {
      if (activeIdx !== this.listenActiveIndex) {
        this.listenActiveIndex = activeIdx;
        const syl = this.sentence.syllables[activeIdx];
        syl.glowPulse = 1.0;
        this.audio.playListenPulse(syl.stressed);
      }
    } else if (activeIdx >= this.sentence.syllables.length) {
      this.listenActiveIndex = -1;
      if (this.listenDoneTimer < 0) {
        this.listenDoneTimer = 0.65;
      }
    }

    if (this.listenDoneTimer >= 0) {
      this.listenDoneTimer -= dt;
      if (this.listenDoneTimer <= 0 && !this.audio.isSpeaking()) {
        this.startSurfPhase();
      } else if (this.listenDoneTimer <= -1.2) {
        // Hard cap so even a slow browser TTS never stalls transition
        this.audio.stopSpeech();
        this.startSurfPhase();
      }
    }
  }

  private updateSurfPhase(
    dt: number,
    layout: ReturnType<OceanRenderer['getWaveLayout']>,
    ppb: number
  ): void {
    const beatDur = getBeatDurationForSentence(this.sentenceIndex);
    const beatsPerSec = 1 / beatDur;

    this.surfer.beat += dt * beatsPerSec;
    this.cameraBeat = lerp(this.cameraBeat, this.surfer.beat, clamp(dt * 12, 0, 1));

    // Beat percussion synchronized to exact integer beats
    const beatIndex = Math.floor(this.surfer.beat);
    if (beatIndex > this.lastBeatTick && beatIndex >= 0) {
      this.lastBeatTick = beatIndex;
      const sylIdx = beatIndex - LEAD_IN_BEATS;
      if (sylIdx < 0) {
        this.audio.playBeat(false, true); // Gentle count-in click
      } else if (sylIdx < this.sentence.syllables.length) {
        const syl = this.sentence.syllables[sylIdx];
        this.audio.playBeat(syl.stressed, false);
      }
    }

    // Check passed syllables for smooth glides or gentle misses
    for (let i = 0; i < this.sentence.syllables.length; i++) {
      const s = this.sentence.syllables[i];
      if (s.hitState !== 'pending') continue;

      if (!s.stressed && this.surfer.beat > s.beatPos + 0.12) {
        // Glided smoothly over an unstressed small wave!
        s.hitState = 'glided';
        s.glowPulse = 0.45;
      } else if (s.stressed && this.surfer.beat > s.beatPos + 0.44) {
        // Passed a big wave without tapping — friendly gentle reminder, never harsh
        s.hitState = 'missed';
        const sx = layout.surferScreenX + (this.surfer.beat - this.cameraBeat) * ppb;
        const waveH = evaluateWaveHeight(
          this.surfer.beat,
          this.sentence.syllables,
          this.time,
          layout.bigWavePx,
          layout.smallWavePx
        );
        this.spawnFeedback('Tap BIG waves!', sx, layout.waterBaseY - waveH - 75, '#ffd7b8', 0.8);
      }
    }

    // Surfer jump physics
    if (this.surfer.jumpOffset > 0 || this.surfer.jumpVel > 0) {
      this.surfer.jumpOffset += this.surfer.jumpVel * dt;
      this.surfer.jumpVel -= 1420 * dt;
      if (this.surfer.jumpOffset <= 0) {
        this.surfer.jumpOffset = 0;
        this.surfer.jumpVel = 0;
      }
    }

    // Surfer pose timers
    if (this.surfer.trickTimer > 0) {
      this.surfer.trickTimer -= dt;
      this.surfer.pose = 'trick';
    } else if (this.surfer.wobbleTimer > 0) {
      this.surfer.wobbleTimer -= dt;
      this.surfer.pose = 'wobble';
    } else {
      this.surfer.pose = 'ride';
    }

    // Smoothly align surfboard to ocean wave contour
    const targetSlope = evaluateWaveSlope(
      this.surfer.beat,
      this.sentence.syllables,
      this.time,
      layout.bigWavePx,
      layout.smallWavePx,
      ppb
    );
    this.surfer.slopeAngle = lerp(this.surfer.slopeAngle, targetSlope, clamp(dt * 14, 0, 1));

    // Emit water spray & bioluminescent plankton trail
    this.emitSurferTrail(dt, layout, ppb, this.sentence.syllables);

    // Check sentence completion
    if (this.surfer.beat >= this.sentence.totalBeats) {
      this.finishSentence();
    }
  }

  private emitSurferTrail(
    dt: number,
    layout: ReturnType<OceanRenderer['getWaveLayout']>,
    ppb: number,
    syllables: ParsedSentence['syllables']
  ): void {
    this.sprayAccum += dt;
    if (this.sprayAccum < 0.032) return;
    this.sprayAccum = 0;

    const sx = layout.surferScreenX + (this.surfer.beat - this.cameraBeat) * ppb;
    const waveH = evaluateWaveHeight(
      this.surfer.beat,
      syllables,
      this.time,
      layout.bigWavePx,
      layout.smallWavePx
    );
    const wy = layout.waterBaseY - waveH;

    // On water -> white foam spray + glowing plankton trail at night
    if (this.surfer.jumpOffset < 10) {
      this.particles.push({
        x: sx - 24 + (Math.random() - 0.5) * 10,
        y: wy + (Math.random() - 0.5) * 6,
        vx: -85 - Math.random() * 65,
        vy: -20 - Math.random() * 45,
        size: 2.5 + Math.random() * 3.5,
        life: 0.42 + Math.random() * 0.25,
        maxLife: 0.65,
        color: this.nightProgress > 0.45 ? '#aefbff' : '#fff8ec',
        alpha: 0.72,
        kind: 'spray',
        gravity: 160,
      });

      if (this.nightProgress > 0.25) {
        this.particles.push({
          x: sx - 18 + (Math.random() - 0.5) * 26,
          y: wy + 4 + Math.random() * 14,
          vx: -60 - Math.random() * 50,
          vy: (Math.random() - 0.5) * 24,
          size: 2.5 + Math.random() * 4,
          life: 0.75 + Math.random() * 0.5,
          maxLife: 1.25,
          color: Math.random() > 0.35 ? '#48f5ff' : '#7effd4',
          alpha: 0.45 + this.nightProgress * 0.5,
          kind: 'plankton',
          gravity: -12,
        });
      }
    } else if (this.surfer.pose === 'trick') {
      // Mid-air sparkle ribbon during a trick
      this.particles.push({
        x: sx - 10 + (Math.random() - 0.5) * 18,
        y: wy - this.surfer.jumpOffset - 12,
        vx: -50 + (Math.random() - 0.5) * 30,
        vy: 10 + Math.random() * 20,
        size: 3.5 + Math.random() * 3.5,
        life: 0.45,
        maxLife: 0.45,
        color: this.nightProgress > 0.6 ? '#7ef9ff' : '#ffe066',
        alpha: 0.9,
        kind: 'sparkle',
        gravity: 40,
      });
    }
  }

  private updateFireworks(dt: number): void {
    this.fireworkTimer -= dt;
    if (this.fireworkTimer <= 0) {
      this.fireworkTimer = 0.55 + Math.random() * 0.65;
      const startX = this.width * (0.12 + Math.random() * 0.76);
      const targetY = this.height * (0.11 + Math.random() * 0.25);
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      this.fireworks.push({
        x: startX,
        y: this.height * 0.52,
        targetY,
        vx: (Math.random() - 0.5) * 45,
        vy: -380 - Math.random() * 140,
        color,
        exploded: false,
      });
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      fw.vy += 120 * dt;

      if (fw.y <= fw.targetY || fw.vy >= -30) {
        fw.exploded = true;
        this.audio.playFireworkBurst();
        const burstCount = 34;
        const secondaryColor = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
        for (let j = 0; j < burstCount; j++) {
          const angle = (Math.PI * 2 * j) / burstCount + Math.random() * 0.15;
          const speed = 75 + Math.random() * 175;
          this.particles.push({
            x: fw.x,
            y: fw.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2.8 + Math.random() * 3.2,
            life: 1.0 + Math.random() * 0.55,
            maxLife: 1.55,
            color: j % 3 === 0 ? secondaryColor : fw.color,
            alpha: 1,
            kind: 'firework',
            gravity: 115,
          });
        }
        this.fireworks.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.kind === 'ring') {
        p.size += 195 * dt;
        p.alpha = p.life / p.maxLife;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        if (p.kind === 'firework') {
          p.vx *= Math.pow(0.28, dt);
          p.vy *= Math.pow(0.45, dt);
        }
        p.alpha = clamp(p.life / p.maxLife, 0, 1);
      }
    }
  }

  private updateFeedbacks(dt: number): void {
    for (let i = this.feedbacks.length - 1; i >= 0; i--) {
      const f = this.feedbacks[i];
      f.life -= dt;
      f.y += f.vy * dt;
      f.vy *= Math.pow(0.35, dt);
      if (f.life <= 0) {
        this.feedbacks.splice(i, 1);
      }
    }
  }

  private renderFrame(): void {
    this.renderer.render(this.ctx, this.width, this.height, {
      screen: this.screen,
      phase: this.phase,
      time: this.time,
      nightProgress: this.nightProgress,
      cameraBeat: this.cameraBeat,
      pixelsPerBeat: this.getPixelsPerBeat(),
      sentence: this.sentence,
      surfer: this.surfer,
      particles: this.particles,
      feedbacks: this.feedbacks,
      fireworks: this.fireworks,
      listenActiveIndex: this.listenActiveIndex,
    });
  }

  private loop = (now: number): void => {
    const dt = clamp((now - this.lastTimestamp) / 1000, 0, 0.05);
    this.lastTimestamp = now;

    if (!this.paused) {
      this.step(dt);
    }
    this.renderFrame();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen === 'finale' ? 'gameover' : self.screen,
          phase: self.phase,
          sentenceIndex: self.sentenceIndex,
          totalSentences: SENTENCES.length,
          score: self.score,
          totalStars: self.totalStars,
          lives: 3, // No lives lost in this encouraging rhythm game
          muted: self.audio.muted,
          player: {
            beat: Number(self.surfer.beat.toFixed(2)),
            pose: self.surfer.pose,
            jumpOffset: Math.round(self.surfer.jumpOffset),
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(stepDt);
        }
        self.renderFrame();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
        self.lastTimestamp = performance.now();
      },
      startGame() {
        self.startNewRun();
      },
      triggerAction() {
        self.handleSurfAction();
      },
      nextSentence() {
        self.advanceToNextSentence();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new SoundWaveSurfGame();
});
