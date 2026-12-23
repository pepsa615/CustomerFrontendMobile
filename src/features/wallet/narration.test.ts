import { NARRATION_MAX_LENGTH, normalizeNarration } from './narration';

describe('normalizeNarration', () => {
  it('omits blank narration instead of sending an empty string', () => {
    expect(normalizeNarration('')).toBeUndefined();
    expect(normalizeNarration('   ')).toBeUndefined();
    // The payload key must disappear on serialization, not serialize as "".
    expect(JSON.stringify({ narration: normalizeNarration('  ') })).toBe(
      '{}',
    );
  });

  it('trims surrounding whitespace', () => {
    expect(normalizeNarration('  rent for May  ')).toBe('rent for May');
  });

  it('caps narration at 140 characters', () => {
    expect(NARRATION_MAX_LENGTH).toBe(140);
    expect(normalizeNarration('a'.repeat(200))).toHaveLength(140);
    expect(normalizeNarration('a'.repeat(140))).toHaveLength(140);
  });
});
