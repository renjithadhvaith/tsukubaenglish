import {
  Cloud,
  FireworkRocket,
  FloatingFeedback,
  GameScreen,
  Gull,
  ParsedSentence,
  ParsedSyllable,
  Particle,
  PlayPhase,
  SurferState,
} from './types';
import {
  clamp,
  evaluateWaveHeight,
  evaluateWaveSlope,
  lerp,
  rgbStr,
  samplePalette,
  SkyPalette,
} from './waveMath';

export interface RenderContextState {
  screen: GameScreen;
  phase: PlayPhase;
  time: number;
  nightProgress: number; // 0 = golden hour, 0.5 = twilight, 1 = bioluminescent night
  cameraBeat: number;
  pixelsPerBeat: number;
  sentence: ParsedSentence;
  surfer: SurferState;
  particles: Particle[];
  feedbacks: FloatingFeedback[];
  fireworks: FireworkRocket[];
  listenActiveIndex: number;
}

interface Star {
  nx: number; // 0..1
  ny: number; // 0..0.52
  size: number;
  phase: number;
  speed: number;
}

export class OceanRenderer {
  private stars: Star[] = [];
  private clouds: Cloud[] = [];
  private gulls: Gull[] = [];

  private spriteRide: HTMLImageElement | null = null;
  private spriteTrick: HTMLImageElement | null = null;
  private spriteWobble: HTMLImageElement | null = null;
  private spritesLoaded = false;

  constructor() {
    this.initScenery();
    this.loadSprites();
  }

  private initScenery(): void {
    // Deterministic starry sky
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 120; i++) {
      this.stars.push({
        nx: rand(),
        ny: rand() * 0.48,
        size: 0.8 + rand() * 2.1,
        phase: rand() * Math.PI * 2,
        speed: 1.2 + rand() * 2.4,
      });
    }

    for (let i = 0; i < 9; i++) {
      const layer = i < 5 ? 0 : 1;
      this.clouds.push({
        x: rand() * 1.4 - 0.2,
        y: layer === 0 ? 0.12 + rand() * 0.18 : 0.22 + rand() * 0.17,
        width: layer === 0 ? 0.16 + rand() * 0.14 : 0.2 + rand() * 0.16,
        height: layer === 0 ? 0.045 + rand() * 0.03 : 0.055 + rand() * 0.035,
        speed: layer === 0 ? 0.0045 + rand() * 0.003 : 0.009 + rand() * 0.005,
        layer,
        seed: rand() * 10,
      });
    }

