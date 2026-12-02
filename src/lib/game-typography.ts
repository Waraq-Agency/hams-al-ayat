// Player-facing typography: the game's font and text size are a presentation
// preference the player picks and keeps on their own device. It never touches
// registration, the single attempt, or stored results. The choice is deliberately
// short: two fonts and two sizes.

export type FontId = "tajawal" | "amiri";

export interface FontOption {
  id: FontId;
  label: string;
  body: string;
  display: string;
}

export interface Typography {
  font: FontId;
  sizeIndex: number;
}

export const TYPOGRAPHY_KEY = "hams-al-ayat-typography";

const TAJAWAL: FontOption = {
  id: "tajawal",
  label: "تجوّل",
  body: '"Tajawal", sans-serif',
  display: '"El Messiri", "Tajawal", sans-serif',
};
const AMIRI: FontOption = {
  id: "amiri",
  label: "أميري",
  body: '"Amiri", serif',
  display: '"Amiri", serif',
};

export const FONT_OPTIONS: readonly FontOption[] = [TAJAWAL, AMIRI];

const NORMAL: { scale: number; label: string } = { scale: 1, label: "عادي" };

export const SIZE_STEPS: readonly { scale: number; label: string }[] = [
  NORMAL,
  { scale: 1.2, label: "كبير" },
];

export const DEFAULT_TYPOGRAPHY: Typography = { font: "tajawal", sizeIndex: 0 };

const FONT_IDS: readonly string[] = FONT_OPTIONS.map((option) => option.id);

export function isFontId(value: unknown): value is FontId {
  return typeof value === "string" && FONT_IDS.includes(value);
}

export function isSizeIndex(value: unknown): value is number {
  return (
    typeof value === "number" && Number.isInteger(value) && value >= 0 && value < SIZE_STEPS.length
  );
}

export function normalizeTypography(raw: unknown): Typography {
  const value = raw as { font?: unknown; sizeIndex?: unknown } | null;
  return {
    font: isFontId(value?.font) ? value.font : DEFAULT_TYPOGRAPHY.font,
    sizeIndex: isSizeIndex(value?.sizeIndex) ? value.sizeIndex : DEFAULT_TYPOGRAPHY.sizeIndex,
  };
}

export function readTypography(getItem: (key: string) => string | null): Typography {
  try {
    return normalizeTypography(JSON.parse(getItem(TYPOGRAPHY_KEY) ?? "null"));
  } catch {
    return DEFAULT_TYPOGRAPHY;
  }
}

export function writeTypography(
  value: Typography,
  setItem: (key: string, raw: string) => void,
): void {
  try {
    setItem(TYPOGRAPHY_KEY, JSON.stringify(normalizeTypography(value)));
  } catch {
    // A device that refuses storage simply keeps the choice for this visit.
  }
}

export function fontOption(id: FontId): FontOption {
  return FONT_OPTIONS.find((option) => option.id === id) ?? TAJAWAL;
}

export function sizeStep(index: number): { scale: number; label: string } {
  return SIZE_STEPS[index] ?? NORMAL;
}

export function typographyVars(value: Typography): Record<string, string> {
  const option = fontOption(value.font);
  return {
    "--game-font-body": option.body,
    "--game-font-display": option.display,
    "--game-text-scale": String(sizeStep(value.sizeIndex).scale),
  };
}

export function applyTypography(value: Typography, root?: HTMLElement | null): void {
  const element = root ?? (typeof document === "undefined" ? null : document.documentElement);
  if (!element) return;
  for (const [name, variable] of Object.entries(typographyVars(value))) {
    element.style.setProperty(name, variable);
  }
}
