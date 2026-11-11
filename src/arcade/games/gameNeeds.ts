/* Small "can this game be played here?" checks for games/meta.ts.
   They live here, away from the games themselves, so the game list does not pull the big game files
   (Paper Peek's drawings, Slip Master's sentences) into the first download (audit D1). */
import { comicsFor } from "../data/comics";

const ids = () => {
  try {
    const p = window.location.hash.replace(/^#\/?/, "").split("/");
    return { gid: p[0] || "", uid: p[1] || "" };
  } catch {
    return { gid: "", uid: "" };
  }
};

/** Slip Master: Grades 5–9 only */
export function slipNeed(): string | null {
  return /^g[5-9]$/.test(ids().gid)
    ? null
    : "Slip Master is for Grades 5–9. 5年生から中学3年生向けです。";
}
/** Paper Peek Comic: is there a comic for this unit? */
export function comicNeed(): string | null {
  const r = ids();
  return comicsFor(r.gid, r.uid).length
    ? null
    : "No Paper Peek Comic is available in this unit yet.";
}
