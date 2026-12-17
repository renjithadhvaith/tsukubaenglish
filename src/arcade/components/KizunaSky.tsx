/* 🪐 Live Planet Kizuna sky behind the welcome gate (one small WebGL shader, no video download).
   A banded gas giant with a ring and a little moon, twinkling stars and a soft aurora.
   Colours follow the clock and theme (kizunaSkyPalette.ts). Safe by design:
   - no WebGL → renders nothing and the gate keeps its calm CSS orbs
   - reduce motion → one still frame
   - paused while the tab is hidden; GPU context released on unmount
   Noise and gas-giant band ideas adapted from gokayfem/glsl-studies
   (astronomy/05 "Cloud bands on a gas giant", astronomy/03 ring), MIT License,
   Copyright (c) 2026 Gökay Aydoğan. */
import { useEffect, useRef } from 'react';
import { hexToRgb, isDarkTheme, SEASON_CODE, seasonColor, seasonOf, skyPalette, type SkyPalette } from './kizunaSkyPalette';

const VERT = `attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uTop,uBot,uPA,uPB,uRing,uGlow,uStar;
uniform float uStars,uStrength,uDark;
uniform float uSeason; // 0 none, 1 snow, 2 sakura, 3 fireflies, 4 autumn leaves
uniform vec3 uPart;

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec4 corners(vec2 p){
  vec4 h=fract(dot(floor(p),vec2(.1031,.11369))+vec4(0.,.1031,.11369,.21679));
  h=h*(h+33.33);
  return fract(h*h)*2.-1.;
}
float n2(vec2 p){
  vec4 v=corners(p);
  vec2 f=fract(p); f=f*f*(3.-2.*f);
  vec2 a=mix(v.xz,v.yw,f.x);
  return mix(a.x,a.y,f.y);
}
const mat2 R=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=R*p*2.03+11.7;a*=.5;}return s;}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}

// Seasonal particles: three depth layers, one particle per grid cell at most
vec3 seasonal(vec3 col,vec2 p,float t){
  if(uSeason<.5) return col;
  bool snow=uSeason<1.5, sakura=uSeason>1.5&&uSeason<2.5, fly=uSeason>2.5&&uSeason<3.5;
  for(int L=0;L<3;L++){
    float fl=float(L);
    float sc=4.5+fl*3.5;
    float sp=fly?0.:(snow?.055:.075)*(1.15-fl*.22);
    vec2 g=p*sc;
    g.y+=t*sp*sc;
    vec2 id=floor(g);
    float r=h1(id+fl*17.3);
    float keep=snow?.6:(fly?.82:.7);
    if(r<keep) continue;
    vec2 o=vec2(h1(id+1.3),h1(id+2.7))-.5;
    o*=.36;
    if(fly){
      o+=.13*vec2(sin(t*.35*(.6+r)+r*30.),cos(t*.27*(.6+r)+r*12.));
    } else {
      o.x+=(snow?.12:.14)*sin(t*(.45+r*.5)+r*20.);
    }
    vec2 d=fract(g)-.5-o;
    float a=1.-fl*.22;
    if(snow){
      float rad=.045+.045*r;
      float m=smoothstep(rad,rad*.35,length(d));
      col=mix(col,uPart*mix(.84,1.,m),m*.9*a);
    } else if(fly){
      float pulse=.35+.65*pow(.5+.5*sin(t*(1.2+r)+r*50.),3.);
      float gl=exp(-length(d)*mix(26.,16.,uDark))*pulse*smoothstep(.34,.08,length(d));
      col=mix(col,uPart,clamp(gl*a*1.3,0.,1.));
    } else {
      d=rot(t*(r-.5)*2.4+r*9.)*d;
      vec2 e=d*(sakura?vec2(1.,1.75):vec2(1.,1.6));
      float rad=sakura?.07+.03*r:.075+.03*r;
      float m=smoothstep(rad,rad*.6,length(e));
      vec3 leaf=r>.9?vec3(.83,.25,.18):(r>.8?vec3(.93,.72,.25):uPart);
      vec3 pc=sakura?uPart*mix(.9,1.06,d.y/rad*.5+.5):leaf;
      col=mix(col,pc,m*.92*a);
    }
  }
  return col;
}

void main(){
  vec2 fc=gl_FragCoord.xy;
  vec2 uv=fc/uRes;
  float asp=uRes.x/uRes.y;
  vec2 p=(fc-.5*uRes)/uRes.y;
  float t=uTime;
  float wide=smoothstep(.75,1.4,asp);

  // Sky: soft vertical gradient with drifting haze
  float haze=fbm(vec2(p.x*1.4+t*.006,p.y*1.8-t*.004));
  vec3 col=mix(uBot,uTop,smoothstep(.0,1.,uv.y+haze*.12));

  // Stars (twinkle), fewer near the bottom
  vec2 g=p*vec2(46.);
  vec2 id=floor(g);
  float r=h1(id);
  if(r>.972){
    vec2 o=vec2(h1(id+3.1),h1(id+7.7))-.5;
    float d=length(fract(g)-.5-o*.6);
    float tw=.55+.45*sin(t*(1.+r*2.)+r*40.);
    col=mix(col,uStar,uStars*tw*smoothstep(.09,.0,d)*smoothstep(.05,.45,uv.y));
  }

  // Aurora ribbon low on the screen
  float ax=uv.x*3.2;
  float ay=.2+.05*sin(ax+t*.07)+.05*fbm(vec2(ax*.8-t*.03,t*.02));
  float band=exp(-pow((uv.y-ay)*9.,2.));
  float curtain=.5+.5*fbm(vec2(uv.x*9.-t*.05,uv.y*2.+t*.02));
  col=mix(col,uGlow,band*curtain*mix(.22,.32,uDark));

  // Planet placement: top-right corner, partly off screen on phones
  vec2 c=mix(vec2(.5*asp-.01,.4),vec2(.5*asp-.17,.29),wide);
  float pr=mix(.19,.2,wide);
  float tilt=-.38;
  vec2 q=rot(tilt)*(p-c)/pr;
  float d=length(q);
  float aa=2.5/(pr*uRes.y);

  // Ring geometry (ellipse in the tilted frame)
  float fl=.24;
  float rr=length(vec2(q.x,q.y/fl));
  float ringBand=smoothstep(1.32,1.36,rr)*smoothstep(2.15,2.05,rr)*(1.-smoothstep(1.66,1.7,rr)*smoothstep(1.76,1.72,rr)*.7);
  float ringTex=.62+.38*sin(rr*38.+n2(vec2(rr*12.,1.))*3.);
  vec3 ringCol=uRing*(.85+.25*ringTex);
  float ringA=ringBand*ringTex*.62*uStrength;

  // Ring behind the planet
  if(q.y>0.) col=mix(col,ringCol,ringA);

  // Moon orbiting in the ring plane
  float ma=t*.045+1.2;
  vec2 mo=vec2(cos(ma)*1.75,sin(ma)*1.75*fl);
  float mz=sin(ma);
  vec2 mq=(q-mo)/.1;
  float md=length(mq);
  bool moonBehind=mz>0.;
  vec3 L=normalize(vec3(-.55,.45,.7));

  if(moonBehind && md<1.){
    vec3 mn=vec3(mq,sqrt(max(0.,1.-md*md)));
    vec3 mc=mix(uPB,vec3(1.),.35)*(.35+.65*max(dot(mn,L),0.));
    col=mix(col,mc,smoothstep(1.,1.-aa*8.,md)*uStrength);
  }

  // Planet body with flowing cloud bands
  if(d<1.04){
    float z=sqrt(max(0.,1.-d*d));
    vec3 nrm=vec3(q,z);
    float lat=q.y;
    float lon=atan(q.x,max(z,.0001));
    float spin=t*(.016+.01*sin(lat*6.));
    vec2 w=vec2(lon*1.6+spin,lat*5.);
    float warp=fbm(w*1.3+vec2(0.,t*.01));
    float bands=.5+.5*sin(lat*15.+warp*3.2+fbm(w*2.6)*1.4);
    vec3 pc=mix(uPA,uPB,bands);
    // a soft storm eye
    vec2 se=vec2(lon-.35-spin*.3,lat+.32);
    float storm=exp(-dot(se*vec2(3.,7.),se*vec2(3.,7.)));
    pc=mix(pc,mix(uPB,vec3(1.),.4),storm*.55);
    float dif=max(dot(nrm,L),0.);
    pc*=mix(.42,1.05,dif);
    float rim=pow(1.-z,3.);
    pc=mix(pc,uGlow,rim*.55);
    float pa=smoothstep(1.,1.-aa,d)*uStrength;
    col=mix(col,pc,pa);
  }
  // Atmosphere glow around the edge
  col+=uGlow*.16*exp(-max(d-1.,0.)*9.)*step(1.,d)*uStrength;

  // Ring in front of the planet
  if(q.y<=0.) col=mix(col,ringCol,ringA);

  if(!moonBehind && md<1.){
    vec3 mn=vec3(mq,sqrt(max(0.,1.-md*md)));
    vec3 mc=mix(uPB,vec3(1.),.35)*(.35+.65*max(dot(mn,L),0.));
    col=mix(col,mc,smoothstep(1.,1.-aa*8.,md)*uStrength);
  }

  col=seasonal(col,p,t);

  // Tiny dither to stop colour banding on smooth gradients
  col+=(h1(fc+fract(t))-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;

/** Max pixels the shader draws (keeps school tablets smooth). */
const MAX_PIXELS = 650_000;
const FRAME_MS = 1000 / 30;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function KizunaSky({ still = false, onReady }: { still?: boolean; onReady?: (ok: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    let gl: WebGLRenderingContext | null = null;
    // Test DOM (jsdom) has no canvas: skip quietly so the CSS orbs stay
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
      readyRef.current?.(false);
      return undefined;
    }
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power', premultipliedAlpha: false }) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (!gl) {
      readyRef.current?.(false);
      return undefined;
    }
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) {
      readyRef.current?.(false);
      return undefined;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      readyRef.current?.(false);
      return undefined;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl!.getUniformLocation(prog, n);
    const U = {
      res: u('uRes'), time: u('uTime'), top: u('uTop'), bot: u('uBot'), pa: u('uPA'), pb: u('uPB'),
      ring: u('uRing'), glow: u('uGlow'), star: u('uStar'), season: u('uSeason'), part: u('uPart'), stars: u('uStars'), strength: u('uStrength'), dark: u('uDark'),
    };

    let pal: SkyPalette | null = null;
    let dark = false;
    const setPalette = () => {
      dark = isDarkTheme();
      pal = skyPalette(new Date().getHours(), dark);
      const g = gl!;
      g.uniform3fv(U.top, hexToRgb(pal.top));
      g.uniform3fv(U.bot, hexToRgb(pal.bottom));
      g.uniform3fv(U.pa, hexToRgb(pal.planetA));
      g.uniform3fv(U.pb, hexToRgb(pal.planetB));
      g.uniform3fv(U.ring, hexToRgb(pal.ring));
      g.uniform3fv(U.glow, hexToRgb(pal.glow));
      g.uniform3fv(U.star, hexToRgb(pal.star));
      g.uniform1f(U.stars, pal.stars);
      g.uniform1f(U.strength, pal.strength);
      g.uniform1f(U.dark, dark ? 1 : 0);
      const se = seasonOf(new Date().getMonth() + 1);
      g.uniform1f(U.season, SEASON_CODE[se]);
      g.uniform3fv(U.part, hexToRgb(seasonColor(se, dark)));
    };
    setPalette();

    const size = () => {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      let s = Math.min(typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, 1.5);
      if (w * h * s * s > MAX_PIXELS) s = Math.sqrt(MAX_PIXELS / (w * h));
      const cw = Math.round(w * s);
      const ch = Math.round(h * s);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      gl!.viewport(0, 0, cw, ch);
      gl!.uniform2f(U.res, cw, ch);
    };

    // Start the clock mid-way so the first frame already looks composed
    const t0 = performance.now() - 40_000;
    let raf = 0;
    let last = 0;
    let first = true;
    const draw = (now: number) => {
      gl!.uniform1f(U.time, still ? 40 : (now - t0) / 1000);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      if (first) {
        first = false;
        readyRef.current?.(true);
      }
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      draw(now);
    };
    size();
    if (still) draw(performance.now());
    else raf = requestAnimationFrame(loop);

    const onResize = () => {
      size();
      if (still) draw(performance.now());
    };
    const onVis = () => {
      if (still) return;
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };
    const onTheme = () => {
      setPalette();
      if (still) draw(performance.now());
    };
    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      readyRef.current?.(false);
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    canvas.addEventListener('webglcontextlost', lost);
    const mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;
    mq?.addEventListener?.('change', onTheme);
    const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(onTheme) : null;
    mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', lost);
      mq?.removeEventListener?.('change', onTheme);
      mo?.disconnect();
      try {
        gl!.deleteBuffer(buf);
        gl!.deleteProgram(prog);
        gl!.deleteShader(vs);
        gl!.deleteShader(fs);
        gl!.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        /* ignore */
      }
    };
  }, [still]);

  return <canvas ref={ref} className="wg-sky" aria-hidden="true" data-testid="wg-sky" />;
}
