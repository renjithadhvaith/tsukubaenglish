/* 🎨 One living picture: a glsl-studies WebGL2 shader drawn live (4:3).
   - The thumbnail shows at once; the live picture fades in over it when its first frame is ready.
   - Never freezes the browser (17 Dec 2026, Renjith's school PC froze): no live drawing without a real graphics
     chip (failIfMajorPerformanceCaveat + software-renderer check); compiling waits in the background
     (KHR_parallel_shader_compile); a speed test at 256 px decides, and the size only grows while frames stay fast;
     one very slow frame stops the live picture. Otherwise the still picture stays, gently drifting (CSS).
   - Paused while the tab is hidden or `paused`; GPU context released when it closes.
   - No WebGL2 / compile error → the thumbnail stays (still a lovely picture to describe). */
import { useEffect, useRef, useState } from 'react';

const base = () => {
  try {
    return (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';
  } catch {
    return '/';
  }
};
export const shaderUrl = (id: string) => `${base()}livingart/shaders/${id}.glsl`;
export const thumbUrl = (id: string) => `${base()}livingart/thumbs/${id}.webp`;
export const noticesUrl = () => `${base()}livingart/THIRD_PARTY_NOTICES.md`;

const SIZES = [640, 480, 360, 256]; // drawing widths (4:3); it starts at 256 and grows while fast
const PROBE_MAX_MS = 30; // the first small frame must be quicker than this, or the still picture stays
const GROW_MAX_MS = 12; // grow to the next size only while a frame takes less than this
const FRAME_MAX_MS = 40; // a slower frame steps the size down
const HARD_MAX_MS = 120; // one frame this slow stops the live picture at once

/** a software renderer (no real graphics chip, e.g. many school PCs): never draw live there */
export function softwareGpu(gl: WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const r = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    return /swiftshader|llvmpipe|software|basic render|softpipe|mesa offscreen/i.test(r);
  } catch {
    return false;
  }
}

/** wait for the program without freezing the page (KHR_parallel_shader_compile), then read its status */
function linked(gl: WebGL2RenderingContext, prog: WebGLProgram, gone: () => boolean): Promise<boolean> {
  const ext = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
  const ok = () => !!gl.getProgramParameter(prog, gl.LINK_STATUS);
  if (!ext) return Promise.resolve(ok());
  return new Promise(res => {
    const t0 = performance.now();
    const poll = () => {
      if (gone()) return res(false);
      if (gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) return res(ok());
      if (performance.now() - t0 > 20000) return res(false); // still not ready after 20 s: keep the picture
      window.setTimeout(poll, 60);
    };
    poll();
  });
}
const VERT = '#version 300 es\nin vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}';
const cache = new Map<string, Promise<string>>();
function loadSource(id: string): Promise<string> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(shaderUrl(id)).then(r => {
      if (!r.ok) throw new Error('shader ' + r.status);
      return r.text();
    });
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}

