import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

export const SCARF_COLORS = [
  '#e2513d', // Warm vermilion red
  '#3e8ed0', // Winter sky blue
  '#e8a838', // Golden honey
  '#45a87a', // Pine mint
  '#9c68c9', // Soft lavender
  '#e06a91', // Berry rose
];

/**
 * Draws a crisp, rounded, classroom-readable word sticker texture.
 */
function createWordLabelTexture(text: string, variant: 'tile' | 'sticker' | 'sign'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = variant === 'sign' ? 768 : 512;
  c.height = variant === 'sign' ? 220 : 256;
  const ctx = c.getContext('2d')!;
  const w = c.width;
  const h = c.height;

  ctx.clearRect(0, 0, w, h);

  if (variant === 'tile') {
    // Glowing frosted snowflake badge behind readable rounded text
    const pad = 16;
    const rad = 42;
    const grad = ctx.createLinearGradient(0, pad, 0, h - pad);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, '#e6f4ff');

    ctx.save();
    ctx.shadowColor = 'rgba(72, 138, 212, 0.38)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = grad;
    roundRect(ctx, pad, pad + 18, w - pad * 2, h - pad * 2 - 36, rad);
    ctx.fill();
    ctx.restore();

    ctx.lineWidth = 10;
    ctx.strokeStyle = '#6db2eb';
    roundRect(ctx, pad, pad + 18, w - pad * 2, h - pad * 2 - 36, rad);
    ctx.stroke();

    // Subtle tiny snowflake watermark on left/right corners
    drawMiniSnowflake(ctx, 56, h / 2, 16, 'rgba(116, 178, 232, 0.42)');
    drawMiniSnowflake(ctx, w - 56, h / 2, 16, 'rgba(116, 178, 232, 0.42)');

    drawFittedText(ctx, text, w / 2, h / 2 + 4, w - 108, 96, '#183456', true);
  } else if (variant === 'sticker') {
    // Word sticker stuck directly onto the rolling snowball
    const pad = 22;
    ctx.fillStyle = 'rgba(255, 252, 245, 0.96)';
    roundRect(ctx, pad, 42, w - pad * 2, h - 84, 34);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#e5694b';
    roundRect(ctx, pad, 42, w - pad * 2, h - 84, 34);
    ctx.stroke();

    drawFittedText(ctx, text, w / 2, h / 2 + 4, w - 84, 84, '#1a3352', true);
  } else {
    // Cute wooden-framed snow signboard for the Happy Ending snowmen
    ctx.fillStyle = '#fffbf2';
    roundRect(ctx, 14, 14, w - 28, h - 28, 30);
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#b97b4a';
    roundRect(ctx, 14, 14, w - 28, h - 28, 30);
    ctx.stroke();

    drawFittedText(ctx, text, w / 2, h / 2 + 2, w - 68, 66, '#1b3554', true);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawMiniSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  maxFontSize: number,
  color: string,
  allowWrap: boolean
): void {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;

  let size = maxFontSize;
  const fontFamily = "'VarelaRound', 'LilitaOne', 'Hiragino Maru Gothic ProN', sans-serif";
  ctx.font = `700 ${size}px ${fontFamily}`;

  if (ctx.measureText(text).width <= maxWidth) {
    ctx.fillText(text, cx, cy);
    return;
  }

  // Try shrinking slightly first
  while (size > 38 && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = `700 ${size}px ${fontFamily}`;
  }

  if (!allowWrap || ctx.measureText(text).width <= maxWidth) {
    ctx.fillText(text, cx, cy, maxWidth);
    return;
  }

  // Split into two balanced lines for longer chunks (e.g. "for your birthday?")
  const words = text.split(' ');
  if (words.length >= 2) {
    const mid = Math.ceil(words.length / 2);
    const line1 = words.slice(0, mid).join(' ');
    const line2 = words.slice(mid).join(' ');
    size = Math.min(maxFontSize * 0.72, 48);
    ctx.font = `700 ${size}px ${fontFamily}`;
    while (
      size > 26 &&
      (ctx.measureText(line1).width > maxWidth || ctx.measureText(line2).width > maxWidth)
    ) {
      size -= 2;
      ctx.font = `700 ${size}px ${fontFamily}`;
    }
    const lineGap = size * 0.62;
    ctx.fillText(line1, cx, cy - lineGap);
    ctx.fillText(line2, cx, cy + lineGap);
  } else {
    ctx.fillText(text, cx, cy, maxWidth);
  }
}

