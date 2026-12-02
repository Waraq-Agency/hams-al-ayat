import { describe, expect, it } from "vitest";
import { participationRef } from "./participation-ref";

describe("participationRef", () => {
  it("makes a short uppercase number from the row id", () => {
    expect(participationRef("3f9a1c2e-0000-4000-8000-000000000000")).toBe("HA-3F9A1C");
  });
});
