// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Focus sounds for the classroom: rain, wind chimes, ocean, forest, stream, calm piano.
   Made live with Web Audio (no audio files, nothing to license). Only the teacher sees the controls;
   the sound plays on the device where it was started (the classroom TV / teacher laptop). */
import { useEffect, useState } from 'react';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { MiniBox } from './drawmode';

export type FocusId = 'off' | 'rain' | 'chimes' | 'ocean' | 'forest' | 'stream' | 'piano';
export const FOCUS: { id: FocusId; label: string; ja: string }[] = [
  { id: 'rain', label: '🌧️ Rain', ja: '雨' }, { id: 'chimes', label: '🎐 Wind chimes', ja: '風鈴' }, { id: 'ocean', label: '🌊 Ocean', ja: '波' },
  { id: 'forest', label: '🌲 Forest birds', ja: '森' }, { id: 'stream', label: '💧 Stream', ja: '小川' }, { id: 'piano', label: '🎹 Calm piano', ja: 'ピアノ' },
];
let ac: any = null; let master: any = null; let live: any[] = []; let timers: any[] = []; let cur: FocusId = 'off'; let vol = store.get<number>('focus.vol', 0.5);
const subs = new Set<(id: FocusId) => void>();
const emit = () => subs.forEach(f => f(cur));
function ensure() {
  if (!ac) { const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = vol * 0.6; master.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function noise(kind: 'white' | 'pink' | 'brown', secs = 3) {
  const b = ac.createBuffer(1, ac.sampleRate * secs, ac.sampleRate); const d = b.getChannelData(0);
  let l = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w;
    else if (kind === 'brown') { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; }
    else { b0 = 0.997 * b0 + w * 0.029591; b1 = 0.985 * b1 + w * 0.032534; b2 = 0.95 * b2 + w * 0.048056; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.35; }
  }
  const s = ac.createBufferSource(); s.buffer = b; s.loop = true; return s;
}
function bed(kind: 'white' | 'pink' | 'brown', type: string, freq: number, gain: number, q = 0.7) {
  const s = noise(kind); const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ac.createGain(); g.gain.value = gain;
  s.connect(f); f.connect(g); g.connect(master); s.start(); live.push(s, f, g); return g;
}
function lfo(target: any, rate: number, depth: number) { const o = ac.createOscillator(); const g = ac.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(target); o.start(); live.push(o, g); }
function loop(min: number, max: number, f: () => void) { const tick = () => { if (cur === 'off') return; try { f(); } catch { /* ignore */ } timers.push(setTimeout(tick, min + Math.random() * (max - min))); }; timers.push(setTimeout(tick, 200)); }
function tone(freq: number, dur: number, gain: number, type = 'sine', partial = 0) {
  const t = ac.currentTime; const o = ac.createOscillator(); const g = ac.createGain(); o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  if (partial) { const o2 = ac.createOscillator(); const g2 = ac.createGain(); o2.frequency.value = freq * partial; g2.gain.setValueAtTime(gain * 0.25, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.5); o2.connect(g2); g2.connect(master); o2.start(t); o2.stop(t + dur); }
}
function drop() { const t = ac.currentTime; const s = noise('white', 0.05); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500 + Math.random() * 3000; f.Q.value = 3; const g = ac.createGain(); g.gain.setValueAtTime(0.05 + Math.random() * 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 0.06); }
function chirp() { const t = ac.currentTime; const n = 2 + Math.floor(Math.random() * 3); const base = 2200 + Math.random() * 1500; for (let i = 0; i < n; i++) { const o = ac.createOscillator(); const g = ac.createGain(); const st = t + i * 0.13; o.frequency.setValueAtTime(base, st); o.frequency.exponentialRampToValueAtTime(base * 1.5, st + 0.08); g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(0.05, st + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.1); o.connect(g); g.connect(master); o.start(st); o.stop(st + 0.12); } }
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
const LOW = [196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25];

export function stopFocus() { timers.forEach(clearTimeout); timers = []; live.forEach(n => { try { n.stop?.(); } catch { /* ignore */ } try { n.disconnect(); } catch { /* ignore */ } }); live = []; cur = 'off'; emit(); }
export function playFocus(id: FocusId) {
  stopFocus(); if (id === 'off' || !ensure()) return; cur = id; store.set('focus.last', id);
  if (id === 'rain') { bed('pink', 'lowpass', 1400, 0.55); bed('white', 'highpass', 6000, 0.03); loop(30, 140, drop); }
  if (id === 'chimes') { const w = bed('brown', 'lowpass', 500, 0.18); lfo(w.gain, 0.07, 0.1); loop(900, 3200, () => { tone(PENTA[Math.floor(Math.random() * PENTA.length)], 3.5 + Math.random() * 2, 0.08, 'sine', 2.76); }); }
  if (id === 'ocean') { const g = bed('brown', 'lowpass', 700, 0.35); lfo(g.gain, 0.09, 0.3); bed('pink', 'bandpass', 1800, 0.05, 0.5); }
  if (id === 'forest') { const w = bed('brown', 'lowpass', 420, 0.16); lfo(w.gain, 0.05, 0.08); loop(1200, 4200, chirp); }
  if (id === 'stream') { const g = bed('pink', 'bandpass', 900, 0.5, 0.6); lfo(g.gain, 0.6, 0.12); loop(80, 260, () => { if (Math.random() < 0.4) drop(); }); }
  if (id === 'piano') loop(1400, 2800, () => { const n = LOW[Math.floor(Math.random() * LOW.length)]; tone(n, 3.2, 0.09, 'triangle'); if (Math.random() < 0.35) tone(n * 1.5, 2.8, 0.05, 'sine'); });
  emit();
}
export function setFocusVolume(v: number) { vol = v; store.set('focus.vol', v); if (master) master.gain.value = v * 0.6; }
function useFocus() { const [id, setId] = useState<FocusId>(cur); useEffect(() => { subs.add(setId); return () => { subs.delete(setId); }; }, []); return id; }

/** Teacher panel (Home page). */
export function FocusPanel() {
  const L = useLocks(); const id = useFocus(); const [v, setV] = useState(vol);
  if (!L.teacher) return null;
  return (
    <MiniBox id="focusOpen" cls="ua-focus" title={<>🎧 Focus sounds <span className="u-small">{id === 'off' ? '(off)' : '(playing: ' + (FOCUS.find(x => x.id === id)?.label || id) + ')'}</span></>}>
      <div className="u-row left" style={{ marginTop: '.6rem' }}><b>🎧 Focus sounds:</b>
        <button className={'u-chip' + (id === 'off' ? ' on' : '')} aria-pressed={id === 'off'} onClick={() => stopFocus()}>🔇 Off</button>
        {FOCUS.map(x => <button key={x.id} className={'u-chip' + (id === x.id ? ' on' : '')} aria-pressed={id === x.id} onClick={() => playFocus(x.id)}>{x.label}</button>)}
      </div>
      <div className="u-row left"><label className="u-sel">🔉 Volume <input type="range" min={0} max={1} step={0.05} value={v} onChange={e => { const n = +e.target.value; setV(n); setFocusVolume(n); }} /></label>
        <span className="u-small">Only you (the teacher) can choose. It plays on this device, keeps playing in games, and is made live (no music files).</span></div>
    </MiniBox>
  );
}
/** Small teacher control on grade and unit pages. */
export function FocusDock() {
  const L = useLocks(); const id = useFocus();
  if (!L.teacher) return null;
  const cur2 = FOCUS.find(x => x.id === id);
  return (
    <div className="ua-focus-dock">
      <span>🎧 {cur2 ? cur2.label : 'Focus sounds off'}</span>
      {id === 'off' ? <button className="u-btn" onClick={() => playFocus(store.get<FocusId>('focus.last', 'rain'))}>▶ Play</button> : <button className="u-btn" onClick={() => stopFocus()}>⏹ Stop</button>}
      <select aria-label="Choose a focus sound" value={id === 'off' ? '' : id} onChange={e => playFocus(e.target.value as FocusId)}>
        <option value="" disabled>Choose…</option>{FOCUS.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}
      </select>
    </div>
  );
}
