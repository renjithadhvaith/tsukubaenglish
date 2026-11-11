/* Teacher questions are read in pages (audit A3): the cloud gives at most 1,000 rows per request. */
import { describe, expect, it } from "vitest";
import { fetchQuizRows } from "./quizbank";

function fakeTable(total: number, failAt = -1) {
  const calls: [number, number][] = [];
  type Q = {
    select: () => Q;
    order: () => Q;
    range: (
      from: number,
      to: number,
    ) => Promise<{
      data: { id: string }[] | null;
      error: { message: string } | null;
    }>;
  };
  const q: Q = {
    select: () => q,
    order: () => q,
    range: async (from: number, to: number) => {
      calls.push([from, to]);
      if (calls.length === failAt)
        return { data: null, error: { message: "offline" } };
      const n = Math.max(0, Math.min(to + 1, total) - from);
      return {
        data: Array.from({ length: n }, (_, i) => ({ id: "q" + (from + i) })),
        error: null,
      };
    },
  };
  return { client: { from: () => q }, calls };
}

describe("fetchQuizRows", () => {
  it("reads 2,350 questions in three requests and loses none", async () => {
    const t = fakeTable(2350);
    const { rows, error } = await fetchQuizRows(t.client);
    expect(error).toBeNull();
    expect(rows).toHaveLength(2350);
    expect(new Set(rows.map((r) => (r as { id: string }).id)).size).toBe(2350);
    expect(t.calls).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ]);
  });
  it("asks once more when the count is exactly 1,000, then stops", async () => {
    const t = fakeTable(1000);
    const { rows } = await fetchQuizRows(t.client);
    expect(rows).toHaveLength(1000);
    expect(t.calls).toHaveLength(2);
  });
  it("one request for a small table", async () => {
    const t = fakeTable(878);
    expect((await fetchQuizRows(t.client)).rows).toHaveLength(878);
    expect(t.calls).toHaveLength(1);
  });
  it("gives the error and no half list when a page fails", async () => {
    const t = fakeTable(2350, 2);
    const { rows, error } = await fetchQuizRows(t.client);
    expect(error).toBeTruthy();
    expect(rows).toHaveLength(0);
  });
});
