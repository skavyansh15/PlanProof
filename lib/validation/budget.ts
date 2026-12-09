import {
  formatMinorUnits,
  normalizeBudgetToMinorUnits,
} from "../schemas/event.schema";
import type { BudgetAllocationItem } from "../schemas/workhorse.schema";
import type {
  BudgetAllocationComputed,
  BudgetReconciliationResult,
} from "../types";

/**
 * Distributes an integer total across positive integer weights using the
 * Hamilton / largest-remainder method with BigInt arithmetic so sums are exact.
 */
function distributeByLargestRemainder(
  totalUnits: bigint,
  weights: bigint[]
): bigint[] {
  const totalWeight = weights.reduce((acc, w) => acc + w, 0n);
  if (totalWeight <= 0n) {
    throw new Error("Total allocation weight must be positive.");
  }

  const floors = weights.map((w) => (totalUnits * w) / totalWeight);
  const remainders = weights.map((w, index) => ({
    index,
    weight: w,
    remainder: (totalUnits * w) % totalWeight,
  }));

  const allocatedSoFar = floors.reduce((acc, val) => acc + val, 0n);
  let leftover = totalUnits - allocatedSoFar;

  remainders.sort((a, b) => {
    if (b.remainder !== a.remainder) {
      return b.remainder > a.remainder ? 1 : -1;
    }
    if (b.weight !== a.weight) {
      return b.weight > a.weight ? 1 : -1;
    }
    return a.index - b.index;
  });

  const result = [...floors];
  for (let i = 0; i < remainders.length && leftover > 0n; i += 1) {
    result[remainders[i].index] += 1n;
    leftover -= 1n;
  }

  return result;
}

export function reconcileBudgetAllocations(
  allocations: BudgetAllocationItem[],
  budgetAmount: number,
  currency: string
): BudgetReconciliationResult {
  const { minorUnits, fractionDigits } = normalizeBudgetToMinorUnits(
    budgetAmount,
    currency
  );
  const notes: string[] = [];

  if (allocations.length === 0) {
    throw new Error("At least one budget allocation is required.");
  }

  const positiveWeights = allocations.map((item) => {
    if (!Number.isInteger(item.weightBps) || item.weightBps <= 0) {
      throw new Error(
        `Invalid weightBps for category ${item.category}: ${item.weightBps}`
      );
    }
    return BigInt(item.weightBps);
  });

  const originalWeightSumBps = allocations.reduce(
    (sum, item) => sum + item.weightBps,
    0
  );
  const wasNormalized = originalWeightSumBps !== 10000;

  if (wasNormalized) {
    notes.push(
      `Model weights summed to ${originalWeightSumBps} bps instead of 10,000 bps; normalized proportionally using largest-remainder integer arithmetic.`
    );
  }

  const seenCategories = new Set<string>();
  const duplicateCategories: string[] = [];
  for (const item of allocations) {
    if (seenCategories.has(item.category)) {
      duplicateCategories.push(item.category);
    }
    seenCategories.add(item.category);
  }
  if (duplicateCategories.length > 0) {
    notes.push(
      `Duplicate budget categories detected: ${[...new Set(duplicateCategories)].join(", ")}.`
    );
  }

  const totalMinorBig = BigInt(minorUnits);
  const distributedMinorUnits = distributeByLargestRemainder(
    totalMinorBig,
    positiveWeights
  );
  const normalizedWeightsBps = distributeByLargestRemainder(
    10000n,
    positiveWeights
  );

  const computedAllocations: BudgetAllocationComputed[] = allocations.map(
    (item, idx) => {
      const allocatedMinor = Number(distributedMinorUnits[idx]);
      const normBps = Number(normalizedWeightsBps[idx]);
      const percentage =
        minorUnits > 0
          ? Number(((allocatedMinor / minorUnits) * 100).toFixed(2))
          : Number((normBps / 100).toFixed(2));

      return {
        id: item.id,
        category: item.category,
        weightBps: item.weightBps,
        normalizedWeightBps: normBps,
        percentage,
        allocatedMinorUnits: allocatedMinor,
        formattedAmount: formatMinorUnits(allocatedMinor, currency),
        rationale: item.rationale,
      };
    }
  );

  const totalAllocatedMinorUnits = computedAllocations.reduce(
    (sum, item) => sum + item.allocatedMinorUnits,
    0
  );
  const remainingMinorUnits = minorUnits - totalAllocatedMinorUnits;
  const isExactMatch =
    totalAllocatedMinorUnits === minorUnits && remainingMinorUnits === 0;

  if (isExactMatch) {
    notes.push(
      `Largest-remainder reconciliation verified: ${computedAllocations.length} categories sum to ${formatMinorUnits(totalAllocatedMinorUnits, currency)} (${minorUnits} minor units, 0 remaining).`
    );
  } else {
    notes.push(
      `Budget reconciliation mismatch: allocated ${totalAllocatedMinorUnits} vs budget ${minorUnits} minor units.`
    );
  }

  return {
    currency,
    fractionDigits,
    totalBudgetMinorUnits: minorUnits,
    totalAllocatedMinorUnits,
    remainingMinorUnits,
    formattedTotalBudget: formatMinorUnits(minorUnits, currency),
    formattedTotalAllocated: formatMinorUnits(
      totalAllocatedMinorUnits,
      currency
    ),
    formattedRemaining: formatMinorUnits(remainingMinorUnits, currency),
    originalWeightSumBps,
    wasNormalized,
    isExactMatch,
    allocations: computedAllocations,
    notes,
  };
}
