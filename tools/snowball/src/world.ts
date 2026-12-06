import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface WorldBounds {
  halfW: number;
  halfD: number;
}

export const ARENA_BOUNDS: WorldBounds = {
  halfW: 11.5,
  halfD: 8.8,
};

/**
 * Dynamic snow-track canvas painted onto the snowy meadow as the snowball rolls.
 */
export class SnowTrailSurface {
  public readonly mesh: THREE.Mesh;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private texture: THREE.CanvasTexture;
  private readonly worldW = 30;
  private readonly worldD = 26;
  private lastX: number | null = null;
  private lastZ: number | null = null;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 1024;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for snow trails');
    }
    this.ctx = ctx;

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    const geo = new THREE.PlaneGeometry(this.worldW, this.worldD);
    geo.rotateX(-Math.PI / 2);

    const mat = new THREE.MeshStandardMaterial({
      map: this.texture,
      transparent: true,
      depthWrite: false,
      roughness: 0.92,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.y = 0.018;
    this.mesh.receiveShadow = true;
  }

  private worldToCanvas(wx: number, wz: number): [number, number] {
    const u = (wx + this.worldW * 0.5) / this.worldW;
    const v = (wz + this.worldD * 0.5) / this.worldD;
    return [u * this.canvas.width, v * this.canvas.height];
  }

  public stamp(wx: number, wz: number, radius: number): void {
    const [cx, cy] = this.worldToCanvas(wx, wz);
    const pxRadius = Math.max(8, (radius / this.worldW) * this.canvas.width * 1.12);

    this.ctx.save();
    if (this.lastX !== null && this.lastZ !== null) {
      const [lx, ly] = this.worldToCanvas(this.lastX, this.lastZ);
      const dist = Math.hypot(cx - lx, cy - ly);
      if (dist > 1.5 && dist < 180) {
        // Outer soft raised snow rim
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = 'rgba(255, 252, 246, 0.28)';
        this.ctx.lineWidth = pxRadius * 2.15;
        this.ctx.beginPath();
        this.ctx.moveTo(lx, ly);
        this.ctx.lineTo(cx, cy);
        this.ctx.stroke();

        // Inner compacted cool-blue shadow groove
        this.ctx.strokeStyle = 'rgba(138, 174, 214, 0.36)';
        this.ctx.lineWidth = pxRadius * 1.55;
        this.ctx.beginPath();
        this.ctx.moveTo(lx, ly);
        this.ctx.lineTo(cx, cy);
        this.ctx.stroke();

        // Deepest center trough
        this.ctx.strokeStyle = 'rgba(116, 154, 198, 0.22)';
        this.ctx.lineWidth = pxRadius * 0.85;
        this.ctx.beginPath();
        this.ctx.moveTo(lx, ly);
        this.ctx.lineTo(cx, cy);
        this.ctx.stroke();

        this.texture.needsUpdate = true;
      }
    } else {
      const grad = this.ctx.createRadialGradient(cx, cy, pxRadius * 0.1, cx, cy, pxRadius);
      grad.addColorStop(0, 'rgba(132, 168, 210, 0.34)');
      grad.addColorStop(1, 'rgba(132, 168, 210, 0)');
      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(cx, cy, pxRadius, 0, Math.PI * 2);
      this.ctx.fill();
      this.texture.needsUpdate = true;
    }
    this.ctx.restore();

    this.lastX = wx;
    this.lastZ = wz;
  }

  public resetStroke(): void {
    this.lastX = null;
    this.lastZ = null;
  }

  public clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.texture.needsUpdate = true;
    this.resetStroke();
  }
}

/**
 * Celebratory snowflake fireworks for the Happy Ending!
 */
interface FireworkParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: THREE.Color;
}

export class SnowflakeFireworks {
  public readonly points: THREE.Points;
  private readonly maxParticles = 420;
  private particles: FireworkParticle[] = [];
  private positions: Float32Array;
  private colors: Float32Array;
  private spawnTimer = 0;
  private active = false;
  private onBurst?: () => void;

  private readonly palette = [
    new THREE.Color('#fff5c2'),
    new THREE.Color('#9ad7ff'),
    new THREE.Color('#ffb8a2'),
    new THREE.Color('#b8f5dc'),
    new THREE.Color('#e3c7ff'),
  ];

