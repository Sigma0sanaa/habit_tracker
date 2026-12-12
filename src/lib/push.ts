/** What this browser can do about reminders. No Firebase here, so it is safe to load in local mode. */
export type PushStatus = 'local' | 'unconfigured' | 'install' | 'unsupported' | 'denied' | 'off' | 'on';

const FLAG = 'ht:push';
const DEVICE = 'ht:device';
export const VAPID_KEY: string | undefined = import.meta.env.VITE_FIREBASE_VAPID_KEY || undefined;

export const setPushFlag = (on: boolean) => { on ? localStorage.setItem(FLAG, '1') : localStorage.removeItem(FLAG); };

export function deviceId(): string {
  let id = localStorage.getItem(DEVICE);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(DEVICE, id); }
  return id;
}

export function pushStatus(mode: 'local' | 'firebase'): PushStatus {
  if (mode === 'local') return 'local';
  if (!VAPID_KEY) return 'unconfigured';
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // iOS only exposes push to apps opened from the Home Screen.
  if (ios && !window.matchMedia('(display-mode: standalone)').matches) return 'install';
  if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  return Notification.permission === 'granted' && localStorage.getItem(FLAG) ? 'on' : 'off';
}
