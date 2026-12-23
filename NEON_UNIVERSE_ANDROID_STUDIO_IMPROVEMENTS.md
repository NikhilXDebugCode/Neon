# NEON Universe — Complete UI/UX Improvements & Android Studio Build Guide

> **Purpose:** This document captures **every UI/UX improvement, design token, screen specification, interactive flow, bug fix, and architecture recommendation** completed in the NEON Universe web prototype so you can build the native app cleanly from scratch in **Android Studio (Kotlin + Jetpack Compose + Material 3)**.

---

## 1. Summary of Improvements Over the Original APK

| Area | Original App Issue | Improvement Implemented |
| --- | --- | --- |
| **Avatar & Profile Setup** | Small avatar, limited options, no photo framing | Large circular hero avatar with golden ring + camera badge, **12 cohesive character avatars** grouped into `Kids (1–4)`, `Junior (5–7)`, `Senior (8–10)`, **real photo upload with circular crop, zoom (100%–240%), and X/Y pan**, plus inline student name editing. |
| **Home Screen Header** | Cramped/misaligned header controls | Clean horizontal alignment: **large profile avatar + Class selector dropdown side-by-side on the left**; **Coins pill, Share, Downloads, and Notifications bell (with unread badge) aligned on the right**. |
| **Home Learning Journey** | Missing compact progress snapshot | Added **Welcome Hero** + **Your Learning Journey** 4-card achievement grid (**NEON Coins**, **Learning Streak**, **Lessons Done**, **Tests Done**) with milestone progress bars, **Today's Video** spotlight (with EN/हिंदी toggle), interactive **Brain Byte** trivia (+10 coins), **Explore Universe** grid, and **Free For You** cards. |
| **Profile & Account Menu** | Mixed menu items, unclear logout separation | Separated cleanly into **Student** group (`My Profile`, `Report Card`, `Saved Questions`, `Certificates`, `Refer a Friend`, `Share App`) and **Parent** group (`Courses & Validity`, `Class Package`, `Orders`, `Help & Support`, `Settings`), plus **Switch Student Profile** strip with active checkmark/ring, and **Log Out** isolated at the bottom in subtle red with a **confirmation dialog**. |
| **Class Selection (Classes 1–10)** | Horizontal strip clipped options, unclear enrolled vs exploring grade | Dedicated **"What grade are you in?"** screen with **split status banner** (`Enrolled Class` in sky blue vs `Currently Exploring` in gold), balanced touch-friendly **Classes 1–10 pastel icon grid**, maroon + gold active highlight, uniform card heights, optional toggle *"Set as enrolled class"*, and one-tap reset to enrolled grade. |
| **Arcade Zone → Playground** | Tall bland vertical list, weak visual identity | Transformed into **NEON Playground**: playful header, live Coins pill, compact **Class dropdown + scrollable class pills**, category filters (`All Games`, `Play Now`, `Coming Soon`), **vibrant illustrated game cards** with clear `Playable` vs `Coming Soon` + `Notify Me` states, preserving only real games: **Neon Runner** (`1–10`, playable), **Timbu's Market** (`1–5`), **Fibon's Sequence Quest** (`3–8`), **Arkham's Geometry Dash** (`5–10`). |
| **My Course Tabs & Detail** | Category tabs (`Mental & Vedic`) clipped on narrow phones | Fixed with **unclipped responsive tabs** (`Academics`, `Olympiad`, `Mental & Vedic`) using equal-width layout on larger widths and smooth horizontal scroll on small phones. Upgraded Course cards (icon tile, class badge, chapter/topic counts, progress bar, starting price, duration, arrow) and Course Detail (selectable **Super Pack / Term / Regular** cards, highlights, expandable chapters with `Free` / `Locked` states, and checkout exit confirmation dialog). |
| **Test & Assessment** | Horizontal class strip cut off, sparse empty screen, no onboarding | Replaced class strip with consistent **Select Class (1–10) dropdown**. Added status filters (`All`, `Available`, `Completed`, `Upcoming / Locked`), **honest empty state** (*"No tests available for this class yet"* — **no invented release dates**), a **6-step "How to take a test" guide** (accessible on-screen and from Help), pre-test instructions dialog, and full timed quiz runner updating Report Card & coins. |
| **Report Card → Parent Dashboard** | Long static text list, zero-activity screen felt broken | Redesigned as a **parent-friendly visual analytics dashboard**: profile summary header, consistent **`Today / Week / Month / All` period filter** updating every KPI & chart together, **6 KPI cards** (Study Time, Attempted, Accuracy, Correct, Wrong, Skipped), **Class Preparation bar**, **Daily/Weekly/Monthly activity chart** (bars + line), **Question Breakdown donut chart**, **Subject-wise Accuracy horizontal bars**, expandable accordions for **Quizzes, Mock Tests, Games, and Chapters** (showing Video/Comic/Lab/Quiz completion), Print/PDF summary export, explicit demo/real data state handling, and a **friendly empty state** (*"Start a quiz to build your report"*). |
| **Visual Consistency & Responsive QA** | Inconsistent spacing, clipped text, weak contrast states | Unified cream/maroon/gold/sky design system, rounded corners, subtle shadows, bottom nav with elevated center **My Course** button, solid opaque dropdown surface (`z-index`), uniform card heights, crisp selected/unselected contrast, and zero horizontal overflow across small phones, large phones, and tablets. |

