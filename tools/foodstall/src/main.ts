import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { StallScene } from './scenes/StallScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#261830',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  scene: [BootScene, StallScene],
};

const phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
window.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});

export default phaserGame;
