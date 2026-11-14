/* 🧸 VocabularyEmoji: a word's picture, in the family the teacher picked (😀 emoji · ✏️ drawings · 🧊 3D).
   The decision is made by ONE resolver (data/pictures.ts) for every picture in the app, so the families never mix:
   - 🧊 3D and the word has its own clay picture → the clay picture (marked data-vocab, so drawmode.tsx leaves it alone)
   - anything else → the emoji / text, marked with the word (data-w); games/drawmode.tsx paints it with the same resolver
     (a drawing, a Fluent 3D picture, or a stand-in while a picture is missing). In 😀 mode it stays the emoji.
   The emoji stays in the DOM as hidden text, so code that reads a picture's text keeps working, and it is shown again
   if the picture file cannot load. No tooltip or label: in quizzes the picture IS the question. */
import { useState, type CSSProperties } from 'react';
import { resolvePicture } from '../data/pictures';
import { usePicMode } from '../lib/picmode';

export function VocabularyEmoji({ word, p, className = 'u-pic', as: Tag = 'span', style }: { word?: string | undefined; p: string; className?: string; as?: 'span' | 'div' | 'i'; style?: CSSProperties | undefined }) {
  const mode = usePicMode();
  const text = /(^|\s)(u-txt|txt)(\s|$)/.test(className || '');
  const art = resolvePicture(word, p, mode, { text });
  const [broken, setBroken] = useState<string>('');
  if (art.k !== 'clay' || broken === art.url)
    return <Tag className={className || undefined} style={style} data-w={word || undefined} aria-hidden="true">{p}</Tag>;
  if (art.text) /* JHS: the picture's text is the Japanese meaning, so the clay picture goes ABOVE it (like the drawings) */
    return <Tag className={className + ' ua-vocab-txt'} data-vocab={art.key} style={{ ...style, ['--ua-vocab-img' as string]: `url("${art.url}")` }} aria-hidden="true">{p}</Tag>;
  return (
    <Tag className={className + ' ua-vocab'} data-vocab={art.key} style={style} aria-hidden="true">
      <img className="ua-vocab-img" src={art.url} alt="" width={160} height={160} draggable={false} decoding="async" loading="lazy" onError={() => setBroken(art.url)} />
      <span className="ua-vocab-e">{p}</span>
    </Tag>
  );
}
