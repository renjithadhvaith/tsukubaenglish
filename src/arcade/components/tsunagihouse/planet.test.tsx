// @ts-nocheck -- test file
/* 🪐 Tsunagi's House: the Planet Kizuna photo opens the welcome video (music + her Kokoro line) and closes again */
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, fireEvent, act } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const said: string[] = [];
vi.mock('../../lib/speech', async (orig) => ({ ...(await orig()), say: (t: string) => { said.push(t); }, stopSpeech: () => {} }));
import TsunagiHouse from './TsunagiHouse';

beforeAll(() => {
  window.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  window.HTMLMediaElement.prototype.pause = function () {};
});

describe('🪐 Planet Kizuna photo in Tsunagi’s House', () => {
  it('has its media in public/ and a Kokoro clip for the line', () => {
    const pub = resolve(__dirname, '../../../../public/tsunagi/kizuna/');
    for (const f of ['home-planet.mp4', 'home-planet.webp', 'home-planet-thumb.webp', 'home-planet-music.mp3']) expect(existsSync(pub + '/' + f), f).toBe(true);
    const lines = JSON.parse(readFileSync(resolve(__dirname, '../../../../public/voice/index.json'), 'utf8')).lines;
    expect(lines['hi welcome to planet kizuna']).toBeTruthy();
  });
  it('opens the video with music, says hello, and closes back to the room', async () => {
    const { getByTestId, queryByTestId, container } = render(<TsunagiHouse onClose={() => {}} />);
    fireEvent.click(getByTestId('house-planet-photo'));
    const dlg = document.querySelector('.th-planet');
    expect(dlg).toBeTruthy();
    expect(dlg.querySelector('video, img')).toBeTruthy();
    expect(dlg.querySelector('audio').getAttribute('src')).toContain('home-planet-music.mp3');
    await act(async () => { await new Promise(r => setTimeout(r, 650)); });
    expect(said).toContain('Hi! Welcome to Planet Kizuna!');
    fireEvent.click(getByTestId('house-planet-close'));
    expect(document.querySelector('.th-planet')).toBeNull();
    expect(container.querySelector('.th-room')).toBeTruthy();
    expect(queryByTestId('house-planet-photo')).toBeTruthy();
  });
});
