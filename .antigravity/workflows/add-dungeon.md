---
description: Add a new workout dungeon, boss encounter, exercise pool, or extractable shadow to System Awakening
---

# Workflow: Add Dungeon / Boss Encounter

Follow these steps whenever expanding the workout catalog, boss encounters, or shadow roster in **System Awakening**.

## 1. Review Existing Types & Data
- Inspect `src/types/system.ts` to verify `DungeonTemplate`, `DungeonBoss`, `ExerciseTemplate`, `MuscleFocus`, `HunterRank`, and `ShadowSoldier`.
- Inspect `src/data/systemData.ts` to avoid duplicate IDs and keep XP/HP scaling consistent with the dungeon's `rank`.

## 2. Define the Exercise Templates (if needed)
- Add new exercises to `EXERCISE_LIBRARY` in `src/data/systemData.ts`.
- Required fields:
  - `id`: unique kebab-case string (e.g., `incline-db-press`)
  - `name`: clear movement name
  - `focus`: `'push' | 'pull' | 'legs' | 'core' | 'conditioning' | 'full_body'`
  - `equipment`: `'bodyweight' | 'dumbbells' | 'barbell' | 'gym_full'`
  - `primaryStat`: `'STR' | 'AGI' | 'VIT' | 'PER' | 'INT'`
  - `defaultSets`: integer (typically `3`–`5`)
  - `defaultReps`: rep target string (e.g., `'8-12'` or `'45s'`)
  - `damagePerSet`: base boss HP damage per completed set (calibrated `40`–`120`)
  - `restSeconds`: recommended rest timer (`45`–`120`)
  - `formCue`: concise 1-line biomechanical cue

## 3. Add the Dungeon Template & Boss
- Add an entry to `PRESET_DUNGEONS` in `src/data/systemData.ts` (or extend `DUNGEON_BOSS_POOL` for the AI Dungeon Generator).
- Match `boss.maxHp` to the sum of expected set damage (`totalSets * avgDamagePerSet`) so clearing ~80–100% of planned sets defeats the boss cleanly.
- Provide:
  - `rank`: `'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'NATIONAL'`
  - `xpReward` & `bonusStatPoints` proportional to rank
  - `extractableShadowId`: link to a `ShadowSoldier` in `SHADOW_CATALOG` so clearing the dungeon unlocks a `[SHADOW EXTRACTION]` prompt.

## 4. Verify Sound & Type Safety
- Run `npm run build` (`tsc && vite build`) to ensure strict TypeScript checks pass with zero unused locals or broken references.
- Confirm in the UI that the new dungeon appears in the Dungeon Gate selector, deals accurate set damage, triggers boss defeat, and offers Shadow Extraction when applicable.
