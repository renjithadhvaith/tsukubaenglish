import Phaser from 'phaser';
import { getRiverNorthY } from '../riverLayout';
import { isoDepth } from './IsometricDepthSorter';

/**
 * Interactive miniature mechanical landmarks adapted to Moonlit River:
 * 1. Painted-red-metal & brushed-steel Lantern Water-Wheel + Pump Station (NW bank)
 *    - Independently rotating 8-blade water wheel
 *    - Oscillating blue-rimmed pressure gauge needle
 *    - Warm glowing lantern indicator lamp + water spray droplets
 * 2. Companion Red/Steel Channel Sluice Gate (NE bank)
 *    - Indicator light brightens and gate rises smoothly as missions progress
 *
 * Reacts to mission/step completions with a joyful speed boost & warm glow surge.
 */
export class MechanicalObjectAnimator {
  private scene: Phaser.Scene;
  private wheelGfx!: Phaser.GameObjects.Graphics;
  private gaugeNeedle!: Phaser.GameObjects.Rectangle;
  private pumpLampGlow!: Phaser.GameObjects.Image;
  private sluiceLampGlow!: Phaser.GameObjects.Image;
  private sluiceGateBar!: Phaser.GameObjects.Rectangle;
  private splashGfx!: Phaser.GameObjects.Graphics;

  private wheelAngle = 0;
  private boostTimer = 0;
  private reducedMotion = false;