---

## 2. Design System Tokens (Copy into Android Studio `Color.kt` & `Type.kt`)

### Color Palette

| Token | Hex | Android Usage |
| --- | --- | --- |
| `CreamBackground` | `#FDF6EC` | App window background |
| `CreamDark` | `#F4EADB` | Progress track, subtle dividers |
| `CreamSoft` | `#FFFBFA` / `#FFFBF4` | Nested row cards, modal headers |
| `SurfaceWhite` | `#FFFFFF` | Primary cards, solid dropdowns, bottom bar |
| `BorderWarm` | `#EBDCCC` | 1dp card borders, outlines |
| `MaroonPrimary` | `#7A1032` | Primary CTAs, active nav, selected class/tab |
| `MaroonHover` | `#620A26` | Pressed state |
| `MaroonDeep` | `#4E071E` | High-contrast text on gold |
| `MaroonSoft` | `#F9E6EC` | Tinted chips, input bg, active icon pill |
| `GoldAccent` | `#F7C62E` | Selection rings, highlights, logo badge |
| `GoldBright` | `#FFD342` | Badges, play buttons, streak highlights |
| `GoldSoft` | `#FFF5D1` | Coins pill, info banners, "Exploring" pill |
| `GoldInk` | `#6E4E00` | Text on `GoldSoft` |
| `SkyAccent` | `#1E6FD6` | Enrolled class badge, Parent section accent |
| `SkySoft` | `#E6F2FF` | Enrolled class banner/pill background |
| `SkyBorder` | `#B7D7FF` | Enrolled class border |
| `EmeraldSuccess` | `#189656` | Free badge, Correct count, Mastered |
| `EmeraldSoft` | `#E4F7ED` | Success tint |
| `AmberWarning` | `#D97706` | In Progress / Upcoming |
| `PurpleAccent` | `#6439B5` | Brain Bytes / Concept / Spatial maths |
| `PurpleSoft` | `#EFE8FC` | Purple tint |
| `RoseDanger` | `#C82838` | Log Out, Wrong answers, destructive dialogs |
| `RoseSoft` | `#FDECEF` | Danger button background |
| `InkPrimary` | `#26141A` | Headings & primary values |
| `InkSecondary` | `#58444B` | Body text |
| `InkMuted` | `#7F6B72` | Captions, hints, metadata |

### Typography
- **Display / Headings / Big Numbers:** `Fredoka` (`Medium 500`, `SemiBold 600`, `Bold 700`) — bundle `.ttf` in `res/font/` or use Google Fonts provider.
- **UI Body / Labels / Analytics:** `Plus Jakarta Sans` (`Regular 400` → `ExtraBold 800`).
- **Numbers in KPIs, timers, coins, and tables:** Use `fontFeatureSettings = "tnum"` (tabular numerals) so digits don't jitter when values update.

### Shape, Spacing & Elevation
- **Screen horizontal padding:** `16.dp` (phone), `24.dp` (tablet)
- **Card corner radius:** `20.dp` (standard), `24.dp` (hero / game cards), `16.dp` (inner items), `999.dp` (pills & dropdowns)
- **Card border:** `1.dp` `#EBDCCC` + subtle soft shadow (`elevation = 2.dp–4.dp`)
- **Minimum touch target:** `48.dp × 48.dp` everywhere

