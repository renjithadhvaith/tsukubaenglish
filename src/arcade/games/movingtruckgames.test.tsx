import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { PARADE_TOTAL_MS, VehicleGames } from './VehicleGames';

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

  it('Stop & Go: the ducks wait (pacing, then hopping) until STOP, and only then cross; GO while they cross says wait', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-stopgo'));
    const ducks = () => screen.getByTestId('mtg-ducks');
    expect(ducks().className).toContain('is-pacing');
    expect(screen.getByTestId('mtg-light').className).toContain('want-go');
    fireEvent.click(screen.getByTestId('mtg-go'));
    expect(screen.getByTestId('mtg-light').className).toContain('is-green');
    // drive until the ducks are reached: they wait at the kerb, they do NOT cross yet
    // (one frame per act, so React re-renders between frames like a real browser)
    for (let f = 0; f < 80; f++) act(() => { vi.advanceTimersByTime(16); });
    expect(ducks().className).toContain('is-waiting');
    expect(ducks().className).not.toContain('is-crossing');
    fireEvent.click(screen.getByTestId('mtg-stop'));
    expect(ducks().className).toContain('is-crossing');
    // GO too early: still red, and the hint keeps saying the ducks are crossing
    fireEvent.click(screen.getByTestId('mtg-go'));
    act(() => { vi.advanceTimersByTime(600); });
    expect(screen.getByTestId('mtg-light').className).toContain('is-red');
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.queryByTestId('mtg-ducks')).toBeNull();
    expect(screen.getByTestId('mtg-go').className).toContain('is-want');
  });

  it('Pattern Train: the parade shows each vehicle 3 times first, then the short puzzle; a wrong pick replays it', () => {
    vi.useFakeTimers();
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-pattern'));
    expect(screen.getByTestId('vgm-parade')).toBeTruthy();
    expect(screen.queryByTestId('vgm-pattern-row')).toBeNull();
    act(() => { vi.advanceTimersByTime(PARADE_TOTAL_MS + 50); });
    const parade = screen.queryByTestId('vgm-parade');
    expect(parade).toBeNull();
    const row = screen.getByTestId('vgm-pattern-row');
    expect(row.querySelectorAll('.vgm-pat-slot').length).toBe(4);
    // a wrong answer brings the parade back
    const h = row.querySelectorAll('.vgm-pat-slot');
    expect(h.length).toBe(4);
    const choices = screen.getAllByTestId(/^vgm-choice-/);
    const target = row.querySelector('.vgm-pair:nth-child(1) .vgm-pat-slot:nth-child(2)')?.getAttribute('data-v');
    expect(target).toBeTruthy();
    const wrong = choices.find((c) => c.getAttribute('data-testid') !== `vgm-choice-${target}`)!;
    fireEvent.click(wrong);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByTestId('vgm-parade')).toBeTruthy();
    // the Play button skips straight to the puzzle
    fireEvent.click(screen.getByTestId('vgm-parade-skip'));
    expect(screen.getByTestId('vgm-pattern-row')).toBeTruthy();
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
