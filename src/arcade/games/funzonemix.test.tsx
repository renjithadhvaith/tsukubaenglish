// @ts-nocheck -- test file
/* 🧩 Fun Zone "Mix units": several units' words, sentences and quiz questions together, in every game */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { mixUnits, itemsForScope, sentsForScope, quizForScope, unitItemsFor, smSentsFor, fzCounts, ScopePicker, validScope } from './funzone';
import { unitsOf } from '../lib/core';

const units = (gid: string) => unitsOf(gid).filter((u: any) => u.id !== 'mix' && !u.review).map((u: any) => u.id);
describe('Fun Zone mixed units', () => {
  it('reads the scope', () => {
    expect(mixUnits('grade')).toBeNull(); expect(mixUnits('u3')).toBeNull();
    expect(mixUnits('mix:u3,u5')).toEqual(['u3', 'u5']); expect(mixUnits('mix:')).toEqual([]);
  });
  it('a mix stays open with one unit ticked, and drops locked units', () => {
    expect(validScope('mix:u3', ['u1', 'u3'])).toBe('mix:u3');
    expect(validScope('mix:u2,u3', ['u1', 'u3'])).toBe('mix:u3');
    expect(validScope('mix:u9', ['u1'])).toBe('grade');
    expect(validScope('mix:', ['u1'])).toBe('mix:');
    expect(validScope('u3', ['u3'])).toBe('u3'); expect(validScope('u9', ['u3'])).toBe('grade');
  });
  it('picker: choosing Mix from one unit ticks that unit', () => {
    const on = vi.fn(); render(<ScopePicker units={[{ id: 'u1', label: 'Unit 1' }, { id: 'u2', label: 'Unit 2' }]} value="u1" onChange={on} />);
    fireEvent.change(screen.getAllByRole('combobox').at(-1), { target: { value: '__mix' } }); expect(on).toHaveBeenLastCalledWith('mix:u1');
  });
  it('joins two units without duplicates', () => {
    const [a, b] = units('g7').slice(0, 2);
    const A = unitItemsFor('g7', a).map(i => i.w.toLowerCase()), B = unitItemsFor('g7', b).map(i => i.w.toLowerCase());
    const M = itemsForScope('g7', `mix:${a},${b}`).map(i => i.w.toLowerCase());
    expect(new Set(M)).toEqual(new Set([...A, ...B])); expect(M.length).toBe(new Set(M).size);
    expect(sentsForScope('g7', `mix:${a},${b}`).length).toBeGreaterThanOrEqual(sentsForScope('g7', a).length);
    expect(quizForScope('g7', `mix:${a},${b}`).length).toBeGreaterThanOrEqual(quizForScope('g7', a).length);
    expect(smSentsFor('g7', `mix:${a},${b}`).length).toBe(smSentsFor('g7', a).length + smSentsFor('g7', b).length);
    expect(fzCounts('g7', `mix:${a},${b}`).unit!.words).toBeGreaterThanOrEqual(fzCounts('g7', a).unit!.words);
  });
  it('picker: Mix units… opens chips; Last 2 / All / ticking change the mix', () => {
    const us = [{ id: 'u1', label: 'Unit 1: Hi' }, { id: 'u2', label: 'Unit 2' }, { id: 'u3', label: 'Unit 3' }];
    const on = vi.fn(); const { rerender } = render(<ScopePicker units={us} value="grade" onChange={on} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '__mix' } }); expect(on).toHaveBeenLastCalledWith('mix:u2,u3');
    rerender(<ScopePicker units={us} value="mix:u2,u3" onChange={on} />);
    expect(screen.getByRole('option', { name: /Mixed: Unit 2 \+ Unit 3/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Unit 1' })); expect(on).toHaveBeenLastCalledWith('mix:u1,u2,u3');
    fireEvent.click(screen.getByRole('button', { name: '✓ Unit 3' })); expect(on).toHaveBeenLastCalledWith('mix:u2');
    fireEvent.click(screen.getByRole('button', { name: 'All' })); expect(on).toHaveBeenLastCalledWith('mix:u1,u2,u3');
    fireEvent.click(screen.getByRole('button', { name: 'Clear' })); expect(on).toHaveBeenLastCalledWith('mix:');
  });
});
