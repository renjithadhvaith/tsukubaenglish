import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

/* who is looking: changed per test */
const who = { teacher: false, universeRow: null as null | { enabled: boolean } , preview: false };
vi.mock('../lib/locks', () => ({
  useLocks: () => ({
    ready: true, teacher: who.teacher, online: false, cloud: true,
    rows: who.universeRow ? { 'home#universe': { id: 'home#universe', enabled: who.universeRow.enabled, open_until: null } } : {},
    isOpen: (id: string) => id === 'g5' || id === 'g5/u1',
  }),
}));
vi.mock('../lib/view', async orig => ({ ...(await orig<typeof import('../lib/view')>()), useStudentPreview: () => who.preview }));
const goSpy = vi.fn();
vi.mock('../lib/router', async orig => ({ ...(await orig<typeof import('../lib/router')>()), go: (p: string) => goSpy(p) }));
vi.mock('../components/tsunagiday/open', () => ({ openTsunagiDay: vi.fn() }));
vi.mock('../components/open', () => ({ openTsunagiPlanet: vi.fn() }));

import { WorldGateway } from './WorldGateway';
import { FunZoneCard, OPEN_FUNZONE_EVENT, openFunZone } from '../games/homecards';
import { openTsunagiDay } from '../components/tsunagiday/open';

const setReduced = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as any;
};

beforeEach(() => { who.teacher = false; who.universeRow = null; who.preview = false; setReduced(false); document.documentElement.classList.add('ua-juice'); });
afterEach(() => { cleanup(); localStorage.clear(); vi.clearAllMocks(); vi.useRealTimers(); });

