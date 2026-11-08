/* 📖 The little clay book Tsunagi finds on Mount Tsukuba (Stage 4B, 2026-11). Built from simple shapes with the same
   hand-made clay tricks as the island (flat shading, lumpy() dents, soft colours), no artwork.
   - A violet cloth cover (紫峰, the purple peak), the front cover lifted a little, so the cream page block shows its
     layers; a rounded spine; a small gold star pressed into the cover; two tiny gold sparkles that twinkle around it.
   - Appears with a pop (even scale) and two small bounces, rests on the ground with a soft shadow, and twinkles.
     Hides with a quick shrink. Motion off (calm): it simply appears and disappears, no pop, bounce or twinkle.
   - It is scenery only: not a tap target (the stage's Tsunagi button is separate and unchanged).
   three.js comes from the CDN at runtime, so its objects are typed `any`. */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { backOut, makeKit } from "./kit";

export type ClayBook = {
  root: any;
  /** show (after delay ms) or hide */
  show: (on: boolean, now: number, delay?: number) => void;
  /** advance; returns true while it is moving (pop, bounce, hide, twinkle) */
  update: (now: number, calm: boolean) => boolean;
  visible: () => boolean;
  theme: (night: boolean) => void;
  dispose: () => void;
};

export const BOOK_W = 0.36; /* world units across (Tsunagi stands 1.0 tall) */

export function makeBook(T: any, parent: any): ClayBook {
  const root = new T.Group();
  root.visible = false;
  parent.add(root);
  const body = new T.Group();
  root.add(body); /* pops and bounces */
  const kit = makeKit(T, body);
  const { M, mesh, lumpy } = kit;
  const W = BOOK_W,
    D = 0.27;
  const violet = M(0x7a5ccf),
    violetDark = M(0x5e43ae),
    page = M(0xf7ecd3),
    pageShade = M(0xe6d5b2),
    gold = M(0xf2c14e, 0x5a3d00);

  /* back cover, slightly imperfect */
  mesh(lumpy(new T.BoxGeometry(W, 0.03, D, 4, 1, 3), 0.008, 31, false), violet, 0, 0.015, 0);
  /* page block: thin layers in two creams, each a hair smaller, so the edges show pages */
  for (let i = 0; i < 4; i++) {
    const inset = 0.012 + (i % 2) * 0.004;
    mesh(
      lumpy(
        new T.BoxGeometry(W - 0.03 - inset, 0.018, D - 0.024 - inset, 3, 1, 2),
        0.004,
        40 + i,
        false,
      ),
      i % 2 ? pageShade : page,
      0.012,
      0.039 + i * 0.018,
      0,
    );
  }
  /* rounded spine on the left */
  const spine = mesh(
    new T.CylinderGeometry(0.052, 0.052, D, 10, 1, false, Math.PI / 2, Math.PI),
    violetDark,
    -W / 2 + 0.008,
    0.06,
    0,
  );
  spine.rotation.x = Math.PI / 2;
  /* front cover, hinged at the spine, lifted a little: the book is about to open */
  const lid = new T.Group();
  lid.position.set(-W / 2 + 0.01, 0.112, 0);
  lid.rotation.z = 0.28;
  body.add(lid);
  mesh(
    lumpy(new T.BoxGeometry(W, 0.03, D, 4, 1, 3), 0.008, 33, false),
    violet,
    W / 2 - 0.01,
    0.015,
    0,
    lid,
  );
  /* gold star pressed into the cover (a squat clay star made of a flattened icosahedron) + a thin gold band */
  const star = mesh(new T.IcosahedronGeometry(0.04, 0), gold, W / 2 + 0.03, 0.034, 0, lid);
  star.scale.set(1, 0.35, 1);
  mesh(new T.BoxGeometry(0.012, 0.006, D * 0.86), gold, W * 0.2, 0.031, 0, lid);

  /* soft shadow under the book */
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d");
  if (g) {
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "rgba(20,24,60,.42)");
    rg.addColorStop(0.6, "rgba(20,24,60,.18)");
    rg.addColorStop(1, "rgba(20,24,60,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
  }
  const shTex = new T.CanvasTexture(cv);
  const shMat = new T.MeshBasicMaterial({
    map: shTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const shGeo = new T.CircleGeometry(0.5, 20);
  const shadow = new T.Mesh(shGeo, shMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.006;
  shadow.scale.set(W * 1.5, D * 1.6, 1);
  root.add(shadow);

  /* two tiny gold sparkles */
  const sparkMat = new T.MeshBasicMaterial({
    color: 0xffe38a,
    transparent: true,
    opacity: 0.9,
    toneMapped: false,
  });
  const sparkGeo = new T.OctahedronGeometry(0.022, 0);
  const sparks = [
    [-0.05, 0.3, 0.06],
    [0.2, 0.22, -0.04],
  ].map(([x, y, z]) => {
    const s = new T.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    root.add(s);
    return s;
  });

  let want = false,
    at = 0,
    shownAt = 0,
    hideAt = 0;
  const POP = 380,
    BOUNCE = 760,
    HIDE = 220;
  const show = (on: boolean, now: number, delay = 0) => {
    if (on) {
      want = true;
      at = now + delay;
      hideAt = 0;
    } else if (want || root.visible) {
      want = false;
      hideAt = now;
    }
  };
  const update = (now: number, calm: boolean) => {
    if (want && !root.visible && now >= at) {
      root.visible = true;
      shownAt = now;
    }
    if (!root.visible) return want; /* waiting for its delay */
    if (!want) {
      /* hiding */
      const k = calm ? 1 : Math.min(1, (now - hideAt) / HIDE);
      body.scale.setScalar(Math.max(0.0001, 1 - k));
      sparks.forEach((s) => (s.visible = false));
      shadow.material.opacity = 1 - k;
      if (k >= 1) {
        root.visible = false;
        body.scale.setScalar(1);
        shadow.material.opacity = 1;
      }
      return k < 1;
    }
    const t = now - shownAt;
    if (calm) {
      body.scale.setScalar(1);
      body.position.y = 0;
      sparks.forEach((s) => {
        s.visible = true;
        s.scale.setScalar(1);
      });
      return false;
    }
    const pop = Math.min(1, t / POP);
    body.scale.setScalar(Math.max(0.0001, backOut(pop)));
    /* two small bounces after the pop, then rest */
    const b = (t - POP) / BOUNCE;
    body.position.y = b > 0 && b < 1 ? 0.14 * Math.abs(Math.sin(2 * Math.PI * b)) * (1 - b) : 0;
    shadow.scale.set(
      W * 1.5 * (1 - body.position.y * 1.5),
      D * 1.6 * (1 - body.position.y * 1.5),
      1,
    );
    /* twinkle */
    sparks.forEach((s, i) => {
      s.visible = true;
      const w = 0.5 + 0.5 * Math.sin(t / 260 + i * 2.1);
      s.scale.setScalar(0.4 + 0.8 * w);
      s.rotation.y = t / 500 + i;
    });
    return true;
  };
  const theme = (night: boolean) => {
    sparkMat.color.set(night ? 0xfff1b8 : 0xffe38a);
  };
  const dispose = () => {
    parent.remove(root);
    kit.dispose();
    shGeo.dispose();
    shMat.dispose();
    shTex.dispose();
    sparkGeo.dispose();
    sparkMat.dispose();
  };
  return { root, show, update, visible: () => root.visible && want, theme, dispose };
}
