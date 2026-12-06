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

  const FAKE = { toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] } as const;
  const frames = (n: number) => { for (let f = 0; f < n; f++) act(() => { vi.advanceTimersByTime(16); }); };
  const lightOf = () => screen.getByTestId('mtg-light').className;
  const left = () => parseFloat((document.querySelector('.mtg-mover') as HTMLElement).style.left);

  it('Stop & Go: the light leads — red at first (GO does nothing), it turns green by itself, then GO drives', () => {
    vi.useFakeTimers(FAKE as never);
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-stopgo'));
    expect(lightOf()).toBe('mtg-light is-red');
    expect(screen.getByTestId('mtg-hint').textContent).toContain('Wait for the green light');
    fireEvent.click(screen.getByTestId('mtg-go')); // on red: nothing moves
    frames(30);
    expect(left()).toBe(24);
    expect(lightOf()).toContain('is-nudge');
    act(() => { vi.advanceTimersByTime(1300); });
    expect(lightOf()).toBe('mtg-light is-green'); // green by itself, no tap needed
    expect(screen.getByTestId('mtg-go').className).toContain('is-want');
    expect(screen.getByTestId('mtg-hint').textContent).toContain('Green light! Tap');
    fireEvent.click(screen.getByTestId('mtg-go'));
    frames(20);
    expect(left()).toBeGreaterThan(24);
    expect(lightOf()).toBe('mtg-light is-green');
    // the light is a signal, not a button: tapping it changes nothing
    fireEvent.click(screen.getByTestId('mtg-light'));
    expect(lightOf()).toBe('mtg-light is-green');
    // STOP on green just stops the vehicle; the light stays green and GO goes on
    fireEvent.click(screen.getByTestId('mtg-stop'));
    const at = left(); frames(20);
    expect(left()).toBe(at);
    expect(lightOf()).toBe('mtg-light is-green');
    fireEvent.click(screen.getByTestId('mtg-go'));
    frames(10);
    expect(left()).toBeGreaterThan(at);
  });

  it('Stop & Go: a whole round — ducks → yellow → red, the vehicle brakes by itself at the line, ducks cross, green again, GO, home', () => {
    vi.useFakeTimers(FAKE as never);
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-stopgo'));
    expect(document.querySelectorAll('.mtg-duck-svg').length).toBe(3); // drawn ducks with legs
    expect(document.querySelectorAll('.mtg-leg').length).toBe(6);
    expect(screen.getByTestId('mtg-ducks').className).toContain('is-pacing');
    act(() => { vi.advanceTimersByTime(1300); });
    fireEvent.click(screen.getByTestId('mtg-go'));
    frames(70); // passes the duck spot
    expect(lightOf()).toBe('mtg-light is-yellow');
    expect(screen.getByTestId('mtg-ducks').className).toContain('is-waiting');
    expect(screen.getByTestId('mtg-stop').className).toContain('is-want');
    frames(60);
    expect(lightOf()).toBe('mtg-light is-red');
    fireEvent.click(screen.getByTestId('mtg-go')); // GO on red: nothing
    frames(300); // brakes to the line, waits a moment, the ducks start across
    expect(left()).toBeLessThanOrEqual(53);
    expect(left()).toBeGreaterThan(52.5);
    expect(screen.getByTestId('mtg-ducks').className).toContain('is-crossing');
    expect(lightOf()).toContain('is-red');
    act(() => { vi.advanceTimersByTime(4300); });
    expect(screen.queryByTestId('mtg-ducks')).toBeNull();
    expect(lightOf()).toBe('mtg-light is-green'); // green again by itself
    expect(screen.getByTestId('mtg-go').className).toContain('is-want');
    fireEvent.click(screen.getByTestId('mtg-go'));
    for (let f = 0; f < 400 && !screen.getByTestId('vgm-stars').textContent?.includes('1'); f++) {
      act(() => { vi.advanceTimersByTime(16); });
      expect(screen.queryByTestId('mtg-ducks')).toBeNull(); // the ducks never come back
    }
    expect(screen.getByTestId('vgm-stars').textContent).toContain('1');
    expect(screen.getByTestId('mtg-hint').textContent).toContain('Home');
    act(() => { vi.advanceTimersByTime(1400); }); // next round: red again, ducks back on the grass
    expect(lightOf()).toBe('mtg-light is-red');
    expect(screen.getByTestId('mtg-ducks').className).toContain('is-pacing');
  });

  it('Stop & Go: a child who taps STOP when the ducks come gets the same safe stop', () => {
    vi.useFakeTimers(FAKE as never);
    render(<VehicleGames />);
    fireEvent.click(screen.getByTestId('vgm-mode-stopgo'));
    act(() => { vi.advanceTimersByTime(1300); });
    fireEvent.click(screen.getByTestId('mtg-go'));
    frames(70);
    fireEvent.click(screen.getByTestId('mtg-stop'));
    frames(300);
    expect(screen.getByTestId('mtg-ducks').className).toContain('is-crossing');
    expect(left()).toBeLessThanOrEqual(53);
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
