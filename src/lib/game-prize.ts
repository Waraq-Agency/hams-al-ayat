// Presentation terms only: recipient selection is managed by the game owner.
export const GAME_PRIZE = {
  amountPerWinner: 500,
  winnerCount: 1,
  currency: "SAR",
} as const;

export const arabicNumber = (value: number) => value.toLocaleString("ar-SA");
