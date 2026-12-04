import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { VehicleGarage, VEHICLES } from './VehicleGarage';
import { VehicleGames } from './VehicleGames';
import { setVehicleArtMode } from './vehicleSprites';

vi.mock('../lib/speech', () => ({
  say: vi.fn(),
  speakLine: vi.fn(),
  stopSpeech: vi.fn(),
}));

afterEach(() => {
  cleanup();
  setVehicleArtMode('studio');
  vi.useRealTimers();
});

describe('🚛 Little Explorer World — VehicleGarage & VehicleGames', () => {
  it('lists all 14 vehicles, renders bundled 3D sprites by default, toggles Cartoon SVGs, and moves on tap', () => {
    vi.useFakeTimers();
    const { container } = render(<VehicleGarage />);
    expect(VEHICLES.length).toBe(14);
    expect(screen.getAllByRole('tab').length).toBe(14);

    // Defaults to bundled 3D sprites on the main stage + inside all 14 picker cards (15 total)
    expect(container.querySelectorAll('img.vg-custom-img').length).toBe(15);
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
