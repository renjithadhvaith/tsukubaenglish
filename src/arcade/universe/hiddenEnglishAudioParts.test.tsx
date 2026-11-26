// @ts-nocheck -- test file
/* two-sentence examples get one 🔊 button per sentence, so each finds its own Kokoro clip */
import { describe, expect, it, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { HiddenEnglishLab } from './HiddenEnglishLab';
afterEach(cleanup);
const props = { onSelectDiscovery: () => {}, onNavigateUnit: () => {}, onNavigateSkill: () => {} };

describe('Hidden English audio buttons', () => {
  it('splits "A. / B." into two buttons', () => {
    const { container } = render(<HiddenEnglishLab selectedDiscoveryId="mystery-when-vs-if-sure" {...props} />);
    const parts = container.querySelector('.lu-audio-parts');
    expect(parts).toBeTruthy();
    expect(parts.children).toHaveLength(2);
  });
  it('keeps one button for a single sentence', () => {
    const { container } = render(<HiddenEnglishLab selectedDiscoveryId="mystery-unless-if-not" {...props} />);
    expect(container.querySelector('.lu-audio-parts')).toBeNull();
  });
});
