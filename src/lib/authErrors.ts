import type { Lang } from '../types';

const TEXT: Record<string, Record<Lang, string>> = {
  'auth/invalid-credential': { mn: 'И-мэйл эсвэл нууц үг буруу байна.', en: 'Wrong email or password.' },
  'auth/user-not-found': { mn: 'И-мэйл эсвэл нууц үг буруу байна.', en: 'Wrong email or password.' },
  'auth/wrong-password': { mn: 'Нууц үг буруу байна.', en: 'Wrong password.' },
  'auth/email-already-in-use': { mn: 'Энэ и-мэйлээр бүртгэл үүссэн байна. Нэвтэрнэ үү.', en: 'An account with this email exists. Log in instead.' },
  'auth/weak-password': { mn: 'Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой.', en: 'Password needs at least 6 characters.' },
  'auth/invalid-email': { mn: 'И-мэйл хаяг буруу байна.', en: 'That email address is not valid.' },
  'auth/popup-closed-by-user': { mn: 'Google цонх хаагдсан. Дахин оролдоно уу.', en: 'The Google window was closed. Try again.' },
  'auth/popup-blocked': { mn: 'Browser Google цонхыг хаасан байна. Энэ сайтад цонх нээхийг зөвшөөрөөд дахин оролдоно уу.', en: 'Your browser blocked the Google window. Allow pop-ups for this site and try again.' },
  'auth/user-mismatch': { mn: 'Өөр Google бүртгэл сонгосон байна. Энэ апп-д нэвтэрсэн бүртгэлээ сонгоно уу.', en: 'That is a different Google account. Choose the one you are signed in with.' },
  'auth/user-disabled': { mn: 'Энэ бүртгэлийг хаасан байна.', en: 'This account has been disabled.' },
  'auth/network-request-failed': { mn: 'Интернэт холболтоо шалгана уу.', en: 'Check your internet connection.' },
  'auth/too-many-requests': { mn: 'Хэт олон удаа оролдлоо. Түр хүлээгээд дахин оролдоно уу.', en: 'Too many attempts. Wait a little and try again.' },
};
const UNKNOWN: Record<Lang, string> = { mn: 'Алдаа гарлаа. Интернэтээ шалгаад дахин оролдоно уу.', en: 'Something went wrong. Check your connection and try again.' };

export const authError = (e: unknown, lang: Lang): string =>
  (TEXT[(e as { code?: string } | null)?.code ?? ''] ?? UNKNOWN)[lang];
