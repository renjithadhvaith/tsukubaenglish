/* 🎒 Who a student is, without asking a child for an email address (audit C1).

   A student is their seat, not their nickname:
       grade 7, class 1, number 12              ->   "g7-1-12"          (the first school, id "")
       school "sakura", grade 7, class 1, no. 12 ->   "sakura-g7-1-12"   (11 Nov 2026: more than one school)
   They never type it. They tap grade, then class, then their number, then a 4-number PIN.
   The same taps give the same account every time, so a child who writes "Taro" one day and
   "タロー" the next still lands on the one account, with their stars and streak.

   The nickname is decoration. It can be changed as often as they like and nothing follows it.

   The cloud's sign-in wants an email-shaped name and a password of at least 6 characters, so the
   app makes both from the seat and the PIN. ".invalid" can never be a real address (RFC 2606),
   so no child's email address is stored anywhere. */

/** grades a student can pick: 3–6 (elementary) and 7–9 (junior high, 中1–中3) */
export const ID_GRADES = [3, 4, 5, 6, 7, 8, 9] as const;
/** classes in a grade (1組–6組) */
export const ID_CLASSES = [1, 2, 3, 4, 5, 6] as const;
/** seat numbers (出席番号) */
export const ID_SEATS = Array.from({ length: 40 }, (_, i) => i + 1);
/** reserved by RFC 2606: a name here can never reach a real mailbox */
export const CLASS_DOMAIN = "class.invalid";
/** how many numbers a PIN has */
export const PIN_LENGTH = 4;

import { SCHOOLS, type School } from "../data/schools";

/** `school` is a school id from data/schools.ts; missing or "" = the first school (ids made before schools existed). */
export type Seat = { grade: number; klass: number; seat: number; school?: string | undefined };

/** the school ids a student may pick */
export const SCHOOL_IDS = (): string[] => SCHOOLS.map((s) => s.id);
export function schoolOf(id: string | undefined): School | undefined {
  return SCHOOLS.find((s) => s.id === (id || ""));
}
const ID_RE = /^[a-z]{2,12}$/;

const whole = (n: unknown) => typeof n === "number" && Number.isInteger(n);

/** is this a seat the app offers? */
export function isSeat(s: Partial<Seat> | null | undefined): s is Seat {
  if (!s || !whole(s.grade) || !whole(s.klass) || !whole(s.seat)) return false;
  if (s.school && !(ID_RE.test(s.school) && SCHOOL_IDS().includes(s.school))) return false;
  return (
    (ID_GRADES as readonly number[]).includes(s.grade!) &&
    (ID_CLASSES as readonly number[]).includes(s.klass!) &&
    s.seat! >= 1 &&
    s.seat! <= ID_SEATS.length
  );
}

/** { grade: 7, klass: 1, seat: 12 } -> "g7-1-12" */
export function studentId(s: Seat): string {
  if (!isSeat(s))
    throw new Error("Not a seat this app offers: " + JSON.stringify(s));
  return `${s.school ? s.school + "-" : ""}g${s.grade}-${s.klass}-${s.seat}`;
}

/** "g7-1-12" -> { grade: 7, klass: 1, seat: 12 }; "sakura-g7-1-12" -> the same with school "sakura";
    null if it is not one of ours. A school id that is no longer in data/schools.ts still reads back,
    so a removed school's students still show in Statistics. */
export function parseStudentId(id: string): Seat | null {
  const m = /^(?:([a-z]{2,12})-)?g(\d)-(\d{1,2})-(\d{1,2})$/.exec(String(id || "").trim().toLowerCase());
  if (!m) return null;
  const s: Seat = { grade: +m[2]!, klass: +m[3]!, seat: +m[4]! };
  if (m[1]) s.school = m[1];
  const { school: _school, ...plain } = s; /* a school no longer listed still reads back */
  return isSeat(plain) ? s : null;
}

/** the email-shaped name the cloud signs in with; never a real mailbox */
export function studentEmail(s: Seat): string {
  return `${studentId(s)}@${CLASS_DOMAIN}`;
}

/** true for an address this app made, so the Account page can tell it from a teacher's real email */
export function isClassEmail(email: string): boolean {
  return String(email || "")
    .toLowerCase()
    .endsWith("@" + CLASS_DOMAIN);
}

/** "g7-1-12" back out of "g7-1-12@class.invalid" */
export function seatOfEmail(email: string): Seat | null {
  const at = String(email || "").indexOf("@");
  return at < 0 || !isClassEmail(email)
    ? null
    : parseStudentId(String(email).slice(0, at));
}

/** exactly 4 numbers */
export function isPin(pin: string): boolean {
  return new RegExp(`^[0-9]{${PIN_LENGTH}}$`).test(String(pin || ""));
}

/** The password the cloud stores. Built from the seat and the PIN so the same taps always work.
    The cloud wants 6 characters or more, and a PIN alone is 4. */
export function studentPassword(s: Seat, pin: string): string {
  if (!isPin(pin)) throw new Error("A PIN is " + PIN_LENGTH + " numbers.");
  return `${pin}-${studentId(s)}`;
}

/** "7-1" — the class as the Teacher statistics page already shows it. With a school: "SK 7-1",
    so the same class number in two schools stays two classes in Statistics. */
export function className(s: Seat): string {
  const sc = s.school ? schoolOf(s.school) : undefined;
  const tag = s.school ? (sc?.short || s.school) + " " : "";
  return `${tag}${s.grade}-${s.klass}`;
}

/** what a student is called before they choose a nickname: their seat number */
export function defaultNickname(s: Seat): string {
  return `${s.seat}番`;
}

/** "中1-1 12番" — shown back to the student before they type their PIN, so a wrong tap is caught */
export function seatLabel(s: Seat): string {
  const sc = s.school ? schoolOf(s.school) : undefined;
  return `${sc ? sc.name + " · " : ""}${gradeName(s.grade)}-${s.klass} ${s.seat}番`;
}

/** 3–6 stay as numbers (elementary); 7–9 are 中1–中3 */
export function gradeName(grade: number): string {
  return grade >= 7 ? `中${grade - 6}` : `${grade}`;
}
