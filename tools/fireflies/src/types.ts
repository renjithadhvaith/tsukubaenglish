export type SoundCategory = 'L/R' | 'B/V' | 'S/TH' | 'SI/SHI' | 'F/H';

export interface WordOption {
  /** The full English word shown on the firefly and spoken aloud. */
  word: string;
  /** Start index (inclusive) of the tricky letters to highlight softly. */
  highlightStart: number;
  /** End index (exclusive) of the tricky letters to highlight softly. */
  highlightEnd: number;
}

export interface WordPair {
  id: string;
  category: SoundCategory;
  left: WordOption;
  right: WordOption;
}

export interface RoundSpec {
  pair: WordPair;
  targetSide: 'left' | 'right';
  targetWord: string;
  /** Display order of the two options (shuffled left/right each round). */
  displayLeft: WordOption;
  displayRight: WordOption;
  /** Which display slot holds the correct answer. */
  correctSlot: 0 | 1;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface GameStateSnapshot {
  screen: GameScreen;
  round: number;
  totalRounds: number;
  score: number;
  currentWord: string;
  currentCategory: string;
  currentPair: [string, string] | null;
  lives: number;
  musicEnabled: boolean;
  player: {
    jarX: number;
    jarY: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  startGame(): void;
  replayWord(): void;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

export interface LayoutMetrics {
  width: number;
  height: number;
  isShort: boolean;
  isNarrow: boolean;
  safePad: number;
  topBarHeight: number;
  jarX: number;
  jarY: number;
  jarScale: number;
  playLeft: number;
  playRight: number;
  playTop: number;
  playBottom: number;
  waterLineY: number;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get(key: string): Promise<string | null>;
        set(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
