# Antigravity Engineering Prompt — Redline 2.0 (Stage 1: Default Launcher Core, Home Screen, App Drawer & Smart Search)

Paste this entire prompt directly into **Antigravity** to scaffold and build **Stage 1** of Redline 2.0.

## Role & Objective

You are a senior Android systems & Jetpack Compose engineer. Build **Stage 1** of **Redline 2.0**, a fast, ultra-clean, native Android Default Launcher (`minSdk = 31`, `targetSdk = 35`) written 100% in **Kotlin + Jetpack Compose**.

Stage 1 must compile cleanly into an installable APK for immediate personal testing on a real Android device, with zero crashes, 120Hz smooth scrolling, and a clean modular architecture prepared for Stages 2–5.

## Strict Scope Boundaries (What to Build vs. NOT Build in Stage 1)

* **BUILD NOW (Stage 1):**

  1. Clean Gradle/Hilt/Room/DataStore project skeleton with modular packages ready for Stages 2–5.

  2. Default Launcher registration (`CATEGORY_HOME`, `CATEGORY_DEFAULT`, `RoleManager.ROLE_HOME` prompt).

  3. Design System (Dark/Light system sync, automatic AMOLED Pure Black `#000000` on Battery Saver, Redline Accent `#E53935`, `Heebo`/`Inter`/`JetBrains Mono`, full Hebrew `RTL` + English `LTR`, `WindowSizeClass`).

  4. Single-page Home Screen (status bar toggle, live `HH:MM:SS` Monospace clock, Date, optional thin screen-time bar placeholder, monochrome Favorites Grid 0–10 with Bitmap caching, Zen Mode toggle, 2 customizable corner shortcuts, fixed bottom search bar, long-press empty space menu).

  5. App Drawer (Swipe Up + auto-open keyboard, Recent Apps row, custom folders, alphabetical list via `LauncherApps` with Work Profile/Dual Apps badge, A–Z / א–ת fast scroller with Haptic Feedback, long-press app menu, `Redline Settings` entry).

  6. Universal Search Engine (Apps including custom renamed labels + **Bidirectional Hebrew/English QWERTY Keyboard Layout Typo Matcher** + Contacts + safe inline Calculator + Web Search fallback, strictly **NO Auto-launch**).

  7. Basic Home Gestures (Swipe Down → Notification Shade, Swipe Up → App Drawer, Edge-to-Edge system Back, Gesture Settings screen).

* **DO NOT BUILD IN STAGE 1 (Reserved for Stages 2–5):**

  * Do **NOT** implement `AccessibilityService`, `VpnService`, `NotificationListenerService`, `AppWidgetHost`, media player widget, or To-Do notifications yet.

  * **NEVER** include Pomodoro timer anywhere in the project (explicitly excluded from product scope).

  * **NEVER** include "Hidden Apps" feature (explicitly excluded from product scope).

## 1. Tech Stack & Package Architecture

* **Language / UI:** Kotlin, Jetpack Compose (BOM latest stable), Material 3, Edge-to-Edge (`enableEdgeToEdge()`).

* **DI & Persistence:** Hilt, Room DB (KSP), Preferences DataStore.

* **Target SDKs:** `minSdk = 31`, `targetSdk = 35`, `compileSdk = 35`.

* **Package Structure (`com.redline.launcher`):**

  * `core/designsystem/` — Theme, Color tokens, Typography (`Heebo`, `Inter`, `JetBrains Mono`), AMOLED Battery Saver observer (`PowerManager.ACTION_POWER_SAVE_MODE_CHANGED`).

  * `core/data/` — Room Database (`RedlineDatabase`), DAOs, DataStore (`LauncherPreferences`), Repositories.

  * `core/model/` — Domain models (`InstalledApp`, `AppConfig`, `FolderItem`, `SearchResult`, `LauncherSettings`).

  * `feature/home/` — `HomeScreen`, `HomeViewModel`, Clock/Date, Favorites Grid, Zen Mode, Corner Shortcuts, Long-press menu.

  * `feature/drawer/` — `AppDrawerScreen`, `AppDrawerViewModel`, Fast Scroller (`א–ת` / `A–Z`), Universal Search Engine, Keyboard Layout Matcher, Inline Calculator, App Action Sheet.

  * `feature/settings/` — `RedlineSettingsScreen` (Appearance, Favorites editor, Gestures, Default Launcher status button, Status Bar toggle, Wallpaper Dim slider).

