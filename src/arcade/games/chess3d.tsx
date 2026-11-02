// @ts-nocheck -- checked by Learning Hub tests (build + Chromium with three.js); skip strict type rules for this game file
/* ♟️ Checkmate Quest 3D (2026-11): the same mate-in-one puzzles, on a real 3D board.
   Pieces are "turned" like on a lathe (three.js LatheGeometry) and the knight is cut from a flat horse shape,
   all made in code (nothing to download but three.js itself, loaded only inside this game).
   Blender-style camera: drag to orbit, pinch / wheel to zoom, and view buttons (🎬 spin, ⬆️ top, ♙ front, 🔄 turntable).
   The pieces drop in with a bounce, the chosen piece floats and spins, glowing dots show where it can go,
   a knight hops, and on checkmate the black king wobbles and topples while gold confetti bursts.
   If 3D cannot start (old browser), the flat board is used instead (ChessFlat from funzone.tsx). */
import { useEffect, useRef, useState } from 'react';
import { Gate, usePuzzleDeck, ChessFlat, type Hooks, type Q } from './funzone';
import { loadThree, lowEnd } from './ride3d';
import { sfx } from '../lib/sfx';
import { say } from '../lib/speech';

const FILES = 'abcdefgh';
const sqXZ = (s: string) => ({ x: FILES.indexOf(s[0]) - 3.5, z: 3.5 - (+s[1] - 1) });
const sqName = (f: number, r: number) => FILES[f] + (r + 1);
const isW = (p: string) => !!p && p === p.toUpperCase();

