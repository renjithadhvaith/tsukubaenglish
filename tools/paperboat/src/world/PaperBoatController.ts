import Phaser from 'phaser';
import { BoatState, MissionStepType } from '../types';
import { isoDepth } from './IsometricDepthSorter';

/**
 * Controls the hero candle-lit origami paper boat visuals:
 * - Soft water shadow & reflected hull shimmer
 * - Warm flickering inner candle glow inside the folded paper
 * - Smooth eased turn banking/tilt (angular velocity -> subtle roll squash)
 * - Lantern-styled L / R direction badges when a direction mission is active
 */
export class PaperBoatController {
  private scene: Phaser.Scene;
  private boatShadow!: Phaser.GameObjects.Ellipse;
  private boatGlow!: Phaser.GameObjects.Image;
  private boatSprite!: Phaser.GameObjects.Image;
  private candleFlame!: Phaser.GameObjects.Ellipse;
  private sideL!: Phaser.GameObjects.Container;
  private sideR!: Phaser.GameObjects.Container;

  private prevAngle = 0;
  private smoothedBank = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public build(initialBoat: BoatState): void {
    this.prevAngle = initialBoat.angle;
    this.smoothedBank = 0;

    this.boatShadow = this.scene.add
      .ellipse(initialBoat.x + 4, initialBoat.y + 8, 66, 36, 0x051424, 0.44)
      .setDepth(isoDepth(initialBoat.y, 0.9));

    this.boatGlow = this.scene.add
      .image(initialBoat.x, initialBoat.y, 'soft_glow')
      .setScale(0.78)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.32)
      .setDepth(isoDepth(initialBoat.y, 1.0));

    this.boatSprite = this.scene.add
      .image(initialBoat.x, initialBoat.y, 'paper_boat_3d')
      .setScale(0.92, 0.86)
      .setDepth(isoDepth(initialBoat.y, 1.15));

    // Tiny warm candle flame tucked inside the origami center peak
    this.candleFlame = this.scene.add
      .ellipse(initialBoat.x, initialBoat.y - 2, 7, 10, 0xffe484, 0.92)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(isoDepth(initialBoat.y, 1.25));

    const mkSide = (label: string, fill: number, rim: number) => {
      const k = this.scene.add.container(0, 0).setDepth(isoDepth(initialBoat.y, 1.6)).setVisible(false);
      const outer = this.scene.add.circle(0, 0, 16, fill, 0.94).setStrokeStyle(2.4, rim, 0.95);
      const txt = this.scene.add
        .text(0, 1, label, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '18px',
          color: '#fffdf5',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      k.add([outer, txt]);
      return k;
    };

    this.sideL = mkSide('L', 0x2569c9, 0xffe8a3);
    this.sideR = mkSide('R', 0xd6482e, 0xffe8a3);
  }

  public getHudIgnoreObjects(): Phaser.GameObjects.GameObject[] {
    return [this.boatShadow, this.boatGlow, this.boatSprite, this.candleFlame, this.sideL, this.sideR];
  }

  public update(
    dt: number,
    elapsed: number,
    boat: BoatState,
    screen: string,
    activeStep: MissionStepType | null
  ): void {
    // Compute smooth turn angular velocity for natural banking feel
    let angDelta = boat.angle - this.prevAngle;
    while (angDelta > Math.PI) angDelta -= Math.PI * 2;
    while (angDelta < -Math.PI) angDelta += Math.PI * 2;
    this.prevAngle = boat.angle;

    const angVel = dt > 0.0001 ? angDelta / dt : 0;
    const targetBank = Phaser.Math.Clamp(angVel * 0.065, -0.14, 0.14);
    this.smoothedBank += (targetBank - this.smoothedBank) * Math.min(1, dt * 8.5);

    const bobScale = 1 + Math.sin(boat.bobPhase) * 0.032;
    const bobOffsetY = Math.sin(boat.bobPhase * 0.9) * 1.8;
    const bankSquashY = 1 - Math.abs(this.smoothedBank) * 0.45;

    const baseD = isoDepth(boat.y, 1.0);
    this.boatShadow
      .setPosition(boat.x + 4, boat.y + 8 + bobOffsetY * 0.4)
      .setRotation(boat.angle)
      .setDepth(baseD - 0.1);

    this.boatSprite
      .setPosition(boat.x, boat.y + bobOffsetY)
      .setRotation(boat.angle + this.smoothedBank * 0.25)
      .setScale(0.92 * bobScale, 0.86 * bobScale * bankSquashY)
      .setDepth(baseD + 0.15);

    // Warm inner candle flicker
    const flicker = 0.85 + Math.sin(elapsed * 11.5) * 0.1 + Math.cos(elapsed * 17.3) * 0.06;
    this.candleFlame
      .setPosition(boat.x, boat.y + bobOffsetY - 2)
      .setScale(flicker, 0.9 + Math.sin(elapsed * 14) * 0.14)
      .setDepth(baseD + 0.25);

    this.boatGlow.setPosition(boat.x, boat.y + bobOffsetY).setDepth(baseD);
    if (boat.glowTimer > 0) {
      const pulse = 0.62 + Math.sin(elapsed * 10) * 0.2;
      this.boatGlow.setAlpha(Math.min(0.95, boat.glowTimer * 0.65 * pulse));
      this.boatGlow.setScale(1.22 + Math.sin(elapsed * 8) * 0.14);
    } else {
      this.boatGlow.setAlpha(0.26 + Math.sin(elapsed * 5.2) * 0.05);
      this.boatGlow.setScale(0.76 * flicker);
    }

    // Direction badges (boat's own left / right)
    const dirStep =
      screen === 'playing' &&
      (activeStep === 'turn_left' || activeStep === 'turn_right' || activeStep === 'go_straight');
    this.sideL.setVisible(dirStep).setDepth(baseD + 0.6);
    this.sideR.setVisible(dirStep).setDepth(baseD + 0.6);
    if (dirStep) {
      const lx = Math.sin(boat.angle);
      const ly = -Math.cos(boat.angle);
      this.sideL.setPosition(boat.x + lx * 38, boat.y + ly * 38 + bobOffsetY);
      this.sideR.setPosition(boat.x - lx * 38, boat.y - ly * 38 + bobOffsetY);
      const pl = activeStep === 'turn_left' ? 1.15 + Math.sin(elapsed * 6) * 0.12 : 1;
      const pr = activeStep === 'turn_right' ? 1.15 + Math.sin(elapsed * 6) * 0.12 : 1;
      this.sideL.setScale(pl).setAlpha(activeStep === 'turn_right' ? 0.55 : 1);
      this.sideR.setScale(pr).setAlpha(activeStep === 'turn_left' ? 0.55 : 1);
    }
  }
}
