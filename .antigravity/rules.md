# System Awakening — Persistent IDE Agent Rules

## 1. Visual & Holographic HUD Standards
- **Color Palette**: Use Tailwind `system.*` tokens (`system-void`, `system-abyss`, `system-panel`, `system-cyan`, `system-electric`, `system-violet`, `system-shadow`, `system-crimson`, `system-gold`, `system-emerald`). Avoid generic white cards or unstyled gray borders.
- **Typography**:
  - `font-display` (Orbitron): Headers, Rank badges, System alerts (`[NOTIFICATION]`, `[LEVEL UP]`, `[ARISE]`).
  - `font-hud` (Rajdhani): Body labels, exercise names, quest descriptions, status copy.
  - `font-mono` (JetBrains Mono): Numerical stats, timers, XP counters, set/rep logs, weights.
- **HUD Surfaces**: Every major panel must use `.hud-panel` (or `.hud-panel-shadow` / `.hud-panel-danger` for Shadow Army & Penalty states) with corner brackets (`hud-brackets`) and subtle scanline/glass layering.
- **Bracketed System Copy**: Status alerts and modals use bracketed prefixes (`[SYSTEM]`, `[DAILY QUEST]`, `[DUNGEON BREAK]`, `[SHADOW EXTRACTION]`).

## 2. Game Logic & Progression Rules
- **Hunter Rank Thresholds**:
  - `E`: Level 1–4
  - `D`: Level 5–9
  - `C`: Level 10–19
  - `B`: Level 20–34
  - `A`: Level 35–49
  - `S`: Level 50–74
  - `NATIONAL`: Level 75+
- **Five Core Attributes**: `STR` (Push/Chest/Shoulders), `AGI` (Speed/Cardio/HIIT), `VIT` (Legs/Core/Endurance), `PER` (Form/Isolation/Mind-Muscle), `INT` (Focus/Recovery/Consistency).
- **Daily Quest Scaling**: Daily Quest targets scale smoothly with Hunter Level (starting at 10 push-ups / 10 sit-ups / 10 squats / 1.0 km run at Level 1 and scaling up toward the iconic 100/100/100/10km plateau).
- **Stat Point Allocation**: Each level-up grants `5` unspent Stat Points plus passive `+1` to all attributes.
- **Shadow Passive Buffs**: Extracted Shadows remain permanently in the Hunter's Shadow Army and provide additive passive attribute bonuses without duplicating base stats.
- **Persistence**: All Hunter progress, active dungeon state, workout history, and settings persist under a versioned `localStorage` key (`system_awakening_state_v1`).

## 3. Audio & Accessibility Rules
- All Web Audio API calls in `src/utils/sound.ts` must fail gracefully if `AudioContext` is unavailable or muted, and only initialize/resume on user interaction.
- Never block workout logging behind audio initialization or modal traps.
