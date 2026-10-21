import { Item } from '../lib/core';
export type GameCtx = {
  gid: string; grade: number; pool: Item[]; all: Item[]; sents: string[];
  choice: 'pic' | 'word'; tv: boolean; relax: boolean; speech: boolean; color: string;
  finish: (score: number, total: number, opts?: { title?: string }) => void;
  record: (word: string, correct: boolean) => void;
};
