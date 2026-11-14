// @ts-nocheck -- canvas storybook, checked by Learning Hub tests; skip strict type rules for this file
/* 🎏 "Tsunagi and the Koi" (ツナギとコイ): the storybook reader, opened from the island (components/koibook/open.ts).
   - A Japanese stab-bound book (袋綴じ): each page draws itself in sumi ink, then the woodblock colours print in
     (components/koibook/scenes.ts), and the American voice reads it with the words lighting up.
   - Page 3: tap each koi to count it. Page 6: tap the lilies to find Kin (the words wait until she is found).
   - Turn pages with ◀ ▶, a swipe, or the arrow keys. ✕ or Esc closes. 🔊 or tapping the words reads again.
   - 🎛️ Effects off or "reduce motion": every page appears at once and holds still. */
import { useEffect, useRef, useState } from 'react';
import { KOI_PAGES, KOI_TITLE, KOI_COUNT, KOI_DONE, KOI_LINES } from '../../data/koiStory';
import { speakLine, stopSpeech } from '../../lib/speech';
import { playCritter } from '../../lib/critters';
import { vpWarm } from '../../lib/voicepack';
import { sfx } from '../../lib/sfx';
import { juiceOn } from '../../lib/juice';
import { renderPage, makePaper, koiAt, KOI3, LILY6, PW, PH, PAGE_COUNT, DRAW_SECONDS } from './scenes';
import './koibook.css';

