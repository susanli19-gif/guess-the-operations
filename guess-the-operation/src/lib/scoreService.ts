// src/lib/scoreService.ts
const BASE_POINTS = 10;

export function calculateScoreGain(problemDifficulty: number, timeTakenSeconds: number) {
  const difficultyMultiplier = 1 + problemDifficulty / 5;

  const TARGET_TIME = 12;
  const SPEED_WEIGHT = 0.5;

  const rawSpeed =
    1 + (SPEED_WEIGHT * (TARGET_TIME - timeTakenSeconds)) / TARGET_TIME;

  const speedMultiplier = Math.min(1.8, Math.max(0.7, rawSpeed));

  return Math.round(BASE_POINTS * difficultyMultiplier * speedMultiplier);
}