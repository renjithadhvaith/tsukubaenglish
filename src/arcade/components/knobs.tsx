// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this file
/* 🎛️ Teacher Knobs: change the game while it runs, from the game bar (teachers only).
   🔤 size · 🗣️ voice speed · 🔔 game sounds · ⏱️ timers · ✨ effects. Saved on this device.
   Sounds and timers use the app's own settings (same switches as ⚙️ Settings), size goes through the 🔎 Fit zoom
   (games/appmode.tsx listens for "ua-refit"), voice speed through lib/speech.ts, effects through lib/juice.ts. */
import { useEffect, useRef, useState } from 'react';
import { store } from '../lib/core';
import { useSettings } from '../lib/settings';
import { applyKnobs, juiceOn } from '../lib/juice';
import { speakLine } from '../lib/speech';
import { sfx, getQuiet, setQuiet } from '../lib/sfx';
import { getVoiceMode, setVoiceMode, voiceStatus, loadAllVoices, onVoiceChange, vpSampleLine, vpKnows, type VoiceMode } from '../lib/voicepack';
import { applyPicSize, PIC_SIZES } from '../lib/picZoom';
import './knobs.css';

type Opt<T> = [T, string];
function Row<T>({ icon, label, ja, opts, value, onPick }: { icon: string; label: string; ja: string; opts: Opt<T>[]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="kn-row" role="group" aria-label={label}>
      <div className="kn-lab"><span aria-hidden="true">{icon}</span> <b>{label}</b> <small lang="ja">{ja}</small></div>
      <div className="kn-opts">{opts.map(([v, t]) => <button key={String(v)} className={'kn-o' + (v === value ? ' on' : '')} aria-pressed={v === value} onClick={() => onPick(v)}>{t}</button>)}</div>
    </div>
  );
}
const near = (a: number, b: number) => Math.abs(a - b) < 0.01;
/** 🔊 Voice tester (v33): type any line and hear it; shows whether the American voice has it. */
const TRY = ['Great job!', 'Checkmate!', 'You win!', 'Time’s up!', 'Switch partners!', 'Nice try!'];
function VoiceTest() {
  const [t, setT] = useState(''); const [k, setK] = useState(0);
  const line = t.trim();
  const has = line ? vpKnows(line) : false;
  const hear = (x: string) => { setT(x); setK(n => n + 1); speakLine(x); };
  return (
    <div className="kn-vt">
      <div className="kn-vtrow"><input value={t} onChange={e => setT(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && line) hear(line); }} placeholder="Type a line to test…" aria-label="Line to test" />
        <button className="kn-o" disabled={!line} onClick={() => hear(line)}>▶ Hear</button></div>
      {line && <div className="kn-vtres" key={k}>{has ? '🎙️ American voice has this line' : getVoiceMode() === 'tablet' ? '🤖 Tablet voice is chosen' : '🤖 Not in the American voice yet: the tablet reads it (a cheer may be swapped for a similar one)'}</div>}
      <div className="kn-vtrow">{TRY.map(x => <button key={x} className="kn-o kn-vtq" onClick={() => hear(x)}>{x}</button>)}</div>
    </div>
  );
}
export function KnobsButton({ teacher }: { teacher: boolean }) {
  const { s, update } = useSettings();
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const off = onVoiceChange(() => tick(t => t + 1)); void loadAllVoices().then(() => tick(t => t + 1)); return off; }, [open]);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('pointerdown', close, true); window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('pointerdown', close, true); window.removeEventListener('keydown', esc); };
  }, [open]);
  if (!teacher) return null;
  const set = (k: string, v: unknown) => { store.set(k, v); applyKnobs(); tick(t => t + 1); };
  const scale = store.get<number>('playScale', 1);
  const vol = !s.sound ? 0 : s.volume;
  const changed = !near(scale, 1) || !near(store.get<number>('picZoom', 1), 1) || s.relax || !juiceOn() || (s.sound && !near(s.volume, 0.7));
  return (
    <div className="kn" ref={box}>
      <button className={'u-btn kn-btn' + (changed ? ' kn-changed' : '')} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(o => !o)} title="Teacher knobs: size, voice, sounds, timers, effects">🎛️ Knobs</button>
      {open && (
        <div className="kn-pop" role="dialog" aria-label="Teacher knobs">
          <Row icon="🔤" label="Size" ja="大きさ" value={scale} onPick={v => { set('playScale', v); window.dispatchEvent(new Event('ua-refit')); }}
            opts={[[0.9, 'S'], [1, 'M'], [1.15, 'L'], [1.3, 'XL']]} />
          {(() => { const am = voiceStatus('natural'); const mode = getVoiceMode();
            const opts: Opt<VoiceMode>[] = [['natural', '🎙️ American'], ['tablet', '🤖 Tablet']];
            return <>
              <Row icon="🎙️" label="Voice" ja="声" value={mode} onPick={v => { setVoiceMode(v); tick(t => t + 1); setTimeout(() => speakLine(vpSampleLine() || 'Hello, everyone! Let’s enjoy English.'), 250); }} opts={opts} />
              <div className="kn-note">
                {am.state === 'ok' ? (am.lines < 1500 ? '⚠️ American: only ' + am.lines.toLocaleString() + ' lines. The voice list looks cut short: on GitHub run Actions → “Voice list repair”.' : '✅ American: ' + am.lines.toLocaleString() + ' lines · locked at 1.0× natural speed' + (am.made ? ' (' + am.made + ')' : '')) : am.state === 'loading' || am.state === 'idle' ? '… checking the American voice' : '⚠️ American voice not found at /voice/index.json'}
                <VoiceTest />
                <small>Tap a voice to hear a test line. Pronunciation always plays at natural 1.0× speed and is never interrupted.</small>
              </div>
            </>; })()}
          <Row icon="🔔" label="Game sounds" ja="効果音" value={vol === 0 ? 0 : vol < 0.5 ? 0.35 : 0.7}
            onPick={v => { update({ volume: v, ...(v > 0 ? { sound: true } : {}) }); setTimeout(() => sfx.good(), 60); tick(t => t + 1); }}
            opts={[[0, '🔇 Off'], [0.35, 'Soft'], [0.7, 'Normal']]} />
          <Row icon="🤫" label="Classroom quiet" ja="しずかモード" value={getQuiet()} onPick={v => { setQuiet(v); tick(t => t + 1); }} opts={[[false, 'Off'], [true, '🤫 On']]} />
          <Row icon="⏱️" label="Timers" ja="タイマー" value={s.relax} onPick={v => update({ relax: v })} opts={[[false, '⏱️ On'], [true, '😌 Relax']]} />
          <Row icon="🖼️" label="Pictures" ja="絵の大きさ" value={store.get<number>('picZoom', 1)} onPick={v => { store.set('picZoom', v); applyPicSize(v); tick(t => t + 1); }} opts={PIC_SIZES} />
          <div className="kn-note"><small>🔍 Tap a question picture to see it big. Tap again to go back.</small></div>
          <Row icon="✨" label="Effects" ja="エフェクト" value={juiceOn()} onPick={v => set('juiceOn', v)} opts={[[true, '✨ On'], [false, 'Off']]} />
          <div className="kn-foot">
            <span>Saved on this device. 😌 Relax: some games change from the next round.</span>
            {changed && <button className="kn-o" onClick={() => { store.set('playScale', 1); store.set('picZoom', 1); applyPicSize(1); store.set('voiceRate', 1); store.set('juiceOn', true); update({ relax: false, volume: 0.7 }); applyKnobs(); window.dispatchEvent(new Event('ua-refit')); tick(t => t + 1); }}>↺ Reset</button>}
          </div>
        </div>
      )}
    </div>
  );
}