const still = () => { try { return !juiceOn() || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
function loadBrushFont() {
  if (typeof document === 'undefined' || document.getElementById('kb-font')) return;
  const l = document.createElement('link'); l.id = 'kb-font'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Yuji+Syuku&display=swap&text=' + encodeURIComponent('ツナギとコイ?TsunagithK');
  document.head.appendChild(l);
}

/* The reader shows the koi story by default; a critter tale passes its own pages, title, scenes and sound
   (data/critterTales.ts). A tale has no counting or hide-and-seek, and its voice is the animal's own clip. */
export default function KoiBook({ onClose, story }) {
  const PAGES = story ? story.pages : KOI_PAGES;
  const TITLE = story ? story.title : KOI_TITLE;
  const SCENES = story ? story.scenes : undefined;
  const COUNT = PAGES.length;
  const tale = !!story;
  const [page, setPage] = useState(0);
  const [word, setWord] = useState(-1);
  const [, force] = useState(0);
  const cv = useRef(null); const art = useRef(null);
  const S = useRef({ start: 0, open: 0, read: false, st: {}, paper: null, over: null, w: 0, h: 0, dpr: 1, calm: false });
  const pg = PAGES[page];
  const st = S.current.st;
  const hideText = !tale && page === 5 && !st.found;
  const last = page === COUNT - 1;

  const read = () => {
    if (hideText) return;
    setWord(-1);
    speakLine(pg.en, 0.85, { onWord: (i) => setWord(i), onEnd: () => setWord(-1) });
  };
  const readR = useRef(read); readR.current = read;

  const go = (n) => {
    const p = Math.max(0, Math.min(COUNT - 1, n)); if (p === page) return;
    stopSpeech(); setWord(-1); sfx.tick?.();
    const s = S.current; s.start = performance.now(); s.read = false; s.st = {}; setPage(p);
  };
  const goR = useRef(go); goR.current = go;

  /* open: font, voice clips, keys */
  useEffect(() => {
    loadBrushFont();
    try { vpWarm(tale ? PAGES.map((q) => q.en) : KOI_LINES); } catch { /* fine */ }
    if (tale) void playCritter(story.sound); /* the creature says hello, then the narrator reads */
    const s = S.current; s.open = s.start = performance.now(); s.calm = still();
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') goR.current(pageR.current + 1);
      else if (e.key === 'ArrowLeft') goR.current(pageR.current - 1);
    };
    window.addEventListener('keydown', key);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = prev; stopSpeech(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const pageR = useRef(page); pageR.current = page;

  /* size the canvas to its box (sharp on every screen) */
  useEffect(() => {
    const box = art.current; if (!box) return undefined;
    const fit = () => {
      const s = S.current; const w = box.clientWidth, h = box.clientHeight; if (w < 20 || h < 20) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1); const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (W === s.w && H === s.h) return;
      s.w = W; s.h = H; s.dpr = dpr; const c = cv.current; c.width = W; c.height = H;
      s.paper = makePaper(W, H); s.over = makePaper(W, H, true);
    };
    fit(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null; ro?.observe(box); window.addEventListener('resize', fit);
    return () => { ro?.disconnect(); window.removeEventListener('resize', fit); };
  }, []);

  /* the drawing loop */
  useEffect(() => {
    let raf = 0;
    const frame = (now) => {
      const s = S.current; const c = cv.current; const x = c && c.getContext('2d');
      if (x && s.paper) {
        const t = (now - s.start) / 1000; const life = s.calm ? 4 : (now - s.open) / 1000;
        x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(s.paper, 0, 0);
        x.setTransform(s.w / PW, 0, 0, s.h / PH, 0, 0);
        try { renderPage(x, pageR.current, t, life, s.st, s.calm, SCENES); } catch { /* keep the book open */ }
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 0.55; x.drawImage(s.over, 0, 0); x.globalAlpha = 1;
        const p = pageR.current; const waitFind = !tale && p === 5 && !s.st.found;
        if (!s.read && !waitFind && (s.calm || t > DRAW_SECONDS * 0.55)) { s.read = true; readR.current(); }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* taps and swipes on the picture */
  const down = useRef(null);
  const onDown = (e) => { down.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e) => {
    const d = down.current; down.current = null; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { go(page + (dx < 0 ? 1 : -1)); return; }

    const r = cv.current.getBoundingClientRect(); const lx = ((e.clientX - r.left) / r.width) * PW, ly = ((e.clientY - r.top) / r.height) * PH;
    const s = S.current; const life = s.calm ? 4 : (performance.now() - s.open) / 1000;
    if (page === 2) {
      const c = s.st.counted || (s.st.counted = []); if (c.length >= 5) return;
      for (let i = 0; i < KOI3.length; i++) {
        if (c.includes(i)) continue; const q = koiAt(KOI3[i], life);
        if (Math.hypot(lx - q.x, ly - q.y) < KOI3[i].L * 0.75) {
          c.push(i); sfx.good?.(); speakLine(KOI_COUNT[c.length - 1], 0.85);
          if (c.length >= 5) setTimeout(() => { if (pageR.current === 2) speakLine(KOI_DONE, 0.85); }, 900);
          force((n) => n + 1); return;
        }
      }
    } else if (page === 5 && !s.st.found) {
      if (Math.hypot(lx - LILY6.cx, (ly - LILY6.cy) * 1.3) < LILY6.r * 1.15) { s.st.found = true; s.st.foundAt = life; (sfx.win || sfx.good)(); force((n) => n + 1); setTimeout(() => { if (pageR.current === 5) readR.current(); }, 700); }
      else sfx.bad?.();
    } else if (tale && story.tap && story.tap.page === page) {
      /* a tale page can carry ONE tap spot (Kakashi's film screen): inside the oval → run it */
      const T = story.tap; const rx = T.rx || 70, ry = T.ry || T.rx || 70;
      const ex = (lx - T.cx) / rx, ey = (ly - T.cy) / ry;
      if (ex * ex + ey * ey <= 1) { (sfx.good || sfx.tick)?.(); stopSpeech(); setWord(-1); T.run?.(); }
    }
  };

  const words = pg.en.split(/\s+/);
  const counted = (st.counted || []).length;
  return (
    <div className="kb" role="dialog" aria-modal="true" aria-label={TITLE.en + ', page ' + (page + 1) + ' of ' + COUNT}>
      <div className="kb-book">
        <div className="kb-bind" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="kb-leaf">
          <div className="kb-title" aria-hidden="true"><b lang="ja">{TITLE.ja}</b><span>{TITLE.en}</span></div>
          <div ref={art} className="kb-art" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { down.current = null; }}>
            <canvas ref={cv} role="img" aria-label={hideText ? 'A pond with lily pads. Kin is hiding.' : pg.en} />
            <span className="kb-num" aria-hidden="true">{page + 1}</span>
          </div>
          <div className="kb-text" key={page + (hideText ? 'h' : 's')}>
            {pg.task && (page !== 2 || counted < 5) && (page !== 5 || !st.found) && <p className="kb-task">👆 {pg.task.en} <span lang="ja">{pg.task.ja}</span>{page === 2 && counted > 0 ? <b> {counted}/5</b> : null}</p>}
            {!hideText && <>
              <p className="kb-en" lang="en" onClick={read}>{words.map((w, i) => <span key={i} className={i === word ? 'on' : i < word ? 'done' : ''}>{w}{' '}</span>)}</p>
              <p className="kb-ja" lang="ja">{pg.ja}</p>
            </>}
            {last && <div className="kb-end"><button className="u-btn" onClick={() => go(0)}>📖 Read again <span lang="ja">もう一度</span></button><button className="u-btn" onClick={onClose}>✕ Close <span lang="ja">とじる</span></button></div>}
          </div>
        </div>
      </div>
      <nav className="kb-nav" aria-label="Pages">
        <button className="u-btn kb-arrow" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">◀</button>
        <div className="kb-dots">{PAGES.map((_, i) => <button key={i} className={'kb-dot' + (i === page ? ' on' : '')} onClick={() => go(i)} aria-label={'Page ' + (i + 1)} aria-current={i === page ? 'page' : undefined} />)}</div>
        <button className="u-btn kb-arrow" onClick={read} disabled={hideText} aria-label="Read this page">🔊</button>
        <button className="u-btn kb-arrow" onClick={() => go(page + 1)} disabled={last} aria-label="Next page">▶</button>
        <button className="u-btn kb-close" onClick={onClose} aria-label="Close the storybook">✕</button>
      </nav>
    </div>
  );
}
