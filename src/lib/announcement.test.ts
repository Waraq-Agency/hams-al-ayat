import { describe, expect, it } from "vitest";
import { publicName } from "./announcement";

describe("publicName", () => {
  it("keeps only the first word of the name", () => {
    expect(publicName("سارة عبدالله القحطاني")).toBe("سارة");
    expect(publicName("  محمد  ")).toBe("محمد");
  });
});