---

## 3. Exact Screen-by-Screen Android Specifications

### Screen 1: Login (`login`)
- Warm cream background with soft decorative gold/maroon ambient shapes.
- **NEON Universe Badge Logo:** Rounded yellow badge (`#FFD342`) with maroon `NE[Globe]N` + tracked uppercase `UNIVERSE`.
- Hero headline: *"Making Maths a Superpower for Classes 1–10"* (keep **`Classes 1–10`** non-breaking so `10` never wraps alone).
- **Phone / Email segmented toggle** + input field + *"Keep me signed in"* checkbox.
- **OTP verification step** with resend/back option (in production, hook to SMS Retriever API / Firebase Auth).
- Multi-child quick-switch card list for returning devices + **"+ Create Profile & Choose Avatar"** outlined dashed button.

### Screen 2: Student Profile & Avatar Selection (`avatar_setup` / `avatar_edit`)
- Top bar: circular Back button, centered NEON Universe badge logo.
- Heading: *"Create Your Profile"* (or *"Edit Student Profile"* when opened from Profile).
- **Large circular avatar preview** (`128.dp–144.dp`) flanked by decorative soft clouds, **`4.dp` gold ring**, and maroon circular **Camera overlay button** (`44.dp`) at bottom-right.
- White card with person icon + **Student Name** text field (show inline validation if empty).
- **Choose Your Avatar** card:
  - Header row with title + outlined maroon **`Upload Your Photo`** button (`ActivityResultContracts.PickVisualMedia`).
  - **Circular photo cropper dialog**: zoom slider (`1.0x – 2.4x`), horizontal/vertical pan (drag gesture or sliders), Reset, Cancel, Use Photo.
  - Filter chips: `All`, `Kids (1–4)`, `Junior (5–7)`, `Senior (8–10)` — add generous vertical spacing so the active pill's gold outer ring never touches the grid below.
  - **3-column (small phone) / 4-column (large phone & tablet)** avatar grid:
    - **Kids (1–4):** Aarav (Hero Scholar), Diya (Star Explorer), Rohan (Space Cadet), Coco (Quiz Mascot)
    - **Junior (5–7):** Vivaan (Math Whiz), Ananya (Logic Hero), Meera (Creative Mind), Bolt (Puzzle Bot)
    - **Senior (8–10):** Isha (Olympiad Pro), Kabir (Captain Nova), Priya (Lab Genius), Arjun (Ace Strategist)
  - Selected card: **gold ring (`3.dp`) + soft gold tint + maroon circular checkmark badge**.
- Full-width maroon pill CTA: **`Continue →`** (or **`Save Profile Changes`**).

### Screen 3: Class Selection (`class_select`)
- Top bar: Back button, NEON Universe badge, mini student avatar.
- Heading: **"What grade are you in?"** + subtitle *"Choose your class to explore learning content, games and activities."*
- **Split status banner** (side-by-side on tablet/wide, stacked cleanly on narrow phone):
  - Sky Blue card: Graduation cap icon + **`Enrolled Class: Class X`**
  - Gold card: Binoculars icon + **`Currently Exploring: Class Y`**
- **Classes 1–10 Grid** (`2 columns` phone, `3 columns` tablet, `5 columns` landscape/large tablet):
  - **Enforce equal height** across every card in a row (`fillMaxHeight()` / `minHeight = 156.dp`).
  - Distinct pastel tint + icon per class:
    - Class 1 (Books, Blue), Class 2 (Pencil, Green), Class 3 (Globe, Sky), Class 4 (Open Book, Amber), Class 5 (Flask, Rose), Class 6 (Compass, Purple), Class 7 (Calculator, Peach), Class 8 (Chart, Teal), Class 9 (Atom, Indigo), Class 10 (Trophy, Gold).
  - Unselected Enrolled card: sky-blue `2.dp` border + `"Enrolled Class"` blue pill.
  - Selected Exploring card: **deep maroon fill + `3.dp` gold ring + top-right gold checkmark + yellow pill** (`"Currently Exploring"` or `"Enrolled & Exploring"`).
