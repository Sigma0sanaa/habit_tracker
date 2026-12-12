/** Installing the app (PWA) on this device. */
export type InstallStatus = 'installed' | 'accepted' | 'prompt' | 'inapp' | 'ios' | 'android' | 'macSafari' | 'manual';

/** Chromium only; not in the DOM typings. */
interface InstallPromptEvent extends Event { prompt(): Promise<unknown>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

type Device = { ua: string; platform: string; touchPoints: number };
const device = (): Device => ({ ua: navigator.userAgent, platform: navigator.platform, touchPoints: navigator.maxTouchPoints });

/** iPads pretend to be Macs; the touch screen gives them away. */
export const isIOS = ({ ua, platform, touchPoints }: Device = device()) =>
  /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && touchPoints > 1);

/** Browsers inside Facebook, Messenger and Instagram: they can't install apps, and Google refuses to sign people in there. */
export const isInApp = (ua = navigator.userAgent) => /FBAN|FBAV|FB_IAB|Instagram/.test(ua);

/** iOS can report display-mode: standalone outside the installed app; navigator.standalone is the reliable one there. */
export const standaloneFor = (d: Device, { displayMode, navigatorStandalone }: { displayMode: boolean; navigatorStandalone?: boolean }) =>
  isIOS(d) ? navigatorStandalone === true : displayMode;

export const isStandalone = () => standaloneFor(device(), {
  displayMode: window.matchMedia('(display-mode: standalone)').matches,
  navigatorStandalone: (navigator as Navigator & { standalone?: boolean }).standalone,
});

export function statusFor(d: Device, { standalone, canPrompt, accepted }: { standalone: boolean; canPrompt: boolean; accepted: boolean }): InstallStatus {
  if (isInApp(d.ua)) return 'inapp';
  // The browser only offers this when the app is not installed, so it outranks display-mode.
  if (canPrompt) return 'prompt';
  if (standalone) return 'installed';
  if (accepted) return 'accepted';
  if (isIOS(d)) return 'ios';
  if (/Android/.test(d.ua)) return 'android';
  if (/Macintosh/.test(d.ua) && /Version\/[\d.]+ Safari/.test(d.ua)) return 'macSafari';
  return 'manual';
}

let pending: InstallPromptEvent | null = null;
/** The user said yes. Android reports this before the app is really on the phone, and that can still fail. */
let accepted = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach(l => l());

/** Call once at startup: the browser offers the prompt early and only once per page load. */
export function watchInstall() {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pending = e as InstallPromptEvent; accepted = false; changed(); });
  window.addEventListener('appinstalled', () => { pending = null; accepted = true; changed(); });
}

export const subscribeInstall = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const installStatus = () => statusFor(device(), { standalone: isStandalone(), canPrompt: !!pending, accepted });

export async function promptInstall() {
  const e = pending;
  if (!e) return;
  pending = null; // an event can be used only once
  await e.prompt();
  await e.userChoice;
  changed();
}
