import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { hexToRgb, skyPalette, skyPart } from './kizunaSkyPalette';
import { WelcomeGate } from './WelcomeGate';

describe('Planet Kizuna gate sky', () => {
  it('follows the clock', () => {
    expect(skyPart(7)).toBe('morning');
    expect(skyPart(13)).toBe('day');
    expect(skyPart(17)).toBe('evening');
    expect(skyPart(21)).toBe('night');
    expect(skyPart(2)).toBe('night');
    expect(skyPart(24 + 13)).toBe('day');
  });

  it('keeps the light theme pale so dark gate text stays readable', () => {
    for (const h of [7, 13, 17, 21]) {
      const p = skyPalette(h, false);
      for (const c of [p.top, p.bottom]) {
        const [r, g, b] = hexToRgb(c);
        expect(0.2126 * r + 0.7152 * g + 0.0722 * b).toBeGreaterThan(0.8);
      }
      expect(p.strength).toBeLessThanOrEqual(0.55);
    }
  });

  it('shows real stars at night in the dark theme', () => {
    expect(skyPalette(22, true).stars).toBe(1);
    expect(skyPalette(22, true).bottom).toBe('#0C1330');
  });

  it('converts colours for the shader', () => {
    expect(hexToRgb('#FF0000')).toEqual([1, 0, 0]);
    expect(hexToRgb('bad')).toEqual([0, 0, 0]);
  });

  it('mounts behind the gate and keeps the calm orbs when WebGL is missing', () => {
    const r = render(<WelcomeGate onEnter={() => {}} />);
    const bg = r.container.querySelector('.wg-bg')!;
    expect(bg.querySelector('canvas.wg-sky')).toBeTruthy();
    expect(bg.querySelectorAll('.wg-orb').length).toBe(3);
    expect(bg.classList.contains('has-sky')).toBe(false);
    expect(r.getByText('Renjith’s Learning Hub')).toBeTruthy();
  });
});