    for (let i = 0; i < 6; i++) {
      this.gulls.push({
        x: rand(),
        y: 0.15 + rand() * 0.24,
        speed: 0.018 + rand() * 0.014,
        scale: 0.65 + rand() * 0.55,
        wingPhase: rand() * Math.PI * 2,
      });
    }
  }

  private loadSprites(): void {
    const loadImg = (src: string, cb: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => cb(img);
      img.src = src;
    };

    let count = 0;
    const mark = () => {
      count += 1;
      if (count >= 3) this.spritesLoaded = true;
    };

    loadImg('assets/sprites/surfer_ride.webp', (img) => {
      this.spriteRide = img;
      mark();
    });
    loadImg('assets/sprites/surfer_trick.webp', (img) => {
      this.spriteTrick = img;
      mark();
    });
    loadImg('assets/sprites/surfer_wobble.webp', (img) => {
      this.spriteWobble = img;
      mark();
    });
  }

  public getWaveLayout(w: number, h: number): {
    horizonY: number;
    waterBaseY: number;
    bigWavePx: number;
    smallWavePx: number;
    surferScreenX: number;
  } {
    const horizonY = h * 0.50;
    const waterBaseY = h * 0.72;
    const bigWavePx = clamp(h * 0.195, 78, 158);
    const smallWavePx = clamp(h * 0.042, 18, 34);
    const surferScreenX = w * 0.27;
    return { horizonY, waterBaseY, bigWavePx, smallWavePx, surferScreenX };
  }

  public render(ctx: CanvasRenderingContext2D, w: number, h: number, state: RenderContextState): void {
    const palette = samplePalette(state.nightProgress);
    const layout = this.getWaveLayout(w, h);
    const { horizonY, waterBaseY, bigWavePx, smallWavePx, surferScreenX } = layout;

    // 1. Sky gradient + atmospheric glow
    this.drawSky(ctx, w, h, horizonY, palette, state.time);

    // 2. Twinkling stars (twilight -> night)
    if (palette.starAlpha > 0.02) {
      this.drawStars(ctx, w, h, palette.starAlpha, state.time);
    }

    // 3. Sun melting into the sea & Moon rising
    const sunX = w * 0.52;
    const sunY = lerp(horizonY - h * 0.055, horizonY + h * 0.05, clamp(state.nightProgress * 1.45, 0, 1));
    if (palette.sunAlpha > 0.02) {
      this.drawSun(ctx, w, h, sunX, sunY, palette);
    }

    const moonX = w * 0.78;
    const moonY = h * 0.19;
    if (palette.moonAlpha > 0.02) {
      this.drawMoon(ctx, w, h, moonX, moonY, palette);
    }

    // 4. Parallax pink-orange / twilight clouds
    this.drawClouds(ctx, w, h, palette, state.time, state.cameraBeat);

    // 5. Fireworks in the sky (Night Finale)
    if (state.fireworks.length > 0 || state.particles.some((p) => p.kind === 'firework')) {
      this.drawFireworkRockets(ctx, state.fireworks);
      this.drawParticlesByKind(ctx, state.particles, 'firework', true);
    }

    // 6. Distant seagulls (golden hour & twilight)
    if (state.nightProgress < 0.75) {
      this.drawGulls(ctx, w, h, state.time, 1 - clamp((state.nightProgress - 0.35) / 0.4, 0, 1), palette);
    }

    // 7. Distant Mt. Tsukuba (iconic twin peaks) & Coastal Lighthouse with sweeping beam
    const lighthousePos = this.drawMtTsukubaAndLighthouse(ctx, w, h, horizonY, palette, state.time, state.cameraBeat);

    // 8. Shimmering ocean base & vertical reflections (sun, moon, lighthouse, fireworks)
    this.drawOceanBackdropAndReflections(
      ctx,
      w,
      h,
      horizonY,
      palette,
      sunX,
      moonX,
      lighthousePos.x,
      state.time,
      state.particles
    );

    // 9. Distant parallax swell behind main wave
    this.drawParallaxBackWave(ctx, w, h, waterBaseY - 22, palette, state.time, state.cameraBeat);

    // 10. Main syllable-shaped 2.5D playable wave + glow + foam + crest markers
    const activeSyllables = state.screen === 'title' || state.screen === 'finale' ? [] : state.sentence.syllables;
    this.drawMainWave(
      ctx,
      w,
      h,
      waterBaseY,
      bigWavePx,
      smallWavePx,
      surferScreenX,
      state.cameraBeat,
      state.pixelsPerBeat,
      activeSyllables,
      palette,
      state.time
    );

    // 11. Floating syllable text & target crest icons on the waves
    if (activeSyllables.length > 0 && (state.screen === 'playing' || state.screen === 'summary')) {
      this.drawSyllableLabels(
        ctx,
        w,
        h,
        waterBaseY,
        bigWavePx,
        smallWavePx,
        surferScreenX,
        state.cameraBeat,
        state.pixelsPerBeat,
        activeSyllables,
        palette,
        state.time,
        state.phase,
        state.listenActiveIndex
      );
    }

    // 12. Back plankton & spray particles
    this.drawParticlesByKind(ctx, state.particles, 'plankton', true);
    this.drawParticlesByKind(ctx, state.particles, 'spray', false);

    // 13. Cute blue clay surfer mascot riding the wave!
    this.drawSurfer(
      ctx,
      w,
      h,
      waterBaseY,
      bigWavePx,
      smallWavePx,
      surferScreenX,
      state.cameraBeat,
      state.pixelsPerBeat,
      activeSyllables,
      state.surfer,
      palette,
      state.time
    );

    // 14. Foreground additive sparkles & expanding light rings
    this.drawParticlesByKind(ctx, state.particles, 'ring', true);
    this.drawParticlesByKind(ctx, state.particles, 'sparkle', true);

    // 15. Subtle foreground water shimmer lip at bottom edge for 2.5D depth
    this.drawForegroundWaterEdge(ctx, w, h, palette, state.time, state.cameraBeat);

    // 16. Floating "Perfect!" / "Good!" / gentle hint feedback text
    this.drawFeedbacks(ctx, state.feedbacks);
  }

  private drawSky(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    palette: SkyPalette,
    time: number
  ): void {
    const grad = ctx.createLinearGradient(0, 0, 0, horizonY + 8);
    grad.addColorStop(0, rgbStr(palette.zenith));
    grad.addColorStop(0.54, rgbStr(palette.midSky));
    grad.addColorStop(1, rgbStr(palette.horizon));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, horizonY + 10);

    // Subtle dreamy horizon bloom band
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(
      w * 0.52,
      horizonY,
      10,
      w * 0.52,
      horizonY,
      w * 0.55
    );
    glow.addColorStop(0, rgbStr(palette.sunHalo, 0.24 + Math.sin(time * 0.8) * 0.03));
    glow.addColorStop(0.5, rgbStr(palette.horizon, 0.1));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, horizonY + 12);
    ctx.restore();
  }

  private drawStars(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    starAlpha: number,
    time: number
  ): void {
    ctx.save();
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.45 + 0.55 * Math.sin(time * s.speed + s.phase);
      const a = starAlpha * twinkle;
      if (a < 0.03) continue;
      ctx.fillStyle = `rgba(232, 248, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.nx * w, s.ny * h, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSun(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    sunX: number,
    sunY: number,
    palette: SkyPalette
  ): void {
    const sunRadius = Math.min(w, h) * 0.145;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Huge soft outer bloom
    const outer = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.2, sunX, sunY, sunRadius * 3.1);
    outer.addColorStop(0, rgbStr(palette.sunCore, 0.55 * palette.sunAlpha));
    outer.addColorStop(0.35, rgbStr(palette.sunHalo, 0.34 * palette.sunAlpha));
    outer.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 3.1, 0, Math.PI * 2);
    ctx.fill();

    // Soft glowing sun disc
    const disc = ctx.createRadialGradient(sunX, sunY - sunRadius * 0.15, sunRadius * 0.1, sunX, sunY, sunRadius);
    disc.addColorStop(0, rgbStr(palette.sunCore, 0.96 * palette.sunAlpha));
    disc.addColorStop(0.75, rgbStr(palette.sunHalo, 0.85 * palette.sunAlpha));
    disc.addColorStop(1, rgbStr(palette.sunHalo, 0));
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawMoon(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    moonX: number,
    moonY: number,
    palette: SkyPalette
  ): void {
    const r = Math.min(w, h) * 0.058;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const halo = ctx.createRadialGradient(moonX, moonY, r * 0.3, moonX, moonY, r * 3.4);
    halo.addColorStop(0, `rgba(180, 244, 255, ${(0.35 * palette.moonAlpha).toFixed(3)})`);
    halo.addColorStop(0.45, `rgba(72, 210, 255, ${(0.14 * palette.moonAlpha).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, r * 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(238, 250, 255, ${(0.94 * palette.moonAlpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(moonX, moonY, r, 0, Math.PI * 2);
    ctx.fill();

    // Soft crescent inner shadow for dreamy storybook look
    ctx.fillStyle = rgbStr(palette.zenith, 0.25 * palette.moonAlpha);
    ctx.beginPath();
    ctx.arc(moonX + r * 0.28, moonY - r * 0.14, r * 0.82, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawClouds(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: SkyPalette,
    time: number,
    cameraBeat: number
  ): void {
    ctx.save();
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      const parallax = c.layer === 0 ? 0.008 : 0.016;
      const nx = (((c.x - time * c.speed - cameraBeat * parallax) % 1.45) + 1.45) % 1.45 - 0.22;
      const cx = nx * w;
      const cy = c.y * h;
      const cw = c.width * w;
      const ch = c.height * h;

      const grad = ctx.createLinearGradient(cx, cy - ch, cx, cy + ch * 0.7);
      grad.addColorStop(0, rgbStr(palette.cloudShadow, c.layer === 0 ? 0.34 : 0.44));
      grad.addColorStop(0.55, rgbStr(palette.cloudLight, c.layer === 0 ? 0.56 : 0.72));
      grad.addColorStop(1, rgbStr(palette.cloudLight, 0.06));

      ctx.fillStyle = grad;
      const puffs = [
        { x: cx, y: cy, rx: cw * 0.5, ry: ch * 0.46 },
        { x: cx - cw * 0.27, y: cy + ch * 0.08, rx: cw * 0.32, ry: ch * 0.36 },
        { x: cx + cw * 0.27, y: cy + ch * 0.06, rx: cw * 0.33, ry: ch * 0.38 },
        { x: cx + cw * 0.04, y: cy - ch * 0.22, rx: cw * 0.28, ry: ch * 0.36 },
      ];
      ctx.beginPath();
      for (let p = 0; p < puffs.length; p++) {
        const pf = puffs[p];
        ctx.moveTo(pf.x + pf.rx, pf.y);
        ctx.ellipse(pf.x, pf.y, pf.rx, pf.ry, 0, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  private drawGulls(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    alpha: number,
    palette: SkyPalette
  ): void {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.strokeStyle = rgbStr(palette.mountainNear, 0.78 * alpha);
    ctx.lineCap = 'round';

    for (let i = 0; i < this.gulls.length; i++) {
      const g = this.gulls[i];
      const gx = (((g.x + time * g.speed) % 1.2) - 0.1) * w;
      const gy = g.y * h + Math.sin(time * 1.4 + g.wingPhase) * 8;
      const flap = Math.sin(time * 5.2 + g.wingPhase) * 6 * g.scale;
      const span = 12 * g.scale;

      ctx.lineWidth = Math.max(1.6, 2.2 * g.scale);
      ctx.beginPath();
      ctx.moveTo(gx - span, gy - flap * 0.6);
      ctx.quadraticCurveTo(gx - span * 0.45, gy - 5 * g.scale - flap, gx, gy);
      ctx.quadraticCurveTo(gx + span * 0.45, gy - 5 * g.scale - flap, gx + span, gy - flap * 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Draws the iconic twin-peaked silhouette of Mt. Tsukuba (Nantai & Nyotai)
   * on the left-mid horizon and a coastal headland with a charming Lighthouse
   * on the right horizon, complete with a sweeping beacon beam.
   */
  private drawMtTsukubaAndLighthouse(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    palette: SkyPalette,
    time: number,
    cameraBeat: number
  ): { x: number; y: number } {
    const parallaxFar = (cameraBeat * 6) % (w * 0.35);
    const parallaxNear = (cameraBeat * 11) % (w * 0.35);

    ctx.save();

    // Far silhouette: Mt. Tsukuba twin peaks on left-center
    const mtCenterX = w * 0.25 - parallaxFar * 0.22;
    const mtH = h * 0.165;
    ctx.fillStyle = rgbStr(palette.mountainFar, 0.88);
    ctx.beginPath();
    ctx.moveTo(-40, horizonY + 2);
    ctx.lineTo(mtCenterX - w * 0.24, horizonY + 2);
    // Gentle left ridge up to Nantai-san (west peak)
    ctx.quadraticCurveTo(mtCenterX - w * 0.12, horizonY - mtH * 0.42, mtCenterX - w * 0.045, horizonY - mtH * 0.90);
    // Iconic twin-peak saddle
    ctx.quadraticCurveTo(mtCenterX, horizonY - mtH * 0.68, mtCenterX + w * 0.05, horizonY - mtH * 1.0);
    // Smooth slope down from Nyotai-san (east peak)
    ctx.quadraticCurveTo(mtCenterX + w * 0.14, horizonY - mtH * 0.42, mtCenterX + w * 0.26, horizonY + 2);
    ctx.lineTo(w + 40, horizonY + 2);
    ctx.closePath();
    ctx.fill();

    // Near coastal cape + Lighthouse on right horizon
    const capeX = w * 0.84 - parallaxNear * 0.18;
    const capeH = h * 0.055;
    ctx.fillStyle = rgbStr(palette.mountainNear, 0.96);
    ctx.beginPath();
    ctx.moveTo(capeX - w * 0.16, horizonY + 2);
    ctx.quadraticCurveTo(capeX - w * 0.06, horizonY - capeH * 1.1, capeX + w * 0.02, horizonY - capeH * 0.92);
    ctx.quadraticCurveTo(capeX + w * 0.11, horizonY - capeH * 0.65, capeX + w * 0.24, horizonY + 2);
    ctx.closePath();
    ctx.fill();

    // Lighthouse tower atop the cape
    const lhX = capeX - w * 0.015;
    const lhBaseY = horizonY - capeH * 0.88;
    const lhH = clamp(h * 0.088, 42, 74);
    const lhTopW = lhH * 0.15;
    const lhBotW = lhH * 0.25;

    ctx.fillStyle = rgbStr(palette.mountainNear, 0.98);
    ctx.beginPath();
    ctx.moveTo(lhX - lhBotW * 0.5, lhBaseY + 4);
    ctx.lineTo(lhX - lhTopW * 0.5, lhBaseY - lhH);
    ctx.lineTo(lhX + lhTopW * 0.5, lhBaseY - lhH);
    ctx.lineTo(lhX + lhBotW * 0.5, lhBaseY + 4);
    ctx.closePath();
    ctx.fill();

    // Lantern gallery & dome roof
    const lampY = lhBaseY - lhH - lhH * 0.09;
    ctx.fillRect(lhX - lhTopW * 0.78, lhBaseY - lhH - 3, lhTopW * 1.56, 4);
    ctx.beginPath();
    ctx.arc(lhX, lampY - lhH * 0.06, lhTopW * 0.65, Math.PI, 0);
    ctx.fill();

    // Sweeping golden lighthouse beam
    const beamStrength = palette.lighthouseBeam;
    if (beamStrength > 0.05) {
      const sweep = Math.sin(time * 0.85);
      const beamLen = w * 0.42;
      const beamAngle = Math.PI + sweep * 0.28 - 0.08;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Volumetric light cone
      ctx.translate(lhX, lampY);
      ctx.rotate(beamAngle);
      const cone = ctx.createLinearGradient(0, 0, beamLen, 0);
      cone.addColorStop(0, `rgba(255, 246, 190, ${(0.52 * beamStrength).toFixed(3)})`);
      cone.addColorStop(0.45, `rgba(255, 224, 130, ${(0.18 * beamStrength).toFixed(3)})`);
      cone.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(beamLen, -beamLen * 0.15);
      ctx.lineTo(beamLen, beamLen * 0.15);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();

      // Secondary opposite beam
      ctx.rotate(Math.PI);
      const cone2 = ctx.createLinearGradient(0, 0, beamLen * 0.65, 0);
      cone2.addColorStop(0, `rgba(255, 246, 190, ${(0.34 * beamStrength).toFixed(3)})`);
      cone2.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = cone2;
      ctx.beginPath();
      ctx.moveTo(0, -2.5);
      ctx.lineTo(beamLen * 0.65, -beamLen * 0.09);
      ctx.lineTo(beamLen * 0.65, beamLen * 0.09);
      ctx.lineTo(0, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Glowing lantern core
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lampGlow = ctx.createRadialGradient(lhX, lampY, 1, lhX, lampY, 20 + beamStrength * 16);
    lampGlow.addColorStop(0, `rgba(255, 252, 224, ${(0.85 + beamStrength * 0.15).toFixed(3)})`);
    lampGlow.addColorStop(0.4, `rgba(255, 212, 118, ${(0.45 * beamStrength + 0.15).toFixed(3)})`);
    lampGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.arc(lhX, lampY, 20 + beamStrength * 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
    return { x: lhX, y: lampY };
  }

  private drawOceanBackdropAndReflections(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    palette: SkyPalette,
    sunX: number,
    moonX: number,
    lighthouseX: number,
    time: number,
    particles: Particle[]
  ): void {
    // Ocean depth base gradient
    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    waterGrad.addColorStop(0, rgbStr(palette.waterTop));
    waterGrad.addColorStop(0.35, rgbStr(palette.waterMid));
    waterGrad.addColorStop(1, rgbStr(palette.waterDeep));
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Horizon shimmer line
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgbStr(palette.horizon, 0.32);
    ctx.fillRect(0, horizonY - 1, w, 3);

    // Helper for shimmering vertical water reflection columns
    const drawShimmerColumn = (cx: number, color: string, maxWidth: number, depth: number, alpha: number) => {
      if (alpha <= 0.02) return;
      const rows = 22;
      for (let i = 0; i < rows; i++) {
        const t = i / rows;
        const y = horizonY + 4 + t * t * depth;
        const waveWobble = Math.sin(time * 3.2 + i * 1.35) * (6 + t * 20);
        const stripW = maxWidth * (0.28 + t * 0.95) * (0.7 + 0.3 * Math.sin(time * 4.5 + i * 2.1));
        const stripH = 2.2 + t * 4.2;
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha * (1 - t * 0.72);
        ctx.beginPath();
        ctx.roundRect(cx - stripW * 0.5 + waveWobble, y, stripW, stripH, 3);
        ctx.fill();
      }
    };

    // Sun reflection on the sea
    if (palette.sunAlpha > 0.03) {
      drawShimmerColumn(sunX, rgbStr(palette.sunCore), Math.min(w, h) * 0.26, h * 0.34, 0.52 * palette.sunAlpha);
      drawShimmerColumn(sunX, rgbStr(palette.sunHalo), Math.min(w, h) * 0.42, h * 0.38, 0.25 * palette.sunAlpha);
    }

    // Moon reflection at twilight & night
    if (palette.moonAlpha > 0.03) {
      drawShimmerColumn(moonX, 'rgb(190, 246, 255)', Math.min(w, h) * 0.14, h * 0.34, 0.44 * palette.moonAlpha);
    }

    // Lighthouse reflection shimmer
    if (palette.lighthouseBeam > 0.12) {
      drawShimmerColumn(lighthouseX, 'rgb(255, 232, 150)', 42, h * 0.24, 0.28 * palette.lighthouseBeam);
    }

    // Firework reflections on the shimmering sea!
    for (let i = 0; i < particles.length; i += 3) {
      const p = particles[i];
      if (p.kind !== 'firework' || p.alpha < 0.15) continue;
      const distAbove = Math.max(8, horizonY - p.y);
      const reflY = horizonY + distAbove * 0.42;
      if (reflY > h) continue;
      const wobble = Math.sin(time * 6 + p.x * 0.05) * 8;
      ctx.globalAlpha = p.alpha * 0.34;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.roundRect(p.x - 14 + wobble, reflY, 28, 3.5, 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawParallaxBackWave(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    baseY: number,
    palette: SkyPalette,
    time: number,
    cameraBeat: number
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    const step = 16;
    for (let x = 0; x <= w + step; x += step) {
      const phase = x * 0.0085 + cameraBeat * 0.65 - time * 0.9;
      const y = baseY + Math.sin(phase) * 14 + Math.sin(phase * 2.1 + 1.4) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, baseY - 24, 0, h);
    grad.addColorStop(0, rgbStr(palette.waterMid, 0.72));
    grad.addColorStop(1, rgbStr(palette.waterDeep, 0.92));
    ctx.fillStyle = grad;
    ctx.fill();

    // Soft rim highlight
    ctx.strokeStyle = rgbStr(palette.waveCrest, 0.22 + palette.biolumAlpha * 0.18);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  private drawMainWave(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    waterBaseY: number,
    bigWavePx: number,
    smallWavePx: number,
    surferScreenX: number,
    cameraBeat: number,
    pixelsPerBeat: number,
    syllables: ParsedSyllable[],
    palette: SkyPalette,
    time: number
  ): void {
    const step = 6;
    const pts: Array<{ x: number; y: number; beat: number }> = [];

    for (let x = -step; x <= w + step * 2; x += step) {
      const worldBeat = cameraBeat + (x - surferScreenX) / pixelsPerBeat;
      const waveH = evaluateWaveHeight(worldBeat, syllables, time, bigWavePx, smallWavePx);
      pts.push({ x, y: waterBaseY - waveH, beat: worldBeat });
    }

    // Fill wave body
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, h + 10);
    for (let i = 0; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.lineTo(pts[pts.length - 1].x, h + 10);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(0, waterBaseY - bigWavePx, 0, h);
    bodyGrad.addColorStop(0, rgbStr(palette.waveGlow, 0.34 + palette.biolumAlpha * 0.22));
    bodyGrad.addColorStop(0.28, rgbStr(palette.waterMid, 0.92));
    bodyGrad.addColorStop(0.72, rgbStr(palette.waterDeep, 0.98));
    bodyGrad.addColorStop(1, 'rgb(5, 10, 28)');
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Translucent subsurface caustic ribbons
    ctx.save();
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    for (let band = 1; band <= 2; band++) {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const offset = band * 26 + Math.sin(p.beat * 3.1 - time * 2.1 + band) * 6;
        if (i === 0) ctx.moveTo(p.x, p.y + offset);
        else ctx.lineTo(p.x, p.y + offset);
      }
      ctx.strokeStyle = rgbStr(palette.waveCrest, (0.12 + palette.biolumAlpha * 0.16) / band);
      ctx.lineWidth = 4 - band;
      ctx.stroke();
    }
    ctx.restore();

    // Additive glowing wave crest & sea foam ribbon
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Wide soft bloom along crest
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.strokeStyle = rgbStr(palette.waveGlow, 0.34 + palette.biolumAlpha * 0.42);
    ctx.lineWidth = 14 + palette.biolumAlpha * 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Crisp luminous foam ribbon
    ctx.strokeStyle = rgbStr(palette.foam, 0.88);
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private drawSyllableLabels(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    waterBaseY: number,
    bigWavePx: number,
    smallWavePx: number,
    surferScreenX: number,
    cameraBeat: number,
    pixelsPerBeat: number,
    syllables: ParsedSyllable[],
    palette: SkyPalette,
    time: number,
    phase: PlayPhase,
    listenActiveIndex: number
  ): void {
    const bigFontSize = clamp(Math.round(Math.min(w * 0.036, h * 0.064)), 26, 48);
    const smallFontSize = clamp(Math.round(Math.min(w * 0.021, h * 0.036)), 16, 26);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < syllables.length; i++) {
      const s = syllables[i];
      const sx = surferScreenX + (s.beatPos - cameraBeat) * pixelsPerBeat;
      if (sx < -120 || sx > w + 120) continue;

      const waveH = evaluateWaveHeight(s.beatPos, syllables, time, bigWavePx, smallWavePx);
      const crestY = waterBaseY - waveH;

      const isListenLit = phase === 'listen' && i === listenActiveIndex;
      const isHit = s.hitState === 'perfect' || s.hitState === 'good';
      const pulse = s.glowPulse;

      // Glowing target beacon on BIG stressed wave crests
      if (s.stressed) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const beaconR = (16 + Math.sin(time * 5 + i) * 2.5 + pulse * 14) * (isHit ? 1.25 : 1);
        const beaconGrad = ctx.createRadialGradient(sx, crestY + 4, 2, sx, crestY + 4, beaconR * 2.4);
        const glowColor = isHit
          ? 'rgba(255, 224, 96, 0.85)'
          : isListenLit
          ? 'rgba(72, 245, 255, 0.92)'
          : rgbStr(palette.waveCrest, 0.65);
        beaconGrad.addColorStop(0, glowColor);
        beaconGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beaconGrad;
        ctx.beginPath();
        ctx.arc(sx, crestY + 4, beaconR * 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Crisp target ring on crest during Surf phase before hit
        if (phase === 'surf' && s.hitState === 'pending') {
          ctx.strokeStyle = 'rgba(255, 248, 200, 0.88)';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(sx, crestY + 4, 13 + Math.sin(time * 6 + i) * 2.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw syllable text floating cleanly above its wave crest
      const labelY = s.stressed
        ? Math.max(h * 0.18, crestY - bigFontSize * 1.15 - pulse * 10)
        : Math.max(h * 0.24, crestY - smallFontSize * 1.35 - pulse * 6);

      ctx.save();
      const scalePop = 1 + pulse * 0.22 + (isListenLit ? 0.16 : 0);
      ctx.translate(sx, labelY);
      ctx.scale(scalePop, scalePop);

      if (s.stressed) {
        ctx.font = `400 ${bigFontSize}px "Lilita One", "Varela Round", sans-serif`;

        // Soft additive glow behind stressed word
        ctx.shadowColor = isHit
          ? 'rgba(255, 217, 74, 0.95)'
          : isListenLit
          ? 'rgba(72, 245, 255, 0.95)'
          : rgbStr(palette.waveGlow, 0.85);
        ctx.shadowBlur = isHit || isListenLit ? 22 : 14;

        // Crisp dark outline for high contrast on classroom TVs
        ctx.lineWidth = Math.max(5, bigFontSize * 0.16);
        ctx.strokeStyle = 'rgba(24, 14, 46, 0.88)';
        ctx.lineJoin = 'round';
        ctx.strokeText(s.display, 0, 0);

        ctx.fillStyle = isHit ? '#fff399' : isListenLit ? '#a8fbff' : '#fff7d6';
        ctx.fillText(s.display, 0, 0);
      } else {
        ctx.font = `700 ${smallFontSize}px "Varela Round", sans-serif`;
        ctx.shadowColor = isListenLit ? 'rgba(140, 240, 255, 0.8)' : 'rgba(10, 8, 28, 0.7)';
        ctx.shadowBlur = isListenLit ? 12 : 6;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(18, 16, 44, 0.65)';
        ctx.lineJoin = 'round';
        ctx.strokeText(s.display, 0, 0);

        ctx.fillStyle = isListenLit
          ? 'rgba(225, 252, 255, 0.98)'
          : 'rgba(244, 242, 255, 0.72)';
        ctx.fillText(s.display, 0, 0);
      }

      ctx.restore();
    }

    ctx.restore();
  }

  private drawSurfer(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    waterBaseY: number,
    bigWavePx: number,
    smallWavePx: number,
    surferScreenX: number,
    cameraBeat: number,
    pixelsPerBeat: number,
    syllables: ParsedSyllable[],
    surfer: SurferState,
    palette: SkyPalette,
    time: number
  ): void {
    const sx = surferScreenX + (surfer.beat - cameraBeat) * pixelsPerBeat;
    const waveH = evaluateWaveHeight(surfer.beat, syllables, time, bigWavePx, smallWavePx);
    const waterY = waterBaseY - waveH;
    const drawY = waterY - surfer.jumpOffset + 6;

    // Target visual height for the cute surfer mascot (scales cleanly from phone to 4K TV)
    const targetBodyH = clamp(h * 0.21, 96, 172);
    // All 3 generated sprites share the exact same ~250px internal character height
    const pxScale = targetBodyH / 248;

    let img: HTMLImageElement | null = this.spriteRide;
    if (surfer.pose === 'trick' && this.spriteTrick) img = this.spriteTrick;
    else if (surfer.pose === 'wobble' && this.spriteWobble) img = this.spriteWobble;

    ctx.save();
    ctx.translate(sx, drawY);

    // Subtle soft glow under the surfboard (bioluminescent cyan at night, warm gold at sunset)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const underGlow = ctx.createRadialGradient(0, -4, 4, 0, -4, targetBodyH * 0.55);
    underGlow.addColorStop(
      0,
      surfer.pose === 'trick'
        ? 'rgba(255, 232, 118, 0.55)'
        : rgbStr(palette.waveCrest, 0.26 + palette.biolumAlpha * 0.35)
    );
    underGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = underGlow;
    ctx.beginPath();
    ctx.arc(0, -4, targetBodyH * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Compute stylish rotation: wave slope + trick flair or playful wobble rock
    let rot = surfer.slopeAngle;
    if (surfer.pose === 'trick') {
      const spinProgress = clamp(1 - surfer.trickTimer / 0.58, 0, 1);
      // Joyful airborne tilt-up + gentle stylish lean
      rot = -0.22 + Math.sin(spinProgress * Math.PI) * -0.18;
    } else if (surfer.pose === 'wobble') {
      rot += Math.sin(time * 28) * 0.16;
    }
    ctx.rotate(rot);

    // Subtle squash-and-stretch breathing
    const bobScaleY = surfer.pose === 'trick' ? 1.05 : 1 + Math.sin(time * 6) * 0.018;
    const bobScaleX = 2 - bobScaleY;
    ctx.scale(bobScaleX, bobScaleY);

    if (img && this.spritesLoaded) {
      const drawW = img.width * pxScale;
      const drawH = img.height * pxScale;
      // Anchor bottom-center of the surfboard (5px above bottom of padded canvas)
      ctx.drawImage(img, -drawW * 0.5, -drawH + 5 * pxScale, drawW, drawH);
    } else {
      // Clean fallback while sprites finish loading on frame 0
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.ellipse(0, -8, 42, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6ec8f5';
      ctx.beginPath();
      ctx.arc(0, -52, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawFireworkRockets(ctx: CanvasRenderingContext2D, rockets: FireworkRocket[]): void {
    if (rockets.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < rockets.length; i++) {
      const r = rockets[i];
      if (r.exploded) continue;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.vx * 0.06, r.y - r.vy * 0.06);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawParticlesByKind(
    ctx: CanvasRenderingContext2D,
    particles: Particle[],
    kind: Particle['kind'],
    additive: boolean
  ): void {
    ctx.save();
    if (additive) ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.kind !== kind || p.alpha <= 0.01) continue;

      if (kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.lineWidth = 4 * p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (kind === 'sparkle') {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.save();
        ctx.translate(p.x, p.y);
        // 4-point star sparkle
        const r = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.5);
        ctx.quadraticCurveTo(0, 0, r * 1.5, 0);
        ctx.quadraticCurveTo(0, 0, 0, r * 1.5);
        ctx.quadraticCurveTo(0, 0, -r * 1.5, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r * 1.5);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawForegroundWaterEdge(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: SkyPalette,
    time: number,
    cameraBeat: number
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h + 4);
    const step = 18;
    const baseY = h - 18;
    for (let x = 0; x <= w + step; x += step) {
      const y = baseY + Math.sin(x * 0.016 + cameraBeat * 2.2 - time * 2.8) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h + 4);
    ctx.closePath();
    ctx.fillStyle = rgbStr(palette.waterDeep, 0.85);
    ctx.fill();
    ctx.restore();
  }

  private drawFeedbacks(ctx: CanvasRenderingContext2D, feedbacks: FloatingFeedback[]): void {
    if (feedbacks.length === 0) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < feedbacks.length; i++) {
      const f = feedbacks[i];
      const t = 1 - f.life / f.maxLife;
      const alpha = t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1;
      const pop = t < 0.18 ? 0.7 + (t / 0.18) * 0.42 : 1.0 + Math.sin(t * Math.PI) * 0.06;

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(f.x, f.y);
      ctx.scale(pop * f.scale, pop * f.scale);

      ctx.font = '400 34px "Lilita One", "Varela Round", sans-serif';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(20, 12, 42, 0.85)';
      ctx.strokeText(f.text, 0, 0);

      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }
}

export { evaluateWaveSlope };
