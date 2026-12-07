export type GameScreen = 'title' | 'playing' | 'celebration';

export type MissionStepType =
  | 'under_bridge'
  | 'through_torii'
  | 'stop_frog'
  | 'between_rocks'
  | 'around_island'
  | 'to_lantern'
  | 'follow_koi'
  | 'home_dock'
  | 'go_straight'
  | 'turn_left'
  | 'turn_right';

export interface MissionDef {
  /** Exact English sentence shown at the top and spoken aloud with en-US speech synthesis. */
  sentence: string;
  /** Ordered sequence of actions the paper boat must genuinely perform. */
  steps: MissionStepType[];
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface WaterCurrent {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxAge: number;
  strength: number;
}

export interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  age: number;
  maxAge: number;
  strength: number;
  pushed: boolean;
}

export interface BoatState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  bobPhase: number;
  glowTimer: number;
  wake: Array<{ x: number; y: number; alpha: number }>;
}

export interface KoiState {
  x: number;
  y: number;
  angle: number;
  t: number;
}

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  missionIndex: number;
  totalMissions: number;
  currentSentence: string;
  currentStep: MissionStepType | null;
  stepIndex: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startVoyage(): void;
  replaySpeech(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: unknown;
      gamepad?: unknown;
      multiplayer?: unknown;
    };
  }
}
