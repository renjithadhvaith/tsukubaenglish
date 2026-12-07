export type GameScreen = 'title' | 'playing' | 'summary' | 'finale';
export type PlayPhase = 'listen' | 'surf';

export interface SentenceConfig {
  text: string;
  stress: string;
}

export interface ParsedSyllable {
  index: number;
  raw: string;          // Original syllable token (may include punctuation)
  display: string;      // Clean display text on the wave
  cleanText: string;    // Letters/punctuation without hyphen connectors
  stressed: boolean;    // True = BIG glowing wave; False = small ripple
  wordIndex: number;    // Which word in the sentence this syllable belongs to
  isWordStart: boolean;
  isWordEnd: boolean;
  beatPos: number;      // Center beat coordinate along the ocean timeline
  hitState: 'pending' | 'perfect' | 'good' | 'missed' | 'glided' | 'wobbled';
  glowPulse: number;    // 0..1 highlight animation during listen or hit
}

export interface ParsedSentence {
  config: SentenceConfig;
  syllables: ParsedSyllable[];
  stressedCount: number;
  totalBeats: number;
}

export interface SurferState {
  beat: number;         // Current horizontal position in beat coordinates
  worldY: number;       // Current Y offset relative to water surface
  jumpOffset: number;   // Height above wave surface (> 0 when airborne)
  jumpVel: number;      // Vertical velocity for jump arc
  slopeAngle: number;   // Smoothed surfboard tilt angle in radians
  trickTimer: number;   // > 0 shows trick pose + spin/lift flair
  wobbleTimer: number;  // > 0 shows cute wobble pose + gentle rock
  pose: 'ride' | 'trick' | 'wobble';
}

export interface FloatingFeedback {
  id: number;
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  scale: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  alpha: number;
  kind: 'spray' | 'sparkle' | 'plankton' | 'ring' | 'firework';
  gravity: number;
}

export interface FireworkRocket {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  color: string;
  exploded: boolean;
}

export interface Gull {
  x: number;
  y: number;
  speed: number;
  scale: number;
  wingPhase: number;
}

export interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  layer: number; // 0 = far, 1 = mid
  seed: number;
}

export interface GameHandle {
  state: {
    screen: string;
    phase: PlayPhase;
    sentenceIndex: number;
    totalSentences: number;
    score: number;
    totalStars: number;
    lives: number;
    muted: boolean;
    player: {
      beat: number;
      pose: string;
      jumpOffset: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  triggerAction(): void;
  nextSentence(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null>;
        setItem?(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls?(config: Record<string, unknown>): void;
      };
      multiplayer?: unknown;
    };
  }
}
