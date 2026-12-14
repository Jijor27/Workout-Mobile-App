# GEMINI.md — REAWAKEN - Workout Personal Ai trainer

## Project Overview
**REAWAKEN - Workout Personal Ai trainer** is a mobile-first, Solo Leveling-inspired holographic hypertrophy & hunter progression PWA + Capacitor Android app built with **React 18**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide Icons**, and **Vite**.

### Core 5-Screen Flow
1. **Hunter Awakening (`src/components/screens/HunterAuthScreen.tsx`)**: `[SYSTEM NOTICE]: HUNTER AWAKENING` authentication with Email/Codename, Password, Awakening Rank (`E`–`S`), and animated `"ARISE"` biometric verification sequence.
2. **Player Calibration (`src/components/screens/PlayerCalibrationScreen.tsx`)**: `[!] PLAYER CALIBRATION` intake with triple-crystal crest ornament, Weight (`KG`/`LBS`) & Height (`CM`/`IN`) steppers, Availability (`2–6 DAYS / WK`, `30–90 MIN`), Home-Workout Priority Environment selector, Training Interest (`HYPERTROPHY`, `STRENGTH`, `FAT LOSS`), and live reactive Scientific Protocol (`MEV 12 SETS / RIR 1-2 / PROGRESSIVE OVERLOAD`).
3. **Dynamic Quest Engine (`src/components/screens/QuestEngineScreen.tsx`)**: Generates Full-Body Gate Circuits (2–3 days), Upper/Lower Gate Splits (4 days), or Push/Pull/Legs Gate Splits (5–6 days) with weekly MEV tracking (`10–14` sets/muscle) and home movements prioritized.
4. **Active Dungeon (`src/components/screens/ActiveDungeonScreen.tsx`)**: Live set/rep/RIR logger (`Set N: X Reps | Complete`), `[0 / 100]` progress tracking, pulsing cyan Rest Timer with audio/haptic cues, and `[ARISE / FINISH DUNGEON]` XP/rank rewards.
5. **Hunter Status Window (`src/components/screens/HunterStatusScreen.tsx`)**: Level & Rank (`E` → `S`) progression, animated EXP bar, custom SVG 4-axis Radar Chart (`STR`, `HYP`, `CON`, `REC`), Daily Quests checklist (`Push-ups`, `Squats`, `Sit-ups`, `Hydration`, `Sleep`), and Failure Penalty Zone notice.

## Key Architecture
- `src/types/system.ts` — Domain types across authentication, biometrics, MEV protocol, workouts, daily quests, and progression.
- `src/data/questEngine.ts` — Scientific hypertrophy engine (`computeScientificProtocol`, `generateQuestPlan`, `createActiveDungeonFromDay`, home & gym exercise pools).
- `src/context/SystemContext.tsx` — React Context store with `localStorage` persistence (`system_arise_state_v1`).
- `src/utils/feedback.ts` — Zero-dependency Web Audio API synth SFX and `navigator.vibrate` haptic cues.
- `src/components/HudPrimitives.tsx` — Solo Leveling HUD ornaments (`TripleCrystalCrest`, `SystemExclamationBadge`, `HudFrame`, `SystemBracketButton`, `HudAmbientBackdrop`).
