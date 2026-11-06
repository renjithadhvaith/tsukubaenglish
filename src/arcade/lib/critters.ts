/* 🐶 Critter sounds: real-sounding animal / object clips for the tap-to-hear town characters.
   Clips live in public/sfx/critters/<key>.mp3 (made by scripts/make-critter-sounds.py, ~180 clips, ~1.7 MB).
   To use a REAL recording, just save it over the same file name (mono mp3, under ~3 s). Nothing else to change.
   A word with no special sound gets a random cute pop (pop / boing / ta-da / zing / ding / wow / yay / twinkle).
   If a clip cannot load, playCritter() resolves false and the caller falls back to the old spoken sound word. */
import { sharedAudio } from './voicepack';

const BASE = '/sfx/critters/';
let vol = 0.7; /* same 0..1 volume as the game sounds; 0 = sound off */
export function setCritterVolume(v: number) { vol = v; }
export const critterAudible = () => vol > 0;

/* clip key → the English words (or phrases) that use it. The last word of a phrase wins, so "walk the dog" → dog. */
const GROUPS: Record<string, string> = {
  /* animals */
  dog: 'dog, animal, friendly', puppy: 'puppy', cat: 'cat, fur', kitten: 'kitten, cheetah', cow: 'cow, leather, vegan leather', pig: 'pig', lion: 'lion, zookeeper, savanna, brave', tiger: 'tiger',
  horse: 'horse, pony', sheep: 'sheep, wool', goat: 'goat', mouse: 'mouse, sea otter', monkey: 'monkey, orangutan, zoo, active, energetic', gorilla: 'gorilla, strong',
  bee: 'bee, beetle, stag beetle, dragonfly', snake: 'snake', elephant: 'elephant', rooster: 'rooster, morning, early', chicken: 'chicken',
  duck: 'duck', frog: 'frog', bird: 'bird, chick, sparrow, nature, park, spring, afternoon', owl: 'owl, smart', fox: 'fox', bear: 'bear', wolf: 'wolf', dolphin: 'dolphin',
  whale: 'whale, killer whale', seal: 'seal', crow: 'crow', dove: 'dove, pigeon, peaceful, mosque', cricket: 'cricket, evening', donkey: 'donkey, zebra',
  turkey: 'turkey', penguin: 'penguin', rabbit: 'rabbit, hop', giraffe: 'giraffe, neck, tall', camel: 'camel', croc: 'crocodile', shark: 'shark',
  bubbles: 'fish, octopus, jellyfish, sea turtle, aquarium, goldfish', crab: 'crab', butterfly: 'butterfly, flower, flower shop, floral', bug: 'spider, ant',
  grasshopper: 'grasshopper, mantis', koala: 'koala, native', panda: 'panda, endangered',
  /* vehicles & places */
  beep: 'car, taxi, calculator', honk: 'bus, truck, traffic, loud, crowded, delivery', train: 'train, station, bullet train', plane: 'plane, airplane, airport, flight, pilot, flight attendant, trip, travel, abroad, overseas, foreign, foreigner, international, import, border, globe, global, far, from far away, arrive, leave, take off, have been to, country',
  rocket: 'rocket, astronaut, space', bike: 'bike, bicycle, ride, rode, wheelchair', siren: 'ambulance, emergency, police officer, police station, police box, police car, traffic accident, evacuation drill, disaster, arrest, in case of',
  firetruck: 'fire fighter, fire station, fire engine, firefighter',
  /* sounds around us */
  bell: 'bell, church, temple, shrine, school, chime, noon, class, classroom, city hall', clock: 'clock, watch, time, hour, minute, bedtime, now, future, someday, tomorrow, yesterday, soon, a.m., p.m., always, usually, sometimes, often, again and again, every year, daily, from now on, in the future, in those days, in the end, ever, sometime, shortly, a m, p m', phone: 'phone, smartphone, call, message, contact, tablet, connect, communicate, reservation, sent',
  drum: 'drum, beat, traditional', knock: 'door, entrance, home, visit, guest, house, enter, host, host family, homestay, apartment, living room, wall, barrier, hard, tap, wooden, open', camera: 'camera, photo, photography club, photography, image, seeing movies, animation, anime', clap: 'clap, judo, sumo, applause, club, respect, thank, thanks to, join, hand',
  typing: 'keyboard, computer, computer room, internet, website, blog, online, programmer, program, data, spell, list, select, print, link, company, busy, office worker', scissors: 'scissors, cut, arts and crafts',
  scribble: 'pencil, pencil case, crayon, crayons, marker, draw, drawing, painting, art, art club, calligraphy, write, writer, essay, note, eraser, ruler, pen, design, designer, fashion, illustration, create, symbol, wrote, drawn, sentence, artist',
  page: 'book, comic book, picture book, textbook, dictionary, notebook, read, reading, read a book, story, newspaper, newspaper club, library, bookstore, paper, letter, comic, scroll, album, homework, do my homework, study, week, month, year, date, century, article, information, trivia, history, content, illiterate, fact',
  /* music */
  piano: 'piano, playing the piano, music room, practice', guitar: 'guitar', violin: 'violin', xylophone: 'xylophone', recorder: 'recorder, harmonica, keyboard harmonica, flute',
  castanets: 'castanets, dance, dance team, dancing, kendo', sing: 'sing, singer, chorus, music, music festival, song, karaoke',
  /* water, weather, fire */
  splash: 'swim, swimming, pool, swimming pool, swimming meet, bath, take a bath, wash my face, wash the dishes, hot spring, shower, splash, wash, spill, oil spill',
  waves: 'sea, beach, ocean, lake, river, surf, island, boat, ship, tsunami', rain: 'rain, rainy, umbrella, rainforest', thunder: 'thunder, stormy, earthquake, fireworks festival, fireworks, shock, sudden',
  wind: 'wind, windy, winter, snowy, snow, desert, cloud, cloudy', whoosh: 'fly, kite, air, fast, speed, run, jogging, skiing, snowboarding, skateboarding, extinguisher, fan, straight, go straight, arm, rapidly',
  fire: 'fire, campfire, camping, campground, candle', snore: 'sleep, sleepy, bed, go to bed, tired, night, bored, relax, stay',
  /* sports */
  bounce: 'ball, basketball, baseball, softball, tennis, table tennis, dodgeball, volleyball, badminton, balloon, racket', whistle: 'soccer, rugby, gym, gymnastics, track and field, sports day, whistle, match, referee, court, stop, start, finish, end, ready, be ready for, rule, fair, sport, beginning',
  boing: 'jump, jump rope, swinging, playground, slide, ramp, kangaroo, shoulder',
  /* food & drink */
  yum: 'eat, eat breakfast, eat dinner, eat lunch, delicious, hungry, hot dog, pizza, rice, sushi, sandwich, spaghetti, ramen, soba, noodle, curry, curry and rice, rice ball, rice cake, pudding, parfait, ice cream, shaved ice, cream puff, donut, cake, pie, chocolate, cheese, beef bowl, salad, soup, breakfast, lunch, dinner, lunch time, meat, bread, butter, sweet, taste, banana, melon, peach, pear, grapes, strawberry, cherry, plum, kiwi, kiwi fruit, lemon, orange, watermelon, pineapple, tomato, food, seafood, salmon, tea party, restaurant, ate, plate, dish, flavor, topping, mouth',
  crunch: 'apple, carrot, cookie, nut, potato chips, cucumber, lettuce, cabbage, cracker, green pepper, broccoli, caterpillar, onion, potato, spinach, eggplant, chopstick, bean, vegan, mushroom',
  sizzle: 'steak, bacon, fried egg, fried chicken, fried noodles, fried, hamburger, patty, sausage, ham, tempura, omelet, pancake, grilled fish, grilled eel, cook, cooking, cooking club, chef, egg, pork, beef, oil',
  popcorn: 'popcorn, corn', fizz: 'soda, cola', pour: 'water, mineral water, juice, tea, green tea, coffee, milk, drink, thirsty, cup, mug, glass, bottle, straw, cafe',
  /* feelings & fun */
  giggle: 'laugh, funny, comedian, fun, smile, baby, joke, enjoy, cute, child, children, boy, girl, classmates, childhood, nursery, young, hide-and-seek, enjoyed, face, born', heart: 'heart, love, nervous, excited, scared, shy, doctor, nurse, hospital, vet, couple, wife, like, favorite, feeling, feel, felt, feel like ...ing, like ...ing, live, lives, life, human being, sincerely, protect, survive, safe, safely, survival, relationship',
  kiss: 'kiss', sparkle: 'star, diamond, jewel, gold, golden, silver, treasure, magic, rainbow, gift, present, moon, sunrise, planet, crater, souvenir, marble, beautiful, colorful, pretty, fantastic, wish, charm, fortune slip, accessory, luck, delicate, positive, light, collection, collect, special, want, want to, new',
  tada: 'win, won, birthday, great, presentation, performer, show, drama club, drama festival, brass band, speech, contest, chorus contest, welcome, trumpet, best, role, prop',
  yay: 'happy, glad, holiday, vacation, summer vacation, weekend, party, festival, school festival, school trip, field trip, amusement park, picnic, together, friends, volunteer day, free, adventure, experience, event, fine, look forward to',
  wow: 'amazing, wow, wonderful, surprised, surprise, cool, awesome, perfect, interesting, exciting, interested, be interested in, actually, oh, really, hey', ding: 'correct, answer, right, yes, quiz, question, good, test, ok, excuse, sorry, please, recommend, recommended, important, necessary, sure, of course, definitely, accept, effective, useful, decide, done, quality, skill, feedback',
  pop: 'pop, bubble, soap', cheer: 'cheer, hooray, congratulations, team, popular, famous, stadium, member, volunteer, independence, group',
  /* batch 2 */
  cicada: 'summer', leaves: 'fall, leaf', drip: 'humid', echo: 'mountain', brr: 'cold', sunny: 'sunny, warm', hot: 'hot, global warming, climate', sprout: 'plant, plant trees, root, eco-friendly', forest: 'forest, ecosystem', recycle: 'recycle, reuse, reduce, reusable, refuse, waste, plastic, save, pollution', switch: 'save energy, energy',
  /* batch 3 */
  sad: 'sad, negative, extinction, forest loss', grumpy: 'angry', sneeze: 'sick', sniff: 'nose', blink: 'eye, see, look, look at, saw, seen, watched, found, find', brush: 'brush my teeth, teeth', comb: 'comb my hair, hair', bonk: 'head, hurt', footsteps: 'walk, went, go, hiking, hallway, stair, museum, tour, guide, tourist, spot, site, trail, march, follow, follower, careful, carefully, be careful with, sidewalk, movement, leg, knee, toe, shoes, mountaineer, kilometer', yuck: 'bitter, bad', sour: 'sour', spicy: 'spicy', shake: 'salty, salt', squish: 'soft, glue, sauce, soy sauce, cushion, spread, thick', aww: 'father, mother, parents, parent, grandfather, grandmother, grandparents, grandparent, uncle, aunt, brother, sister, cousin, son, daughter, mom, dad, family, kind, nice, help, support, encourage, comfort, elderly', hello: 'hi, hello, friend, meet, met, introduce, name', oops: 'oops, mistake, worry, trouble, forget', alarm: 'danger, be in danger of, crisis', buzzer: 'no, not, never, must not, prohibit, avoid, avoid ...ing, no longer, unfair, ignore', listen: 'listen, listen to, ear, hear, heard, hear of, sound, sound like', chatter: 'talk, speak, spoke, say, said, comment, language, ask, explain, express, on the other hand', idea: 'idea, think, plan, memory, remember, realize, understand, imagine, creativity, advice, know',
  /* batch 4 */
  chalk: 'teacher, math, science, social studies, moral education, lesson, learn, taught, teach, professor, topic, example, survey, strategy, graph, percent, conclusion, in conclusion, course', stapler: 'stapler, tag', peel: 'sticker, remove', cards: 'card, cards, board game', stamp: 'post office, ticket, sign, law, lawyer', register: 'supermarket, convenience store, bank, store, shop, shopping, buy, bought, sold, spend, spent, dollar, wage, tax, trade, donate, expensive, money, market, order', flush: 'restroom', chair: 'chair, desk, stand, stood', zip: 'bag, backpack, baggage, kit, tent', keys: 'key', rustle: 'cap, hat, gloves, socks, shirt, sweatshirt, sweater, uniform, pants, jeans, coat, clothes, clothing, wear, towel', tractor: 'farmer, village', lab: 'scientist, researcher, research, chemical', gears: 'manufacturer, produce, product, facility, automatic, worker, labor, working, work, staff', hammer: 'build, built, make, made, bridge, architecture, set up', oven: 'bakery, baker', broom: 'clean the room, clean, cleanup', wake: 'get up', mic: 'broadcasting club, speaker, interview, conference, news, campaign', arcade: 'play games, game, play, played', crack: 'bat, hit, break', thwap: 'glove, catch, caught', skate: 'ice hockey, curling',
  /* batch 5 */
  num0: 'zero', num1: 'one', num2: 'two', num3: 'three', num4: 'four', num5: 'five', num6: 'six', num7: 'seven', num8: 'eight', num9: 'nine', num10: 'ten', numup: 'eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty, twenty-one, twenty-five, thirty, forty, fifty, sixty, seventy, eighty, ninety, one hundred, hundred, thousand, thousands of, a lot of, lot, many, number', ladder: 'first, second, third, fourth, fifth, sixth, seventh, eighth, ninth, tenth, eleventh, twelfth, thirteenth, fourteenth, fifteenth, sixteenth, seventeenth, eighteenth, nineteenth, twentieth, twenty-first, twenty-second, twenty-third, twenty-fourth, twenty-fifth, twenty-sixth, twenty-seventh, twenty-eighth, twenty-ninth, thirtieth, thirty-first, last, next', paint: 'red, blue, yellow, green, purple, pink, brown, black, white, gray, light blue, yellow green', shape: 'circle, triangle, square, rectangle, cross', compass: 'north, south, east, west', blinker: 'turn, left, corner, block, left-handed, right-handed', rise: 'up, high, climb, increase, top, on top of', fall: 'down, low, decrease, under', stomp: 'big, large, ton, tough', tiny: 'small, tiny, little, short, less', slow: 'slow, late, wait, still, old', fanfare: 'castle, palace, emperor, heritage, leader',
};
const WORDS: Record<string, string> = {};
Object.keys(GROUPS).forEach(k => (GROUPS[k] || '').split(',').forEach(w => { const x = w.trim().toLowerCase(); if (x && !WORDS[x]) WORDS[x] = k; }));
const SKIP = new Set(['a', 'an', 'the', 'my', 'to', 'of', 'and', 'in', 'on', 'at', 'for', 'with', 'go', 'be']);
const CUTE = ['pop', 'boing', 'tada', 'zing', 'ding', 'wow', 'yay', 'sparkle'];
let lastCute = '';

