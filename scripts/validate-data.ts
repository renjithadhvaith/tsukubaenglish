/* 🔎 Data validator for the Learning Hub (quiz, sentence, word and phonics data).
   Run:  bun scripts/validate-data.ts          (CI runs this on every push)
         bun scripts/validate-data.ts --all    (also prints every warning)
   ERRORS stop CI (exit code 1): broken data a student would see as a bug.
   WARNINGS are printed as counts only: things worth a look, but not wrong for sure.
   Pure checks live in validateData() so the unit test (src/test/validate-data.test.ts) can call them. */
import { DATA } from "../src/arcade/data/units";
import { builtinQuiz, type EsQ } from "../src/arcade/data/esQuiz";
import { fixQuiz } from "../src/arcade/data/quizFix";
import { TEACHER_QUIZ } from "../src/arcade/data/teacherQuiz";
import { KEY_SENTENCES, KEY_PAIRS } from "../src/arcade/data/keySentences";
import { PHON, PAIRS, PAIR_BANK } from "../src/arcade/data/phonics";

export type Issue = {
  level: "error" | "warn";
  code: string;
  where: string;
  msg: string;
};
type Row = {
  id?: string;
  kind?: string;
  grade: string;
  unit: string;
  question: string;
  ja?: string;
  answer: string;
  wrong: string[];
  pic?: string;
};

const norm = (s: string) =>
  String(s || "")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
const JA = /[\u3040-\u30ff\u3400-\u9fff]/;
const IPA_OK = new Set(
  "ɑː æ ʌ ɔː aʊ ə aɪ ɛ ɝ ɚ eɪ ɪ iː oʊ ɔɪ ʊ uː b tʃ d ð f ɡ g h dʒ k l m n ŋ p r s ʃ t θ v w j z ʒ ɑ ɔ i u e o a ɜː ɜ ɒ".split(
    " ",
  ),
);

/** grade → set of unit ids (plus '' = whole grade and 'mix') */
export function unitIndex(): Record<string, Set<string>> {
  const m: Record<string, Set<string>> = {};
  DATA.forEach((G) => {
    m[G.id] = new Set<string>(["", "mix", ...G.units.map((u) => u.id)]);
  });
  return m;
}

export function checkUnits(out: Issue[]): void {
  const gids = new Set<string>();
  DATA.forEach((G) => {
    if (gids.has(G.id))
      out.push({
        level: "error",
        code: "grade-dup",
        where: G.id,
        msg: "Two grades share this id.",
      });
    gids.add(G.id);
    const uids = new Set<string>();
    G.units.forEach((u) => {
      const at = `${G.id}/${u.id}`;
      if (!u.id || !/^[a-z0-9]+$/.test(u.id))
        out.push({
          level: "error",
          code: "unit-id",
          where: at,
          msg: "Unit id must be small letters and numbers.",
        });
      if (uids.has(u.id))
        out.push({
          level: "error",
          code: "unit-dup",
          where: at,
          msg: "Two units in this grade share this id.",
        });
      uids.add(u.id);
      if (!String(u.title || "").trim())
        out.push({
          level: "error",
          code: "unit-title",
          where: at,
          msg: "Unit has no title.",
        });
      const seen = new Map<string, string>();
      let words = 0;
      String(u.text || "")
        .split(/\r?\n/)
        .forEach((raw, i) => {
          const line = raw.trim();
          if (!line || line[0] === "#") return;
          const parts = (
            line.includes("\t")
              ? line.split("\t")
              : line.includes("|")
                ? line.split("|")
                : line.split(",")
          ).map((s) => s.trim());
          const [w = "", p = "", j = ""] = parts;
          words++;
          if (!w) {
            out.push({
              level: "error",
              code: "word-empty",
              where: `${at} line ${i + 1}`,
              msg: "Word line with no word: " + line,
            });
            return;
          }
          if (!p)
            out.push({
              level: "warn",
              code: "word-nopic",
              where: `${at} ${w}`,
              msg: "No picture (the word itself is shown).",
            });
          /* JHS lines are "word|Japanese|": the meaning sits in the picture slot, so look in both */
          if (!JA.test(j) && !JA.test(p))
            out.push({
              level: "warn",
              code: "word-noja",
              where: `${at} ${w}`,
              msg: "No Japanese meaning.",
            });
          if (
            parts[3] !== undefined &&
            parts[3] !== "" &&
            isNaN(Number(parts[3]))
          )
            out.push({
              level: "error",
              code: "word-price",
              where: `${at} ${w}`,
              msg: "Price is not a number: " + parts[3],
            });
          const k = w.toLowerCase();
          const prev = seen.get(k);
          if (prev !== undefined && prev !== p)
            out.push({
              level: "warn",
              code: "word-dup-pic",
              where: `${at} ${w}`,
              msg: `Same word twice with different pictures (${prev} / ${p}).`,
            });
          seen.set(k, p);
        });
      if (!u.review && !words)
        out.push({
          level: "error",
          code: "unit-empty",
          where: at,
          msg: "Unit has no words.",
        });
      const ss = new Set<string>();
      (u.sents || []).forEach((s, i) => {
        const t = typeof s === "string" ? s : "";
        if (!t.trim())
          out.push({
            level: "error",
            code: "sent-empty",
            where: `${at} sentence ${i + 1}`,
            msg: "Empty sentence.",
          });
        if (ss.has(norm(t)))
          out.push({
            level: "warn",
            code: "sent-dup",
            where: `${at}`,
            msg: "Sentence twice: " + t,
          });
        ss.add(norm(t));
      });
    });
  });
}

