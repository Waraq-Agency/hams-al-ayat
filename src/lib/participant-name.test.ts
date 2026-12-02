import { describe, expect, it } from "vitest";
import { nameKey } from "./participant-name";

describe("nameKey", () => {
  it("treats spacing and diacritic variants as the same player", () => {
    expect(nameKey("  شُرُوق   أحمد ")).toBe(nameKey("شروق احمد"));
  });
  it("keeps different names distinct", () => {
    expect(nameKey("سارة")).not.toBe(nameKey("نورة"));
  });
});
