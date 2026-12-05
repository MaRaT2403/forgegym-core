import test from "node:test";
import assert from "node:assert/strict";

import {
  barbellWarmup,
  estimatedOneRepMax,
  matchesExerciseSearch,
  plateBreakdown,
  workoutMuscleLoad,
  workoutRecordBaseline,
  workoutSetRecords,
} from "../src/engine/index.js";

test("estimatedOneRepMax follows Epley formula and preserves assisted negative loads", () => {
  assert.equal(Math.round(estimatedOneRepMax(100, 6)), 120);
  assert.equal(estimatedOneRepMax(-25, 8), -25);
});

test("workoutSetRecords detects new weight and 1RM PRs without flagging warm-ups", () => {
  const exercise = { slug: "barbell-bench-press", equipment: "barbell" };
  const baseline = workoutRecordBaseline(exercise, [
    { weightKg: 60, reps: 10, isWarmup: true },
    { weightKg: 80, reps: 6 },
  ]);

  const records = workoutSetRecords(
    exercise,
    [
      { id: "s1", weightKg: 60, reps: 12, isWarmup: true },
      { id: "s2", weightKg: 82.5, reps: 6 },
    ],
    baseline,
  );

  assert.equal(records.has("s1"), false);
  const achieved = records.get("s2") ?? [];
  assert.ok(achieved.some((r) => r.metric === "weight" && r.value === 82.5));
  assert.ok(achieved.some((r) => r.metric === "estimated1Rm"));
});

test("plateBreakdown computes exact per-side gym plate combinations", () => {
  const res = plateBreakdown(105, 20, "kg");
  if (!res) throw new Error("Expected plate breakdown result");
  assert.equal(res.status, "ok");
  assert.deepEqual(res.perSide, [25, 15, 2.5]);
  assert.equal(res.remainder, 0);
});

test("barbellWarmup builds progressive plate-rounded warm-up ramp", () => {
  const sets = barbellWarmup(100, "kg");
  assert.ok(sets.length >= 3);
  assert.equal(sets[0].weightKg, 20);
  assert.equal(sets[0].reps, 10);
  assert.ok(sets.every((s) => s.isWarmup === true && s.weightKg < 95));
});

test("workoutMuscleLoad weights primary and secondary movers accurately", () => {
  const loads = workoutMuscleLoad([
    {
      exercise: { muscleGroup: "chest", targetMuscles: "chest_mid,triceps,front_delts" },
      sets: [{}, {}, {}, { isWarmup: true }],
    },
  ]);

  assert.equal(loads[0].code, "chest_mid");
  assert.equal(loads[0].level, "high");
  assert.equal(loads[0].load, 3);
  assert.ok(loads.some((m) => m.code === "triceps"));
});

test("matchesExerciseSearch handles bilingual RU/EN queries", () => {
  const bench = {
    nameRu: "Жим штанги лёжа",
    nameEn: "Barbell Bench Press",
    searchAliases: ["bench", "жим лежа"],
  };
  assert.equal(matchesExerciseSearch(bench, "bench press"), true);
  assert.equal(matchesExerciseSearch(bench, "жим лежа"), true);
  assert.equal(matchesExerciseSearch(bench, "squat"), false);
});
