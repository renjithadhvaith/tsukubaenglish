/* 🔤 Little Explorer World — ABC Vehicle & Animal Parade (for ages 2–4, Dec 2026).
   Big rainbow A–Z buttons with vehicles & animals, xylophone notes, American voice, and a 1-tap ABC Song! */
import React, { useEffect, useRef, useState } from 'react';
import { say, stopSpeech } from '../lib/speech';
import { playXyloNote } from './vehicleAudio';
import './vehicleworld.css';

type AbcItem = { l: string; word: string; ja: string; emoji: string; color: string };

const ABC_ITEMS: AbcItem[] = [
  { l: 'A', word: 'Ambulance', ja: 'きゅうきゅうしゃ', emoji: '🚑', color: '#EF4444' },
  { l: 'B', word: 'Bulldozer', ja: 'ブルドーザー', emoji: '🚜', color: '#F59E0B' },
  { l: 'C', word: 'Crane', ja: 'クレーンしゃ', emoji: '🏗️', color: '#EA580C' },
  { l: 'D', word: 'Dump Truck', ja: 'ダンプカー', emoji: '🚚', color: '#D97706' },
  { l: 'E', word: 'Elephant', ja: 'ぞう', emoji: '🐘', color: '#6366F1' },
  { l: 'F', word: 'Fire Truck', ja: 'しょうぼうしゃ', emoji: '🚒', color: '#DC2626' },
  { l: 'G', word: 'Garbage Truck', ja: 'ごみしゅうしゅうしゃ', emoji: '🚛', color: '#16A34A' },
  { l: 'H', word: 'Helicopter', ja: 'ヘリコプター', emoji: '🚁', color: '#0284C7' },
  { l: 'I', word: 'Ice Cream', ja: 'アイスクリーム', emoji: '🍦', color: '#EC4899' },
  { l: 'J', word: 'Jeep', ja: 'ジープ', emoji: '🚙', color: '#059669' },
  { l: 'K', word: 'Kangaroo', ja: 'カンガルー', emoji: '🦘', color: '#B45309' },
  { l: 'L', word: 'Lion', ja: 'ライオン', emoji: '🦁', color: '#D97706' },
  { l: 'M', word: 'Monster Truck', ja: 'モンスタートラック', emoji: '🚙', color: '#9333EA' },
  { l: 'N', word: 'Night Star', ja: 'ほし', emoji: '⭐', color: '#4F46E5' },
  { l: 'O', word: 'Octopus', ja: 'たこ', emoji: '🐙', color: '#E11D48' },
  { l: 'P', word: 'Police Car', ja: 'パトカー', emoji: '🚓', color: '#2563EB' },
  { l: 'Q', word: 'Queen', ja: 'じょおう', emoji: '👑', color: '#CA8A04' },
  { l: 'R', word: 'Rocket', ja: 'ロケット', emoji: '🚀', color: '#DC2626' },
  { l: 'S', word: 'School Bus', ja: 'スクールバス', emoji: '🚌', color: '#EAB308' },
  { l: 'T', word: 'Train', ja: 'でんしゃ', emoji: '🚂', color: '#0D9488' },
  { l: 'U', word: 'Umbrella', ja: 'かさ', emoji: '☂️', color: '#7C3AED' },
  { l: 'V', word: 'Van', ja: 'バン', emoji: '🚐', color: '#0284C7' },
  { l: 'W', word: 'Whale', ja: 'くじら', emoji: '🐳', color: '#0369A1' },
  { l: 'X', word: 'Xylophone', ja: 'もっきん', emoji: '🎹', color: '#DB2777' },
  { l: 'Y', word: 'Yellow Taxi', ja: 'タクシー', emoji: '🚕', color: '#CA8A04' },
  { l: 'Z', word: 'Zebra', ja: 'しまうま', emoji: '🦓', color: '#334155' },
];

export function VehicleABC() {
  const [active, setActive] = useState(0);
  const [singing, setSinging] = useState(false);
  const timer = useRef<number | null>(null);

  const cur = ABC_ITEMS[active] ?? ABC_ITEMS[0]!;

  const stopSong = () => {
    if (timer.current !== null) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
    setSinging(false);
  };

  useEffect(() => () => { stopSong(); stopSpeech(); }, []);

  const tapLetter = (i: number) => {
    stopSong();
    const item = ABC_ITEMS[i];
    if (!item) return;
    setActive(i);
    playXyloNote(i);
    try {
      say(item.word);
    } catch { /* ignore */ }
  };

  const toggleSong = () => {
    if (singing) {
      stopSong();
      return;
    }
    setSinging(true);
    let step = 0;
    const playStep = () => {
      const item = ABC_ITEMS[step];
      if (!item) { stopSong(); return; }
      setActive(step);
      playXyloNote(step);
      try { say(item.l); } catch { /* ignore */ }
      step += 1;
      if (step >= ABC_ITEMS.length) {
        window.setTimeout(() => stopSong(), 650);
      }
    };
    playStep();
    timer.current = window.setInterval(playStep, 680);
  };

  return (
    <section className="vabc-wrap" aria-label="ABC Vehicle Parade">
      {/* Big bouncy showcase card */}
      <div className="vabc-hero" style={{ '--ac': cur.color } as React.CSSProperties}>
        <button type="button" className="vabc-hero-btn" onClick={() => tapLetter(active)} aria-label={`${cur.l} for ${cur.word}`}>
          <span className="vabc-big-letter">{cur.l}</span>
          <span className="vabc-big-emoji" aria-hidden="true">{cur.emoji}</span>
          <span className="vabc-big-word">
            <strong>{cur.word}</strong>
            <small lang="ja">{cur.ja}</small>
          </span>
        </button>
        <button type="button" className={`vg-big-btn vabc-song-btn${singing ? ' is-on' : ''}`} onClick={toggleSong}>
          {singing ? '⏹ Stop Song' : '🎵 Play A–Z!'}
        </button>
      </div>

      {/* Chunky rainbow A-Z grid */}
      <div className="vabc-grid" role="list" aria-label="Alphabet A to Z">
        {ABC_ITEMS.map((item, i) => (
          <button
            key={item.l}
            type="button"
            className={`vabc-tile${i === active ? ' is-on' : ''}`}
            style={{ '--tc': item.color } as React.CSSProperties}
            onClick={() => tapLetter(i)}
            aria-label={`${item.l}, ${item.word}`}
          >
            <b>{item.l}</b>
            <span aria-hidden="true">{item.emoji}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
