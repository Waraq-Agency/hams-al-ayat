import { describe, expect, it } from "vitest";
import { GAME_ENDS_AT, formatGameEnd, isGameClosed } from "./game-schedule";

describe("game schedule", () => {
  it("closes at 11 PM Riyadh time on 18 December 2026", () => {
    expect(GAME_ENDS_AT.toISOString()).toBe("2026-12-18T20:00:00.000Z");
  });

  it("is open one minute before the end and closed at the end", () => {
    expect(isGameClosed(new Date("2026-12-18T19:59:00Z"))).toBe(false);
    expect(isGameClosed(new Date("2026-12-18T20:00:00Z"))).toBe(true);
  });

  it("formats the end in Arabic with the day", () => {
    expect(formatGameEnd()).toContain("١٨");
    expect(formatGameEnd()).toContain("ديسمبر");
  });
});
