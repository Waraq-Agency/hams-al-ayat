import { describe, expect, it } from "vitest";
import {
  DEFAULT_TYPOGRAPHY,
  FONT_OPTIONS,
  SIZE_STEPS,
  TYPOGRAPHY_KEY,
  isFontId,
  normalizeTypography,
  readTypography,
  sizeStep,
  typographyVars,
  writeTypography,
  type Typography,
} from "./game-typography";

describe("player typography preference", () => {
  it("keeps the site's own fonts and the normal size as the default", () => {
    expect(DEFAULT_TYPOGRAPHY).toEqual({ font: "tajawal", sizeIndex: 0 });
    expect(sizeStep(DEFAULT_TYPOGRAPHY.sizeIndex).scale).toBe(1);
    expect(sizeStep(99).scale).toBe(1);
  });

  it("offers exactly two fonts and two sizes", () => {
    expect(FONT_OPTIONS.map((option) => option.id)).toEqual(["tajawal", "amiri"]);
    expect(SIZE_STEPS.map((step) => step.scale)).toEqual([1, 1.2]);
    expect(SIZE_STEPS.map((step) => step.label)).toEqual(["عادي", "كبير"]);
  });

  it("gives each font a body and a display stack of its own", () => {
    expect(new Set(FONT_OPTIONS.map((option) => option.body)).size).toBe(2);
    for (const option of FONT_OPTIONS) {
      expect(option.label.length).toBeGreaterThan(0);
      expect(option.body).toContain('"');
      expect(option.display).toContain('"');
    }
  });

  it("falls back to the defaults for an unknown font or an out-of-range size", () => {
    expect(normalizeTypography({ font: "comic sans", sizeIndex: 9 })).toEqual(DEFAULT_TYPOGRAPHY);
    expect(normalizeTypography({ font: "amiri", sizeIndex: -1 })).toEqual({
      font: "amiri",
      sizeIndex: 0,
    });
    expect(normalizeTypography(null)).toEqual(DEFAULT_TYPOGRAPHY);
    expect(isFontId("amiri")).toBe(true);
    expect(isFontId("cairo")).toBe(false);
  });

  it("reads a saved preference and tolerates corrupt storage", () => {
    const store = new Map([[TYPOGRAPHY_KEY, JSON.stringify({ font: "amiri", sizeIndex: 1 })]]);
    expect(readTypography((key) => store.get(key) ?? null)).toEqual({
      font: "amiri",
      sizeIndex: 1,
    });
    expect(readTypography(() => "{")).toEqual(DEFAULT_TYPOGRAPHY);
    expect(readTypography(() => null)).toEqual(DEFAULT_TYPOGRAPHY);
  });

  it("writes only a valid preference back to storage", () => {
    const written = new Map<string, string>();
    writeTypography({ font: "amiri", sizeIndex: 1 }, (key, raw) => void written.set(key, raw));
    expect(written.get(TYPOGRAPHY_KEY)).toBe(JSON.stringify({ font: "amiri", sizeIndex: 1 }));

    const repaired = new Map<string, string>();
    writeTypography(
      { font: "nope", sizeIndex: 42 } as unknown as Typography,
      (key, raw) => void repaired.set(key, raw),
    );
    expect(JSON.parse(repaired.get(TYPOGRAPHY_KEY) ?? "null")).toEqual(DEFAULT_TYPOGRAPHY);
  });

  it("maps the chosen font and size onto the variables the page reads", () => {
    expect(typographyVars({ font: "amiri", sizeIndex: 1 })).toEqual({
      "--game-font-body": '"Amiri", serif',
      "--game-font-display": '"Amiri", serif',
      "--game-text-scale": "1.2",
    });
    expect(typographyVars(DEFAULT_TYPOGRAPHY)["--game-text-scale"]).toBe("1");
    expect(typographyVars(DEFAULT_TYPOGRAPHY)["--game-font-display"]).toContain("El Messiri");
  });
});
