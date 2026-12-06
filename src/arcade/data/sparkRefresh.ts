// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* 🔄 Spark refresh prompt (Dec 2026). The teacher copies this into a NEW Claude chat whenever they want fresh items;
   Claude researches, checks, pushes to GitHub main and (if it can) clicks Publish → Update in Lovable.
   Replaces the old monthly scheduled task, so nothing is ever pushed without the teacher asking. */
import { PAPERS } from './researchSpark';
import { QUESTIONS } from './questionSpark';

export type RefreshWhat = 'papers' | 'questions';

export function buildRefreshPrompt(what: RefreshWhat, today: Date = new Date()): string {
  const day = today.toISOString().slice(0, 10);
  const papers = what === 'papers';
  const file = papers ? 'src/arcade/data/researchSpark.ts (PAPERS, themes RS_THEMES)' : 'src/arcade/data/questionSpark.ts (QUESTIONS, themes QS_THEMES)';
  const count = papers ? `${PAPERS.length} papers, newest year ${Math.max(...PAPERS.map(p => p.year))}` : `${QUESTIONS.length} questions`;
  const task = papers
    ? [
      '2. Find 6–8 NEW research papers from the last ~12 months that help teach English to Japanese elementary/junior-high children (games, gesture, songs, pronunciation, vocabulary memory, speaking confidence, immersion, AI tutors, grammar). Good sources: J-STAGE, JALT, ERIC, Frontiers, Cambridge, SAGE, Benjamins, De Gruyter, arXiv cs.CL, LingBuzz (only papers with a classroom angle).',
      '   Add a paper ONLY if your search results show its real title, authors, year, venue and a working URL. Never guess or invent. If part of a title was cut off, mark it "(full title at the link)". Write summary / whyKids / idea in your own words.',
    ]
    : [
      '2. Add 4–6 NEW "why does English do that?" questions (semantics, pragmatics, politeness, tense/aspect, articles, ambiguity, Japanese↔English contrasts) that the list does not already cover, pitched at high-school level.',
      '   Use a `read` link only if you found and checked it in your search results; otherwise leave `read` out. Never invent Stack Exchange or Reddit thread URLs.',
    ];
  return [
    `🔄 Refresh ${papers ? '🔬 Research Spark' : '💬 Question Spark'} in my Learning Hub (${day}).`,
    '',
    `Repo: renjithadhvaith/tsukubaenglish, branch main. File: ${file}. It has ${count} right now.`,
    '',
    '1. Attach and clone the repo, read AGENTS.md and follow it (never force-push or rewrite history). Read the file and copy its exact style, fields and tone.',
    ...task,
    '3. No duplicates: new ids (and URLs) must not match existing ones, and every theme key must be valid.',
    '4. Show me the list of what you will add (titles + one line each) before you edit, so I can drop any.',
    '5. Run all tests (`npx vitest run`) and the build (`npx vite build`). Everything must pass; if not, fix it or push nothing.',
    '6. Commit only that data file to main ("🔄 Spark refresh: +N …") and push (plain push).',
    '7. Then publish in Lovable: if the built-in browser is available and I am signed in to Lovable, open my Tsukubaenglish project and click Publish → Update. If you cannot, tell me it is ready for me to click. Do not deploy to Netlify.',
    '8. Finish with a short report: what was added, anything skipped and why, and the commit id.',
  ].join('\n');
}
