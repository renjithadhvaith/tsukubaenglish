import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { VehicleGames } from './VehicleGames';

vi.mock('../lib/speech', () => ({ say: vi.fn(), speakLine: vi.fn(), stopSpeech: vi.fn() }));

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('🛣️ Moving-truck games in Truck Play', () => {
  it('Catch the Truck: tapping a wrong truck gives no star, the asked-for truck gives one', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-catch'));
    const h = screen.getByRole('heading', { level: 2 }).textContent ?? '';
    const cars = screen.getAllByTestId(/^mtg-car-/);
    expect(cars.length).toBe(3);
    const target = cars.find((c) => h.includes(c.getAttribute('aria-label') ?? '§'))!;
    const wrong = cars.find((c) => c !== target)!;
    fireEvent.click(wrong);
    expect(screen.getByTestId('vgm-stars').textContent).toContain('0');
    fireEvent.click(target);
    expect(screen.getByTestId('vgm-stars').textContent).toContain('1');
  });

  it('Stop & Go: the light starts red and turns green when tapped, red again after a tap', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-stopgo'));
    const light = screen.getByTestId('mtg-light');
    expect(light.className).toContain('is-red');
    fireEvent.click(light);
    expect(light.className).toContain('is-green');
    fireEvent.click(light);
    expect(light.className).toContain('is-yellow');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(light.className).toContain('is-red');
  });

  it('Tunnel Guess: has a listen button and three choices; the right one wins a star', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-tunnel'));
    expect(screen.getByTestId('mtg-listen')).toBeTruthy();
    const choices = screen.getAllByTestId(/^vgm-choice-/);
    expect(choices.length).toBe(3);
    let won = false;
    for (const c of choices) {
      fireEvent.click(c);
      if ((screen.getByTestId('vgm-stars').textContent ?? '').includes('1')) { won = true; break; }
    }
    expect(won).toBe(true);
  });
});
