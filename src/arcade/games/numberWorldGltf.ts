/* 🐘 Little Number World — Lazy GLTF/GLB Loader for Three.js (CDN ESM, zero npm bloat)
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
