/* 🐘 Little Number World — Lazy GLTF/GLB Loader & Cached Object Pack for Three.js (CDN ESM, zero npm bloat)
   Uses jsDelivr +esm / esm.sh so all internal `'three'` and relative imports are pre-resolved. */

/* eslint-disable @typescript-eslint/no-explicit-any */

const GLTF_LOADER_ESM_URLS = [
  'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js/+esm',
  'https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js',
];

let loaderClassP: Promise<any> | null = null;

export function loadGLTFLoader(): Promise<any> {
  if (!loaderClassP) {
    loaderClassP = (async () => {
      for (const u of GLTF_LOADER_ESM_URLS) {
        try {
          const mod = await import(/* @vite-ignore */ u);
          if (mod?.GLTFLoader) return mod.GLTFLoader;
        } catch {
          /* try next CDN */
        }
      }
      loaderClassP = null;
      throw new Error('GLTFLoader did not load');
    })();
  }
  return loaderClassP;
}

export interface LoadedGlb {
  scene: any;
  animations: any[];
}

export async function loadGlbAsset(url: string): Promise<LoadedGlb> {
  const GLTFLoader = await loadGLTFLoader();
  const loader = new GLTFLoader();
  return new Promise<LoadedGlb>((resolve, reject) => {
    loader.load(
      url,
      (gltf: any) => resolve({ scene: gltf.scene, animations: gltf.animations ?? [] }),
      undefined,
      (err: unknown) => reject(err),
    );
  });
}

let objectsPackP: Promise<Map<string, any>> | null = null;

/** Load and cache the single sculpted objects.glb pack (all 16 fruits, toys, shapes & classroom items). */
export function loadObjectsPack(): Promise<Map<string, any>> {
  if (!objectsPackP) {
    objectsPackP = loadGlbAsset('/models/numberworld/objects.glb')
      .then(({ scene }) => {
        const map = new Map<string, any>();
        scene.children.forEach((child: any) => {
          if (child.name && child.name.startsWith('Obj_')) {
            const key = child.name.slice(4);
            map.set(key, child);
          }
        });
        return map;
      })
      .catch((err) => {
        objectsPackP = null;
        throw err;
      });
  }
  return objectsPackP;
}

/** Clone a sculpted object from the cached pack, optionally tinting balloon bulb colour. */
export function clonePackObject(pack: Map<string, any>, kind: string, tintHex?: number): any | null {
  const src = pack.get(kind);
  if (!src) return null;
  const clone = src.clone(true);
  clone.position.set(0, 0, 0);
  if (tintHex !== undefined && kind === 'balloon') {
    clone.traverse((node: any) => {
      if (node.isMesh && node.material && /BalloonBulb|BalloonKnot/.test(node.name)) {
        const m = node.material.clone();
        if (m.color?.setHex) m.color.setHex(tintHex);
        node.material = m;
      }
    });
  }
  return clone;
}

export function disposeObject3D(root: any): void {
  if (!root) return;
  root.traverse((node: any) => {
    if (node.geometry?.dispose) node.geometry.dispose();
    const mats = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
    for (const m of mats) {
      if (!m) continue;
      if (m.map?.dispose) m.map.dispose();
      if (m.normalMap?.dispose) m.normalMap.dispose();
      if (m.roughnessMap?.dispose) m.roughnessMap.dispose();
      if (m.dispose) m.dispose();
    }
  });
}
