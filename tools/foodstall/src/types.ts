export type CustomerId =
  | 'gama'
  | 'kitsune'
  | 'usagi'
  | 'hoot'
  | 'tora'
  | 'pan'
  | 'kame'
  | 'shiba';

export type FoodId =
  | 'takoyaki'
  | 'dango'
  | 'yakisoba'
  | 'onigiri'
  | 'kakigori'
  | 'taiyaki'
  | 'cotton_candy'
  | 'corn';

export interface OrderEntry {
  who: CustomerId;
  items: Partial<Record<FoodId, number>>;
  sentence: string;
}

export interface CustomerMeta {
  id: CustomerId;
  name: string;
  spritePath: string;
  accentColor: number;
}

export interface FoodMeta {
  id: FoodId;
  label: string;
  spritePath: string;
  /** Approximate visual display width in base 1280x720 coordinates */
  displayWidth: number;
  /** Approximate visual display height in base 1280x720 coordinates */
  displayHeight: number;
  /** Physics collider width in base 1280x720 coordinates */
  bodyWidth: number;
  /** Physics collider height in base 1280x720 coordinates */
  bodyHeight: number;
}

export type GameScreen = 'title' | 'playing' | 'celebration';

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    customerIndex: number;
    totalCustomers: number;
    currentCustomer: CustomerId | null;
    trayItems: Partial<Record<FoodId, number>>;
    trayAngleDeg: number;
    isToppling: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  dropFood?(foodId: FoodId, offsetX?: number): void;
  skipToCelebration?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<unknown>;
        set?: (key: string, value: unknown) => Promise<void>;
      };
      gamepad?: unknown;
      multiplayer?: unknown;
    };
  }
}
