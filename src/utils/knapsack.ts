import { Vehicle } from "../types";
import { Log } from "./logger";

export const knapsack = (vehicles: Vehicle[], capacity: number): Vehicle[] => {
  const n = vehicles.length;
  Log("backend", "info", "utils", `Running 0/1 Knapsack: ${n} items, capacity ${capacity}`);

  // dp[i][w] = max impact using first i items with capacity w
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array(capacity + 1).fill(0)
  );

  // Build DP table
  for (let i = 1; i <= n; i++) {
    const { Duration, Impact } = vehicles[i - 1];
    for (let w = 0; w <= capacity; w++) {
      if (Duration <= w) {
        dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - Duration] + Impact);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  // Backtrack to find selected items
  const selectedTasks: Vehicle[] = [];
  let w = capacity;

  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selectedTasks.push(vehicles[i - 1]);
      w -= vehicles[i - 1].Duration;
    }
  }

  const totalImpact = dp[n][capacity];
  Log("backend", "info", "utils", `Knapsack result: ${selectedTasks.length} tasks selected, total impact: ${totalImpact}`);

  return selectedTasks;
};