/** where a white piece can go (simple rules, enough to show the glowing dots) */
export function chessTargets(pos: Record<string, string>, from: string): string[] {
  const p = pos[from]; if (!p || !isW(p)) return [];
  const f0 = FILES.indexOf(from[0]), r0 = +from[1] - 1; const out: string[] = [];
  const ok = (f: number, r: number) => f >= 0 && f < 8 && r >= 0 && r < 8;
  const add = (f: number, r: number) => { if (!ok(f, r)) return false; const q = pos[sqName(f, r)]; if (!q) { out.push(sqName(f, r)); return true; } if (!isW(q)) out.push(sqName(f, r)); return false; };
  const ray = (dirs: number[][]) => dirs.forEach(([df, dr]) => { let f = f0 + df, r = r0 + dr; while (add(f, r)) { f += df; r += dr; } });
  const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const t = p.toUpperCase();
  if (t === 'R') ray(ORTH); else if (t === 'B') ray(DIAG); else if (t === 'Q') ray([...ORTH, ...DIAG]);
  else if (t === 'K') [...ORTH, ...DIAG].forEach(([df, dr]) => add(f0 + df, r0 + dr));
  else if (t === 'N') [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(([df, dr]) => add(f0 + df, r0 + dr));
  else if (t === 'P') { if (ok(f0, r0 + 1) && !pos[sqName(f0, r0 + 1)]) { out.push(sqName(f0, r0 + 1)); if (r0 === 1 && !pos[sqName(f0, r0 + 2)]) out.push(sqName(f0, r0 + 2)); }
    [-1, 1].forEach(df => { const s = ok(f0 + df, r0 + 1) && sqName(f0 + df, r0 + 1); if (s && pos[s] && !isW(pos[s])) out.push(s); }); }
  return out;
}

/* ---------- the pieces, turned on a lathe ---------- */
function makeGeos(T: any, low: boolean) {
  const seg = low ? 14 : 28; const L = (pts: number[][]) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg);
  const base = [[0, 0], [0.36, 0], [0.37, 0.05], [0.33, 0.09], [0.27, 0.12]];
  const G: Record<string, any[]> = {};
  G.P = [L([...base, [0.2, 0.17], [0.14, 0.36], [0.2, 0.4], [0.2, 0.43], [0.1, 0.46], [0, 0.46]]), ['s', 0.15, 0, 0.6, 0]];
  G.R = [L([...base, [0.24, 0.18], [0.21, 0.55], [0.28, 0.6], [0.28, 0.82], [0.2, 0.82], [0.2, 0.76], [0, 0.76]]), ['crown', 0.28, 0.79]];
  G.B = [L([...base, [0.2, 0.18], [0.12, 0.5], [0.2, 0.55], [0.2, 0.58], [0.1, 0.6], [0, 0.6]]), ['e', 0.15, 0.22, 0.8], ['s', 0.05, 0, 1.03, 0]];
  G.Q = [L([...base, [0.24, 0.18], [0.13, 0.62], [0.22, 0.68], [0.22, 0.71], [0.12, 0.74], [0.2, 0.92], [0.12, 0.92], [0, 0.88]]), ['balls', 0.19, 0.93], ['s', 0.07, 0, 1.0, 0]];
  G.K = [L([...base, [0.25, 0.18], [0.14, 0.66], [0.23, 0.72], [0.23, 0.75], [0.13, 0.78], [0.19, 0.96], [0, 0.98]]), ['cross', 1.1]];
  G.N = [L([...base, [0.24, 0.17], [0.22, 0.24], [0, 0.24]]), ['horse']];
  return G;
}
function horseGeo(T: any) {
  const s = new T.Shape();
  const P = [[-0.2, 0], [0.22, 0], [0.18, 0.18], [0.24, 0.36], [0.3, 0.56], [0.34, 0.74], [0.26, 0.86], [0.12, 0.92], [0.04, 0.98], [0.0, 0.88], [-0.06, 0.82], [-0.2, 0.74], [-0.34, 0.6], [-0.36, 0.5], [-0.26, 0.44], [-0.1, 0.5], [-0.12, 0.38], [-0.22, 0.22]];
  s.moveTo(P[0][0], P[0][1]); P.slice(1).forEach(([x, y]) => s.lineTo(x, y)); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -0.1); return g;
}
function buildPiece(T: any, G: any, cache: any, code: string, mat: any, eye: any) {
  const t = code.toUpperCase(); const g = new T.Group(); const parts = G[t];
  const add = (geo: any, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  add(parts[0]);
  parts.slice(1).forEach((e: any) => {
    if (e[0] === 's') add(cache.sphere, e[2], e[3], e[4], e[1], e[1], e[1]);
    else if (e[0] === 'e') add(cache.sphere, 0, e[3], 0, e[1], e[2], e[1]);
    else if (e[0] === 'crown') for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; add(cache.box, Math.cos(a) * 0.2, e[2] + 0.06, Math.sin(a) * 0.2, 0.13, 0.12, 0.13).rotation.y = -a; }
    else if (e[0] === 'balls') for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; add(cache.sphere, Math.cos(a) * e[1], e[2], Math.sin(a) * e[1], 0.045, 0.045, 0.045); }
    else if (e[0] === 'cross') { add(cache.box, 0, e[1], 0, 0.07, 0.26, 0.07); add(cache.box, 0, e[1] + 0.03, 0, 0.2, 0.07, 0.07); }
    else if (e[0] === 'horse') { const h = add(cache.horse, 0, 0.2, 0, 0.95, 0.95, 0.95); h.rotation.y = isW(code) ? -Math.PI / 2 : Math.PI / 2;
      [-1, 1].forEach(k => { const ey = new T.Mesh(cache.sphere, eye); ey.scale.setScalar(0.035); ey.position.set(isW(code) ? -0.15 : 0.15, 0.95, k * 0.12); g.add(ey); }); }
  });
  g.userData.code = code; return g;
}

