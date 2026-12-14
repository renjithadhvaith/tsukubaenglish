/* 🎯 Activities for each unit (15 Dec 2026, Renjith: "only put the activities relevant to that unit … examples must be
   based on that unit"). Every unit lists only the activities that practise ITS key sentences, best first (the first three
   get ⭐). Activities that are shared by several units either read the unit's own words and key sentences already
   (Mystery Reveal, Secret Sentence, Class Spectrum, Speed Talk, Flash Count, Secret Number, Magic Stick, Survey,
   Record → Replay, Secret Strike, Janken Steal, Class Feud, Find Your Twin (ES), the JHS packs), or get the unit's own
   questions from UNIT_LINES below. An empty list = this unit's practice is in the Games tab (alphabet units). */

export const UNIT_ACTS: Record<string, string[]> = {
  /* Let's Try 1 (Grade 3) */
  'g3/u1': ['speedtalk', 'monster', 'sayitlike'],
  'g3/u2': ['sayitlike', 'reveal', 'speedtalk'],
  'g3/u3': ['flashcount', 'secretnum'],
  'g3/u4': ['spectrum', 'reveal', 'builder'],
  'g3/u5': ['feud', 'strike', 'spectrum', 'builder'],
  'g3/u6': [],
  'g3/u7': ['shapes', 'flashcount', 'reveal'],
  'g3/u8': ['zoom', 'reveal'],
  'g3/u9': ['reveal', 'speedtalk'],
  /* Let's Try 2 (Grade 4) */
  'g4/u1': ['speedtalk', 'sayitlike'],
  'g4/u2': ['reveal', 'speedtalk'],
  'g4/u3': ['reveal', 'spectrum', 'builder', 'survey2'],
  'g4/u4': ['clocktower', 'speedtalk'],
  'g4/u5': ['strike', 'spotdiff', 'flashcount', 'reveal'],
  'g4/u6': [],
  'g4/u7': ['orderup', 'feud', 'reveal'],
  'g4/u8': ['reveal', 'speedtalk'],
  'g4/u9': ['clocktower', 'builder', 'speedtalk'],
  /* New Horizon Elementary 5 */
  'g5/talk': ['gacha', 'speedtalk', 'magicstick'],
  'g5/u1': ['monster', 'speedtalk', 'strike'],
  'g5/u2': ['secretnum', 'speedtalk', 'survey2'],
  'g5/u3': ['spectrum', 'builder', 'strike', 'jsteal'],
  'g5/u4': ['dreamfriend', 'jsteal', 'builder'],
  'g5/u5': ['spyfall', 'mewo', 'builder', 'speedtalk'],
  'g5/u6': ['claydiner', 'orderup', 'feud'],
  'g5/u7': ['speedtalk', 'twin', 'builder'],
  'g5/u8': ['recrev', 'dreamfriend', 'jsteal'],
  /* New Horizon Elementary 6 */
  'g6/u0': [],
  'g6/talk': ['gacha', 'speedtalk', 'magicstick'],
  'g6/u1': ['recrev', 'speedtalk', 'builder'],
  'g6/u2': ['spectrum', 'clocktower', 'builder', 'survey2'],
  'g6/u3': ['alibi', 'fortunately', 'speedtalk'],
  'g6/u4': ['speedtalk', 'twin', 'builder', 'reveal'],
  'g6/u5': ['reveal', 'builder', 'speedtalk'],
  'g6/u6': ['oceanchain', 'builder', 'reveal'],
  'g6/u7': ['moviedir', 'memalbum', 'speedtalk'],
  'g6/u8': ['recrev', 'speedtalk', 'feud'],
  'g6/u9': ['flowerpark', 'gacha', 'magicstick', 'fortunately'],
  /* New Horizon 1 (中1) */
  'g7/u0': ['speedtalk', 'strike'],
  'g7/u1': ['fsw', 'strike', 'hotseat', 'spectrum'],
  'g7/u2': ['fsw', 'dreamfriend', 'hotseat', 'monster'],
  'g7/u3': ['fsw', 'feud', 'hotseat', 'survey2'],
  'g7/u4': ['fsw', 'spotdiff', 'flashcount', 'hotseat'],
  'g7/u5': ['fsw', 'jsteal', 'hotseat'],
  'g7/u6': ['twin', 'fsw', 'hotseat'],
  'g7/u7': ['fsw', 'hotseat', 'magicstick'],
  'g7/u8': ['fsw', 'opinion', 'hotseat'],
  'g7/u9': ['alibi', 'fsw', 'fortunately', 'hotseat'],
  'g7/u10': ['alibi', 'fsw', 'hotseat', 'fortunately'],
  /* New Horizon 2 (中2) */
  'g8/u0': ['alibi', 'fortunately', 'fsw'],
  'g8/u1': ['fsw', 'hotseat', 'speedtalk'],
  'g8/u2': ['opinion', 'haunted', 'fsw', 'hotseat'],
  'g8/u3': ['island', 'fsw', 'hotseat'],
  'g8/u4': ['hotline', 'opinion', 'fsw', 'hotseat'],
  'g8/u5': ['fsw', 'hotseat', 'magicstick'],
  'g8/u6': ['twin', 'opinion', 'survey2', 'recrev', 'fsw'],
  'g8/u7': ['fsw', 'hotseat', 'zoom'],
  /* New Horizon 3 (中3) */
  'g9/u1': ['fsw', 'hotseat', 'strike'],
  'g9/u2': ['fsw', 'hotseat'],
  'g9/u3': ['opinion', 'fsw', 'hotseat', 'hotline'],
  'g9/u4': ['fsw', 'hotseat', 'hotline'],
  'g9/u5': ['dreamfriend', 'escape', 'fsw', 'hotseat', 'recrev'],
  'g9/u6': ['psych', 'hotline', 'island', 'opinion', 'fsw'],
};

