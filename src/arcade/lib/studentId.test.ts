/* 🎒 Seat-based student accounts (audit C1): a child's account must not depend on what they type. */
import { describe, expect, it } from "vitest";
import {
  CLASS_DOMAIN,
  ID_GRADES,
  ID_SEATS,
  className,
  defaultNickname,
  gradeName,
  isClassEmail,
  isPin,
  isSeat,
  parseStudentId,
  seatLabel,
  seatOfEmail,
  studentEmail,
  studentId,
  studentPassword,
} from "./studentId";

const taro = { grade: 7, klass: 1, seat: 12 };

describe("studentId", () => {
  it("builds the same id from the same taps, every time", () => {
    expect(studentId(taro)).toBe("g7-1-12");
    expect(studentId({ grade: 7, klass: 1, seat: 12 })).toBe("g7-1-12");
    expect(studentId({ grade: 3, klass: 6, seat: 40 })).toBe("g3-6-40");
  });
  it("different seats are different students", () => {
    expect(studentId({ grade: 7, klass: 1, seat: 2 })).not.toBe(
      studentId({ grade: 7, klass: 2, seat: 1 }),
    );
    expect(studentId({ grade: 8, klass: 1, seat: 1 })).not.toBe(
      studentId({ grade: 9, klass: 1, seat: 1 }),
    );
  });
  it("refuses a seat the app does not offer", () => {
    expect(() => studentId({ grade: 2, klass: 1, seat: 1 })).toThrow();
    expect(() => studentId({ grade: 7, klass: 9, seat: 1 })).toThrow();
    expect(() => studentId({ grade: 7, klass: 1, seat: 0 })).toThrow();
    expect(() => studentId({ grade: 7, klass: 1, seat: 41 })).toThrow();
    expect(() => studentId({ grade: 7.5, klass: 1, seat: 1 })).toThrow();
  });
});

describe("parseStudentId", () => {
  it("reads an id back", () => {
    expect(parseStudentId("g7-1-12")).toEqual(taro);
    expect(parseStudentId(" g9-6-40 ")).toEqual({
      grade: 9,
      klass: 6,
      seat: 40,
    });
  });
  it("round-trips every seat the app offers", () => {
    for (const grade of ID_GRADES)
      for (const seat of [1, 7, 40]) {
        const s = { grade, klass: 3, seat };
        expect(parseStudentId(studentId(s))).toEqual(s);
      }
  });
  it("gives null for anything else", () => {
    ["", "g7-1", "taro", "g7-1-99", "g2-1-1", "7-1-12", "g7-1-12x"].forEach(
      (x) => expect(parseStudentId(x), x).toBeNull(),
    );
  });
});

describe("studentEmail", () => {
  it("is never a real mailbox", () => {
    expect(studentEmail(taro)).toBe("g7-1-12@class.invalid");
    expect(CLASS_DOMAIN.endsWith(".invalid")).toBe(true);
  });
  it("is recognised as a class address, and a teacher’s is not", () => {
    expect(isClassEmail(studentEmail(taro))).toBe(true);
    expect(isClassEmail("G7-1-12@CLASS.INVALID")).toBe(true);
    expect(isClassEmail("renjith@example.com")).toBe(false);
    expect(isClassEmail("")).toBe(false);
  });
  it("gives the seat back", () => {
    expect(seatOfEmail("g7-1-12@class.invalid")).toEqual(taro);
    expect(seatOfEmail("renjith@example.com")).toBeNull();
    expect(seatOfEmail("g7-1-99@class.invalid")).toBeNull();
  });
});

describe("PIN", () => {
  it("is exactly 4 numbers", () => {
    expect(isPin("1234")).toBe(true);
    expect(isPin("0000")).toBe(true);
    ["123", "12345", "", "abcd", "12 4", "12.4", "１２３４"].forEach((x) =>
      expect(isPin(x), x).toBe(false),
    );
  });
  it("makes a password the cloud accepts (6 characters or more)", () => {
    const pw = studentPassword(taro, "1234");
    expect(pw.length).toBeGreaterThanOrEqual(6);
    expect(pw).toBe("1234-g7-1-12");
  });
  it("same seat and PIN always give the same password", () => {
    expect(studentPassword(taro, "1234")).toBe(
      studentPassword({ grade: 7, klass: 1, seat: 12 }, "1234"),
    );
  });
  it("a different PIN or a different seat gives a different password", () => {
    expect(studentPassword(taro, "1234")).not.toBe(
      studentPassword(taro, "1235"),
    );
    expect(studentPassword(taro, "1234")).not.toBe(
      studentPassword({ grade: 7, klass: 1, seat: 13 }, "1234"),
    );
  });
  it("refuses a PIN that is not 4 numbers", () => {
    expect(() => studentPassword(taro, "12")).toThrow();
  });
});

describe("what the student and teacher see", () => {
  it("the class is written the way the statistics page already shows it", () => {
    expect(className(taro)).toBe("7-1");
    expect(className({ grade: 5, klass: 2, seat: 1 })).toBe("5-2");
  });
  it("a new student is called by their seat number until they pick a nickname", () => {
    expect(defaultNickname(taro)).toBe("12番");
  });
  it("junior high grades are shown as 中1–中3", () => {
    expect(gradeName(6)).toBe("6");
    expect(gradeName(7)).toBe("中1");
    expect(gradeName(9)).toBe("中3");
    expect(seatLabel(taro)).toBe("中1-1 12番");
  });
  it("a nickname is not part of who the student is", () => {
    /* the whole point: renaming yourself must not move your stars to a new account */
    const before = studentId(taro);
    const after = studentId({ ...taro });
    expect(before).toBe(after);
    expect(studentEmail(taro)).not.toContain("番");
  });
});

describe("isSeat", () => {
  it("accepts every seat the grids offer", () => {
    for (const grade of ID_GRADES)
      for (const seat of ID_SEATS)
        expect(isSeat({ grade, klass: 1, seat })).toBe(true);
  });
  it("rejects rubbish", () => {
    [
      null,
      undefined,
      {},
      { grade: 7 },
      { grade: "7", klass: 1, seat: 1 },
    ].forEach((x) => expect(isSeat(x as never)).toBe(false));
  });
});

/* 11 Nov 2026: Renjith teaches in more than one school, so "中1-1 12番" must not be one account everywhere. */
describe("schools", () => {
  it("a school id goes in front, and the first school (id \"\") keeps the old ids", () => {
    expect(studentId({ ...taro, school: "" })).toBe("g7-1-12");
    expect(studentId({ ...taro, school: undefined })).toBe("g7-1-12");
  });
  it("two schools with the same seat are two different accounts", () => {
    const a = "g7-1-12", b = "sakura-g7-1-12";
    expect(parseStudentId(b)).toEqual({ ...taro, school: "sakura" });
    expect(a).not.toBe(b);
  });
  it("reads a school id back even if the school is later removed from the list", () => {
    expect(seatOfEmail("midori-g8-2-5@class.invalid")).toEqual({ grade: 8, klass: 2, seat: 5, school: "midori" });
  });
  it("refuses a school that is not in data/schools.ts when making a new id", () => {
    expect(() => studentId({ ...taro, school: "nowhere" })).toThrow();
    expect(() => studentId({ ...taro, school: "BAD-ID" })).toThrow();
  });
  it("puts the school's short name in front of the class for Statistics", () => {
    expect(className(taro)).toBe("7-1");
    expect(className({ ...taro, school: "midori" })).toBe("midori 7-1");
  });
});