  constructor(onBurst?: () => void) {
    this.onBurst = onBurst;
    this.positions = new Float32Array(this.maxParticles * 3);
    this.colors = new Float32Array(this.maxParticles * 3);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    const tex = createSnowflakeSpriteTexture();
    const mat = new THREE.PointsMaterial({
      size: 1.25,
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
  }

  public setActive(active: boolean): void {
    this.active = active;
    if (!active) {
      this.particles = [];
      this.syncBuffers();
    } else {
      this.spawnTimer = 0.05;
    }
  }

  public spawnBurst(cx: number, cy: number, cz: number): void {
    const colorA = this.palette[Math.floor(Math.random() * this.palette.length)];
    const colorB = this.palette[Math.floor(Math.random() * this.palette.length)];
    const count = 44;

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      const theta = (i / count) * Math.PI * 2 + Math.random() * 0.25;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 3.2 + Math.random() * 3.8;
      this.particles.push({
        x: cx,
        y: cy,
        z: cz,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed * 0.85 + 1.8,
        vz: Math.sin(phi) * Math.sin(theta) * speed * 0.5,
        life: 0,
        maxLife: 1.6 + Math.random() * 0.9,
        color: i % 2 === 0 ? colorA.clone() : colorB.clone(),
      });
    }
    this.onBurst?.();
  }

  public update(dt: number): void {
    if (this.active) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const cx = (Math.random() - 0.5) * 20;
        const cy = 6.2 + Math.random() * 4.5;
        const cz = -12 - Math.random() * 10;
        this.spawnBurst(cx, cy, cz);
        this.spawnTimer = 0.95 + Math.random() * 0.7;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(0.28, dt);
      p.vy -= 2.4 * dt;
      p.vz *= Math.pow(0.28, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }

    this.syncBuffers();
  }

  private syncBuffers(): void {
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (p) {
        const fade = 1 - p.life / p.maxLife;
        this.positions[i * 3] = p.x;
        this.positions[i * 3 + 1] = p.y;
        this.positions[i * 3 + 2] = p.z;
        this.colors[i * 3] = p.color.r * fade;
        this.colors[i * 3 + 1] = p.color.g * fade;
        this.colors[i * 3 + 2] = p.color.b * fade;
      } else {
        this.positions[i * 3] = 0;
        this.positions[i * 3 + 1] = -999;
        this.positions[i * 3 + 2] = 0;
        this.colors[i * 3] = 0;
        this.colors[i * 3 + 1] = 0;
        this.colors[i * 3 + 2] = 0;
      }
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }
}

/** Crisp 6-pointed snowflake sprite texture for snowfall & fireworks */
export function createSnowflakeSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.translate(64, 64);

  // Soft outer halo
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.45, 'rgba(235,246,255,0.75)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 6-spoke crystal
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -44);
    ctx.moveTo(0, -24);
    ctx.lineTo(-10, -34);
    ctx.moveTo(0, -24);
    ctx.lineTo(10, -34);
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface TsukubaWorld {
  trails: SnowTrailSurface;
  fireworks: SnowflakeFireworks;
  sunLight: THREE.DirectionalLight;
  snowMaterial: THREE.MeshStandardMaterial;
  update: (dt: number, elapsed: number) => void;
}

/**
 * Builds the cozy Tsukuba, Japan golden winter afternoon 3D environment:
 * - Golden-hour sky dome & warm directional sunlight
 * - Textured snow meadow with dynamic snow-track canvas
 * - Iconic two-peaked Mt. Tsukuba in the north distance
 * - Loaded .glb snowy pine trees, cute red mailbox, and vermilion torii shrine gate
 * - Gentle snowfall & celebratory snowflake fireworks
 */