/**
 * Rolling Snowball entity with real quaternion rotation, growth, soft wobble,
 * snow-puff particles, and attached word stickers!
 */
export class SnowballEntity {
  public readonly root = new THREE.Group();
  private readonly wobbleGroup = new THREE.Group();
  public readonly rollGroup = new THREE.Group();
  private readonly sphereMesh: THREE.Mesh;
  private readonly stickers: THREE.Mesh[] = [];

  public x = 0;
  public z = 3.5;
  public vx = 0;
  public vz = 0;
  public radius = 0.72;
  public targetRadius = 0.72;
  public distanceRolled = 0;

  private wobbleTime = 0;
  private popTime = 0;

  // Soft snow puff particles for wrong-chunk wobble / joy pop
  private puffPoints: THREE.Points;
  private puffData: Array<{
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    maxLife: number;
  }> = [];
  private readonly maxPuffs = 64;
  private puffPos: Float32Array;

  constructor(snowMaterial: THREE.MeshStandardMaterial) {
    this.root.add(this.wobbleGroup);
    this.wobbleGroup.add(this.rollGroup);

    const ballMat = snowMaterial.clone();
    ballMat.color = new THREE.Color('#ffffff');
    ballMat.roughness = 0.76;

    const geo = new THREE.SphereGeometry(1, 32, 24);
    this.sphereMesh = new THREE.Mesh(geo, ballMat);
    this.sphereMesh.castShadow = true;
    this.sphereMesh.receiveShadow = true;
    this.rollGroup.add(this.sphereMesh);

    // Snow puff particle burst
    this.puffPos = new Float32Array(this.maxPuffs * 3);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(this.puffPos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.34,
      color: '#ffffff',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.puffPoints = new THREE.Points(pGeo, pMat);
    this.puffPoints.frustumCulled = false;

    this.reset(0, 3.5);
  }

  public getPuffObject(): THREE.Points {
    return this.puffPoints;
  }

  public reset(startX: number, startZ: number): void {
    this.x = startX;
    this.z = startZ;
    this.vx = 0;
    this.vz = 0;
    this.radius = 0.72;
    this.targetRadius = 0.72;
    this.distanceRolled = 0;
    this.wobbleTime = 0;
    this.popTime = 0;
    this.rollGroup.quaternion.identity();
    this.clearStickers();
    this.syncTransform();
  }

  public clearStickers(): void {
    for (const s of this.stickers) {
      this.rollGroup.remove(s);
      s.geometry.dispose();
      const mat = s.material as THREE.MeshStandardMaterial;
      mat.map?.dispose();
      mat.dispose();
    }
    this.stickers.length = 0;
  }

  /**
   * Attaches a visible word chunk sticker directly onto the rolling snowball's surface!
   */
  public attachWordSticker(word: string, slotIndex: number): void {
    const tex = createWordLabelTexture(word, 'sticker');
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.45,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const geo = new THREE.PlaneGeometry(0.96, 0.48);
    const sticker = new THREE.Mesh(geo, mat);

    // Distribute stickers evenly around the snowball's surface so they are clearly visible as it rolls
    const azimuth = slotIndex * 1.65 + 0.3;
    const elev = (slotIndex % 2 === 0 ? 0.32 : -0.18);
    const dir = new THREE.Vector3(
      Math.cos(azimuth) * Math.cos(elev),
      Math.sin(elev),
      Math.sin(azimuth) * Math.cos(elev)
    ).normalize();

    sticker.position.copy(dir).multiplyScalar(1.025);
    sticker.lookAt(dir.clone().multiplyScalar(2.0));
    this.rollGroup.add(sticker);
    this.stickers.push(sticker);

    // Grow joyfully!
    this.targetRadius = Math.min(1.42, this.targetRadius + 0.13);
    this.popTime = 0.38;
    this.emitSnowPuff(18, 2.2);
  }

  public triggerSoftWobble(): void {
    this.wobbleTime = 0.45;
    this.emitSnowPuff(20, 2.6);
  }

  public emitSnowPuff(count: number, speed = 2.4): void {
    for (let i = 0; i < count; i++) {
      if (this.puffData.length >= this.maxPuffs) this.puffData.shift();
      const ang = Math.random() * Math.PI * 2;
      const sp = (0.45 + Math.random() * 0.75) * speed;
      this.puffData.push({
        x: this.x + Math.cos(ang) * this.radius * 0.6,
        y: this.radius * 0.55 + Math.random() * 0.4,
        z: this.z + Math.sin(ang) * this.radius * 0.6,
        vx: Math.cos(ang) * sp,
        vy: 1.4 + Math.random() * 1.8,
        vz: Math.sin(ang) * sp,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.32,
      });
    }
  }

  public rollBy(dx: number, dz: number): void {
    const dist = Math.hypot(dx, dz);
    if (dist < 1e-5) return;

    this.x += dx;
    this.z += dz;
    this.distanceRolled += dist;

    // Snowball naturally grows as it rolls through the snow!
    this.targetRadius = Math.min(1.38, this.targetRadius + dist * 0.0048);

    // True rolling quaternion rotation around axis = UP x moveDir
    const axis = new THREE.Vector3(dz / dist, 0, -dx / dist).normalize();
    const angle = dist / Math.max(0.35, this.radius);
    const dq = new THREE.Quaternion().setFromAxisAngle(axis, angle);
    this.rollGroup.quaternion.premultiply(dq);
  }

  public updateVisuals(dt: number): void {
    // Smooth radius growth
    this.radius += (this.targetRadius - this.radius) * Math.min(1, dt * 8);

    // Wobble / pop squash-and-stretch
    let sx = 1;
    let sy = 1;
    let sz = 1;
    if (this.wobbleTime > 0) {
      this.wobbleTime = Math.max(0, this.wobbleTime - dt);
      const t = this.wobbleTime / 0.45;
      const w = Math.sin(t * Math.PI * 4) * t * 0.16;
      sx = 1 + w;
      sy = 1 - w * 1.1;
      sz = 1 + w;
    } else if (this.popTime > 0) {
      this.popTime = Math.max(0, this.popTime - dt);
      const t = this.popTime / 0.38;
      const p = Math.sin(t * Math.PI) * 0.14;
      sx = 1 + p;
      sy = 1 + p;
      sz = 1 + p;
    }

    this.wobbleGroup.scale.set(this.radius * sx, this.radius * sy, this.radius * sz);
    this.syncTransform();

    // Update snow puff particles
    for (let i = this.puffData.length - 1; i >= 0; i--) {
      const p = this.puffData[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.puffData.splice(i, 1);
        continue;
      }
      p.vy -= 5.2 * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.08, p.y + p.vy * dt);
      p.z += p.vz * dt;
    }

    for (let i = 0; i < this.maxPuffs; i++) {
      const p = this.puffData[i];
      if (p) {
        this.puffPos[i * 3] = p.x;
        this.puffPos[i * 3 + 1] = p.y;
        this.puffPos[i * 3 + 2] = p.z;
      } else {
        this.puffPos[i * 3] = 0;
        this.puffPos[i * 3 + 1] = -999;
        this.puffPos[i * 3 + 2] = 0;
      }
    }
    this.puffPoints.geometry.attributes.position.needsUpdate = true;
  }

