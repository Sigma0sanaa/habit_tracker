/** Installing the app (PWA) on this device. */
export type InstallStatus = 'installed' | 'prompt' | 'inapp' | 'ios' | 'macSafari' | 'manual';

/** Chromium only; not in the DOM typings. */
interface InstallPromptEvent extends Event { prompt(): Promise<unknown>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

type Device = { ua: string; platform: string; touchPoints: number };
const device = (): Device => ({ ua: navigator.userAgent, platform: navigator.platform, touchPoints: navigator.maxTouchPoints });

/** iPads pretend to be Macs; the touch screen gives them away. */
export const isIOS = ({ ua, platform, touchPoints }: Device = device()) =>
  /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && touchPoints > 1);

/** Browsers inside Facebook, Messenger and Instagram: they can't install apps, and Google refuses to sign people in there. */
export const isInApp = (ua = navigator.userAgent) => /FBAN|FBAV|FB_IAB|Instagram/.test(ua);

export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches;

export function statusFor(d: Device, { standalone, canPrompt }: { standalone: boolean; canPrompt: boolean }): InstallStatus {
  if (standalone) return 'installed';
  if (canPrompt) return 'prompt';
  if (isInApp(d.ua)) return 'inapp';
  if (isIOS(d)) return 'ios';
  if (/Macintosh/.test(d.ua) && /Version\/[\d.]+ Safari/.test(d.ua)) return 'macSafari';
  return 'manual';
}

let pending: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach(l => l());

/** Call once at startup: the browser offers the prompt early and only once per page load. */
export function watchInstall() {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pending = e as InstallPromptEvent; changed(); });
  window.addEventListener('appinstalled', () => { pending = null; installed = true; changed(); });
}

export const subscribeInstall = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const installStatus = () => statusFor(device(), { standalone: installed || isStandalone(), canPrompt: !!pending });

export async function promptInstall() {
  const e = pending;
  if (!e) return;
  pending = null; // an event can be used only once
  await e.prompt();
  await e.userChoice;
  changed();
}
