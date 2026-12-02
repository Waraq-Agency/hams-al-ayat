/**
 * When the competition closes. Browser-safe: the page shows it, and the server
 * functions refuse registration and answers after it.
 *
 * Set to the last day of the Riyadh International Book Fair 2026 (10–19 Dec),
 * 11:00 PM Riyadh time. To change it, edit this one value and rebuild.
 */
export const GAME_ENDS_AT = new Date("2026-12-19T23:00:00+03:00");

export function isGameClosed(now: Date = new Date()): boolean {
  return now.getTime() >= GAME_ENDS_AT.getTime();
}

/** e.g. «السبت ١٩ ديسمبر، الساعة ١١:٠٠ م» in Riyadh time. */
export function formatGameEnd(): string {
  const tz = "Asia/Riyadh";
  const day = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: tz,
  }).format(GAME_ENDS_AT);
  const time = new Intl.DateTimeFormat("ar-SA-u-nu-arab", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: tz,
  }).format(GAME_ENDS_AT);
  return `${day}، الساعة ${time}`;
}