/** checks one quiz question; `src` says where it came from */
export function checkQuestion(
  q: Row,
  src: string,
  units: Record<string, Set<string>>,
  out: Issue[],
): void {
  const at = `${src} ${q.grade}/${q.unit || "(grade)"} “${q.question.slice(0, 50)}”${q.id ? " " + q.id.slice(0, 8) : ""}`;
  const E = (code: string, msg: string) =>
    out.push({ level: "error", code, where: at, msg });
  const W = (code: string, msg: string) =>
    out.push({ level: "warn", code, where: at, msg });
  if (!units[q.grade]) {
    E("q-grade", "Unknown grade.");
    return;
  }
  if (!units[q.grade]!.has(q.unit || ""))
    E(
      "q-unit",
      `Unit “${q.unit}” is not in ${q.grade}: students never see this question in a unit.`,
    );
  if (!q.question.trim()) E("q-empty", "No question.");
  if (!q.answer.trim()) E("q-noanswer", "No right answer.");
  const wrong = (q.wrong || [])
    .map((s) => String(s || "").trim())
    .filter(Boolean);
  if (wrong.length < 2) E("q-fewwrong", "Needs at least 2 wrong answers.");
  if (wrong.length > 3) W("q-manywrong", "More than 3 wrong answers.");
  const a = norm(q.answer);
  if (wrong.some((x) => norm(x) === a))
    E(
      "q-answer-in-wrong",
      "The right answer is also listed as a wrong answer.",
    );
  if (new Set(wrong.map(norm)).size !== wrong.length)
    E("q-dup-wrong", "Two wrong answers are the same.");
  if (/[|;]/.test(q.question + q.answer))
    W("q-sep", "Has | or ; inside the question or answer.");
  if (q.question.length > 300)
    E(
      "q-long",
      "Question is longer than 300 letters (the database refuses it).",
    );
  if ([q.answer, ...wrong].some((o) => o.length > 120))
    E("q-long-answer", "An answer is longer than 120 letters.");
  if (!String(q.ja || "").trim()) W("q-noja", "No Japanese help.");
  if (/\s{2,}/.test(q.question.trim())) W("q-spaces", "Two spaces in a row.");
  /* give-aways: only the right answer ends with . ? ! (or only it does not), or only it starts with a capital letter */
  if (wrong.length >= 2) {
    const end = (t: string) =>
      /[.?!]$/.test(t.trim()) && !/(?:\b[A-Za-z]\.|\betc\.)$/.test(t.trim());
    const cap = (t: string) =>
      /^[A-Z]/.test(t.trim()) && !/^I\b/.test(t.trim());
    if (wrong.every((x) => end(x) !== end(q.answer)))
      W(
        "q-cue-punct",
        `Only the right answer ${end(q.answer) ? "ends" : "does not end"} with . ? or ! so it can be guessed without reading.`,
      );
    if (
      /^[A-Za-z]/.test(q.answer) &&
      wrong.every((x) => /^[A-Za-z]/.test(x) && cap(x) !== cap(q.answer)) &&
      !/^I\b/.test(q.answer.trim()) &&
      wrong.every((x) => !/^I\b/.test(x))
    )
      W(
        "q-cue-capital",
        "Only the right answer starts differently (capital or small letter).",
      );
  }
  if ((q.question.match(/_{2,}/g) || []).length > 1 && !/[\/,]/.test(q.answer))
    W("q-blanks", "Two blanks but the answer looks like one piece.");
}

