import { Item, distinctPicCount, isSimpleWord } from '../lib/core';
export type Tab = 'Warm up' | 'Listen' | 'Speak' | 'Read & Write' | 'Team';
export type Meta = { id: string; name: string; emoji: string; tab: Tab; desc: string; modes: string; isNew?: boolean; need: (pool: Item[], sents: string[], all: Item[]) => string | null };
const pics = (n: number) => (pool: Item[]) => distinctPicCount(pool) >= n ? null : `This game needs at least ${n} different pictures.`;
export const GAME_META: Meta[] = [
  { id: 'flash', name: 'Flashcards', emoji: '🃏', tab: 'Warm up', desc: 'Tap to flip, or let Beat mode run for a class drill.', modes: '📱📺', need: p => p.length ? null : 'No words.' },
  { id: 'beat', name: 'Beat Chant', emoji: '🥁', tab: 'Warm up', desc: 'Say each word on the beat. It gets faster!', modes: '📺📱', isNew: true, need: pics(4) },
  { id: 'listen', name: 'Listen & Pick', emoji: '👂', tab: 'Listen', desc: 'Hear a word, then tap the right answer.', modes: '📱📺', need: pics(3) },
  { id: 'balloon', name: 'Balloon Pop', emoji: '🎈', tab: 'Listen', desc: 'Pop the balloon you hear before it flies away.', modes: '📱📺', isNew: true, need: pics(4) },
  { id: 'whack', name: 'Whack-a-Word', emoji: '🔨', tab: 'Listen', desc: 'Moles pop up. Whack the one you hear!', modes: '📱📺', isNew: true, need: pics(4) },
  { id: 'karuta', name: 'Karuta Duel', emoji: '🎴', tab: 'Listen', desc: 'Two players. Be first to touch the card!', modes: '📱📺', isNew: true, need: pics(4) },
  { id: 'bingo', name: 'Bingo', emoji: '🎯', tab: 'Listen', desc: 'Call words aloud and mark the card.', modes: '📺📱', need: pics(4) },
  { id: 'bomb', name: 'Bomb Pass', emoji: '💣', tab: 'Speak', desc: 'Say the word and pass it on before it goes POP!', modes: '📺📱', isNew: true, need: p => p.length ? null : 'No words.' },
  { id: 'mystery', name: 'Mystery Picture', emoji: '🔍', tab: 'Speak', desc: 'Guess the picture before all the tiles are gone.', modes: '📺📱', isNew: true, need: pics(4) },
  { id: 'memory', name: 'Memory Match', emoji: '🧠', tab: 'Read & Write', desc: 'Match each picture with its word.', modes: '📱📺', need: pics(3) },
  { id: 'sent', name: 'Sentence Builder', emoji: '🧩', tab: 'Read & Write', desc: 'Tap the words into the right order.', modes: '📱📺', need: (_p, s) => s.length ? null : 'This unit has no sentences yet.' },
  { id: 'spell', name: 'Spell Rescue', emoji: '✏️', tab: 'Read & Write', desc: 'Fill in the missing letters.', modes: '📱', isNew: true, need: p => p.filter(i => isSimpleWord(i.w)).length >= 3 ? null : 'This game needs at least 3 single words (like “apple”).' },
  { id: 'sound', name: 'Sound Detective', emoji: '🕵️', tab: 'Read & Write', desc: 'Find words that start or end with the same sound.', modes: '📱📺', isNew: true, need: p => p.filter(i => isSimpleWord(i.w)).length >= 6 ? null : 'This game needs more single words (like “bus”).' },
  { id: 'quiz', name: 'Team Quiz', emoji: '🏆', tab: 'Team', desc: 'Teams take turns. Watch for chance cards!', modes: '📺', need: pics(3) },
  { id: 'wheel', name: 'Lucky Wheel', emoji: '🎡', tab: 'Team', desc: 'Spin for a word and a challenge.', modes: '📺', isNew: true, need: p => p.length ? null : 'No words.' },
  { id: 'shop', name: 'Shop Challenge', emoji: '🛒', tab: 'Team', desc: 'Order a meal within your budget.', modes: '📱📺', isNew: true, need: (_p, _s, all) => all.filter(i => i.price !== undefined).length >= 6 ? null : 'Only for units with prices (Grade 5 Unit 6).' },
];
export const TABS: Tab[] = ['Warm up', 'Listen', 'Speak', 'Read & Write', 'Team'];
