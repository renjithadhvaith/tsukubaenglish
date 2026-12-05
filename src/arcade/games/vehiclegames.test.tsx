import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { VehicleGarage, VEHICLES } from './VehicleGarage';
import { VehicleGames } from './VehicleGames';
import { VEHICLE_SPRITES, VEHICLE_THUMBS, loadedSpriteUrls, setVehicleArtMode } from './vehicleSprites';

vi.mock('../lib/speech', () => ({
  say: vi.fn(),
  speakLine: vi.fn(),
  stopSpeech: vi.fn(),
}));

afterEach(() => {
  cleanup();
  loadedSpriteUrls.clear();
  setVehicleArtMode('studio');
  vi.useRealTimers();
});

describe('🚛 Little Explorer World — VehicleGarage & VehicleGames', () => {
  it('lists all 14 vehicles, shows SVG placeholders until thumbs/stage load, toggles Cartoon SVGs, and moves on tap', () => {
    vi.useFakeTimers();
    const { container } = render(<VehicleGarage />);
    expect(VEHICLES.length).toBe(14);
    expect(screen.getAllByRole('tab').length).toBe(14);

    // Stage uses full sprite (480x360 eager fetchpriority=high), cards use light thumbs (200x150 lazy)
    const imgs = Array.from(container.querySelectorAll('img.vg-custom-img')) as HTMLImageElement[];
    expect(imgs.length).toBe(15);
    const stageImg = imgs[0]!;
    expect(stageImg.getAttribute('src')).toBe(VEHICLE_SPRITES['dump-truck']);
    expect(stageImg.getAttribute('loading')).toBe('eager');
    expect(stageImg.getAttribute('fetchpriority')).toBe('high');
    expect(stageImg.getAttribute('width')).toBe('480');
    expect(stageImg.getAttribute('height')).toBe('360');

    const thumbImg = imgs[1]!;
    expect(thumbImg.getAttribute('src')).toBe(VEHICLE_THUMBS['dump-truck']);
    expect(thumbImg.getAttribute('loading')).toBe('lazy');
    expect(thumbImg.getAttribute('decoding')).toBe('async');
    expect(thumbImg.getAttribute('width')).toBe('200');
    expect(thumbImg.getAttribute('height')).toBe('150');

    // Placeholder SVG renders immediately so zero cards are blank before images finish loading
    expect(container.querySelectorAll('svg.vg-art-placeholder').length).toBe(15);
    fireEvent.load(stageImg);
    expect(stageImg.className).toContain('is-ready');
    expect(container.querySelectorAll('svg.vg-art-placeholder').length).toBe(14);

    const styleBtn = screen.getByTestId('vg-style-btn');
    expect(styleBtn.textContent).toContain('3D Trucks');

    // Toggle to Cartoon SVG mode and back to 3D Trucks
    fireEvent.click(styleBtn);
    expect(styleBtn.textContent).toContain('Cartoon');
    expect(container.querySelectorAll('svg.vg-svg').length).toBe(15);
    expect(container.querySelectorAll('img.vg-custom-img').length).toBe(0);

    fireEvent.click(styleBtn);
    expect(styleBtn.textContent).toContain('3D Trucks');
    expect(container.querySelectorAll('img.vg-custom-img').length).toBe(15);

    // Switch to Rocket and tap it to trigger blast-off movement
    fireEvent.click(screen.getByRole('tab', { name: /Rocket/i }));
    const mainCar = screen.getByRole('button', { name: 'Tap Rocket' });
    fireEvent.click(mainCar);
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(mainCar.className).toContain('is-blast');
  });

  it('supports all 8 toddler logic games, toggles 3D/Cartoon style, and cycles the 3-track Music Jukebox', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);

    // Toggle shared 3D / Cartoon style from the mini-games HUD
    const styleBtn = screen.getByTestId('vgm-style-btn');
    expect(styleBtn.textContent).toContain('3D');
    fireEvent.click(styleBtn);
    expect(styleBtn.textContent).toContain('Cartoon');
    fireEvent.click(styleBtn);
    expect(styleBtn.textContent).toContain('3D');

    // Cycle 3-track Music Jukebox: Off -> Sunny Parade -> Truck Bounce -> Starlight -> Off
    const musicBtn = screen.getByTestId('vgm-music-btn');
    expect(musicBtn.textContent).toContain('Music');
    fireEvent.click(musicBtn);
    expect(musicBtn.textContent).toContain('Sunny Parade');
    fireEvent.click(musicBtn);
    expect(musicBtn.textContent).toContain('Truck Bounce');
    fireEvent.click(musicBtn);
    expect(musicBtn.textContent).toContain('Starlight');
    fireEvent.click(musicBtn);
    expect(musicBtn.textContent).toBe('🎵 Music');

    // Shadow Match (seed=2 -> fire-truck) awards a star
    fireEvent.click(screen.getByTestId('vgm-mode-shadow'));
    fireEvent.click(screen.getByTestId('vgm-choice-fire-truck'));
    expect(screen.getByTestId('vgm-stars').textContent).toContain('1');
    act(() => {
      vi.advanceTimersByTime(1300);
    });

    // Pattern Train & First Letter
    fireEvent.click(screen.getByTestId('vgm-mode-pattern'));
    expect(screen.getByText(/What comes next in the parade/i)).toBeTruthy();
    fireEvent.click(screen.getByTestId('vgm-mode-abc'));
    expect(screen.getByText(/Which vehicle starts with/i)).toBeTruthy();

    // Big or Small (seed=6 -> even -> biggest)
    fireEvent.click(screen.getByTestId('vgm-mode-size'));
    expect(screen.getByText(/Tap the BIGGEST/i)).toBeTruthy();
    fireEvent.click(screen.getByTestId('vgm-size-big'));
    expect(screen.getByTestId('vgm-stars').textContent).toContain('2');
    act(() => {
      vi.advanceTimersByTime(1300);
    });

    // Right Truck for the Job
    fireEvent.click(screen.getByTestId('vgm-mode-job'));
    expect(document.querySelector('.vgm-job-card')).toBeTruthy();

    // Color Garage
    fireEvent.click(screen.getByTestId('vgm-mode-color'));
    expect(screen.getByText(/into the Garage/i)).toBeTruthy();

    // Odd One Out
    fireEvent.click(screen.getByTestId('vgm-mode-odd'));
    expect(document.querySelector('.vgm-odd-banner')).toBeTruthy();
  });
});

describe('Color Garage colours match the pictures (Dec 2026)', () => {
  it('tags the Monster Truck orange, not purple, and gives each round one right answer', async () => {
    const { COLOR_ROUNDS } = await import('./VehicleGames');
    expect(COLOR_ROUNDS.find((r) => r.match === 'monster-truck')?.colorName).toBe('Orange');
    expect(COLOR_ROUNDS.some((r) => r.colorName === 'Purple')).toBe(false);
    for (const r of COLOR_ROUNDS) expect(r.others).not.toContain(r.match);
    /* orange vehicles never sit beside the orange answer (crane, dump truck, bulldozer, excavator, helicopter, school bus) */
    const orange = COLOR_ROUNDS.find((r) => r.colorName === 'Orange')!;
    expect(orange.others.some((o) => ['crane', 'dump-truck', 'bulldozer', 'excavator', 'helicopter', 'school-bus'].includes(o))).toBe(false);
  });
});