/** a unit's own questions / lines for activities whose built-in examples are only per grade */
export const UNIT_LINES: Record<string, Record<string, string[]>> = {
  'g3/u1': { sayitlike: ['Hello!', 'Hello, I’m Ken.', 'Nice to meet you.', 'Goodbye!', 'See you!'], monster: ['Hello, I’m ___. I’m from ___.'] },
  'g3/u2': { sayitlike: ['How are you?', 'I’m happy.', 'I’m sleepy.', 'I’m hungry.', 'I’m fine, thank you.', 'I’m great!'] },
  'g3/u5': { feud: ['What sport do you like? | soccer, baseball, swimming, basketball, tennis', 'What fruit do you like? | apples, bananas, strawberries, melons, grapes', 'What food do you like? | curry, sushi, pizza, ramen, hamburgers'] },
  'g3/u8': { zoom: ['What’s this?', 'Is it big?', 'Is it round?', 'Is it an animal?', 'Is it food?'] },
  'g4/u1': { sayitlike: ['Hello!', 'Good morning!', 'Good afternoon!', 'Good night!', 'See you!'] },
  'g4/u7': { feud: ['What do you want? | a hamburger, a pizza, a hot dog, rice balls, spaghetti', 'What sweets do you want? | ice cream, a donut, a cake, chocolate, pudding', 'What drink do you want? | orange juice, milk, green tea, water, soda'] },
  'g5/u1': { monster: ['I’m ___. ___-___-___ (spell it). I like ___.'] },
  'g5/u5': { spyfall: ['What do you have there?', 'Can we eat there?', 'Can we see animals there?', 'Is it in our town?', 'What can we do there?', 'Is it big?'] },
  'g5/u6': { feud: ['What would you like? | ramen, sushi, curry and rice, tempura, udon', 'What would you like for dessert? | ice cream, cake, shaved ice, pudding, parfait', 'What would you like to drink? | green tea, orange juice, milk, water, soda'] },
  'g6/u3': { alibi: ['Where did you go?', 'What did you eat?', 'Who did you go with?', 'How was it?', 'What did you see?', 'What did you buy?'] },
  'g6/u8': { feud: ['What do you want to be? | a soccer player, a teacher, a doctor, a YouTuber, a baker', 'What club do you want to join? | the soccer club, the brass band, the art club, the baseball club, the tennis club', 'What do you want to study? | English, science, math, music, P.E.'] },
  'g7/u2': { monster: ['This is ___. She / He is ___. She / He is not ___.'] },
  'g7/u3': { feud: ['What is your favorite subject? | P.E., English, math, music, art', 'What is your favorite school lunch? | curry, fried chicken, ramen, age-pan, jelly', 'What is your favorite place in our school? | the gym, the library, the music room, the classroom, the schoolyard', 'How do you come to school? | by bike, on foot, by car, by bus, by train'] },
  'g7/u9': { alibi: ['Where did you go during winter vacation?', 'What did you eat on New Year’s Day?', 'Did you stay in Tsukuba?', 'Who did you go with?', 'What did you do there?', 'Where did you stay?'] },
  'g7/u10': { alibi: ['What were you doing at 7 p.m.?', 'Where were you at 4:30?', 'Were you at home then?', 'Who were you with?', 'Was it cold?', 'What was your friend doing then?'] },
  'g8/u0': { alibi: ['Where did you go in spring vacation?', 'What did you do there?', 'Who did you go with?', 'What did you eat?', 'How did you go there?', 'What time did you get home?'] },
  'g8/u2': { haunted: ['What do you eat when you go to a festival?', 'What do you order when you go to a ramen shop?', 'If you have time, what local food do you want to try?', 'What local food do you like? Why?', 'Do you think that natto is delicious? Why?'] },
  'g8/u4': { hotline: ['I’m going to stay with a family in Australia. What do I have to do?', 'My host family gets up at six. I’m always late!', 'I can’t speak perfect English. I’m nervous.', 'Showers are short in my host family’s house. Help!', 'I don’t like the food at my homestay.', 'I want to make friends at my homestay school.'] },
  'g8/u7': { zoom: ['Is it made of wood?', 'Is it used at school?', 'Is it made in Japan?', 'Is it sold at a convenience store?', 'Is it used in the kitchen?'] },
  'g9/u3': { hotline: ['Sea otters are in danger. What can we do?', 'Our beach has a lot of plastic. What should we do?', 'I want to help animals, but I’m only fifteen.', 'Birds hit the windows of our school.', 'There are too many stray cats in my town.'] },
  'g9/u4': { hotline: ['An earthquake! I don’t know where the shelter is.', 'I don’t know what to put in my emergency bag.', 'My family doesn’t know where we will meet in a disaster.', 'I want to know what I can do for old people near my house.', 'Tell me what I should do in a big typhoon.'] },
  'g9/u6': { hotline: ['I wish I could speak English well.', 'I’m new in Japan and I have no friends yet.', 'What would you do if you were me? I lost my phone.', 'I wish I had more time to study.', 'There is no clean water in my friend’s town.'] },
};

