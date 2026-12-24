# NEON Universe — Technical & UX Audit

**Scope:** Read-only audit of `C:\Users\Administrator\.gemini\antigravity\scratch\neon-universe` (production build served at `http://127.0.0.1:4173/`). Zero source edits, zero dependencies added.  
**Lighthouse (mobile, Login view only):** Performance **100** · Accessibility **97** · Best Practices **100** · SEO **92** (FCP `1.5s`, LCP `1.5s`, TBT `0ms`, CLS `0`, TTI `4.0s`, transfer `1,899 KiB`).

---

## 1. Stack, Structure & Routes

- **Stack:** React `18.3.1`, Vite `6.0.7` (`@tailwindcss/vite` `4.0.0`), Tailwind CSS v4, `lucide-react` `0.469.0`, `recharts` `2.15.0`. No router, state library, or backend.
- **Structure:** `index.html`, `vercel.json`, `vite.config.js` · `public/` (`manifest.json`, `sw.js`, `favicon.png`, `.well-known/assetlinks.json`, 4 PNG icons, 8 avatar JPGs, 4 game JPGs) · `src/` (`main.jsx`, `App.jsx`, `index.css`, `data/mockData.js`, 7 components in `components/`, 9 screens in `screens/`).
- **Bundle:** `dist/assets/index-DBXGsThV.js` **807.3 KB** (216.6 KB gzip) · `index-rYs_v45t.css` **78.0 KB** (11.9 KB gzip) · `public/` media **6.51 MB** total.
- **Routes:** **State-only navigation** (`useState('login')` in `src/App.jsx`, no URL/History API). Valid screen keys: `login`, `avatar-setup`, `avatar-edit`, `class-select`, `home`, `profile`, `course` (+ internal Course Detail state), `test`, `playground`, `report`.

---

## 2. Working Features to Preserve (Verified)

All 10 flows passed at `360px`, `768px`, and `1440px` with `0` horizontal overflow, `0` console errors, and `0` failed network requests (`38` total).

| Feature | Test Step |
| --- | --- |
| Login & Demo OTP | Toggle `Phone`/`Email` → `Send Demo OTP` → `Fill Demo OTP` (`1234`) → `Verify & Enter` → lands on Home. |
| Profile Creation & 8 Avatars | Click `+ Create Profile & Choose Avatar` → submit blank name (error shown) → filter `All (8)`/`Boys (4)`/`Girls (4)` → pick `Diya` → enter name → `Continue`. |
| Custom Photo Crop Modal | On Avatar Setup, click `Upload Your Photo` → pick image → adjust zoom/X/Y → `Use Photo` *(code verified; file dialog not automated)*. |
| Class Selection (1–10) | Switch class → verify `Enrolled` (sky) vs `Currently Exploring` (maroon/gold) banner → `Confirm Class X`. |
| Home Dashboard | Check header alignment & avatar → open Today's Video (`EN`/`हिंदी` toggle) → answer Brain Byte (`+10` coins) → open Share/Downloads/Notifications modals. |
| My Course & Checkout Exit | Test `Class 1–10` grid (`768`/`1440px`) & mobile bottom-sheet `ClassDropdown` (`360px`) → switch `Academics`/`Olympiad`/`Mental & Vedic` → open Course Detail → toggle `Super Pack`/`Term`/`Regular` → expand chapter → `Buy now` → close → `Yes, exit` (page still scrolls). |
| Test & Timed Quiz Runner | Open `Select Class` → pick `Class 1` (empty state, no fake date) → `Try Sample Class 3 Tests` → open `How to take a test` → `Begin Now` → answer Q1, skip rest → `Submit Test` (updates accuracy & coins). |
| Playground & Math Sprint | View Class 3 (3 cards) & Class 7 (`Arkham's Geometry Dash`) → toggle `Notify Me` → launch `Neon Runner` → answer Gate 1 (score increments). |
| Report Card Analytics | Confirm 3 Recharts SVGs render → switch `Today`/`Week`/`Month`/`All` → toggle `Preview Empty State` → expand a chapter row. |
| Profile, Switching & Persistence | Open Student/Parent menus → delete a Saved Question → switch to `Kabir Nair` (real Report Card empty state) → reload page (active profile, class & coins persist) → `Log Out` dialog returns to Login. |

