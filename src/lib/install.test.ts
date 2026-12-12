import { describe, it, expect } from 'vitest';
import { isInApp, statusFor } from './install';

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const MAC_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const status = (ua: string, platform = '', touchPoints = 0, standalone = false, canPrompt = false) =>
  statusFor({ ua, platform, touchPoints }, { standalone, canPrompt });

describe('install status', () => {
  it('uses the browser prompt when there is one', () => {
    expect(status(CHROME, 'Win32', 0, false, true)).toBe('prompt');
    expect(status(CHROME, 'Win32')).toBe('manual');
  });
  it('knows when the app is already installed', () => {
    expect(status(IPHONE, 'iPhone', 5, true)).toBe('installed');
    expect(status(CHROME, 'Win32', 0, true, true)).toBe('installed');
  });
  it('tells iPhone, iPad and Mac apart', () => {
    expect(status(IPHONE, 'iPhone', 5)).toBe('ios');
    expect(status(MAC, 'MacIntel', 5)).toBe('ios');
    expect(status(MAC, 'MacIntel', 0)).toBe('macSafari');
    expect(status(MAC_CHROME, 'MacIntel', 0)).toBe('manual');
  });
  it('spots in-app browsers, where Google refuses to sign people in', () => {
    expect(isInApp(IPHONE + ' [FBAN/FBIOS;FBAV/480.0]')).toBe(true);
    expect(isInApp(CHROME + ' Instagram 350.0')).toBe(true);
    expect(isInApp(CHROME)).toBe(false);
    expect(isInApp(IPHONE)).toBe(false);
  });
  it('sends in-app browsers to a real one', () => {
    expect(status(IPHONE + ' [FBAN/FBIOS;FBAV/480.0]', 'iPhone', 5)).toBe('inapp');
    expect(status(CHROME + ' Instagram 350.0', 'Linux armv8l', 5)).toBe('inapp');
  });
});
