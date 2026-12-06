export type GamePhase =
  | 'title'
  | 'playing'
  | 'rolling_to_center'
  | 'sentence_complete'
  | 'ending';

export interface PlayerSnapshot {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  radius: number;
  distanceRolled: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: GamePhase;
  score: number;
  lives: number;
  sentenceIndex: number;
  totalSentences: number;
  collectedCount: number;
  totalChunks: number;
  currentSentenceJa: string;
  collectedChunks: string[];
  player: PlayerSnapshot;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  nextSentence(): void;
  collectNextChunk(): boolean;
  triggerWrongChunk(): boolean;
  jumpToEnding(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<string | null>;
        set?: (key: string, value: string) => Promise<void>;
      };
      gamepad?: {
        setControls?: (cfg: unknown) => void;
      };
    };
  }
}