/* ===================================================================== */
export function Chess3D({ hooks }: { hooks: Hooks }) {
  const [mode, setMode] = useState<'load' | '3d' | 'flat'>('load');
  const [lvl, setLvl] = useState(0); const [q, setQ] = useState<Q | null>(() => hooks.ask());
  const [sel, setSel] = useState<string | null>(null); const [msg, setMsg] = useState(''); const [score, setScore] = useState(0); const [tries, setTries] = useState(0);
  const [stats, setStats] = useState({ c: 0, a: 0 }); const [view, setView] = useState('front'); const [auto, setAuto] = useState(false); const [win, setWin] = useState(0);
  const host = useRef<HTMLDivElement>(null); const E = useRef<any>(null); const pos = useRef<Record<string, string>>({});
  const pick = usePuzzleDeck(); const P = pick(lvl);
  /* start three.js once */
  useEffect(() => {
    let alive = true;
    loadThree().then(T => { if (!alive || !host.current) return; try { E.current = engine(T, host.current); setMode('3d'); } catch (e) { console.warn('chess 3D failed', e); setMode('flat'); } })
      .catch(() => alive && setMode('flat'));
    return () => { alive = false; if (E.current) { E.current.dispose(); E.current = null; } };
  }, []);
  /* a new puzzle: pieces drop in, camera does a turntable spin */
  useEffect(() => { pos.current = { ...P.pos }; setSel(null); setTries(0); setMsg(''); if (mode === '3d' && E.current) { E.current.setPuzzle(pos.current, true); } }, [lvl, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (E.current) E.current.setAuto(auto); }, [auto]);
  useEffect(() => { if (mode === '3d' && E.current) E.current.onTap = (s: string) => tapRef.current(s); });
  const tapRef = useRef((s: string) => {});
  tapRef.current = (s: string) => {
    if (q || msg.startsWith('✅')) return; const e = E.current;
    if (sel && sel !== s) {
      const tg = chessTargets(pos.current, sel);
      if (!tg.includes(s)) { if (pos.current[s] && isW(pos.current[s])) { setSel(s); e.select(s, chessTargets(pos.current, s)); sfx.tick(); } else { e.flash(s, false); sfx.bad(); } return; }
      const mv = sel + s; const from = sel; setSel(null); e.select(null, []);
      if (P.sol.includes(mv)) {
        const pts = tries === 0 ? 200 : 100; setScore(x => x + pts); setMsg(`✅ Checkmate! +${pts}`);
        e.move(from, s, true).then(() => { const kSq = Object.keys(pos.current).find(k => pos.current[k] === 'k'); if (kSq) e.topple(kSq); sfx.win(); say('Checkmate!'); setWin(w => w + 1); });
        const np = { ...pos.current }; np[s] = np[from]; delete np[from]; pos.current = np;
        setTimeout(() => { setLvl(l => l + 1); setQ(hooks.ask()); }, 2600);
      } else {
        e.move(from, s, false).then(() => e.flash(s, false)); sfx.bad();
        setTries(t => t + 1); setMsg(tries >= 1 ? `💡 Hint: ${P.hint}` : '❌ Not checkmate. Try again!');
      }
      return;
    }
    if (pos.current[s] && isW(pos.current[s])) { setSel(s); e.select(s, chessTargets(pos.current, s)); sfx.tick(); }
  };
  const gateDone = (ok: boolean) => { hooks.record(q.word, ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 })); if (ok) { setQ(null); if (E.current) E.current.intro(); } else setQ(hooks.ask()); };
  const goView = (v: string) => { setView(v); setAuto(false); if (E.current) E.current.view(v); };
  if (mode === 'flat') return <ChessFlat hooks={hooks} />;
  return (
    <div className="fz-game c3-game">
      <style>{CSS}</style>
      <div className="fz-hud"><span>Puzzle {lvl + 1}</span><span key={'s' + score} className="c3-pop">⭐ {score}</span><span>White to move: mate in 1 <span lang="ja">（白番・1手詰め）</span></span></div>
      <p className="u-center c3-name"><b>{P.name}</b> · tap a white piece, then a glowing dot. <span className="u-small">Drag to turn the board.</span> <span lang="ja" className="u-small"><br />白いコマをタップ→光る点をタップ。ドラッグでボードを回せるよ。</span></p>
      <div className="c3-stage" ref={host}>
        {mode === 'load' && <div className="c3-load">♟️ Setting up the board…</div>}
        {win > 0 && msg.startsWith('✅') && <div className="c3-banner" key={win}><span>Checkmate!</span></div>}
        <div className="c3-views" role="toolbar" aria-label="Camera">
          <button className={'c3-v' + (view === 'front' ? ' on' : '')} onClick={() => goView('front')} title="Player view">♙</button>
          <button className={'c3-v' + (view === 'top' ? ' on' : '')} onClick={() => goView('top')} title="Top view">⬆️</button>
          <button className={'c3-v' + (view === 'side' ? ' on' : '')} onClick={() => goView('side')} title="Side view">👁️</button>
          <button className={'c3-v' + (auto ? ' on' : '')} onClick={() => setAuto(a => !a)} title="Turntable">🔄</button>
        </div>
      </div>
      {msg && <p className="fz-msg">{msg}</p>}
      <div className="u-row"><button className="u-btn" onClick={() => E.current && E.current.intro()}>🎬 Spin</button><button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button></div>
      {q && <Gate q={q} title={`♟️ Answer to unlock puzzle ${lvl + 1}!`} ja={`問題に答えるとパズル${lvl + 1}が開くよ！`} onDone={gateDone} />}
    </div>
  );
}