export function checkQuiz(out: Issue[]): void {
  const units = unitIndex();
  const seen = new Map<string, string>();
  const dup = (q: Row, src: string) => {
    const k = [q.grade, q.unit, norm(q.question), q.pic || ""].join("|");
    const prev = seen.get(k);
    if (prev)
      out.push({
        level: prev === src ? "error" : "warn",
        code: "q-dup",
        where: `${src} ${q.grade}/${q.unit} “${q.question.slice(0, 50)}”`,
        msg: `Same question twice (also in ${prev}).`,
      });
    else seen.set(k, src);
  };
  const builtin = builtinQuiz();
  /* questions are checked the way students see them (after data/quizFix.ts); doubles are counted on the saved words */
  const shown = (r: Row): Row => {
    const f = fixQuiz({
      g: r.grade,
      u: r.unit,
      q: r.question,
      ja: r.ja || "",
      a: r.answer,
      x: r.wrong,
      ...(r.pic ? { pic: r.pic } : {}),
      ...(r.id ? { id: r.id } : {}),
    } as EsQ);
    return { ...r, question: f.q, ja: f.ja, answer: f.a, wrong: f.x };
  };
  builtin.forEach((b: EsQ) => {
    const r: Row = {
      grade: b.g,
      unit: b.u,
      question: b.q,
      ja: b.ja,
      answer: b.a,
      wrong: b.x,
      ...(b.pic ? { pic: b.pic } : {}),
    };
    checkQuestion(shown(r), "built-in", units, out);
    dup(r, "built-in");
  });
  const ids = new Set<string>();
  const builtinKeys = new Set(
    builtin.map((b) => [b.g, b.u, b.q, b.pic || ""].join("|")),
  );
  (TEACHER_QUIZ as Row[]).forEach((r) => {
    if (r.unit === "__diary" || r.unit === "__cfg") return;
    if (r.id) {
      if (ids.has(r.id))
        out.push({
          level: "error",
          code: "tq-id-dup",
          where: "teacher " + r.id,
          msg: "Two teacher rows share this id.",
        });
      ids.add(r.id);
    }
    if (r.kind === "hide") {
      if (
        !builtinKeys.has([r.grade, r.unit, r.question, r.pic || ""].join("|"))
      )
        out.push({
          level: "warn",
          code: "tq-hide-nothing",
          where: `teacher ${r.grade}/${r.unit} “${r.question.slice(0, 50)}”`,
          msg: "This “hide” row hides no built-in question any more.",
        });
      return;
    }
    checkQuestion(shown(r), "teacher", units, out);
    dup(r, "teacher");
  });
}

export function checkSentences(out: Issue[]): void {
  const units = unitIndex();
  const key = (k: string, src: string) => {
    const [g = "", u = ""] = k.split("/");
    if (!units[g] || !units[g]!.has(u))
      out.push({
        level: "error",
        code: "ks-key",
        where: `${src} ${k}`,
        msg: "No such grade/unit: these lines are never shown.",
      });
  };
  Object.entries(KEY_SENTENCES).forEach(([k, list]) => {
    key(k, "KEY_SENTENCES");
    const s = new Set<string>();
    list.forEach((t, i) => {
      if (!String(t || "").trim())
        out.push({
          level: "error",
          code: "ks-empty",
          where: `${k} #${i + 1}`,
          msg: "Empty key sentence.",
        });
      if (s.has(norm(t)))
        out.push({
          level: "warn",
          code: "ks-dup",
          where: k,
          msg: "Key sentence twice: " + t,
        });
      s.add(norm(t));
    });
  });
  Object.entries(KEY_PAIRS).forEach(([k, list]) => {
    key(k, "KEY_PAIRS");
    list.forEach((p, i) => {
      if (
        !Array.isArray(p) ||
        p.length !== 2 ||
        !String(p[0] || "").trim() ||
        !String(p[1] || "").trim()
      )
        out.push({
          level: "error",
          code: "kp-shape",
          where: `${k} #${i + 1}`,
          msg: "A pair needs a question and an answer.",
        });
    });
  });
}

