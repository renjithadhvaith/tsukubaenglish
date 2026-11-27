/* 🦊🐇 The island's creatures: they must wander, answer a tap, and stay on the ground.
   three.js is only here at runtime, so the test hands buildScenery a tiny stand-in: groups with a position,
   a rotation and a scale, which is all the critter code touches. */
import { describe, it, expect } from 'vitest';
import { buildScenery } from './scenery';
import { makeKit } from './kit';
import { pathClearance } from './route';

type V = { x: number; y: number; z: number; set: (a: number, b: number, c: number) => void; setScalar: (n: number) => void };
const vec = (): V => { const v: any = { x: 0, y: 0, z: 0 }; v.set = (a: number, b: number, c: number) => { v.x = a; v.y = b; v.z = c; }; v.setScalar = (n: number) => v.set(n, n, n); return v; };
function obj(): any {
  const o: any = { position: vec(), rotation: vec(), scale: vec(), children: [], userData: {}, visible: true, clone: () => obj(), removeFromParent() {}, lookAt() {} };
  o.scale.setScalar(1); o.add = (c: any) => { o.children.push(c); c.parent = o; return o; };
  o.traverse = (f: any) => { f(o); o.children.forEach((c: any) => c.traverse && c.traverse(f)); };
  return o;
}
function geo(this: any) { return mkGeo(); }
const attr = () => ({ count: 3, array: new Float32Array(9), needsUpdate: false,
  getX: () => 0, getY: () => 0, getZ: () => 0, setX() {}, setY() {}, setZ() {}, setXYZ() {} });
const mkGeo = (): any => ({ dispose() {}, attributes: { position: attr(), normal: attr(), uv: attr() },
  computeVertexNormals() {}, computeBoundingBox() {}, boundingBox: { min: vec(), max: vec() }, index: null,
  translate() { return this; }, rotateX() { return this; }, rotateY() { return this; }, rotateZ() { return this; },
  scale() { return this; }, setAttribute() { return this; }, getAttribute: () => attr(), setIndex() { return this; },
  toNonIndexed() { return mkGeo(); } });
function light(this: any) { const l = obj(); l.color = { set() {} }; l.groundColor = { set() {} }; l.target = obj(); l.intensity = 1; return l; }
function mat(this: any) { return { color: { set() {}, setHex() {} }, emissive: { set() {}, setHex() {} }, dispose() {}, map: null }; }
const T: any = {
  Group: function () { return obj(); },
  Mesh: function () { const m = obj(); return m; },
  SphereGeometry: geo, ConeGeometry: geo, CylinderGeometry: geo, BoxGeometry: geo, PlaneGeometry: geo,
  CircleGeometry: geo, LatheGeometry: geo, TorusGeometry: geo, RingGeometry: geo, BufferGeometry: geo,
  IcosahedronGeometry: geo, DodecahedronGeometry: geo, TetrahedronGeometry: geo, CapsuleGeometry: geo,
  ShapeGeometry: geo, ExtrudeGeometry: geo, Shape: function () { return { moveTo() {}, lineTo() {}, quadraticCurveTo() {}, absarc() {}, holes: [] }; },
  MeshStandardMaterial: mat, MeshLambertMaterial: mat, MeshBasicMaterial: mat, MeshPhongMaterial: mat,
  MeshToonMaterial: mat, SpriteMaterial: mat, PointsMaterial: mat, LineBasicMaterial: mat,
  Sprite: function () { return obj(); }, Points: function () { return obj(); }, Line: function () { return obj(); },
  CanvasTexture: function () { return { dispose() {}, needsUpdate: false }; },
  Texture: function () { return { dispose() {}, needsUpdate: false }; },
  Color: function col(this: any) { const c: any = { set() {}, setHex() {}, getHex: () => 0, clone: () => (col as any)(), lerp: () => c, copy: () => c }; return c; },
  Vector2: function () { return vec(); }, Vector3: function () { return vec(); },
  Float32BufferAttribute: function () { return {}; },
  DirectionalLight: light, AmbientLight: light, HemisphereLight: light, PointLight: light, SpotLight: light,
  Fog: function () { return {}; }, FogExp2: function () { return {}; },
  DoubleSide: 2, FrontSide: 0,
};

describe('island creatures', () => {
  const scene = obj();
  const kit = makeKit(T, scene);
  const scenery = buildScenery(T, scene, kit);
  const actors = scenery.critters.actors;

  it('puts six tappable creatures on the island', () => {
    expect(actors.map((a) => a.key).sort()).toEqual(['fox', 'rabbit', 'rabbit', 'sparrow', 'sparrow', 'tanuki']);
    actors.forEach((a) => expect(a.root.userData.critter).toBe(a.key));
  });

  it('moves them around their own patch of ground, and never off the island', () => {
    const start = actors.map((a) => ({ x: a.root.position.x, z: a.root.position.z }));
    let moved = 0;
    for (let i = 0; i < 400; i++) scenery.critters.update(1000 + i * 83); /* ~33 s of the 12-a-second clock */
    actors.forEach((a, i) => {
      const s0 = start[i]!;
      const d = Math.hypot(a.root.position.x - s0.x, a.root.position.z - s0.z);
      if (d > 0.05) moved++;
      expect(d).toBeLessThan(1.4);                       /* stays near the spot it was built on */
      expect(Math.hypot(a.root.position.x, a.root.position.z)).toBeLessThan(7.4); /* still on the island */
      expect(a.root.position.y).toBeGreaterThanOrEqual(0); /* never sunk under the ground */
    });
    expect(moved).toBeGreaterThanOrEqual(4);
  });

  it('turns to the class and bobs when it is tapped', () => {
    const a = actors[0]!; const t = 50000;
    a.greet(t);
    for (let i = 0; i < 6; i++) scenery.critters.update(t + i * 83);
    const off = Math.abs(((a.root.rotation.y - Math.PI + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI);
    expect(off).toBeLessThan(1.2); /* turning toward the student */
    const high = a.root.position.y;
    for (let i = 0; i < 30; i++) scenery.critters.update(t + 1500 + i * 83); /* the greeting is over */
    expect(a.root.scale.y).toBeCloseTo(a.root.userData.sy, 5);        /* back to its own size */
    expect(high).toBeGreaterThanOrEqual(0);
  });

  it('chooses spots away from every path Tsunagi runs, walks or lands on', () => {
    for (let i = 0; i < 1200; i++) {
      scenery.critters.update(90000 + i * 83);
      actors.forEach((a) => expect(pathClearance(a.root.position.x, a.root.position.z)).toBeGreaterThan(0.5));
    }
  });

  it('steps out of the way when Tsunagi comes close', () => {
    const a = actors.find((x) => x.key === 'tanuki')!; const t = 300000;
    for (let i = 0; i < 40; i++) scenery.critters.update(t + i * 83); /* settle */
    const at = { x: a.root.position.x + 0.3, z: a.root.position.z };
    for (let i = 0; i < 30; i++) scenery.critters.update(t + 4000 + i * 83, at);
    expect(Math.hypot(a.root.position.x - at.x, a.root.position.z - at.z)).toBeGreaterThan(0.6);
  });

  it('turns to face the camera even when the island has been turned round', () => {
    const a = actors[1]!; const t = 600000; const yaw = 2.5;
    a.greet(t);
    for (let i = 0; i < 10; i++) scenery.critters.update(t + i * 83, null, yaw);
    const want = (yaw + Math.PI) % 6.2832;
    const off = Math.abs(((a.root.rotation.y - want + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI);
    expect(off).toBeLessThan(0.6);
  });
});