describe('🗺️ World Gateway on Home', () => {
  it('a student sees six islands; the three 🌌 ones are in the mist with a bilingual note and no way in', () => {
    render(<WorldGateway />);
    for (const id of ['home', 'library', 'arcade', 'rivers', 'discovery', 'map']) expect(screen.getByTestId('wg-isle-' + id)).toBeInTheDocument();
    for (const id of ['rivers', 'discovery', 'map']) expect(screen.getByTestId('wg-isle-' + id).className).toContain('is-locked');
    expect(screen.getByTestId('wg-isle-library').className).not.toContain('is-locked');
    fireEvent.click(screen.getByTestId('wg-isle-discovery'));
    const note = screen.getByTestId('wg-mist-note');
    expect(note.textContent).toContain('Your teacher can open it');
    expect(note.textContent).toContain('先生');
    expect(screen.getByTestId('wg-board').querySelectorAll('.wg-link')).toHaveLength(0);
    expect(screen.queryByTestId('wg-teacher-note')).toBeNull();
  });

  it('the 🌌 switch (home#universe enabled = false) opens the islands for students', () => {
    who.universeRow = { enabled: false };
    render(<WorldGateway />);
    expect(screen.getByTestId('wg-isle-rivers').className).not.toContain('is-locked');
    fireEvent.click(screen.getByTestId('wg-isle-rivers'));
    fireEvent.click(screen.getByTestId('wg-link-rivers'));
    expect(goSpy).toHaveBeenCalledWith('universe/rivers');
  });

  it('the teacher sees every island open, and is told that students still see mist', () => {
    who.teacher = true;
    render(<WorldGateway />);
    for (const id of ['rivers', 'discovery', 'map']) expect(screen.getByTestId('wg-isle-' + id).className).not.toContain('is-locked');
    expect(screen.getByTestId('wg-teacher-note').textContent).toMatch(/Students see .* in the mist/);
    fireEvent.click(screen.getByTestId('wg-isle-map'));
    fireEvent.click(screen.getByTestId('wg-link-curriculum'));
    expect(goSpy).toHaveBeenCalledWith('universe/map');
  });

  it('"Preview as student" shows the teacher the mist again', () => {
    who.teacher = true; who.preview = true;
    render(<WorldGateway />);
    expect(screen.getByTestId('wg-isle-map').className).toContain('is-locked');
    expect(screen.queryByTestId('wg-teacher-note')).toBeNull();
  });

  it('only open grades and units are offered, and Schwa Heist starts in an open unit', () => {
    render(<WorldGateway />);
    fireEvent.click(screen.getByTestId('wg-isle-library'));
    expect(screen.getByTestId('wg-link-grade-g5')).toBeInTheDocument();
    expect(screen.queryByTestId('wg-link-grade-g6')).toBeNull();
    fireEvent.click(screen.getByTestId('wg-isle-arcade'));
    fireEvent.click(screen.getByTestId('wg-link-schwa'));
    expect(goSpy).toHaveBeenCalledWith('g5/u1/ghost');
  });

  it('the Fun Zone button asks the existing Fun Zone card to open (no second Fun Zone)', () => {
    const heard = vi.fn(); window.addEventListener(OPEN_FUNZONE_EVENT, heard);
    render(<WorldGateway />);
    fireEvent.click(screen.getByTestId('wg-isle-arcade'));
    fireEvent.click(screen.getByTestId('wg-link-funzone'));
    expect(heard).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('.fz-zone')).toHaveLength(0);
    window.removeEventListener(OPEN_FUNZONE_EVENT, heard);
  });

  it('…and the existing Fun Zone card on Home answers that event by opening itself', async () => {
    render(<FunZoneCard />);
    expect(screen.getByRole('button', { name: /Play/ })).not.toBeDisabled();
    act(() => { openFunZone(); });
    /* it switches to its open state at once (the busy card while the games download, then the Fun Zone itself) */
    expect(await screen.findByRole('button', { name: 'Loading…' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Play ▶' })).toBeNull();
  });

  it('the comics open with their own existing openers', () => {
    render(<WorldGateway />);
    fireEvent.click(screen.getByTestId('wg-isle-library'));
    fireEvent.click(screen.getByTestId('wg-link-day'));
    expect(openTsunagiDay).toHaveBeenCalled();
  });

  it('Gama-chan walks to the island and reacts; the island\'s links light up', () => {
    vi.useFakeTimers();
    const { container } = render(<WorldGateway />);
    const gama = screen.getByTestId('wg-gama');
    expect(gama.dataset['at']).toBe('home');
    fireEvent.click(screen.getByTestId('wg-isle-arcade'));
    expect(gama.dataset['at']).toBe('arcade');
    expect(gama.querySelector('.gc-rig')!.getAttribute('data-anim')).toBe('walk');
    act(() => { vi.advanceTimersByTime(950); });
    expect(gama.querySelector('.gc-rig')!.getAttribute('data-anim')).toBe('celebrate');
    expect(gama.textContent).toContain("Let's play!");
    expect(container.querySelector('[data-conn="library>arcade"]')!.getAttribute('class')).toContain('is-on');
    expect(container.querySelector('[data-conn="rivers>map"]')!.getAttribute('class')).toContain('is-off');
  });

  it('reduce motion: no walking, Gama-chan arrives at once and holds still', () => {
    setReduced(true);
    const { container } = render(<WorldGateway />);
    expect(container.querySelector('.wg-root')!.className).toContain('wg-still');
    fireEvent.click(screen.getByTestId('wg-isle-library'));
    const rig = screen.getByTestId('wg-gama').querySelector('.gc-rig')!;
    expect(rig.getAttribute('data-anim')).toBe('look');
    expect(rig.className).toContain('is-paused');
  });

  it('Effects off behaves the same way', () => {
    localStorage.setItem('unitarcade.juiceOn', 'false');
    const { container } = render(<WorldGateway />);
    expect(container.querySelector('.wg-root')!.className).toContain('wg-still');
  });

  it('keyboard: arrows move between islands, Enter chooses, Escape closes the signboard', () => {
    render(<WorldGateway />);
    const home = screen.getByTestId('wg-isle-home');
    home.focus();
    fireEvent.keyDown(home, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(screen.getByTestId('wg-isle-library'));
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(screen.getByTestId('wg-isle-map'));
    fireEvent.click(document.activeElement!);
    expect(screen.getByTestId('wg-board-map')).toBeInTheDocument();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(screen.queryByTestId('wg-board-map')).toBeNull();
  });

  it('every island button has a bilingual accessible name and says when it is misty', () => {
    render(<WorldGateway />);
    expect(screen.getByRole('button', { name: /Learning Library \(まなびの図書館\)/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Discovery Island .*in the mist/ })).toBeInTheDocument();
  });

  it('classroom projector (?view=projector) always uses the wide map', () => {
    location.hash = '#/?view=projector';
    const { container } = render(<WorldGateway />);
    expect(container.querySelector('.wg-root')!.className).toContain('wg-projector');
    expect(screen.getByTestId('world-gateway').dataset['layout']).toBe('wide');
    location.hash = '';
  });
});
