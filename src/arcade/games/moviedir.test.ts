// 🎬 Memory Movie Director (14 Dec 2026, Grade 6 Unit 7 My Best Memory): every picture and voice line it needs is there.
// @ts-nocheck
import { describe, expect, it } from 'vitest';
import { readdirSync, statSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { GUIDES } from './howto';
import { EXTRA } from './howto-extra';
import { ACT_FIT, fitsGrade } from './actfit';

const pub = (p: string) => resolve(__dirname, '../../../public', p);
const ctx: any = {}; vm.runInNewContext(readFileSync(pub('moviedir/lines.js'), 'utf8').replace('(this)', '(globalThis)'), ctx);
const MD = ctx.MD;
const vkey = (t: string) => t.trim().replace(/[‘’ʼ`]/g, "'").replace(/[“”"]/g, '').toLowerCase().replace(/[^a-z0-9'?]+/g, ' ').replace(/\s+\?/g, '?').replace(/\s+/g, ' ').trim();
const VOICE = JSON.parse(readFileSync(pub('voice/index.json'), 'utf8'));

describe('Memory Movie Director', () => {
  it('is a Grade 6 activity with a guide and teacher notes', () => {
    expect(fitsGrade('moviedir', 6)).toBe(true); expect(fitsGrade('moviedir', 5)).toBe(false);
    expect(ACT_FIT.moviedir).toBeTruthy(); expect(GUIDES.moviedir).toBeTruthy(); expect(EXTRA.moviedir).toBeTruthy();
  });
  it('has every place photo, sticker and all 48 cast pictures (6 kids × 2 hair × 4 clothes)', () => {
    for (const p of MD.PLACES) expect(existsSync(pub(`moviedir/art/bg/${p[0]}.webp`)), p[0]).toBe(true);
    for (const f of [...MD.FOODS, ...MD.PROPS]) expect(existsSync(pub(`moviedir/art/stick/${f[0]}.webp`)), f[0]).toBe(true);
    for (const c of MD.CAST) for (const h of 'ab') for (const o of [0, 1, 2, 3]) expect(existsSync(pub(`moviedir/art/cast/${c[0]}_${h}_${o}.webp`)), c[0] + h + o).toBe(true);
    for (const n of [1, 2, 3]) expect(existsSync(pub(`clayart/howto/moviedir-${n}.webp`))).toBe(true);
    // every kid in every hairstyle and outfit can sit, cheer and lie down
    for (const c of MD.CAST) for (const h of 'ab') for (const o of [0, 1, 2, 3]) for (const p of ['sit', 'cheer', 'lie']) expect(existsSync(pub(`moviedir/art/cast/${c[0]}_${h}_${o}_${p}.webp`)), c[0] + h + o + p).toBe(true);
    expect(existsSync(pub('moviedir/art/bg/classroom_front.webp'))).toBe(true);
    for (const p of ['fold', 'clap', 'thumb']) expect(existsSync(pub(`moviedir/art/alt/alt_${p}.webp`)), p).toBe(true); // the clay ALT
    for (const f of ['carpet', 'foodpark', 'classclap', 'classclap_front']) expect(existsSync(pub(`moviedir/art/bg/${f}.webp`)), f).toBe(true); // red carpet, food park, cheering class // the class at their desks, in front of the cast
    for (const f of ['table', 'stall', 'blanket']) expect(existsSync(pub(`moviedir/art/set/${f}.webp`)), f).toBe(true);
    for (const f of ['qrcode.js', 'jsQR.js']) expect(existsSync(pub(`moviedir/vendor/${f}`)), f).toBe(true);
    expect(MD.CAST.filter((c: any) => c[2]).length).toBe(3); // three girls, three boys
  });
  it('every line the movie can say has a Kokoro clip (and so do the guide lines)', () => {
    const lines: string[] = [...MD.allLines(), ...GUIDES.moviedir.demo.map(f => f.en), ...EXTRA.moviedir.say.map(s => s[0])];
    expect(lines.filter(l => !VOICE.lines[vkey(l)])).toEqual([]);
  });
  it('makes the four target sentences, with at most two foods', () => {
    expect(MD.ate(['dango', 'yatsuhashi', 'sushi'])).toBe('We ate sushi, dango, and yatsuhashi.'); // up to three, in menu order
    expect(MD.ate(['takoyaki', 'takoyaki'])).toBe('We ate takoyaki.');
    expect(MD.ate(['takoyaki'], 'I')).toBe('I ate takoyaki.'); // a solo film says I // a second takoyaki is not said twice
    expect(MD.ate(['a', 'sushi', 'ramen', 'dango', 'takoyaki']).split(',').length).toBe(3);
    expect(MD.ate(['ramen'])).toBe('We ate ramen.');
    expect(MD.ate(['ramen', 'curry'])).toBe('We ate ramen, and curry and rice.'); // curry and rice is one dish: a comma keeps it together
    expect(MD.ate(['ramen', 'curry', 'sushi'])).toBe('We ate ramen, curry and rice, and sushi.'); // Oxford comma
    for (const p of MD.PROPS) expect(existsSync(pub(`moviedir/art/stick/${p[0]}.webp`)), p[0]).toBe(true);
    expect(existsSync(pub('moviedir/art/set/lowtable.webp'))).toBe(true);
    // 16 Dec 2026: every activity has its own clay thing (hiking used to show a randoseru)
    const html = readFileSync(pub('moviedir/index.html'), 'utf8'), pick = Function('return ' + html.match(/const DO_PICK = (\{[^}]*\})/)[1])();
    for (const d of MD.DOINGS) { expect(pick[d[0]], d[0]).toBeTruthy(); expect(MD.PROPS.some((p: any) => p[0] === pick[d[0]]), d[0]).toBe(true); expect(existsSync(pub(`moviedir/art/stick/${pick[d[0]]}.webp`)), d[0]).toBe(true); }
    // 16 Dec 2026 faster loading: every line has its own small clip, every place a thumbnail, no picture over 200 KB
    const MV = JSON.parse(readFileSync(pub('moviedir/voice/index.json'), 'utf8'));
    for (const t of MD.allLines()) { const o = MV[vkey(t)]; expect(o, t).toBeTruthy(); expect(existsSync(pub('moviedir/voice/' + o[0])), t).toBe(true); }
    for (const p of MD.PLACES) expect(existsSync(pub(`moviedir/art/bg/t/${p[0]}.webp`)), p[0]).toBe(true);
    for (const d of ['bg', 'stick', 'set', 'cast']) for (const f of readdirSync(pub('moviedir/art/' + d))) if (f.endsWith('.webp')) expect(statSync(pub(`moviedir/art/${d}/${f}`)).size, f).toBeLessThan(200_000);
    for (const e of MD.EVENTS) expect(existsSync(pub(`moviedir/art/bg/${MD.EAT_BG[e[0]]}.webp`)), e[0]).toBe(true); // scene 3 eats where the memory happened
    expect(MD.PLACES.filter((p: any) => p[1]).every((p: any) => VOICE.lines[vkey('We went to ' + p[1] + '.')])).toBe(true);
  });
  it('says what they did there: “We enjoyed ___ing.”, with the right my / our / his / her', () => {
    expect(MD.did('dog', 'I')).toBe('I enjoyed walking my dog.');
    expect(MD.did('dog', 'We')).toBe('We enjoyed walking our dog.');
    expect(MD.did('dog', 'She')).toBe('She enjoyed walking her dog.');
    expect(MD.did('relay', 'They')).toBe('They enjoyed running the relay.');
    for (const e of MD.EVENTS) expect(MD.DOINGS.some((d: any) => d[4].split(' ').includes(e[0])), e[0]).toBe(true); // every memory has its own activities
    for (const who of ['We', 'I', 'They', 'He', 'She']) for (const d of MD.DOINGS) expect(VOICE.lines[vkey(MD.did(d[0], who))], MD.did(d[0], who)).toBeTruthy();
  });
});
