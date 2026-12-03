import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { VehicleGarage, VEHICLES } from './VehicleGarage';
import { VehicleGames } from './VehicleGames';

vi.mock('../lib/speech', () => ({
  say: vi.fn(),
  speakLine: vi.fn(),
  stopSpeech: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('🚛 Little Explorer World — VehicleGarage & VehicleGames', () => {
  it('lists all 14 vehicles and triggers movement on tap', () => {
    vi.useFakeTimers();
    render(<VehicleGarage />);
    expect(VEHICLES.length).toBe(14);
    expect(screen.getAllByRole('tab').length).toBe(14);

    // Switch to Rocket and tap it to trigger blast-off movement
    fireEvent.click(screen.getByRole('tab', { name: /Rocket/i }));
    const mainCar = screen.getByRole('button', { name: 'Tap Rocket' });
    fireEvent.click(mainCar);
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(mainCar.className).toContain('is-blast');
  });

  it('supports all 8 toddler logic games and cycles the 3-track Music Jukebox', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);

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
