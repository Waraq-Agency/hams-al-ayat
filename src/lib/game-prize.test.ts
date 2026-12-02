import { describe, expect, it } from "vitest";
import { GAME_PRIZE } from "./game-prize";

describe("announced prize terms", () => {
  it("awards 500 Saudi riyals per prize recipient", () => {
    expect(GAME_PRIZE.amountPerWinner).toBe(500);
    expect(GAME_PRIZE.currency).toBe("SAR");
  });
  it("awards the cash prize to a single winner", () => {
    expect(GAME_PRIZE.winnerCount).toBe(1);
  });
});