export function checkPhonics(out: Issue[]): void {
  Object.entries(PHON).forEach(([w, v]) => {
    const [syl = "", ph = ""] = String(v).split("|");
    if (!ph.trim()) {
      out.push({
        level: "error",
        code: "ph-empty",
        where: w,
        msg: "No sounds.",
      });
      return;
    }
    const phones = ph.trim().split(/\s+/);
    phones.forEach((p) => {
      const base = p.replace(/[0-2]$/, "");
      if (!IPA_OK.has(base))
        out.push({
          level: "warn",
          code: "ph-symbol",
          where: w,
          msg: `Unusual sound symbol “${p}”.`,
        });
    });
    const vowels = phones.filter((p) => /[0-2]$/.test(p)).length;
    if (!vowels)
      out.push({
        level: "warn",
        code: "ph-novowel",
        where: w,
        msg: "No vowel (no stress number).",
      });
    if (vowels && !phones.some((p) => /1$/.test(p)))
      out.push({
        level: "warn",
        code: "ph-nostress",
        where: w,
        msg: "No strong beat (no vowel ends in 1).",
      });
    if (syl && syl !== "?") {
      const n = syl.split(".").length;
      if (n !== vowels)
        out.push({
          level: "warn",
          code: "ph-beats",
          where: w,
          msg: `${n} syllable part(s) but ${vowels} vowel sound(s): ${v}`,
        });
      if (
        syl.replace(/\./g, "").toLowerCase() !==
          w.toLowerCase().replace(/[^a-z']/g, "") &&
        syl.replace(/\./g, "").toLowerCase() !== w.toLowerCase()
      )
        out.push({
          level: "warn",
          code: "ph-spell",
          where: w,
          msg: `Syllables “${syl}” do not spell the word.`,
        });
    }
  });
  Object.entries(PAIRS).forEach(([w, list]) => {
    if (!list.length)
      out.push({
        level: "warn",
        code: "pair-empty",
        where: w,
        msg: "Empty pair list.",
      });
    list.forEach((x) => {
      const [partner = "", why = ""] = x.split(":");
      if (!partner.trim() || !why.trim())
        out.push({
          level: "error",
          code: "pair-shape",
          where: w,
          msg: 'Pair must be "partner:contrast": ' + x,
        });
      if (norm(partner) === norm(w))
        out.push({
          level: "error",
          code: "pair-self",
          where: w,
          msg: "A word is paired with itself.",
        });
    });
  });
  const seen = new Set<string>();
  PAIR_BANK.forEach(([a, pa, b, pb, c], i) => {
    const at = `PAIR_BANK #${i + 1} ${a}/${b}`;
    /* the pictures here may be empty: the games take the cards from PAIR_PIC (checked by pairPics.test.ts) */
    if (!a || !b || !c)
      out.push({
        level: "error",
        code: "bank-shape",
        where: at,
        msg: "A picture pair needs 2 words and the contrast.",
      });
    if (norm(a) === norm(b))
      out.push({
        level: "error",
        code: "bank-same",
        where: at,
        msg: "Both words are the same.",
      });
    if (pa && pa === pb)
      out.push({
        level: "error",
        code: "bank-samepic",
        where: at,
        msg: "Both pictures are the same, so the student cannot tell them apart.",
      });
    const k = [norm(a), norm(b)].sort().join("|");
    if (seen.has(k))
      out.push({
        level: "warn",
        code: "bank-dup",
        where: at,
        msg: "This pair is listed twice.",
      });
    seen.add(k);
  });
}

export function validateData(): Issue[] {
  const out: Issue[] = [];
  checkUnits(out);
  checkQuiz(out);
  checkSentences(out);
  checkPhonics(out);
  return out;
}

/* ---- command line ---- */
/* read through globalThis so the file needs no Node type package (it is also imported by a browser-side test) */
const proc = (
  globalThis as { process?: { argv: string[]; exit: (code: number) => void } }
).process;
const isMain =
  !!proc && !!proc.argv[1] && /validate-data\.[cm]?[tj]s$/.test(proc.argv[1]);
if (isMain && proc) {
  const all = proc.argv.includes("--all");
  const issues = validateData();
  const errors = issues.filter((i) => i.level === "error");
  const warns = issues.filter((i) => i.level === "warn");
  const count = (list: Issue[]) => {
    const m: Record<string, number> = {};
    list.forEach((i) => {
      m[i.code] = (m[i.code] || 0) + 1;
    });
    return Object.entries(m)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ");
  };
  console.log(
    `Checked ${DATA.length} grades, ${builtinQuiz().length} built-in questions, ${(TEACHER_QUIZ as unknown[]).length} teacher rows, ${Object.keys(PHON).length} phonics words.`,
  );
  console.log(
    `Warnings: ${warns.length}${warns.length ? " (" + count(warns) + ")" : ""}`,
  );
  if (all)
    warns.forEach((i) => console.log(`  ⚠ [${i.code}] ${i.where}: ${i.msg}`));
  console.log(
    `Errors: ${errors.length}${errors.length ? " (" + count(errors) + ")" : ""}`,
  );
  errors.forEach((i) => console.log(`  ✖ [${i.code}] ${i.where}: ${i.msg}`));
  if (errors.length) proc.exit(1);
}
