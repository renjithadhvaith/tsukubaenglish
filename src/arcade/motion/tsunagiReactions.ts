/* 🎭 Tsunagi, the theatre's presenter: which of her APPROVED cut-out poses goes with each lesson event (Nov 2026).
   Only existing pictures from public/tsunagi/poses/ are used (Renjith's own pose sheets, never redrawn, mirrored or
   stretched — see data/tsunagiPoses.ts). Each reaction has a small motion that is computed from the lesson clock
   (TsunagiPresenter), so she pauses when the lesson pauses and never distracts from the board. */
import type { Reaction } from './lessonScript';

export type ReactionInfo = { pose: string; motion: 'pop' | 'bounce' | 'shake' | 'tilt' | 'none'; label: string; line: string };
export const REACTIONS: Record<Reaction, ReactionInfo> = {
  idle: { pose: '102-sitting-smile', motion: 'none', label: 'Tsunagi is watching', line: '' },
  intro: { pose: '001-wave', motion: 'pop', label: 'Tsunagi introduces the lesson', line: 'Hi! Watch with me.' },
  think: { pose: '013-wondering-question', motion: 'tilt', label: 'Tsunagi is thinking', line: 'Hmm…' },
  look: { pose: '068-reading-glasses', motion: 'tilt', label: 'Tsunagi looks at the board', line: 'Let’s look closely.' },
  point: { pose: '085-pointing', motion: 'pop', label: 'Tsunagi points at the board', line: 'Look here!' },
  explain: { pose: '082-teacher-pointer', motion: 'pop', label: 'Tsunagi explains', line: 'Here is why.' },
  warn: { pose: '060-megaphone', motion: 'shake', label: 'Tsunagi warns you', line: 'Careful!' },
  surprised: { pose: '057-surprised', motion: 'bounce', label: 'Tsunagi is surprised', line: 'Whoa!' },
  encourage: { pose: '017-thumbs-up', motion: 'pop', label: 'Tsunagi encourages you', line: 'You can do it!' },
  celebrate: { pose: '083-confetti-cheer', motion: 'bounce', label: 'Tsunagi celebrates', line: 'Yes!' },
  ask: { pose: '106-wondering-question', motion: 'tilt', label: 'Tsunagi asks a question', line: 'Your turn!' },
  comfort: { pose: '098-heart-hug', motion: 'pop', label: 'Tsunagi comforts you', line: 'That’s OK — mistakes teach us.' },
  detective: { pose: '027-magnifying-glass', motion: 'tilt', label: 'Detective Tsunagi', line: 'Let’s investigate.' },
  trophy: { pose: '076-trophy', motion: 'bounce', label: 'Tsunagi with a trophy', line: 'Well done!' },
  idea: { pose: '014-idea-bulb', motion: 'pop', label: 'Tsunagi has an idea', line: 'Idea!' },
};
export const ALL_POSES = Array.from(new Set(Object.values(REACTIONS).map(r => r.pose)));

/** the reaction after a student's answer: first-try success → celebrate, success after help → encourage,
    a wrong try → comfort (never a sad face), "show me" → explain */
export function answerReaction(ok: boolean, firstTry: boolean, shown = false): Reaction {
  if (shown) return 'explain';
  if (!ok) return 'comfort';
  return firstTry ? 'celebrate' : 'encourage';
}
