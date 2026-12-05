# Google AI Studio Prompt — Redline 2.0 Pre-Download Onboarding & Unified AI OS

Copy and paste this entire prompt into **Google AI Studio (Build / App Builder)**:

---

Build a sleek, production-grade web application in **React + Tailwind CSS** (with Gemini API integration) called **Redline 2.0 — Personal OS Setup**.

This web app serves as the **pre-download onboarding questionnaire and live preview** for **Redline 2.0** (a minimalist monochrome Android Default Launcher + Unified Personal AI OS that manages **3 connected systems under one AI brain**: **1. Focus & Screen-Time Discipline**, **2. Fuel & Calories**, and **3. Wardrobe & Daily Outfits**).

---

## 1. Visual Design System (Strict Redline DNA)
- **Language & Direction:** Hebrew (`dir="rtl"`) by default, with a clean toggle to English (`dir="ltr"`).
- **Aesthetic:** Minimalist, sharp, dark-mode tactical UI (inspired by Nothing OS / Aura). Zero purple-blue gradients, zero generic SaaS clutter.
- **Colors:**
  - Background: `#0D0E12`
  - Surfaces / Cards: `#15171E` and `#1C1F27` with crisp `1px solid rgba(255,255,255,0.08)` borders
  - Primary Text: `#F3F4F6`, Secondary Text: `#9CA3AF`
  - Accent (`Redline Crimson`): `#E53935` — used **only** for active progress, alerts, Redline thresholds, and primary CTAs.
- **Typography:** Load Google Fonts `Heebo` (UI), `Inter` (Latin/digits), and `JetBrains Mono` (clocks, metrics, calorie numbers, setup codes).
- **Responsive:** Mobile-first and desktop-clean (smooth step transitions, sticky progress bar at top).

---

## 2. Application Flow (5-Step Onboarding → Unified AI Dashboard & Download)

### Screen 0 — Landing Hero (Clean & Direct)
- Headline: **"Redline 2.0 — מערכת הפעלה אחת למשמעת, תזונה וסטייל"**
- Subheadline: One minimalist Android launcher powered by a single AI brain that manages your screen time, daily calories, and outfits together — without cluttering your home screen.
- Clean interactive preview of the monochrome Redline Home Screen (Clock `HH:mm:ss`, thin 2px screen-time bar, clean favorites).
- Primary CTA: **"התחל התאמה אישית (2 דקות)"** (Start Setup).

### Step 1 — Focus & Redline Discipline (זמן מסך וגבולות)
- Daily screen-time budget slider (`60` to `300` minutes, default `150` min).
- Multi-select chips for top distracting apps (`Instagram`, `TikTok`, `YouTube`, `Chrome`, `X / Twitter`, `Reddit`) + optional per-app minute limits.
- Toggle switches: Block Shorts & Reels, Block distracting websites (Social / News), Sync with Do Not Disturb.
- Schedule presets (Morning / Work / Night) with editable start/end times.
- Custom personal awareness question shown on block screen (e.g., *"האם זה באמת מקדם אותי עכשיו?"*).

### Step 2 — Fuel & Calories (תזונה וקלוריות)
- Goal selector (cards): **חיטוב (Cut)**, **שמירה (Maintain)**, **מסה נקייה (Lean Bulk)**.
- Compact inputs: Gender, Age, Height (cm), Weight (kg), Weekly training days (`0–7`).
- **Live automatic calculation** using Mifflin-St Jeor formula showing:
  - Daily Calories Target (`kcal` in `JetBrains Mono`)
  - Daily Protein Target (`g`)
  - Water Target (`L`)
- Optional dietary preferences / restrictions chips (e.g., כשר, עתיר חלבון, ללא לקטוז, צמחוני) and meal cadence (`2–4` meals/day).

### Step 3 — Wardrobe & Style (בגדים וסטייל יומי)
- Style direction selector (cards): **Minimal Dark**, **Smart Casual**, **Streetwear / Athleisure**, **Clean Classic**.
- Quick starter wardrobe checklist (users tap items they own so the AI can immediately build real outfits):
  - Tops (e.g., Black Oversized Tee, White Fitted Tee, Grey Hoodie, Button-Down Shirt, Knit Sweater)
  - Bottoms (e.g., Black Tailored Pants, Dark Jeans, Cargo Pants, Athletic Joggers)
  - Footwear (e.g., White Minimal Sneakers, Black Boots, Running Shoes)
  - Outerwear (e.g., Black Bomber Jacket, Denim Jacket, Rain Shell)
- City/Weather preference toggle (so the AI matches outfits to daily temperature & rain).

### Step 4 — Unified AI Brain Configuration (ה-AI שמנהל את הכל)
- Choose the Redline AI tone:
  - **ישיר וחד (Tactical & Direct)** — short, disciplined, zero fluff
  - **מאמן רגוע (Calm Coach)** — supportive, analytical, steady
- Choose how the 3 systems connect automatically (interactive toggles with real examples):
  - **בוקר מאוחד (Morning Sync):** One morning brief combining weather-based outfit + daily calorie/protein target + focus schedule.
  - **התאמת אימון ותזונה (Training ↔ Fuel ↔ Style):** On workout days, auto-adjust calories/protein and suggest athletic/comfortable outfit + focus block.
  - **הגנת ערב (Night Redline ↔ Nutrition):** When Night schedule activates, lock distracting apps and prevent late-night snacking triggers.

### Step 5 — Personalized Unified Blueprint + Live AI Preview + Download Bridge
Once the user finishes Step 4:
1. Call the **Gemini API** (using all collected JSON answers from Steps 1–4 as structured context) to generate a concise, personalized **"Redline Daily Blueprint"** showing how all 3 systems work together for *this specific user*:
   - Today's Focus & Redline Plan
   - Today's Calorie & Macro Meal Outline
   - Today's Suggested Outfit (from the user's selected wardrobe items + simulated weather)
   - One cross-system insight connecting all three.
2. **Live "Ask Redline AI" Interactive Sandbox:** Include a working chat box powered by Gemini where the user can immediately test their unified AI manager (e.g., *"אני יוצא לאימון ב-18:00 וקר בחוץ, מה ללבוש ומה לאכול אחרי?"* or *"חרגתי ב-300 קלוריות והלכתי לאיבוד ביוטיוב, איך מתקנים?"*) — the AI responds using their exact profile, wardrobe, calorie targets, and Redline rules!
3. **Download & Sync to Android Launcher Panel:**
   - Primary Button: **"הורד את Redline 2.0 (APK)"** (configurable download link constant `APK_DOWNLOAD_URL`).
   - **"ייצוא קובץ הגדרות (`redline_profile.json`)"** button that downloads a clean, structured JSON schema containing `focus`, `nutrition`, `wardrobe`, and `ai_preferences` ready for 1-tap import inside the Android app.
   - **Auto-generated Setup Code / Copy JSON** button so the user can transfer their profile to Android immediately after installing.

---

## 3. Technical Requirements
- Persist questionnaire progress in `localStorage` so refreshing never loses answers.
- Provide a clean fallback blueprint if the Gemini API key is not yet configured, with a clear inline status indicator.
- Keep all code clean, modular, and fully functional with zero placeholder/dead buttons.
- Ensure the `redline_profile.json` export uses clean, predictable keys (`version`, `focus`, `nutrition`, `wardrobe`, `aiConfig`) so our Android Kotlin app (Room/DataStore) can parse it directly via `kotlinx.serialization`.
