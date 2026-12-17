// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🎵 Song Hub (Sounds tab, every grade): every sung song on one page as big colourful cards — one tap opens the song,
   "← All songs" comes back. Renjith: "one page with all the songs, so I can pick a song in one tap during class". */
import { useEffect, useState } from 'react';
import type { GameCtx } from './types';
import { stopSpeech } from '../lib/speech';
import { YGroove } from './ygroove';
import { YJump } from './yjump';
import { RoSong } from './rosong';
import { DubPhonics } from './dubphonics';
import { RiddimDrum } from './riddimdrum';
import { SeaShe } from './seashe';
import { Squeeze } from './squeeze';
import { TongueZoo } from './tonguezoo';
import { BigBeat } from './bigbeat';
import { Schwa } from './schwa';
import { Mountain } from './mountain';

export const HUB_SONGS: { id: string; title: string; emoji: string; sounds: string[]; vibe: string; tip: string; c1: string; c2: string; Comp: any }[] = [
  { id: 'mountain', title: 'Ma-Ma-Mountain!', emoji: '⛰️', sounds: ['MOUN-tn', 'VEJ-tuh-bl'], vibe: 'Summer funk · clap!', tip: '⛰️ make a mountain · 👏 clap the beats', c1: '#f77f00', c2: '#118ab2', Comp: Mountain },
  { id: 'schwa', title: 'Schwa Sneak Attack!', emoji: '🍌', sounds: ['uh', 'buh-NA-nuh'], vibe: 'Dance party · jump!', tip: 'Shh… crouch · SCHWA! jump', c1: '#ff006e', c2: '#3a0ca3', Comp: Schwa },
  { id: 'bigbeat', title: 'Big Beat, Small Beat', emoji: '🥁', sounds: ['BIG words', 'small words'], vibe: 'Hip-hop · echo', tip: 'Stomp the BIG words!', c1: '#e63946', c2: '#7b2cbf', Comp: BigBeat },
  { id: 'tonguezoo', title: 'Tongue Zoo', emoji: '🦁', sounds: ['R', 'L', 'CH', 'S', 'SH'], vibe: 'Dancehall-pop duet', tip: '5 animals, 5 tongue spots', c1: '#ff7a59', c2: '#8e5cd9', Comp: TongueZoo },
  { id: 'squeeze', title: 'Squeeze It!', emoji: '🤏', sounds: ['fl', 'cr', 'st', 'str', '-mp', '-nch'], vibe: 'Reggae-pop duet', tip: 'FLAG = 1 clap, not フ・ラ・ッ・グ', c1: '#2a9d8f', c2: '#1f4d5c', Comp: Squeeze },
  { id: 'seashe', title: 'See or She?', emoji: '🎺', sounds: ['S', 'SH'], vibe: 'Dub reggae · call & response', tip: '😁 smile vs 🎺 trumpet', c1: '#3a86ff', c2: '#f77f00', Comp: SeaShe },
  { id: 'riddimdrum', title: 'Riddim Drum', emoji: '🪘', sounds: ['Y', 'R', 'P', 'L', 'N'], vibe: 'Roots reggae · 2 songs', tip: '☝️ finger up · 👃 tap your nose', c1: '#e9a23b', c2: '#2a9d8f', Comp: RiddimDrum },
  { id: 'dubphonics', title: 'Dub Phonics', emoji: '🎧', sounds: ['TH', 'D', 'uh', 'ah'], vibe: 'Dub reggae chant', tip: 'Buzzy the… bouncy da!', c1: '#2a9d8f', c2: '#e63946', Comp: DubPhonics },
  { id: 'ygroove', title: 'Y Groove', emoji: '🎤', sounds: ['Y', 'yes · my · happy'], vibe: 'Bouncy pop', tip: 'Y has three jobs!', c1: '#ffb703', c2: '#fb8500', Comp: YGroove },
  { id: 'yjump', title: 'Y Jump Party!', emoji: '🦘', sounds: ['Y /j/', 'yes · yo-yo · yak'], vibe: 'Funk-pop · jump & freeze!', tip: '🧍 stand up · 📣 shout · 🥶 freeze · 🦘 JUMP', c1: '#ffb703', c2: '#e63946', Comp: YJump },
  { id: 'rosong', title: 'R or O? Sound Detective', emoji: '🕵️', sounds: ['R "arr" · wide', 'O "oh" · round'], vibe: 'Roots reggae · dub duet', tip: '👂 listen · 😮 R wide · ⭕ O round · 🔊 dub break: which one?', c1: '#2a9d4f', c2: '#e63946', Comp: RoSong },
];
const KEY = 'songhub-last';