---

## 3. Broken or Incomplete Items

1. **Report Card disconnected from live activity** (`src/screens/ReportCardScreen.jsx`, `src/App.jsx`): Quizzes, lessons, and games increment `student` counters, but charts/KPIs/chapters stay static (`REPORT_DATA`, `CHAPTER_PROGRESS_LIST`).
2. **Hardcoded referral code in Home Share modal** (`src/screens/HomeScreen.jsx:68`): Always copies `ref=NIKHIL3` even for `Ananya`, `Kabir`, or newly created students.
3. **Ephemeral component-local state** (`ProfileMenuScreen.jsx`, `HomeScreen.jsx`, `PlaygroundScreen.jsx`): `savedItems`, `settings` (`language`, `notifications`, `soundEffects`, `parentPinLock`), `notifications`, `videoWatched`, `brainChoice`, `notifiedIds`, and `bestScore` reset on tab switch/reload; `language`, `soundEffects`, and `parentPinLock` have no wiring.
4. **Unused `remember` checkbox** (`src/screens/LoginScreen.jsx:20`): Toggling has no effect; `App.jsx` always persists `signedIn`.
5. **No URL/History routing** (`src/App.jsx`): Hardware Android Back button cannot pop screens/modals; deep links and browser Back/Forward do not work.
6. **Simulated Checkout / Resources are stubs** (`MyCourseScreen.jsx`, `HomeScreen.jsx`, `ProfileMenuScreen.jsx`): Payment shows toast only (doesn't unlock chapters or append to Orders); video player, comics, PDF downloads, and certificate viewer are previews; `makeRunnerProblem` is deterministic per `(classId, round)` and `setTimeout`s aren't cleared on unmount.
7. **Raw base64 photo stored in `localStorage`** (`PhotoCropModal.jsx`, `App.jsx`): No canvas resize/compression — large camera photos can silently hit the ~5 MB quota and fail inside empty `catch`.
8. **Missing `public/robots.txt`** (Lighthouse SEO `92`): SPA rewrite serves `index.html` for `/robots.txt` ("39 errors").

---

## 4. UX, Design, Accessibility & Performance Issues

| File | Severity | Issue & Fix |
| --- | --- | --- |
| `public/avatars/*.jpg`, `public/images/*.jpg` | **High** | **6.51 MB** raw JPEGs (avatars `1024×1024`, ~500–578 KB each, rendered at `32–144px`; game art `1344×756`, ~562–669 KB). Lighthouse flagged **1,614 KiB** savings on Login alone. Convert to WebP/AVIF (avatars `256px` / ~25 KB, games `960px` / ~90 KB) + `srcset`. |
| `src/index.css` | **High** | **WCAG AA contrast failures** (ratio < 4.5:1): `emerald` `#189656` on `emerald-soft` `#E4F7ED` = **3.40:1**; `emerald` on `#FFFFFF` & white on `emerald` = **3.79:1**; `sky` `#1E6FD6` on `sky-soft` `#E6F2FF` = **4.30:1**. Darken emerald to `#117041` (≥5.4:1) and sky to `#155BB5` (≥5.5:1). |
| `src/App.jsx`, `vite.config.js` | **Medium** | Single **807 KB** JS chunk; Lighthouse flagged **146 KiB** unused JS on Login (Recharts + all 9 screens). Add `React.lazy()` + `Suspense` per screen (especially `ReportCardScreen`). |
| `index.html`, `src/index.css` | **Medium** | Render-blocking Google Fonts + CSS (**920 ms** est. savings). Self-host subsetted WOFF2 or load fonts non-blocking; add `@media (prefers-reduced-motion: reduce)`. |
| `LoginScreen.jsx`, `AvatarSetupScreen.jsx`, `ClassSelectionScreen.jsx` | **Medium** | Missing `<main>` landmark (Lighthouse `landmark-one-main`, Accessibility `97`). Wrap standalone screen content in `<main>`. |
| `src/components/AvatarArt.jsx`, `AvatarCircle.jsx` | **Medium** | `<img>` tags lack explicit `width`/`height` (Lighthouse `unsized-images`); `AvatarCircle.jsx:6` default prop uses legacy `'hero-boy'`. Add intrinsic dimensions & update default to `'boy-aarav'`. |
| `src/components/Modal.jsx` | **Medium** | Missing focus trap, return-focus on close, and `aria-labelledby` linking modal title; backdrop `bg-[#231117]/50` lets Checkout text faintly bleed through (darken to `/65`). |
| `src/components/PhotoCropModal.jsx` | **Low** | Range sliders lack `aria-label` / `<label htmlFor>`. |
| `public/manifest.json` | **Low** | Declares `game-neon-runner.jpg` as `1280×720` (actual file is **`1344×756`**) and omits a `narrow` mobile screenshot for Android richer install UI. |
| `src/components/Modal.jsx` (`Toast`) | **Low** | At `1440×900`, sign-out toast briefly overlaps the Login disclaimer text at bottom-center. |

---

## 5. Data Collected, Third-Party Scripts & Secrets

- **Data collected locally:** `localStorage` stores `neon_universe_students_v1` (name, avatar ID, optional base64 photo, class, coins, streak, progress, mock parent phone/email), `neon_universe_active_student_v1`, and `neon_universe_signed_in_v1`. Zero server transmission or database.
- **Third-party requests:** Google Fonts only (`fonts.googleapis.com`, `fonts.gstatic.com`). Zero analytics, ads, trackers, payment SDKs, or external JS scripts.
- **Exposed secrets:** **None found.** Code scan checked API keys, tokens, secrets, passwords, `dangerouslySetInnerHTML`, `eval`, and external calls; `assetlinks.json` contains only a public Android package name (`app.vercel.neon_pi_orpin.twa`) and public SHA-256 signing certificate fingerprint. *(Mock phone `+91 98765 43210` and `sharma.family@example.com` are synthetic demo values.)*

---

## 6. Readiness Assessment

- **Kid-friendly redesign:** **Ready.** Design tokens in `src/index.css` are cleanly centralized; brand identity (cream/maroon/gold/sky) and 8 cohesive 3D superhero avatars exist. Fix AA contrast tokens and add `<main>` landmarks / reduced-motion support first.
- **Reusable chatbot module:** **Partially ready.** UI layer fits cleanly as a floating trigger inside `AppShell.jsx` (offset above mobile bottom nav `pb-safe`) using `Modal.jsx` and `activeStudent` context (`name`, `exploringClass`). Needs a shared state/API adapter (currently zero backend/env config) and History/Back handling.
- **PWA / Android TWA:** **Mostly ready.** Valid `manifest.json` (`standalone`, maskable icon), `sw.js` (`neon-universe-v6`, excludes `/.well-known/`), `vercel.json` headers, and live `assetlinks.json` exist. **Gaps:** `sw.js` does not precache built `/assets/*` JS/CSS or images (cold offline fails on unvisited media), no in-app offline banner/update prompt, `manifest.json` screenshot dimension mismatch + missing `narrow` shot.

---

## 7. Verified Findings vs. Assumptions

- **Verified (code + runtime + Lighthouse):** File inventory, asset dimensions/sizes, WCAG contrast ratios, bundle sizes, 10/10 flows + `0` overflow across `360/768/1440px`, `0` console/network errors on `http://127.0.0.1:4173/`, `localStorage` persistence across reload, and Lighthouse mobile scores on Login screen.
- **Not run / Assumptions:** Lighthouse was **not** run on authenticated inner screens (e.g., `ReportCardScreen` with Recharts) or against the live Vercel URL (`https://neon-pi-orpin.vercel.app/`); `PhotoCropModal` real file-upload dialog and physical Android TWA behaviors (hardware Back button, on-device `DigitalAssetLinks` verification, software keyboard resize) were **not** tested on hardware here. Security scan covered repo source only, not Vercel dashboard settings or git history.
