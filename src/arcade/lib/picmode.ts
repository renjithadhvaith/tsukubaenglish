/* 🖼️ Picture mode: the ONE switch that decides which picture family the whole app shows (Nov 2026).
   😀 'emoji' = standard emoji text · ✏️ 'draw' = the hand-drawn collection · 🧊 '3d' = the 3D collection (our clay + Fluent 3D).
   Everything that shows a vocabulary picture reads the mode from here: the shared resolver (data/pictures.ts), the
   React picture component (components/vocabemoji.tsx) and the page painter (games/drawmode.tsx).
   A student tablet is set once with ?pics=emoji|draw|3d (kept on that device). */
import { useSyncExternalStore } from 'react';
import { store } from './core';

export type PicMode = 'draw' | 'emoji' | '3d';
const MODES: PicMode[] = ['emoji', 'draw', '3d'];
export const isPicMode = (v: unknown): v is PicMode => typeof v === 'string' && (MODES as string[]).includes(v);

function readMode(): PicMode {
  try { const q = new URLSearchParams(window.location.search).get('pics'); if (isPicMode(q)) store.set('pics', q); } catch { /* no window */ }
  const v = store.get<string>('pics', '3d'); // 🧊 3D is the default from 2026-10-28
  return isPicMode(v) ? v : '3d';
}

let mode: PicMode = readMode();
const subs = new Set<() => void>();

export const getPicMode = (): PicMode => mode;
/** change the mode on this device; every subscriber (React pictures, the page painter, the gallery) updates at once */
export function setPicModeValue(m: PicMode) {
  if (!isPicMode(m)) return;
  if (m !== mode) { mode = m; store.set('pics', m); }
  subs.forEach(f => { try { f(); } catch { /* one bad listener must not stop the others */ } });
}
export function onPicMode(f: () => void): () => void { subs.add(f); return () => { subs.delete(f); }; }
/** React: the current picture mode (re-renders when the teacher switches) */
export function usePicMode(): PicMode { return useSyncExternalStore(onPicMode, getPicMode, () => '3d' as PicMode); }

export const PIC_MODE_LABEL: Record<PicMode, string> = { emoji: '😀 Emoji', draw: '✏️ Drawings', '3d': '🧊 3D' };
