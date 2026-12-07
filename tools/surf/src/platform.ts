const memoryStore = new Map<string, string>();

export const platform = {
  async loadBestStars(): Promise<number> {
    try {
      const pfStorage = undefined as any; // Learning Hub: browser storage only (no Pillowfort)
      if (pfStorage?.getItem) {
        const val = await Promise.race([
          pfStorage.getItem('sound_wave_surf_best_stars'),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
        ]);
        return val ? Math.max(0, parseInt(val, 10) || 0) : 0;
      }
      const local = window.localStorage.getItem('sound_wave_surf_best_stars');
      return local ? Math.max(0, parseInt(local, 10) || 0) : 0;
    } catch {
      const mem = memoryStore.get('sound_wave_surf_best_stars');
      return mem ? Math.max(0, parseInt(mem, 10) || 0) : 0;
    }
  },

  async saveBestStars(stars: number): Promise<void> {
    const str = String(Math.max(0, Math.floor(stars)));
    memoryStore.set('sound_wave_surf_best_stars', str);
    try {
      const pfStorage = undefined as any; // Learning Hub: browser storage only (no Pillowfort)
      if (pfStorage?.setItem) {
        await pfStorage.setItem('sound_wave_surf_best_stars', str);
        return;
      }
      window.localStorage.setItem('sound_wave_surf_best_stars', str);
    } catch {
      // Safe no-op in sandboxed iframes
    }
  },
};