## 2. Manifest & Permissions (Stage 1)

Configure `MainActivity` with:

* `android:launchMode="singleTask"`

* `android:stateNotNeeded="true"`

* `android:clearTaskOnLaunch="true"`

* `android:windowSoftInputMode="adjustResize"`

* Intent filter: `ACTION_MAIN` + `CATEGORY_HOME` + `CATEGORY_DEFAULT` + `CATEGORY_LAUNCHER`.

* Permissions:

  * `android.permission.QUERY_ALL_PACKAGES`

  * `android.permission.READ_CONTACTS` (requested gracefully at runtime when user enables contact search or visits Settings; search must still work seamlessly if denied)

  * `android.permission.EXPAND_STATUS_BAR` (for Swipe Down notification shade)

## 3. Design System & Visual Requirements

* **Animations:** Keep transitions crisp, minimal, and fast (120Hz native feel). No decorative lock animations or shutter effects.

* **Colors:**

  * Dark mode default: Deep charcoal surfaces (`#0D0E12` / `#15171E`), off-white text (`#F3F4F6`), muted secondary (`#9CA3AF`).

  * Light mode: Clean white (`#FAFAFA`), dark charcoal text (`#111318`).

  * **AMOLED Battery Saver Override:** Observe `PowerManager.isPowerSaveMode` via BroadcastReceiver; when active in dark mode, force background to pure `#000000`.

  * **Redline Accent (`#E53935`):** Used ONLY for notification indicator dots, active warning states, and destructive actions (customizable accent color in Settings).

* **Wallpaper Support:** Set transparent window background (`windowShowWallpaper = true`) with a configurable `Dim Overlay` alpha (`0.0f` to `0.95f`, default `0.75f`) so device wallpaper shows subtly while preserving high text contrast.

* **Monochrome Icons + Performance Cache:**

  * Load app icons via `LauncherApps`.

  * On API 33+, prefer `AdaptiveIconDrawable.monochrome` tinted to theme foreground color when available.

  * Fallback for all other apps: apply a grayscale high-contrast `ColorMatrix` filter and cache the rendered `ImageBitmap` in an in-memory LRU cache (`LruCache`) keyed by `packageName + userHandle + themeMode` so App Drawer scrolling stays locked at 120Hz with zero jank.

## 4. Detailed Feature Specifications (Stage 1)

### 4.1 Home Screen (`HomeScreen.kt`)

* Single screen only (no horizontal page swiping).

* **Top Section:**

  * System Status Bar visible by default (toggleable in Settings).

  * **Live Digital Clock (`HH:MM:SS`)** in `JetBrains Mono`, updating cleanly every second via coroutine ticker (only while `ON_RESUME` to save battery). Tapping launches the system Clock/Alarm app (`AlarmClock.ACTION_SHOW_ALARMS` with fallback).

  * **Date** formatted in device locale (`RTL`/`LTR`). Tapping launches the Calendar app.

  * **Optional Screen-Time Bar:** Thin `2dp` progress bar below date, hidden by default unless enabled in Settings (shows `0%` placeholder in Stage 1 until Stage 2 wires live usage).

* **Middle Section:**

  * Clean breathing room placeholder container reserved for Stage 3's `AppWidgetHost` and automatic Media Player.

* **Bottom Section (Thumb Zone):**

  * **Favorites Grid (0–10 items):** 2-column clean minimal buttons with monochrome icon + app/folder label. Reserve a tiny `6dp` `#E53935` dot slot (wired in Stage 3).

  * **Zen Mode:** Toggleable in Settings / Long-press menu; hides Favorites Grid and leaves only Clock, Date, and Search bar.

  * **2 Corner Shortcuts** at bottom corners (customizable app or hideable; default Phone & Camera).

  * **Minimal Fixed Search Bar** at the very bottom (tapping opens App Drawer with keyboard focused).

* **Long Press on Empty Space:** Compact bottom sheet with 3 actions:

  1. `עריכת מועדפים` / `Edit Favorites`

  2. `עיצוב` / `Appearance`

  3. `הגדרות Redline` / `Redline Settings`

### 4.2 App Drawer & Universal Search (`AppDrawerScreen.kt`)

