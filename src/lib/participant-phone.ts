/**
 * Saudi mobile numbers identify a player: one attempt per number, forever.
 * Accepts 05XXXXXXXX, 5XXXXXXXX, +9665XXXXXXXX, 009665XXXXXXXX, with spaces,
 * dashes and Arabic-Indic digits. Returns the canonical key 9665XXXXXXXX, or
 * null when the input is not a Saudi mobile number.
 */
export function phoneKey(input: string): string | null {
  let d = input
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-().‎‏]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (!/^\d+$/.test(d)) return null;
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("966")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? `966${d}` : null;
}

/** 9665XXXXXXXX → 05X XXX XXXX for display. */
export function formatPhone(key: string): string {
  const local = key.startsWith("966") ? `0${key.slice(3)}` : key;
  return local.length === 10
    ? `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
    : local;
}

/** 9665XXXXXXXX → 05X ••• XX12, so the player can recognise it without exposing it. */
export function maskPhone(key: string): string {
  const local = key.startsWith("966") ? `0${key.slice(3)}` : key;
  return `${local.slice(0, 3)} ••• ${local.slice(-4)}`;
}
