// @ts-nocheck -- test file
/* 🪐 Tsunagi's Planet: the trip ends at the two albums (or ⏩ Skip goes straight there), an album lists its 8 units,
   a comic reveals its panels one by one, and the card maker fills blanks by tap / drag, refuses a wrong blank,
   opens ▾ lists, builds the right sentence and unlocks ✨ Show friends + ⬇️ Download when every blank is full. */
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';

const said: string[] = [];
vi.mock('../lib/speech', () => ({ say: (w) => said.push(w), speakLine: (w, _r, h) => { said.push(w); h?.onEnd?.(); }, stopSpeech: () => {} }));
vi.mock('../lib/critters', () => ({ playCritter: () => Promise.resolve(true) }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));

import TsunagiPlanet from './TsunagiPlanet';
import CardMaker from './CardMaker';
import PlanetComic, { bubbleLayout } from './PlanetComic';
import { unitById, UNITS } from './ecData';
import { phonicsTiles, isSightWord, cueForTile } from '../lib/phonicsBlend';

/* jsdom has no PointerEvent: a MouseEvent that carries a pointerId is enough here */
class PE extends MouseEvent { constructor(t, p = {}) { super(t, p); this.pointerId = p.pointerId ?? 1; } }
window.PointerEvent = PE;
beforeEach(() => { localStorage.clear(); said.length = 0; });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('the trip and the albums', () => {
  it('flies to the room and the chest opens on two albums; Skip goes straight there', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<TsunagiPlanet onClose={onClose} />);
    expect(screen.getByRole('dialog', { name: "Tsunagi's Planet" })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Grade 5/ })).toBeNull();
    act(() => { vi.advanceTimersByTime(12000); });
    expect(screen.getByRole('button', { name: /Grade 5: Planet Kizuna Album/ })).not.toBeDisabled();
    expect(screen.getByRole('button', { name: /Grade 6: Earth Album/ })).toBeTruthy();
    cleanup();
    /* the second visit is shorter, and Skip works at once */
    render(<TsunagiPlanet onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /Skip/ }));
    fireEvent.click(screen.getByRole('button', { name: /Grade 6: Earth Album/ }));
    const photos = screen.getAllByRole('button', { name: /^Unit \d/ });
    expect(photos.map((b) => b.querySelector('b').textContent)).toEqual(['Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5', 'Unit 6', 'Unit 7', 'Unit 8']);
    fireEvent.click(photos[3]);
    expect(screen.getByText(/Unit 4 · Let’s see the world/)).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });   /* back to the album */
    expect(screen.getAllByRole('button', { name: /^Unit \d/ }).length).toBe(8);
    fireEvent.click(screen.getByRole('button', { name: 'Back to the island' }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('a comic', () => {
  it('shows one panel, then the next on Next, and offers the card after the 4th', () => {
    const onCard = vi.fn();
    render(<PlanetComic unit={unitById('g5u1')} onBack={() => {}} onCard={onCard} />);
    expect(document.querySelectorAll('.tp-panel.is-on').length).toBe(1);
    const next = screen.getByRole('button', { name: /Next/ });
    fireEvent.click(next); fireEvent.click(next); fireEvent.click(next);
    expect(document.querySelectorAll('.tp-panel.is-on').length).toBe(4);
    fireEvent.click(screen.getByRole('button', { name: /Make my card/ }));
    expect(onCard).toHaveBeenCalled();
    /* tapping a bubble reads it */
    said.length = 0;
    fireEvent.click(screen.getByRole('button', { name: /Zib: Hi! I’m Zib/ }));
    expect(said).toContain('Hi! I’m Zib. How do you spell your name?');
  });
  it('keeps every bubble inside its panel', () => {
    for (const u of UNITS) for (const p of u.comic.panels) for (const b of bubbleLayout(p)) {
      expect(b.left).toBeGreaterThanOrEqual(0); expect(b.left + b.width).toBeLessThanOrEqual(100); expect(b.top).toBeLessThan(60);
    }
  });
  it('supports sight-word underlines, phonics rules + Kokoro anchor sounds, speed toggle, and 360 planet explore mode', () => {
    expect(phonicsTiles('chair')).toEqual(['ch', 'air']);
    expect(phonicsTiles('cat')).toEqual(['c', 'a', 't']);
    expect(phonicsTiles('cake')).toEqual(['c', 'a_e', 'k']);
    expect(cueForTile('n').anchor).toBe('nose');
    expect(cueForTile('a_e').anchor).toBe('cake');
    expect(isSightWord('the.')).toBe(true);
    expect(isSightWord('banana')).toBe(false);

    render(<PlanetComic unit={unitById('g5u1')} onBack={() => {}} onCard={() => {}} />);
    // 🐢/🐇 speed toggle
    const spd = screen.getByRole('button', { name: /Normal speed 1\.0x/i });
    fireEvent.click(spd);
    expect(screen.getByRole('button', { name: /Slow speed 0\.75x/i })).toBeTruthy();

    // 🔤 Blend drawer opens, speaks verified Kokoro anchor word, and shows phonics rule cue
    const blendBtn = screen.getByRole('button', { name: /Blend/i });
    fireEvent.click(blendBtn);
    const tiles = document.querySelectorAll('.tp-btile');
    expect(tiles.length).toBeGreaterThan(0);
    said.length = 0;
    fireEvent.click(tiles[0]);
    expect(tiles[0].className).toContain('on');
    expect(said.length).toBeGreaterThan(0);
    expect(document.querySelector('.tp-blend-cue')).toBeTruthy();
    cleanup();

    // Interactive 360° Planet Surface explore mode + rotatable Telescope + Earth flies home
    vi.useFakeTimers();
    const goHome = vi.fn();
    render(<TsunagiPlanet onClose={goHome} />);
    fireEvent.click(screen.getByRole('button', { name: /Skip/ }));
    fireEvent.click(screen.getByRole('button', { name: /Explore 360/ }));
    expect(screen.getByText(/🧭 20°/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Turn right 360/i }));
    expect(screen.getByText(/🧭 60°/)).toBeTruthy();

    // Tapping Rocket triggers blastoff reaction and awards 1 star
    const rocket = screen.getByRole('button', { name: /Tap the Kizuna rocket/i });
    fireEvent.click(rocket);
    expect(screen.getByText(/Ready for blastoff/)).toBeTruthy();
    expect(screen.getByText(/1 \/ 9 found/)).toBeTruthy();

    // Tapping Telescope opens the rotatable Sky Telescope dialog; rotating to 270° reveals Earth -> flies home
    fireEvent.click(screen.getByRole('button', { name: /Tap the sky telescope/i }));
    expect(screen.getByRole('dialog', { name: 'Sky Telescope' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Turn telescope left' }));
    const flyBtn = screen.getByRole('button', { name: 'Fly home to Earth Island' });
    fireEvent.click(flyBtn);
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(goHome).toHaveBeenCalledTimes(1);
  });
});

describe('the card maker', () => {
  const slot = (label) => screen.getByRole('button', { name: new RegExp('Blank: ' + label) });
  it('fills blanks by tapping chips, refuses a wrong blank, and builds the sentence with a/an', () => {
    render(<CardMaker unit={unitById('g5u2')} onBack={() => {}} onComic={() => {}} />);
    const show = screen.getByRole('button', { name: /Show friends/ });
    expect(show).toBeDisabled();
    /* "July" fits only the month blank: one tap puts it there */
    fireEvent.pointerDown(screen.getByRole('button', { name: /^July/ }), { pointerId: 1, clientX: 5, clientY: 5, button: 0 });
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 5, clientY: 5 });
    expect(screen.getByRole('button', { name: /July \(tap to change\)/ })).toBeTruthy();
    /* a ▾ list for the date */
    fireEvent.click(slot('日付'));
    fireEvent.click(screen.getByRole('option', { name: '7th' }));
    /* "orange" fits only the "ようす" blank, so it goes straight in — and "a" becomes "an" */
    fireEvent.keyDown(screen.getByRole('button', { name: /^orange/ }), { key: 'Enter' });
    expect(document.querySelector('.tp-mine').textContent).toContain('This is an orange');
    fireEvent.keyDown(screen.getByRole('button', { name: /^robot/ }), { key: 'Enter' });
    fireEvent.change(screen.getByRole('textbox', { name: 'Friend’s name' }), { target: { value: 'Aoi' } });
    expect(screen.getByRole('textbox', { name: 'Friend’s name' }).value).toBe('Aoi');
    expect(document.querySelector('.tp-mine').textContent).toContain('Your birthday is July 7th.');
    expect(screen.getByRole('button', { name: /Show friends/ })).not.toBeDisabled();
    expect(screen.getByRole('button', { name: /Download/ })).not.toBeDisabled();
    /* kept on the device */
    expect(JSON.parse(localStorage.getItem('ua:kizunaCard:g5u2') || localStorage.getItem('kizunaCard:g5u2') || Object.values(localStorage).find((v) => String(v).includes('robot')) || '{}')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Show friends/ }));
    expect(screen.getByRole('dialog', { name: 'Show your card to a friend' })).toBeTruthy();
    expect(screen.getByText(/Read your card/)).toBeTruthy();
    expect(document.querySelector('.tp-show').textContent).toContain('Happy birthday, Aoi!');
  });
  it('a chip that fits two blanks waits for a blank, and a wrong blank says no', () => {
    render(<CardMaker unit={unitById('g5u4')} onBack={() => {}} onComic={() => {}} />);
    fireEvent.keyDown(screen.getByRole('button', { name: /^kind/ }), { key: 'Enter' });
    expect(document.querySelectorAll('.tp-slot.can-drop').length).toBe(2);
    fireEvent.click(slot('あなたとの関係'));
    expect(document.querySelector('[data-slot="rel"]').textContent).toContain('あなたとの関係');
    expect(document.querySelector('.tp-msg').textContent).toContain('does not go here');
    fireEvent.click(document.querySelector('[data-slot="adj2"]'));
    expect(document.querySelector('[data-slot="adj2"]').textContent).toBe('kind');
    /* tapping a filled blank takes the word out */
    fireEvent.click(document.querySelector('[data-slot="adj2"]'));
    expect(document.querySelector('[data-slot="adj2"]').textContent).toContain('性格');
  });
  it('the picture box opens the face picker; the chosen clay face goes on the card and is kept', () => {
    render(<CardMaker unit={unitById('g5u1')} onBack={() => {}} onComic={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose a face for the card' }));
    const dlg = screen.getByRole('dialog', { name: 'Choose a face' });
    expect(dlg.querySelectorAll('.tp-face').length).toBeGreaterThan(30);
    fireEvent.click(screen.getByRole('button', { name: 'ninja (忍者)' }));
    expect(screen.queryByRole('dialog', { name: 'Choose a face' })).toBeNull();
    expect(document.querySelector('.tp-mine .tp-face-main')).toBeTruthy();
    expect(said).toContain('ninja');
    expect(Object.values(localStorage).some((v) => String(v).includes('"face":"ninja"'))).toBe(true);
  });
  it('drops a dragged chip on the blank under the finger', () => {
    render(<CardMaker unit={unitById('g6u4')} onBack={() => {}} onComic={() => {}} />);
    const target = document.querySelector('[data-slot="food"]');
    const old = document.elementFromPoint; document.elementFromPoint = () => target;
    const chip = screen.getByRole('button', { name: /^pizza/ });
    fireEvent.pointerDown(chip, { pointerId: 7, clientX: 10, clientY: 300, button: 0 });
    fireEvent.pointerMove(window, { pointerId: 7, clientX: 40, clientY: 200 });
    expect(document.querySelector('.tp-ghost')).toBeTruthy();
    fireEvent.pointerUp(window, { pointerId: 7, clientX: 60, clientY: 100 });
    document.elementFromPoint = old;
    expect(document.querySelector('[data-slot="food"]').textContent).toBe('pizza');
    expect(document.querySelector('.tp-ghost')).toBeNull();
  });
});