/* ===================================================================== the 3D engine */
function engine(T: any, host: HTMLElement) {
  const low = lowEnd();
  const renderer = new T.WebGLRenderer({ antialias: !low, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.75)); renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = !low; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement); renderer.domElement.className = 'c3-canvas';
  const scene = new T.Scene(); const cam = new T.PerspectiveCamera(42, 1, 0.1, 100);
  scene.add(new T.HemisphereLight(0xfff4e0, 0x5a4a6a, 1.1));
  const sun = new T.DirectionalLight(0xffffff, 2.1); sun.position.set(-5, 10, 6); sun.castShadow = !low; sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sun.shadow.bias = -0.0005; scene.add(sun);
  const rim = new T.DirectionalLight(0x9ad7ff, 0.8); rim.position.set(6, 4, -6); scene.add(rim);
  const disposables: any[] = []; const keep = (o: any) => { disposables.push(o); return o; };
  /* board: 64 squares, a wooden frame with letters, a soft round table */
  const light = keep(new T.MeshStandardMaterial({ color: 0xF0DDBB, roughness: 0.55 })), dark = keep(new T.MeshStandardMaterial({ color: 0xA8744A, roughness: 0.5 }));
  const sqG = keep(new T.BoxGeometry(1, 0.16, 1));
  for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) { const m = new T.Mesh(sqG, (f + r) % 2 ? light : dark); m.position.set(f - 3.5, -0.08, 3.5 - r); m.receiveShadow = true; scene.add(m); }
  const frameM = keep(new T.MeshStandardMaterial({ color: 0x5E3A22, roughness: 0.45 }));
  [[0, 4.3, 9.2, 0.6], [0, -4.3, 9.2, 0.6], [4.3, 0, 0.6, 8], [-4.3, 0, 0.6, 8]].forEach(([x, z, w, d]) => { const m = new T.Mesh(keep(new T.BoxGeometry(w, 0.3, d)), frameM); m.position.set(x, -0.12, z); m.receiveShadow = true; m.castShadow = true; scene.add(m); });
  const label = (txt: string, x: number, z: number) => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d')!; k.fillStyle = '#F6E7C8'; k.font = 'bold 44px system-ui, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(txt, 32, 34);
    const tex = keep(new T.CanvasTexture(c)); tex.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(keep(new T.PlaneGeometry(0.42, 0.42)), keep(new T.MeshBasicMaterial({ map: tex, transparent: true }))); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, z); scene.add(m); };
  for (let i = 0; i < 8; i++) { label(FILES[i], i - 3.5, 4.3); label(String(i + 1), -4.3, 3.5 - i); }
  const table = new T.Mesh(keep(new T.CylinderGeometry(9, 9.4, 0.4, 48)), keep(new T.MeshStandardMaterial({ color: 0x3C6E8F, roughness: 0.9 }))); table.position.y = -0.48; table.receiveShadow = true; scene.add(table);
  /* glow helpers */
  const ringG = keep(new T.RingGeometry(0.3, 0.42, 32)), dotG = keep(new T.CircleGeometry(0.16, 24)), selG = keep(new T.RingGeometry(0.4, 0.5, 4, 1));
  const dotM = keep(new T.MeshBasicMaterial({ color: 0x4DFFB4, transparent: true, opacity: 0.85, depthWrite: false }));
  const capM = keep(new T.MeshBasicMaterial({ color: 0xFF5D73, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }));
  const selM = keep(new T.MeshBasicMaterial({ color: 0xFFD84D, transparent: true, opacity: 0.95, depthWrite: false }));
  const flashM = keep(new T.MeshBasicMaterial({ color: 0xFF3B3B, transparent: true, opacity: 0, depthWrite: false }));
  const marks = new T.Group(); scene.add(marks);
  const selMark = new T.Mesh(selG, selM); selMark.rotation.x = -Math.PI / 2; selMark.rotation.z = Math.PI / 4; selMark.visible = false; scene.add(selMark);
  const flash = new T.Mesh(keep(new T.PlaneGeometry(1, 1)), flashM); flash.rotation.x = -Math.PI / 2; flash.position.y = 0.02; scene.add(flash);
  /* pieces */
  const G = makeGeos(T, low); Object.values(G).forEach((a: any) => keep(a[0]));
  const cache = { sphere: keep(new T.SphereGeometry(1, low ? 12 : 20, low ? 10 : 16)), box: keep(new T.BoxGeometry(1, 1, 1)), horse: keep(horseGeo(T)) };
  const whiteM = keep(new T.MeshStandardMaterial({ color: 0xF5EEDF, roughness: 0.38, metalness: 0.02 })), blackM = keep(new T.MeshStandardMaterial({ color: 0x2C3142, roughness: 0.3, metalness: 0.1 }));
  const eyeW = keep(new T.MeshBasicMaterial({ color: 0x1F2547 })), eyeB = keep(new T.MeshBasicMaterial({ color: 0xFFE27A }));
  let pieces: Record<string, any> = {};
  /* confetti */
  const confG = keep(new T.PlaneGeometry(0.12, 0.07)); let conf: any[] = [];
  /* camera: Blender-style orbit around the board */
  const orb = { th: 0, ph: 0.95, rad: 11.5, tth: 0, tph: 0.95, trad: 11.5, fit: 11.5 }; let autoRot = false;
  /* v27: how far back the camera must stand so ALL 8 columns are visible. On a tall, narrow phone screen (Pixel) the board is
     width-limited, so the distance depends on the screen shape. Every camera move below keeps at least this distance. */
  const fitRad = (ph: number) => { const t = Math.tan(cam.fov * Math.PI / 360) * Math.max(0.3, cam.aspect); return Math.max(11.5, Math.min(34, 4.5 / t + 4 * Math.sin(Math.min(ph, 1.3)))); };
  const VIEWS: Record<string, number[]> = { front: [0, 0.95, 11.5], top: [0, 0.02, 12.5], side: [Math.PI / 2.2, 1.05, 11.5] };
  const tweens: any[] = []; const tween = (dur: number, fn: (k: number) => void) => new Promise<void>(res => tweens.push({ t0: performance.now(), dur, fn, res }));
  const ease = (k: number) => 1 - Math.pow(1 - k, 3); const back = (k: number) => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  let selPiece: any = null; let alive = true; let raf = 0; const api: any = {};
  let firstFit = false;
  const resize = () => { const w = host.clientWidth || 600, h = host.clientHeight || 420; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const was = orb.fit; orb.fit = fitRad(0.95); if (orb.trad < orb.fit || Math.abs(orb.trad - was) < 0.05) orb.trad = orb.fit; if (!firstFit) { firstFit = true; orb.rad = orb.trad; } };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null; if (ro) ro.observe(host); else window.addEventListener('resize', resize);
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame); if (!alive || document.hidden) return;
    for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; const k = Math.min(1, (now - tw.t0) / tw.dur); tw.fn(k); if (k >= 1) { tweens.splice(i, 1); tw.res(); } }
    if (autoRot) orb.tth += 0.004;
    orb.th += (orb.tth - orb.th) * 0.12; orb.ph += (orb.tph - orb.ph) * 0.12; orb.rad += (orb.trad - orb.rad) * 0.12;
    cam.position.set(Math.sin(orb.th) * Math.sin(orb.ph) * orb.rad, Math.cos(orb.ph) * orb.rad + 0.6, Math.cos(orb.th) * Math.sin(orb.ph) * orb.rad); cam.lookAt(0, 0.3, 0);
    if (selPiece) { selPiece.rotation.y += 0.03; selPiece.position.y = 0.45 + Math.sin(now / 260) * 0.08; selMark.material.opacity = 0.7 + Math.sin(now / 180) * 0.25; }
    marks.children.forEach((m: any, i: number) => { const s = 1 + Math.sin(now / 220 + i) * 0.12; m.scale.set(s, s, s); });
    if (flashM.opacity > 0) flashM.opacity = Math.max(0, flashM.opacity - 0.03);
    for (let i = conf.length - 1; i >= 0; i--) { const c = conf[i]; c.v.y -= 0.012; c.m.position.add(c.v); c.m.rotation.x += c.r.x; c.m.rotation.y += c.r.y; c.v.multiplyScalar(0.985); if (c.m.position.y < -0.3) { scene.remove(c.m); c.m.material.dispose(); conf.splice(i, 1); } }
    renderer.render(scene, cam);
  };
  /* pointer: drag = orbit, pinch / wheel = zoom, tap = pick a square */
  const ray = new T.Raycaster(); const ndc = new T.Vector2(); const plane = new T.Plane(new T.Vector3(0, 1, 0), 0); const hit = new T.Vector3();
  const pts = new Map<number, { x: number; y: number }>(); let downAt: any = null; let moved = 0; let pinch0 = 0;
  const el = renderer.domElement; el.style.touchAction = 'none';
  const pick = (cx: number, cy: number) => {
    const r = el.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
    const objs: any[] = []; Object.values(pieces).forEach((g: any) => g.traverse((o: any) => o.isMesh && objs.push(o)));
    const h = ray.intersectObjects(objs, false)[0]; if (h) { let o = h.object; while (o && !o.userData.sq) o = o.parent; if (o) return o.userData.sq; }
    if (ray.ray.intersectPlane(plane, hit)) { const f = Math.round(hit.x + 3.5), rr = Math.round(3.5 - hit.z); if (f >= 0 && f < 8 && rr >= 0 && rr < 8) return sqName(f, rr); }
    return null;
  };
  el.addEventListener('pointerdown', (e: any) => { el.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { downAt = { x: e.clientX, y: e.clientY }; moved = 0; } else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); } });
  el.addEventListener('pointermove', (e: any) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { orb.tth -= dx * 0.009; orb.tph = Math.max(0.02, Math.min(1.42, orb.tph - dy * 0.007)); autoRot = false; } }
    else if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) orb.trad = Math.max(7, Math.min(Math.max(22, orb.fit + 6), orb.trad * pinch0 / d)); pinch0 = d; moved = 99; } });
  const up = (e: any) => { const had = pts.has(e.pointerId); pts.delete(e.pointerId); if (had && pts.size === 0 && moved <= 6 && downAt) { const s = pick(e.clientX, e.clientY); if (s && api.onTap) api.onTap(s); } if (pts.size === 0) downAt = null; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', (e: any) => { pts.delete(e.pointerId); });
  el.addEventListener('wheel', (e: any) => { e.preventDefault(); orb.trad = Math.max(7, Math.min(Math.max(22, orb.fit + 6), orb.trad * (e.deltaY > 0 ? 1.08 : 0.92))); }, { passive: false });

  Object.assign(api, {
    setPuzzle(pos: Record<string, string>, drop = true) {
      Object.values(pieces).forEach((g: any) => scene.remove(g)); pieces = {}; selPiece = null; selMark.visible = false; marks.clear();
      /* v29: puzzles with many pieces (full armies, 32) must not drop in for 3 s from the sky: the stagger and the height shrink when there are more than ~10 pieces */
      const nP = Object.keys(pos).length; const stepMs = Math.min(90, 1100 / Math.max(1, nP)); const stepH = Math.min(0.4, 4 / Math.max(1, nP));
      Object.keys(pos).forEach((s, i) => { const code = pos[s]; const g = buildPiece(T, G, cache, code, isW(code) ? whiteM : blackM, isW(code) ? eyeW : eyeB); const { x, z } = sqXZ(s); g.position.set(x, drop ? 6 + i * stepH : 0, z); g.userData.sq = s; scene.add(g); pieces[s] = g;
        if (drop) { const t0 = i * stepMs; tween(700 + t0, k => { const kk = Math.max(0, (k * (700 + t0) - t0) / 700); g.position.y = (6 + i * stepH) * (1 - back(Math.min(1, kk))) ; }); } });
      if (drop) api.intro();
    },
    intro() { const th0 = orb.tth; const end = Math.round(th0 / (Math.PI * 2)) * Math.PI * 2 + Math.PI * 2; orb.tph = 0.95; orb.trad = Math.max(orb.fit, Math.min(orb.trad, orb.fit + 1.5)); autoRot = false; tween(2400, k => { orb.tth = th0 + (end - th0) * ease(k); orb.th = orb.tth; }); },
    view(v: string) { const [th, ph, rad] = VIEWS[v] || VIEWS.front; const base = Math.round(orb.tth / (Math.PI * 2)) * Math.PI * 2; orb.tth = base + th; orb.tph = ph; orb.trad = Math.max(rad, orb.fit); autoRot = false; },
    setAuto(a: boolean) { autoRot = a; },
    select(s: string | null, targets: string[]) {
      if (selPiece) { const p = selPiece; tween(220, k => { p.position.y = p.position.y * (1 - k); }); p.rotation.y = 0; }
      selPiece = s ? pieces[s] : null; marks.clear();
      if (s) { const { x, z } = sqXZ(s); selMark.position.set(x, 0.02, z); selMark.visible = true;
        targets.forEach(t => { const { x: tx, z: tz } = sqXZ(t); const cap = !!pieces[t]; const m = new T.Mesh(cap ? ringG : dotG, cap ? capM : dotM); m.rotation.x = -Math.PI / 2; m.position.set(tx, 0.03, tz); marks.add(m); }); }
      else selMark.visible = false;
    },
    flash(s: string) { const { x, z } = sqXZ(s); flash.position.set(x, 0.02, z); flashM.opacity = 0.7; },
    async move(from: string, to: string, keepIt: boolean) {
      const g = pieces[from]; if (!g) return; selPiece = null; g.rotation.y = 0; const a = sqXZ(from), b = sqXZ(to); const victim = pieces[to]; const knight = g.userData.code.toUpperCase() === 'N';
      const y0 = g.position.y; const hop = knight ? 2.2 : 0.9 + Math.hypot(a.x - b.x, a.z - b.z) * 0.12;
      await tween(knight ? 650 : 520, k => { const e = ease(k); g.position.x = a.x + (b.x - a.x) * e; g.position.z = a.z + (b.z - a.z) * e; g.position.y = y0 * (1 - k) + Math.sin(Math.PI * k) * hop; if (knight) g.rotation.y = k * Math.PI * 2; });
      if (victim && keepIt) { const vx = (b.x - a.x) || 1; tween(900, k => { victim.position.x = b.x + vx * k * 3; victim.position.y = Math.sin(Math.PI * k) * 2.5 - k * 0.6; victim.rotation.z = k * 8; victim.rotation.x = k * 5; }).then(() => scene.remove(victim)); }
      if (keepIt) { delete pieces[from]; pieces[to] = g; g.userData.sq = to; sfx.pop(); }
      else { await new Promise(r => setTimeout(r, 160)); await tween(420, k => { const e = ease(k); g.position.x = b.x + (a.x - b.x) * e; g.position.z = b.z + (a.z - b.z) * e; g.position.y = Math.sin(Math.PI * k) * 0.6; }); g.position.y = 0; }
    },
    topple(kSq: string) {
      const g = pieces[kSq]; if (!g) return; const { x, z } = sqXZ(kSq);
      orb.trad = Math.max(10, orb.fit - 1); orb.tph = 0.85;
      tween(500, k => { g.rotation.z = Math.sin(k * Math.PI * 4) * 0.18 * (1 - k); }).then(() => tween(650, k => { const e = k * k; g.rotation.z = e * 1.5; g.position.x = x + e * 0.45; g.position.y = Math.sin(e * 1.5) * 0.18; }).then(() => { sfx.boom && sfx.boom(); burst(x, z); }));
    },
    dispose() { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      scene.traverse((o: any) => { if (o.material && !disposables.includes(o.material) && o.material.dispose) o.material.dispose(); }); disposables.forEach(d => d.dispose && d.dispose()); renderer.dispose(); try { renderer.forceContextLoss(); } catch { /* ignore */ } el.remove(); },
    onTap: null as any,
  });
  function burst(x: number, z: number) {
    const cols = [0xFFD34D, 0xFF5D73, 0x4DFFB4, 0x7C5CFF, 0x5CC8FF, 0xFFFFFF]; const n = low ? 60 : 140;
    for (let i = 0; i < n; i++) { const m = new T.Mesh(confG, new T.MeshBasicMaterial({ color: cols[i % cols.length], side: T.DoubleSide })); m.position.set(x, 1.2, z); const a = Math.random() * Math.PI * 2, s = 0.06 + Math.random() * 0.12;
      conf.push({ m, v: new T.Vector3(Math.cos(a) * s, 0.16 + Math.random() * 0.18, Math.sin(a) * s), r: { x: (Math.random() - 0.5) * 0.4, y: (Math.random() - 0.5) * 0.4 } }); scene.add(m); }
  }
  resize(); raf = requestAnimationFrame(frame);
  (host as any).__c3 = api; // lets the browser test drive the board
  return api;
}

