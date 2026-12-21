# REAWAKEN - Workout Personal Ai trainer

Solo Leveling-inspired commercial mobile bodybuilding & scientific hypertrophy app (**Home Workout Priority**), engineered with a 12-screen holographic interface, 5-tab mobile shell, ExerciseDB form demonstrations, Focus Mode Dungeon tracker, Muscle Recovery Heatmap, and 100% local persistence.

## Download Android Mobile App (APK)

Install directly on your Android phone:

- **Direct Download:** [REAWAKEN.apk (5.1 MB)](https://github.com/Jijor27/Workout-Mobile-App/raw/main/apk/REAWAKEN.apk)
- **Repository File:** [`apk/REAWAKEN.apk`](./apk/REAWAKEN.apk)

> **On Android:** Tap the **Direct Download** link above (or open `apk/REAWAKEN.apk` → **View raw**), open the downloaded `.apk`, and allow **Install unknown apps** if prompted.

## 12-Screen Architecture

### Unauthenticated & Onboarding Flow
1. **Splash Screen**: Triple-crystal holographic crest and ARISE scan animation.
2. **Hunter Awakening**: Login screen with rank selection and one-tap **Instant Guest Awakening**.
3. **Training Arena & Goal (Step 1)**: Home-Workout priority (`No Equipment (BW)`, `Dumbbells`, `Pull-Up Bar`, `Bands / Towel`) vs Gym, plus `Hypertrophy`, `Strength`, or `Fat Loss`.
4. **Biometrics & Schedule (Step 2)**: Sliders & steppers for Weight, Height, Days/Week (`2–6`), and Session Duration (`30–90 min`).
5. **Calibration Reveal**: Personalized Hunter License showing calculated daily protein target and `MEV / RIR` protocol.
6. **Shadow Monarch Pass**: Annual (`7-Day Free Trial`) vs Monthly plans, feature comparison, and `Continue with Free E-Rank`.

### 5-Tab Authenticated Shell
7. **Status Tab**: Compact Rank/XP header, today's Home Priority Gate hero card (`ENTER DUNGEON`), and 4-item Daily Quests checklist (`Push-ups`, `Squats`, `Sit-ups`, `Hydration Protocol`).
8. **Quests Tab**: Environment toggle, Day selector pills, exercise list with HD Form Demo modals, and slide-up bottom sheets for overload & MEV volume guides.
9. **Dungeon Tab (Focus Mode)**: One exercise at a time, **Shadow Ghost PR** banner, `52px` set completion buttons, ExerciseDB Archive search, and floating Rest Timer.
10. **Quest Cleared Screen**: Animated XP rewards, Shadow PR count, text share, and downloadable `1080×1920` Story Card PNG.
11. **Lab Tab**: Live Weight/Height recalibration, Protein & Calorie SVG macro rings, and interactive Front/Back **Muscle Recovery Heatmap** (`Ready` / `Stimulated` / `Fatigued`).
12. **Hunter Tab**: 4-axis Stat Radar (`STR`, `HYP`, `CON`, `REC`), Shadow Army PR Vault, rank/Pass-locked AURA theme engine, `.TXT` Report export, and `.JSON` Backup Export/Import.

## Local Development & Android Build
```bash
npm install
npm run dev
npm run android:sync
```
