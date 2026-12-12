import { describe, it, expect } from 'vitest';
import { isInApp, standaloneFor, statusFor } from './install';

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const MAC_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const status = (ua: string, platform = '', touchPoints = 0, standalone = false, canPrompt = false, accepted = false) =>
  statusFor({ ua, platform, touchPoints }, { standalone, canPrompt, accepted });

describe('install status', () => {
  it('uses the browser prompt when there is one', () => {
    expect(status(CHROME, 'Win32', 0, false, true)).toBe('prompt');
    expect(status(CHROME, 'Win32')).toBe('manual');
  });
  it('knows when the app is already installed', () => {
    expect(status(IPHONE, 'iPhone', 5, true)).toBe('installed');
    expect(status(CHROME, 'Win32', 0, true)).toBe('installed');
  });
  it('does not call it installed while the browser still offers to install it', () => {
    expect(status(ANDROID, 'Linux armv8l', 5, true, true)).toBe('prompt');
  });
  it('does not call it installed just because the prompt was accepted', () => {
    expect(status(ANDROID, 'Linux armv8l', 5, false, false, true)).toBe('accepted');
  });
  it('does not call it installed inside an in-app browser', () => {
    expect(status(IPHONE + ' [FBAN/FBIOS;FBAV/480.0]', 'iPhone', 5, true)).toBe('inapp');
  });
  it('trusts navigator.standalone over display-mode on iPhone', () => {
    const iphone = { ua: IPHONE, platform: 'iPhone', touchPoints: 5 };
    expect(standaloneFor(iphone, { displayMode: true, navigatorStandalone: false })).toBe(false);
    expect(standaloneFor(iphone, { displayMode: true, navigatorStandalone: true })).toBe(true);
    expect(standaloneFor({ ua: ANDROID, platform: 'Linux armv8l', touchPoints: 5 }, { displayMode: true })).toBe(true);
  });
  it('gives Android phones their own steps', () => {
    expect(status(ANDROID, 'Linux armv8l', 5)).toBe('android');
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
