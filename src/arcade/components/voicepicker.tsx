// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this file
/* 🎙️ Voice picker for the Home page (teacher, this device): 🎙️ American · 🧑‍🏫 Mr. Renjith · 🤖 Tablet.
   Same switch as 🎛️ Knobs → Voice (lib/voicepack.ts setVoiceMode), only easier to reach.
   Shows how many lines each voice has and the gap between them (counted live from the two index.json files). */
import { useEffect, useState } from 'react';
import { MiniBox } from '../games/drawmode';
import { speakLine } from '../lib/speech';
import { getVoiceMode, setVoiceMode, voiceStatus, voiceGap, loadAllVoices, onVoiceChange, type VoiceMode } from '../lib/voicepack';

const n = (x: number) => x.toLocaleString('en-US');
export function VoicePicker() {
  const [, tick] = useState(0);
  useEffect(() => { const off = onVoiceChange(() => tick(t => t + 1)); void loadAllVoices().then(() => tick(t => t + 1)); return off; }, []);
  const mode = getVoiceMode(); const am = voiceStatus('natural'); const me = voiceStatus('me'); const gap = voiceGap();
  const meName = me.name || 'Mr. Renjith';
  const pick = (v: VoiceMode) => { setVoiceMode(v); tick(t => t + 1); setTimeout(() => speakLine('Hello, everyone! Let’s enjoy English.'), 250); };
  const now = mode === 'me' ? '🧑‍🏫 ' + meName : mode === 'tablet' ? '🤖 Tablet' : '🎙️ American';
  const link = (q: string) => { try { return window.location.origin + window.location.pathname + '?voice=' + q; } catch { return '?voice=' + q; } };
  return (
    <MiniBox id="voiceOpen" cls="ua-voicepick" title={<>🎙️ Voice <span className="u-small">(now: {now} · teacher · this device)</span></>}>
      <div className="u-row left" style={{ marginTop: '.6rem' }}>
        <b>🎙️ Voice:</b>
        <button className={'u-chip' + (mode === 'natural' ? ' on' : '')} aria-pressed={mode === 'natural'} onClick={() => pick('natural')}>🎙️ American</button>
        <button className={'u-chip' + (mode === 'me' ? ' on' : '')} aria-pressed={mode === 'me'} onClick={() => pick('me')} disabled={me.state === 'none'} title={me.state === 'none' ? 'The voice list /voice-me/index.json was not found' : ''}>🧑‍🏫 {meName}{me.state === 'none' ? ' ⚠️' : ''}</button>
        <button className={'u-chip' + (mode === 'tablet' ? ' on' : '')} aria-pressed={mode === 'tablet'} onClick={() => pick('tablet')}>🤖 Tablet</button>
        <button className="u-btn" onClick={() => speakLine('Hello, everyone! Let’s enjoy English.')}>▶ Test</button>
      </div>
      <p className="u-small" style={{ marginTop: '.7rem', lineHeight: 1.5 }}>
        {am.state === 'ok' ? '✅ American: ' + n(am.lines) + ' lines' : am.state === 'none' ? '⚠️ American list not found' : '… counting American lines'}
        {' · '}
        {me.state === 'ok' ? '✅ ' + meName + ': ' + n(me.lines) + ' lines' : me.state === 'none' ? '⚠️ ' + meName + ' list not found' : '… counting ' + meName + ' lines'}
        {gap && <><br />Gap: American has <b>{n(Math.abs(gap.diff))}</b> {gap.diff >= 0 ? 'more' : 'fewer'} lines. <b>{n(gap.onlyAmerican)}</b> line{gap.onlyAmerican === 1 ? '' : 's'} {gap.onlyAmerican === 1 ? 'is' : 'are'} only in American (read by American even when {meName} is chosen){gap.onlyMe ? '; ' + n(gap.onlyMe) + ' only in ' + meName : ''}.</>}
        <br />Saved on this device only. To set a tablet or the TV without signing in, open this link on it once: <code>{link(mode === 'me' ? 'me' : mode === 'tablet' ? 'tablet' : 'american')}</code>
      </p>
    </MiniBox>
  );
}
