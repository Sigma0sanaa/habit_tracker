# FB Promo Poster Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 1080×1350 PNG постер (QR-тэй) + FB тайлбар.

**Architecture:** `promo/` хавтас апп-аас тусдаа, өөрийн package.json-той. `build.mjs` QR-ыг SVG болгож HTML-д шигтгээд Playwright-аар PNG болгоно, дараа нь PNG-ээс QR-ыг decode хийж, текст хальсан эсэхийг шалгана.

**Tech Stack:** Node, `qrcode`, `jsqr`, `pngjs`, урьдчилан суусан Playwright/Chromium, Google Fonts (Unbounded, Onest).

**Spec:** `docs/superpowers/specs/2026-12-13-fb-promo-poster-design.md`

## Global Constraints
- URL яг: `https://habit-tracker-iota-flax-37.vercel.app/`
- Хэмжээ: 1080×1350 (deviceScaleFactor 1 → PNG яг 1080×1350).
- Өнгө: дэвсгэр `#0f0f10`, текст `#e8e8e8`, бүдэг `#8a8a90`. Лого `public/icon.svg`.
- «App Store / Play Store» гэж бичихгүй.
- Апп-ын `package.json`-д dependency нэмэхгүй.

## Review Focus
1. QR бага нягтралтай FB шахалтын дараа уншигдах эсэх → quiet zone 4 модуль, ECC level M, хамгийн багадаа 280px.
2. Фонт ачаалагдаагүй үед fallback-аар текст хальж гарах → build `document.fonts.ready` хүлээж, overflow шалгана.
3. Кирилл үсэг Unbounded-д байх эсэх → `&subset` биш, `text=` хэрэглэхгүй; build дээр фонт ачаалагдсан эсэхийг `document.fonts.check` шалгана.
4. FB дотоод browser → тайлбарт «Open in browser» мөр байх (Task 2 шалгана).

---

### Task 1: Постер + шалгалттай build

**Files:**
- Create: `promo/package.json`, `promo/poster.html`, `promo/build.mjs`
- Output: `promo/poster.png`

**Interfaces:**
- Produces: `node promo/build.mjs` → `promo/poster.png`; exit 1 + алдааны мессеж шалгалт унавал.

- [ ] **Step 1:** `promo/package.json` (private, deps: qrcode, jsqr, pngjs), `npm install --prefix promo`.
- [ ] **Step 2:** `build.mjs`-д шалгалтыг эхэлж бич: (a) PNG 1080×1350; (b) jsQR decode === URL; (c) `.poster` дотор `scrollHeight > clientHeight` эсвэл ямар нэг элемент 1080×1350-аас гарвал унана; (d) `document.fonts.check('700 40px Unbounded')` true.
- [ ] **Step 3:** HTML бэлэн болохоос өмнө ажиллуулж унахыг харах.
- [ ] **Step 4:** `poster.html`-ыг spec-ийн агуулгаар бич (`{{QR}}` орлуулагч, лого inline SVG).
- [ ] **Step 5:** `node promo/build.mjs` → бүх шалгалт PASS; PNG-ийг нүдээр харах.
- [ ] **Step 6:** Commit.

### Task 2: FB тайлбар

**Files:** Create `promo/fb-caption.md`

- [ ] **Step 1:** Монгол тайлбар: hook, онцлог, суулгах 2 мөр, URL, «⋯ → Open in browser» анхааруулга, hashtag.
- [ ] **Step 2:** `grep -c "vercel.app" promo/fb-caption.md` ≥1, `grep -c "Open in browser"` ≥1.
- [ ] **Step 3:** Commit, push.
