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

  it('Stop & Go: starts on red with GO pulsing; GO turns the light green; STOP turns it red', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-stopgo'));
    const light = screen.getByTestId('mtg-light');
    expect(light.className).toContain('is-red');
    expect(screen.getByTestId('mtg-go').className).toContain('is-want');
    expect(screen.getByTestId('mtg-hint').textContent).toContain('Tap');
    fireEvent.click(screen.getByTestId('mtg-go'));
    expect(light.className).toContain('is-green');
    expect(screen.getByTestId('mtg-go').className).not.toContain('is-want');
    fireEvent.click(screen.getByTestId('mtg-stop'));
    expect(light.className).toContain('is-yellow');
    act(() => { vi.advanceTimersByTime(600); });
    expect(light.className).toContain('is-red');
    // tapping the traffic light itself also works
    fireEvent.click(light);
    expect(light.className).toContain('is-green');
  });

  it('Car Wash: scrubbing every mud spot wins a star', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-wash'));
    const spots = screen.getAllByTestId(/^mtg-mud-/);
    expect(spots.length).toBeGreaterThanOrEqual(2);
    for (const sp of spots) fireEvent.click(sp);
    act(() => { vi.advanceTimersByTime(800); });
    expect(screen.getByTestId('vgm-stars').textContent).toContain('1');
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
