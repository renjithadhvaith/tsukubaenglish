// @ts-nocheck -- three.js helpers shared by the 3D clay rooms (Where's Mewo?, Escape Room); three.js comes from a CDN at run time
const THREE_URLS = ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'https://unpkg.com/three@0.170.0/build/three.module.min.js'];
let threeP: Promise<any> | null = null;
export function loadThree(): Promise<any> {
  if (!threeP) threeP = (async () => { for (const u of THREE_URLS) { try { return await import(/* @vite-ignore */ u); } catch { /* next CDN */ } } threeP = null; throw new Error('3D library did not load'); })();
  return threeP;
}
export const lowEnd = () => { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } };
export const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export function clay(T: any, color: number, rough = 0.88) { return new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }); }
export function mesh(T: any, geo: any, mat: any, x = 0, y = 0, z = 0, sh = true) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; return m; }
export const rbox = (T: any, w: number, h: number, d: number) => { const g = new T.BoxGeometry(w, h, d, 3, 3, 3); /* soften the corners like pressed clay */
  const p = g.attributes.position; const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.9; const nx = v.x / (w / 2), ny = v.y / (h / 2), nz = v.z / (d / 2); const c = Math.max(Math.abs(nx), Math.abs(ny), Math.abs(nz)); if (c > 0.99) { const r = Math.min(w, h, d) * 0.12; v.x -= Math.sign(v.x) * r * (Math.abs(ny) > k && Math.abs(nz) > k ? 0.5 : 0); v.y -= Math.sign(v.y) * r * (Math.abs(nx) > k && Math.abs(nz) > k ? 0.5 : 0); v.z -= Math.sign(v.z) * r * (Math.abs(nx) > k && Math.abs(ny) > k ? 0.5 : 0); } p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; };

