/**
 * The game has exactly one admin: the verified account with this email.
 * Fixed in code on purpose, so no secret, first sign-in or database row can
 * hand the results page to anyone else.
 */
export const RESULTS_OWNER_EMAIL = "khalidqalsubaie@gmail.com";

export function isResultsOwner(email: string | null | undefined, confirmed: boolean): boolean {
  return confirmed && email?.trim().toLowerCase() === RESULTS_OWNER_EMAIL;
}
