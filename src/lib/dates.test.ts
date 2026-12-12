import { describe, it, expect } from 'vitest';
import { rollDay } from './dates';

describe('rollDay', () => {
  it('moves a view of today on to the new day', () => {
    expect(rollDay('2026-12-12', '2026-12-12', '2026-12-13')).toBe('2026-12-13');
  });
  it('leaves a past day the user opened alone', () => {
    expect(rollDay('2026-12-01', '2026-12-12', '2026-12-13')).toBe('2026-12-01');
  });
});
