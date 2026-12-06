import Phaser from 'phaser';
import { RiverScene } from './scenes/RiverScene';

/**
 * Phaser 4 TileSprite hardware-repeat patch so seamless POT water textures
 * keep crisp trilinear mipmaps without 1-2px tile border seams.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const renderer = game.renderer as unknown as {
    renderNodes?: { getNode?: (name: string) => any };
  };
  const nodes = renderer?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: any, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts to load before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const scene = new RiverScene();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#081326',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
      },
    },
    scene: [scene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.events.once(Phaser.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return scene.getDebugState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startVoyage() {
      scene.startVoyage();
    },
    replaySpeech() {
      scene.replaySpeech();
    },
  };
}

boot();