  public readonly pumpX = 258;
  public readonly pumpY: number;
  public readonly wheelX: number;
  public readonly wheelY: number;
  public readonly sluiceX = 1345;
  public readonly sluiceY: number;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const northY = getRiverNorthY(this.pumpX);
    this.pumpY = northY - 10;
    // Waterwheel sits directly in the river below the cliff edge so paddles dip into the water!
    this.wheelX = this.pumpX + 42;
    this.wheelY = northY + 18;
    this.sluiceY = getRiverNorthY(this.sluiceX) - 10;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }

  public ensureTextures(): void {
    // 1. Stylized 3D isometric red-metal & brushed-steel pump station housing (140x120)
    if (!this.scene.textures.exists('iso_mech_pump_base')) {
      const tex = this.scene.textures.createCanvas('iso_mech_pump_base', 140, 120);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 140, 120);

        // Ground ambient occlusion shadow
        ctx.fillStyle = 'rgba(10, 22, 34, 0.45)';
        ctx.beginPath();
        ctx.ellipse(68, 96, 52, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dark iron base plinth (isometric slab)
        ctx.fillStyle = '#232c38';
        ctx.beginPath();
        ctx.roundRect(24, 72, 86, 24, 6);
        ctx.fill();
        ctx.strokeStyle = '#4c5f73';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Painted red-metal boiler/pump housing (Ponyo / Fujimoto glossy red enamel with warm ink outline)
        const redGrad = ctx.createLinearGradient(34, 30, 86, 78);
        redGrad.addColorStop(0, '#f46b54');
        redGrad.addColorStop(0.5, '#d63e2e');
        redGrad.addColorStop(1, '#8c2219');
        ctx.fillStyle = redGrad;
        ctx.beginPath();
        ctx.roundRect(34, 34, 52, 44, 12);
        ctx.fill();
        ctx.strokeStyle = '#2a1e24';
        ctx.lineWidth = 2.8;
        ctx.stroke();

        // Warm brass rivet band across red enamel boiler
        ctx.fillStyle = '#f0be59';
        for (const rx of [40, 50, 70, 80]) {
          ctx.beginPath();
          ctx.arc(rx, 41, 2.1, 0, Math.PI * 2);
          ctx.arc(rx, 71, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp anime cream-white gouache specular highlight on red metal
        ctx.fillStyle = 'rgba(255, 240, 224, 0.45)';
        ctx.beginPath();
        ctx.roundRect(40, 44, 9, 22, 4);
        ctx.fill();

        // Brushed steel & brass intake/outflow pipe curving toward the river
        ctx.strokeStyle = '#2a1e24';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(86, 54);
        ctx.lineTo(106, 54);
        ctx.lineTo(106, 86);
        ctx.stroke();
        ctx.strokeStyle = '#b4cadc';
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(86, 54);
        ctx.lineTo(106, 54);
        ctx.lineTo(106, 86);
        ctx.stroke();
        ctx.strokeStyle = '#eef7ff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(86, 52);
        ctx.lineTo(104, 52);
        ctx.stroke();

        // Cerulean enamel valve collar with brass rim
        ctx.fillStyle = '#3a8ee6';
        ctx.beginPath();
        ctx.roundRect(95, 61, 22, 11, 5);
        ctx.fill();
        ctx.strokeStyle = '#f0be59';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Circular pressure gauge face on front of red boiler
        ctx.fillStyle = '#2f7de1';
        ctx.beginPath();
        ctx.arc(60, 56, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f4f9ff';
        ctx.beginPath();
        ctx.arc(60, 56, 8.5, 0, Math.PI * 2);
        ctx.fill();

        // Warm lantern indicator dome on top
        ctx.fillStyle = '#232c38';
        ctx.fillRect(54, 24, 12, 10);
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(60, 22, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff5cc';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        tex.refresh();
      }
    }

    // 2. Rotating 8-blade red-and-steel water wheel (80x80)
    if (!this.scene.textures.exists('iso_mech_wheel')) {
      const tex = this.scene.textures.createCanvas('iso_mech_wheel', 80, 80);
      if (tex) {
        const ctx = tex.getContext();
        const cx = 40;
        const cy = 40;
        ctx.clearRect(0, 0, 80, 80);

        // 8 paddles
        for (let i = 0; i < 8; i++) {
          const ang = (i * Math.PI) / 4;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.fillStyle = '#364454';
          ctx.fillRect(-2.5, -34, 5, 68);
          // Blue-trimmed red paddle tip
          ctx.fillStyle = '#d13d2e';
          ctx.beginPath();
          ctx.roundRect(-6, -36, 12, 11, 2);
          ctx.fill();
          ctx.fillStyle = '#3b8ef0';
          ctx.fillRect(-5, -28, 10, 3);
          ctx.restore();
        }

        // Brushed steel outer rim
        ctx.strokeStyle = '#b4c6d6';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 25, 0, Math.PI * 2);
        ctx.stroke();

        // Dark iron center hub + gold bolt
        ctx.fillStyle = '#232c38';
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
        ctx.fill();

        tex.refresh();
      }
    }

    // 3. Companion miniature channel sluice frame (96x96)
    if (!this.scene.textures.exists('iso_mech_sluice')) {
      const tex = this.scene.textures.createCanvas('iso_mech_sluice', 96, 96);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 96, 96);

        // Twin red-metal & dark-iron vertical stanchions
        ctx.fillStyle = '#232c38';
        ctx.fillRect(18, 22, 12, 58);
        ctx.fillRect(66, 22, 12, 58);

        ctx.fillStyle = '#cc392b';
        ctx.beginPath();
        ctx.roundRect(14, 16, 68, 14, 5);
        ctx.fill();
        ctx.strokeStyle = '#232c38';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Blue steel cross-cap & indicator light
        ctx.fillStyle = '#2f7de1';
        ctx.fillRect(36, 18, 24, 10);
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(48, 13, 5.5, 0, Math.PI * 2);
        ctx.fill();

        tex.refresh();
      }
    }
  }

  public build(): void {
    // 1. NW Bank Blender Cycles 3D Red-Enamel Boiler Pump Station
    const baseDepth = isoDepth(this.pumpY, 0.55);
    const northY = getRiverNorthY(this.pumpX);
    this.scene.add
      .image(this.pumpX, northY - 50, 'mech_pump_3d')
      .setDepth(baseDepth);

    // True in-water vertical paddle wheel (drawn smoothly in update without wobbling!)
    this.wheelGfx = this.scene.add.graphics().setDepth(isoDepth(this.wheelY, 0.45));

    // Subtle animated gauge indicator needle on the boiler front
    this.gaugeNeedle = this.scene.add
      .rectangle(this.pumpX - 14, northY - 36, 2, 7, 0xffd166)
      .setOrigin(0.5, 0.85)
      .setDepth(baseDepth + 0.3);

    // Warm glowing indicator lamp halo
    this.pumpLampGlow = this.scene.add
      .image(this.pumpX - 14, northY - 64, 'soft_glow')
      .setScale(0.30)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.22)
      .setDepth(baseDepth + 0.4);

    // 2. NE Bank Companion Blender Cycles 3D Red/Steel Channel Sluice Gate
    const sDepth = isoDepth(this.sluiceY, 0.5);
    const sNorthY = getRiverNorthY(this.sluiceX);
    this.sluiceGateBar = this.scene.add
      .rectangle(this.sluiceX, sNorthY - 46, 30, 14, 0x3b8ef0, 0.0)
      .setDepth(sDepth - 0.1);

    this.scene.add
      .image(this.sluiceX, sNorthY - 52, 'mech_sluice_3d')
      .setDepth(sDepth);

    this.sluiceLampGlow = this.scene.add
      .image(this.sluiceX, sNorthY - 76, 'soft_glow')
      .setScale(0.28)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.20)
      .setDepth(sDepth + 0.2);

    // Water splash droplets kicked up by the turning water wheel
    this.splashGfx = this.scene.add.graphics().setDepth(baseDepth + 0.35);
  }

  /** Called when the student completes a step or mission so the world celebrates mechanically! */
  public triggerCelebrationBoost(duration = 2.4): void {
    this.boostTimer = Math.max(this.boostTimer, duration);
  }

  public update(dt: number, elapsed: number, missionProgressRatio: number): void {
    if (this.boostTimer > 0) {
      this.boostTimer = Math.max(0, this.boostTimer - dt);
    }

    const motionScale = this.reducedMotion ? 0.25 : 1.0;
    const boostMult = this.boostTimer > 0 ? 2.4 : 1.0;

    // 1. Draw grounded vertical water wheel dipping right into the turquoise river
    this.wheelAngle += dt * 1.45 * boostMult * motionScale;
    const wg = this.wheelGfx;
    wg.clear();
    const wx = this.wheelX;
    const wy = this.wheelY;
    const rx = 14;
    const ry = 21;

    // Dark brushed-steel drive shaft connecting cliffside pump down to the waterwheel axle
    wg.lineStyle(5, 0x263240, 0.95);
    wg.beginPath();
    wg.moveTo(this.pumpX + 20, this.pumpY - 22);
    wg.lineTo(wx, wy - 4);
    wg.strokePath();
    wg.lineStyle(2, 0x9ab4ca, 0.85);
    wg.beginPath();
    wg.moveTo(this.pumpX + 20, this.pumpY - 23);
    wg.lineTo(wx, wy - 5);
    wg.strokePath();

    // Waterline shadow beneath the wheel
    wg.fillStyle(0x062034, 0.42);
    wg.fillEllipse(wx, wy + 13, 38, 13);

    // Back half of the 8 wooden paddles (turning vertically through the water)
    for (let i = 0; i < 8; i++) {
      const a = this.wheelAngle + (i * Math.PI) / 4;
      const py = wy + Math.sin(a) * ry;
      const px = wx + Math.cos(a) * rx;
      // Clip bottom submerged paddles right at waterline (wy + 12)
      if (py > wy + 12) continue;
      const isFront = Math.sin(a) > 0;
      wg.lineStyle(3.2, isFront ? 0x8f4e27 : 0x5c3118, 0.96);
      wg.beginPath();
      wg.moveTo(wx, wy);
      wg.lineTo(px, py);
      wg.strokePath();

      // Wooden paddle blade tip
      wg.fillStyle(isFront ? 0xc2763e : 0x7d4522, 0.96);
      wg.fillEllipse(px, py, 9, 4.5);
    }

    // Stationary crimson-enamel wheel rim (upper arc above waterline)
    wg.lineStyle(3.6, 0xc93628, 0.96);
    wg.strokeEllipse(wx, wy, rx * 1.75, ry * 1.75);
    // Brass center hub
    wg.fillStyle(0xe5b24c, 1);
    wg.fillCircle(wx, wy, 5.2);
    wg.lineStyle(1.5, 0x3b2412, 0.9);
    wg.strokeCircle(wx, wy, 5.2);

    // Soft turquoise water surface lip & white churning foam right where blades enter the water
    wg.fillStyle(0x1f7e9c, 0.62);
    wg.fillEllipse(wx, wy + 14, 34, 9);
    wg.lineStyle(2.2, 0xe4fbff, 0.72 + Math.sin(elapsed * 5) * 0.15);
    wg.strokeEllipse(wx, wy + 13, 32 + Math.sin(elapsed * 4) * 3, 8);

    // 2. Pressure gauge needle responds gently to boost & ambient pulse
    const needleTarget =
      -0.6 + Math.sin(elapsed * 2.8) * 0.28 + (this.boostTimer > 0 ? 0.95 : 0);
    this.gaugeNeedle.setRotation(needleTarget);

    // 3. Indicator lamps flicker & brighten on celebration
    const lampPulse = 0.18 + Math.sin(elapsed * 3.4) * 0.06 + (this.boostTimer > 0 ? 0.22 : 0);
    this.pumpLampGlow.setAlpha(Math.min(0.55, lampPulse));
    this.pumpLampGlow.setScale(this.boostTimer > 0 ? 0.45 : 0.30);

    this.sluiceLampGlow.setAlpha(Math.min(0.45, 0.16 + missionProgressRatio * 0.18 + Math.sin(elapsed * 2.6) * 0.05));
    // Sluice gate opens gently as voyage progresses
    this.sluiceGateBar.setY(this.sluiceY - 12 - missionProgressRatio * 10);

    // 4. Subtle animated water-wheel foam spray where paddles dip into the river
    const g = this.splashGfx;
    g.clear();
    const sprayCount = this.boostTimer > 0 ? 7 : 4;
    for (let i = 0; i < sprayCount; i++) {
      const t = (elapsed * (1.8 * boostMult) + i * 0.25) % 1;
      const sx = wx - 14 + t * 28;
      const sy = wy + 12 - Math.sin(t * Math.PI) * (9 + (this.boostTimer > 0 ? 6 : 0));
      g.fillStyle(0xe4fbff, (1 - t) * 0.78);
      g.fillCircle(sx, sy, 2.0 + (1 - t) * 1.6);
    }
  }
}
