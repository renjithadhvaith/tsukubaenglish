import { SnowballGame } from './game';

async function bootstrap(): Promise<void> {
  // Wait for custom OFL fonts before rendering canvas textures so tile labels use VarelaRound/LilitaOne
  try {
    await document.fonts.ready;
  } catch {
    // Proceed with fallback fonts if document.fonts is unavailable
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #game-canvas element');
  }

  const game = new SnowballGame(canvas);
  window.game = game.handle;
  await game.init();
}

void bootstrap();
