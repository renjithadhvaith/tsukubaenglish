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
import { sfx } from '../lib/sfx';
import { getVoiceMode, setVoiceMode, voiceStatus, loadAllVoices, onVoiceChange, checkVoiceFiles, voiceMeMisses, voiceBadPacks, type VoiceMode } from '../lib/voicepack';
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
export function KnobsButton({ teacher }: { teacher: boolean }) {
  const { s, update } = useSettings();
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  const [chk, setChk] = useState<null | 'busy' | { total: number; missing: string[]; error?: string }>(null);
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
  const rate = store.get<number>('voiceRate', 1);
  const vol = !s.sound ? 0 : s.volume;
  const changed = !near(scale, 1) || !near(rate, 1) || s.relax || !juiceOn() || (s.sound && !near(s.volume, 0.7));
  return (
    <div className="kn" ref={box}>
      <button className={'u-btn kn-btn' + (changed ? ' kn-changed' : '')} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(o => !o)} title="Teacher knobs: size, voice speed, sounds, timers, effects">🎛️ Knobs</button>
      {open && (
        <div className="kn-pop" role="dialog" aria-label="Teacher knobs">
          <Row icon="🔤" label="Size" ja="大きさ" value={scale} onPick={v => { set('playScale', v); window.dispatchEvent(new Event('ua-refit')); }}
            opts={[[0.9, 'S'], [1, 'M'], [1.15, 'L'], [1.3, 'XL']]} />
          {(() => { const am = voiceStatus('natural'); const me = voiceStatus('me'); const mode = getVoiceMode();
            const opts: Opt<VoiceMode>[] = [['natural', '🎙️ American'], ...(me.state === 'ok' || mode === 'me' ? [['me', '🧑‍🏫 ' + (me.name || 'My voice')] as Opt<VoiceMode>] : []), ['tablet', '🤖 Tablet']];
            return <>
              <Row icon="🎙️" label="Voice" ja="声" value={mode} onPick={v => { setVoiceMode(v); tick(t => t + 1); setTimeout(() => speakLine('Hello, everyone! Let’s enjoy English.'), 250); }} opts={opts} />
              <div className="kn-note">
                {am.state === 'ok' ? '✅ American: ' + am.lines.toLocaleString() + ' lines' : am.state === 'loading' || am.state === 'idle' ? '… checking the American voice' : '⚠️ American voice not found at /voice/index.json'}
                {' · '}
                {me.state === 'ok' ? '✅ ' + (me.name || 'My voice') + ': ' + me.lines.toLocaleString() + (me.lines === 1 ? ' line' : ' lines') : me.state === 'loading' || me.state === 'idle' ? '… checking your voice' : '⚠️ Your voice not found at /voice-me/index.json'}
                <br /><small>Saved on this device only: set it on each tablet and on the TV.</small>
              </div>
              {mode === 'me' && (() => { const nMiss = Object.keys(voiceMeMisses()).length; const bad = voiceBadPacks('me');
                return <div className="kn-note">
                  <small>American reads a sentence when {me.name || 'your voice'} has not recorded it yet (quiz questions with blanks are the usual ones): {nMiss} so far on this device{bad.length ? ' · ⚠️ ' + bad.length + ' audio file(s) failed to load' : ''}.</small>
                  <br /><button className="kn-o" disabled={chk === 'busy'} onClick={() => { setChk('busy'); void checkVoiceFiles('me').then(r => setChk(r)); }}>{chk === 'busy' ? '… checking' : '🔍 Check audio files'}</button>
                  {chk && chk !== 'busy' && <small style={{ display: 'block', marginTop: '.25rem' }}>{chk.error ? '⚠️ ' + chk.error : chk.missing.length === 0 ? '✅ All ' + chk.total + ' audio files are on the server.' : '⚠️ ' + chk.missing.length + ' of ' + chk.total + ' files are missing on GitHub: ' + chk.missing.slice(0, 6).join(', ') + (chk.missing.length > 6 ? ' …' : '')}</small>}
                </div>; })()}
            </>; })()}
          <Row icon="🗣️" label="Voice speed" ja="声の速さ" value={rate} onPick={v => { set('voiceRate', v); speakLine(v < 1 ? 'Slow and clear.' : v > 1 ? 'A little faster.' : 'Normal speed.'); }}
            opts={[[0.8, '🐢 Slow'], [1, 'Normal'], [1.15, '🐇 Fast']]} />
          <Row icon="🔔" label="Game sounds" ja="効果音" value={vol === 0 ? 0 : vol < 0.5 ? 0.35 : 0.7}
            onPick={v => { update({ volume: v, ...(v > 0 ? { sound: true } : {}) }); setTimeout(() => sfx.good(), 60); tick(t => t + 1); }}
            opts={[[0, '🔇 Off'], [0.35, 'Soft'], [0.7, 'Normal']]} />
          <Row icon="⏱️" label="Timers" ja="タイマー" value={s.relax} onPick={v => update({ relax: v })} opts={[[false, '⏱️ On'], [true, '😌 Relax']]} />
          <Row icon="✨" label="Effects" ja="エフェクト" value={juiceOn()} onPick={v => set('juiceOn', v)} opts={[[true, '✨ On'], [false, 'Off']]} />
          <div className="kn-foot">
            <span>Saved on this device. 😌 Relax: some games change from the next round.</span>
            {changed && <button className="kn-o" onClick={() => { store.set('playScale', 1); store.set('voiceRate', 1); store.set('juiceOn', true); update({ relax: false, volume: 0.7 }); applyKnobs(); window.dispatchEvent(new Event('ua-refit')); tick(t => t + 1); }}>↺ Reset</button>}
          </div>
        </div>
      )}
    </div>
  );
}
