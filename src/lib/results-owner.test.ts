import { describe, expect, it } from "vitest";
import { isResultsOwner } from "./results-owner";

describe("results owner", () => {
  it("accepts only the owner's confirmed email, in any letter case", () => {
    expect(isResultsOwner("Khalidqalsubaie@gmail.com", true)).toBe(true);
    expect(isResultsOwner(" khalidqalsubaie@gmail.com ", true)).toBe(true);
  });

  it("refuses unconfirmed, missing or other emails", () => {
    expect(isResultsOwner("khalidqalsubaie@gmail.com", false)).toBe(false);
    expect(isResultsOwner(null, true)).toBe(false);
    expect(isResultsOwner("someone@gmail.com", true)).toBe(false);
    expect(isResultsOwner("khalidqalsubaie@gmail.com.evil.com", true)).toBe(false);
  });
});