/** Find Your Twin for JHS units whose grammar is the choice itself */
export const UNIT_TWIN: Record<string, [string, string, string][]> = {
  'g5/u7': [['Where do you want to go, ___ or ___?', 'Hokkaido ⛄', 'Okinawa 🏖️'], ['Where do you want to go, ___ or ___?', 'Kyoto 🏯', 'Tokyo 🗼'], ['What do you want to eat, ___ or ___?', 'sushi 🍣', 'ramen 🍜'], ['Where do you want to go, ___ or ___?', 'an onsen ♨️', 'a theme park 🎢'], ['When do you want to go, ___ or ___?', 'in summer ☀️', 'in winter ❄️']],
  'g6/u4': [['Where do you want to go, ___ or ___?', 'Australia 🦘', 'Italy 🍕'], ['What do you want to see, ___ or ___?', 'the Eiffel Tower 🗼', 'the Great Wall 🏯'], ['Where do you want to go, ___ or ___?', 'Egypt 🐫', 'Brazil ⚽'], ['What do you want to eat, ___ or ___?', 'pizza in Italy 🍕', 'curry in India 🍛'], ['Where do you want to go, ___ or ___?', 'Hawaii 🌺', 'Canada 🍁']],
  'g7/u6': [['Which do you like, ___ or ___?', 'rakugo 🪭', 'manzai 🎤'], ['Which do you like, ___ or ___?', 'summer ☀️', 'winter ⛄'], ['Which do you like, ___ or ___?', 'books 📚', 'movies 🎬'], ['Which do you like, ___ or ___?', 'the sea 🌊', 'the mountains ⛰️'], ['Which do you want, ___ or ___?', 'a dog 🐶', 'a cat 🐱']],
  'g8/u6': [['Which is more interesting, ___ or ___?', 'math 📐', 'science 🔬'], ['Which is bigger, ___ or ___?', 'a volleyball 🏐', 'a basketball 🏀'], ['Which is better, ___ or ___?', 'summer ☀️', 'winter ⛄'], ['Which is more exciting, ___ or ___?', 'Tokyo 🗼', 'Tsukuba 🚀'], ['Which is the most popular, ___ or ___?', 'soccer ⚽', 'baseball ⚾']],
};

/** the unit key from the page address (#/g6/u7/…) */
export function hashUnit(): string { try { const p = window.location.hash.replace(/^#\/?/, '').split('/'); return p[0] + '/' + (p[1] || ''); } catch { return ''; } }
/** this unit's own lines for an activity, or the fallback */
export function unitLines(act: string, fallback: string[]): string[] { const l = UNIT_LINES[hashUnit()]?.[act]; return l && l.length ? l : fallback; }
/** the activities to show in a unit (Grade Mix: every activity of that book's units) */
export function actsForUnit(key: string): string[] | null {
  if (/\/mix$/.test(key)) { const g = (key.split('/')[0] ?? '') + '/'; return Array.from(new Set(Object.keys(UNIT_ACTS).filter(k => k.startsWith(g)).flatMap(k => UNIT_ACTS[k] ?? []))); }
  return UNIT_ACTS[key] ?? null;
}
