/**
 * Transfer narration is optional upstream (pepsa-pay accepts 1-140 chars
 * and rejects an empty string), so blank input must be omitted entirely
 * from the payload rather than sent as "".
 */
export const NARRATION_MAX_LENGTH = 140;

export function normalizeNarration(value: string): string | undefined {
  const trimmed = value.trim().slice(0, NARRATION_MAX_LENGTH);
  return trimmed || undefined;
}
