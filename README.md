# ForgeGym Core — Workout Engine, 3D Muscle Load & Liquid Glass UI

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18%2F19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_3D-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Telegram Mini App](https://img.shields.io/badge/Live_App-%40forgegym__bot-26A5E4?logo=telegram&logoColor=white)](https://t.me/forgegym_bot)
[![License: MIT](https://img.shields.io/badge/License-MIT-C9FF3D.svg)](./LICENSE)

**ForgeGym** is a production Telegram Mini App for strength training, nutrition tracking (16,400+ localized foods), 3D muscle anatomy visualization, and coach workflows — live at [**@forgegym_bot**](https://t.me/forgegym_bot).

This repository open-sources the **pure TypeScript workout & biomechanics engine**, **bilingual (EN/RU) exercise catalog**, **Three.js 3D muscle map renderer**, **custom gym numeric keypad**, and **Liquid Glass v3 CSS design system** extracted directly from our production codebase.

---

## Production Preview

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./docs/screenshots/home-glass.png" alt="ForgeGym Liquid Glass Home" width="220" /><br />
      <sub><b>Liquid Glass v3 Home</b><br/>Templates & weekly progress</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/active-workout.png" alt="Active Workout & Custom Keypad" width="220" /><br />
      <sub><b>Active Workout</b><br/>One-hand custom keypad</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/nutrition-tracker.png" alt="Nutrition & Macro Tracker" width="220" /><br />
      <sub><b>Nutrition & Macros</b><br/>16,400+ food database</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/workout-story-3d.png" alt="3D Muscle Map Story Card" width="220" /><br />
      <sub><b>3D Muscle Anatomy</b><br/>Shareable Stories summary</sub>
    </td>
  </tr>
</table>

---

## What's Inside

### 1. Pure TypeScript Workout Engine (`src/engine/`)
Zero-dependency domain logic designed to run identically across Telegram WebViews, browsers, and backend workers:

- **PR & 1RM Engine (`workoutRecords.ts`)** — Epley 1RM estimation, personal record detection across strength, assisted/counterweight, bodyweight, duration, and distance sets without false-positive first-session or warm-up PRs.
- **Muscle Load Model (`muscleLoad.ts`, `muscleDetails.ts`, `catalogueMuscles.ts`)** — Weighted primary/secondary/stabilizer muscle distribution mapped directly to anatomical 3D mesh codes (`high` / `medium` / `low` activation tiers).
- **Barbell Plate & Warm-Up Calculators (`plates.ts`, `warmup.ts`)** — Integer-scaled exact per-side plate loading (`kg` / `lb`, selectable bar weights) and progressive warm-up ramp generation (`bar ×10 → 50% ×5 → 70% ×3 → 85% ×1`).
- **Bilingual Exercise Catalog & Fuzzy Search (`exerciseCatalog.ts`, `exerciseSearch.ts`, `exerciseNameCorrections.ts`)** — Structured EN/RU exercise catalog with alias matching, typo corrections, and automatic entry-mode inference.

### 2. Mobile-First Telegram Mini App UI Kit (`src/ui/`)
- **Liquid Glass v3 (`liquidGlass.css`)** — Adaptive frosted-glass surfaces, floating pill navigation, and high-contrast typography engineered for narrow viewports down to `320px` and smooth scrolling on iOS/Android Telegram WebViews.
- **3D Muscle Map (`MuscleMap3D.tsx`)** — Interactive Three.js WebGL viewer (Meshopt-compressed GLB, PBR muscle shaders with lime load emission) plus high-DPI offscreen front+back canvas renderer for shareable workout Stories cards. *(3D anatomy attribution: Z-Anatomy based on BodyParts3D © DBCLS, CC BY-SA 4.0.)*
- **Gym Numeric Keypad (`WorkoutNumericKeypad.tsx`, `NumericStepper.tsx`)** — One-hand numeric keypad that replaces flaky mobile OS keyboards in the gym, featuring inline barbell plate breakdown, `±step` quick buttons, assisted negative weights, and automatic next-field jump.

---

## Quick Example

```ts
import {
  barbellWarmup,
  estimatedOneRepMax,
  plateBreakdown,
  workoutMuscleLoad,
  workoutRecordBaseline,
  workoutSetRecords,
} from "@forgegym/core/engine";

// 1. Exact barbell loading for 105 kg on a 20 kg bar
const plates = plateBreakdown(105, 20, "kg");
// -> { status: "ok", perSide: [25, 15, 2.5], remainder: 0 }

// 2. Auto-generated warm-up ramp
const warmup = barbellWarmup(100, "kg");
// -> 20 kg x10, 50 kg x5, 70 kg x3, 85 kg x1

// 3. Personal record detection
const exercise = { slug: "barbell-bench-press", equipment: "barbell" };
const history = workoutRecordBaseline(exercise, [{ weightKg: 80, reps: 6 }]);
const prs = workoutSetRecords(exercise, [{ id: "set-1", weightKg: 82.5, reps: 6 }], history);
// -> New Weight PR (82.5 kg) & New Estimated 1RM PR (~99 kg)

// 4. Muscle load distribution for 3D anatomy highlighting
const loads = workoutMuscleLoad([
  {
    exercise: { muscleGroup: "chest", targetMuscles: "chest_mid,triceps,front_delts" },
    sets: [{}, {}, {}],
  },
]);
// -> [{ code: "chest_mid", load: 3, share: 1, level: "high" }, ...]
```

---

## Running Tests

Requires **Node.js 20+** (uses built-in `node:test`):

```bash
npm install
npm test
```

---

## Architecture Overview

```text
forgegym-core/
├── src/
│   ├── engine/          # Pure TS: PR detection, 1RM, muscle load, plates, warm-ups, EN/RU catalog
│   └── ui/              # Liquid Glass v3 CSS, Three.js 3D Muscle Map, Gym Numeric Keypad
├── tests/
│   └── engine.test.ts   # Automated unit test suite (node:test)
└── docs/
    └── screenshots/     # Real production screenshots from @forgegym_bot
```

> **Note on production scope:** Server-side infrastructure, Telegram Stars / crypto billing, user data storage, and moderation tooling remain private in the production deployment. Everything in this repository is 100% open-source under the MIT license.

---

## Roadmap — Building Next with Grok (xAI)

We are actively evolving ForgeGym from a fast training/nutrition log into an **AI-native coaching & multi-platform fitness ecosystem**:

1. **AI Meal Photo & Voice Logging (Grok API Vision & Voice):** Snap a meal photo or dictate a voice note right inside Telegram to log exact macros against our 16,400+ localized food database.
2. **Adaptive Progressive Overload Coach (Grok API):** Analyze multi-week volume, RPE, sleep/recovery, and 3D muscle load heatmaps to recommend session-by-session weight/rep adjustments and deloads.
3. **Native iOS App Port (Grok Build):** Accelerate our upcoming native SwiftUI / Xcode release while keeping feature parity with the Telegram Mini App (`< 275 KB` first-load JS budget).
4. **Automated Visual Assets (Grok Imagine):** Generate exercise technique cards, onboarding visuals, and localized social motion previews.

---

## Links

- **Live Telegram Mini App:** [@forgegym_bot](https://t.me/forgegym_bot)
- **Support:** [@orithia_support](https://t.me/orithia_support)
- **License:** [MIT](./LICENSE)
