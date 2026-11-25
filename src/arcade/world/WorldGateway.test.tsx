import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

/* who is looking: changed per test */
const who = { teacher: false, universeRow: null as null | { enabled: boolean }, preview: false, open: ['g5', 'g5/u1'] as string[] };
vi.mock('../lib/locks', () => ({
  useLocks: () => ({
    ready: true, teacher: who.teacher, online: false, cloud: true,
    rows: who.universeRow ? { 'home#universe': { id: 'home#universe', enabled: who.universeRow.enabled, open_until: null } } : {},
    isOpen: (id: string) => who.open.includes(id),
  }),
}));
vi.mock('../lib/view', async orig => ({ ...(await orig<typeof import('../lib/view')>()), useStudentPreview: () => who.preview }));
const goSpy = vi.fn();
vi.mock('../lib/router', async orig => ({ ...(await orig<typeof import('../lib/router')>()), go: (p: string) => goSpy(p) }));
vi.mock('../components/tsunagiday/open', () => ({ openTsunagiDay: vi.fn() }));
vi.mock('../components/open', () => ({ openTsunagiPlanet: vi.fn() }));
/* No background downloads may outlive a test: CI (PR #30) failed once when the real Fun Zone (funzone → esQuiz →
   jhsQuiz) was still loading after the test environment had been torn down. The stand-ins resolve at once. */
vi.mock('../games/funzone', () => ({ FunZone: () => null }));
vi.mock('./paper/stage2d', () => ({ createStage: () => null }));   /* jsdom has no canvas: the plain paper sheet */

import { SEASON_STORAGE_KEY, WorldGateway, advanceSeason, seasonForDate } from './WorldGateway';
import { FunZoneCard, requestFunZone } from '../games/homecards';
import { openTsunagiDay } from '../components/tsunagiday/open';

beforeEach(() => { who.teacher = false; who.universeRow = { enabled: false }; who.preview = false; who.open = ['g5', 'g5/u1']; });
afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); location.hash = ''; });
/* 25 Nov 2026: Updated comment for pop-up book intro order — when a 2D canvas is present on the first visit in a
   session, the world unfolds first (`data-intro="world"`) and the title/signs/bubble follow (`data-intro="words"` →
   `"done"`). Here in jsdom (`createStage: () => null`, plain paper sheet), there is no canvas fold so `data-intro`
   goes straight to `"done"` as soon as `data-ready="1"`. Full canvas intro order is tested in gatewayAtomicReveal.test.tsx. */
const shown = () => waitFor(() => expect(screen.getByTestId('world-gateway').dataset['ready']).toBe('1'));