  private syncTransform(): void {
    this.root.position.set(this.x, this.radius * 0.94, this.z);
  }
}

/**
 * Glowing 3D Snowflake-shaped Word Chunk Tile lying in the snow!
 */
export class WordChunkTile {
  public readonly root = new THREE.Group();
  public readonly word: string;
  public readonly orderIndex: number;
  public x: number;
  public z: number;
  public collected = false;

  private readonly snowflakeGroup = new THREE.Group();
  private readonly glowRing: THREE.Mesh;
  private readonly labelMesh: THREE.Mesh;
  private readonly phase: number;

  // Soft bounce state when touched out of order
  private bounceVx = 0;
  private bounceVz = 0;
  private bounceY = 0;
  private bounceVy = 0;
  public bounceCooldown = 0;

  constructor(word: string, orderIndex: number, x: number, z: number) {
    this.word = word;
    this.orderIndex = orderIndex;
    this.x = x;
    this.z = z;
    this.phase = orderIndex * 1.45;

    this.root.position.set(x, 0.04, z);

    // 1. Soft glowing ground halo ring
    const ringGeo = new THREE.RingGeometry(1.15, 1.55, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#a8dcff',
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.glowRing = new THREE.Mesh(ringGeo, ringMat);
    this.glowRing.position.y = 0.02;
    this.root.add(this.glowRing);

    // 2. 6-pointed 3D Crystal Snowflake Tile base
    const crystalMat = new THREE.MeshStandardMaterial({
      color: '#e5f5ff',
      emissive: '#6cb7f0',
      emissiveIntensity: 0.42,
      roughness: 0.25,
      metalness: 0.1,
    });
    const hexGeo = new THREE.CylinderGeometry(1.05, 1.12, 0.14, 6);
    const hex = new THREE.Mesh(hexGeo, crystalMat);
    hex.position.y = 0.09;
    hex.receiveShadow = true;
    this.snowflakeGroup.add(hex);

    const armGeo = new THREE.BoxGeometry(0.18, 0.12, 2.75);
    for (let i = 0; i < 3; i++) {
      const arm = new THREE.Mesh(armGeo, crystalMat);
      arm.position.y = 0.10;
      arm.rotation.y = (i * Math.PI) / 3;
      this.snowflakeGroup.add(arm);
    }
    this.root.add(this.snowflakeGroup);

    // 3. Big readable rounded word card tilted gently toward the camera
    const labelTex = createWordLabelTexture(word, 'tile');
    const labelMat = new THREE.MeshBasicMaterial({
      map: labelTex,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const labelGeo = new THREE.PlaneGeometry(3.15, 1.58);
    this.labelMesh = new THREE.Mesh(labelGeo, labelMat);
    this.labelMesh.position.set(0, 0.92, 0);
    // Tilt slightly back so it reads crisply from the angled 3D camera
    this.labelMesh.rotation.x = -0.38;
    this.root.add(this.labelMesh);
  }

  public bounceAway(fromX: number, fromZ: number): void {
    let dx = this.x - fromX;
    let dz = this.z - fromZ;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) {
      dx = 1;
      dz = 0;
    } else {
      dx /= len;
      dz /= len;
    }
    this.bounceVx = dx * 5.2;
    this.bounceVz = dz * 5.2;
    this.bounceVy = 4.2;
    this.bounceCooldown = 0.65;
  }

  public update(dt: number, elapsed: number, halfW: number, halfD: number): void {
    if (this.collected) {
      this.root.visible = false;
      return;
    }

    if (this.bounceCooldown > 0) {
      this.bounceCooldown = Math.max(0, this.bounceCooldown - dt);
    }

    // Soft hop physics when gently bounced
    if (this.bounceY > 0 || this.bounceVy > 0 || Math.hypot(this.bounceVx, this.bounceVz) > 0.05) {
      this.x += this.bounceVx * dt;
      this.z += this.bounceVz * dt;
      this.bounceVx *= Math.pow(0.08, dt);
      this.bounceVz *= Math.pow(0.08, dt);

      this.bounceVy -= 14.0 * dt;
      this.bounceY += this.bounceVy * dt;
      if (this.bounceY <= 0) {
        this.bounceY = 0;
        this.bounceVy = 0;
      }

      // Keep inside safe playable bounds
      const pad = 2.0;
      this.x = THREE.MathUtils.clamp(this.x, -halfW + pad, halfW - pad);
      this.z = THREE.MathUtils.clamp(this.z, -halfD + pad, halfD - pad);
    }

    // Gentle cozy shimmer & bobbing
    const bob = Math.sin(elapsed * 2.2 + this.phase) * 0.09;
    this.root.position.set(this.x, 0.04 + this.bounceY, this.z);
    this.snowflakeGroup.rotation.y = elapsed * 0.42 + this.phase;
    this.labelMesh.position.y = 0.94 + bob;
    const pulse = 1 + Math.sin(elapsed * 3.0 + this.phase) * 0.08;
    this.glowRing.scale.setScalar(pulse);
  }

  public dispose(): void {
    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry.dispose();
        const mat = m.material as THREE.MeshBasicMaterial | THREE.MeshStandardMaterial;
        if ('map' in mat && mat.map) mat.map.dispose();
        mat.dispose();
      }
    });
  }
}

