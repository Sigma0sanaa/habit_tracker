# Habit Tracker

Өдөр бүрийн дадал, нойр, gym, хоол (калори), ажил, хичээл, эм, өдрийн үнэлгээгээ бүртгэх tracker. Утас, laptop хооронд Firebase-ээр sync хийгдэнэ. Монгол / English.

**App:** https://sigma0sanaa.github.io/habit_tracker/

## Ажиллуулах

```bash
npm install
npm run dev      # http://localhost:5173/habit_tracker/
npm test
```

Firebase тохируулаагүй бол өгөгдөл зөвхөн тухайн browser-т хадгалагдана.

## Firebase тохируулах (sync)

1. https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started** → **Google** болон **Email/Password**-ийг идэвхжүүлнэ.
3. **Authentication → Settings → Authorized domains** → `sigma0sanaa.github.io` нэмнэ.
4. **Build → Firestore Database → Create database** (production mode) → **Rules** таб дээр `firestore.rules` файлын агуулгыг хуулж **Publish**.
5. **Project settings → Your apps → Web (`</>`)** → app бүртгээд гарч ирэх `firebaseConfig` утгуудыг авна.
6. Repo-ийн **Settings → Secrets and variables → Actions → Variables** хэсэгт `VITE_FIREBASE_*` нэртэй 6 variable нэмнэ (`.env.example`-ийг харна уу), эсвэл:
   ```bash
   gh variable set VITE_FIREBASE_API_KEY --body "..."
   ```
7. **Actions → Deploy to GitHub Pages → Run workflow** (эсвэл `main` руу push).

## Бүтэц

- `src/lib` — калори, огноо, өдөр/сарын тоймын тооцоо (тесттэй)
- `src/repo` — хадгалалт: Firestore эсвэл localStorage
- `src/pages` — Өнөөдөр, Сар, Тохиргоо, Нэвтрэх
- `src/data/foods.ts` — хоолны суурь жагсаалт (ккал/100г)
