# Pets and Reminders Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** Pick one of 5 recolorable helper pets; the pet sends a phone notification when nothing was logged for a while.

**Architecture:** Pet metadata and the reminder decision are pure TS modules in `src/lib`, shared by the app and a Node script (`reminder/send.ts`, run by a GitHub Actions cron using Node type stripping). The app stores an FCM token and `lastActivity` in `users/{uid}/meta/push`; the script reads those and sends FCM data messages, shown by `public/push-sw.js`.

**Spec:** `docs/superpowers/specs/2026-12-12-pets-and-reminders-design.md`

## Review Focus
- Unknown animal id / missing pet in stored settings → default pet, no crash.
- Any custom color (white, mid-tones) → the face stays readable.
- Device clock ahead (future `lastActivity`) → reminders are not silenced forever.
- Bad timezone or a dead token for one user → others still get reminders.
- Workflow enabled before the secret exists → exits quietly, no failure e-mails.

## Tasks
- [x] **1. Pets** — `src/lib/pets.ts` (`PETS`, `PET_COLORS`, `petOf(s)`, `backdrop(hex)`), `src/components/PetFace.tsx`, `Buddy.tsx`, pet-aware lines in `buddy.ts`.
- [x] **2. Settings** — `src/components/PetPicker.tsx`; shortcut from the speech bubble.
- [x] **3. Reminder rule** — `src/lib/reminder.ts`: `shouldRemind(push, hours, now)`, `reminderText(settings, seed)`; tests.
- [x] **4. Device registration** — `src/lib/push.ts` (status), `src/repo/push.ts` (FCM), `lastActivity` on `saveDay`, `public/push-sw.js`, `src/lib/petIcon.tsx`.
- [x] **5. Sender** — `reminder/send.ts`, `.github/workflows/reminders.yml`.
- [x] **6. Docs** — README, `.env.example`, `deploy.yml` (`VITE_FIREBASE_VAPID_KEY`).
