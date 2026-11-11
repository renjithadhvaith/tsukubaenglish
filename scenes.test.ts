/* The storybook's colour helper (audit A5): it was used but never defined. */
import { describe, expect, it } from "vitest";
import { shade } from "./scenes";

describe("shade", () => {
  it("makes a colour lighter or darker", () => {
    expect(shade("#808080", 1)).toBe("#808080");
    expect(shade("#808080", 0.5)).toBe("#404040");
    expect(shade("#646464", 1.1)).toBe("#6e6e6e");
  });
  it("never leaves the 00–ff range", () => {
    expect(shade("#E08A3C", 1.12)).toBe("#fb9b43");
    expect(shade("#ffffff", 2)).toBe("#ffffff");
    expect(shade("#000000", 0.2)).toBe("#000000");
  });
  it("gives back what it cannot read", () => {
    expect(shade("red", 1.2)).toBe("red");
  });
});