* Triggered by **Swipe Up** on Home Screen or tapping the bottom search bar.

* **Auto-focus search input** and open the soft keyboard immediately on entry.

* **Sections (when search query is empty):**

  1. **Recent Apps Row:** 3–4 most recently launched apps (tracked locally on launch in Room/DataStore).

  2. **Custom Folders:** User-created folders (expandable cleanly).

  3. **Alphabetical App List:** All launchable activities from `LauncherApps.getActivityList(null, userHandle)` across all profiles (`UserManager.userProfiles`), updated reactively via `LauncherApps.Callback` (no re-scanning on every resume!). Show a subtle `Work` badge next to Work Profile / Dual Apps.

  4. **Fast Side Index (`א–ת` in Hebrew / `A–Z` in English):** Touch-drag scrollbar on the trailing edge with subtle `HapticFeedbackType.TextHandleMove` when letter changes.

* **Long Press on Any App:** Action sheet with:

  * Pin / Unpin to Home

  * Set Redline Limit *(display "Available in Stage 2" subtle note or save daily limit to Room `AppConfigEntity` now!)*

  * Rename App (persisted in Room `AppConfigEntity.customLabel`)

  * App Info (`ACTION_APPLICATION_DETAILS_SETTINGS`)

  * Uninstall (`ACTION_DELETE`)

* **Universal Search Logic (when query is non-empty):**

  * **1. Inline Calculator:** Safely evaluate arithmetic expressions (`+`, `-`, `*`, `/`, parentheses, decimals) using a pure-Kotlin recursive descent parser (NO `ScriptEngine` or unsafe eval). Display result card at top with tap-to-copy.

  * **2. Apps Search + Bidirectional Hebrew/English Keyboard Layout Matcher:**

    * Match against both `customLabel` and original `label`.

    * Implement a pure-Kotlin bidirectional QWERTY ↔ Hebrew layout converter:

      * Hebrew → English: `ק->e, ר->r, א->t, ט->y, ו->u, ן->i, ם->o, פ->p, ש->a, ד->s, ג->d, כ->f, ע->g, י->h, ח->j, ל->k, ך->l, ז->z, ס->x, ב->c, ה->v, נ->b, מ->n, צ->m, ת->,, ץ->., /->q, '->w`

      * English → Hebrew: exact inverse map.

    * Example: typing `"טםומג"` matches `"YouTube"`; typing `"וזש"` matches `"Waze"`; typing `"akuo"` matches `"שלום"`. Rank exact matches above layout-corrected matches.

  * **3. Contacts Search:** If `READ_CONTACTS` is granted, query matching contacts and allow tapping to open dialer/contact.

  * **4. Web Search Fallback:** Always show a clean "Search the web for `<query>`" row at the bottom.

  * **Strict Rule — NO Auto-launch:** Even when 1 result remains, require an explicit tap.

### 4.3 Database Schema Pre-Wired in `core/data` (Future-Proof for Stages 2–4)

Create `RedlineDatabase` (Room) with:

* `AppConfigEntity(packageName, userSerialNumber, customLabel, isFavorite, favoriteOrder, folderId, dailyLimitMinutes, isMutedNotification, lastLaunchedMs)`

* `FolderEntity(id, name, isFavorite, sortOrder)`

* `UsageSessionEntity(id, packageName, startEpochMs, endEpochMs, durationSec, dayKey, hourOfDay)` *(pre-wired for Stage 2 live tracking & v2 weekly pattern insights)*

* `RedlineBreachEntity(id, packageName, breachEpochMs, dayKey, hourOfDay, breachType)` *(pre-wired for Stage 2 & v2)*

## 5. Verification & Acceptance Checklist (Run Before Finishing)

1. `./gradlew assembleDebug` compiles with zero errors and zero missing resources.

2. Write unit tests for:

   * `KeyboardLayoutMatcherTest` (`"טםומג"` → `"youtu"` matches `YouTube`, `"וזש"` → `"waze"`, inverse English→Hebrew).

   * `InlineCalculatorTest` (`25*4` = `100`, `(10+5)/3` = `5`, invalid input returns `null` safely without crashing).

3. Verify full RTL Hebrew (`values-iw`/`values-he`) and LTR English (`values`) string resources exist for all UI labels.

4. Confirm Home Screen handles `Back` press cleanly (never exits or flickers when already on Home).