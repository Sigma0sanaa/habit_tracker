<img src="public/icon-192.png" alt="Habit Tracker лого" width="96">

# Habit Tracker

Өдөр бүрийн дадал, нойр, gym, хоол (калори), ажил, хичээл, эм, өдрийн үнэлгээгээ бүртгэх tracker. Утас, laptop хооронд Firebase-ээр sync хийгдэнэ. Монгол / English.

**App:** https://sigma0sanaa.github.io/habit_tracker/

## Утас, laptop дээр суулгах

Утасны камераар QR кодыг уншуулах эсвэл дээрх холбоосыг нээгээд:

<img src="docs/app-qr.png" alt="Аппын QR код" width="200">

- **Android (Chrome), Windows / Mac laptop (Chrome, Edge):** нэвтрэх хуудас эсвэл **Тохиргоо → Апп суулгах → Суулгах**.
- **iPhone, iPad:** Share товч → **Add to Home Screen → Add**.
- **Mac (Safari):** File → **Add to Dock**.

Facebook, Messenger, Instagram дотроос нээсэн бол эхлээд Safari эсвэл Chrome-оор нээнэ. Шинэ хувилбар гарахад апп өөрөө шинэчлэгдэнэ.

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

## Утасны сануулга тохируулах

Амьтан тань удаан бүртгэхгүй бол утсанд мэдэгдэл явуулна. Үүнийг `.github/workflows/reminders.yml` 30 минут тутам ажиллаж илгээнэ. Нэг удаа тохируулна:

1. Firebase → **Project settings → Cloud Messaging → Web Push certificates → Generate key pair**. Гарч ирсэн нийтийн түлхүүрийг (public key) GitHub repo-ийн **Settings → Secrets and variables → Actions → Variables** хэсэгт `VITE_FIREBASE_VAPID_KEY` нэрээр нэмнэ.
2. Firebase → **Project settings → Service accounts → Generate new private key**. Татагдсан JSON файлын агуулгыг бүтнээр нь мөн хуудасны **Secrets** (Variables биш!) хэсэгт `FIREBASE_SERVICE_ACCOUNT` нэрээр нэмнэ. Дараа нь татсан файлаа устгана. **Энэ түлхүүр бүх хэрэглэгчийн өгөгдөлд хүрдэг: хэнд ч өгөхгүй, repo-д commit хийхгүй.**
3. **Actions → Deploy to GitHub Pages → Run workflow**.
4. Апп дээр **Тохиргоо → Утасны сануулга → On**. iPhone дээр (iOS 16.4+) эхлээд Safari-ийн Share → **Add to Home Screen** хийж, тэндээсээ нээнэ.

Шалгах: **Actions → Send reminders → Run workflow**. Log дээр `"reminded"` нь хэдэн хүнд илгээснийг харуулна. 09:00–22:00-д, сонгосон хугацаанд юу ч бүртгээгүй үед л илгээнэ.

GitHub товлосон ажлыг хэдэн минутаар хоцроож болно. Repo-д 60 хоног commit орохгүй бол зогсооно. Тэр үед Actions хуудаснаас **Enable workflow** дарна.

## Олон нийтэд нээхээс өмнө

1. `public/privacy.html` доторх хоёр `.todo` хэсэгт (монгол, англи) хариуцагчийн нэр, холбоо барих хаягийг бичнэ. Хуульчаар нэг харуулна.
2. Firebase → **Firestore Database → Rules** дээр шинэ `firestore.rules`-ийг хуулж **Publish** хийнэ. Энэ файл repo-д өөрчлөгдөхөд Firebase дээр өөрөө шинэчлэгддэггүй.
3. Blaze (төлбөртэй) тарифтай бол Google Cloud → **Billing → Budgets & alerts** дээр төсвийн сэрэмжлүүлэг тавина.

Бодлогын утга өөрчлөгдвөл `src/lib/consent.ts` доторх `POLICY_VERSION`-ийг хамт солино. Тэгвэл хүн бүрээс дахин зөвшөөрөл авна.

## Жинхэнэ өгөгдөлд хүрэлгүй турших

Firebase эмулятор (Java хэрэгтэй): `npx firebase-tools emulators:start --only auth,firestore --project demo-habit`. Дараа нь `.env.local`-д `VITE_FIREBASE_EMULATOR=1`, `VITE_FIREBASE_PROJECT_ID=demo-habit`, `VITE_FIREBASE_API_KEY=fake` гэж тавиад `npm run dev`.

## Бүтэц

- `src/lib` — калори, огноо, өдөр/сарын тоймын тооцоо (тесттэй)
- `src/repo` — хадгалалт: Firestore эсвэл localStorage
- `src/pages` — Өнөөдөр, Сар, Тохиргоо, Нэвтрэх
- `src/lib/pets.ts`, `src/components/PetFace.tsx` — туслах амьтад, өнгө, зураг
- `src/lib/reminder.ts` — хэзээ сануулах дүрэм; `reminder/` — илгээгч скрипт; `public/push-sw.js` — мэдэгдэл харуулах
- `src/data/foods.ts` — хоолны суурь жагсаалт (ккал/100г)
