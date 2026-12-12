import { describe, it, expect } from 'vitest';
import { authError } from './authErrors';

describe('authError', () => {
  it('explains a known problem in the chosen language', () => {
    expect(authError({ code: 'auth/popup-blocked' }, 'en')).toMatch(/blocked/i);
    expect(authError({ code: 'auth/popup-blocked' }, 'mn')).toMatch(/цонх/);
  });
  it('never shows a raw code for an unknown problem', () => {
    const text = authError({ code: 'auth/some-new-code' }, 'en');
    expect(text).not.toContain('auth/');
    expect(text.length).toBeGreaterThan(10);
  });
});