- Soft gold info banner explaining exploring doesn't alter enrolled grade + checkbox **"Set as enrolled class"** when exploring a different class.
- Full-width maroon pill CTA: **`Confirm Class X →`** + subtle *"Reset back to enrolled Class Y"* link.

### Screen 4: Home Dashboard (`home`)
- **Aligned Top App Bar:**
  - **Left:** Large circular avatar (`48.dp–56.dp`, opens Profile Menu) + compact **`Class X ▾` dropdown** (shows sky tint when exploring) + quick *"Back to Class Y"* link if exploring.
  - **Right:** Coins badge (on wider widths), Share, Downloads, Notifications bell with unread count dot — consistent `40.dp` circular icon buttons.
- **Welcome Hero Card** (maroon gradient): greeting, active class badge, `Continue Learning →` gold button, `View Report Card` ghost button, streak badge.
- **Your Learning Journey** section (4 colorful cards in `2×2` phone / `4×1` tablet):
  1. `NEON Coins` (gold tint + progress to next badge)
  2. `Learning Streak` (peach tint + weekly goal bar)
  3. `Lessons Done` (`completed/total` + sky progress bar)
  4. `Tests Done` (`completed/total` + emerald progress bar)
- **Today's Video Spotlight:** Thumbnail card with play CTA, audio language toggle (`English / हिंदी`), *"Mark Watched"* coin reward.
- **Brain Byte of the Day:** Interactive single-question trivia card with instant green/red feedback, explanation fact, and bonus coins.
- **Explore Universe** (`2×2` / `4×1`): `Play to Win`, `Concept Labs`, `Free Comics`, `Formula Book`.
- **Free For You** strip: `Brahmastra: Vedic & Mental Maths` e-book, `The Legend of Zero Hero` comic, `Pizza Slice Fractions Lab`.

### Screen 5: Profile & Account Menu (`profile`)
- **Hero Profile Card:** Large avatar (`88.dp–96.dp`) with gold ring + active checkmark, student full name, Enrolled & Exploring pills, parent info, coins & streak pills, `Edit Avatar & Name` CTA.
- **Switch Student Profile** horizontal/grid selector (shows ring + checkmark on active child).
- **STUDENT Section** (grouped white card with rounded icon tiles & chevrons):
  1. `My Profile` (Avatar, photo upload & name)
  2. `Report Card` (Charts, accuracy & chapter progress)
  3. `Saved Questions` (Bookmarked list with delete)
  4. `Certificates` (Unlocked badge gallery + view/share)
  5. `Refer a Friend` (Referral code copy)
  6. `Share App` (Android `Intent.ACTION_SEND` share sheet)
- **PARENT Section** (grouped white card, sky accent heading):
  1. `Courses & Validity` (Active plan & expiry)
  2. `Class Package` (Jump to My Course / Super Pack)
  3. `Orders` (Order history + invoice status)
  4. `Help & Support` (FAQ accordion + 6-step Test guide + support contact)
  5. `Settings` (Language `EN / हिंदी / Bilingual`, Streak reminders, Sound effects, Parent PIN lock)
- **Log Out** button visually separated at the bottom (`#FDECEF` bg, `#C82838` text) → triggers **Logout Confirmation Dialog** (`Stay Signed In` / `Log Out`).

### Screen 6: My Course (`course` & `course_detail`)
- Top header: Title + consistent **Select Class (1–10) dropdown**.
- Conditional **Exploring vs Enrolled banner** (`"Viewing Class X · Student's enrolled class is Y"` + one-tap reset pill).
- **Unclipped Category Tabs:** `Academics`, `Olympiad`, `Mental & Vedic`. Use equal-width `TabRow` on wide screens and `ScrollableTabRow` with comfortable horizontal padding on narrow screens — **never truncate or clip text**. Use crisp solid background swap (no slow crossfade) to prevent transient double-pill frames.
- **Course Card Layout:** Subject icon tile, Class badge, course title, subtitle, chapters & topics chips, progress bar (if enrolled), *"Starting from ₹799 · 3 or 12 months"*, trailing arrow circle.
- **Course Detail Screen:**
  - **3 Selectable Plan Cards:**
    - `Super Pack · Class X` (`Best value` gold pill, ₹1,999 vs ₹4,296, savings pill). **Important contrast rule:** explicitly switch title & price colors (`white` when maroon-selected, `#26141A` / `#7A1032` on solid `#FFFFFF` when unselected) — never rely on slow color interpolation.
    - `Term` (₹799, 3 months, ₹/day) & `Regular` (₹1,499, 12 months, ₹/day) side-by-side.
  - Promo banner summarizing pack inclusions.
  - **Highlights list:** Comic per chapter, Videos in EN/हिंदी, Quizzes & solutions, Concept Labs, Short notes & formula book.
  - **Expandable Chapters List:** Number badge, title, topics/duration, **`Free` (green)** vs **`Locked` (muted)** pill; expands to show included items, progress bar, and `Preview Free Lesson` / `Unlock with Plan`.
  - Sticky bottom purchase bar displaying selected plan price & validity + **`Buy now`** CTA → payment sheet with **`"Are you sure you want to exit?"`** confirmation dialog on dismiss (`Continue to payment` / `Yes, exit`).

