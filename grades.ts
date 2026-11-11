/* Grades a student can choose at sign-up: 3–6 (elementary) and 7–9 (junior high: 中1–中3).
   Audit A8: the list stopped at 6, so JHS students had to pick a wrong grade.
   The saved value stays the number (class "7-1", grade 7). */
export const GRADES = ["3", "4", "5", "6", "7", "8", "9"];
export const gradeLabel = (g: string) => (+g >= 7 ? `${g} (中${+g - 6})` : g);
