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

  it('supports Count, Shadow Match, Pattern Train, and First Letter games and awards stars', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);

    // Starts at 0 stars in Count Trucks
    expect(screen.getByTestId('vgm-stars').textContent).toContain('0');

    // Switch to Shadow Match and tap the matching vehicle (seed=2 -> fire-truck)
    fireEvent.click(screen.getByTestId('vgm-mode-shadow'));
    const targetBtn = screen.getByTestId('vgm-choice-fire-truck');
    fireEvent.click(targetBtn);
    expect(screen.getByTestId('vgm-stars').textContent).toContain('1');

    act(() => {
      vi.advanceTimersByTime(1300);
    });

    // Switch to Pattern Train and First Letter
    fireEvent.click(screen.getByTestId('vgm-mode-pattern'));
    expect(screen.getByText(/What comes next in the parade/i)).toBeTruthy();

    fireEvent.click(screen.getByTestId('vgm-mode-abc'));
    expect(screen.getByText(/Which vehicle starts with/i)).toBeTruthy();
  });
});
