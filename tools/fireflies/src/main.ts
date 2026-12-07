import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { RiceFieldScene } from './scenes/RiceFieldScene';
import type { GameHandle, GameStateSnapshot } from './types';

const container = document.getElementById('game-container') ?? document.body;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: container,
  width: window.innerWidth || 1280,
  height: window.innerHeight || 800,
  backgroundColor: '#091326',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    powerPreference: 'high-performance',
  },
  scene: [BootScene, RiceFieldScene],
};

const game = new Phaser.Game(config);

// Guard WebGL context loss gracefully
game.events.once(Phaser.Core.Events.READY, () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

function getMainScene(): RiceFieldScene | null {
  const sc = game.scene.getScene('RiceFieldScene') as RiceFieldScene | undefined;
  return sc ?? null;
}

const fallbackState: GameStateSnapshot = {
  screen: 'title',
  round: 0,
  totalRounds: 10,
  score: 0,
  currentWord: '',
  currentCategory: '',
  currentPair: null,
  lives: 1,
  musicEnabled: true,
  player: { jarX: 0, jarY: 0 },
};

const gameHandle: GameHandle = {
  get state(): GameStateSnapshot {
    const sc = getMainScene();
    return sc && sc.scene.isActive() ? sc.getStateSnapshot() : { ...fallbackState };
  },
  startGame(): void {
    const sc = getMainScene();
    if (sc && sc.scene.isActive()) {
      sc.startGame();
    }
  },
  replayWord(): void {
    const sc = getMainScene();
    if (sc && sc.scene.isActive()) {
      sc.replayCurrentWord();
    }
  },
  sim(seconds: number): void {
    const sc = getMainScene();
    if (!sc || !sc.scene.isActive()) return;
    const step = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / step));
    for (let i = 0; i < steps; i++) {
      sc.stepSimulation(step);
    }
  },
  pause(): void {
    const sc = getMainScene();
    if (sc && sc.scene.isActive()) {
      sc.scene.pause();
    }
  },
  resume(): void {
    const sc = getMainScene();
    if (sc && sc.scene.isPaused()) {
      sc.scene.resume();
    }
  },
};

window.game = gameHandle;