export function SongHub({ ctx }: { ctx: GameCtx }) {
  const [open, setOpen] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(() => { try { return localStorage.getItem(KEY); } catch { return null; } });
  const song = HUB_SONGS.find(s => s.id === open);
  const pick = (id: string) => { stopSpeech(); setOpen(id); setLast(id); try { localStorage.setItem(KEY, id); } catch { /* private mode */ } window.scrollTo?.({ top: 0 }); };
  const back = () => { stopSpeech(); document.querySelectorAll('audio').forEach(a => a.pause()); setOpen(null); };
  useEffect(() => () => stopSpeech(), []);
  if (song) {
    const C = song.Comp;
    return (
      <div className="sh-wrap">
        <div className="sh-bar">
          <button className="sh-back" onClick={back}>← All songs</button>
          <span className="sh-now" style={{ background: `linear-gradient(120deg,${song.c1},${song.c2})` }}>{song.emoji} {song.title}</span>
        </div>
        <C key={song.id} ctx={ctx} />
        <style>{SH_CSS}</style>
      </div>
    );
  }
  return (
    <div className="sh-wrap">
      <div className="sh-head">
        <h2>🎵 Song Hub</h2>
        <p>Tap a song to sing! Each one has a karaoke, a lab and games.</p>
        <button className="sh-random" onClick={() => pick(HUB_SONGS[Math.floor(Math.random() * HUB_SONGS.length)].id)}>🎲 Surprise me!</button>
      </div>
      <div className="sh-grid">
        {HUB_SONGS.map(s => (
          <button key={s.id} className={'sh-card' + (s.id === last ? ' is-last' : '')} style={{ background: `linear-gradient(135deg,${s.c1},${s.c2})` }} onClick={() => pick(s.id)}>
            {s.id === last && <span className="sh-badge">▶ last time</span>}
            <span className="sh-emoji">{s.emoji}</span>
            <b className="sh-title">{s.title}</b>
            <span className="sh-sounds">{s.sounds.map(x => <i key={x}>{x}</i>)}</span>
            <span className="sh-vibe">{s.vibe}</span>
            <span className="sh-tip">{s.tip}</span>
          </button>
        ))}
      </div>
      <style>{SH_CSS}</style>
    </div>
  );
}
const SH_CSS = `
.sh-wrap{padding:8px}
.sh-head{text-align:center;margin-bottom:14px}
.sh-head h2{font-size:clamp(28px,4vw,44px);margin:4px 0;color:#1d3557}
.sh-head p{font-size:clamp(16px,2vw,20px);margin:0 0 10px;opacity:.8}
.sh-random{border:none;border-radius:999px;padding:10px 22px;font:inherit;font-size:20px;font-weight:900;background:#1d3557;color:#fff;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;max-width:1200px;margin:0 auto}
.sh-card{position:relative;border:none;border-radius:28px;padding:20px 16px 18px;color:#fff;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:8px;min-height:230px;box-shadow:0 6px 0 rgba(0,0,0,.22);transition:transform .12s;font:inherit}
.sh-card:hover,.sh-card:focus-visible{transform:translateY(-4px) rotate(-.6deg)}
.sh-card:active{transform:translateY(2px)}
.sh-card.is-last{outline:5px solid #ffd166;outline-offset:3px}
.sh-badge{position:absolute;top:12px;right:12px;background:#ffd166;color:#1d3557;font-weight:900;font-size:13px;border-radius:999px;padding:3px 10px}
.sh-emoji{font-size:64px;line-height:1;filter:drop-shadow(0 3px 0 rgba(0,0,0,.2))}
.sh-title{font-size:clamp(24px,2.6vw,30px);line-height:1.1;text-shadow:0 2px 0 rgba(0,0,0,.25)}
.sh-sounds{display:flex;flex-wrap:wrap;gap:6px}
.sh-sounds i{font-style:normal;font-weight:900;font-size:15px;background:rgba(255,255,255,.92);color:#1d3557;border-radius:10px;padding:2px 9px}
.sh-vibe{font-size:14px;font-weight:800;opacity:.9}
.sh-tip{font-size:16px;font-weight:700;background:rgba(0,0,0,.18);border-radius:12px;padding:4px 10px;align-self:flex-start}
.sh-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}
.sh-back{border:none;border-radius:999px;padding:10px 18px;font:inherit;font-size:18px;font-weight:900;background:#1d3557;color:#fff;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.sh-now{color:#fff;font-weight:900;font-size:18px;border-radius:999px;padding:8px 16px}
@media (max-width:640px){.sh-grid{grid-template-columns:1fr 1fr;gap:10px}.sh-card{min-height:190px;padding:14px 12px}.sh-emoji{font-size:44px}.sh-tip{display:none}}`;
