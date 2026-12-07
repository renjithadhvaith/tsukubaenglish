export interface PhraseGap {
  /** True when the preceding consonant links naturally into the following vowel. */
  links: boolean;
  /** Short readable joined-sound badge shown on the shared lantern (e.g. "ki", "na"). */
  joinSound?: string;
  /** Brief Japanese phonics hint shown on feedback. */
  hintJp?: string;
}

export interface PhraseEntry {
  id: string;
  words: string[];
  gaps: PhraseGap[];
  spokenText: string;
  jpMeaning: string;
  linkedPreview: string;
}

export type GameScreen = 'title' | 'playing' | 'finale' | 'gameover';

export type RoundPhase =
  | 'idle'
  | 'entering'
  | 'listening'
  | 'deciding'
  | 'feedback'
  | 'celebrating';

export interface GameState {
  screen: GameScreen;
  round: number;
  totalRounds: number;
  score: number;
  currentPhrase: string;
  currentPhraseId: string;
  bpm: number;
  combo: number;
  correctGaps: number;
  totalGapsAttempted: number;
  phase: RoundPhase;
  activeGapIndex: number;
  musicOn: boolean;
  stars: number;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameState;
  startGame(): void;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerDrum(): void;
  speakCurrent(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null> | string | null;
        setItem?(key: string, value: string): Promise<void> | void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
      multiplayer?: unknown;
    };
  }
}