### Screen 7: Test & Assessment (`test`)
- Header with title, **`How to take a test`** pill button, and **Select Class (1–10) dropdown**.
- Exploring vs Enrolled banner when viewing another class.
- Quick *"First time taking a test?"* banner opening the **6-step visual guide** (Choose class → Open test → Read instructions → Answer/skip → Submit → View results).
- Status filter chips: `All`, `Available`, `Completed`, `Upcoming / Locked`.
- **Honest Empty State** (when a class has no published tests): Stopwatch icon, **"No tests available for this class yet"**, note that no release date is confirmed yet (*never invent dates*), quick action CTAs.
- **Test Card:** Status pill (`Free · Available`, `Completed · 88%`, `Upcoming (TBA)`, `Locked · Plan`), coin reward chip, series label, title, duration/questions/difficulty, primary CTA (`Start Test` / `Retake` / `View Course` / `Notify Me`).
- **Pre-Test Instructions Dialog** → **Interactive Test Runner** (question number palette, countdown timer, Previous / Skip / Next / Submit) → **Results Summary** (Accuracy %, Right / Wrong / Skipped, coins earned, `Try Again` / `Open Report Card`).

### Screen 8: Playground (`playground`)
- Playful header: `MATH PLAYGROUND` badge, **"Play, Learn & Earn Coins!"**, live **Coins balance pill**, **Select Class (1–10) dropdown**.
- Scrollable **Class 1–10 filter pills** (active maroon + gold ring; enrolled class sky-tinted with indicator dot).
- Category filter chips: `All Games`, `Play Now`, `Coming Soon`.
- **Illustrated Game Card Grid** (`1 column` phone, `2 columns` tablet/landscape):
  1. **Neon Runner** (`3D runner` · `Classes 1–10` · **Playable** · Royal Blue `#2259A8 → #123368`) — *"Play Now!"* button launches interactive game / demo sprint awarding coins.
  2. **Timbu's Market** (`Money & calc` · `Classes 1–5` · **Coming Soon** · Golden Amber `#D79611 → #A46906`) — *"Coming soon"* + *"Notify Me"* toggle.
  3. **Fibon's Sequence Quest** (`Series & logic` · `Classes 3–8` · **Coming Soon** · Deep Rose/Maroon `#A71D4E → #6B1030`) — *"Coming soon"* + *"Notify Me"* toggle.
  4. **Arkham's Geometry Dash** (`Spatial maths` · `Classes 5–10` · **Coming Soon** · Royal Purple `#5B36A8 → #341B69`) — *"Coming soon"* + *"Notify Me"* toggle.
- Footer card showing Best Score and quick launch button. *(Do not invent games beyond these 4 real titles.)*

### Screen 9: Report Card / Parent Dashboard (`report`)
- Header with title, optional **Print / Export PDF** button (`PdfDocument` on Android), and subtle source badge when previewing sample data.
- **Student Summary Card:** Avatar (gold ring), full name, `"Class X · <Period caption>"`, Coins & Streak pills, and **`Today / Week / Month / All` segmented period control** — **changing this must update ALL KPIs, charts, and accordion breakdowns together**.
- **Empty State** (when student has zero activity): Friendly illustration, **"No activity recorded yet"**, explanation, and **`Start a quiz to build your report →`** + `Open Playground` buttons. *(Never fabricate scores for an inactive student.)*
- **6 KPI Summary Cards** (`2×3` phone, `3×2` / `6×1` tablet): Study Time, Attempted, Accuracy %, Correct, Wrong, Skipped.
- **Class Preparation Bar:** `"X of Y chapters practised"` + `% Ready` badge.
- **Analytics Charts Section:**
  1. **Activity Chart (`Today / Week / Month / All`):** Combined bar (Minutes studied) + line (Questions solved) with interactive touch tooltips.
  2. **Question Breakdown Donut:** Right (`#189656`), Wrong (`#C82838`), Skipped (`#94A3B8`) with centered Accuracy %.
  3. **Subject-wise Accuracy:** Horizontal bars for `Academics` (Maroon), `Olympiad` (Gold), `Mental & Vedic` (Sky).