const CSS = `
.c3-game .c3-name{ margin:.2rem 0!important; }
.c3-game .c3-stage{ position:relative; width:min(100%, 900px); height:clamp(300px, min(62vh, 112vw), 640px); margin:.3rem auto; border-radius:24px; overflow:hidden;
  background:radial-gradient(120% 90% at 50% 0%, #5E8FD6 0%, #2B3F7A 55%, #1A2350 100%); border:4px solid var(--u-line); box-shadow:0 7px 0 var(--u-shade), inset 0 0 60px rgba(0,0,0,.35); }
.c3-game .c3-canvas{ display:block; width:100%; height:100%; cursor:grab; }
.c3-game .c3-canvas:active{ cursor:grabbing; }
.c3-game .c3-load{ position:absolute; inset:0; display:grid; place-items:center; color:#fff; font-weight:800; font-size:1.2rem; }
.c3-game .c3-views{ position:absolute; right:.6rem; top:.6rem; display:flex; flex-direction:column; gap:.35rem; }
.c3-game .c3-v{ all:unset; cursor:pointer; width:2.6rem; height:2.6rem; display:grid; place-items:center; font-size:1.25rem; border-radius:14px; background:rgba(255,255,255,.18); color:#fff;
  border:2px solid rgba(255,255,255,.45); -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); transition:transform 200ms cubic-bezier(.34,1.36,.64,1), background 150ms; }
.c3-game .c3-v:hover{ transform:scale(1.08); } .c3-game .c3-v:active{ transform:scale(.94); }
.c3-game .c3-v.on{ background:#FFD84D; color:#1F2547; border-color:#fff; }
.c3-game .c3-v:focus-visible{ outline:3px solid #fff; outline-offset:2px; }
.c3-game .c3-banner{ position:absolute; inset:0; display:grid; place-items:center; pointer-events:none; z-index:2; }
.c3-game .c3-banner span{ font:900 clamp(2rem,7vw,4rem)/1 var(--u-display,"Fredoka",system-ui); color:#FFD84D; -webkit-text-stroke:3px #1F2547; paint-order:stroke fill;
  text-shadow:0 6px 0 #1F2547; animation:c3Ban 2.2s cubic-bezier(.34,1.36,.64,1) both; animation-delay:1.1s; }
@keyframes c3Ban{ 0%{ transform:scale(.2) rotate(-12deg); opacity:0; } 20%{ transform:scale(1.1) rotate(3deg); opacity:1; } 30%{ transform:scale(1) rotate(0); } 85%{ opacity:1; } 100%{ opacity:0; transform:translateY(-20px); } }
.c3-game .c3-pop{ animation:c3Pop 500ms cubic-bezier(.34,1.36,.64,1); } @keyframes c3Pop{ 50%{ transform:scale(1.15); } }
@media (prefers-reduced-motion:reduce){ .c3-game .c3-banner span, .c3-game .c3-pop{ animation:none; } }
`;
