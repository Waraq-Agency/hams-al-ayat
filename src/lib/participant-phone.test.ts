import { describe, expect, it } from "vitest";
import { formatPhone, maskPhone, phoneKey } from "./participant-phone";

describe("phoneKey", () => {
  it("gives every spelling of one Saudi mobile the same key", () => {
    const key = "966512345678";
    for (const input of [
      "0512345678",
      "512345678",
      "+966512345678",
      "00966512345678",
      "966 51 234 5678",
      "051-234-5678",
      "٠٥١٢٣٤٥٦٧٨",
      "۰۵۱۲۳۴۵۶۷۸",
    ]) {
      expect(phoneKey(input)).toBe(key);
    }
  });

  it("rejects anything that is not a Saudi mobile number", () => {
    for (const input of ["", "0112345678", "05123", "05123456789", "abc", "+15551234567"]) {
      expect(phoneKey(input)).toBeNull();
    }
  });
});

describe("phone display", () => {
  it("formats and masks the stored key", () => {
    expect(formatPhone("966512345678")).toBe("051 234 5678");
    expect(maskPhone("966512345678")).toBe("051 ••• 5678");
  });
});
