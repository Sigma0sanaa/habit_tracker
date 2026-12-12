import { describe, it, expect } from 'vitest';
import { POLICY_VERSION, needsConsent } from './consent';

describe('needsConsent', () => {
  const ok = { version: POLICY_VERSION, at: 1, age: '18+' as const };
  it('asks a new account and an account from before the policy', () => {
    expect(needsConsent(null)).toBe(true);
    expect(needsConsent({ lang: 'mn' })).toBe(true);
  });
  it('does not ask again after the current policy was accepted', () => {
    expect(needsConsent({ consent: ok })).toBe(false);
  });
  it('asks again when the policy changed', () => {
    expect(needsConsent({ consent: { ...ok, version: 'old' } })).toBe(true);
  });
});
