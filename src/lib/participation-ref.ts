/**
 * Short participation number shown to the player and on /results, so the admin
 * can match the winner's call to their entry: HA-3F9A1C from the row's uuid.
 */
export function participationRef(id: string): string {
  return `HA-${id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}
