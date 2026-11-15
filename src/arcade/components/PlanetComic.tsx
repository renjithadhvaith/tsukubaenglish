// @ts-nocheck -- UI component (like TsunagiHouse.tsx); the data it shows is typed and tested in ecData.ts
/* 📖 One Enjoy Communication comic: four paper panels, revealed one at a time. Each new panel is read aloud
   (the voice pack's American voice, the tablet voice when a clip is missing); tap any speech bubble to hear it again.
   After the 4th panel: ✏️ Make my card. */
import { useEffect, useRef, useState } from 'react';
import { PanelArt, PW, panelPics } from './comicArt';
import { WhenPicsReady } from '../lib/picready'; /* 🖼️ bubbles wait for Tsunagi's picture (Nov 2026) */
import { speakLine, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';

/* ⛶ Full screen (2026-11-14): the whole page goes full screen (the planet covers it), on every planet screen.
   Hidden where the browser cannot do it (iPhone Safari). Leaving the planet also leaves full screen. */
const R = () => document.documentElement;
export const canFull = () => { try { return !!(R().requestFullscreen || R().webkitRequestFullscreen); } catch { return false; } };
export const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
export function setFull(on) {
  try {
    if (on && !isFull()) { const p = R().requestFullscreen ? R().requestFullscreen({ navigationUI: 'hide' }) : R().webkitRequestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    if (!on && isFull()) { const p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen(); if (p && p.catch) p.catch(() => {}); }
  } catch { /* not allowed here */ }
}
export function FullBtn() {
  const [on, setOn] = useState(() => (typeof document !== 'undefined' ? isFull() : false));
  useEffect(() => { const f = () => setOn(isFull()); document.addEventListener('fullscreenchange', f); document.addEventListener('webkitfullscreenchange', f); return () => { document.removeEventListener('fullscreenchange', f); document.removeEventListener('webkitfullscreenchange', f); }; }, []);
  if (!canFull()) return null;
  return (<button type="button" className="u-btn tp-full" onClick={() => setFull(!on)} aria-pressed={on} aria-label={on ? 'Leave full screen' : 'Full screen'} title={on ? 'Leave full screen · 全画面をやめる' : 'Full screen · 全画面'}>
    <span aria-hidden="true">{on ? '🗗' : '⛶'}</span></button>);
}

const NAME = { tsu: 'Tsunagi', zib: 'Zib', pip: 'Pip', blorp: 'Blorp', fox: 'Mr. Fox', tora: 'Tora', pan: 'Pan', kiki: 'Kiki', momo: 'Momo', cam: 'Cam', nar: '' };

/** where each bubble goes in its panel (percent of the panel) and where its tail points */
export function bubbleLayout(panel) {
  const xOf = (who) => { const c = panel.cast.find((k) => k.who === who); return c ? c.x : null; };
  const talk = panel.lines.map((l, i) => ({ l, i })).filter((o) => o.l.who !== 'nar');
  const out = [];
  const narr = panel.lines.findIndex((l) => l.who === 'nar');
  const top0 = narr >= 0 ? 15 : 3;
  if (narr >= 0) out.push({ i: narr, nar: true, left: 2.5, top: 2.5, width: 44 });
  const sides = { L: 0, R: 0 };
  talk.forEach((o, k) => {
    const sx = xOf(o.l.who);
    const n = talk.length;
    let side = sx == null ? (k % 2 ? 'R' : 'L') : sx < PW / 2 ? 'L' : 'R';
    if (n === 3 && k === 2) side = 'M';
    const width = side === 'M' ? 52 : n === 1 ? 62 : 47;
    const left = side === 'L' ? 2.5 : side === 'R' ? 100 - 2.5 - width : 24;
    const row = side === 'M' ? 1 : sides[side]++;
    const top = side === 'M' ? top0 + 27 : top0 + row * 26;
    const tail = sx == null ? null : Math.max(10, Math.min(90, (((sx / PW) * 100 - left) / width) * 100));
    out.push({ i: o.i, left, top, width, tail, off: sx == null });
  });
  return out.sort((a, b) => a.i - b.i);
}

export default function PlanetComic({ unit, onBack, onCard }) {
  const panels = unit.comic.panels;
  const [step, setStep] = useState(1);
  const [talking, setTalking] = useState(null); /* 'p-l' while a line is being read */
  const [ja, setJa] = useState(() => store.get('kizunaJa', true));
  const run = useRef(0);
  const top = useRef(null);

  const read = (pi, from = 0) => {
    const my = ++run.current; stopSpeech();
    const lines = panels[pi].lines;
    const go = (li) => {
      if (my !== run.current) return;
      if (li >= lines.length) { setTalking(null); return; }
      const ln = lines[li]; setTalking(pi + '-' + li);
      speakLine(ln.en, 0.85, { onEnd: () => window.setTimeout(() => go(li + 1), 260) });
    };
    go(from);
  };
  const sayOne = (pi, li) => { const my = ++run.current; stopSpeech(); setTalking(pi + '-' + li); speakLine(panels[pi].lines[li].en, 0.85, { onEnd: () => { if (my === run.current) setTalking(null); } }); };
  useEffect(() => {
    const t = window.setTimeout(() => read(0), 450);
    const r = run;
    return () => { clearTimeout(t); r.current++; stopSpeech(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit.id]);
  useEffect(() => { top.current?.focus({ preventScroll: true }); }, []);
  const next = () => {
    if (step >= panels.length) { onCard(); return; }
    sfx.flip(); const n = step + 1; setStep(n); read(n - 1);
    window.setTimeout(() => document.getElementById('tp-panel-' + (n - 1))?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  };
  const toggleJa = () => { const v = !ja; setJa(v); store.set('kizunaJa', v); };
  const done = step >= panels.length;

  return (<div className="tp-comic" role="region" aria-label={'Unit ' + unit.n + ' comic'}>
    <div className="tp-bar">
      <button ref={top} type="button" className="u-btn tp-back" onClick={() => { run.current++; stopSpeech(); onBack(); }}>← <span>Album</span></button>
      <div className="tp-bar-title"><b>Unit {unit.n} · {unit.title}</b><span>“{unit.comic.title}” <span lang="ja">{unit.comic.titleJa}</span></span></div>
      <button type="button" className={'u-btn tp-ja' + (ja ? ' on' : '')} onClick={toggleJa} aria-pressed={ja} title="日本語の訳を表示 / かくす">あ</button>
      <FullBtn />
    </div>
    <p className="tp-goal" lang="ja">🎯 {unit.goalJa}</p>
    <div className="tp-page">
      {panels.map((p, pi) => {
        const shown = pi < step;
        return (<div key={pi} id={'tp-panel-' + pi} className={'tp-panel' + (shown ? ' is-on' : ' is-off')} aria-hidden={!shown}>
          {shown ? <>
            <PanelArt panel={p} />
            <WhenPicsReady srcs={panelPics(p)}>{bubbleLayout(p).map((b) => {
              const ln = p.lines[b.i]; const on = talking === pi + '-' + b.i;
              return (<button key={b.i} type="button" className={'tp-bub' + (b.nar ? ' is-nar' : '') + (b.off ? ' is-off' : '') + (on ? ' is-talk' : '')}
                style={{ left: b.left + '%', top: b.top + '%', width: b.width + '%', '--tail': (b.tail ?? 50) + '%' }}
                onClick={() => sayOne(pi, b.i)} aria-label={(NAME[ln.who] ? NAME[ln.who] + ': ' : '') + ln.en}>
                {!b.nar && b.tail != null && <i className="tp-tail" aria-hidden="true" />}
                <b>{ln.en}</b>{ja && <span lang="ja">{ln.ja}</span>}
              </button>);
            })}</WhenPicsReady>
            <span className="tp-pnum" aria-hidden="true">{pi + 1}</span>
          </> : <span className="tp-q" aria-hidden="true">?</span>}
        </div>);
      })}
    </div>
    <div className="tp-comic-act">
      <button type="button" className="u-btn tp-read" onClick={() => read(Math.max(0, step - 1))} aria-label="Read this panel again">🔊 <span>Again</span></button>
      <button type="button" className={'u-btn tp-next' + (done ? ' is-card' : '')} onClick={next}>
        {done ? <>✏️ Make my card! <span lang="ja">カードを作ろう</span></> : <>Next ▶ <span lang="ja">つぎへ</span></>}
      </button>
    </div>
  </div>);
}
