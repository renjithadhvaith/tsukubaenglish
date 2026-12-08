export type ScreenMode = 'title' | 'playing' | 'finale' | 'gameover';

export type GamePhase =
  | 'title'
  | 'explore'
  | 'approach'
  | 'listen'
  | 'play'
  | 'retry'
  | 'transform'
  | 'finale'
  | 'results';

export interface SentenceEntry {
  text: string;
  stress: string;
}

export interface SyllableToken {
  display: string;
  raw: string;
  wordIndex: number;
  stressed: boolean;
  /** Time offset in seconds from start of beat track */
  timeSec: number;
  /** Duration in seconds */
  durationSec: number;
  /** Hit state during Rin's turn */
  state: 'pending' | 'active' | 'hit' | 'missed';
}

export interface CreatureDef {
  id: string;
  name: string;
  jpName: string;
  textureKey: string;
  zone: 0 | 1 | 2;
  worldX: number;
  floatOffsetY: number;
  accentColor: number;
  glowColor: number;
  transformType: 'bridge' | 'waterfall' | 'sky';
  grounded?: boolean;
  usePerch?: boolean;
  opaqueHeight?: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  phase: GamePhase;
  creatureIndex: number;
  totalCreatures: number;
  score: number;
  stars: number;
  lives: number;
  currentSentence: string;
  musicEnabled: boolean;
  player: {
    x: number;
    y: number;
    isPlayingGuitar: boolean;
    onGround: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  startGame: () => void;
  triggerPlayTap: () => void;
  sim: (seconds: number) => void;
  pause: () => void;
  resume: () => void;
  replaySentence: () => void;
  toggleMusic: () => void;
  peekWorld?: (x: number, finale?: boolean) => void;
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
        setControls?: (config: unknown) => void;
      };
      multiplayer?: unknown;
    };
  }
}
