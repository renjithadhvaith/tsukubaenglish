// @ts-nocheck -- test file
/* 🐽 Bug Hunt sniffer: every Bug Zoo bug is caught in its own sentence, and correct English stays clean */
import { describe, expect, it } from 'vitest';
import { sniff, sentences, RULES } from './bugsniff';
import { BUGS } from './bugzoo';

const ids = (t: string) => sniff(t).map(h => h.id);

describe('🐽 sniffing the Bug Zoo sentences', () => {
  it('has a rule for every bug', () => {
    for (const b of BUGS) expect(RULES.some(r => r.id === b.id), b.id).toBe(true);
  });
  it('catches every bug in its own “bad” sentence, and only that bug', () => {
    for (const b of BUGS) expect(ids(b.bad), b.id + ': ' + b.bad).toEqual([b.id]);
  });
  it('finds nothing in every corrected sentence', () => {
    for (const b of BUGS) expect(ids(b.good), b.id + ': ' + b.good).toEqual([]);
  });
  it('points at the right words and gives a tip', () => {
    const [h] = sniff('He like music.');
    expect(h.sent.slice(h.at[0], h.at[1])).toBe('like'); expect(h.tip).toBe('He likes');
    const [d] = sniff('Did you went to Tokyo?');
    expect(d.sent.slice(d.at[0], d.at[1])).toBe('went'); expect(d.tip).toBe('Did you go');
    expect(sniff('I have three cat.')[0].tip).toBe('three cats');
    expect(sniff('I was very boring at school.')[0].tip).toBe('I was very bored');
    expect(sniff('It is funner than soccer.')[0].tip).toBe('more fun');
  });
});

describe('🐽 real student writing', () => {
  it('splits a paragraph into sentences and finds each bug in place', () => {
    const t = 'I went to Kyoto last summer. My sister like temples! Did you went there? I have three cat.';
    expect(sentences(t)).toHaveLength(4);
    expect(ids(t)).toEqual(['MIS-07', 'MIS-08', 'MIS-02']);
  });
  it('handles curly quotes and odd spacing', () => {
    expect(ids('Let’s   playing  baseball!')).toEqual(['MIS-04']);
  });
  it('more bug shapes', () => {
    const cases: [string, string][] = [
      ["I'm Japan.", 'MIS-01'], ['I have two brother.', 'MIS-02'], ['My parents is kind.', 'MIS-03'], ["Let's to go!", 'MIS-04'],
      ['I play soccer in Sunday.', 'MIS-05'], ['My birthday is on May.', 'MIS-05'], ['I am like soccer.', 'MIS-06'], ['She is study English.', 'MIS-06'],
      ["She don't like natto.", 'MIS-07'], ['My mother cook dinner.', 'MIS-07'], ["I didn't watched TV.", 'MIS-08'], ['There is my bag on the desk.', 'MIS-09'],
      ['He gave me to a book.', 'MIS-10'], ['If it will rain tomorrow, I will stay home.', 'MIS-11'], ['When I\'ll be twenty, I will travel.', 'MIS-11'],
      ['English is speak in many countries.', 'MIS-13'], ['I have visited Kyoto last year.', 'MIS-14'], ['I have been to Osaka two years ago.', 'MIS-14'],
      ['I know what is it.', 'MIS-15'], ['Do you know what time is it?', 'MIS-15'], ['The girl sing on the stage is my sister.', 'MIS-16'],
      ['The cat which I like it is white.', 'MIS-17'], ['I wish I can fly.', 'MIS-18'], ['I am interesting in music.', 'MIS-19'],
      ['This is more taller than that.', 'MIS-20'], ['Math is difficult than English.', 'MIS-20'],
    ];
    for (const [t, id] of cases) expect(ids(t), t).toEqual([id]);
  });
  it('leaves correct English alone', () => {
    const clean = [
      'I like cats.', 'She plays tennis.', 'Does he like music?', 'Why does she like it?', "Let's sing!", "Let's go to the park.", "I'm from Japan.", 'I am Japanese.',
      'I have two cats.', 'I have some cake.', 'I am a grade 6 student.', 'He is ten years old.', 'My birthday is on May 5th.', 'I was born in May.', 'We go to the beach in summer.',
      'There is a cat on the bed.', 'If it rains, I will stay home.', "I don't know if he will come.", 'Tell me when you will arrive.', 'When will you come?',
      'The book was written by Soseki.', 'The book is read by many people.', 'The shop is open at nine.', 'I have been to Tokyo.', 'I visited Kyoto last year.', 'I have lived here since 2010.',
      'Do you know where he lives?', 'This is the book which I read.', 'That is the reason that I like it.', 'I hope you have a nice day.', 'I wish you a happy birthday.',
      'The movie was exciting.', 'I was excited.', 'Soccer is more popular than tennis.', 'Tom is taller than Ken.', 'Baseball is less popular than soccer.', 'I like summer better than winter.',
      'I need a pen.', 'He can play the piano.', 'My parents are kind.', 'This bus is big.', 'His glasses are new.', 'The news is good.', 'I am going to play tennis.', 'I gave him a book.',
      'I gave a book to him.', 'Send them to the hospital.', 'It is like a dream.', 'He is like his father.', 'Is it like a cat?', 'Let it go.', 'I saw her play the piano.',
      'My mother cooks dinner.', 'My sister likes temples.', 'I am interested in music.', 'We were tired after the game.', 'I had a good time.', 'Did you go there?', 'What did you need?',
      'The boy running in the park is Ken.', 'I play soccer on Sundays.', 'I went to a birthday party at my friend’s house.', 'It is playtime.', 'They are my friends.', "It's time to go.",
    ];
    for (const t of clean) expect(ids(t), t).toEqual([]);
  });
});