/** the clip key for a vocabulary word, or null when the word has no special sound */
export function critterKeyFor(word: string): string | null {
  const w = String(word || '').toLowerCase().replace(/[^a-z' -]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!w) return null;
  if (WORDS[w]) return WORDS[w] as string;
  const toks = w.split(' ').filter(t => t && !SKIP.has(t));
  for (let i = toks.length - 1; i >= 0; i--) {
    const t = toks[i] as string;
    const hit = WORDS[t] || (t.endsWith('es') ? WORDS[t.slice(0, -2)] : undefined) || (t.endsWith('s') ? WORDS[t.slice(0, -1)] : undefined) || (t.endsWith('ing') ? WORDS[t.slice(0, -3)] : undefined);
    if (hit) return hit;
  }
  return null;
}
/** a random cute pop that is not the same as the last one */
export function cuteKey(): string {
  let k = CUTE[Math.floor(Math.random() * CUTE.length)] as string;
  for (let i = 0; i < 4 && k === lastCute; i++) k = CUTE[Math.floor(Math.random() * CUTE.length)] as string;
  lastCute = k; return k;
}
/** every word that has its own sound (for the teacher's sound board / tests) */
export function critterWordCount(): number { return Object.keys(WORDS).length; }

/* ---------- playback (the one shared AudioContext, like the voice pack) ---------- */
const bufs = new Map<string, Promise<AudioBuffer | null>>();
let cur: { src: AudioBufferSourceNode; done: () => void } | null = null;
function load(key: string): Promise<AudioBuffer | null> {
  const have = bufs.get(key); if (have) return have;
  const ac = sharedAudio();
  const p: Promise<AudioBuffer | null> = !ac || typeof fetch === 'undefined' ? Promise.resolve(null)
    : fetch(BASE + key + '.mp3').then(r => (r.ok ? r.arrayBuffer() : null))
      .then(ab => (ab ? new Promise<AudioBuffer | null>(res => { try { ac.decodeAudioData(ab, b => res(b), () => res(null)); } catch { res(null); } }) : null))
      .catch(() => null);
  bufs.set(key, p.then(b => { if (!b) bufs.delete(key); return b; })); /* a failed load may be tried again */
  return bufs.get(key) as Promise<AudioBuffer | null>;
}
export function stopCritter() { if (cur) { const c = cur; cur = null; try { c.src.stop(); } catch { /* ignore */ } c.done(); } }
/** Play one clip. Resolves true when it played (onEnd fires when it ends), false when it could not (sound off, no file, no audio). */
export function playCritter(key: string, onEnd?: () => void): Promise<boolean> {
  if (vol <= 0) return Promise.resolve(false);
  const ac = sharedAudio(); if (!ac) return Promise.resolve(false);
  return load(key).then(buf => {
    if (!buf) return false;
    try {
      if (ac.state !== 'running') ac.resume().catch(() => { /* needs a tap */ });
      stopCritter();
      const src = ac.createBufferSource(); src.buffer = buf;
      const g = ac.createGain(); g.gain.value = Math.min(1, 0.55 + vol * 0.6);
      src.connect(g); g.connect(ac.destination);
      let ended = false; const done = () => { if (ended) return; ended = true; if (cur && cur.src === src) cur = null; if (onEnd) onEnd(); };
      src.onended = done; cur = { src, done }; src.start();
      return true;
    } catch { return false; }
  });
}
/** warm the cache for a few likely clips (called when the town appears) */
export function preloadCritters(keys: string[]) { keys.forEach(k => { void load(k); }); }
