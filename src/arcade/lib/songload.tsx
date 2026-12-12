/* 🎵 Song loading for the sung karaoke games (Y Groove, Dub Phonics, Riddim Drum).
   The whole song is downloaded BEFORE it can play, so it never stalls or crackles half-way through a class sing-along.
   The finished download is kept (as a blob URL) for the rest of the visit, so going back to a song is instant. */
import { useEffect, useState } from 'react';

type Job = { pct: number; url: string | null; failed: boolean; done: Promise<string>; subs: Set<() => void> };
const jobs = new Map<string, Job>();

/** start (or reuse) the full download of a song; onProgress gets 0..1 (or -1 when the size is unknown) */
export function loadSong(src: string): Job {
  const old = jobs.get(src);
  if (old && !old.failed) return old;
  const job: Job = { pct: 0, url: null, failed: false, done: null as any, subs: new Set() };
  const ping = () => job.subs.forEach(f => f());
  job.done = (async () => {
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const total = +(res.headers.get('content-length') || 0);
      let blob: Blob;
      if (res.body && total > 0) {
        const reader = res.body.getReader(), parts: BlobPart[] = []; let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          parts.push(value); got += value.length; job.pct = Math.min(.99, got / total); ping();
        }
        blob = new Blob(parts, { type: res.headers.get('content-type') || 'audio/mpeg' });
      } else { job.pct = -1; ping(); blob = await res.blob(); }
      job.url = URL.createObjectURL(blob); job.pct = 1; ping();
      return job.url;
    } catch (e) { job.failed = true; ping(); throw e; }
  })();
  job.done.catch(() => {});
  jobs.set(src, job);
  return job;
}

/** React: { url (null until the whole song is here), pct 0..1 (-1 = unknown size), failed, retry } */
export function useSong(src: string) {
  const [, force] = useState(0), [n, setN] = useState(0);
  const job = loadSong(src);
  useEffect(() => { const f = () => force(x => x + 1); job.subs.add(f); f(); return () => { job.subs.delete(f); }; }, [src, n]);
  return { url: job.url, pct: job.pct, failed: job.failed, retry: () => { jobs.delete(src); setN(x => x + 1); } };
}

const LINES = ['Tuning the guitars…', 'Warming up the drums…', 'The band is getting ready…', 'Finding the beat…', 'Almost ready to sing!'];
/** the cute "getting ready" screen that covers the karaoke stage until the song is fully here */
export function SongLoading({ pct, failed, retry, icon = '🎵' }: { pct: number; failed: boolean; retry: () => void; icon?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI(x => (x + 1) % LINES.length), 1600); return () => clearInterval(id); }, []);
  return (
    <div className="sl-wrap" role="status" aria-live="polite">
      {failed ? (<>
        <div className="sl-icon">😢</div>
        <b className="sl-msg">The song couldn’t load.</b>
        <button className="sl-retry" onClick={retry}>🔁 Try again</button>
      </>) : (<>
        <div className="sl-band"><span className="sl-icon">{icon}</span>{['♪', '♫', '♪'].map((x, k) => <span key={k} className="sl-note" style={{ animationDelay: k * .35 + 's' }}>{x}</span>)}</div>
        <b className="sl-msg">{LINES[i]}</b>
        <div className="sl-bar"><i style={pct >= 0 ? { width: Math.round(pct * 100) + '%' } : undefined} className={pct < 0 ? 'is-any' : ''} /></div>
        {pct >= 0 && <span className="sl-pct">{Math.round(pct * 100)}%</span>}
      </>)}
      <style>{SL_CSS}</style>
    </div>
  );
}
const SL_CSS = `
.sl-wrap{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:linear-gradient(160deg,#1b2a3a,#2b4460);color:#fff;border-radius:inherit;text-align:center;padding:16px}
.sl-band{position:relative;height:110px;display:flex;align-items:flex-end;justify-content:center}
.sl-icon{font-size:72px;display:inline-block;animation:slBounce .55s ease-in-out infinite alternate}
.sl-note{position:relative;top:-40px;font-size:30px;margin:0 4px;opacity:0;animation:slFloat 1.4s ease-in infinite}
.sl-msg{font-size:clamp(18px,2.6vw,26px)}
.sl-bar{width:min(360px,70%);height:16px;border-radius:999px;background:rgba(255,255,255,.2);overflow:hidden}
.sl-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#2a9d8f,#e9a23b,#e63946);transition:width .2s}
.sl-bar i.is-any{width:40%;animation:slSlide 1.1s ease-in-out infinite alternate}
.sl-pct{font-weight:900;font-size:18px;font-variant-numeric:tabular-nums}
.sl-retry{padding:12px 24px;border:none;border-radius:999px;font:inherit;font-weight:900;font-size:18px;background:#fff;color:#1d3557;cursor:pointer}
@keyframes slBounce{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-16px) rotate(6deg)}}
@keyframes slFloat{0%{opacity:0;transform:translateY(10px)}30%{opacity:1}100%{opacity:0;transform:translateY(-30px)}}
@keyframes slSlide{from{margin-left:0}to{margin-left:60%}}`;
