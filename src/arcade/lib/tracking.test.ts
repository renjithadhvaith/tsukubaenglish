/* Results queue (audit A1, A9, A11). The cloud is a small fake: it refuses rows of another user, like RLS does. */
import { beforeEach, describe, expect, it } from "vitest";
import {
  flush,
  logAnswer,
  logAttempt,
  setClientForTests,
  withoutSent,
  type Ev,
} from "./tracking";

const QKEY = "unitarcade.track.queue";
const readQ = (): Ev[] => JSON.parse(localStorage.getItem(QKEY) || "[]");
const writeQ = (q: Ev[]) => localStorage.setItem(QKEY, JSON.stringify(q));
const attempt = (user_id: string, game: string): Ev => ({
  t: "attempt",
  user_id,
  grade: "g7",
  unit: "u1",
  game,
  score: 5,
  total: 10,
  stars: 0,
});
const answer = (user_id: string, word: string): Ev => ({
  t: "answer",
  user_id,
  grade: "g7",
  unit: "u1",
  game: "quiz",
  word,
  correct: true,
});

type Row = Record<string, unknown>;
function fakeCloud(
  uid: string | null,
  opt: { failAnswers?: boolean; slowMs?: number; owner?: boolean } = {},
) {
  const saved: { attempts: Row[]; answers: Row[]; [k: string]: Row[] } = { attempts: [], answers: [] };
  let inserts = 0;
  const client = {
    auth: {
      getSession: async () => ({
        data: { session: uid ? { user: { id: uid } } : null },
      }),
      onAuthStateChange: () => ({}),
    },
    rpc: async () => ({ data: !!opt.owner }),
    from: (table: string) => ({
      insert: async (rows: Row[]) => {
        inserts++;
        if (opt.slowMs) await new Promise((r) => setTimeout(r, opt.slowMs));
        if (rows.some((r) => r["user_id"] !== uid))
          return {
            error: { message: "new row violates row-level security policy" },
          };
        if (table === "answers" && opt.failAnswers)
          return { error: { message: "network" } };
        saved[table]!.push(...rows);
        return { error: null };
      },
    }),
  };
  return { client, saved, count: () => inserts };
}

beforeEach(() => {
  localStorage.clear();
});

describe("results queue", () => {
  it("another student’s leftovers do not block this student (A1)", async () => {
    const cloud = fakeCloud("B");
    setClientForTests(cloud.client);
    writeQ([
      attempt("A", "quiz"),
      answer("A", "cat"),
      attempt("B", "listen"),
      answer("B", "dog"),
    ]);
    await flush();
    expect(cloud.saved.attempts).toHaveLength(1);
    expect(cloud.saved.attempts[0]!["user_id"]).toBe("B");
    expect(cloud.saved.answers).toHaveLength(1);
    expect("t" in cloud.saved.attempts[0]!).toBe(
      false,
    ); /* the queue's own marker is not sent */
    /* A's events wait for A; B's are gone from the queue */
    expect(readQ().map((e) => e.user_id)).toEqual(["A", "A"]);
  });

  it("sends nothing when nobody is signed in, and keeps the queue", async () => {
    const cloud = fakeCloud(null);
    setClientForTests(cloud.client);
    writeQ([attempt("A", "quiz")]);
    await flush();
    expect(cloud.count()).toBe(0);
    expect(readQ()).toHaveLength(1);
  });

  it("two flushes at the same moment save each result once (A1)", async () => {
    const cloud = fakeCloud("B", { slowMs: 20 });
    setClientForTests(cloud.client);
    writeQ([attempt("B", "quiz"), answer("B", "cat")]);
    await Promise.all([flush(), flush(), flush()]);
    expect(cloud.saved.attempts).toHaveLength(1);
    expect(cloud.saved.answers).toHaveLength(1);
    expect(readQ()).toHaveLength(0);
  });

  it("a result added while sending is kept for the next flush (A1)", async () => {
    const cloud = fakeCloud("B", { slowMs: 20 });
    setClientForTests(cloud.client);
    writeQ([attempt("B", "quiz")]);
    const p = flush();
    await new Promise((r) => setTimeout(r, 5));
    writeQ([...readQ(), attempt("B", "memory")]);
    await p;
    expect(readQ().map((e) => e["game"])).toEqual(["memory"]);
    await flush();
    expect(cloud.saved.attempts.map((r) => r["game"])).toEqual([
      "quiz",
      "memory",
    ]);
  });

  it("when the answers fail, the saved attempts are not sent again (A1)", async () => {
    const cloud = fakeCloud("B", { failAnswers: true });
    setClientForTests(cloud.client);
    writeQ([attempt("B", "quiz"), answer("B", "cat")]);
    await flush();
    await flush();
    expect(cloud.saved.attempts).toHaveLength(1);
    expect(readQ().map((e) => e.t)).toEqual(["answer"]);
  });

  it("withoutSent removes one copy of each sent event only", () => {
    const a = attempt("B", "quiz");
    expect(
      withoutSent([a, { ...a }, attempt("B", "memory")], [a]),
    ).toHaveLength(2);
    expect(withoutSent([a], [attempt("B", "other")])).toHaveLength(1);
  });

  it("logs the grade, unit and game it is given, not the page address (A9)", async () => {
    const cloud = fakeCloud("B");
    setClientForTests(cloud.client);
    window.location.hash = "#/g3";
    await logAttempt({
      score: 9,
      total: 10,
      stars: 2,
      grade: "g7",
      unit: "u4",
      game: "memory",
    });
    await logAnswer("cat", true, { grade: "g7", unit: "u4", game: "memory" });
    const q = readQ();
    expect(q[0]).toMatchObject({
      t: "attempt",
      user_id: "B",
      grade: "g7",
      unit: "u4",
      game: "memory",
      score: 9,
      total: 10,
      stars: 2,
    });
    expect(q[1]).toMatchObject({
      t: "answer",
      grade: "g7",
      unit: "u4",
      game: "memory",
      word: "cat",
      correct: true,
    });
  });

  it("does not record guests or the teacher", async () => {
    setClientForTests(fakeCloud(null).client);
    await logAttempt({
      score: 1,
      total: 1,
      stars: 3,
      grade: "g7",
      unit: "u1",
      game: "quiz",
    });
    setClientForTests(fakeCloud("T", { owner: true }).client);
    await logAttempt({
      score: 1,
      total: 1,
      stars: 3,
      grade: "g7",
      unit: "u1",
      game: "quiz",
    });
    expect(readQ()).toHaveLength(0);
  });
});
