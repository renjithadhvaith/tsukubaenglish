import { describe, expect, it } from 'vitest';
import { placeOf, type RegistryEntry } from './registry';

const e = (p: Partial<RegistryEntry>): RegistryEntry => ({ id: 'x', icon: '', name: '', ja: '', where: '', searchBlob: '', action: { kind: 'route', route: '' }, ...p });

describe('📍 placeOf (search result place chip)', () => {
  it('a game in a unit opens the unit on its tab and points at the game', () => {
    expect(placeOf(e({ where: 'Grade 5 (New Horizon 5) · Activities', action: { kind: 'route', route: 'g5/u1/dreamdict' } })))
      .toEqual({ kind: 'route', route: 'g5/u1', tab: 'Activities', selector: '[data-game="dreamdict"]' });
  });
  it('a Paper Peek comic opens its unit', () => {
    expect(placeOf(e({ where: 'G7 Unit 6 · Paper Peek Comic', action: { kind: 'route', route: 'g7/u6/papercomic' } })))
      .toMatchObject({ kind: 'route', route: 'g7/u6', tab: undefined });
  });
  it('a unit opens its grade; a grade points at the grade list on Home', () => {
    expect(placeOf(e({ action: { kind: 'route', route: 'g7/u6' } }))).toEqual({ kind: 'route', route: 'g7' });
    expect(placeOf(e({ where: 'Home · Grades', action: { kind: 'route', route: 'g7' } }))).toEqual({ kind: 'home', selector: '.u-h1' });
  });
  it('a clay comic goes to its grade comic shelf; Fun Zone games open the Fun Zone', () => {
    expect(placeOf(e({ id: 'comic:clay:whose-park', action: { kind: 'modal', modal: 'day', episode: 'whose-park' } }))).toEqual({ kind: 'route', route: 'g5', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:wish-could', action: { kind: 'modal', modal: 'day', episode: 'wish-could' } }))).toEqual({ kind: 'route', route: 'g9', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:empty-plate', action: { kind: 'modal', modal: 'day', episode: 'empty-plate' } }))).toEqual({ kind: 'route', route: 'g9', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:cup-of-sea', action: { kind: 'modal', modal: 'day', episode: 'cup-of-sea' } }))).toEqual({ kind: 'route', route: 'g6', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:one-plastic', action: { kind: 'modal', modal: 'day', episode: 'one-plastic' } }))).toEqual({ kind: 'route', route: 'g6', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:kanto-area', action: { kind: 'modal', modal: 'day', episode: 'kanto-area' } }))).toEqual({ kind: 'route', route: 'g6', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:which-left', action: { kind: 'modal', modal: 'day', episode: 'which-left' } }))).toEqual({ kind: 'route', route: 'g5', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:bring-take', action: { kind: 'modal', modal: 'day', episode: 'bring-take' } }))).toEqual({ kind: 'route', route: 'g8', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:five-year-old', action: { kind: 'modal', modal: 'day', episode: 'five-year-old' } }))).toEqual({ kind: 'route', route: 'g9', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:truth-time', action: { kind: 'modal', modal: 'day', episode: 'truth-time' } }))).toEqual({ kind: 'route', route: 'g9', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:some-of-them', action: { kind: 'modal', modal: 'day', episode: 'some-of-them' } }))).toEqual({ kind: 'route', route: 'g8', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:islands', action: { kind: 'modal', modal: 'day', episode: 'islands' } }))).toEqual({ kind: 'route', route: 'g9', selector: '.cc-shelf' });
    expect(placeOf(e({ id: 'comic:clay:walking-tree', action: { kind: 'modal', modal: 'day', episode: 'walking-tree' } }))).toEqual({ kind: 'route', route: 'g9', selector: '.cc-shelf' });
    expect(placeOf(e({ action: { kind: 'funzone', game: 'tissue' } }))).toEqual({ kind: 'funzone' });
  });
});