- **Expandable Performance Accordions:** `Quizzes`, `Mock Tests`, `Games` — collapsed shows totals & accuracy badge; expanded reveals recent dated attempts.
- **Expandable Chapter-wise Progress:** Each chapter shows completion bar, `X/Y items`, status pill (`Mastered`, `In Progress`, `Not Practised`); expanded shows `Video ✓`, `Comic ✓`, `Lab ✓`, `Quiz score`, and `Practice Chapter` CTA.

---

## 4. Critical UI/UX Bugs Found & Fixed (Avoid These in Android Studio!)

1. **Unselected Super Pack text contrast bug:** When switching plans from `Super Pack` to `Term`/`Regular`, never leave white text or slow color interpolation over a light card background — bind explicit text colors (`isSelected`).
2. **Dropdown menu bleed-through:** Always give the `Select Class` `DropdownMenu` / popup a **solid opaque `#FFFFFF` surface**, `elevation`, and proper z-order so underlying text never faintly bleeds through on small phones.
3. **Unequal class card heights:** Force equal heights across grid rows on Class Selection (`IntrinsicSize.Min` / fixed `minHeight`) so the selected maroon card matches neighbors.
4. **Clipped category tabs:** Avoid fixed-width clipped rows for `Mental & Vedic`; test on `320dp–360dp` narrow Android phones and allow horizontal scroll or auto-sizing.
5. **Orphan line-wrap in hero copy:** Wrap `"Classes 1–10"` with non-breaking spaces (`Classes\u00A01–10`) so `"10"` never drops alone to the next line.
6. **Active filter chip ring spacing:** Add top/bottom padding (`padding(vertical = 4.dp)`) inside horizontal `LazyRow` chip strips so outer gold selection rings aren't clipped or crowding adjacent cards.
7. **Rapid tab tap transition flicker:** Avoid slow alpha/fill crossfades between adjacent segmented tabs so two pills never momentarily appear active.

---

## 5. Recommended Android Studio Architecture (Kotlin + Jetpack Compose)

### Tech Stack & Libraries
- **UI:** Jetpack Compose + Material 3 (`androidx.compose.material3`)
- **Navigation:** `navigation-compose` (single-activity `NavHost`)
- **State / DI:** `ViewModel` + `StateFlow` + Hilt (or Koin)
- **Images & Avatars:** `Coil 3` (`AsyncImage`) + `ActivityResultContracts.PickVisualMedia` + custom Compose `Canvas` circular crop/zoom dialog (or `uCrop`)
- **Icons:** `material-icons-extended` or custom vector drawables (`res/drawable/`)
- **Charts:** **Vico** (`com.patrykandpatrick.vico`) for Compose bar/line charts, or **MPAndroidChart** wrapped in `AndroidView`, + custom Compose `Canvas` for the crisp Accuracy Donut chart
- **Local Storage:** `DataStore Preferences` (selected class, language, settings) + `Room` (offline downloads, saved questions, cached report card)
- **Export Report Card:** Android `PdfDocument` + `FileProvider` share sheet
- **Payments:** Existing gateway SDK (e.g., Razorpay) keeping the exit-confirmation dialog