/**
 * Cute Snowman rig with head pop-in, articulated waving twig arms,
 * coal eyes, carrot nose, rosy cheeks, cozy winter scarf, and optional sentence signboard!
 */
export interface SnowmanRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  signMesh?: THREE.Mesh;
  popProgress: number;
  bouncePhase: number;
  extraBounce: number;
  update: (dt: number, elapsed: number) => void;
}

export function createSnowmanRig(
  snowMaterial: THREE.MeshStandardMaterial,
  baseRadius: number,
  scarfColorHex: string,
  sentenceSignText?: string
): SnowmanRig {
  const root = new THREE.Group();

  const ballMat = snowMaterial.clone();
  ballMat.color = new THREE.Color('#ffffff');
  ballMat.roughness = 0.74;

  // 1. Body (bottom snowball)
  const bodyGeo = new THREE.SphereGeometry(baseRadius, 28, 22);
  const body = new THREE.Mesh(bodyGeo, ballMat);
  body.position.y = baseRadius * 0.92;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Cute coal buttons on belly
  const coalMat = new THREE.MeshStandardMaterial({ color: '#24272d', roughness: 0.65 });
  const btnGeo = new THREE.SphereGeometry(baseRadius * 0.09, 12, 10);
  for (const hOff of [0.18, -0.14]) {
    const btn = new THREE.Mesh(btnGeo, coalMat);
    btn.position.set(0, baseRadius * (0.95 + hOff), baseRadius * 0.94);
    root.add(btn);
  }

  // 2. Cozy Knitted Scarf around neck
  const scarfMat = new THREE.MeshStandardMaterial({
    color: scarfColorHex,
    roughness: 0.85,
  });
  const neckY = baseRadius * 1.72;
  const scarfRing = new THREE.Mesh(
    new THREE.TorusGeometry(baseRadius * 0.64, baseRadius * 0.16, 12, 28),
    scarfMat
  );
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = neckY;
  scarfRing.castShadow = true;
  root.add(scarfRing);

  const scarfTail = new THREE.Mesh(
    new THREE.BoxGeometry(baseRadius * 0.24, baseRadius * 0.62, baseRadius * 0.11),
    scarfMat
  );
  scarfTail.position.set(baseRadius * 0.42, neckY - baseRadius * 0.28, baseRadius * 0.56);
  scarfTail.rotation.z = 0.26;
  scarfTail.rotation.x = -0.18;
  root.add(scarfTail);

  // 3. Smaller Top Head Snowball (pops on top!)
  const headRadius = baseRadius * 0.68;
  const headGroup = new THREE.Group();
  headGroup.position.y = baseRadius * 1.78 + headRadius * 0.72;
  root.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 26, 20), ballMat);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // Coal Eyes + tiny bright sparkle
  const eyeGeo = new THREE.SphereGeometry(headRadius * 0.12, 12, 10);
  const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const shineGeo = new THREE.SphereGeometry(headRadius * 0.04, 8, 8);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, coalMat);
    eye.position.set(sx * headRadius * 0.34, headRadius * 0.18, headRadius * 0.88);
    headGroup.add(eye);

    const shine = new THREE.Mesh(shineGeo, shineMat);
    shine.position.set(sx * headRadius * 0.31, headRadius * 0.22, headRadius * 0.97);
    headGroup.add(shine);
  }

  // Cute Carrot Nose
  const carrotMat = new THREE.MeshStandardMaterial({ color: '#f27424', roughness: 0.65 });
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(headRadius * 0.14, headRadius * 0.58, 12),
    carrotMat
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, headRadius * 0.02, headRadius * 1.08);
  nose.castShadow = true;
  headGroup.add(nose);

  // Rosy Winter Cheeks
  const cheekMat = new THREE.MeshStandardMaterial({ color: '#ff9ea8', roughness: 0.8 });
  const cheekGeo = new THREE.SphereGeometry(headRadius * 0.13, 10, 8);
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.scale.set(1.2, 0.75, 0.5);
    cheek.position.set(sx * headRadius * 0.54, -headRadius * 0.06, headRadius * 0.76);
    headGroup.add(cheek);
  }

  // Happy Pebble Smile
  const smileGeo = new THREE.SphereGeometry(headRadius * 0.06, 8, 8);
  for (let i = -2; i <= 2; i++) {
    const dot = new THREE.Mesh(smileGeo, coalMat);
    const a = i * 0.21;
    dot.position.set(
      Math.sin(a) * headRadius * 0.44,
      -headRadius * 0.22 + i * i * headRadius * 0.022,
      Math.cos(a) * headRadius * 0.96
    );
    headGroup.add(dot);
  }

  // 4. Articulated Branching Twig Arms
  const twigMat = new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.92 });
  const makeTwigArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * baseRadius * 0.84, baseRadius * 1.28, 0.05);

    const armLen = baseRadius * 1.05;
    const main = new THREE.Mesh(
      new THREE.CylinderGeometry(baseRadius * 0.045, baseRadius * 0.065, armLen, 8),
      twigMat
    );
    main.rotation.z = -side * (Math.PI * 0.34);
    main.position.set(side * armLen * 0.44, armLen * 0.22, 0);
    main.castShadow = true;
    pivot.add(main);

    // Little forked twig fingers
    const fork1 = new THREE.Mesh(
      new THREE.CylinderGeometry(baseRadius * 0.028, baseRadius * 0.036, armLen * 0.34, 6),
      twigMat
    );
    fork1.position.set(side * armLen * 0.82, armLen * 0.54, 0);
    fork1.rotation.z = -side * 0.2;
    pivot.add(fork1);

    const fork2 = new THREE.Mesh(
      new THREE.CylinderGeometry(baseRadius * 0.025, baseRadius * 0.034, armLen * 0.28, 6),
      twigMat
    );
    fork2.position.set(side * armLen * 0.9, armLen * 0.34, 0.06);
    fork2.rotation.z = -side * 1.25;
    pivot.add(fork2);

    return pivot;
  };

  const leftArmPivot = makeTwigArm(-1);
  const rightArmPivot = makeTwigArm(1);
  root.add(leftArmPivot);
  root.add(rightArmPivot);

  // 5. Optional Sentence Signboard held in front (for Happy Ending row)
  let signMesh: THREE.Mesh | undefined;
  if (sentenceSignText) {
    const tex = createWordLabelTexture(sentenceSignText, 'sign');
    const signMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    signMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.88), signMat);
    signMesh.position.set(0, baseRadius * 2.55 + headRadius * 0.85, 0.25);
    root.add(signMesh);
  }

  const rig: SnowmanRig = {
    root,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    signMesh,
    popProgress: 0,
    bouncePhase: Math.random() * Math.PI * 2,
    extraBounce: 0,
    update(dt: number, elapsed: number) {
      if (this.popProgress < 1) {
        this.popProgress = Math.min(1, this.popProgress + dt * 2.4);
      }
      if (this.extraBounce > 0) {
        this.extraBounce = Math.max(0, this.extraBounce - dt * 2.5);
      }
      // Elastic spring bounce for the top snowball popping into place
      const t = this.popProgress;
      const overshoot = t < 1 ? 1 + Math.sin(t * Math.PI * 2.2) * (1 - t) * 0.32 : 1;
      const headScale = Math.min(1.25, t * 1.15) * overshoot;
      this.headGroup.scale.setScalar(Math.max(0.01, headScale));

      // Gentle joyful sway & waving twig arms
      const wave = Math.sin(elapsed * 3.6 + this.bouncePhase) * 0.22;
      this.leftArmPivot.rotation.z = wave;
      this.rightArmPivot.rotation.z = -wave;

      const hop = Math.sin(this.extraBounce * Math.PI) * 0.45;
      this.root.position.y = hop;
      this.root.rotation.z = Math.sin(elapsed * 1.8 + this.bouncePhase) * 0.035;
    },
  };

  return rig;
}

export { UP };
