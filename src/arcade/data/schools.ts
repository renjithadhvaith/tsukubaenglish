/* 🏫 The schools that use the Learning Hub (11 Nov 2026).

   Why: a student is their seat — grade, class, number. Renjith teaches in more than one school, and
   "中1, class 1, number 12" exists in every one of them. The school is now the first tap, and it becomes
   part of the student's account name, so two schools can never share an account.

   HOW TO EDIT (on GitHub: open this file → ✏️ → edit → Commit):
   • Add one line per school.
   • `id`    a–z only, 2–12 letters. It is part of every student's account name, so NEVER change or reuse
             an id after students have signed in with it. Changing it = those students lose their stars.
   • `name`  what the children see on the button. You can change this any time.
   • `ja`    the Japanese name under it (optional).
   • `short` a few letters shown in your 📈 Statistics class list, e.g. "SK 7-1". You can change this any time.
   • The school with id "" (empty) is the one whose students signed in before schools existed.
     Keep it, and give it its real name. Only one school may have the empty id.

   With only one school in the list, the school step is skipped and nothing changes for the children. */
export type School = { id: string; name: string; ja?: string; short: string };

export const SCHOOLS: School[] = [
  { id: "", name: "My school", ja: "わたしの学校", short: "" },
  /* examples — copy, fill in, and remove the two slashes:
  { id: "sakura", name: "Sakura Elementary", ja: "さくら小学校", short: "SK" },
  { id: "midori", name: "Midori JHS", ja: "みどり中学校", short: "MD" },
  */
];