### Suggested Package Structure
```text
app/src/main/java/com/neonuniverse/app/
├── data/
│   ├── model/         # StudentProfile, ClassMeta, Course, TestItem, GameItem, ReportStats
│   ├── repository/    # StudentRepository, CourseRepository, TestRepository, ReportRepository
│   └── remote/        # Retrofit API interfaces + DTOs
├── ui/
│   ├── theme/         # Color.kt, Type.kt, Shape.kt, Theme.kt
│   ├── navigation/    # NeonNavHost.kt, BottomNavBar.kt (elevated center My Course icon)
│   ├── components/    # NeonLogo, AvatarCircle, ClassDropdown, ConfirmDialog, EmptyStateView
│   └── screens/
│       ├── login/
│       ├── avatar/    # + PhotoCropDialog
│       ├── classselect/
│       ├── home/
│       ├── profile/   # Student & Parent grouped menu + sub-dialogs
│       ├── course/    # CourseList + CourseDetail + PlanSelector
│       ├── test/      # TestList + HowToTestGuide + QuizRunner
│       ├── playground/
│       └── report/    # KPI cards + Charts + Expandable accordions
└── MainActivity.kt
```

### Bottom Navigation Structure
Use a clean 5-tab bar (`Home`, `Playground`, elevated center **`My Course`**, `Test`, `Report`), keeping labels concise (`maxLines = 1`) and showing a gold indicator for the active **My Course** center button. Hide the bottom bar on `login`, `avatar_setup`, `class_select`, `course_detail`, and `quiz_runner`.

### Core Data Models (Kotlin Skeleton)
```kotlin
data class StudentProfile(
    val id: String,
    val name: String,
    val fullName: String,
    val avatarId: String,
    val customPhotoUri: String?,
    val enrolledClass: Int,      // 1..10
    val exploringClass: Int,     // 1..10 (can differ from enrolledClass)
    val coins: Int,
    val streakDays: Int,
    val lessonsCompleted: Int,
    val totalLessons: Int,
    val testsCompleted: Int,
    val totalTests: Int,
    val hasActivity: Boolean     // false -> show real empty state on Report Card
)

enum class ReportPeriod { TODAY, WEEK, MONTH, ALL }
enum class GameStatus { PLAYABLE, COMING_SOON }
enum class TestStatus { AVAILABLE, COMPLETED, UPCOMING, LOCKED }
```

---

## 6. Recommended Build Order in Android Studio

1. Set up **`Theme.kt`** (`Color.kt`, `Type.kt`, `Shape.kt`) with exact tokens above and add `Fredoka` + `Plus Jakarta Sans` fonts.
2. Build shared reusable components: **`NeonLogo`**, **`AvatarCircle`**, **`ClassDropdown`** (solid `#FFFFFF` popup), **`ConfirmDialog`**, and **`BottomNavBar`**.
3. Build onboarding screens: **Login** → **Avatar & Photo Crop** → **Class Selection (1–10)**.
4. Build core navigation screens: **Home Dashboard** → **Profile & Account Menu** (Student/Parent separation + Logout dialog).
5. Build learning screens: **My Course + Course Detail** → **Test & Assessment + Quiz Runner + Empty State** → **Playground**.
6. Build **Report Card Dashboard** (period filter synced across KPIs, charts, expandable sections, PDF export, and empty state).
7. Connect real API endpoints & local Room/DataStore caching, then test on **360dp small phones**, **large phones**, **tablets**, and **system font scaling (1.3x)**.

---

## 7. Pre-Release QA Checklist

- [ ] No clipped text or horizontal overflow at `320dp–360dp` width (`Mental & Vedic` tab, Class dropdown, bottom nav labels).
- [ ] `Enrolled Class` (sky blue) and `Currently Exploring` (maroon/gold) stay clearly distinct across Home, Course, Test, Playground, and Profile.
- [ ] Zero fake dates on unavailable tests; honest empty state appears when no tests exist.
- [ ] Zero fake scores/charts when `hasActivity == false` (friendly Report Card empty state shows instead).
- [ ] Changing `Today / Week / Month / All` updates **every** KPI, chart, and accordion together.
- [ ] Selected/unselected pricing card text contrast is crisp (`>= 4.5:1`) in all states.
- [ ] Open `Select Class` dropdown is solid opaque with no text bleed-through.
- [ ] Photo upload + circular crop works with camera/gallery permissions cleanly.
- [ ] `STUDENT` and `PARENT` sections are clearly separated; `Log Out` triggers a confirmation dialog.
- [ ] Only the 4 real NEON Universe games appear with accurate class ranges and Playable / Coming Soon status.
- [ ] Dark/light contrast, TalkBack content descriptions, and `48dp` minimum touch targets verified.