export function ArtCanvas({ id, heavy = false, still = false, paused = false, alt }: { id: string; heavy?: boolean; still?: boolean; paused?: boolean; alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    setLive(false);
    const canvas = ref.current;
    if (!canvas || (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent))) return undefined;
    let gl: WebGL2RenderingContext | null = null;
    let force = false; // test hook: localStorage la.forceLive = '1' tries live drawing even on a software renderer
    try { force = localStorage.getItem('la.forceLive') === '1'; } catch { /* ignore */ }
    try {
      gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: !force });
    } catch {
      gl = null;
    }
    if (!gl || (!force && softwareGpu(gl))) {
      try { gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* ignore */ }
      return undefined; // no real graphics chip (common on school PCs): the still picture is safer and looks better
    }
    gl.getExtension('KHR_parallel_shader_compile'); // turn it on before compiling, so compiling never blocks the page
    let dead = false;
    let raf = 0;
    let prog: WebGLProgram | null = null;
    const shaders: WebGLShader[] = [];
    let buf: WebGLBuffer | null = null;

    loadSource(id)
      .then(src => {
        if (dead || !gl) return;
        const g = gl;
        const mk = (type: number, s: string) => {
          const o = g.createShader(type)!;
          g.shaderSource(o, s);
          g.compileShader(o); // with KHR_parallel_shader_compile this does not wait; the status is read after linking
          shaders.push(o);
          return o;
        };
        const vs = mk(g.VERTEX_SHADER, VERT);
        const fs = mk(g.FRAGMENT_SHADER, src);
        prog = g.createProgram()!;
        g.attachShader(prog, vs);
        g.attachShader(prog, fs);
        g.bindAttribLocation(prog, 0, 'aPos');
        g.linkProgram(prog);
        return linked(g, prog, () => dead).then(ok => (ok && !dead ? prog : null));
      })
      .then(p => {
        if (!p || dead || !gl) return;
        const g = gl;
        const prog = p;
        g.useProgram(prog);
        buf = g.createBuffer();
        g.bindBuffer(g.ARRAY_BUFFER, buf);
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
        g.enableVertexAttribArray(0);
        g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        const uRes = g.getUniformLocation(prog, 'uResolution');
        const uTime = g.getUniformLocation(prog, 'uTime');
        const uLoop = g.getUniformLocation(prog, 'uLoop');
        if (uLoop) g.uniform1f(uLoop, 1);

        const px = new Uint8Array(4);
        const t0 = performance.now() - 1200; // studies are composed for t = 1.2 s
        let level = SIZES.length - 1; // start at the smallest size and only grow while frames stay fast
        const setSize = () => {
          const w = SIZES[level]!;
          const h = Math.round((w * 3) / 4);
          canvas.width = w;
          canvas.height = h;
          g.viewport(0, 0, w, h);
          g.uniform2f(uRes, w, h);
        };
        /** draw one frame and wait for it: how many ms it really took */
        const timed = (t: number) => {
          const start = performance.now();
          g.uniform1f(uTime, t);
          g.drawArrays(g.TRIANGLES, 0, 3);
          g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
          return performance.now() - start;
        };
        // 🛑 speed test on a tiny 64×48 picture first (1/16 of the smallest size), so even a very slow chip only
        //    spends a moment here; a slow machine keeps the still picture and is never frozen
        canvas.width = 64;
        canvas.height = 48;
        g.viewport(0, 0, 64, 48);
        g.uniform2f(uRes, 64, 48);
        timed(1.2);
        if (dead) return;
        const tiny = timed(1.25);
        if (tiny * 16 > PROBE_MAX_MS) return;
        setSize();
        let ms = timed(1.25);
        if (ms > PROBE_MAX_MS) return;
        // grow while a frame stays well inside the budget (heavy pictures never above 480)
        const top = heavy ? 1 : 0;
        while (level > top) {
          level--;
          setSize();
          ms = timed(1.3);
          if (ms > GROW_MAX_MS) {
            level++;
            setSize();
            timed(1.3);
            break;
          }
        }
        if (dead) return;
        setLive(true);

        let frames = 0;
        let slow = 0;
        let last = 0;
        const frameMs = heavy ? 1000 / 24 : 1000 / 30;
        const stop = () => {
          cancelAnimationFrame(raf);
          raf = 0;
          setLive(false); // keep the still thumbnail
        };
        const draw = (now: number) => {
          const t = still ? 1.2 : (now - t0) / 1000;
          if (frames++ % 15 !== 0) {
            g.uniform1f(uTime, t);
            g.drawArrays(g.TRIANGLES, 0, 3);
            return;
          }
          const m = timed(t);
          if (m > HARD_MAX_MS) return stop();
          if (m > FRAME_MAX_MS) {
            slow++;
            if (level < SIZES.length - 1) {
              level++;
              setSize();
              timed(t); // a resized canvas is blank until drawn
            } else if (slow >= 2) stop();
          } else slow = 0;
        };
        const loop = (now: number) => {
          raf = requestAnimationFrame(loop);
          if (pausedRef.current || document.hidden || now - last < frameMs) return;
          last = now;
          draw(now);
        };
        if (still) draw(performance.now());
        else raf = requestAnimationFrame(loop);
      })
      .catch(() => {
        /* offline or missing: the thumbnail stays */
      });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      try {
        if (gl) {
          if (buf) gl.deleteBuffer(buf);
          if (prog) gl.deleteProgram(prog);
          shaders.forEach(s => gl!.deleteShader(s));
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
      } catch {
        /* ignore */
      }
    };
  }, [id, heavy, still]);

  return (
    <div className={'la-art' + (live ? ' is-live' : '')} role="img" aria-label={alt}>
      <img className="la-thumb" src={thumbUrl(id)} alt="" draggable={false} />
      <canvas ref={ref} className="la-canvas" aria-hidden="true" />
    </div>
  );
}
