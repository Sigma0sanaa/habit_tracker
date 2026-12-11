# Habit Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mobile-first PWA habit tracker (gym, food+kcal, work, study, health, habits, 1–10 rating, journal, day/month review) synced across devices via Firebase, deployed on GitHub Pages.

**Architecture:** Vite + React + TS single-page app with tab state (no router). A `Repo` interface hides storage: `localRepo` (localStorage, used when no Firebase config — dev/test) and `firestoreRepo` (Firestore with offline cache). Pure logic (calories, dates, reviews) lives in `src/lib` with Vitest tests.

**Tech Stack:** Vite, React 18, TypeScript, Firebase v10 (Auth, Firestore), Recharts, vite-plugin-pwa, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-11-habit-tracker-design.md`

## Global Constraints

- UI in Mongolian + English, switchable in Settings, default `mn`.
- Default theme: bg `#0f0f10`, surface `#1a1a1c`, text `#e8e8e8`; user-editable via CSS variables.
- Rating integer 1–10 or null. kcal = grams × kcalPer100g / 100 (rounded).
- Day doc key `YYYY-MM-DD` in local time.
- Vite `base: '/habit_tracker/'` for GitHub Pages.
- Firebase config read from `VITE_FIREBASE_*` env vars; absent → local mode.

## Review Focus

- Day with no data opened → empty form, no crash, review shows "—".
- Removing a habit/med from settings → past days still render (unknown ids ignored).
- Month with 28/30/31 days and month boundaries → grid and averages correct.
- Decimal / empty numeric inputs (sleep "7.5", grams "") → stored as number or 0, never NaN.
- Offline edit then reconnect → Firestore cache handles; local mode writes immediately.

---

### Task 1: Scaffold + pure libs

**Files:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/types.ts`, `src/lib/dates.ts`, `src/lib/calories.ts`, `src/data/foods.ts`, `src/lib/review.ts`, tests `src/lib/*.test.ts`

**Produces:**
- `types.ts`: `Settings`, `DayEntry`, `FoodItem`, `FoodLog`, `Exercise`, `Theme`, `Lang`
- `dates.ts`: `ymd(d: Date): string`, `parseYmd(s): Date`, `addDays(s, n): string`, `monthDays(year, month0): string[]`
- `calories.ts`: `gramsFor(food: FoodItem, amount: number, unit: Unit): number`, `kcalFor(food, amount, unit): number`, `num(v: unknown): number`
- `review.ts`: `dayReview(day: DayEntry|undefined, s: Settings): DayReview`, `monthReview(days: Record<string,DayEntry>, keys: string[], s: Settings): MonthReview`

- [ ] Tests: `kcalFor(buuz, 3, 'pcs')` = round(3×50×kcal/100); `num('')`=0, `num('7.5')`=7.5; `monthDays(2026,1).length`=28; `dayReview(undefined)` habitPct=0, rating null; `monthReview` avgRating ignores nulls, per-habit pct ignores archived/unknown ids.
- [ ] Run `npx vitest run` → FAIL, implement, → PASS. Commit.

### Task 2: Data layer + i18n + theme

**Files:** `src/repo/types.ts`, `src/repo/localRepo.ts`, `src/repo/firestoreRepo.ts`, `src/repo/index.ts`, `src/firebase.ts`, `src/i18n.ts`, `src/hooks.ts`, `src/theme.ts`

**Produces:** `Repo { user$, signInGoogle(), signInEmail(e,p,create), signOut(), watchSettings(cb), saveSettings(patch), watchDay(key, cb), saveDay(key, patch), watchRange(from,to,cb) }`; hooks `useSettings()`, `useDay(key)`, `useRange(from,to)`; `t(key)` via `useT()`; `applyTheme(theme)`.

- [ ] localRepo test: saveDay then watchDay delivers merged doc. Commit.

### Task 3: Screens

**Files:** `src/App.tsx`, `src/styles.css`, `src/components/*`, `src/pages/TodayPage.tsx`, `MonthPage.tsx`, `SettingsPage.tsx`, `LoginPage.tsx`

- [ ] Today: date nav, collapsible sections (Habits, Health, Gym, Food, Work, Study), rating 1–10 + journal, DayReview at bottom.
- [ ] Month: month nav, habit grid (days × habits), completion % bar chart, rating+sleep line chart, MonthReview at bottom.
- [ ] Settings: edit habits/meds/foods/exercises, theme pickers + presets, language, sign out.
- [ ] `npm run build` passes. Commit.

### Task 4: Verify + deploy

- [ ] Browser check at 375px and desktop width in local mode.
- [ ] `.github/workflows/deploy.yml` (build with `vars.VITE_FIREBASE_*`, deploy Pages). Make repo public, enable Pages (Actions source), push.
