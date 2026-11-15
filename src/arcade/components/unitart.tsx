/* 🖼️ Pictures for the Home and grade pages (Nov 2026): the grade cards' picture strip, the unit cards' big picture.
   They follow the teacher's picture style like every other picture (data/pictures.ts): 😀 emoji, ✏️ drawings, 🧊 3D.
   A unit whose own icon has no picture in the chosen family shows its first word that has one, so a card never falls
   back to a raw emoji while the rest of the app shows drawings or 3D. Painted here (React), so the page painter
   (games/drawmode.tsx) and "3D icons in text" leave them alone (data-vocab / data-no3d). */
import { useMemo } from 'react';
import { resolvePicture, type Shown } from '../data/pictures';
import { unitContent } from '../lib/core';
import { usePicMode, type PicMode } from '../lib/picmode';

const isTxt = (p: string) => /^[A-Za-z0-9¥]/.test(p);
const memo = new Map<string, { w?: string; p: string }>();
/** the picture that stands for a unit in this family: its own icon, or its first word with a picture */
export function unitPreview(gid: string, u: any, mode: PicMode): { w?: string; p: string } {
  const key = mode + '|' + gid + '|' + u.id; const hit = memo.get(key); if (hit) return hit;
  let out: { w?: string; p: string } = { p: u.emoji };
  if (mode !== 'emoji' && resolvePicture(undefined, u.emoji, mode, { icon: true }).k === 'plain' && !u.review && u.id !== 'mix') {
    try {
      for (const it of unitContent(gid, u).sets.flatMap((x: any) => x.items)) {
        const r = resolvePicture(it.w, it.p, mode, { text: isTxt(it.p) }); if (r.k !== 'plain' && r.k !== 'ph') { out = { w: it.w, p: it.p }; break; }
      }
    } catch { /* keep the icon */ }
  }
  memo.set(key, out); return out;
}

/** one picture as an image (or the emoji in 😀 mode), sized by the font size of its box */
export function FamPic({ s, p, className = '' }: { s: Shown; p: string; className?: string }) {
  if (s.k === 'plain') return <span className={'ua-fp ua-fp-e ' + className} data-no3d="1" aria-hidden="true">{p}</span>;
  const urls = s.k === 'bg' ? s.urls : [s.url];
  return (
    <span className={'ua-fp ' + (urls.length > 1 ? 'ua-fp-2 ' : '') + (s.k === 'ph' ? 'ua-fp-ph ' : '') + 'ua-fp-' + s.fam + ' ' + className} data-no3d="1" aria-hidden="true">
      {urls.map((u, i) => <img key={i} src={u} alt="" width={64} height={64} decoding="async" loading="lazy" draggable={false} />)} {/* ⚡ off-screen cards fetch later */}
    </span>
  );
}

/** a unit's picture in the current picture style */
/** the picture a unit shows in this family (UnitArt draws it; Home's picture strip uses it to skip repeats) */
export function unitShown(gid: string, u: any, mode: PicMode): { s: Shown; p: string } {
  const pv = unitPreview(gid, u, mode);
  let s = resolvePicture(pv.w, pv.p, mode, pv.w ? { text: isTxt(pv.p) } : { icon: true });
  /* never a raw emoji in ✏️ Drawings / 🧊 3D: a unit with no picture in this family shows the family's own stand-in
     (listed in the picture gallery's Missing tab) instead of silently borrowing the emoji (Nov 2026) */
  if (mode !== 'emoji' && s.k === 'plain' && !isTxt(pv.p)) s = resolvePicture(pv.w, pv.p, mode, {});
  return { s, p: pv.p };
}
export function UnitArt({ gid, u, className = '' }: { gid: string; u: any; className?: string }) {
  const mode = usePicMode();
  const { s, p } = useMemo(() => unitShown(gid, u, mode), [gid, u, mode]);
  return <FamPic s={s} p={p} className={className} />;
}
