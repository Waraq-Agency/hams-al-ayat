import { describe, expect, it } from "vitest";
import { canConfirmAnswer, isAnswerKey } from "./game-attempt";

describe("single-attempt confirmation", () => {
  it("requires one of the four answers before confirmation", () => {
    expect(canConfirmAnswer(null, null, false)).toBe(false);
    expect(canConfirmAnswer("ج", null, false)).toBe(true);
    expect(isAnswerKey("هـ")).toBe(false);
  });
  it("blocks a second confirmed answer after the attempt", () => {
    for (const answer of ["أ", "ب", "ج", "د"]) {
      expect(canConfirmAnswer("ج", answer, false)).toBe(false);
    }
  });
  it("blocks duplicate submission while saving", () => {
    expect(canConfirmAnswer("ج", null, true)).toBe(false);
  });
});
