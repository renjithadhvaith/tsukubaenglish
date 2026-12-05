import React, { createContext, useContext, useEffect, useState } from 'react';
import { store } from './core';
import { setSfxVolume } from './sfx';
import { setSpeechEnabled } from './speech';

export type Settings = {
  sound: boolean; volume: number; mode: 'tv' | 'tablet'; relax: boolean;
  speech: boolean; classSize: number; theme: '' | 'light' | 'dark';
};
function autoMode(): 'tv' | 'tablet' {
  try {
    const touch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
    return window.innerWidth >= 1200 && !touch ? 'tv' : 'tablet';
  } catch { return 'tablet'; }
}
const Ctx = createContext<{ s: Settings; update: (p: Partial<Settings>) => void }>(null as any);
export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>(() => ({
    sound: true, volume: 0.7, mode: autoMode(), relax: false, speech: false, classSize: 30, theme: '',
    ...store.get<Partial<Settings>>('settings', {}),
  }));
  const update = (p: Partial<Settings>) => setS(prev => { const n = { ...prev, ...p }; store.set('settings', n); return n; });
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('ua-tv', s.mode === 'tv');
    root.dataset['theme'] = s.theme === 'dark' ? 'dark' : 'light';   // light by default on every device, even one set to dark mode
    setSfxVolume(s.sound ? s.volume : 0);
    setSpeechEnabled(s.sound);
  }, [s]);
  return <Ctx.Provider value={{ s, update }}>{children}</Ctx.Provider>;
}
// Fallback when no provider is found (e.g. a hot reload swapped this module): read saved settings, save updates.
function fallback(): { s: Settings; update: (p: Partial<Settings>) => void } {
  const s: Settings = {
    sound: true, volume: 0.7, mode: autoMode(), relax: false, speech: false, classSize: 30, theme: '',
    ...store.get<Partial<Settings>>('settings', {}),
  };
  return { s, update: (p) => store.set('settings', { ...s, ...p }) };
}
export const useSettings = () => useContext(Ctx) ?? fallback();