export async function buildTsukubaWorld(
  scene: THREE.Scene,
  onFireworkBurst?: () => void
): Promise<TsukubaWorld> {
  // Warm golden winter afternoon fog
  scene.fog = new THREE.FogExp2('#f4dbc2', 0.0052);

  // 1. Golden Winter Afternoon Sky Dome
  const skyGeo = new THREE.SphereGeometry(180, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#77addb') },
      uMidColor: { value: new THREE.Color('#f7dfbe') },
      uHorizonColor: { value: new THREE.Color('#f8be8b') },
      uSunDir: { value: new THREE.Vector3(-0.52, 0.34, -0.78).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
        col = mix(col, uTopColor, smoothstep(0.20, 0.78, h));
        float sunDot = max(dot(dir, uSunDir), 0.0);
        col += vec3(1.0, 0.90, 0.68) * pow(sunDot, 22.0) * 0.45;
        col += vec3(1.0, 0.97, 0.88) * pow(sunDot, 220.0) * 0.95;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // 2. Warm Golden-Hour Lighting
  const hemi = new THREE.HemisphereLight('#d4e9ff', '#e8ccb3', 1.85);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight('#ffd7a1', 2.65);
  sunLight.position.set(-22, 18, -16);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 80;
  sunLight.shadow.camera.left = -24;
  sunLight.shadow.camera.right = 24;
  sunLight.shadow.camera.top = 22;
  sunLight.shadow.camera.bottom = -22;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Soft warm rim fill from opposite side so snow shadows stay gentle and luminous
  const fillLight = new THREE.DirectionalLight('#c4dcff', 0.7);
  fillLight.position.set(18, 12, 18);
  scene.add(fillLight);

  // 3. Textured Snow Ground & Gentle Surrounding Hills
  const texLoader = new THREE.TextureLoader();
  const snowAlbedo = texLoader.load('assets/textures/snow_albedo.webp');
  snowAlbedo.colorSpace = THREE.SRGBColorSpace;
  snowAlbedo.wrapS = snowAlbedo.wrapT = THREE.RepeatWrapping;
  snowAlbedo.repeat.set(16, 16);

  const snowNormal = texLoader.load('assets/textures/snow_normal.webp');
  snowNormal.wrapS = snowNormal.wrapT = THREE.RepeatWrapping;
  snowNormal.repeat.set(16, 16);

  const snowRough = texLoader.load('assets/textures/snow_roughness.webp');
  snowRough.wrapS = snowRough.wrapT = THREE.RepeatWrapping;
  snowRough.repeat.set(16, 16);

  const snowMaterial = new THREE.MeshStandardMaterial({
    map: snowAlbedo,
    normalMap: snowNormal,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughnessMap: snowRough,
    roughness: 0.88,
    metalness: 0.0,
    color: new THREE.Color('#fffaf4'),
  });

  // Ground plane with soft rolling perimeter hills outside the flat playable meadow
  const groundGeo = new THREE.PlaneGeometry(160, 160, 72, 72);
  groundGeo.rotateX(-Math.PI / 2);
  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dx = Math.max(0, Math.abs(x) - 13.5);
    const dz = Math.max(0, Math.abs(z) - 11.0);
    const edgeDist = Math.hypot(dx, dz);
    if (edgeDist > 0) {
      const hill =
        Math.min(4.8, edgeDist * 0.14) *
        (0.65 + 0.35 * Math.sin(x * 0.11 + z * 0.08) + 0.25 * Math.cos(x * 0.06 - z * 0.12));
      posAttr.setY(i, Math.max(0, hill));
    }
  }
  groundGeo.computeVertexNormals();

  const ground = new THREE.Mesh(groundGeo, snowMaterial);
  ground.receiveShadow = true;
  scene.add(ground);

  // Subtle cozy snowbank border ring framing the playable clearing
  const trails = new SnowTrailSurface();
  scene.add(trails.mesh);

  // 4. Iconic Two-Peaked Mt. Tsukuba (筑波山) in the North Distance
  const mtTsukuba = createMtTsukuba();
  mtTsukuba.position.set(0, -0.4, -72);
  scene.add(mtTsukuba);

  // 5. Load Cozy 3D Landmarks (.glb models)
  const gltfLoader = new GLTFLoader();
  try {
    const [pineGltf, mailboxGltf, toriiGltf] = await Promise.all([
      gltfLoader.loadAsync('assets/models/pine_tree.glb'),
      gltfLoader.loadAsync('assets/models/red_mailbox.glb'),
      gltfLoader.loadAsync('assets/models/torii_gate.glb'),
    ]);

    const prepModel = (root: THREE.Object3D, targetHeight: number) => {
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      box.getSize(size);
      const scale = size.y > 0.001 ? targetHeight / size.y : 1;
      root.scale.setScalar(scale);
      const scaledBox = new THREE.Box3().setFromObject(root);
      root.position.y -= scaledBox.min.y;
    };

    // Snowy Pine Trees framing the left, right, and far corners (clear sightline to Mt. Tsukuba!)
    const pinePlacements: Array<[number, number, number, number]> = [
      [-15.5, -10.5, 4.8, 0.4],
      [-18.2, -5.2, 5.6, 1.2],
      [-16.4, 2.2, 4.4, 2.1],
      [-14.8, 9.0, 5.0, 0.9],
      [-9.8, -14.2, 4.5, 1.7],
      [9.8, -14.5, 4.6, 2.6],
      [15.6, -11.0, 5.2, 0.5],
      [17.8, -3.5, 4.7, 1.9],
      [16.2, 4.5, 5.3, 2.8],
      [14.5, 9.8, 4.3, 0.2],
      [-23.5, -18.0, 6.4, 1.1],
      [23.0, -17.5, 6.2, 2.3],
    ];
    for (const [px, pz, h, rotY] of pinePlacements) {
      const tree = pineGltf.scene.clone(true);
      prepModel(tree, h);
      tree.position.x = px;
      tree.position.z = pz;
      tree.rotation.y = rotY;
      scene.add(tree);
    }

    // Cute Japanese Red Mailbox near the scenic left edge of the snowy clearing
    const mailbox = mailboxGltf.scene;
    prepModel(mailbox, 2.45);
    mailbox.position.set(-10.6, 0, -2.2);
    mailbox.rotation.y = 0.72;
    scene.add(mailbox);

    // Small Traditional Vermilion Torii Shrine Gate framing the back-right hillside
    const torii = toriiGltf.scene;
    prepModel(torii, 4.8);
    torii.position.set(12.8, 0, -8.4);
    torii.rotation.y = -0.52;
    scene.add(torii);
  } catch (err) {
    console.warn('Could not load one or more GLB landmarks:', err);
  }

  // 6. Gentle Drifting Snowfall Particles
  const snowCount = 360;
  const snowPos = new Float32Array(snowCount * 3);
  const snowVel = new Float32Array(snowCount * 2); // [fallSpeed, swayPhase]
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 46;
    snowPos[i * 3 + 1] = Math.random() * 20 + 0.5;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 44 - 4;
    snowVel[i * 2] = 0.75 + Math.random() * 0.85;
    snowVel[i * 2 + 1] = Math.random() * Math.PI * 2;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowTex = createSnowflakeSpriteTexture();
  const snowPointsMat = new THREE.PointsMaterial({
    size: 0.36,
    map: snowTex,
    color: '#ffffff',
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  const snowPoints = new THREE.Points(snowGeo, snowPointsMat);
  snowPoints.frustumCulled = false;
  scene.add(snowPoints);

  // 7. Celebratory Snowflake Fireworks (activated in Happy Ending)
  const fireworks = new SnowflakeFireworks(onFireworkBurst);
  scene.add(fireworks.points);

  const update = (dt: number, elapsed: number) => {
    const arr = snowGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < snowCount; i++) {
      const fall = snowVel[i * 2];
      const phase = snowVel[i * 2 + 1];
      arr[i * 3] += Math.sin(elapsed * 0.65 + phase) * 0.38 * dt;
      arr[i * 3 + 1] -= fall * dt;
      if (arr[i * 3 + 1] < 0.1) {
        arr[i * 3 + 1] = 19 + Math.random() * 3;
        arr[i * 3] = (Math.random() - 0.5) * 46;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 44 - 4;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;
    fireworks.update(dt);
  };

  return {
    trails,
    fireworks,
    sunLight,
    snowMaterial,
    update,
  };
}

/**
 * Builds the iconic gentle two-peaked Mt. Tsukuba silhouette:
 * West peak (Nantai-san) and East peak (Nyotai-san, slightly taller) with a graceful saddle.
 */
function createMtTsukuba(): THREE.Mesh {
  const width = 128;
  const depth = 54;
  const geo = new THREE.PlaneGeometry(width, depth, 96, 42);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cBase = new THREE.Color('#8c98ac');
  const cMid = new THREE.Color('#a4a2b4');
  const cSnow = new THREE.Color('#fff3e4');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);

    // West peak (Nantai-san): x = -11.5, z = 0, height = 16.2
    const d1 = ((x + 11.5) / 17.5) ** 2 + (z / 13.5) ** 2;
    const peak1 = 16.2 * Math.exp(-d1 * 1.15);

    // East peak (Nyotai-san): x = +10.5, z = -1.2, height = 18.0
    const d2 = ((x - 10.5) / 18.5) ** 2 + ((z + 1.2) / 14.0) ** 2;
    const peak2 = 18.0 * Math.exp(-d2 * 1.12);

    // Broad gentle Tsukuba foothill shoulder connecting both peaks
    const dRidge = (x / 36.0) ** 2 + (z / 17.0) ** 2;
    const ridge = 7.4 * Math.exp(-dRidge * 0.95);

    // Subtle organic ridgeline undulation
    const detail = (Math.sin(x * 0.18) * Math.cos(z * 0.22) + Math.sin(x * 0.35 + z * 0.15) * 0.5) * 0.55;

    const h = Math.max(0, Math.max(peak1, peak2) * 0.85 + ridge * 0.42 + detail * Math.min(1, (peak1 + peak2) / 10));
    pos.setY(i, h);

    // Vertex color: cool purple-blue winter forest base -> warm golden snow-dusted twin peaks
    const tSnow = THREE.MathUtils.smoothstep(h, 9.5, 16.5);
    const tMid = THREE.MathUtils.smoothstep(h, 2.5, 10.5);
    const col = cBase.clone().lerp(cMid, tMid).lerp(cSnow, tSnow);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
  });

  return new THREE.Mesh(geo, mat);
}
