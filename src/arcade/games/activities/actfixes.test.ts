// @ts-nocheck -- Dec 8 2026 Activities review: wrong English students could see
import { describe, it, expect } from 'vitest';
import { ordinal, likeForm, UNCOUNTABLE } from '../langacts';
import { feudQ } from '../altacts';
import { mewoNo } from '../topacts';

describe('Activities English fixes (8 Dec 2026)', () => {
  it('Secret Number says 1st / 2nd / 3rd / 21st, never "3th"', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 31].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '31st']);
  });
  it('Class Feud makes a real question or skips the group', () => {
    expect(feudQ('Japanese food')).toBe('Which Japanese food do you like the best?');
    expect(feudQ('Fruit and vegetables')).toBe('Which fruit or vegetable do you like the best?');
    for (const g of ['My things', 'Size and speed', 'People', 'Greetings']) expect(feudQ(g)).toBeNull();
  });
  it('"I like ___." uses the plural for countable things only', () => {
    expect(likeForm({ w: 'dog', group: 'Animals' })).toBe('dogs');
    expect(likeForm({ w: 'strawberry', group: 'Fruit' })).toBe('strawberries');
    expect(likeForm({ w: 'soccer', group: 'Sports' })).toBe('soccer');
    expect(likeForm({ w: 'Monday', group: 'Days' })).toBe('Mondays');
    expect(likeForm({ w: 'curry', group: 'Food' })).toBe('curry');
    for (const w of ['water', 'rice', 'milk', 'ramen', 'juice']) expect(UNCOUNTABLE.test(w)).toBe(true);
  });
  it('Where’s Mewo answers in the question’s tense', () => {
    expect([-1, 0, 1, 2, 3].map(mewoNo)).toEqual(['No, it isn’t.', 'No, it isn’t.', 'No, Mewo isn’t.', 'No, Mewo wasn’t.', 'No, Mewo hasn’t.']);
  });
});

import { firstPerson } from '../funacts';
import { fswReport } from '../jhsacts';
describe('Activities grade-fit wording (8 Dec 2026)', () => {
  it('Escape Room clues are first person for elementary', () => {
    const N = ['Ken', 'Mia', 'Yui'];
    expect(firstPerson('Ken likes apples.', N)).toBe('Ken: “I like apples.”');
    expect(firstPerson('Mia doesn’t have a pencil.', N)).toBe('Mia: “I don’t have a pencil.”');
    expect(firstPerson('Yui is happy.', N)).toBe('Yui: “I’m happy.”');
    expect(firstPerson('Ken can’t swim.', N)).toBe('Ken: “I can’t swim.”');
    expect(firstPerson('Mia wants to go to the zoo.', N)).toBe('Mia: “I want to go to the zoo.”');
  });
  it('Find Someone Who reports read naturally', () => {
    expect(fswReport(['likes cats', 'Do you like cats?'], 'Ken')).toBe('Ken likes cats.');
    expect(fswReport(['has a pet. It sleeps on the bed.', 'q', '{n}’s pet sleeps on the bed.'], 'Yui')).toBe('Yui’s pet sleeps on the bed.');
  });
});
