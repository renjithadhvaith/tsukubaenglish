/* 🧸 VocabularyEmoji: a word's picture. Shows the word's own clay picture from the Tsukuba Vocabulary Emoji
   Collection (data/vocabEmoji.ts) when it has one, otherwise exactly the picture the app showed before.
   The emoji stays in the DOM as hidden text, so code that reads a picture's text keeps working, and it is
   shown again if the picture file cannot load. drawmode.tsx leaves [data-vocab] pictures alone.
   No tooltip or label: in quizzes the picture IS the question, and a label would give the answer away. */
import { useState, type CSSProperties } from 'react';
import { vocabArtFor } from '../data/vocabEmoji';

export function VocabularyEmoji({ word, p, className = 'u-pic', as: Tag = 'span', style }: { word?: string | undefined; p: string; className?: string; as?: 'span' | 'div' | 'i'; style?: CSSProperties | undefined }) {
  const art = vocabArtFor(word, p);
  const [broken, setBroken] = useState<string>('');
  if (!art || broken === art.src) return <Tag className={className || undefined} style={style} aria-hidden="true">{p}</Tag>;
  if (art.text) /* JHS: the picture's text is the Japanese meaning, so the clay picture goes ABOVE it (like the drawings) */
    return <Tag className={className + ' ua-vocab-txt'} data-vocab={art.key} style={{ ...style, ['--ua-vocab-img' as string]: `url("${art.src}")` }} aria-hidden="true">{p}</Tag>;
  return (
    <Tag className={className + ' ua-vocab'} data-vocab={art.key} style={style} aria-hidden="true">
      <img className="ua-vocab-img" src={art.src} alt="" draggable={false} decoding="async" onError={() => setBroken(art.src)} />
      <span className="ua-vocab-e">{p}</span>
    </Tag>
  );
}
