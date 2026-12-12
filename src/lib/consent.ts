import type { Settings } from '../types';

/** Change this together with public/privacy.html: everyone is then asked to agree again. */
export const POLICY_VERSION = '2026-12-12';
export const PRIVACY_URL = `${import.meta.env.BASE_URL}privacy.html`;

export const needsConsent = (s: Partial<Settings> | null) => s?.consent?.version !== POLICY_VERSION;
