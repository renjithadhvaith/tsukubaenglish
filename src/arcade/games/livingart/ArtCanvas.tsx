/* 🎨 One living picture: a glsl-studies WebGL2 shader drawn live (4:3).
   - The thumbnail shows at once; the live picture fades in over it when its first frame is ready.
   - Adaptive: if a frame takes too long the drawing size steps down (so slow tablets stay smooth),
     and on very slow devices it stays as the still thumbnail.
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

const SIZES = [640, 480, 360, 256]; // drawing widths (4:3), tried from big to small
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
    try {
      gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    } catch {
      gl = null;
    }
    if (!gl) return undefined;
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
          g.compileShader(o);
          shaders.push(o);
          return g.getShaderParameter(o, g.COMPILE_STATUS) ? o : null;
        };
        const vs = mk(g.VERTEX_SHADER, VERT);
        const fs = mk(g.FRAGMENT_SHADER, src);
        if (!vs || !fs) return;
        prog = g.createProgram()!;
        g.attachShader(prog, vs);
        g.attachShader(prog, fs);
        g.bindAttribLocation(prog, 0, 'aPos');
        g.linkProgram(prog);
        if (!g.getProgramParameter(prog, g.LINK_STATUS)) return;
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

        let level = heavy ? 2 : 1; // heavy pictures start at 360 px wide
        const setSize = () => {
          const w = SIZES[level]!;
          const h = Math.round((w * 3) / 4);
          canvas.width = w;
          canvas.height = h;
          g.viewport(0, 0, w, h);
          g.uniform2f(uRes, w, h);
        };
        setSize();
        const px = new Uint8Array(4);
        const t0 = performance.now() - 1200; // studies are composed for t = 1.2 s
        let frames = 0;
        let slow = 0;
        let last = 0;
        let first = true;
        const frameMs = heavy ? 1000 / 24 : 1000 / 30;
        const draw = (now: number) => {
          const start = performance.now();
          g.uniform1f(uTime, still ? 1.2 : (now - t0) / 1000);
          g.drawArrays(g.TRIANGLES, 0, 3);
          // every 10th frame wait for the GPU and time it (stepping the size down when it is slow)
          if (first || frames % 10 === 0) {
            g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
            const ms = performance.now() - start;
            if (ms > 45) {
              slow++;
              if (slow >= 2 && level < SIZES.length - 1) {
                level++;
                slow = 0;
                setSize();
                g.drawArrays(g.TRIANGLES, 0, 3); // a resized canvas is blank until drawn: draw again at once
              } else if (slow >= 3 && level === SIZES.length - 1) {
                cancelAnimationFrame(raf);
                raf = 0;
                setLive(false); // too slow even when small: keep the still thumbnail
                return;
              }
            } else slow = 0;
          }
          frames++;
          if (first) {
            first = false;
            if (!dead) setLive(true);
          }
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