describe('🗺️ World Gateway (the entrance of the Learning Universe)', () => {
  it('shows six bilingual signboards over the paper world, and works without a canvas (plain paper sheet)', async () => {
    render(<WorldGateway />);
    for (const id of ['home', 'library', 'arcade', 'rivers', 'discovery', 'map']) expect(screen.getByTestId('wg-isle-' + id)).toBeInTheDocument();
    await shown();
    expect(screen.getByRole('button', { name: /Learning Library \(まなびの図書館\)/ })).toBeInTheDocument();
    await waitFor(() => expect(document.querySelector('.wg-map')!.className).toContain('is-plain'));
  });

  it('a student with the 🌌 switch on sees the three Universe places open', () => {
    render(<WorldGateway />);
    for (const id of ['rivers', 'discovery', 'map']) expect(screen.getByTestId('wg-isle-' + id).className).not.toContain('is-locked');
    fireEvent.click(screen.getByTestId('wg-isle-rivers'));
    fireEvent.click(screen.getByTestId('wg-link-rivers'));
    expect(goSpy).toHaveBeenCalledWith('universe/rivers');
  });

  it('no grade open yet: the Library is closed, with a bilingual note and no links', () => {
    who.open = [];
    render(<WorldGateway />);
    expect(screen.getByTestId('wg-isle-library').className).toContain('is-locked');
    fireEvent.click(screen.getByTestId('wg-isle-library'));
    const note = screen.getByTestId('wg-mist-note');
    expect(note.textContent).toContain('when your teacher opens a grade');
    expect(note.textContent).toContain('先生');
    expect(screen.getByTestId('wg-board').querySelectorAll('.wg-link')).toHaveLength(0);
    expect(screen.getByTestId('wg-gama').textContent).toContain('Not open yet. Ask your teacher!');
  });

  it('if the 🌌 switch is off (only reachable by a teacher previewing), those places stay closed', async () => {
    who.universeRow = { enabled: true };
    render(<WorldGateway />);
    await shown();
    for (const id of ['rivers', 'discovery', 'map']) expect(screen.getByTestId('wg-isle-' + id).className).toContain('is-locked');
    expect(screen.getByRole('button', { name: /Discovery Hut .*not open yet/ })).toBeInTheDocument();
  });

  it('the teacher sees every place open and is told when students cannot open them', () => {
    who.teacher = true; who.universeRow = { enabled: true };
    render(<WorldGateway />);
    for (const id of ['rivers', 'discovery', 'map']) expect(screen.getByTestId('wg-isle-' + id).className).not.toContain('is-locked');
    expect(screen.getByTestId('wg-teacher-note').textContent).toMatch(/Students cannot open Learning Rivers/);
    fireEvent.click(screen.getByTestId('wg-isle-map'));
    fireEvent.click(screen.getByTestId('wg-link-curriculum'));
    expect(goSpy).toHaveBeenCalledWith('universe/map');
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

  it('Home Village goes back to the real Home page', () => {
    render(<WorldGateway />);
    fireEvent.click(screen.getByTestId('wg-isle-home'));
    fireEvent.click(screen.getByTestId('wg-link-home'));
    expect(goSpy).toHaveBeenCalledWith('');
  });

  it('the Fun Zone button goes Home and asks the existing Fun Zone card to open (no second Fun Zone)', () => {
    render(<WorldGateway />);
    fireEvent.click(screen.getByTestId('wg-isle-arcade'));
    fireEvent.click(screen.getByTestId('wg-link-funzone'));
    expect(goSpy).toHaveBeenCalledWith('');
    expect(sessionStorage.getItem('ua.funzone.request')).toBeTruthy();
    expect(document.querySelectorAll('.fz-zone')).toHaveLength(0);
  });

  it('…and the Fun Zone card on Home opens itself once for that request, then never again', async () => {
    requestFunZone();
    const { unmount } = render(<FunZoneCard />);
    expect(await screen.findByRole('button', { name: 'Loading…' })).toBeDisabled();   /* the card switched to opening its Fun Zone */
    expect(sessionStorage.getItem('ua.funzone.request')).toBeNull();
    unmount();
    render(<FunZoneCard />);
    expect(screen.getByRole('button', { name: 'Play ▶' })).not.toBeDisabled();   /* Home as before */
  });

  it('the comics open with their own existing openers', () => {
    render(<WorldGateway />);
    fireEvent.click(screen.getByTestId('wg-isle-library'));
    fireEvent.click(screen.getByTestId('wg-link-day'));
    expect(openTsunagiDay).toHaveBeenCalled();
  });

  it('Gama-chan reacts when a place is chosen, and the board says how it connects', async () => {
    render(<WorldGateway />);
    await shown();
    expect(screen.getByTestId('wg-gama').textContent).toContain('Where shall we go?');
    fireEvent.click(screen.getByTestId('wg-isle-arcade'));
    expect(screen.getByTestId('wg-gama').dataset['at']).toBe('arcade');
    expect(screen.getByTestId('wg-gama').textContent).toContain("Let's play!");
    const board = screen.getByTestId('wg-board-arcade');
    expect(board.textContent).toContain('How it connects');
    expect(board.textContent).toContain("Every unit's words become its games.");
    fireEvent.click(screen.getAllByRole('button', { name: /Learning Library/ }).find(b => b.classList.contains('wg-conn-go'))!);
    expect(screen.getByTestId('wg-board-library')).toBeInTheDocument();
  });

  it('keyboard: arrows move between signboards, Enter chooses, Escape closes the board', () => {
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

  it('classroom projector (?view=projector) always uses the wide layout', () => {
    location.hash = '#/universe?view=projector';
    const { container } = render(<WorldGateway />);
    expect(container.querySelector('.wg-root')!.className).toContain('wg-projector');
    expect(screen.getByTestId('world-gateway').dataset['layout']).toBe('wide');
  });

  it('dark theme re-lights the same world at dusk, and narrow screens switch to the tall phone layout', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    const origClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 390 });
    try {
      const { container } = render(<WorldGateway />);
      const root = screen.getByTestId('world-gateway');
      expect(container.querySelector('.wg-root')!.className).toContain('wg-dusk');
      expect(root.dataset['layout']).toBe('tall');
    } finally {
      if (origClientWidth) Object.defineProperty(HTMLElement.prototype, 'clientWidth', origClientWidth);
      else delete (HTMLElement.prototype as any).clientWidth;
      act(() => { document.documentElement.removeAttribute('data-theme'); });
    }
  });

  it('first visit uses real Japan season for the date, then cycles spring → summer → autumn → winter → spring in localStorage', () => {
    expect(seasonForDate(new Date('2026-04-10T03:00:00Z'))).toBe('spring');
    expect(seasonForDate(new Date('2026-07-20T03:00:00Z'))).toBe('summer');
    expect(seasonForDate(new Date('2026-11-25T03:00:00Z'))).toBe('autumn');
    expect(seasonForDate(new Date('2026-01-15T03:00:00Z'))).toBe('winter');

    localStorage.clear();
    expect(advanceSeason(new Date('2026-04-10T03:00:00Z'))).toBe('spring');
    expect(localStorage.getItem(SEASON_STORAGE_KEY)).toBe('spring');
    expect(advanceSeason()).toBe('summer');
    expect(advanceSeason()).toBe('autumn');
    expect(advanceSeason()).toBe('winter');
    expect(advanceSeason()).toBe('spring');
  });

  it('teacher season picker is hidden from students (and student preview), and lets teachers show any season on purpose', async () => {
    // 1. Student never sees the picker
    who.teacher = false;
    const { unmount } = render(<WorldGateway />);
    await shown();
    expect(screen.queryByTestId('wg-season-picker')).toBeNull();
    unmount();

    // 2. Teacher in Student Preview also never sees the picker
    who.teacher = true;
    who.preview = true;
    const { unmount: unmountPv } = render(<WorldGateway />);
    await shown();
    expect(screen.queryByTestId('wg-season-picker')).toBeNull();
    unmountPv();

    // 3. Teacher sees 🌸 ☀️ 🍁 ⛄ + Auto and can switch seasons with bilingual seasonal greetings
    who.teacher = true;
    who.preview = false;
    render(<WorldGateway />);
    await shown();
    const picker = screen.getByTestId('wg-season-picker');
    expect(picker).toBeInTheDocument();
    expect(screen.getByTestId('wg-season-auto').getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(screen.getByTestId('wg-season-winter'));
    expect(screen.getByTestId('world-gateway').dataset['season']).toBe('winter');
    expect(screen.getByTestId('wg-season-winter').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTestId('wg-gama').textContent).toContain("It's winter! Where shall we go?");
    expect(screen.getByTestId('wg-gama').textContent).toContain('冬だね！どこへ行こうか？');

    fireEvent.click(screen.getByTestId('wg-season-spring'));
    expect(screen.getByTestId('world-gateway').dataset['season']).toBe('spring');
    expect(screen.getByTestId('wg-gama').textContent).toContain("It's spring! Where shall we go?");
    expect(screen.getByTestId('wg-gama').textContent).toContain('春だね！どこへ行こうか？');

    fireEvent.click(screen.getByTestId('wg-season-auto'));
    expect(screen.getByTestId('wg-season-auto').getAttribute('aria-pressed')).toBe('true');
  });
});
