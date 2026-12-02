export type AnswerKey = "أ" | "ب" | "ج" | "د";

export function isAnswerKey(value: unknown): value is AnswerKey {
  return value === "أ" || value === "ب" || value === "ج" || value === "د";
}

export function canConfirmAnswer(selected: unknown, picked: unknown, busy: boolean): boolean {
  return isAnswerKey(selected) && picked === null && !busy;
}
