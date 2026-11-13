// @ts-nocheck -- test file
/* 🃏 word chips + the word card: one shape for every chip, the base verb as a small second line, and a big card that
   opens on tap, moves with ◀ ▶ / arrow keys / swipe, hides the word for a quick quiz and closes with Esc. */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { useState } from 'react';
import { WordChip, WordCardViewer, picKind, subOf } from './wordcard';

const said: string[] = [];
vi.mock('../lib/speech', () => ({ say: (w: string) => said.push(w), speakLine: () => {}, stopSpeech: () => {} }));
const items = [{ w: 'ate', p: 'eat', j: '食べた', group: 'Past tense' }, { w: 'park', p: '🌳', j: '公園', group: 'Town' }, { w: 'north', p: 'N', j: '北', group: 'World' }, { w: 'red', p: '#ff0000', j: '赤', group: 'Colors' }];

function Page() {
  const [card, setCard] = useState<number | null>(null);
  return <div>{items.map((it, i) => <WordChip key={i} it={it} onOpen={() => setCard(i)} />)}{card !== null && <WordCardViewer items={items} index={card} onIndex={setCard} onClose={() => setCard(null)} />}</div>;
}

describe('word chips', () => {
  it('know what the picture is and show the picture text as a small line only when it differs from the word', () => {
    expect(items.map(i => picKind(i.p))).toEqual(['text', 'emoji', 'text', 'color']);
    expect(items.map(subOf)).toEqual(['eat', '', 'N', '']);
    render(<Page />);
    const chip = screen.getByRole('button', { name: 'ate (eat): open the word card' });
    expect(chip.querySelector('.u-pv-tile')).toBeTruthy(); expect(chip.querySelector('.u-pv-t b').textContent).toBe('ate'); expect(chip.querySelector('small').textContent).toBe('eat');
    expect(chip.querySelector('[data-vocab="eat"]')).toBeTruthy(); /* the new clay picture of eating */
    cleanup();
  });
});

describe('the word card', () => {
  it('opens big on tap, says the word, moves with the arrows, hides the word, and closes with Esc', () => {
    said.length = 0; render(<Page />);
    fireEvent.click(screen.getByRole('button', { name: 'ate (eat): open the word card' }));
    const dlg = screen.getByRole('dialog', { name: 'Word card: ate' });
    expect(dlg.querySelector('.wc-word').textContent).toBe('ate'); expect(dlg.querySelector('.wc-form').textContent).toBe('eat → ate'); expect(dlg.querySelector('.wc-ja').textContent).toBe('食べた');
    expect(said).toEqual(['ate']);
    fireEvent.click(screen.getByLabelText('Next word')); expect(screen.getByRole('dialog', { name: 'Word card: park' })).toBeTruthy(); expect(said).toEqual(['ate', 'park']);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowLeft' }); expect(screen.getByRole('dialog', { name: 'Word card: ate' })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowLeft' }); expect(screen.getByText('4 / 4')).toBeTruthy(); /* wraps round */
    fireEvent.click(screen.getByRole('button', { name: /Hide word/ })); expect(document.querySelector('.wc-word')).toBeNull(); expect(screen.getByText(/What is it\?/)).toBeTruthy();
    fireEvent.click(screen.getByText(/What is it\?/)); expect(document.querySelector('.wc-word').textContent).toBe('red');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' }); expect(screen.queryByRole('dialog')).toBeNull();
    cleanup();
  });
});
